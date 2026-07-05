import 'package:flutter/material.dart';
import '../../../../core/theme/app_theme.dart';

class BillDetailPage extends StatelessWidget {
  final String billId;
  const BillDetailPage({super.key, required this.billId});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.backgroundColor,
      appBar: AppBar(title: Text('Bill #$billId')),
      body: const Center(child: Text('Bill Detail Page')),
    );
  }
}
