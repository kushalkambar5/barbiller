part of 'product_bloc.dart';

abstract class ProductEvent extends Equatable {
  const ProductEvent();
  @override
  List<Object?> get props => [];
}

class LoadProducts extends ProductEvent {
  final String shopId;
  const LoadProducts({required this.shopId});
  @override
  List<Object?> get props => [shopId];
}

class SyncProducts extends ProductEvent {
  final String shopId;
  const SyncProducts({required this.shopId});
  @override
  List<Object?> get props => [shopId];
}

class AddProduct extends ProductEvent {
  final String shopId;
  final Map<String, dynamic> productData;
  const AddProduct({required this.shopId, required this.productData});
  @override
  List<Object?> get props => [shopId, productData];
}

class UpdateProduct extends ProductEvent {
  final String shopId;
  final String productId;
  final Map<String, dynamic> productData;
  const UpdateProduct({
    required this.shopId,
    required this.productId,
    required this.productData,
  });
  @override
  List<Object?> get props => [shopId, productId, productData];
}

class DeleteProduct extends ProductEvent {
  final String shopId;
  final String productId;
  final String barcode;
  const DeleteProduct({
    required this.shopId,
    required this.productId,
    required this.barcode,
  });
  @override
  List<Object?> get props => [shopId, productId, barcode];
}
