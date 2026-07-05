import 'package:equatable/equatable.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:uuid/uuid.dart';
import '../../domain/entities/cart_item.dart';
import '../../domain/repositories/billing_repository.dart';
import '../../data/models/bill_model.dart';
import '../../../product/domain/entities/shop_product.dart';
import '../../../product/domain/usecases/lookup_barcode.dart';
import '../../../product/data/datasources/product_local_datasource.dart';
import '../../../product/data/models/shop_product_model.dart';

part 'billing_event.dart';
part 'billing_state.dart';

class BillingBloc extends Bloc<BillingEvent, BillingState> {
  final LookupBarcodeUseCase lookupBarcode;
  final BillingRepository billingRepository;
  final ProductLocalDatasource productLocalDatasource;

  static const _uuid = Uuid();

  BillingBloc({
    required this.lookupBarcode,
    required this.billingRepository,
    required this.productLocalDatasource,
  }) : super(BillingState.initial()) {
    on<ScanBarcode>(_onScanBarcode);
    on<AddToCart>(_onAddToCart);
    on<RemoveFromCart>(_onRemoveFromCart);
    on<UpdateCartItemQuantity>(_onUpdateCartItemQuantity);
    on<ClearCart>(_onClearCart);
    on<GenerateBill>(_onGenerateBill);
    on<LoadBillHistory>(_onLoadBillHistory);
    on<DismissLookupResult>(_onDismissLookupResult);
  }

  Future<void> _onScanBarcode(
    ScanBarcode event,
    Emitter<BillingState> emit,
  ) async {
    emit(state.copyWith(isScanning: true, lastLookupResult: null));

    final result = await lookupBarcode(event.barcode);

    switch (result.type) {
      case BarcodeResultType.foundLocal:
        // Auto-add to cart
        final product = result.shopProduct!;
        final existingIndex = state.cartItems.indexWhere(
          (item) => item.product.barcode == product.barcode,
        );

        final shopProduct = _modelToEntity(product);

        if (existingIndex >= 0) {
          final existing = state.cartItems[existingIndex];
          final updated = existing.copyWith(
            quantity: existing.quantity + 1,
          );
          final newCart = List<CartItem>.from(state.cartItems);
          newCart[existingIndex] = updated;
          emit(state.copyWith(
            cartItems: newCart,
            isScanning: false,
            lastLookupResult: result,
          ));
        } else {
          emit(state.copyWith(
            cartItems: [
              ...state.cartItems,
              CartItem(product: shopProduct),
            ],
            isScanning: false,
            lastLookupResult: result,
          ));
        }
        break;

      case BarcodeResultType.foundGlobal:
        // Show import popup — handled by UI
        emit(state.copyWith(
          isScanning: false,
          lastLookupResult: result,
        ));
        break;

      case BarcodeResultType.notFound:
        // Show manual entry form — handled by UI
        emit(state.copyWith(
          isScanning: false,
          lastLookupResult: result,
        ));
        break;
    }
  }

  void _onAddToCart(AddToCart event, Emitter<BillingState> emit) {
    final existingIndex = state.cartItems.indexWhere(
      (item) => item.product.barcode == event.product.barcode,
    );

    if (existingIndex >= 0) {
      final existing = state.cartItems[existingIndex];
      final updated = existing.copyWith(
        quantity: existing.quantity + event.quantity,
      );
      final newCart = List<CartItem>.from(state.cartItems);
      newCart[existingIndex] = updated;
      emit(state.copyWith(cartItems: newCart));
    } else {
      emit(state.copyWith(
        cartItems: [
          ...state.cartItems,
          CartItem(product: event.product, quantity: event.quantity),
        ],
      ));
    }
  }

  void _onRemoveFromCart(RemoveFromCart event, Emitter<BillingState> emit) {
    final newCart = state.cartItems
        .where((item) => item.product.barcode != event.barcode)
        .toList();
    emit(state.copyWith(cartItems: newCart));
  }

  void _onUpdateCartItemQuantity(
    UpdateCartItemQuantity event,
    Emitter<BillingState> emit,
  ) {
    final index = state.cartItems.indexWhere(
      (item) => item.product.barcode == event.barcode,
    );
    if (index >= 0) {
      if (event.quantity <= 0) {
        add(RemoveFromCart(barcode: event.barcode));
        return;
      }
      final newCart = List<CartItem>.from(state.cartItems);
      newCart[index] = newCart[index].copyWith(quantity: event.quantity);
      emit(state.copyWith(cartItems: newCart));
    }
  }

  void _onClearCart(ClearCart event, Emitter<BillingState> emit) {
    emit(state.copyWith(cartItems: [], lastLookupResult: null));
  }

  void _onDismissLookupResult(
    DismissLookupResult event,
    Emitter<BillingState> emit,
  ) {
    emit(state.copyWith(lastLookupResult: null));
  }

  Future<void> _onGenerateBill(
    GenerateBill event,
    Emitter<BillingState> emit,
  ) async {
    if (state.cartItems.isEmpty) return;

    emit(state.copyWith(isGenerating: true));

    final localId = _uuid.v4();
    final subtotal = state.cartItems.fold<double>(
      0,
      (sum, item) => sum + item.subtotal,
    );
    final taxAmount = state.cartItems.fold<double>(
      0,
      (sum, item) => sum + item.taxAmount,
    );
    final totalAmount = subtotal + taxAmount;

    final bill = BillModel(
      id: localId, // Server will assign real ID on sync
      shopId: event.shopId,
      billNumber: event.billNumber,
      createdBy: event.userId,
      items: state.cartItems
          .map((item) => BillItemModel(
                productId: item.product.id,
                productName: item.product.name,
                barcode: item.product.barcode,
                quantity: item.quantity,
                unitPrice: item.product.sellingPrice,
                taxRate: item.product.taxRate,
                taxAmount: item.subtotal * (item.product.taxRate / 100),
                total: item.total,
              ))
          .toList(),
      subtotal: subtotal,
      taxAmount: taxAmount,
      totalAmount: totalAmount,
      outputType: event.outputType,
      localId: localId,
      createdAt: DateTime.now().toIso8601String(),
    );

    final result = await billingRepository.saveBillLocally(bill);
    result.fold(
      (failure) => emit(state.copyWith(
        isGenerating: false,
        error: failure.message,
      )),
      (_) => emit(state.copyWith(
        cartItems: [],
        isGenerating: false,
        lastBill: bill,
        lastLookupResult: null,
      )),
    );
  }

  Future<void> _onLoadBillHistory(
    LoadBillHistory event,
    Emitter<BillingState> emit,
  ) async {
    final result = await billingRepository.getLocalBills();
    result.fold(
      (failure) => emit(state.copyWith(error: failure.message)),
      (bills) => emit(state.copyWith(bills: bills)),
    );
  }

  ShopProduct _modelToEntity(ShopProductModel model) {
    return ShopProduct(
      id: model.id,
      shopId: model.shopId,
      globalProductId: model.globalProductId,
      barcode: model.barcode,
      name: model.name,
      sellingPrice: model.sellingPrice,
      purchasePrice: model.purchasePrice,
      taxRate: model.taxRate,
      stockQuantity: model.stockQuantity,
      unit: model.unit,
      category: model.category,
      imageUrl: model.imageUrl,
      isActive: model.isActive,
      createdAt: DateTime.parse(model.createdAt),
      updatedAt: DateTime.parse(model.updatedAt),
    );
  }
}
