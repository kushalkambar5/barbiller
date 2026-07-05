import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:fl_chart/fl_chart.dart';
import '../../../../core/theme/app_theme.dart';

class AnalyticsPage extends StatelessWidget {
  const AnalyticsPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.backgroundColor,
      appBar: AppBar(
        title: Text(
          'Reports & Analytics',
          style: GoogleFonts.poppins(fontWeight: FontWeight.w600, fontSize: 18),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Analytics Overview Cards
            _buildOverviewCards(),
            const SizedBox(height: 24),

            // Revenue Trend Chart
            Text(
              'Revenue Trend (Last 7 Days)',
              style: GoogleFonts.poppins(
                fontSize: 15,
                fontWeight: FontWeight.bold,
                color: AppTheme.textPrimary,
              ),
            ),
            const SizedBox(height: 12),
            _buildRevenueChart(),
            const SizedBox(height: 24),

            // GST distribution summary
            Text(
              'GST Slab Tax Share',
              style: GoogleFonts.poppins(
                fontSize: 15,
                fontWeight: FontWeight.bold,
                color: AppTheme.textPrimary,
              ),
            ),
            const SizedBox(height: 12),
            _buildGstDistribution(),
          ],
        ),
      ),
    );
  }

  Widget _buildOverviewCards() {
    return GridView.count(
      crossAxisCount: 2,
      crossAxisSpacing: 12,
      mainAxisSpacing: 12,
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      childAspectRatio: 1.4,
      children: [
        _buildMetricCard('Total Sales', '₹48,920.00', '+14.2%', AppTheme.primaryColor),
        _buildMetricCard('Total Bills', '142', '+8.5%', AppTheme.accentBlue),
        _buildMetricCard('Average Bill', '₹344.50', '+5.1%', Colors.orange),
        _buildMetricCard('Total GST Collected', '₹5,840.00', '+11.8%', AppTheme.primaryDark),
      ],
    );
  }

  Widget _buildMetricCard(String title, String value, String change, Color color) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppTheme.surfaceColor,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppTheme.borderColor),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            title,
            style: GoogleFonts.inter(fontSize: 11, fontWeight: FontWeight.w600, color: AppTheme.textMuted),
          ),
          Text(
            value,
            style: GoogleFonts.poppins(fontSize: 16, fontWeight: FontWeight.bold, color: AppTheme.textPrimary),
          ),
          Row(
            children: [
              Icon(Icons.trending_up_rounded, size: 14, color: color),
              const SizedBox(width: 4),
              Text(
                '$change this week',
                style: GoogleFonts.inter(fontSize: 10, fontWeight: FontWeight.bold, color: color),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildRevenueChart() {
    return Container(
      height: 200,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppTheme.surfaceColor,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: AppTheme.borderColor),
      ),
      child: LineChart(
        LineChartData(
          gridData: const FlGridData(show: false),
          titlesData: const FlTitlesData(show: false),
          borderData: FlBorderData(show: false),
          lineBarsData: [
            LineChartBarData(
              spots: const [
                FlSpot(0, 3000),
                FlSpot(1, 4500),
                FlSpot(2, 3800),
                FlSpot(3, 5200),
                FlSpot(4, 4900),
                FlSpot(5, 6100),
                FlSpot(6, 7500),
              ],
              isCurved: true,
              color: AppTheme.primaryColor,
              barWidth: 4,
              isStrokeCapRound: true,
              dotData: const FlDotData(show: false),
              belowBarData: BarAreaData(
                show: true,
                color: AppTheme.primaryColor.withValues(alpha: 0.1),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildGstDistribution() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppTheme.surfaceColor,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: AppTheme.borderColor),
      ),
      child: Row(
        children: [
          // Pie Chart
          SizedBox(
            width: 120,
            height: 120,
            child: PieChart(
              PieChartData(
                sectionsSpace: 4,
                centerSpaceRadius: 24,
                sections: [
                  PieChartSectionData(value: 60, title: '18%', color: AppTheme.primaryColor, radius: 24, showTitle: false),
                  PieChartSectionData(value: 25, title: '12%', color: AppTheme.accentBlue, radius: 24, showTitle: false),
                  PieChartSectionData(value: 10, title: '5%', color: Colors.orange, radius: 24, showTitle: false),
                  PieChartSectionData(value: 5, title: '28%', color: Colors.red, radius: 24, showTitle: false),
                ],
              ),
            ),
          ),
          const SizedBox(width: 24),
          // Legends
          Expanded(
            child: Column(
              children: [
                _buildLegendItem('18% GST (Slab 3)', '₹3,500.00', AppTheme.primaryColor),
                const SizedBox(height: 6),
                _buildLegendItem('12% GST (Slab 2)', '₹1,450.00', AppTheme.accentBlue),
                const SizedBox(height: 6),
                _buildLegendItem('5% GST (Slab 1)', '₹580.00', Colors.orange),
                const SizedBox(height: 6),
                _buildLegendItem('28% GST (Slab 4)', '₹310.00', Colors.red),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildLegendItem(String title, String amount, Color color) {
    return Row(
      children: [
        Container(width: 8, height: 8, decoration: BoxDecoration(color: color, shape: BoxShape.circle)),
        const SizedBox(width: 8),
        Expanded(
          child: Text(
            title,
            style: GoogleFonts.inter(fontSize: 11, color: AppTheme.textSecondary),
          ),
        ),
        Text(
          amount,
          style: GoogleFonts.poppins(fontSize: 11, fontWeight: FontWeight.bold, color: AppTheme.textPrimary),
        ),
      ],
    );
  }
}
