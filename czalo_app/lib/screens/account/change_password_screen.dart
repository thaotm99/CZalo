import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../theme/cz_colors.dart';
import '../../theme/cz_typography.dart';
import '../../router/app_router.dart';

class ChangePasswordScreen extends StatefulWidget {
  const ChangePasswordScreen({super.key});

  @override
  State<ChangePasswordScreen> createState() => _ChangePasswordScreenState();
}

class _ChangePasswordScreenState extends State<ChangePasswordScreen> {
  final _currentCtrl = TextEditingController();
  final _newCtrl = TextEditingController();
  final _confirmCtrl = TextEditingController();
  bool _currentVisible = false;
  bool _newVisible = false;
  bool _confirmVisible = false;
  bool _saved = false;
  String? _error;

  @override
  void dispose() {
    _currentCtrl.dispose();
    _newCtrl.dispose();
    _confirmCtrl.dispose();
    super.dispose();
  }

  // Password strength: 0-3
  int _strength(String p) {
    if (p.isEmpty) return 0;
    int s = 0;
    if (p.length >= 6) s++;
    if (RegExp(r'[A-Za-z]').hasMatch(p)) s++;
    if (RegExp(r'[0-9]').hasMatch(p)) s++;
    return s;
  }

  Color _strengthColor(int s) => switch (s) {
        1 => CzColors.danger,
        2 => CzColors.warning,
        3 => CzColors.success,
        _ => CzColors.line,
      };

  String _strengthLabel(int s) => switch (s) {
        1 => 'Yếu',
        2 => 'Trung bình',
        3 => 'Mạnh',
        _ => '',
      };

  Future<void> _submit() {
    final cur = _currentCtrl.text;
    final nw = _newCtrl.text;
    final cf = _confirmCtrl.text;
    if (cur.isEmpty || nw.length < 6 || nw != cf) {
      setState(() => _error = nw != cf
          ? 'Mật khẩu xác nhận không khớp'
          : 'Vui lòng điền đầy đủ thông tin');
      return Future.value();
    }
    setState(() { _error = null; _saved = true; });
    return Future.delayed(const Duration(milliseconds: 1100), () {
      if (mounted) context.pop();
    });
  }

  @override
  Widget build(BuildContext context) {
    final strength = _strength(_newCtrl.text);

    return Scaffold(
      backgroundColor: CzColors.bg,
      appBar: AppBar(
        backgroundColor: CzColors.bg,
        elevation: 0,
        title: Text('Đổi mật khẩu', style: CzText.title(size: 17)),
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
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  _PassField(
                    controller: _currentCtrl,
                    hint: 'Mật khẩu hiện tại',
                    icon: Icons.lock_outline,
                    visible: _currentVisible,
                    onToggle: () =>
                        setState(() => _currentVisible = !_currentVisible),
                  ),
                  const SizedBox(height: 12),
                  _PassField(
                    controller: _newCtrl,
                    hint: 'Mật khẩu mới',
                    icon: Icons.lock_outline,
                    visible: _newVisible,
                    onToggle: () =>
                        setState(() => _newVisible = !_newVisible),
                    onChanged: (_) => setState(() {}),
                  ),
                  // Strength bar
                  if (_newCtrl.text.isNotEmpty) ...[
                    const SizedBox(height: 8),
                    Row(
                      children: List.generate(3, (i) {
                        final filled = i < strength;
                        return Expanded(
                          child: Container(
                            height: 4,
                            margin: EdgeInsets.only(right: i < 2 ? 4 : 0),
                            decoration: BoxDecoration(
                              color: filled
                                  ? _strengthColor(strength)
                                  : CzColors.line,
                              borderRadius: CzRadius.fullBr,
                            ),
                          ),
                        );
                      }),
                    ),
                    const SizedBox(height: 4),
                    Align(
                      alignment: Alignment.centerRight,
                      child: Text(
                        _strengthLabel(strength),
                        style: CzText.body(
                            size: 11, color: _strengthColor(strength)),
                      ),
                    ),
                  ],
                  const SizedBox(height: 12),
                  _PassField(
                    controller: _confirmCtrl,
                    hint: 'Xác nhận mật khẩu mới',
                    icon: Icons.lock_outline,
                    visible: _confirmVisible,
                    onToggle: () =>
                        setState(() => _confirmVisible = !_confirmVisible),
                  ),
                  const SizedBox(height: 4),
                  Align(
                    alignment: Alignment.centerLeft,
                    child: TextButton(
                      onPressed: () => context.push(Routes.forgotPassword),
                      style: TextButton.styleFrom(
                          padding: EdgeInsets.zero,
                          minimumSize: Size.zero,
                          tapTargetSize: MaterialTapTargetSize.shrinkWrap),
                      child: Text('Quên mật khẩu hiện tại?',
                          style: CzText.body(
                              size: 13, color: CzColors.accent)),
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Tối thiểu 6 ký tự, nên có chữ + số',
                    style: CzText.body(size: 12, color: CzColors.muted),
                  ),
                  if (_error != null) ...[
                    const SizedBox(height: 8),
                    Text(_error!,
                        style:
                            CzText.body(size: 12, color: CzColors.danger)),
                  ],
                ],
              ),
            ),
          ),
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
              onPressed: _saved ? null : _submit,
              child: _saved
                  ? const Icon(Icons.check_rounded,
                      color: Colors.white, size: 22)
                  : Text('Cập nhật mật khẩu',
                      style:
                          CzText.heading(size: 15, color: Colors.white)),
            ),
          ),
        ],
      ),
    );
  }
}

// ── Password Field ─────────────────────────────────────────────────────────

class _PassField extends StatefulWidget {
  final TextEditingController controller;
  final String hint;
  final IconData icon;
  final bool visible;
  final VoidCallback onToggle;
  final ValueChanged<String>? onChanged;

  const _PassField({
    required this.controller,
    required this.hint,
    required this.icon,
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
          Padding(
            padding: const EdgeInsets.only(left: 14),
            child: Icon(widget.icon, size: 18, color: CzColors.muted),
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
          IconButton(
            icon: Icon(
              widget.visible
                  ? Icons.visibility_off_outlined
                  : Icons.visibility_outlined,
              size: 20,
              color: CzColors.muted,
            ),
            onPressed: widget.onToggle,
          ),
        ],
      ),
    );
  }
}
