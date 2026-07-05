import 'dart:io';
import 'package:pdf/pdf.dart';
import 'package:pdf/widgets.dart' as pw;
import 'package:path_provider/path_provider.dart';
import 'package:share_plus/share_plus.dart';
import '../../features/billing/data/models/bill_model.dart';
import '../../features/shop/data/models/shop_model.dart';

class PdfGenerator {
  /// Generates a PDF invoice and saves/shares it.
  static Future<File> generateInvoicePdf({
    required BillModel bill,
    required ShopModel shop,
  }) async {
    final pdf = pw.Document();

    pdf.addPage(
      pw.MultiPage(
        pageFormat: PdfPageFormat.a4,
        margin: const pw.EdgeInsets.all(32),
        build: (context) {
          return [
            // Header: Shop Name & Invoice Title
            pw.Row(
              mainAxisAlignment: pw.MainAxisAlignment.spaceBetween,
              children: [
                pw.Column(
                  crossAxisAlignment: pw.CrossAxisAlignment.start,
                  children: [
                    pw.Text(
                      shop.name,
                      style: pw.TextStyle(
                        fontSize: 24,
                        fontWeight: pw.FontWeight.bold,
                      ),
                    ),
                    pw.SizedBox(height: 4),
                    pw.Text(shop.addressLine1, style: const pw.TextStyle(fontSize: 10)),
                    if (shop.addressLine2 != null)
                      pw.Text(shop.addressLine2!, style: const pw.TextStyle(fontSize: 10)),
                    pw.Text('${shop.city}, ${shop.state} - ${shop.pincode}',
                        style: const pw.TextStyle(fontSize: 10)),
                    pw.Text('Phone: ${shop.phone}', style: const pw.TextStyle(fontSize: 10)),
                    if (shop.gstNumber != null && shop.gstNumber!.isNotEmpty)
                      pw.Text('GSTIN: ${shop.gstNumber}',
                          style: pw.TextStyle(
                            fontSize: 10,
                            fontWeight: pw.FontWeight.bold,
                          )),
                  ],
                ),
                pw.Column(
                  crossAxisAlignment: pw.CrossAxisAlignment.end,
                  children: [
                    pw.Text(
                      'TAX INVOICE',
                      style: pw.TextStyle(
                        fontSize: 20,
                        fontWeight: pw.FontWeight.bold,
                        color: PdfColor.fromHex('#22C55E'),
                      ),
                    ),
                    pw.SizedBox(height: 8),
                    pw.Text('Invoice No: ${bill.billNumber}',
                        style: pw.TextStyle(fontWeight: pw.FontWeight.bold)),
                    pw.Text('Date: ${_formatDate(bill.createdAt)}'),
                  ],
                ),
              ],
            ),
            pw.Divider(thickness: 1, height: 32),

            // Bill Items Table
            pw.Table(
              border: pw.TableBorder.all(color: PdfColors.grey300, width: 0.5),
              children: [
                // Header
                pw.TableRow(
                  decoration: const pw.BoxDecoration(color: PdfColors.grey100),
                  children: [
                    pw.Padding(
                      padding: const pw.EdgeInsets.all(6),
                      child: pw.Text('#', style: pw.TextStyle(fontWeight: pw.FontWeight.bold, fontSize: 10)),
                    ),
                    pw.Padding(
                      padding: const pw.EdgeInsets.all(6),
                      child: pw.Text('Item Description', style: pw.TextStyle(fontWeight: pw.FontWeight.bold, fontSize: 10)),
                    ),
                    pw.Padding(
                      padding: const pw.EdgeInsets.all(6),
                      child: pw.Text('Qty', style: pw.TextStyle(fontWeight: pw.FontWeight.bold, fontSize: 10)),
                    ),
                    pw.Padding(
                      padding: const pw.EdgeInsets.all(6),
                      child: pw.Text('Rate', style: pw.TextStyle(fontWeight: pw.FontWeight.bold, fontSize: 10)),
                    ),
                    pw.Padding(
                      padding: const pw.EdgeInsets.all(6),
                      child: pw.Text('GST %', style: pw.TextStyle(fontWeight: pw.FontWeight.bold, fontSize: 10)),
                    ),
                    pw.Padding(
                      padding: const pw.EdgeInsets.all(6),
                      child: pw.Text('Total', style: pw.TextStyle(fontWeight: pw.FontWeight.bold, fontSize: 10)),
                    ),
                  ],
                ),
                // Rows
                ...List<pw.TableRow>.generate(
                  bill.items.length,
                  (index) {
                    final item = bill.items[index];
                    return pw.TableRow(
                      children: [
                        pw.Padding(
                          padding: const pw.EdgeInsets.all(6),
                          child: pw.Text('${index + 1}', style: const pw.TextStyle(fontSize: 9)),
                        ),
                        pw.Padding(
                          padding: const pw.EdgeInsets.all(6),
                          child: pw.Text(item.productName, style: const pw.TextStyle(fontSize: 9)),
                        ),
                        pw.Padding(
                          padding: const pw.EdgeInsets.all(6),
                          child: pw.Text(item.quantity.toStringAsFixed(0), style: const pw.TextStyle(fontSize: 9)),
                        ),
                        pw.Padding(
                          padding: const pw.EdgeInsets.all(6),
                          child: pw.Text('₹${item.unitPrice.toStringAsFixed(2)}', style: const pw.TextStyle(fontSize: 9)),
                        ),
                        pw.Padding(
                          padding: const pw.EdgeInsets.all(6),
                          child: pw.Text('${item.taxRate}%', style: const pw.TextStyle(fontSize: 9)),
                        ),
                        pw.Padding(
                          padding: const pw.EdgeInsets.all(6),
                          child: pw.Text('₹${item.total.toStringAsFixed(2)}', style: const pw.TextStyle(fontSize: 9)),
                        ),
                      ],
                    );
                  },
                ),
              ],
            ),
            pw.SizedBox(height: 24),

            // Summary: Subtotal, Tax, Total
            pw.Row(
              mainAxisAlignment: pw.MainAxisAlignment.spaceBetween,
              children: [
                pw.Column(
                  crossAxisAlignment: pw.CrossAxisAlignment.start,
                  children: [
                    pw.Text('Payment Mode: CASH',
                        style: pw.TextStyle(fontWeight: pw.FontWeight.bold, fontSize: 10)),
                    if (shop.footerText != null) ...[
                      pw.SizedBox(height: 12),
                      pw.Text(shop.footerText!,
                          style: pw.TextStyle(
                            fontSize: 9,
                            fontStyle: pw.FontStyle.italic,
                          )),
                    ],
                  ],
                ),
                pw.Column(
                  crossAxisAlignment: pw.CrossAxisAlignment.end,
                  children: [
                    pw.Row(
                      children: [
                        pw.Text('Subtotal: ', style: const pw.TextStyle(fontSize: 10)),
                        pw.SizedBox(width: 40),
                        pw.Text('₹${bill.subtotal.toStringAsFixed(2)}',
                            style: const pw.TextStyle(fontSize: 10)),
                      ],
                    ),
                    pw.SizedBox(height: 4),
                    pw.Row(
                      children: [
                        pw.Text('GST Total: ', style: const pw.TextStyle(fontSize: 10)),
                        pw.SizedBox(width: 40),
                        pw.Text('₹${bill.taxAmount.toStringAsFixed(2)}',
                            style: const pw.TextStyle(fontSize: 10)),
                      ],
                    ),
                    pw.Divider(thickness: 0.5, height: 16),
                    pw.Row(
                      children: [
                        pw.Text(
                          'Grand Total: ',
                          style: pw.TextStyle(fontSize: 12, fontWeight: pw.FontWeight.bold),
                        ),
                        pw.SizedBox(width: 40),
                        pw.Text(
                          '₹${bill.totalAmount.toStringAsFixed(2)}',
                          style: pw.TextStyle(
                            fontSize: 14,
                            fontWeight: pw.FontWeight.bold,
                            color: PdfColor.fromHex('#22C55E'),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ],
            ),
          ];
        },
      ),
    );

    // Save PDF file locally
    final outputDir = await getTemporaryDirectory();
    final file = File('${outputDir.path}/${bill.billNumber}.pdf');
    await file.writeAsBytes(await pdf.save());
    return file;
  }

  /// Saves the PDF to user's device or shares it.
  static Future<void> shareInvoicePdf({
    required BillModel bill,
    required ShopModel shop,
  }) async {
    final file = await generateInvoicePdf(bill: bill, shop: shop);
    final xFile = XFile(file.path);
    await Share.shareXFiles([xFile], text: 'Invoice ${bill.billNumber} from ${shop.name}');
  }

  static String _formatDate(String dateStr) {
    try {
      final dt = DateTime.parse(dateStr);
      return '${dt.day}/${dt.month}/${dt.year} ${dt.hour}:${dt.minute.toString().padLeft(2, '0')}';
    } catch (_) {
      return dateStr;
    }
  }
}
