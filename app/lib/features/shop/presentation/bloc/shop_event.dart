part of 'shop_bloc.dart';

abstract class ShopEvent extends Equatable {
  const ShopEvent();

  @override
  List<Object?> get props => [];
}

class LoadShopDetails extends ShopEvent {}

class SaveShopDetails extends ShopEvent {
  final ShopModel shop;

  const SaveShopDetails({required this.shop});

  @override
  List<Object?> get props => [shop];
}
