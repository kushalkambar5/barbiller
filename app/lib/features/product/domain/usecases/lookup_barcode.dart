import '../../data/datasources/product_local_datasource.dart';
import '../../data/datasources/global_product_datasource.dart';
import '../../data/models/shop_product_model.dart';

/// Result of the tiered barcode lookup.
enum BarcodeResultType { foundLocal, foundGlobal, notFound }

class BarcodeResult {
  final BarcodeResultType type;
  final ShopProductModel? shopProduct;
  final GlobalProductResponse? globalProduct;
  final String barcode;

  const BarcodeResult._({
    required this.type,
    this.shopProduct,
    this.globalProduct,
    required this.barcode,
  });

  factory BarcodeResult.foundLocal(ShopProductModel product) {
    return BarcodeResult._(
      type: BarcodeResultType.foundLocal,
      shopProduct: product,
      barcode: product.barcode,
    );
  }

  factory BarcodeResult.foundGlobal(
      GlobalProductResponse product, String barcode) {
    return BarcodeResult._(
      type: BarcodeResultType.foundGlobal,
      globalProduct: product,
      barcode: barcode,
    );
  }

  factory BarcodeResult.notFound(String barcode) {
    return BarcodeResult._(
      type: BarcodeResultType.notFound,
      barcode: barcode,
    );
  }
}

/// Tiered barcode lookup use case.
///
/// Priority order:
/// 1. Local Hive cache (instant, offline) → auto-add to cart
/// 2. Global Products API (network) → show import popup
/// 3. Not found anywhere → show manual entry form
class LookupBarcodeUseCase {
  final ProductLocalDatasource localDatasource;
  final GlobalProductDatasource globalDatasource;

  LookupBarcodeUseCase({
    required this.localDatasource,
    required this.globalDatasource,
  });

  Future<BarcodeResult> call(String barcode) async {
    // Step 1: Check local Hive cache — instant, works offline
    final localProduct = localDatasource.getByBarcode(barcode);
    if (localProduct != null) {
      return BarcodeResult.foundLocal(localProduct);
    }

    // Step 2: Check global products API — requires network
    try {
      final globalProduct = await globalDatasource.getByBarcode(barcode);
      if (globalProduct != null) {
        return BarcodeResult.foundGlobal(globalProduct, barcode);
      }
    } catch (_) {
      // Network error — treat as not found
    }

    // Step 3: Not found anywhere
    return BarcodeResult.notFound(barcode);
  }
}
