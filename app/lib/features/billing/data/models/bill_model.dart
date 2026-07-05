import 'package:hive/hive.dart';

part 'bill_model.g.dart';

@HiveType(typeId: 2)
class BillModel extends HiveObject {
  @HiveField(0)
  final String id;

  @HiveField(1)
  final String shopId;

  @HiveField(2)
  final String billNumber;

  @HiveField(3)
  final String createdBy;

  @HiveField(4)
  final List<BillItemModel> items;

  @HiveField(5)
  final double subtotal;

  @HiveField(6)
  final double taxAmount;

  @HiveField(7)
  final double discountAmount;

  @HiveField(8)
  final double totalAmount;

  @HiveField(9)
  final String? notes;

  @HiveField(10)
  final String templateUsed;

  @HiveField(11)
  final String outputType; // 'printed' or 'pdf'

  @HiveField(12)
  final String localId;

  @HiveField(13)
  final bool isSynced;

  @HiveField(14)
  final String createdAt;

  BillModel({
    required this.id,
    required this.shopId,
    required this.billNumber,
    required this.createdBy,
    required this.items,
    required this.subtotal,
    required this.taxAmount,
    this.discountAmount = 0,
    required this.totalAmount,
    this.notes,
    this.templateUsed = 'normal',
    this.outputType = 'printed',
    required this.localId,
    this.isSynced = false,
    required this.createdAt,
  });

  factory BillModel.fromJson(Map<String, dynamic> json) {
    return BillModel(
      id: json['id'] as String,
      shopId: json['shop_id'] as String,
      billNumber: json['bill_number'] as String,
      createdBy: json['created_by'] as String,
      items: (json['items'] as List<dynamic>?)
              ?.map((e) =>
                  BillItemModel.fromJson(e as Map<String, dynamic>))
              .toList() ??
          [],
      subtotal: (json['subtotal'] as num).toDouble(),
      taxAmount: (json['tax_amount'] as num).toDouble(),
      discountAmount: (json['discount_amount'] as num?)?.toDouble() ?? 0,
      totalAmount: (json['total_amount'] as num).toDouble(),
      notes: json['notes'] as String?,
      templateUsed: json['template_used'] as String? ?? 'normal',
      outputType: json['output_type'] as String? ?? 'printed',
      localId: json['local_id'] as String,
      isSynced: json['is_synced'] as bool? ?? false,
      createdAt: json['created_at'] as String,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'shop_id': shopId,
      'bill_number': billNumber,
      'created_by': createdBy,
      'items': items.map((e) => e.toJson()).toList(),
      'subtotal': subtotal,
      'tax_amount': taxAmount,
      'discount_amount': discountAmount,
      'total_amount': totalAmount,
      'notes': notes,
      'template_used': templateUsed,
      'output_type': outputType,
      'local_id': localId,
      'created_at': createdAt,
    };
  }

  BillModel copyWith({bool? isSynced}) {
    return BillModel(
      id: id,
      shopId: shopId,
      billNumber: billNumber,
      createdBy: createdBy,
      items: items,
      subtotal: subtotal,
      taxAmount: taxAmount,
      discountAmount: discountAmount,
      totalAmount: totalAmount,
      notes: notes,
      templateUsed: templateUsed,
      outputType: outputType,
      localId: localId,
      isSynced: isSynced ?? this.isSynced,
      createdAt: createdAt,
    );
  }
}

@HiveType(typeId: 3)
class BillItemModel extends HiveObject {
  @HiveField(0)
  final String productId;

  @HiveField(1)
  final String productName;

  @HiveField(2)
  final String barcode;

  @HiveField(3)
  final double quantity;

  @HiveField(4)
  final double unitPrice;

  @HiveField(5)
  final double taxRate;

  @HiveField(6)
  final double taxAmount;

  @HiveField(7)
  final double discount;

  @HiveField(8)
  final double total;

  BillItemModel({
    required this.productId,
    required this.productName,
    required this.barcode,
    required this.quantity,
    required this.unitPrice,
    required this.taxRate,
    required this.taxAmount,
    this.discount = 0,
    required this.total,
  });

  factory BillItemModel.fromJson(Map<String, dynamic> json) {
    return BillItemModel(
      productId: json['product_id'] as String,
      productName: json['product_name'] as String,
      barcode: json['barcode'] as String,
      quantity: (json['quantity'] as num).toDouble(),
      unitPrice: (json['unit_price'] as num).toDouble(),
      taxRate: (json['tax_rate'] as num).toDouble(),
      taxAmount: (json['tax_amount'] as num).toDouble(),
      discount: (json['discount'] as num?)?.toDouble() ?? 0,
      total: (json['total'] as num).toDouble(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'product_id': productId,
      'product_name': productName,
      'barcode': barcode,
      'quantity': quantity,
      'unit_price': unitPrice,
      'tax_rate': taxRate,
      'tax_amount': taxAmount,
      'discount': discount,
      'total': total,
    };
  }
}
