import 'package:equatable/equatable.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../domain/repositories/shop_repository.dart';
import '../../data/models/shop_model.dart';

part 'shop_event.dart';
part 'shop_state.dart';

class ShopBloc extends Bloc<ShopEvent, ShopState> {
  final ShopRepository shopRepository;

  ShopBloc({required this.shopRepository}) : super(ShopInitial()) {
    on<LoadShopDetails>(_onLoadShopDetails);
    on<SaveShopDetails>(_onSaveShopDetails);
  }

  Future<void> _onLoadShopDetails(
    LoadShopDetails event,
    Emitter<ShopState> emit,
  ) async {
    emit(ShopLoading());
    final result = await shopRepository.getShopDetails();
    result.fold(
      (failure) => emit(ShopError(message: failure.message)),
      (shop) => emit(ShopLoaded(shop: shop)),
    );
  }

  Future<void> _onSaveShopDetails(
    SaveShopDetails event,
    Emitter<ShopState> emit,
  ) async {
    emit(ShopLoading());
    final result = await shopRepository.saveShopDetails(event.shop);
    result.fold(
      (failure) => emit(ShopError(message: failure.message)),
      (_) => emit(ShopLoaded(shop: event.shop)),
    );
  }
}
