import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../theme/cz_colors.dart';
import '../../theme/cz_typography.dart';
import '../../components/cz_logo.dart';
import '../../store/app_providers.dart';

class RegisterScreen extends ConsumerStatefulWidget {
  const RegisterScreen({super.key});

  @override
  ConsumerState<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends ConsumerState<RegisterScreen> {
  final _phoneCtrl = TextEditingController();
  final _passCtrl = TextEditingController();
  final _confirmCtrl = TextEditingController();
  bool _passVisible = false;
  bool _confirmVisible = false;
  bool _loading = false;
  String? _phoneError;
  String? _passError;
  String? _confirmError;
  int _strength = 0; // 0-3

  @override
  void dispose() {
    _phoneCtrl.dispose();
    _passCtrl.dispose();
    _confirmCtrl.dispose();
    super.dispose();
  }

  String _formatPhone(String raw) {
    final digits = raw.replaceAll(RegExp(r'\D'), '');
    if (digits.length <= 4) return digits;
    if (digits.length <= 7) return '${digits.substring(0, 4)} ${digits.substring(4)}';
    return '${digits.substring(0, 4)} ${digits.substring(4, 7)} ${digits.substring(7)}';
  }

  int _calcStrength(String p) {
    int score = 0;
    if (p.length >= 6) score++;
    if (p.contains(RegExp(r'[A-Z]'))) score++;
    if (p.contains(RegExp(r'[0-9]'))) score++;
    if (p.contains(RegExp(r'[!@#\$%^&*(),.?":{}|<>_\-]'))) score++;
    return score;
  }

  bool _validateInputs() {
    final phone = _phoneCtrl.text.replaceAll(' ', '');
    final pass = _passCtrl.text;
    final confirm = _confirmCtrl.text;
    setState(() {
      _phoneError = (phone.length != 10 || !phone.startsWith('0'))
          ? 'Số điện thoại phải 10 chữ số bắt đầu bằng 0'
          : null;
      _passError = pass.length < 6 ? 'Mật khẩu tối thiểu 6 ký tự' : null;
      _confirmError = pass != confirm ? 'Mật khẩu không khớp' : null;
    });
    return _phoneError == null && _passError == null && _confirmError == null;
  }

  Future<void> _register() async {
    if (!_validateInputs()) return;
    setState(() => _loading = true);
    final phone = _phoneCtrl.text.replaceAll(' ', '');
    await ref.read(appProvider.notifier).login(phone);
    if (mounted) setState(() => _loading = false);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: CzColors.bg,
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const SizedBox(height: 32),
              const CzLogo(size: 44),
              const SizedBox(height: 20),
              Text('Tạo tài khoản', style: CzText.display(size: 26)),
              const SizedBox(height: 6),
              Text(
                'Đăng ký để bắt đầu canh cuốc',
                style: CzText.body(size: 14, color: CzColors.muted),
              ),
              const SizedBox(height: 28),
              _Field(
                controller: _phoneCtrl,
                prefixIcon: Icons.phone_outlined,
                hint: '0912 345 678',
                keyboardType: TextInputType.phone,
                error: _phoneError,
                onChanged: (v) {
                  final cursor = _phoneCtrl.selection.extentOffset;
                  final formatted = _formatPhone(v);
                  final diff = formatted.length - v.length;
                  _phoneCtrl.value = TextEditingValue(
                    text: formatted,
                    selection: TextSelection.collapsed(
                      offset: (cursor + diff).clamp(0, formatted.length),
                    ),
                  );
                },
              ),
              const SizedBox(height: 12),
              _Field(
                controller: _passCtrl,
                prefixIcon: Icons.lock_outline,
                hint: 'Mật khẩu',
                obscureText: !_passVisible,
                error: _passError,
                suffix: IconButton(
                  icon: Icon(
                    _passVisible ? Icons.visibility_off_outlined : Icons.visibility_outlined,
                    color: CzColors.muted,
                    size: 20,
                  ),
                  onPressed: () => setState(() => _passVisible = !_passVisible),
                ),
                onChanged: (v) => setState(() => _strength = _calcStrength(v)),
              ),
              const SizedBox(height: 8),
              _StrengthBar(strength: _strength),
              const SizedBox(height: 12),
              _Field(
                controller: _confirmCtrl,
                prefixIcon: Icons.lock_outline,
                hint: 'Xác nhận mật khẩu',
                obscureText: !_confirmVisible,
                error: _confirmError,
                suffix: IconButton(
                  icon: Icon(
                    _confirmVisible ? Icons.visibility_off_outlined : Icons.visibility_outlined,
                    color: CzColors.muted,
                    size: 20,
                  ),
                  onPressed: () =>
                      setState(() => _confirmVisible = !_confirmVisible),
                ),
              ),
              const SizedBox(height: 24),
              ElevatedButton(
                style: ElevatedButton.styleFrom(
                  backgroundColor: CzColors.accent,
                  foregroundColor: Colors.white,
                  minimumSize: const Size.fromHeight(48),
                  shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(11)),
                  elevation: 0,
                ),
                onPressed: _loading ? null : _register,
                child: _loading
                    ? const SizedBox(
                        width: 20,
                        height: 20,
                        child: CircularProgressIndicator(
                            strokeWidth: 2, color: Colors.white),
                      )
                    : Text('Đăng ký',
                        style: CzText.heading(size: 15, color: Colors.white)),
              ),
              const SizedBox(height: 20),
              Center(
                child: Text(
                  'Tôi đồng ý với Điều khoản & Chính sách bảo mật',
                  style: CzText.caption(size: 12, color: CzColors.muted),
                  textAlign: TextAlign.center,
                ),
              ),
              const SizedBox(height: 16),
              Center(
                child: TextButton(
                  onPressed: () => context.pop(),
                  child: Text(
                    'Đã có tài khoản? Đăng nhập',
                    style: CzText.body(size: 14, color: CzColors.muted),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

// ── Password strength bar ─────────────────────────────────────────────────

class _StrengthBar extends StatelessWidget {
  final int strength; // 0-4 (4 criteria)

  const _StrengthBar({required this.strength});

  Color _segmentColor(int index) {
    if (strength == 0) return CzColors.faint.withValues(alpha: 0.3);
    if (strength == 1 && index == 0) return CzColors.danger;
    if (strength == 2 && index <= 1) return CzColors.warning;
    if (strength >= 3 && index <= (strength - 1)) return CzColors.success;
    return CzColors.faint.withValues(alpha: 0.3);
  }

  @override
  Widget build(BuildContext context) {
    return Row(
      children: List.generate(4, (i) {
        return Expanded(
          child: Container(
            margin: EdgeInsets.only(right: i < 3 ? 4 : 0),
            height: 4,
            decoration: BoxDecoration(
              color: _segmentColor(i),
              borderRadius: BorderRadius.circular(2),
            ),
          ),
        );
      }),
    );
  }
}

// ── Shared field widget ────────────────────────────────────────────────────

class _Field extends StatefulWidget {
  final TextEditingController controller;
  final IconData prefixIcon;
  final String hint;
  final TextInputType? keyboardType;
  final bool obscureText;
  final String? error;
  final Widget? suffix;
  final ValueChanged<String>? onChanged;

  const _Field({
    required this.controller,
    required this.prefixIcon,
    required this.hint,
    this.keyboardType,
    this.obscureText = false,
    this.error,
    this.suffix,
    this.onChanged,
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
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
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
                child: Icon(widget.prefixIcon, size: 18, color: CzColors.muted),
              ),
              Expanded(
                child: TextField(
                  controller: widget.controller,
                  focusNode: _focus,
                  obscureText: widget.obscureText,
                  keyboardType: widget.keyboardType,
                  onChanged: widget.onChanged,
                  style: CzText.body(size: 15),
                  decoration: InputDecoration(
                    hintText: widget.hint,
                    hintStyle: CzText.body(size: 15, color: CzColors.faint),
                    border: InputBorder.none,
                    focusedBorder: InputBorder.none,
                    enabledBorder: InputBorder.none,
                    contentPadding: const EdgeInsets.symmetric(
                      horizontal: 12,
                      vertical: 14,
                    ),
                  ),
                ),
              ),
              if (widget.suffix != null) widget.suffix!,
            ],
          ),
        ),
        if (widget.error != null)
          Padding(
            padding: const EdgeInsets.only(top: 4, left: 2),
            child: Text(
              widget.error!,
              style: CzText.body(size: 12, color: CzColors.danger),
            ),
          ),
      ],
    );
  }
}
