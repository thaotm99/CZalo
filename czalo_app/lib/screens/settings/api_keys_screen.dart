import 'package:flutter/material.dart';
import '../../services/api_key_store.dart';
import '../../services/gemini_service.dart';
import '../../theme/cz_colors.dart';
import '../../theme/cz_typography.dart';

class ApiKeysScreen extends StatefulWidget {
  const ApiKeysScreen({super.key});

  @override
  State<ApiKeysScreen> createState() => _ApiKeysScreenState();
}

class _ApiKeysScreenState extends State<ApiKeysScreen> {
  final _geminiCtrl = TextEditingController();
  final _goongCtrl = TextEditingController();
  bool _loading = true;
  bool _saving = false;
  bool _geminiObscure = true;
  bool _goongObscure = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _geminiCtrl.dispose();
    _goongCtrl.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    final gemini = await ApiKeyStore.getGeminiKey();
    final goong = await ApiKeyStore.getGoongKey();
    if (mounted) {
      _geminiCtrl.text = gemini ?? '';
      _goongCtrl.text = goong ?? '';
      setState(() => _loading = false);
    }
  }

  Future<void> _save() async {
    setState(() => _saving = true);
    await ApiKeyStore.setGeminiKey(_geminiCtrl.text.trim());
    await ApiKeyStore.setGoongKey(_goongCtrl.text.trim());
    await GeminiService.reinit();
    if (mounted) {
      setState(() => _saving = false);
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Đã lưu API keys')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: CzColors.bg,
      appBar: AppBar(
        backgroundColor: CzColors.bg,
        elevation: 0,
        title: Text('API Keys', style: CzText.title(size: 17)),
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : SingleChildScrollView(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  _KeyField(
                    label: 'Gemini API Key',
                    hint: 'AIzaSy...',
                    controller: _geminiCtrl,
                    obscure: _geminiObscure,
                    onToggle: () => setState(() => _geminiObscure = !_geminiObscure),
                    helpText: 'Lấy miễn phí tại aistudio.google.com → API keys (250 lần/ngày)',
                  ),
                  const SizedBox(height: 20),
                  _KeyField(
                    label: 'Goong Maps API Key',
                    hint: 'Dán API key Goong...',
                    controller: _goongCtrl,
                    obscure: _goongObscure,
                    onToggle: () => setState(() => _goongObscure = !_goongObscure),
                    helpText: 'Lấy tại goong.io/dashboard (cần geocoding API)',
                  ),
                  const SizedBox(height: 32),
                  ElevatedButton(
                    onPressed: _saving ? null : _save,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: CzColors.accent,
                      padding: const EdgeInsets.symmetric(vertical: 14),
                    ),
                    child: _saving
                        ? const SizedBox(
                            width: 20,
                            height: 20,
                            child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                          )
                        : Text('Lưu', style: CzText.body(size: 15, color: Colors.white)),
                  ),
                ],
              ),
            ),
    );
  }
}

class _KeyField extends StatelessWidget {
  final String label;
  final String hint;
  final TextEditingController controller;
  final bool obscure;
  final VoidCallback onToggle;
  final String helpText;

  const _KeyField({
    required this.label,
    required this.hint,
    required this.controller,
    required this.obscure,
    required this.onToggle,
    required this.helpText,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: CzText.body(size: 13, color: CzColors.muted)),
        const SizedBox(height: 6),
        TextFormField(
          controller: controller,
          obscureText: obscure,
          style: CzText.body(size: 14),
          decoration: InputDecoration(
            hintText: hint,
            filled: true,
            fillColor: CzColors.card,
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(10),
              borderSide: BorderSide.none,
            ),
            suffixIcon: IconButton(
              icon: Icon(obscure ? Icons.visibility_off : Icons.visibility, size: 18),
              onPressed: onToggle,
            ),
            contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
          ),
        ),
        const SizedBox(height: 4),
        Text(helpText, style: CzText.body(size: 12, color: CzColors.muted)),
      ],
    );
  }
}
