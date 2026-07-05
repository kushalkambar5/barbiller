part of 'billing_bloc.dart';

abstract class BillingEvent extends Equatable {
  const BillingEvent();
  @override
  List<Object?> get props => [];
}

/// Scan a barcode — triggers the tiered lookup flow.
class ScanBarcode extends BillingEvent {
  final String barcode;
  const ScanBarcode({required this.barcode});
  @override
  List<Object?> get props => [barcode];
}

/// Add a product to the cart (after import or manual entry).
class AddToCart extends BillingEvent {
  final ShopProduct product;
  final double quantity;
  const AddToCart({required this.product, this.quantity = 1});
  @override
  List<Object?> get props => [product, quantity];
}

/// Remove a product from the cart by barcode.
class RemoveFromCart extends BillingEvent {
  final String barcode;
  const RemoveFromCart({required this.barcode});
  @override
  List<Object?> get props => [barcode];
}

/// Update the quantity of a cart item.
class UpdateCartItemQuantity extends BillingEvent {
  final String barcode;
  final double quantity;
  const UpdateCartItemQuantity({
    required this.barcode,
    required this.quantity,
  });
  @override
  List<Object?> get props => [barcode, quantity];
}

/// Clear the entire cart.
class ClearCart extends BillingEvent {}

/// Dismiss the last barcode lookup result popup.
class DismissLookupResult extends BillingEvent {}

/// Generate a bill and save locally.
class GenerateBill extends BillingEvent {
  final String shopId;
  final String userId;
  final String billNumber;
  final String outputType; // 'printed' or 'pdf'
  const GenerateBill({
    required this.shopId,
    required this.userId,
    required this.billNumber,
    this.outputType = 'printed',
  });
  @override
  List<Object?> get props => [shopId, userId, billNumber, outputType];
}

/// Load bill history from local storage.
class LoadBillHistory extends BillingEvent {}
