part of 'onboarding_bloc.dart';

abstract class OnboardingEvent extends Equatable {
  const OnboardingEvent();

  @override
  List<Object?> get props => [];
}

class UpdateBusinessDetails extends OnboardingEvent {
  final String shopName;
  final String? gstNumber;
  final String address;
  final String phone;
  final String taxType;
  final double defaultTaxRate;

  const UpdateBusinessDetails({
    required this.shopName,
    this.gstNumber,
    required this.address,
    required this.phone,
    required this.taxType,
    required this.defaultTaxRate,
  });

  @override
  List<Object?> get props => [
        shopName,
        gstNumber,
        address,
        phone,
        taxType,
        defaultTaxRate,
      ];
}

class SelectInvoiceTemplate extends OnboardingEvent {
  final String template;

  const SelectInvoiceTemplate({required this.template});

  @override
  List<Object?> get props => [template];
}

class ToggleImportProduct extends OnboardingEvent {
  final Map<String, dynamic> product;

  const ToggleImportProduct({required this.product});

  @override
  List<Object?> get props => [product];
}

class CompleteOnboarding extends OnboardingEvent {
  final String userId;
  final String city;
  final String state;
  final String pincode;

  const CompleteOnboarding({
    required this.userId,
    required this.city,
    required this.state,
    required this.pincode,
  });

  @override
  List<Object?> get props => [userId, city, state, pincode];
}
