import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:go_router/go_router.dart';
import '../../theme/cz_colors.dart';
import '../../theme/cz_typography.dart';
import '../../router/app_router.dart';

class ForgotPasswordScreen extends StatefulWidget {
  const ForgotPasswordScreen({super.key});

  @override
  State<ForgotPasswordScreen> createState() => _ForgotPasswordScreenState();
}

class _ForgotPasswordScreenState extends State<ForgotPasswordScreen> {
  int _step = 0;
  bool _success = false;

  final _phoneCtrl = TextEditingController();
  String? _phoneError;

  // OTP step
  final List<TextEditingController> _otpCtrs =
      List.generate(6, (_) => TextEditingController());
  final List<FocusNode> _otpFoci = List.generate(6, (_) => FocusNode());
  String? _otpError;
  int _countdown = 60;
  Timer? _timer;

  // New password step
  final _newPassCtrl = TextEditingController();
  final _confirmPassCtrl = TextEditingController();
  bool _newPassVisible = false;
  bool _confirmPassVisible = false;
  String? _newPassError;
  int _strength = 0;

  @override
  void dispose() {
    _phoneCtrl.dispose();
    for (final c in _otpCtrs) { c.dispose(); }
    for (final f in _otpFoci) { f.dispose(); }
    _newPassCtrl.dispose();
    _confirmPassCtrl.dispose();
    _timer?.cancel();
    super.dispose();
  }

  void _startCountdown() {
    _countdown = 60;
    _timer?.cancel();
    _timer = Timer.periodic(const Duration(seconds: 1), (t) {
      if (_countdown <= 0) {
        t.cancel();
      } else {
        setState(() => _countdown--);
      }
    });
  }

  void _goStep0to1() {
    final phone = _phoneCtrl.text.replaceAll(' ', '');
    if (phone.length != 10 || !phone.startsWith('0')) {
      setState(() => _phoneError = 'Số điện thoại phải 10 chữ số bắt đầu bằng 0');
      return;
    }
    setState(() {
      _phoneError = null;
      _step = 1;
    });
    _startCountdown();
  }

  void _confirmOtp() {
    final code = _otpCtrs.map((c) => c.text).join();
    if (code.length < 6) {
      setState(() => _otpError = 'Vui lòng nhập đủ 6 chữ số');
      return;
    }
    if (code == '000000') {
      setState(() => _otpError = 'Mã không đúng');
      return;
    }
    setState(() {
      _otpError = null;
      _step = 2;
    });
  }

  void _resetPassword() {
    final pass = _newPassCtrl.text;
    final confirm = _confirmPassCtrl.text;
    if (pass.length < 6) {
      setState(() => _newPassError = 'Mật khẩu tối thiểu 6 ký tự');
      return;
    }
    if (pass != confirm) {
      setState(() => _newPassError = 'Mật khẩu không khớp');
      return;
    }
    setState(() {
      _newPassError = null;
      _success = true;
    });
  }

  int _calcStrength(String p) {
    int s = 0;
    if (p.length >= 6) s++;
    if (p.contains(RegExp(r'[A-Z]'))) s++;
    if (p.contains(RegExp(r'[0-9]'))) s++;
    if (p.contains(RegExp(r'[!@#\$%^&*]'))) s++;
    return s;
  }

