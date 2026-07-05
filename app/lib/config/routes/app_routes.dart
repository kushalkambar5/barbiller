import 'package:go_router/go_router.dart';
import '../../features/auth/presentation/pages/login_page.dart';
import '../../features/auth/presentation/pages/signup_page.dart';
import '../../features/onboarding/presentation/pages/business_details_page.dart';
import '../../features/onboarding/presentation/pages/choose_template_page.dart';
import '../../features/onboarding/presentation/pages/import_products_page.dart';
import '../../features/billing/presentation/pages/home_page.dart';
import '../../features/billing/presentation/pages/bill_history_page.dart';
import '../../features/billing/presentation/pages/bill_detail_page.dart';
import '../../features/product/presentation/pages/product_list_page.dart';
import '../../features/product/presentation/pages/add_product_page.dart';
import '../../features/settings/presentation/pages/settings_page.dart';
import '../../features/analytics/presentation/pages/analytics_page.dart';
import '../../features/shop/presentation/pages/shop_details_page.dart';
import '../../features/shop/presentation/pages/staff_management_page.dart';
import '../../core/widgets/main_shell.dart';

/// Application route configuration using go_router.
///
/// Uses StatefulShellRoute for persistent bottom navigation
/// per the flutter-setup-declarative-routing skill.
final GoRouter appRouter = GoRouter(
  initialLocation: '/login',
  debugLogDiagnostics: true,
  routes: [
    // ── Auth Routes (no bottom nav) ──
    GoRoute(
      path: '/login',
      name: 'login',
      builder: (context, state) => const LoginPage(),
    ),
    GoRoute(
      path: '/signup',
      name: 'signup',
      builder: (context, state) => const SignupPage(),
    ),

    // ── Onboarding Routes (no bottom nav) ──
    GoRoute(
      path: '/onboarding/business-details',
      name: 'businessDetails',
      builder: (context, state) => const BusinessDetailsPage(),
    ),
    GoRoute(
      path: '/onboarding/choose-template',
      name: 'chooseTemplate',
      builder: (context, state) => const ChooseTemplatePage(),
    ),
    GoRoute(
      path: '/onboarding/import-products',
      name: 'importProducts',
      builder: (context, state) => const ImportProductsPage(),
    ),

    // ── Main App with Bottom Nav Shell ──
    StatefulShellRoute.indexedStack(
      builder: (context, state, navigationShell) {
        return MainShell(navigationShell: navigationShell);
      },
      branches: [
        // Tab 0: Home (Scanner + Billing)
        StatefulShellBranch(
          routes: [
            GoRoute(
              path: '/',
              name: 'home',
              builder: (context, state) => const HomePage(),
            ),
          ],
        ),

        // Tab 1: Bills
        StatefulShellBranch(
          routes: [
            GoRoute(
              path: '/bills',
              name: 'bills',
              builder: (context, state) => const BillHistoryPage(),
              routes: [
                GoRoute(
                  path: ':billId',
                  name: 'billDetail',
                  builder: (context, state) => BillDetailPage(
                    billId: state.pathParameters['billId']!,
                  ),
                ),
              ],
            ),
          ],
        ),

        // Tab 2: Products
        StatefulShellBranch(
          routes: [
            GoRoute(
              path: '/products',
              name: 'products',
              builder: (context, state) => const ProductListPage(),
              routes: [
                GoRoute(
                  path: 'add',
                  name: 'addProduct',
                  builder: (context, state) => const AddProductPage(),
                ),
              ],
            ),
          ],
        ),

        // Tab 3: Reports
        StatefulShellBranch(
          routes: [
            GoRoute(
              path: '/reports',
              name: 'reports',
              builder: (context, state) => const AnalyticsPage(),
            ),
          ],
        ),
      ],
    ),

    // ── Settings (full-screen, no bottom nav) ──
    GoRoute(
      path: '/settings',
      name: 'settings',
      builder: (context, state) => const SettingsPage(),
    ),
    GoRoute(
      path: '/shop-details',
      name: 'shopDetails',
      builder: (context, state) => const ShopDetailsPage(),
    ),
    GoRoute(
      path: '/staff-management',
      name: 'staffManagement',
      builder: (context, state) => const StaffManagementPage(),
    ),
  ],
);
