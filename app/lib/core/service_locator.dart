import 'package:get_it/get_it.dart';

import 'data/api_client.dart';
import 'data/local_database.dart';
import '../../features/product/data/datasources/product_local_datasource.dart';
import '../../features/product/data/datasources/product_remote_datasource.dart';
import '../../features/product/data/datasources/global_product_datasource.dart';
import '../../features/product/data/repositories/product_repository_impl.dart';
import '../../features/product/domain/repositories/product_repository.dart';
import '../../features/product/domain/usecases/lookup_barcode.dart';
import '../../features/product/presentation/bloc/product_bloc.dart';
import '../../features/billing/data/repositories/billing_repository_impl.dart';
import '../../features/billing/domain/repositories/billing_repository.dart';
import '../../features/billing/presentation/bloc/billing_bloc.dart';
import '../../features/shop/domain/repositories/shop_repository.dart';
import '../../features/shop/data/repositories/shop_repository_impl.dart';
import '../../features/shop/presentation/bloc/shop_bloc.dart';
import '../../features/onboarding/presentation/bloc/onboarding_bloc.dart';
import 'network/sync_engine.dart';

final sl = GetIt.instance;

/// Register all dependencies in the service locator.
///
/// Following the flutter-apply-architecture-best-practices skill:
/// Services → Repositories → Use Cases → ViewModels/BLoCs
Future<void> initServiceLocator() async {
  // ── Core ──
  sl.registerLazySingleton<ApiClient>(() => ApiClient());

  // ── Data Sources ──
  sl.registerLazySingleton<ProductLocalDatasource>(
    () => ProductLocalDatasource(box: LocalDatabase.shopProductsBox),
  );
  sl.registerLazySingleton<ProductRemoteDatasource>(
    () => ProductRemoteDatasource(apiClient: sl()),
  );
  sl.registerLazySingleton<GlobalProductDatasource>(
    () => GlobalProductDatasource(apiClient: sl()),
  );

  // ── Repositories ──
  sl.registerLazySingleton<ProductRepository>(
    () => ProductRepositoryImpl(
      localDatasource: sl(),
      remoteDatasource: sl(),
      globalDatasource: sl(),
    ),
  );
  sl.registerLazySingleton<BillingRepository>(
    () => BillingRepositoryImpl(),
  );

  // ── Use Cases ──
  sl.registerLazySingleton<LookupBarcodeUseCase>(
    () => LookupBarcodeUseCase(
      localDatasource: sl(),
      globalDatasource: sl(),
    ),
  );

  // ── BLoCs ──
  sl.registerFactory<ProductBloc>(
    () => ProductBloc(productRepository: sl()),
  );
  sl.registerFactory<BillingBloc>(
    () => BillingBloc(
      lookupBarcode: sl(),
      billingRepository: sl(),
      productLocalDatasource: sl(),
    ),
  );

  // ── Shop Module ──
  sl.registerLazySingleton<ShopRepository>(
    () => ShopRepositoryImpl(),
  );
  sl.registerFactory<ShopBloc>(
    () => ShopBloc(shopRepository: sl()),
  );
  sl.registerFactory<OnboardingBloc>(
    () => OnboardingBloc(
      shopRepository: sl(),
      productRepository: sl(),
    ),
  );

  // ── Sync Engine ──
  sl.registerLazySingleton<SyncEngine>(
    () => SyncEngine(
      billingRepository: sl(),
      apiClient: sl(),
    ),
  );
}
