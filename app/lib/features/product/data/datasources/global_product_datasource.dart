import '../../../../core/data/api_client.dart';
import '../../../../core/error/exceptions.dart';

/// Global product model for API responses.
class GlobalProductResponse {
  final String id;
  final String barcode;
  final String name;
  final String? brand;
  final String? category;
  final String? imageUrl;
  final double? mrp;
  final String? weight;
  final String unit;
  final double? taxRate;
  final String? hsnCode;
  final bool isVerified;

  GlobalProductResponse({
    required this.id,
    required this.barcode,
    required this.name,
    this.brand,
    this.category,
    this.imageUrl,
    this.mrp,
    this.weight,
    this.unit = 'piece',
    this.taxRate,
    this.hsnCode,
    this.isVerified = false,
  });

  factory GlobalProductResponse.fromJson(Map<String, dynamic> json) {
    return GlobalProductResponse(
      id: json['id'] as String,
      barcode: json['barcode'] as String,
      name: json['name'] as String,
      brand: json['brand'] as String?,
      category: json['category'] as String?,
      imageUrl: json['image_url'] as String?,
      mrp: json['mrp'] != null ? (json['mrp'] as num).toDouble() : null,
      weight: json['weight'] as String?,
      unit: json['unit'] as String? ?? 'piece',
      taxRate: json['tax_rate'] != null
          ? (json['tax_rate'] as num).toDouble()
          : null,
      hsnCode: json['hsn_code'] as String?,
      isVerified: json['is_verified'] as bool? ?? false,
    );
  }
}

/// Datasource for querying the global product database.
class GlobalProductDatasource {
  final ApiClient apiClient;

  GlobalProductDatasource({required this.apiClient});

  /// Lookup a product by barcode in the global database.
  /// Returns null if not found.
  Future<GlobalProductResponse?> getByBarcode(String barcode) async {
    try {
      final response = await apiClient.dio.get(
        '/global-products/barcode/$barcode',
      );
      if (response.statusCode == 200 && response.data != null) {
        return GlobalProductResponse.fromJson(
            response.data as Map<String, dynamic>);
      }
      return null;
    } catch (e) {
      // 404 = not found, other errors are actual failures
      return null;
    }
  }

  /// Search global products by name/query.
  Future<List<GlobalProductResponse>> search(String query) async {
    try {
      final response = await apiClient.dio.get(
        '/global-products/search',
        queryParameters: {'q': query},
      );
      final data = response.data as List<dynamic>;
      return data
          .map((e) =>
              GlobalProductResponse.fromJson(e as Map<String, dynamic>))
          .toList();
    } catch (e) {
      throw ServerException(message: 'Failed to search global products: $e');
    }
  }
}
