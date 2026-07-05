import 'package:fpdart/fpdart.dart';
import '../../../../core/data/local_database.dart';
import '../../../../core/error/failures.dart';
import '../../domain/repositories/billing_repository.dart';
import '../models/bill_model.dart';

class BillingRepositoryImpl implements BillingRepository {
  @override
  Future<Either<Failure, void>> saveBillLocally(BillModel bill) async {
    try {
      await LocalDatabase.billsBox.put(bill.localId, bill);
      return const Right(null);
    } catch (e) {
      return Left(CacheFailure(message: 'Failed to save bill: $e'));
    }
  }

  @override
  Future<Either<Failure, List<BillModel>>> getLocalBills() async {
    try {
      final bills = LocalDatabase.billsBox.values.toList()
        ..sort((a, b) => b.createdAt.compareTo(a.createdAt));
      return Right(bills);
    } catch (e) {
      return Left(CacheFailure(message: 'Failed to get bills: $e'));
    }
  }

  @override
  Future<Either<Failure, BillModel?>> getBillByLocalId(String localId) async {
    try {
      final bill = LocalDatabase.billsBox.get(localId);
      return Right(bill);
    } catch (e) {
      return Left(CacheFailure(message: 'Failed to get bill: $e'));
    }
  }

  @override
  Future<Either<Failure, List<BillModel>>> getUnsyncedBills() async {
    try {
      final unsynced = LocalDatabase.billsBox.values
          .where((b) => !b.isSynced)
          .toList();
      return Right(unsynced);
    } catch (e) {
      return Left(CacheFailure(message: 'Failed to get unsynced bills: $e'));
    }
  }

  @override
  Future<Either<Failure, void>> markBillSynced(String localId) async {
    try {
      final bill = LocalDatabase.billsBox.get(localId);
      if (bill != null) {
        final updated = bill.copyWith(isSynced: true);
        await LocalDatabase.billsBox.put(localId, updated);
      }
      return const Right(null);
    } catch (e) {
      return Left(CacheFailure(message: 'Failed to mark bill synced: $e'));
    }
  }
}
