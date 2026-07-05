import 'package:hive/hive.dart';

part 'shop_product_model.g.dart';

@HiveType(typeId: 0)
class ShopProductModel extends HiveObject {
  @HiveField(0)
  final String id;

  @HiveField(1)
  final String shopId;

  @HiveField(2)
  final String? globalProductId;

  @HiveField(3)
  final String barcode;

  @HiveField(4)
  final String name;

  @HiveField(5)
  final double sellingPrice;

  @HiveField(6)
  final double? purchasePrice;

  @HiveField(7)
  final double taxRate;

  @HiveField(8)
  final int stockQuantity;

  @HiveField(9)
  final int? minStockAlert;

  @HiveField(10)
  final String unit;

  @HiveField(11)
  final String? category;

  @HiveField(12)
  final String? imageUrl;

  @HiveField(13)
  final bool isActive;

  @HiveField(14)
  final String createdAt;

  @HiveField(15)
  final String updatedAt;

  ShopProductModel({
    required this.id,
    required this.shopId,
    this.globalProductId,
    required this.barcode,
    required this.name,
    required this.sellingPrice,
    this.purchasePrice,
    required this.taxRate,
    this.stockQuantity = 0,
    this.minStockAlert,
    this.unit = 'piece',
    this.category,
    this.imageUrl,
    this.isActive = true,
    required this.createdAt,
    required this.updatedAt,
  });

  /// Create from API JSON response.
  factory ShopProductModel.fromJson(Map<String, dynamic> json) {
    return ShopProductModel(
      id: json['id'] as String,
      shopId: json['shop_id'] as String,
      globalProductId: json['global_product_id'] as String?,
      barcode: json['barcode'] as String,
      name: json['name'] as String,
      sellingPrice: (json['selling_price'] as num).toDouble(),
      purchasePrice: json['purchase_price'] != null
          ? (json['purchase_price'] as num).toDouble()
          : null,
      taxRate: (json['tax_rate'] as num).toDouble(),
      stockQuantity: json['stock_quantity'] as int? ?? 0,
      minStockAlert: json['min_stock_alert'] as int?,
      unit: json['unit'] as String? ?? 'piece',
      category: json['category'] as String?,
      imageUrl: json['image_url'] as String?,
      isActive: json['is_active'] as bool? ?? true,
      createdAt: json['created_at'] as String,
      updatedAt: json['updated_at'] as String,
    );
  }

  /// Convert to JSON for API requests.
  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'shop_id': shopId,
      'global_product_id': globalProductId,
      'barcode': barcode,
      'name': name,
      'selling_price': sellingPrice,
      'purchase_price': purchasePrice,
      'tax_rate': taxRate,
      'stock_quantity': stockQuantity,
      'min_stock_alert': minStockAlert,
      'unit': unit,
      'category': category,
      'image_url': imageUrl,
      'is_active': isActive,
      'created_at': createdAt,
      'updated_at': updatedAt,
    };
  }
}
