part of 'billing_bloc.dart';

class BillingState extends Equatable {
  final List<CartItem> cartItems;
  final bool isScanning;
  final bool isGenerating;
  final BarcodeResult? lastLookupResult;
  final BillModel? lastBill;
  final List<BillModel> bills;
  final String? error;

  const BillingState({
    required this.cartItems,
    this.isScanning = false,
    this.isGenerating = false,
    this.lastLookupResult,
    this.lastBill,
    this.bills = const [],
    this.error,
  });

  factory BillingState.initial() {
    return const BillingState(cartItems: []);
  }

  /// Total items count in cart.
  int get totalItems => cartItems.length;

  /// Cart subtotal (before tax).
  double get subtotal =>
      cartItems.fold<double>(0, (sum, item) => sum + item.subtotal);

  /// Total tax amount.
  double get taxTotal =>
      cartItems.fold<double>(0, (sum, item) => sum + item.taxAmount);

  /// Grand total (subtotal + tax).
  double get grandTotal => subtotal + taxTotal;

  /// Total quantity of all items.
  double get totalQuantity =>
      cartItems.fold<double>(0, (sum, item) => sum + item.quantity);

  BillingState copyWith({
    List<CartItem>? cartItems,
    bool? isScanning,
    bool? isGenerating,
    BarcodeResult? lastLookupResult,
    BillModel? lastBill,
    List<BillModel>? bills,
    String? error,
  }) {
    return BillingState(
      cartItems: cartItems ?? this.cartItems,
      isScanning: isScanning ?? this.isScanning,
      isGenerating: isGenerating ?? this.isGenerating,
      lastLookupResult: lastLookupResult,
      lastBill: lastBill ?? this.lastBill,
      bills: bills ?? this.bills,
      error: error,
    );
  }

  @override
  List<Object?> get props => [
        cartItems,
        isScanning,
        isGenerating,
        lastLookupResult,
        lastBill,
        bills,
        error,
      ];
}