  @override
  Widget build(BuildContext context) {
    if (_success) return _SuccessView(onBack: () => context.go(Routes.login));

    return Scaffold(
      backgroundColor: CzColors.bg,
      body: SafeArea(
        child: Column(
          children: [
            _StepHeader(
              step: _step,
              onBack: () {
                if (_step == 0) {
                  context.pop();
                } else {
                  setState(() => _step--);
                }
              },
            ),
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 20),
                child: _buildStepContent(),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildStepContent() {
    switch (_step) {
      case 0:
        return _Step0(
          controller: _phoneCtrl,
          error: _phoneError,
          onContinue: _goStep0to1,
        );
      case 1:
        return _Step1(
          phone: _phoneCtrl.text,
          otpCtrs: _otpCtrs,
          otpFoci: _otpFoci,
          error: _otpError,
          countdown: _countdown,
          onResend: _startCountdown,
          onConfirm: _confirmOtp,
        );
      case 2:
        return _Step2(
          passCtrl: _newPassCtrl,
          confirmCtrl: _confirmPassCtrl,
          passVisible: _newPassVisible,
          confirmVisible: _confirmPassVisible,
          strength: _strength,
          error: _newPassError,
          onTogglePass: () => setState(() => _newPassVisible = !_newPassVisible),
          onToggleConfirm: () =>
              setState(() => _confirmPassVisible = !_confirmPassVisible),
          onPassChanged: (v) => setState(() => _strength = _calcStrength(v)),
          onReset: _resetPassword,
        );
      default:
        return const SizedBox.shrink();
    }
  }
}

// ── Header with back + step dots ──────────────────────────────────────────

class _StepHeader extends StatelessWidget {
  final int step;
  final VoidCallback onBack;

  const _StepHeader({required this.step, required this.onBack});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(8, 12, 16, 0),
      child: Row(
        children: [
          IconButton(
            icon: const Icon(Icons.arrow_back_ios_new_rounded, size: 20),
            onPressed: onBack,
          ),
          Expanded(
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: List.generate(3, (i) {
                final active = i <= step;
                return Container(
                  margin: const EdgeInsets.symmetric(horizontal: 4),
                  width: active ? 24 : 8,
                  height: 8,
                  decoration: BoxDecoration(
                    color: active ? CzColors.accent : CzColors.faint.withValues(alpha: 0.4),
                    borderRadius: BorderRadius.circular(4),
                  ),
                );
              }),
            ),
          ),
          Text(
            'Bước ${step + 1}/3',
            style: CzText.caption(size: 12, color: CzColors.muted),
          ),
        ],
      ),
    );
  }
}

// ── Step 0: Phone input ───────────────────────────────────────────────────

class _Step0 extends StatefulWidget {
  final TextEditingController controller;
  final String? error;
  final VoidCallback onContinue;

  const _Step0({
    required this.controller,
    required this.error,
    required this.onContinue,
  });

  @override
  State<_Step0> createState() => _Step0State();
}

class _Step0State extends State<_Step0> {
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
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text('Quên mật khẩu', style: CzText.display(size: 24)),
        const SizedBox(height: 8),
        Text(
          'Nhập số điện thoại để nhận mã OTP',
          style: CzText.body(size: 14, color: CzColors.muted),
        ),
        const SizedBox(height: 28),
        Column(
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
                  const Padding(
                    padding: EdgeInsets.only(left: 14),
                    child: Icon(Icons.phone_outlined, size: 18, color: CzColors.muted),
                  ),
                  Expanded(
                    child: TextField(
                      controller: widget.controller,
                      focusNode: _focus,
                      keyboardType: TextInputType.phone,
                      style: CzText.body(size: 15),
                      decoration: InputDecoration(
                        hintText: '0912 345 678',
                        hintStyle: CzText.body(size: 15, color: CzColors.faint),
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
            ),
            if (widget.error != null)
              Padding(
                padding: const EdgeInsets.only(top: 4, left: 2),
                child: Text(widget.error!,
                    style: CzText.body(size: 12, color: CzColors.danger)),
              ),
          ],
        ),
        const SizedBox(height: 28),
        ElevatedButton(
          style: ElevatedButton.styleFrom(
            backgroundColor: CzColors.accent,
            foregroundColor: Colors.white,
            minimumSize: const Size.fromHeight(48),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(11)),
            elevation: 0,
          ),
          onPressed: widget.onContinue,
          child: Text('Tiếp tục', style: CzText.heading(size: 15, color: Colors.white)),
        ),
      ],
    );
  }
}

// ── Step 1: OTP input ─────────────────────────────────────────────────────

class _Step1 extends StatelessWidget {
  final String phone;
  final List<TextEditingController> otpCtrs;
  final List<FocusNode> otpFoci;
  final String? error;
  final int countdown;
  final VoidCallback onResend;
  final VoidCallback onConfirm;

  const _Step1({
    required this.phone,
    required this.otpCtrs,
    required this.otpFoci,
    required this.error,
    required this.countdown,
    required this.onResend,
    required this.onConfirm,
  });

  void _onOtpChanged(String value, int index) {
    if (value.length == 1 && index < 5) {
      otpFoci[index + 1].requestFocus();
    }
  }

