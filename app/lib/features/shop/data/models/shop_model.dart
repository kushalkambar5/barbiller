import 'package:hive/hive.dart';

part 'shop_model.g.dart';

@HiveType(typeId: 1)
class ShopModel extends HiveObject {
  @HiveField(0)
  final String id;

  @HiveField(1)
  final String ownerId;

  @HiveField(2)
  final String name;

  @HiveField(3)
  final String? gstNumber;

  @HiveField(4)
  final String addressLine1;

  @HiveField(5)
  final String? addressLine2;

  @HiveField(6)
  final String city;

  @HiveField(7)
  final String state;

  @HiveField(8)
  final String pincode;

  @HiveField(9)
  final String phone;

  @HiveField(10)
  final String? email;

  @HiveField(11)
  final String? logoUrl;

  @HiveField(12)
  final String currency;

  @HiveField(13)
  final String taxType; // 'gst_inclusive', 'gst_exclusive', 'no_tax'

  @HiveField(14)
  final double defaultTaxRate;

  @HiveField(15)
  final String invoiceTemplate;

  @HiveField(16)
  final String? invoicePrefix;

  @HiveField(17)
  final int invoiceCounter;

  @HiveField(18)
  final String? footerText;

  ShopModel({
    required this.id,
    required this.ownerId,
    required this.name,
    this.gstNumber,
    required this.addressLine1,
    this.addressLine2,
    required this.city,
    required this.state,
    required this.pincode,
    required this.phone,
    this.email,
    this.logoUrl,
    this.currency = 'INR',
    this.taxType = 'gst_exclusive',
    this.defaultTaxRate = 18.0,
    this.invoiceTemplate = 'normal',
    this.invoicePrefix,
    this.invoiceCounter = 0,
    this.footerText,
  });

  factory ShopModel.fromJson(Map<String, dynamic> json) {
    return ShopModel(
      id: json['id'] as String,
      ownerId: json['owner_id'] as String,
      name: json['name'] as String,
      gstNumber: json['gst_number'] as String?,
      addressLine1: json['address_line_1'] as String,
      addressLine2: json['address_line_2'] as String?,
      city: json['city'] as String,
      state: json['state'] as String,
      pincode: json['pincode'] as String,
      phone: json['phone'] as String,
      email: json['email'] as String?,
      logoUrl: json['logo_url'] as String?,
      currency: json['currency'] as String? ?? 'INR',
      taxType: json['tax_type'] as String? ?? 'gst_exclusive',
      defaultTaxRate: (json['default_tax_rate'] as num?)?.toDouble() ?? 18.0,
      invoiceTemplate: json['invoice_template'] as String? ?? 'normal',
      invoicePrefix: json['invoice_prefix'] as String?,
      invoiceCounter: json['invoice_counter'] as int? ?? 0,
      footerText: json['footer_text'] as String?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'owner_id': ownerId,
      'name': name,
      'gst_number': gstNumber,
      'address_line_1': addressLine1,
      'address_line_2': addressLine2,
      'city': city,
      'state': state,
      'pincode': pincode,
      'phone': phone,
      'email': email,
      'logo_url': logoUrl,
      'currency': currency,
      'tax_type': taxType,
      'default_tax_rate': defaultTaxRate,
      'invoice_template': invoiceTemplate,
      'invoice_prefix': invoicePrefix,
      'invoice_counter': invoiceCounter,
      'footer_text': footerText,
    };
  }

  /// Generate the next invoice number and return it.
  String get nextBillNumber {
    final prefix = invoicePrefix ?? 'INV-';
    final number = (invoiceCounter + 1).toString().padLeft(5, '0');
    return '$prefix$number';
  }
}
