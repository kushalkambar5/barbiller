import 'package:equatable/equatable.dart';

class ShopProduct extends Equatable {
  final String id;
  final String shopId;
  final String? globalProductId;
  final String barcode;
  final String name;
  final double sellingPrice;
  final double? purchasePrice;
  final double taxRate;
  final int stockQuantity;
  final int? minStockAlert;
  final String unit;
  final String? category;
  final String? imageUrl;
  final bool isActive;
  final DateTime createdAt;
  final DateTime updatedAt;

  const ShopProduct({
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

  ShopProduct copyWith({
    String? id,
    String? shopId,
    String? globalProductId,
    String? barcode,
    String? name,
    double? sellingPrice,
    double? purchasePrice,
    double? taxRate,
    int? stockQuantity,
    int? minStockAlert,
    String? unit,
    String? category,
    String? imageUrl,
    bool? isActive,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return ShopProduct(
      id: id ?? this.id,
      shopId: shopId ?? this.shopId,
      globalProductId: globalProductId ?? this.globalProductId,
      barcode: barcode ?? this.barcode,
      name: name ?? this.name,
      sellingPrice: sellingPrice ?? this.sellingPrice,
      purchasePrice: purchasePrice ?? this.purchasePrice,
      taxRate: taxRate ?? this.taxRate,
      stockQuantity: stockQuantity ?? this.stockQuantity,
      minStockAlert: minStockAlert ?? this.minStockAlert,
      unit: unit ?? this.unit,
      category: category ?? this.category,
      imageUrl: imageUrl ?? this.imageUrl,
      isActive: isActive ?? this.isActive,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }

  @override
  List<Object?> get props => [
        id,
        shopId,
        globalProductId,
        barcode,
        name,
        sellingPrice,
        purchasePrice,
        taxRate,
        stockQuantity,
        minStockAlert,
        unit,
        category,
        imageUrl,
        isActive,
        createdAt,
        updatedAt,
      ];
}