  void _onOtpKey(KeyEvent event, int index) {
    if (event is KeyDownEvent &&
        event.logicalKey == LogicalKeyboardKey.backspace &&
        otpCtrs[index].text.isEmpty &&
        index > 0) {
      otpFoci[index - 1].requestFocus();
      otpCtrs[index - 1].clear();
    }
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text('Nhập mã OTP', style: CzText.display(size: 24)),
        const SizedBox(height: 8),
        Text(
          'Đã gửi đến $phone',
          style: CzText.body(size: 14, color: CzColors.muted),
        ),
        const SizedBox(height: 32),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: List.generate(6, (i) {
            return SizedBox(
              width: 44,
              height: 52,
              child: KeyboardListener(
                focusNode: FocusNode(),
                onKeyEvent: (e) => _onOtpKey(e, i),
                child: TextField(
                  controller: otpCtrs[i],
                  focusNode: otpFoci[i],
                  textAlign: TextAlign.center,
                  keyboardType: TextInputType.number,
                  maxLength: 1,
                  inputFormatters: [FilteringTextInputFormatter.digitsOnly],
                  style: CzText.heading(size: 20),
                  decoration: InputDecoration(
                    counterText: '',
                    filled: true,
                    fillColor: Colors.white,
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(10),
                      borderSide: const BorderSide(color: CzColors.line),
                    ),
                    focusedBorder: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(10),
                      borderSide: const BorderSide(color: CzColors.accent, width: 1.5),
                    ),
                    contentPadding: EdgeInsets.zero,
                  ),
                  onChanged: (v) => _onOtpChanged(v, i),
                ),
              ),
            );
          }),
        ),
        if (error != null)
          Padding(
            padding: const EdgeInsets.only(top: 8),
            child: Text(error!,
                style: CzText.body(size: 13, color: CzColors.danger)),
          ),
        const SizedBox(height: 20),
        Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Text(
              countdown > 0
                  ? 'Gửi lại sau ${countdown}s'
                  : 'Không nhận được mã? ',
              style: CzText.body(size: 13, color: CzColors.muted),
            ),
            if (countdown == 0)
              TextButton(
                onPressed: onResend,
                style: TextButton.styleFrom(
                  padding: EdgeInsets.zero,
                  minimumSize: Size.zero,
                  tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                ),
                child: Text('Gửi lại',
                    style: CzText.body(size: 13, color: CzColors.accent,
                        weight: FontWeight.w700)),
              ),
          ],
        ),
        const SizedBox(height: 28),
        ElevatedButton(
          style: ElevatedButton.styleFrom(
            backgroundColor: CzColors.accent,
            foregroundColor: Colors.white,
            minimumSize: const Size.fromHeight(48),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(11)),
            elevation: 0,
          ),
          onPressed: onConfirm,
          child: Text('Xác nhận',
              style: CzText.heading(size: 15, color: Colors.white)),
        ),
      ],
    );
  }
}

// ── Step 2: New password ──────────────────────────────────────────────────

class _Step2 extends StatelessWidget {
  final TextEditingController passCtrl;
  final TextEditingController confirmCtrl;
  final bool passVisible;
  final bool confirmVisible;
  final int strength;
  final String? error;
  final VoidCallback onTogglePass;
  final VoidCallback onToggleConfirm;
  final ValueChanged<String> onPassChanged;
  final VoidCallback onReset;

  const _Step2({
    required this.passCtrl,
    required this.confirmCtrl,
    required this.passVisible,
    required this.confirmVisible,
    required this.strength,
    required this.error,
    required this.onTogglePass,
    required this.onToggleConfirm,
    required this.onPassChanged,
    required this.onReset,
  });

