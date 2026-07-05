import 'package:equatable/equatable.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../../shop/data/models/shop_model.dart';
import '../../../shop/domain/repositories/shop_repository.dart';
import '../../../product/domain/repositories/product_repository.dart';

part 'onboarding_event.dart';
part 'onboarding_state.dart';

class OnboardingBloc extends Bloc<OnboardingEvent, OnboardingState> {
  final ShopRepository shopRepository;
  final ProductRepository productRepository;

  OnboardingBloc({
    required this.shopRepository,
    required this.productRepository,
  }) : super(OnboardingState.initial()) {
    on<UpdateBusinessDetails>(_onUpdateBusinessDetails);
    on<SelectInvoiceTemplate>(_onSelectInvoiceTemplate);
    on<ToggleImportProduct>(_onToggleImportProduct);
    on<CompleteOnboarding>(_onCompleteOnboarding);
  }

  void _onUpdateBusinessDetails(
    UpdateBusinessDetails event,
    Emitter<OnboardingState> emit,
  ) {
    emit(state.copyWith(
      shopName: event.shopName,
      gstNumber: event.gstNumber,
      address: event.address,
      phone: event.phone,
      taxType: event.taxType,
      defaultTaxRate: event.defaultTaxRate,
    ));
  }

  void _onSelectInvoiceTemplate(
    SelectInvoiceTemplate event,
    Emitter<OnboardingState> emit,
  ) {
    emit(state.copyWith(selectedTemplate: event.template));
  }

  void _onToggleImportProduct(
    ToggleImportProduct event,
    Emitter<OnboardingState> emit,
  ) {
    final updated = List<Map<String, dynamic>>.from(state.importedProducts);
    final idx = updated.indexWhere((p) => p['barcode'] == event.product['barcode']);
    if (idx >= 0) {
      updated.removeAt(idx);
    } else {
      updated.add(event.product);
    }
    emit(state.copyWith(importedProducts: updated));
  }

  Future<void> _onCompleteOnboarding(
    CompleteOnboarding event,
    Emitter<OnboardingState> emit,
  ) async {
    emit(state.copyWith(isSubmitting: true, error: null));

    final shopId = 'shop_${DateTime.now().millisecondsSinceEpoch}';
    final ownerId = event.userId;

    final shop = ShopModel(
      id: shopId,
      ownerId: ownerId,
      name: state.shopName,
      gstNumber: state.gstNumber,
      addressLine1: state.address,
      city: event.city,
      state: event.state,
      pincode: event.pincode,
      phone: state.phone,
      taxType: state.taxType,
      defaultTaxRate: state.defaultTaxRate,
      invoiceTemplate: state.selectedTemplate,
      invoiceCounter: 0,
    );

    // Save shop local details
    final shopResult = await shopRepository.saveShopDetails(shop);

    if (shopResult.isLeft()) {
      emit(state.copyWith(
        isSubmitting: false,
        error: 'Failed to save shop details locally.',
      ));
      return;
    }

    // Save imported products to shop DB / cache
    for (final p in state.importedProducts) {
      final shopProductData = {
        'id': 'prod_${DateTime.now().millisecondsSinceEpoch}_${p['barcode']}',
        'shop_id': shopId,
        'global_product_id': p['id'],
        'barcode': p['barcode'],
        'name': p['name'],
        'selling_price': p['mrp'] ?? 0.0,
        'tax_rate': p['tax_rate'] ?? state.defaultTaxRate,
        'stock_quantity': 0,
        'unit': p['unit'] ?? 'piece',
        'category': p['category'],
        'image_url': p['image_url'],
        'is_active': true,
        'created_at': DateTime.now().toIso8601String(),
        'updated_at': DateTime.now().toIso8601String(),
      };

      // Add to remote + local cache
      await productRepository.addProduct(shopId, shopProductData);
    }

    emit(state.copyWith(isSubmitting: false, isCompleted: true));
  }
}
