import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../../../core/theme/app_theme.dart';
import '../bloc/onboarding_bloc.dart';

class ChooseTemplatePage extends StatefulWidget {
  const ChooseTemplatePage({super.key});

  @override
  State<ChooseTemplatePage> createState() => _ChooseTemplatePageState();
}

class _ChooseTemplatePageState extends State<ChooseTemplatePage> {
  String _selectedTemplate = 'normal';

  final List<Map<String, dynamic>> _templates = [
    {
      'id': 'normal',
      'title': 'Normal Receipt',
      'desc': 'Clean general-purpose receipt style, optimized for retail stores.',
      'icon': Icons.receipt_long_rounded,
      'isBest': true,
    },
    {
      'id': 'gst',
      'title': 'GST Invoice (A4)',
      'desc': 'Detailed tax breakdown with HSN/SAC codes, CGST, SGST info.',
      'icon': Icons.description_rounded,
      'isBest': false,
    },
    {
      'id': 'thermal',
      'title': 'Compact Thermal',
      'desc': 'Minimal 58mm/80mm receipt style for fast printing.',
      'icon': Icons.print_rounded,
      'isBest': false,
    },
    {
      'id': 'restaurant',
      'title': 'Restaurant KOT',
      'desc': 'Optimized for food items, tables, kitchen orders.',
      'icon': Icons.restaurant_rounded,
      'isBest': false,
    },
  ];

  void _nextStep() {
    context.read<OnboardingBloc>().add(
          SelectInvoiceTemplate(template: _selectedTemplate),
        );
    context.pushNamed('importProducts');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.backgroundColor,
      appBar: AppBar(
        title: Text(
          'Step 2 of 3',
          style: GoogleFonts.inter(
            fontSize: 14,
            fontWeight: FontWeight.w500,
            color: AppTheme.textMuted,
          ),
        ),
      ),
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Choose Invoice Template',
                style: GoogleFonts.poppins(
                  fontSize: 26,
                  fontWeight: FontWeight.bold,
                  color: AppTheme.textPrimary,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                'Select the layout you want to use for your receipts.',
                style: GoogleFonts.inter(
                  fontSize: 14,
                  color: AppTheme.textSecondary,
                ),
              ),
              const SizedBox(height: 24),
              Expanded(
                child: ListView.builder(
                  itemCount: _templates.length,
                  itemBuilder: (context, index) {
                    final t = _templates[index];
                    final isSelected = _selectedTemplate == t['id'];

                    return GestureDetector(
                      onTap: () {
                        setState(() {
                          _selectedTemplate = t['id'];
                        });
                      },
                      child: Container(
                        margin: const EdgeInsets.only(bottom: 12),
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: isSelected
                              ? AppTheme.primaryColor.withValues(alpha: 0.05)
                              : AppTheme.surfaceColor,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(
                            color: isSelected
                                ? AppTheme.primaryColor
                                : AppTheme.borderColor,
                            width: isSelected ? 2.0 : 1.0,
                          ),
                        ),
                        child: Row(
                          children: [
                            Container(
                              padding: const EdgeInsets.all(12),
                              decoration: BoxDecoration(
                                color: isSelected
                                    ? AppTheme.primaryColor
                                    : AppTheme.backgroundColor,
                                borderRadius: BorderRadius.circular(12),
                              ),
                              child: Icon(
                                t['icon'] as IconData,
                                color: isSelected
                                    ? AppTheme.textOnPrimary
                                    : AppTheme.textSecondary,
                              ),
                            ),
                            const SizedBox(width: 16),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Row(
                                    children: [
                                      Text(
                                        t['title'] as String,
                                        style: GoogleFonts.poppins(
                                          fontSize: 15,
                                          fontWeight: FontWeight.w600,
                                          color: AppTheme.textPrimary,
                                        ),
                                      ),
                                      if (t['isBest'] as bool) ...[
                                        const SizedBox(width: 8),
                                        Container(
                                          padding: const EdgeInsets.symmetric(
                                            horizontal: 8,
                                            vertical: 2,
                                          ),
                                          decoration: BoxDecoration(
                                            color: AppTheme.primaryColor,
                                            borderRadius:
                                                BorderRadius.circular(6),
                                          ),
                                          child: Text(
                                            'POPULAR',
                                            style: GoogleFonts.inter(
                                              fontSize: 9,
                                              fontWeight: FontWeight.bold,
                                              color: AppTheme.textOnPrimary,
                                            ),
                                          ),
                                        ),
                                      ],
                                    ],
                                  ),
                                  const SizedBox(height: 4),
                                  Text(
                                    t['desc'] as String,
                                    style: GoogleFonts.inter(
                                      fontSize: 12,
                                      color: AppTheme.textSecondary,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
              ),
              const SizedBox(height: 16),
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: _nextStep,
                  child: const Text('Next: Import Catalog'),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
