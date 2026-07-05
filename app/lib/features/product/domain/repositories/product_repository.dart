import 'package:fpdart/fpdart.dart';
import '../../../../core/error/failures.dart';
import '../../../product/data/models/shop_product_model.dart';

/// Product repository contract.
abstract class ProductRepository {
  /// Get all shop products (from local cache first, then API).
  Future<Either<Failure, List<ShopProductModel>>> getProducts(String shopId);

  /// Sync products — full sync or delta sync.
  Future<Either<Failure, void>> syncProducts(String shopId);

  /// Add a product to the shop (and cache locally).
  Future<Either<Failure, ShopProductModel>> addProduct(
    String shopId,
    Map<String, dynamic> productData,
  );

  /// Update a product.
  Future<Either<Failure, ShopProductModel>> updateProduct(
    String shopId,
    String productId,
    Map<String, dynamic> productData,
  );

  /// Delete a product.
  Future<Either<Failure, void>> deleteProduct(
    String shopId,
    String productId,
    String barcode,
  );

  /// Submit a pending product for admin verification.
  Future<Either<Failure, void>> submitPendingProduct(
    Map<String, dynamic> data,
  );
}
