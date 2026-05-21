import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../theme/cz_colors.dart';
import '../../theme/cz_typography.dart';
import '../../components/cz_logo.dart';
import '../../store/app_providers.dart';
import '../../router/app_router.dart';

class LoginScreen extends ConsumerStatefulWidget {
  const LoginScreen({super.key});

  @override
  ConsumerState<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends ConsumerState<LoginScreen> {
  final _formKey = GlobalKey<FormState>();
  final _phoneCtrl = TextEditingController();
  final _passCtrl = TextEditingController();
  bool _passVisible = false;
  bool _loading = false;
  String? _phoneError;
  String? _passError;

  @override
  void dispose() {
    _phoneCtrl.dispose();
    _passCtrl.dispose();
    super.dispose();
  }

  String _formatPhone(String raw) {
    final digits = raw.replaceAll(RegExp(r'\D'), '');
    if (digits.length <= 4) return digits;
    if (digits.length <= 7) return '${digits.substring(0, 4)} ${digits.substring(4)}';
    return '${digits.substring(0, 4)} ${digits.substring(4, 7)} ${digits.substring(7)}';
  }

  bool _validateInputs() {
    final phone = _phoneCtrl.text.replaceAll(' ', '');
    final pass = _passCtrl.text;
    setState(() {
      _phoneError = (phone.length != 10 || !phone.startsWith('0'))
          ? 'Số điện thoại phải 10 chữ số bắt đầu bằng 0'
          : null;
      _passError = pass.length < 6 ? 'Mật khẩu tối thiểu 6 ký tự' : null;
    });
    return _phoneError == null && _passError == null;
  }

  Future<void> _login() async {
    if (!_validateInputs()) return;
    setState(() => _loading = true);
    final phone = _phoneCtrl.text.replaceAll(' ', '');
    await ref.read(appProvider.notifier).login(phone);
    if (mounted) setState(() => _loading = false);
    // GoRouter redirect handles navigation
  }

  Future<void> _loginWithZalo() async {
    setState(() => _loading = true);
    await ref.read(appProvider.notifier).login('0900000000');
    if (mounted) setState(() => _loading = false);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: CzColors.bg,
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: Form(
            key: _formKey,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                const SizedBox(height: 32),
                const CzLogo(size: 44),
                const SizedBox(height: 20),
                Text('Xin chào!', style: CzText.display(size: 26)),
                const SizedBox(height: 6),
                Text(
                  'Đăng nhập để canh cuốc',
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
                ),
                const SizedBox(height: 8),
                Align(
                  alignment: Alignment.centerRight,
                  child: TextButton(
                    onPressed: () => context.push(Routes.forgotPassword),
                    child: Text(
                      'Quên mật khẩu?',
                      style: CzText.body(size: 14, color: CzColors.accent),
                    ),
                  ),
                ),
                const SizedBox(height: 20),
                _PrimaryButton(
                  label: 'Đăng nhập',
                  loading: _loading,
                  onTap: _login,
                ),
                const SizedBox(height: 16),
                OutlinedButton.icon(
                  style: OutlinedButton.styleFrom(
                    minimumSize: const Size.fromHeight(48),
                    side: const BorderSide(color: CzColors.accent, width: 1.5),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(11),
                    ),
                  ),
                  onPressed: _loading ? null : _loginWithZalo,
                  icon: const Icon(Icons.bolt, color: CzColors.accent, size: 18),
                  label: Text(
                    'Đăng nhập bằng Zalo',
                    style: CzText.heading(size: 15, color: CzColors.accent),
                  ),
                ),
                const SizedBox(height: 24),
                Center(
                  child: TextButton(
                    onPressed: () => context.push(Routes.register),
                    child: Text(
                      'Chưa có tài khoản? Đăng ký',
                      style: CzText.body(size: 14, color: CzColors.muted),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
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
                child: TextFormField(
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

class _PrimaryButton extends StatelessWidget {
  final String label;
  final bool loading;
  final VoidCallback? onTap;

  const _PrimaryButton({
    required this.label,
    required this.loading,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return ElevatedButton(
      style: ElevatedButton.styleFrom(
        backgroundColor: CzColors.accent,
        foregroundColor: Colors.white,
        minimumSize: const Size.fromHeight(48),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(11)),
        elevation: 0,
      ),
      onPressed: loading ? null : onTap,
      child: loading
          ? const SizedBox(
              width: 20,
              height: 20,
              child: CircularProgressIndicator(
                strokeWidth: 2,
                color: Colors.white,
              ),
            )
          : Text(label, style: CzText.heading(size: 15, color: Colors.white)),
    );
  }
}
