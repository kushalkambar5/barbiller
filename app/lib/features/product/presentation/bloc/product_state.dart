part of 'product_bloc.dart';

abstract class ProductState extends Equatable {
  const ProductState();
  @override
  List<Object?> get props => [];
}

class ProductInitial extends ProductState {}

class ProductLoading extends ProductState {}

class ProductLoaded extends ProductState {
  final List<ShopProductModel> products;
  const ProductLoaded({required this.products});
  @override
  List<Object?> get props => [products];
}

class ProductAdded extends ProductState {
  final ShopProductModel product;
  const ProductAdded({required this.product});
  @override
  List<Object?> get props => [product];
}

class ProductUpdated extends ProductState {
  final ShopProductModel product;
  const ProductUpdated({required this.product});
  @override
  List<Object?> get props => [product];
}

class ProductError extends ProductState {
  final String message;
  const ProductError(this.message);
  @override
  List<Object?> get props => [message];
}
