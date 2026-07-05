import 'package:fpdart/fpdart.dart';
import '../../../../core/error/failures.dart';
import '../../data/models/shop_model.dart';

abstract class ShopRepository {
  Future<Either<Failure, ShopModel?>> getShopDetails();
  Future<Either<Failure, void>> saveShopDetails(ShopModel shop);
  Future<Either<Failure, void>> updateInvoiceCounter(int counter);
}
