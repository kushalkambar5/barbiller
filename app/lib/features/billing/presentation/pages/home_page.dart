import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:mobile_scanner/mobile_scanner.dart';
import '../../../../core/theme/app_theme.dart';
import '../bloc/billing_bloc.dart';
import '../../../product/domain/usecases/lookup_barcode.dart';
import '../widgets/cart_panel.dart';
import '../widgets/global_product_import_dialog.dart';
import '../widgets/new_product_form.dart';

/// Home page — the core billing screen.
///
/// Layout: Scanner (top) + Cart (bottom panel)
/// When a barcode is scanned, the tiered lookup triggers:
///   1. Local hit → auto-add to cart
///   2. Global hit → import popup
///   3. Not found → manual entry form
class HomePage extends StatefulWidget {
  const HomePage({super.key});

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  final MobileScannerController _scannerController = MobileScannerController(
    detectionSpeed: DetectionSpeed.normal,
    facing: CameraFacing.back,
    torchEnabled: false,
  );

  bool _isTorchOn = false;
  String? _lastScannedCode;

  @override
  void dispose() {
    _scannerController.dispose();
    super.dispose();
  }

  void _onBarcodeDetected(BarcodeCapture capture) {
    final barcode = capture.barcodes.firstOrNull?.rawValue;
    if (barcode == null || barcode == _lastScannedCode) return;

    _lastScannedCode = barcode;
    context.read<BillingBloc>().add(ScanBarcode(barcode: barcode));

    // Reset after 2 seconds to allow re-scanning same code
    Future.delayed(const Duration(seconds: 2), () {
      if (mounted) {
        setState(() => _lastScannedCode = null);
      }
    });
  }

  void _toggleTorch() {
    _scannerController.toggleTorch();
    setState(() => _isTorchOn = !_isTorchOn);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.backgroundColor,
      body: BlocListener<BillingBloc, BillingState>(
        listenWhen: (prev, curr) =>
            prev.lastLookupResult != curr.lastLookupResult,
        listener: (context, state) {
          if (state.lastLookupResult == null) return;

          switch (state.lastLookupResult!.type) {
            case BarcodeResultType.foundLocal:
              // Auto-added — show brief confirmation
              ScaffoldMessenger.of(context).showSnackBar(
                SnackBar(
                  content: Text(
                    '✓ ${state.lastLookupResult!.shopProduct!.name} added',
                    style: GoogleFonts.inter(fontWeight: FontWeight.w500),
                  ),
                  backgroundColor: AppTheme.primaryColor,
                  duration: const Duration(seconds: 1),
                ),
              );
              break;

            case BarcodeResultType.foundGlobal:
              // Show import dialog
              showModalBottomSheet(
                context: context,
                isScrollControlled: true,
                backgroundColor: Colors.transparent,
                builder: (_) => GlobalProductImportDialog(
                  globalProduct: state.lastLookupResult!.globalProduct!,
                  onImport: (shopProduct) {
                    context.read<BillingBloc>().add(
                          AddToCart(product: shopProduct),
                        );
                    context.read<BillingBloc>().add(DismissLookupResult());
                  },
                  onCancel: () {
                    context.read<BillingBloc>().add(DismissLookupResult());
                    Navigator.of(context).pop();
                  },
                ),
              );
              break;

            case BarcodeResultType.notFound:
              // Show manual entry form
              showModalBottomSheet(
                context: context,
                isScrollControlled: true,
                backgroundColor: Colors.transparent,
                builder: (_) => NewProductForm(
                  barcode: state.lastLookupResult!.barcode,
                  onSubmit: (shopProduct) {
                    context.read<BillingBloc>().add(
                          AddToCart(product: shopProduct),
                        );
                    context.read<BillingBloc>().add(DismissLookupResult());
                  },
                  onCancel: () {
                    context.read<BillingBloc>().add(DismissLookupResult());
                    Navigator.of(context).pop();
                  },
                ),
              );
              break;
          }
        },
        child: SafeArea(
          child: Column(
            children: [
              // ── Header ──
              _buildHeader(),

              // ── Scanner Area ──
              Expanded(
                flex: 5,
                child: _buildScannerArea(),
              ),

              // ── Cart Panel ──
              const Expanded(
                flex: 5,
                child: CartPanel(),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildHeader() {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      child: Row(
        children: [
          // Brand mark
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: AppTheme.primaryColor.withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(10),
            ),
            child: const Icon(
              Icons.qr_code_scanner_rounded,
              color: AppTheme.primaryColor,
              size: 22,
            ),
          ),
          const SizedBox(width: 12),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Scan Barcode',
                style: GoogleFonts.poppins(
                  fontSize: 18,
                  fontWeight: FontWeight.w600,
                  color: AppTheme.textPrimary,
                ),
              ),
              Text(
                'Place the barcode inside the frame',
                style: GoogleFonts.inter(
                  fontSize: 12,
                  color: AppTheme.textMuted,
                ),
              ),
            ],
          ),
          const Spacer(),
          // Torch toggle
          GestureDetector(
            onTap: _toggleTorch,
            child: Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: _isTorchOn
                    ? AppTheme.primaryColor
                    : AppTheme.surfaceColor,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: AppTheme.borderColor),
              ),
              child: Icon(
                _isTorchOn
                    ? Icons.flashlight_on_rounded
                    : Icons.flashlight_off_rounded,
                size: 20,
                color: _isTorchOn
                    ? AppTheme.textOnPrimary
                    : AppTheme.textSecondary,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildScannerArea() {
    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 16),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: AppTheme.borderColor, width: 2),
      ),
      clipBehavior: Clip.antiAlias,
      child: Stack(
        children: [
          // Camera
          MobileScanner(
            controller: _scannerController,
            onDetect: _onBarcodeDetected,
          ),

          // Corner indicators
          Positioned.fill(
            child: CustomPaint(
              painter: _ScannerOverlayPainter(),
            ),
          ),

          // Scanning indicator
          BlocBuilder<BillingBloc, BillingState>(
            buildWhen: (prev, curr) => prev.isScanning != curr.isScanning,
            builder: (context, state) {
              if (!state.isScanning) return const SizedBox.shrink();
              return const Center(
                child: CircularProgressIndicator(
                  color: AppTheme.primaryColor,
                  strokeWidth: 3,
                ),
              );
            },
          ),
        ],
      ),
    );
  }
}

/// Paints green corner brackets on the scanner overlay.
class _ScannerOverlayPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = AppTheme.scannerCorner
      ..strokeWidth = 4
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round;

    const cornerLength = 30.0;
    const margin = 32.0;

    final rect = Rect.fromLTRB(
      margin,
      margin,
      size.width - margin,
      size.height - margin,
    );

    // Top-left
    canvas.drawLine(rect.topLeft, Offset(rect.left + cornerLength, rect.top), paint);
    canvas.drawLine(rect.topLeft, Offset(rect.left, rect.top + cornerLength), paint);

    // Top-right
    canvas.drawLine(rect.topRight, Offset(rect.right - cornerLength, rect.top), paint);
    canvas.drawLine(rect.topRight, Offset(rect.right, rect.top + cornerLength), paint);

    // Bottom-left
    canvas.drawLine(rect.bottomLeft, Offset(rect.left + cornerLength, rect.bottom), paint);
    canvas.drawLine(rect.bottomLeft, Offset(rect.left, rect.bottom - cornerLength), paint);

    // Bottom-right
    canvas.drawLine(rect.bottomRight, Offset(rect.right - cornerLength, rect.bottom), paint);
    canvas.drawLine(rect.bottomRight, Offset(rect.right, rect.bottom - cornerLength), paint);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
