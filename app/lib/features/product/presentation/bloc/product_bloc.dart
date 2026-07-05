import 'package:equatable/equatable.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../domain/repositories/product_repository.dart';
import '../../data/models/shop_product_model.dart';

part 'product_event.dart';
part 'product_state.dart';

class ProductBloc extends Bloc<ProductEvent, ProductState> {
  final ProductRepository productRepository;

  ProductBloc({required this.productRepository}) : super(ProductInitial()) {
    on<LoadProducts>(_onLoadProducts);
    on<SyncProducts>(_onSyncProducts);
    on<AddProduct>(_onAddProduct);
    on<UpdateProduct>(_onUpdateProduct);
    on<DeleteProduct>(_onDeleteProduct);
  }

  Future<void> _onLoadProducts(
    LoadProducts event,
    Emitter<ProductState> emit,
  ) async {
    emit(ProductLoading());
    final result = await productRepository.getProducts(event.shopId);
    result.fold(
      (failure) => emit(ProductError(failure.message)),
      (products) => emit(ProductLoaded(products: products)),
    );
  }

  Future<void> _onSyncProducts(
    SyncProducts event,
    Emitter<ProductState> emit,
  ) async {
    final result = await productRepository.syncProducts(event.shopId);
    result.fold(
      (failure) => emit(ProductError(failure.message)),
      (_) => add(LoadProducts(shopId: event.shopId)),
    );
  }

  Future<void> _onAddProduct(
    AddProduct event,
    Emitter<ProductState> emit,
  ) async {
    final result = await productRepository.addProduct(
      event.shopId,
      event.productData,
    );
    result.fold(
      (failure) => emit(ProductError(failure.message)),
      (product) {
        emit(ProductAdded(product: product));
        add(LoadProducts(shopId: event.shopId));
      },
    );
  }

  Future<void> _onUpdateProduct(
    UpdateProduct event,
    Emitter<ProductState> emit,
  ) async {
    final result = await productRepository.updateProduct(
      event.shopId,
      event.productId,
      event.productData,
    );
    result.fold(
      (failure) => emit(ProductError(failure.message)),
      (product) {
        emit(ProductUpdated(product: product));
        add(LoadProducts(shopId: event.shopId));
      },
    );
  }

  Future<void> _onDeleteProduct(
    DeleteProduct event,
    Emitter<ProductState> emit,
  ) async {
    final result = await productRepository.deleteProduct(
      event.shopId,
      event.productId,
      event.barcode,
    );
    result.fold(
      (failure) => emit(ProductError(failure.message)),
      (_) => add(LoadProducts(shopId: event.shopId)),
    );
  }
}
