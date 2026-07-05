import 'package:hive/hive.dart';
import '../models/shop_product_model.dart';

/// Local datasource for shop products — backed by Hive.
///
/// Products are stored with **barcode as the key** for
/// instant (<1ms) barcode lookups during scanning.
class ProductLocalDatasource {
  final Box<ShopProductModel> box;

  ProductLocalDatasource({required this.box});

  /// Get a product by barcode. Returns null if not cached locally.
  /// This is the hot path — must be instant.
  ShopProductModel? getByBarcode(String barcode) {
    return box.get(barcode);
  }

  /// Get all cached products.
  List<ShopProductModel> getAll() {
    return box.values.toList();
  }

  /// Cache a single product (keyed by barcode).
  Future<void> put(ShopProductModel product) async {
    await box.put(product.barcode, product);
  }

  /// Cache multiple products at once (bulk sync).
  Future<void> putAll(List<ShopProductModel> products) async {
    final map = {
      for (final p in products) p.barcode: p,
    };
    await box.putAll(map);
  }

  /// Remove a product from the local cache.
  Future<void> delete(String barcode) async {
    await box.delete(barcode);
  }

  /// Clear all cached products (for re-sync).
  Future<void> clear() async {
    await box.clear();
  }

  /// Number of cached products.
  int get count => box.length;

  /// Check if a barcode exists locally.
  bool has(String barcode) => box.containsKey(barcode);
}