  Color _segColor(int i) {
    if (strength == 0) return CzColors.faint.withValues(alpha: 0.3);
    if (strength == 1 && i == 0) return CzColors.danger;
    if (strength == 2 && i <= 1) return CzColors.warning;
    if (strength >= 3 && i <= strength - 1) return CzColors.success;
    return CzColors.faint.withValues(alpha: 0.3);
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text('Mật khẩu mới', style: CzText.display(size: 24)),
        const SizedBox(height: 8),
        Text('Đặt mật khẩu mới cho tài khoản của bạn',
            style: CzText.body(size: 14, color: CzColors.muted)),
        const SizedBox(height: 28),
        _PassField(
          controller: passCtrl,
          hint: 'Mật khẩu mới',
          visible: passVisible,
          onToggle: onTogglePass,
          onChanged: onPassChanged,
        ),
        const SizedBox(height: 8),
        Row(
          children: List.generate(4, (i) => Expanded(
            child: Container(
              margin: EdgeInsets.only(right: i < 3 ? 4 : 0),
              height: 4,
              decoration: BoxDecoration(
                color: _segColor(i),
                borderRadius: BorderRadius.circular(2),
              ),
            ),
          )),
        ),
        const SizedBox(height: 12),
        _PassField(
          controller: confirmCtrl,
          hint: 'Xác nhận mật khẩu',
          visible: confirmVisible,
          onToggle: onToggleConfirm,
        ),
        if (error != null)
          Padding(
            padding: const EdgeInsets.only(top: 8),
            child: Text(error!,
                style: CzText.body(size: 12, color: CzColors.danger)),
          ),
        const SizedBox(height: 28),
        ElevatedButton(
          style: ElevatedButton.styleFrom(
            backgroundColor: CzColors.accent,
            foregroundColor: Colors.white,
            minimumSize: const Size.fromHeight(48),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(11)),
            elevation: 0,
          ),
          onPressed: onReset,
          child: Text('Đặt lại mật khẩu',
              style: CzText.heading(size: 15, color: Colors.white)),
        ),
      ],
    );
  }
}

class _PassField extends StatefulWidget {
  final TextEditingController controller;
  final String hint;
  final bool visible;
  final VoidCallback onToggle;
  final ValueChanged<String>? onChanged;

  const _PassField({
    required this.controller,
    required this.hint,
    required this.visible,
    required this.onToggle,
    this.onChanged,
  });

  @override
  State<_PassField> createState() => _PassFieldState();
}

class _PassFieldState extends State<_PassField> {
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
          const Padding(
            padding: EdgeInsets.only(left: 14),
            child: Icon(Icons.lock_outline, size: 18, color: CzColors.muted),
          ),
          Expanded(
            child: TextField(
              controller: widget.controller,
              focusNode: _focus,
              obscureText: !widget.visible,
              onChanged: widget.onChanged,
              style: CzText.body(size: 15),
              decoration: InputDecoration(
                hintText: widget.hint,
                hintStyle: CzText.body(size: 15, color: CzColors.faint),
                border: InputBorder.none,
                focusedBorder: InputBorder.none,
                enabledBorder: InputBorder.none,
                contentPadding: const EdgeInsets.symmetric(
                    horizontal: 12, vertical: 14),
              ),
            ),
          ),
          IconButton(
            icon: Icon(
              widget.visible
                  ? Icons.visibility_off_outlined
                  : Icons.visibility_outlined,
              color: CzColors.muted,
              size: 20,
            ),
            onPressed: widget.onToggle,
          ),
        ],
      ),
    );
  }
}

// ── Success view ──────────────────────────────────────────────────────────

class _SuccessView extends StatelessWidget {
  final VoidCallback onBack;

  const _SuccessView({required this.onBack});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: CzColors.bg,
      body: SafeArea(
        child: Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Container(
                  width: 80,
                  height: 80,
                  decoration: const BoxDecoration(
                    color: CzColors.success,
                    shape: BoxShape.circle,
                  ),
                  child: const Icon(Icons.check_rounded,
                      color: Colors.white, size: 40),
                ),
                const SizedBox(height: 24),
                Text('Đặt lại thành công!',
                    style: CzText.display(size: 22),
                    textAlign: TextAlign.center),
                const SizedBox(height: 12),
                Text(
                  'Mật khẩu của bạn đã được cập nhật',
                  style: CzText.body(size: 14, color: CzColors.muted),
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 36),
                ElevatedButton(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: CzColors.accent,
                    foregroundColor: Colors.white,
                    minimumSize: const Size(200, 48),
                    shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(11)),
                    elevation: 0,
                  ),
                  onPressed: onBack,
                  child: Text('Về đăng nhập',
                      style: CzText.heading(size: 15, color: Colors.white)),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
