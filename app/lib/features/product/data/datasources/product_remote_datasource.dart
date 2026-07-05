import '../../../../core/data/api_client.dart';
import '../../../../core/error/exceptions.dart';
import '../models/shop_product_model.dart';

/// Remote datasource for shop-specific products.
class ProductRemoteDatasource {
  final ApiClient apiClient;

  ProductRemoteDatasource({required this.apiClient});

  /// Fetch all products for a shop.
  Future<List<ShopProductModel>> getProducts(String shopId) async {
    try {
      final response = await apiClient.dio.get(
        '/shops/$shopId/products',
      );
      final data = response.data as List<dynamic>;
      return data
          .map((e) => ShopProductModel.fromJson(e as Map<String, dynamic>))
          .toList();
    } catch (e) {
      throw ServerException(message: 'Failed to fetch products: $e');
    }
  }

  /// Delta sync — fetch products updated after the given timestamp.
  Future<List<ShopProductModel>> getProductsUpdatedAfter(
    String shopId,
    DateTime updatedAfter,
  ) async {
    try {
      final response = await apiClient.dio.get(
        '/shops/$shopId/products',
        queryParameters: {
          'updated_after': updatedAfter.toIso8601String(),
        },
      );
      final data = response.data as List<dynamic>;
      return data
          .map((e) => ShopProductModel.fromJson(e as Map<String, dynamic>))
          .toList();
    } catch (e) {
      throw ServerException(message: 'Failed to delta sync products: $e');
    }
  }

  /// Add a new product to the shop.
  Future<ShopProductModel> addProduct(
    String shopId,
    Map<String, dynamic> productData,
  ) async {
    try {
      final response = await apiClient.dio.post(
        '/shops/$shopId/products',
        data: productData,
      );
      return ShopProductModel.fromJson(
          response.data as Map<String, dynamic>);
    } catch (e) {
      throw ServerException(message: 'Failed to add product: $e');
    }
  }

  /// Update an existing product.
  Future<ShopProductModel> updateProduct(
    String shopId,
    String productId,
    Map<String, dynamic> productData,
  ) async {
    try {
      final response = await apiClient.dio.put(
        '/shops/$shopId/products/$productId',
        data: productData,
      );
      return ShopProductModel.fromJson(
          response.data as Map<String, dynamic>);
    } catch (e) {
      throw ServerException(message: 'Failed to update product: $e');
    }
  }

  /// Delete a product.
  Future<void> deleteProduct(String shopId, String productId) async {
    try {
      await apiClient.dio.delete('/shops/$shopId/products/$productId');
    } catch (e) {
      throw ServerException(message: 'Failed to delete product: $e');
    }
  }

  /// Submit a new (unknown) product for admin verification.
  Future<void> submitPendingProduct(Map<String, dynamic> data) async {
    try {
      await apiClient.dio.post('/pending-products', data: data);
    } catch (e) {
      throw ServerException(message: 'Failed to submit pending product: $e');
    }
  }
}
