import 'package:fpdart/fpdart.dart';
import '../../../../core/error/failures.dart';
import '../../../billing/data/models/bill_model.dart';

/// Billing repository contract.
abstract class BillingRepository {
  /// Save a bill locally (offline-first).
  Future<Either<Failure, void>> saveBillLocally(BillModel bill);

  /// Get all bills from local storage.
  Future<Either<Failure, List<BillModel>>> getLocalBills();

  /// Get a single bill by local ID.
  Future<Either<Failure, BillModel?>> getBillByLocalId(String localId);

  /// Get unsynced bills for background push.
  Future<Either<Failure, List<BillModel>>> getUnsyncedBills();

  /// Mark a bill as synced after server confirmation.
  Future<Either<Failure, void>> markBillSynced(String localId);
}
