import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

import 'config/routes/app_routes.dart';
import 'core/data/local_database.dart';
import 'core/service_locator.dart';
import 'core/theme/app_theme.dart';
import 'features/billing/presentation/bloc/billing_bloc.dart';
import 'features/product/presentation/bloc/product_bloc.dart';
import 'features/shop/presentation/bloc/shop_bloc.dart';
import 'features/onboarding/presentation/bloc/onboarding_bloc.dart';
import 'core/network/sync_engine.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // Lock orientation to portrait
  await SystemChrome.setPreferredOrientations([
    DeviceOrientation.portraitUp,
    DeviceOrientation.portraitDown,
  ]);

  // Set status bar style
  SystemChrome.setSystemUIOverlayStyle(const SystemUiOverlayStyle(
    statusBarColor: Colors.transparent,
    statusBarIconBrightness: Brightness.dark,
  ));

  // Initialize local database (Hive)
  await LocalDatabase.init();

  // Initialize dependency injection
  await initServiceLocator();

  // Initialize sync engine monitoring reconnects
  sl<SyncEngine>().init();

  runApp(const BarBillerApp());
}

class BarBillerApp extends StatelessWidget {
  const BarBillerApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MultiBlocProvider(
      providers: [
        BlocProvider<BillingBloc>(
          create: (_) => sl<BillingBloc>(),
        ),
        BlocProvider<ProductBloc>(
          create: (_) => sl<ProductBloc>(),
        ),
        BlocProvider<ShopBloc>(
          create: (_) => sl<ShopBloc>()..add(LoadShopDetails()),
        ),
        BlocProvider<OnboardingBloc>(
          create: (_) => sl<OnboardingBloc>(),
        ),
      ],
      child: MaterialApp.router(
        title: 'BarBiller',
        debugShowCheckedModeBanner: false,
        theme: AppTheme.lightTheme,
        routerConfig: appRouter,
      ),
    );
  }
}
