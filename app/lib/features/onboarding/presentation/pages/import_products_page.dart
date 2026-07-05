import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../../../core/theme/app_theme.dart';
import '../bloc/onboarding_bloc.dart';

class ImportProductsPage extends StatefulWidget {
  const ImportProductsPage({super.key});

  @override
  State<ImportProductsPage> createState() => _ImportProductsPageState();
}

class _ImportProductsPageState extends State<ImportProductsPage> {
  String _searchQuery = '';

  // Seeded mock global products to showcase the browse & import flow
  final List<Map<String, dynamic>> _mockGlobalProducts = [
    {
      'id': 'gp_1',
      'barcode': '8901058002477',
      'name': 'Dettol Liquid Handwash 200ml',
      'brand': 'Reckitt',
      'category': 'Hygiene',
      'mrp': 99.00,
      'unit': 'piece',
      'tax_rate': 18.0,
    },
    {
      'id': 'gp_2',
      'barcode': '8901491101830',
      'name': 'Lays Potato Chips Classic 50g',
      'brand': 'PepsiCo',
      'category': 'Snacks',
      'mrp': 20.00,
      'unit': 'piece',
      'tax_rate': 12.0,
    },
    {
      'id': 'gp_3',
      'barcode': '8901030702883',
      'name': 'Red Label Tea 250g',
      'brand': 'HUL',
      'category': 'Beverages',
      'mrp': 110.00,
      'unit': 'piece',
      'tax_rate': 5.0,
    },
    {
      'id': 'gp_4',
      'barcode': '8901719114321',
      'name': 'Tata Salt 1kg',
      'brand': 'Tata Consumer',
      'category': 'Groceries',
      'mrp': 28.00,
      'unit': 'piece',
      'tax_rate': 0.0,
    },
    {
      'id': 'gp_5',
      'barcode': '8902080004122',
      'name': 'Amul Pure Ghee 1L',
      'brand': 'Amul',
      'category': 'Dairy',
      'mrp': 650.00,
      'unit': 'litre',
      'tax_rate': 12.0,
    },
  ];

  void _onComplete() {
    // Complete onboarding BLoC event
    context.read<OnboardingBloc>().add(
          const CompleteOnboarding(
            userId: 'default_user',
            city: 'New Delhi',
            state: 'Delhi',
            pincode: '110001',
          ),
        );
  }

  @override
  Widget build(BuildContext context) {
    final filtered = _mockGlobalProducts
        .where((p) => p['name']
            .toString()
            .toLowerCase()
            .contains(_searchQuery.toLowerCase()))
        .toList();

    return Scaffold(
      backgroundColor: AppTheme.backgroundColor,
      appBar: AppBar(
        title: Text(
          'Step 3 of 3',
          style: GoogleFonts.inter(
            fontSize: 14,
            fontWeight: FontWeight.w500,
            color: AppTheme.textMuted,
          ),
        ),
      ),
      body: BlocConsumer<OnboardingBloc, OnboardingState>(
        listener: (context, state) {
          if (state.isCompleted) {
            context.go('/');
          }
          if (state.error != null) {
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(
                content: Text(state.error!),
                backgroundColor: AppTheme.errorColor,
              ),
            );
          }
        },
        builder: (context, state) {
          return SafeArea(
            child: Padding(
              padding: const EdgeInsets.all(24.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Load Product Database',
                    style: GoogleFonts.poppins(
                      fontSize: 26,
                      fontWeight: FontWeight.bold,
                      color: AppTheme.textPrimary,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    'Import popular products into your shop catalog to start billing instantly.',
                    style: GoogleFonts.inter(
                      fontSize: 14,
                      color: AppTheme.textSecondary,
                    ),
                  ),
                  const SizedBox(height: 20),

                  // Search Bar
                  TextField(
                    onChanged: (val) {
                      setState(() {
                        _searchQuery = val;
                      });
                    },
                    decoration: InputDecoration(
                      prefixIcon: const Icon(Icons.search),
                      hintText: 'Search global database...',
                      fillColor: AppTheme.surfaceColor,
                      filled: true,
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12),
                        borderSide: BorderSide.none,
                      ),
                    ),
                  ),
                  const SizedBox(height: 16),

                  // Products List
                  Expanded(
                    child: filtered.isEmpty
                        ? Center(
                            child: Text(
                              'No products found.',
                              style: GoogleFonts.inter(color: AppTheme.textMuted),
                            ),
                          )
                        : ListView.builder(
                            itemCount: filtered.length,
                            itemBuilder: (context, index) {
                              final p = filtered[index];
                              final isSelected = state.importedProducts
                                  .any((item) => item['id'] == p['id']);

                              return Container(
                                margin: const EdgeInsets.only(bottom: 8),
                                decoration: BoxDecoration(
                                  color: AppTheme.surfaceColor,
                                  borderRadius: BorderRadius.circular(12),
                                  border: Border.all(
                                    color: isSelected
                                        ? AppTheme.primaryColor
                                        : AppTheme.borderColor,
                                  ),
                                ),
                                child: CheckboxListTile(
                                  value: isSelected,
                                  activeColor: AppTheme.primaryColor,
                                  onChanged: (_) {
                                    context.read<OnboardingBloc>().add(
                                          ToggleImportProduct(product: p),
                                        );
                                  },
                                  title: Text(
                                    p['name'] as String,
                                    style: GoogleFonts.poppins(
                                      fontSize: 13,
                                      fontWeight: FontWeight.w600,
                                    ),
                                  ),
                                  subtitle: Text(
                                    '${p['brand']} • MRP: ₹${p['mrp']}',
                                    style: GoogleFonts.inter(fontSize: 11),
                                  ),
                                  secondary: const Icon(
                                    Icons.fastfood_outlined,
                                    color: AppTheme.primaryColor,
                                  ),
                                ),
                              );
                            },
                          ),
                  ),
                  const SizedBox(height: 20),

                  // Complete Button
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton(
                      onPressed: state.isSubmitting ? null : _onComplete,
                      child: state.isSubmitting
                          ? const CircularProgressIndicator(
                              color: AppTheme.textOnPrimary,
                            )
                          : const Text('Complete Setup'),
                    ),
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }
}
