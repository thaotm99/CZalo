import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../theme/cz_colors.dart';
import '../../theme/cz_typography.dart';
import '../../store/app_providers.dart';

class EditProfileScreen extends ConsumerStatefulWidget {
  const EditProfileScreen({super.key});

  @override
  ConsumerState<EditProfileScreen> createState() =>
      _EditProfileScreenState();
}

class _EditProfileScreenState extends ConsumerState<EditProfileScreen> {
  final _nameCtrl = TextEditingController();
  final _phoneCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();
  final _carTypeCtrl = TextEditingController();
  final _seatsCtrl = TextEditingController();
  final _plateCtrl = TextEditingController();
  bool _saved = false;

  @override
  void initState() {
    super.initState();
    final phone = ref.read(appProvider).phone;
    _phoneCtrl.text = phone;
    _nameCtrl.text = phone.isNotEmpty ? 'Tài xế CZ' : '';
    _carTypeCtrl.text = 'Innova';
    _seatsCtrl.text = '7';
  }

  @override
  void dispose() {
    _nameCtrl.dispose();
    _phoneCtrl.dispose();
    _emailCtrl.dispose();
    _carTypeCtrl.dispose();
    _seatsCtrl.dispose();
    _plateCtrl.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    setState(() => _saved = true);
    await Future.delayed(const Duration(milliseconds: 1100));
    if (mounted) context.pop();
  }

  @override
  Widget build(BuildContext context) {
    final initials = _nameCtrl.text.isNotEmpty
        ? _nameCtrl.text[0].toUpperCase()
        : 'C';

    return Scaffold(
      backgroundColor: CzColors.bg,
      appBar: AppBar(
        backgroundColor: CzColors.bg,
        elevation: 0,
        title: Text('Chỉnh sửa hồ sơ', style: CzText.title(size: 17)),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new_rounded,
              size: 18, color: CzColors.textPrimary),
          onPressed: () => context.pop(),
        ),
      ),
      body: Column(
        children: [
          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.symmetric(
                  horizontal: 20, vertical: 12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  // Avatar
                  Center(
                    child: Column(
                      children: [
                        Container(
                          width: 72,
                          height: 72,
                          decoration: const BoxDecoration(
                            gradient: LinearGradient(
                              begin: Alignment.topLeft,
                              end: Alignment.bottomRight,
                              colors: [
                                CzColors.accent,
                                CzColors.accentDark
                              ],
                            ),
                            shape: BoxShape.circle,
                          ),
                          child: Center(
                            child: Text(
                              initials,
                              style: CzText.display(
                                  size: 32, color: Colors.white),
                            ),
                          ),
                        ),
                        TextButton(
                          onPressed: () {},
                          child: Text('Đổi ảnh',
                              style: CzText.body(
                                  size: 13, color: CzColors.muted)),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 8),

                  // Form fields
                  _Field(
                    controller: _nameCtrl,
                    label: 'Tên',
                    icon: Icons.person_outline_rounded,
                    keyboardType: TextInputType.name,
                  ),
                  const SizedBox(height: 12),
                  _Field(
                    controller: _phoneCtrl,
                    label: 'Số điện thoại',
                    icon: Icons.phone_outlined,
                    keyboardType: TextInputType.phone,
                  ),
                  const SizedBox(height: 12),
                  _Field(
                    controller: _emailCtrl,
                    label: 'Email (tuỳ chọn)',
                    icon: Icons.email_outlined,
                    keyboardType: TextInputType.emailAddress,
                  ),
                  const SizedBox(height: 12),
                  _Field(
                    controller: _carTypeCtrl,
                    label: 'Loại xe',
                    icon: Icons.directions_car_outlined,
                  ),
                  const SizedBox(height: 12),
                  _Field(
                    controller: _seatsCtrl,
                    label: 'Số ghế',
                    icon: Icons.event_seat_outlined,
                    keyboardType: TextInputType.number,
                  ),
                  const SizedBox(height: 12),
                  _Field(
                    controller: _plateCtrl,
                    label: 'Biển số xe',
                    icon: Icons.credit_card_outlined,
                    keyboardType: TextInputType.text,
                  ),
                  const SizedBox(height: 24),
                ],
              ),
            ),
          ),

          // Save button
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
            child: ElevatedButton(
              style: ElevatedButton.styleFrom(
                backgroundColor: CzColors.accent,
                foregroundColor: Colors.white,
                minimumSize: const Size.fromHeight(48),
                shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(11)),
                elevation: 0,
              ),
              onPressed: _saved ? null : _save,
              child: _saved
                  ? const Icon(Icons.check_rounded,
                      color: Colors.white, size: 22)
                  : Text('Lưu thay đổi',
                      style:
                          CzText.heading(size: 15, color: Colors.white)),
            ),
          ),
        ],
      ),
    );
  }
}

// ── Local Field Widget ─────────────────────────────────────────────────────

class _Field extends StatefulWidget {
  final TextEditingController controller;
  final String label;
  final IconData icon;
  final TextInputType? keyboardType;
  const _Field({
    required this.controller,
    required this.label,
    required this.icon,
    this.keyboardType,
  });

  @override
  State<_Field> createState() => _FieldState();
}

class _FieldState extends State<_Field> {
  final _focus = FocusNode();
  bool _focused = false;

  @override
  void initState() {
    super.initState();
    _focus.addListener(() => setState(() => _focused = _focus.hasFocus));
  }

  @override
  void dispose() {
    _focus.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(11),
        border: Border.all(
          color: _focused ? CzColors.accent : CzColors.line,
          width: 1.5,
        ),
      ),
      child: Row(
        children: [
          Padding(
            padding: const EdgeInsets.only(left: 14),
            child: Icon(widget.icon, size: 18, color: CzColors.muted),
          ),
          Expanded(
            child: TextField(
              controller: widget.controller,
              focusNode: _focus,
              keyboardType: widget.keyboardType,
              style: CzText.body(size: 15),
              decoration: InputDecoration(
                hintText: widget.label,
                hintStyle:
                    CzText.body(size: 15, color: CzColors.faint),
                border: InputBorder.none,
                focusedBorder: InputBorder.none,
                enabledBorder: InputBorder.none,
                contentPadding: const EdgeInsets.symmetric(
                    horizontal: 12, vertical: 14),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
