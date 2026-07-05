import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../../../core/theme/app_theme.dart';

class StaffManagementPage extends StatefulWidget {
  const StaffManagementPage({super.key});

  @override
  State<StaffManagementPage> createState() => _StaffManagementPageState();
}

class _StaffManagementPageState extends State<StaffManagementPage> {
  // Mock staff members list
  final List<Map<String, dynamic>> _staff = [
    {
      'id': 'm1',
      'name': 'Kushal Kambar',
      'email': 'kushal@barbiller.com',
      'role': 'Owner',
      'isActive': true,
    },
    {
      'id': 'm2',
      'name': 'Rahul Sharma',
      'email': 'rahul@gmail.com',
      'role': 'Manager',
      'isActive': true,
    },
    {
      'id': 'm3',
      'name': 'Amit Verma',
      'email': 'amit@gmail.com',
      'role': 'Worker',
      'isActive': true,
    },
  ];

  final _emailController = TextEditingController();
  String _selectedRole = 'Worker';

  @override
  void dispose() {
    _emailController.dispose();
    super.dispose();
  }

  void _addStaff() {
    showDialog(
      context: context,
      builder: (context) {
        return AlertDialog(
          title: Text(
            'Invite Staff Member',
            style: GoogleFonts.poppins(fontWeight: FontWeight.w600, fontSize: 18),
          ),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                controller: _emailController,
                keyboardType: TextInputType.emailAddress,
                decoration: const InputDecoration(
                  labelText: 'Email Address',
                  hintText: 'e.g. staff@example.com',
                ),
              ),
              const SizedBox(height: 16),
              DropdownButtonFormField<String>(
                value: _selectedRole,
                decoration: const InputDecoration(labelText: 'Access Role'),
                items: const [
                  DropdownMenuItem(value: 'Manager', child: Text('Manager')),
                  DropdownMenuItem(value: 'Worker', child: Text('Worker')),
                  DropdownMenuItem(value: 'Accountant', child: Text('Accountant')),
                ],
                onChanged: (val) {
                  if (val != null) {
                    setState(() {
                      _selectedRole = val;
                    });
                  }
                },
              ),
            ],
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.of(context).pop(),
              child: const Text('Cancel'),
            ),
            ElevatedButton(
              onPressed: () {
                if (_emailController.text.trim().isNotEmpty) {
                  setState(() {
                    _staff.add({
                      'id': 'm_${DateTime.now().millisecondsSinceEpoch}',
                      'name': _emailController.text.split('@').first,
                      'email': _emailController.text.trim(),
                      'role': _selectedRole,
                      'isActive': true,
                    });
                  });
                  _emailController.clear();
                  Navigator.of(context).pop();
                }
              },
              child: const Text('Send Invitation'),
            ),
          ],
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.backgroundColor,
      appBar: AppBar(
        title: Text(
          'Staff & Members',
          style: GoogleFonts.poppins(fontWeight: FontWeight.w600, fontSize: 18),
        ),
      ),
      body: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: _staff.length,
        itemBuilder: (context, index) {
          final member = _staff[index];
          final isOwner = member['role'] == 'Owner';

          return Container(
            margin: const EdgeInsets.only(bottom: 12),
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: AppTheme.surfaceColor,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: AppTheme.borderColor),
            ),
            child: Row(
              children: [
                CircleAvatar(
                  backgroundColor: AppTheme.primaryColor.withValues(alpha: 0.1),
                  child: Text(
                    member['name'][0].toString().toUpperCase(),
                    style: GoogleFonts.poppins(
                      fontWeight: FontWeight.bold,
                      color: AppTheme.primaryDark,
                    ),
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        member['name'],
                        style: GoogleFonts.poppins(
                          fontWeight: FontWeight.w600,
                          fontSize: 14,
                        ),
                      ),
                      Text(
                        member['email'],
                        style: GoogleFonts.inter(
                          fontSize: 12,
                          color: AppTheme.textMuted,
                        ),
                      ),
                    ],
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: isOwner
                        ? AppTheme.primaryColor.withValues(alpha: 0.1)
                        : AppTheme.accentBlue.withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Text(
                    member['role'],
                    style: GoogleFonts.inter(
                      fontSize: 11,
                      fontWeight: FontWeight.bold,
                      color: isOwner ? AppTheme.primaryDark : AppTheme.accentBlue,
                    ),
                  ),
                ),
                if (!isOwner) ...[
                  const SizedBox(width: 8),
                  PopupMenuButton<String>(
                    onSelected: (val) {
                      if (val == 'remove') {
                        setState(() {
                          _staff.removeAt(index);
                        });
                      }
                    },
                    itemBuilder: (context) => [
                      const PopupMenuItem(
                        value: 'remove',
                        child: Text('Remove Staff'),
                      ),
                    ],
                    icon: const Icon(Icons.more_vert, size: 20),
                  ),
                ],
              ],
            ),
          );
        },
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: _addStaff,
        child: const Icon(Icons.person_add_alt_1_rounded),
      ),
    );
  }
}
