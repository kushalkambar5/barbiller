import 'package:fpdart/fpdart.dart';
import '../../../../core/data/local_database.dart';
import '../../../../core/error/exceptions.dart';
import '../../../../core/error/failures.dart';
import '../../domain/repositories/product_repository.dart';
import '../datasources/product_local_datasource.dart';
import '../datasources/product_remote_datasource.dart';
import '../datasources/global_product_datasource.dart';
import '../models/shop_product_model.dart';

class ProductRepositoryImpl implements ProductRepository {
  final ProductLocalDatasource localDatasource;
  final ProductRemoteDatasource remoteDatasource;
  final GlobalProductDatasource globalDatasource;

  ProductRepositoryImpl({
    required this.localDatasource,
    required this.remoteDatasource,
    required this.globalDatasource,
  });

  @override
  Future<Either<Failure, List<ShopProductModel>>> getProducts(
      String shopId) async {
    try {
      // Return from local cache first
      final localProducts = localDatasource.getAll();
      if (localProducts.isNotEmpty) {
        return Right(localProducts);
      }

      // If cache empty, fetch from API and cache
      final remoteProducts = await remoteDatasource.getProducts(shopId);
      await localDatasource.putAll(remoteProducts);
      LocalDatabase.lastProductSync = DateTime.now();
      return Right(remoteProducts);
    } on ServerException catch (e) {
      return Left(ServerFailure(message: e.message));
    } catch (e) {
      return Left(CacheFailure(message: 'Failed to get products: $e'));
    }
  }

  @override
  Future<Either<Failure, void>> syncProducts(String shopId) async {
    try {
      final lastSync = LocalDatabase.lastProductSync;
      List<ShopProductModel> products;

      if (lastSync != null) {
        // Delta sync — only fetch changes since last sync
        products =
            await remoteDatasource.getProductsUpdatedAfter(shopId, lastSync);
      } else {
        // Full sync
        products = await remoteDatasource.getProducts(shopId);
      }

      if (products.isNotEmpty) {
        await localDatasource.putAll(products);
      }
      LocalDatabase.lastProductSync = DateTime.now();
      return const Right(null);
    } on ServerException catch (e) {
      return Left(ServerFailure(message: e.message));
    } catch (e) {
      return Left(NetworkFailure());
    }
  }

  @override
  Future<Either<Failure, ShopProductModel>> addProduct(
    String shopId,
    Map<String, dynamic> productData,
  ) async {
    try {
      final product = await remoteDatasource.addProduct(shopId, productData);
      // Immediately cache locally for instant barcode lookups
      await localDatasource.put(product);
      return Right(product);
    } on ServerException catch (e) {
      return Left(ServerFailure(message: e.message));
    }
  }

  @override
  Future<Either<Failure, ShopProductModel>> updateProduct(
    String shopId,
    String productId,
    Map<String, dynamic> productData,
  ) async {
    try {
      final product =
          await remoteDatasource.updateProduct(shopId, productId, productData);
      await localDatasource.put(product);
      return Right(product);
    } on ServerException catch (e) {
      return Left(ServerFailure(message: e.message));
    }
  }

  @override
  Future<Either<Failure, void>> deleteProduct(
    String shopId,
    String productId,
    String barcode,
  ) async {
    try {
      await remoteDatasource.deleteProduct(shopId, productId);
      await localDatasource.delete(barcode);
      return const Right(null);
    } on ServerException catch (e) {
      return Left(ServerFailure(message: e.message));
    }
  }

  @override
  Future<Either<Failure, void>> submitPendingProduct(
    Map<String, dynamic> data,
  ) async {
    try {
      await remoteDatasource.submitPendingProduct(data);
      return const Right(null);
    } on ServerException catch (e) {
      return Left(ServerFailure(message: e.message));
    }
  }
}
