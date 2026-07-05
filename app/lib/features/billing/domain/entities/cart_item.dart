import 'package:equatable/equatable.dart';
import '../../../product/domain/entities/shop_product.dart';

/// A single item in the billing cart.
class CartItem extends Equatable {
  final ShopProduct product;
  final double quantity;

  const CartItem({
    required this.product,
    this.quantity = 1,
  });

  /// Line total before tax.
  double get subtotal => product.sellingPrice * quantity;

  /// Tax amount for this line item.
  double get taxAmount => subtotal * (product.taxRate / 100);

  /// Line total including tax.
  double get total => subtotal + taxAmount;

  CartItem copyWith({
    ShopProduct? product,
    double? quantity,
  }) {
    return CartItem(
      product: product ?? this.product,
      quantity: quantity ?? this.quantity,
    );
  }

  @override
  List<Object?> get props => [product, quantity];
}
