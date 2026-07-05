part of 'onboarding_bloc.dart';

class OnboardingState extends Equatable {
  final String shopName;
  final String? gstNumber;
  final String address;
  final String phone;
  final String taxType;
  final double defaultTaxRate;
  final String selectedTemplate;
  final List<Map<String, dynamic>> importedProducts;
  final bool isSubmitting;
  final bool isCompleted;
  final String? error;

  const OnboardingState({
    required this.shopName,
    this.gstNumber,
    required this.address,
    required this.phone,
    required this.taxType,
    required this.defaultTaxRate,
    required this.selectedTemplate,
    required this.importedProducts,
    required this.isSubmitting,
    required this.isCompleted,
    this.error,
  });

  factory OnboardingState.initial() {
    return const OnboardingState(
      shopName: '',
      gstNumber: null,
      address: '',
      phone: '',
      taxType: 'gst_exclusive',
      defaultTaxRate: 18.0,
      selectedTemplate: 'normal',
      importedProducts: [],
      isSubmitting: false,
      isCompleted: false,
      error: null,
    );
  }

  OnboardingState copyWith({
    String? shopName,
    String? gstNumber,
    String? address,
    String? phone,
    String? taxType,
    double? defaultTaxRate,
    String? selectedTemplate,
    List<Map<String, dynamic>>? importedProducts,
    bool? isSubmitting,
    bool? isCompleted,
    String? error,
  }) {
    return OnboardingState(
      shopName: shopName ?? this.shopName,
      gstNumber: gstNumber ?? this.gstNumber,
      address: address ?? this.address,
      phone: phone ?? this.phone,
      taxType: taxType ?? this.taxType,
      defaultTaxRate: defaultTaxRate ?? this.defaultTaxRate,
      selectedTemplate: selectedTemplate ?? this.selectedTemplate,
      importedProducts: importedProducts ?? this.importedProducts,
      isSubmitting: isSubmitting ?? this.isSubmitting,
      isCompleted: isCompleted ?? this.isCompleted,
      error: error,
    );
  }

  @override
  List<Object?> get props => [
        shopName,
        gstNumber,
        address,
        phone,
        taxType,
        defaultTaxRate,
        selectedTemplate,
        importedProducts,
        isSubmitting,
        isCompleted,
        error,
      ];
}
