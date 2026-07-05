import 'dart:async';
import 'package:flutter/foundation.dart';
import '../../features/billing/domain/repositories/billing_repository.dart';
import '../data/api_client.dart';
import 'connectivity_helper.dart';

class SyncEngine {
  final BillingRepository billingRepository;
  final ApiClient apiClient;
  
  StreamSubscription<bool>? _connectivitySubscription;
  bool _isSyncing = false;

  SyncEngine({
    required this.billingRepository,
    required this.apiClient,
  });

  /// Initialize sync monitoring.
  void init() {
    ConnectivityHelper.init();
    
    // Trigger sync on startup if online
    _triggerSync();

    // Listen for network reconnects
    _connectivitySubscription = ConnectivityHelper.onConnectionChanged.listen((isOnline) {
      if (isOnline) {
        _triggerSync();
      }
    });
  }

  void dispose() {
    _connectivitySubscription?.cancel();
  }

  /// Trigger synchronization of all pending offline data.
  Future<void> _triggerSync() async {
    if (_isSyncing) return;
    
    final online = await ConnectivityHelper.isOnline;
    if (!online) return;

    _isSyncing = true;

    try {
      await _syncPendingBills();
    } catch (e) {
      debugPrint('Sync failed: $e');
    } finally {
      _isSyncing = false;
    }
  }

  /// Push all unsynced bills to the Node Hono backend in a batch.
  Future<void> _syncPendingBills() async {
    // 1. Fetch unsynced bills
    final unsyncedResult = await billingRepository.getUnsyncedBills();
    
    await unsyncedResult.fold(
      (failure) async {
        debugPrint('Failed to load unsynced bills: ${failure.message}');
      },
      (bills) async {
        if (bills.isEmpty) return;

        // Group bills by shopId
        final Map<String, List<Map<String, dynamic>>> billsByShop = {};
        for (final b in bills) {
          final shopId = b.shopId;
          if (!billsByShop.containsKey(shopId)) {
            billsByShop[shopId] = [];
          }
          // Convert to JSON mapping for API
          billsByShop[shopId]!.add(b.toJson());
        }

        // Sync each shop's bills
        for (final entry in billsByShop.entries) {
          final shopId = entry.key;
          final batch = entry.value;

          try {
            final response = await apiClient.dio.post(
              '/shops/$shopId/bills/batch',
              data: batch,
            );

            if (response.statusCode == 200 || response.statusCode == 201) {
              final syncedLocalIds = (response.data['synced'] as List<dynamic>)
                  .cast<String>();

              // Mark synced locally
              for (final localId in syncedLocalIds) {
                await billingRepository.markBillSynced(localId);
              }
              debugPrint('Synced ${syncedLocalIds.length} bills for shop $shopId');
            }
          } catch (e) {
            debugPrint('Failed to upload batch for shop $shopId: $e');
          }
        }
      },
    );
  }
}
