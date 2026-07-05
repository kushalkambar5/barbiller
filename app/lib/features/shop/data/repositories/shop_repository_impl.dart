import 'package:fpdart/fpdart.dart';
import '../../../../core/data/local_database.dart';
import '../../../../core/error/failures.dart';
import '../../domain/repositories/shop_repository.dart';
import '../models/shop_model.dart';

class ShopRepositoryImpl implements ShopRepository {
  static const String _shopKey = 'current_shop';

  @override
  Future<Either<Failure, ShopModel?>> getShopDetails() async {
    try {
      final shop = LocalDatabase.shopBox.get(_shopKey);
      return Right(shop);
    } catch (e) {
      return Left(CacheFailure(message: 'Failed to read shop details: $e'));
    }
  }

  @override
  Future<Either<Failure, void>> saveShopDetails(ShopModel shop) async {
    try {
      await LocalDatabase.shopBox.put(_shopKey, shop);
      return const Right(null);
    } catch (e) {
      return Left(CacheFailure(message: 'Failed to save shop details: $e'));
    }
  }

  @override
  Future<Either<Failure, void>> updateInvoiceCounter(int counter) async {
    try {
      final shop = LocalDatabase.shopBox.get(_shopKey);
      if (shop != null) {
        final updated = ShopModel(
          id: shop.id,
          ownerId: shop.ownerId,
          name: shop.name,
          gstNumber: shop.gstNumber,
          addressLine1: shop.addressLine1,
          addressLine2: shop.addressLine2,
          city: shop.city,
          state: shop.state,
          pincode: shop.pincode,
          phone: shop.phone,
          email: shop.email,
          logoUrl: shop.logoUrl,
          currency: shop.currency,
          taxType: shop.taxType,
          defaultTaxRate: shop.defaultTaxRate,
          invoiceTemplate: shop.invoiceTemplate,
          invoicePrefix: shop.invoicePrefix,
          invoiceCounter: counter,
          footerText: shop.footerText,
        );
        await LocalDatabase.shopBox.put(_shopKey, updated);
      }
      return const Right(null);
    } catch (e) {
      return Left(CacheFailure(message: 'Failed to update invoice counter: $e'));
    }
  }
}
