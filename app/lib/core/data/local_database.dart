import 'package:hive_flutter/hive_flutter.dart';
import '../../features/product/data/models/shop_product_model.dart';
import '../../features/shop/data/models/shop_model.dart';
import '../../features/billing/data/models/bill_model.dart';

class LocalDatabase {
  static const String shopProductsBoxName = 'shop_products';
  static const String shopBoxName = 'shop';
  static const String billsBoxName = 'bills';
  static const String syncQueueBoxName = 'sync_queue';
  static const String settingsBoxName = 'settings';

  static Future<void> init() async {
    await Hive.initFlutter();

    // Register Adapters
    Hive.registerAdapter(ShopProductModelAdapter());
    Hive.registerAdapter(ShopModelAdapter());
    Hive.registerAdapter(BillModelAdapter());
    Hive.registerAdapter(BillItemModelAdapter());

    // Open Boxes
    await Hive.openBox<ShopProductModel>(shopProductsBoxName);
    await Hive.openBox<ShopModel>(shopBoxName);
    await Hive.openBox<BillModel>(billsBoxName);
    await Hive.openBox(syncQueueBoxName);
    await Hive.openBox(settingsBoxName);
  }

  /// Shop products box — keyed by barcode for instant lookup.
  static Box<ShopProductModel> get shopProductsBox =>
      Hive.box<ShopProductModel>(shopProductsBoxName);

  /// Shop details box.
  static Box<ShopModel> get shopBox => Hive.box<ShopModel>(shopBoxName);

  /// Bills box — keyed by local_id.
  static Box<BillModel> get billsBox => Hive.box<BillModel>(billsBoxName);

  /// Sync queue — pending operations to push to server.
  static Box get syncQueueBox => Hive.box(syncQueueBoxName);

  /// Settings box — generic key-value store.
  static Box get settingsBox => Hive.box(settingsBoxName);

  /// Timestamp of last product sync, used for delta sync.
  static DateTime? get lastProductSync {
    final val = settingsBox.get('last_product_sync');
    return val is String ? DateTime.tryParse(val) : null;
  }

  static set lastProductSync(DateTime? value) {
    if (value != null) {
      settingsBox.put('last_product_sync', value.toIso8601String());
    }
  }
}
