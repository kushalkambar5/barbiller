import 'package:equatable/equatable.dart';

/// Represents a product from the global barcode database,
/// managed by the App Admin.
class GlobalProduct extends Equatable {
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
  final String? submittedBy;
  final DateTime createdAt;
  final DateTime updatedAt;

  const GlobalProduct({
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
    this.submittedBy,
    required this.createdAt,
    required this.updatedAt,
  });

  @override
  List<Object?> get props => [
        id,
        barcode,
        name,
        brand,
        category,
        imageUrl,
        mrp,
        weight,
        unit,
        taxRate,
        hsnCode,
        isVerified,
        submittedBy,
        createdAt,
        updatedAt,
      ];
}
