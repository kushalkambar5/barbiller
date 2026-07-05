import 'package:equatable/equatable.dart';

class Shop extends Equatable {
  final String id;
  final String ownerId;
  final String name;
  final String? gstNumber;
  final String addressLine1;
  final String? addressLine2;
  final String city;
  final String state;
  final String pincode;
  final String phone;
  final String? email;
  final String? logoUrl;
  final String currency;
  final String taxType; // 'gst_inclusive', 'gst_exclusive', 'no_tax'
  final double defaultTaxRate;
  final String invoiceTemplate;
  final String? invoicePrefix;
  final int invoiceCounter;
  final String? footerText;

  const Shop({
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

  @override
  List<Object?> get props => [
        id,
        ownerId,
        name,
        gstNumber,
        addressLine1,
        addressLine2,
        city,
        state,
        pincode,
        phone,
        email,
        logoUrl,
        currency,
        taxType,
        defaultTaxRate,
        invoiceTemplate,
        invoicePrefix,
        invoiceCounter,
        footerText,
      ];
}
