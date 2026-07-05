import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:print_bluetooth_thermal/print_bluetooth_thermal.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../core/utils/printer_helper.dart';
import '../../../shop/presentation/bloc/shop_bloc.dart';

class SettingsPage extends StatefulWidget {
  const SettingsPage({super.key});

  @override
  State<SettingsPage> createState() => _SettingsPageState();
}

class _SettingsPageState extends State<SettingsPage> {
  List<BluetoothInfo> _devices = [];
  bool _isScanning = false;
  String _connectionStatus = 'Disconnected';
  String? _connectedDeviceMac;

  @override
  void initState() {
    super.initState();
    _checkStatus();
  }

  Future<void> _checkStatus() async {
    final connected = await PrinterHelper.isConnected;
    setState(() {
      _connectionStatus = connected ? 'Connected' : 'Disconnected';
    });
  }

  Future<void> _scanDevices() async {
    setState(() {
      _isScanning = true;
    });
    final devs = await PrinterHelper.getBluetoothDevices();
    setState(() {
      _devices = devs;
      _isScanning = false;
    });
  }

  Future<void> _connectDevice(BluetoothInfo dev) async {
    setState(() {
      _connectionStatus = 'Connecting...';
    });
    final success = await PrinterHelper.connect(dev.macAdress);
    setState(() {
      _connectionStatus = success ? 'Connected' : 'Failed to connect';
      if (success) {
        _connectedDeviceMac = dev.macAdress;
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.backgroundColor,
      appBar: AppBar(
        title: Text(
          'Settings',
          style: GoogleFonts.poppins(
            fontWeight: FontWeight.w600,
            fontSize: 18,
          ),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Shop Details Section Link
            _buildSectionHeader('Shop Settings'),
            Container(
              decoration: BoxDecoration(
                color: AppTheme.surfaceColor,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: AppTheme.borderColor),
              ),
              child: Column(
                children: [
                  ListTile(
                    leading: const Icon(Icons.store_rounded, color: AppTheme.primaryColor),
                    title: Text(
                      'Manage Shop Profile',
                      style: GoogleFonts.inter(fontWeight: FontWeight.w600),
                    ),
                    subtitle: Text(
                      'Edit name, address, GST details, logo.',
                      style: GoogleFonts.inter(fontSize: 12),
                    ),
                    trailing: const Icon(Icons.arrow_forward_ios_rounded, size: 16),
                    onTap: () {
                      context.pushNamed('shopDetails');
                    },
                  ),
                  const Divider(height: 1, indent: 16, endIndent: 16),
                  ListTile(
                    leading: const Icon(Icons.people_alt_rounded, color: AppTheme.primaryColor),
                    title: Text(
                      'Staff & Members',
                      style: GoogleFonts.inter(fontWeight: FontWeight.w600),
                    ),
                    subtitle: Text(
                      'Manage shop staff, roles, and permissions.',
                      style: GoogleFonts.inter(fontSize: 12),
                    ),
                    trailing: const Icon(Icons.arrow_forward_ios_rounded, size: 16),
                    onTap: () {
                      context.pushNamed('staffManagement');
                    },
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            // Printer connection section
            _buildSectionHeader('Thermal Printer Settings'),
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: AppTheme.surfaceColor,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: AppTheme.borderColor),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        'Status:',
                        style: GoogleFonts.inter(fontWeight: FontWeight.w500),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 10,
                          vertical: 4,
                        ),
                        decoration: BoxDecoration(
                          color: _connectionStatus == 'Connected'
                              ? AppTheme.primaryColor.withValues(alpha: 0.1)
                              : AppTheme.errorColor.withValues(alpha: 0.1),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: Text(
                          _connectionStatus,
                          style: GoogleFonts.inter(
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                            color: _connectionStatus == 'Connected'
                                ? AppTheme.primaryDark
                                : AppTheme.errorColor,
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  SizedBox(
                    width: double.infinity,
                    child: OutlinedButton.icon(
                      onPressed: _isScanning ? null : _scanDevices,
                      icon: _isScanning
                          ? const SizedBox(
                              width: 16,
                              height: 16,
                              child: CircularProgressIndicator(strokeWidth: 2),
                            )
                          : const Icon(Icons.bluetooth_searching_rounded),
                      label: const Text('Scan for Paired Devices'),
                    ),
                  ),
                  if (_devices.isNotEmpty) ...[
                    const SizedBox(height: 12),
                    Text(
                      'Paired Devices:',
                      style: GoogleFonts.inter(
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                        color: AppTheme.textSecondary,
                      ),
                    ),
                    const SizedBox(height: 8),
                    ListView.builder(
                      shrinkWrap: true,
                      physics: const NeverScrollableScrollPhysics(),
                      itemCount: _devices.length,
                      itemBuilder: (context, index) {
                        final dev = _devices[index];
                        final isThisConnected =
                            _connectionStatus == 'Connected' &&
                                _connectedDeviceMac == dev.macAdress;

                        return ListTile(
                          contentPadding: EdgeInsets.zero,
                          leading: Icon(
                            Icons.print_rounded,
                            color: isThisConnected
                                ? AppTheme.primaryColor
                                : AppTheme.textMuted,
                          ),
                          title: Text(
                            dev.name,
                            style: GoogleFonts.inter(
                              fontSize: 13,
                              fontWeight: FontWeight.w500,
                            ),
                          ),
                          subtitle: Text(
                            dev.macAdress,
                            style: GoogleFonts.inter(fontSize: 11),
                          ),
                          trailing: isThisConnected
                              ? const Icon(
                                  Icons.check_circle_rounded,
                                  color: AppTheme.primaryColor,
                                )
                              : TextButton(
                                  onPressed: () => _connectDevice(dev),
                                  child: const Text('Connect'),
                                ),
                        );
                      },
                    ),
                  ],
                ],
              ),
            ),
            const SizedBox(height: 24),

            // Preferences
            _buildSectionHeader('Preferences'),
            BlocBuilder<ShopBloc, ShopState>(
              builder: (context, state) {
                if (state is ShopLoaded && state.shop != null) {
                  final shop = state.shop!;
                  return Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: AppTheme.surfaceColor,
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: AppTheme.borderColor),
                    ),
                    child: Column(
                      children: [
                        DropdownButtonFormField<String>(
                          value: shop.invoiceTemplate,
                          decoration:
                              const InputDecoration(labelText: 'Invoice Template'),
                          items: const [
                            DropdownMenuItem(value: 'normal', child: Text('Normal')),
                            DropdownMenuItem(value: 'gst', child: Text('GST Invoice (A4)')),
                            DropdownMenuItem(
                                value: 'thermal', child: Text('Compact Thermal')),
                            DropdownMenuItem(
                                value: 'restaurant', child: Text('Restaurant KOT')),
                          ],
                          onChanged: (v) {
                            if (v != null) {
                              context.read<ShopBloc>().add(
                                    SaveShopDetails(
                                      shop: shop, // update logic handled in bloc/repo
                                    ),
                                  );
                            }
                          },
                        ),
                      ],
                    ),
                  );
                }
                return const SizedBox.shrink();
              },
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSectionHeader(String title) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8.0, left: 4.0),
      child: Text(
        title,
        style: GoogleFonts.poppins(
          fontSize: 14,
          fontWeight: FontWeight.w600,
          color: AppTheme.textSecondary,
        ),
      ),
    );
  }
}
