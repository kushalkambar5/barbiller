import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../product/data/datasources/global_product_datasource.dart';
import '../../../product/domain/entities/shop_product.dart';

/// Bottom sheet dialog shown when a scanned barcode is found in the
/// global product database but NOT in the user's shop inventory.
///
/// Auto-fills product details from global DB and lets the user
/// customize selling price, tax rate, and stock for their shop.
class GlobalProductImportDialog extends StatefulWidget {
  final GlobalProductResponse globalProduct;
  final Function(ShopProduct) onImport;
  final VoidCallback onCancel;

  const GlobalProductImportDialog({
    super.key,
    required this.globalProduct,
    required this.onImport,
    required this.onCancel,
  });

  @override
  State<GlobalProductImportDialog> createState() =>
      _GlobalProductImportDialogState();
}

class _GlobalProductImportDialogState
    extends State<GlobalProductImportDialog> {
  late final TextEditingController _priceController;
  late final TextEditingController _taxController;
  late final TextEditingController _stockController;

  @override
  void initState() {
    super.initState();
    _priceController = TextEditingController(
      text: widget.globalProduct.mrp?.toStringAsFixed(2) ?? '',
    );
    _taxController = TextEditingController(
      text: widget.globalProduct.taxRate?.toStringAsFixed(1) ?? '18.0',
    );
    _stockController = TextEditingController(text: '0');
  }

  @override
  void dispose() {
    _priceController.dispose();
    _taxController.dispose();
    _stockController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final gp = widget.globalProduct;

    return Container(
      padding: EdgeInsets.only(
        bottom: MediaQuery.of(context).viewInsets.bottom,
      ),
      decoration: const BoxDecoration(
        color: AppTheme.surfaceColor,
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Handle
            Center(
              child: Container(
                width: 40,
                height: 4,
                decoration: BoxDecoration(
                  color: AppTheme.borderColor,
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
            ),
            const SizedBox(height: 20),

            // Header
            Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(10),
                  decoration: BoxDecoration(
                    color: AppTheme.warningColor.withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: const Icon(
                    Icons.info_outline_rounded,
                    color: AppTheme.warningColor,
                    size: 24,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Product Not in Your Inventory',
                        style: GoogleFonts.poppins(
                          fontSize: 16,
                          fontWeight: FontWeight.w600,
                          color: AppTheme.textPrimary,
                        ),
                      ),
                      Text(
                        'Add it to your shop?',
                        style: GoogleFonts.inter(
                          fontSize: 12,
                          color: AppTheme.textMuted,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 20),

            // Product details card
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: AppTheme.cardColorAlt,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: AppTheme.borderColor),
              ),
              child: Row(
                children: [
                  // Product image placeholder
                  Container(
                    width: 60,
                    height: 60,
                    decoration: BoxDecoration(
                      color: AppTheme.backgroundColor,
                      borderRadius: BorderRadius.circular(12),
                      image: gp.imageUrl != null
                          ? DecorationImage(
                              image: NetworkImage(gp.imageUrl!),
                              fit: BoxFit.cover,
                            )
                          : null,
                    ),
                    child: gp.imageUrl == null
                        ? const Icon(Icons.inventory_2_outlined,
                            color: AppTheme.textMuted, size: 28)
                        : null,
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          gp.name,
                          style: GoogleFonts.poppins(
                            fontSize: 14,
                            fontWeight: FontWeight.w600,
                            color: AppTheme.textPrimary,
                          ),
                        ),
                        if (gp.brand != null)
                          Text(
                            gp.brand!,
                            style: GoogleFonts.inter(
                              fontSize: 12,
                              color: AppTheme.textMuted,
                            ),
                          ),
                        if (gp.category != null)
                          Container(
                            margin: const EdgeInsets.only(top: 4),
                            padding: const EdgeInsets.symmetric(
                              horizontal: 8,
                              vertical: 2,
                            ),
                            decoration: BoxDecoration(
                              color:
                                  AppTheme.primaryColor.withValues(alpha: 0.1),
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: Text(
                              gp.category!,
                              style: GoogleFonts.inter(
                                fontSize: 10,
                                fontWeight: FontWeight.w500,
                                color: AppTheme.primaryDark,
                              ),
                            ),
                          ),
                      ],
                    ),
                  ),
                  if (gp.mrp != null)
                    Text(
                      '₹${gp.mrp!.toStringAsFixed(2)}',
                      style: GoogleFonts.poppins(
                        fontSize: 16,
                        fontWeight: FontWeight.w700,
                        color: AppTheme.primaryColor,
                      ),
                    ),
                ],
              ),
            ),
            const SizedBox(height: 20),

            // Editable shop details
            Text(
              'Your Shop Details',
              style: GoogleFonts.poppins(
                fontSize: 14,
                fontWeight: FontWeight.w600,
                color: AppTheme.textPrimary,
              ),
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _priceController,
                    keyboardType: TextInputType.number,
                    decoration: InputDecoration(
                      labelText: 'Selling Price',
                      prefixText: '₹ ',
                      labelStyle: GoogleFonts.inter(fontSize: 13),
                    ),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: TextField(
                    controller: _taxController,
                    keyboardType: TextInputType.number,
                    decoration: InputDecoration(
                      labelText: 'Tax Rate',
                      suffixText: '%',
                      labelStyle: GoogleFonts.inter(fontSize: 13),
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _stockController,
              keyboardType: TextInputType.number,
              decoration: InputDecoration(
                labelText: 'Initial Stock',
                labelStyle: GoogleFonts.inter(fontSize: 13),
              ),
            ),
            const SizedBox(height: 24),

            // Action buttons
            Row(
              children: [
                Expanded(
                  child: OutlinedButton(
                    onPressed: widget.onCancel,
                    style: OutlinedButton.styleFrom(
                      padding: const EdgeInsets.symmetric(vertical: 14),
                    ),
                    child: const Text('Cancel'),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  flex: 2,
                  child: ElevatedButton.icon(
                    onPressed: () {
                      final product = ShopProduct(
                        id: '', // Server assigns
                        shopId: '', // Set by BLoC
                        globalProductId: gp.id,
                        barcode: gp.barcode,
                        name: gp.name,
                        sellingPrice:
                            double.tryParse(_priceController.text) ??
                                gp.mrp ??
                                0,
                        taxRate:
                            double.tryParse(_taxController.text) ??
                                gp.taxRate ??
                                18,
                        stockQuantity:
                            int.tryParse(_stockController.text) ?? 0,
                        unit: gp.unit,
                        category: gp.category,
                        imageUrl: gp.imageUrl,
                        createdAt: DateTime.now(),
                        updatedAt: DateTime.now(),
                      );
                      widget.onImport(product);
                      Navigator.of(context).pop();
                    },
                    icon: const Icon(Icons.add_rounded, size: 20),
                    label: const Text('Add to My Shop'),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
