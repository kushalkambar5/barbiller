import 'package:print_bluetooth_thermal/print_bluetooth_thermal.dart';
import '../../features/billing/data/models/bill_model.dart';
import '../../features/shop/data/models/shop_model.dart';

class PrinterHelper {
  /// Scan for available Bluetooth print devices.
  static Future<List<BluetoothInfo>> getBluetoothDevices() async {
    try {
      final devices = await PrintBluetoothThermal.pairedBluetooths;
      return devices;
    } catch (_) {
      return [];
    }
  }

  /// Connect to a Bluetooth print device.
  static Future<bool> connect(String macAddress) async {
    try {
      final result = await PrintBluetoothThermal.connect(
        macPrinterAddress: macAddress,
      );
      return result;
    } catch (_) {
      return false;
    }
  }

  /// Verify printer connection status.
  static Future<bool> get isConnected async {
    try {
      return await PrintBluetoothThermal.connectionStatus;
    } catch (_) {
      return false;
    }
  }

  /// Prints a simple receipt byte layout.
  static Future<bool> printReceipt({
    required BillModel bill,
    required ShopModel shop,
    bool is80mm = false,
  }) async {
    final connected = await isConnected;
    if (!connected) return false;

    // Create Esc Pos layout print data
    List<int> bytes = [];

    // Header
    bytes += [27, 97, 1]; // Align Center
    bytes += _textBytes('${shop.name}\n');
    bytes += _textBytes('${shop.addressLine1}\n');
    if (shop.gstNumber != null) {
      bytes += _textBytes('GSTIN: ${shop.gstNumber}\n');
    }
    bytes += _textBytes('Phone: ${shop.phone}\n');
    bytes += _textBytes('--------------------------------\n');

    // Title
    bytes += _textBytes('TAX INVOICE\n');
    bytes += [27, 97, 0]; // Align Left
    bytes += _textBytes('Inv No: ${bill.billNumber}\n');
    bytes += _textBytes('Date: ${bill.createdAt.substring(0, 10)}\n');
    bytes += _textBytes('--------------------------------\n');

    // Items
    for (final item in bill.items) {
      final line = '${item.productName.padRight(16)} x${item.quantity.toStringAsFixed(0)}  ₹${item.total.toStringAsFixed(2)}\n';
      bytes += _textBytes(line);
    }
    bytes += _textBytes('--------------------------------\n');

    // Summary
    bytes += [27, 97, 2]; // Align Right
    bytes += _textBytes('Subtotal:  ₹${bill.subtotal.toStringAsFixed(2)}\n');
    bytes += _textBytes('GST Total:  ₹${bill.taxAmount.toStringAsFixed(2)}\n');
    bytes += _textBytes('Grand Total: ₹${bill.totalAmount.toStringAsFixed(2)}\n');
    bytes += _textBytes('--------------------------------\n');

    // Footer
    bytes += [27, 97, 1]; // Center
    if (shop.footerText != null) {
      bytes += _textBytes('${shop.footerText}\n');
    }
    bytes += _textBytes('Thank you for shopping!\n\n\n\n');

    // Send print job
    final result = await PrintBluetoothThermal.writeBytes(bytes);
    return result;
  }

  static List<int> _textBytes(String text) {
    return text.codeUnits;
  }
}
