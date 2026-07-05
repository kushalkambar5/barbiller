import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../../../core/theme/app_theme.dart';
import '../bloc/onboarding_bloc.dart';

class BusinessDetailsPage extends StatefulWidget {
  const BusinessDetailsPage({super.key});

  @override
  State<BusinessDetailsPage> createState() => _BusinessDetailsPageState();
}

class _BusinessDetailsPageState extends State<BusinessDetailsPage> {
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  final _gstController = TextEditingController();
  final _addressController = TextEditingController();
  final _phoneController = TextEditingController();

  String _taxType = 'gst_exclusive';
  double _defaultTaxRate = 18.0;

  @override
  void dispose() {
    _nameController.dispose();
    _gstController.dispose();
    _addressController.dispose();
    _phoneController.dispose();
    super.dispose();
  }

  void _nextStep() {
    if (!_formKey.currentState!.validate()) return;

    context.read<OnboardingBloc>().add(
          UpdateBusinessDetails(
            shopName: _nameController.text.trim(),
            gstNumber: _gstController.text.trim().isNotEmpty
                ? _gstController.text.trim()
                : null,
            address: _addressController.text.trim(),
            phone: _phoneController.text.trim(),
            taxType: _taxType,
            defaultTaxRate: _defaultTaxRate,
          ),
        );

    context.pushNamed('chooseTemplate');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.backgroundColor,
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24.0),
          child: Form(
            key: _formKey,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const SizedBox(height: 20),
                Text(
                  'Set Up Your Shop',
                  style: GoogleFonts.poppins(
                    fontSize: 28,
                    fontWeight: FontWeight.bold,
                    color: AppTheme.textPrimary,
                  ),
                ),
                Text(
                  'Enter your business details to get started.',
                  style: GoogleFonts.inter(
                    fontSize: 14,
                    color: AppTheme.textSecondary,
                  ),
                ),
                const SizedBox(height: 32),

                // Shop Name
                TextFormField(
                  controller: _nameController,
                  decoration: const InputDecoration(
                    labelText: 'Shop Name *',
                    hintText: 'e.g. Verma Retail Store',
                  ),
                  validator: (v) => (v == null || v.trim().isEmpty)
                      ? 'Shop name is required'
                      : null,
                  textCapitalization: TextCapitalization.words,
                ),
                const SizedBox(height: 16),

                // GST Number
                TextFormField(
                  controller: _gstController,
                  decoration: const InputDecoration(
                    labelText: 'GST Number (Optional)',
                    hintText: 'e.g. 07AAAAA1111A1Z1',
                  ),
                  textCapitalization: TextCapitalization.characters,
                ),
                const SizedBox(height: 16),

                // Address
                TextFormField(
                  controller: _addressController,
                  maxLines: 2,
                  decoration: const InputDecoration(
                    labelText: 'Address *',
                    hintText: 'e.g. 42, Main Road, Karol Bagh',
                  ),
                  validator: (v) => (v == null || v.trim().isEmpty)
                      ? 'Address is required'
                      : null,
                ),
                const SizedBox(height: 16),

                // Phone
                TextFormField(
                  controller: _phoneController,
                  keyboardType: TextInputType.phone,
                  decoration: const InputDecoration(
                    labelText: 'Phone Number *',
                    hintText: 'e.g. 9876543210',
                  ),
                  validator: (v) => (v == null || v.trim().isEmpty)
                      ? 'Phone number is required'
                      : null,
                ),
                const SizedBox(height: 24),

                // Tax Settings Title
                Text(
                  'Tax Settings',
                  style: GoogleFonts.poppins(
                    fontSize: 16,
                    fontWeight: FontWeight.w600,
                    color: AppTheme.textPrimary,
                  ),
                ),
                const SizedBox(height: 12),

                // Tax Type Dropdown
                DropdownButtonFormField<String>(
                  value: _taxType,
                  decoration: const InputDecoration(labelText: 'GST Type'),
                  items: const [
                    DropdownMenuItem(
                      value: 'gst_exclusive',
                      child: Text('GST Exclusive (Recommended)'),
                    ),
                    DropdownMenuItem(
                      value: 'gst_inclusive',
                      child: Text('GST Inclusive'),
                    ),
                    DropdownMenuItem(
                      value: 'no_tax',
                      child: Text('No Tax'),
                    ),
                  ],
                  onChanged: (v) {
                    if (v != null) {
                      setState(() {
                        _taxType = v;
                      });
                    }
                  },
                ),
                const SizedBox(height: 16),

                // Default Tax Rate
                DropdownButtonFormField<double>(
                  value: _defaultTaxRate,
                  decoration: const InputDecoration(labelText: 'Default GST Rate'),
                  items: const [
                    DropdownMenuItem(value: 0.0, child: Text('0%')),
                    DropdownMenuItem(value: 5.0, child: Text('5%')),
                    DropdownMenuItem(value: 12.0, child: Text('12%')),
                    DropdownMenuItem(value: 18.0, child: Text('18%')),
                    DropdownMenuItem(value: 28.0, child: Text('28%')),
                  ],
                  onChanged: (v) {
                    if (v != null) {
                      setState(() {
                        _defaultTaxRate = v;
                      });
                    }
                  },
                ),
                const SizedBox(height: 40),

                // Next Button
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton(
                    onPressed: _nextStep,
                    child: const Text('Next: Choose Template'),
                  ),
                ),
                const SizedBox(height: 20),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
