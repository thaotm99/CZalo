import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../theme/cz_colors.dart';
import '../../theme/cz_typography.dart';
import '../../components/cz_card.dart';
import '../../components/tag_chip.dart';
import '../../store/app_providers.dart';

class OnboardingScreen extends ConsumerStatefulWidget {
  const OnboardingScreen({super.key});

  @override
  ConsumerState<OnboardingScreen> createState() => _OnboardingScreenState();
}

class _OnboardingScreenState extends ConsumerState<OnboardingScreen> {
  final List<String> _keywords = [];
  final _inputCtrl = TextEditingController();
  final _focusNode = FocusNode();
  bool _inputFocused = false;

  @override
  void initState() {
    super.initState();
    _focusNode.addListener(
        () => setState(() => _inputFocused = _focusNode.hasFocus));
  }

  @override
  void dispose() {
    _inputCtrl.dispose();
    _focusNode.dispose();
    super.dispose();
  }

  void _addKeyword(String kw) {
    final trimmed = kw.trim();
    if (trimmed.isEmpty || _keywords.contains(trimmed)) return;
    setState(() {
      _keywords.add(trimmed);
      _inputCtrl.clear();
    });
  }

  void _removeKeyword(String kw) {
    setState(() => _keywords.remove(kw));
  }

  Future<void> _finish() async {
    if (_keywords.isEmpty) return;
    await ref.read(appProvider.notifier).finishOnboarding(_keywords);
    // GoRouter redirect handles navigation
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: SafeArea(
        child: Column(
          children: [
            _OnboardingHeader(),
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(16, 16, 16, 0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    _SelectedChipsCard(
                      keywords: _keywords,
                      onRemove: _removeKeyword,
                    ),
                    const SizedBox(height: 12),
                    _InputPill(
                      controller: _inputCtrl,
                      focusNode: _focusNode,
                      focused: _inputFocused,
                      onAdd: _addKeyword,
                    ),
                    const SizedBox(height: 20),
                    _SuggestionsSection(
                      keywords: _keywords,
                      onTap: (kw) {
                        if (_keywords.contains(kw)) {
                          _removeKeyword(kw);
                        } else {
                          _addKeyword(kw);
                        }
                      },
                    ),
                    const SizedBox(height: 16),
                    _TipCard(),
                    const SizedBox(height: 20),
                  ],
                ),
              ),
            ),
            _StickyFinishButton(
              enabled: _keywords.isNotEmpty,
              onTap: _finish,
            ),
          ],
        ),
      ),
    );
  }
}

// ── Header ────────────────────────────────────────────────────────────────

class _OnboardingHeader extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
      decoration: const BoxDecoration(
        color: Colors.white,
        border: Border(bottom: BorderSide(color: CzColors.line)),
      ),
      child: Row(
        children: [
          Container(
            width: 32,
            height: 32,
            decoration: BoxDecoration(
              color: CzColors.accent.withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(8),
            ),
            child: const Icon(Icons.push_pin_rounded,
                size: 16, color: CzColors.accent),
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'BƯỚC CUỐI',
                  style: CzText.caption(size: 11, color: CzColors.muted),
                ),
                Text(
                  'Bạn quan tâm tuyến nào?',
                  style: CzText.display(size: 22),
                  overflow: TextOverflow.ellipsis,
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

// ── Selected chips card ───────────────────────────────────────────────────

class _SelectedChipsCard extends StatelessWidget {
  final List<String> keywords;
  final ValueChanged<String> onRemove;

  const _SelectedChipsCard({
    required this.keywords,
    required this.onRemove,
  });

  @override
  Widget build(BuildContext context) {
    return CzCard(
      padding: const EdgeInsets.all(14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'ĐÃ CHỌN (${keywords.length})',
            style: CzText.caption(size: 11, color: CzColors.muted),
          ),
          const SizedBox(height: 10),
          ConstrainedBox(
            constraints: const BoxConstraints(minHeight: 40),
            child: keywords.isEmpty
                ? Text(
                    'Chưa có. Gõ địa điểm...',
                    style: CzText.body(
                        size: 13,
                        color: CzColors.faint,
                        weight: FontWeight.w400),
                  )
                : Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: keywords
                        .map((kw) => TagChip(
                              label: kw,
                              variant: TagChipVariant.pickup,
                              onRemove: () => onRemove(kw),
                            ))
                        .toList(),
                  ),
          ),
        ],
      ),
    );
  }
}

// ── Input pill ────────────────────────────────────────────────────────────

class _InputPill extends StatelessWidget {
  final TextEditingController controller;
  final FocusNode focusNode;
  final bool focused;
  final ValueChanged<String> onAdd;

  const _InputPill({
    required this.controller,
    required this.focusNode,
    required this.focused,
    required this.onAdd,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(999),
        border: Border.all(
          color: focused ? CzColors.accent : CzColors.line,
          width: 1.5,
        ),
      ),
      child: Row(
        children: [
          const SizedBox(width: 14),
          const Icon(Icons.add_rounded, size: 18, color: CzColors.muted),
          const SizedBox(width: 8),
          Expanded(
            child: TextField(
              controller: controller,
              focusNode: focusNode,
              style: CzText.body(size: 14),
              textInputAction: TextInputAction.done,
              onSubmitted: onAdd,
              decoration: InputDecoration(
                hintText: 'VD: Hà Nội...',
                hintStyle: CzText.body(size: 14, color: CzColors.faint),
                border: InputBorder.none,
                focusedBorder: InputBorder.none,
                enabledBorder: InputBorder.none,
                contentPadding:
                    const EdgeInsets.symmetric(vertical: 12),
              ),
            ),
          ),
          ValueListenableBuilder<TextEditingValue>(
            valueListenable: controller,
            builder: (context2, value, ignored) {
              if (value.text.trim().isEmpty) return const SizedBox(width: 8);
              return TextButton(
                onPressed: () => onAdd(controller.text),
                style: TextButton.styleFrom(
                  foregroundColor: CzColors.accent,
                  padding: const EdgeInsets.symmetric(horizontal: 14),
                  minimumSize: const Size(0, 44),
                ),
                child: Text('Thêm',
                    style: CzText.heading(size: 14, color: CzColors.accent)),
              );
            },
          ),
        ],
      ),
    );
  }
}

// ── Suggestions section ───────────────────────────────────────────────────

class _SuggestionsSection extends StatelessWidget {
  final List<String> keywords;
  final ValueChanged<String> onTap;

  const _SuggestionsSection({
    required this.keywords,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'GỢI Ý NHANH',
          style: CzText.caption(size: 11, color: CzColors.muted),
        ),
        const SizedBox(height: 10),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: keywordSuggestions.map((kw) {
            final selected = keywords.contains(kw);
            return GestureDetector(
              onTap: () => onTap(kw),
              child: Container(
                padding: const EdgeInsets.symmetric(
                    horizontal: 12, vertical: 7),
                decoration: BoxDecoration(
                  color: selected
                      ? CzColors.accent
                      : Colors.transparent,
                  borderRadius: BorderRadius.circular(999),
                  border: Border.all(
                    color: selected
                        ? CzColors.accent
                        : CzColors.accent.withValues(alpha: 0.3),
                    width: 1.5,
                  ),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(
                      Icons.add_rounded,
                      size: 14,
                      color: selected ? Colors.white : CzColors.accent,
                    ),
                    const SizedBox(width: 4),
                    Text(
                      kw,
                      style: CzText.body(
                        size: 13,
                        color: selected ? Colors.white : CzColors.accent,
                        weight: FontWeight.w600,
                      ),
                    ),
                  ],
                ),
              ),
            );
          }).toList(),
        ),
      ],
    );
  }
}

// ── Tip card ──────────────────────────────────────────────────────────────

class _TipCard extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: CzColors.accent.withValues(alpha: 0.07),
        borderRadius: BorderRadius.circular(12),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Icon(Icons.bolt_rounded, size: 16, color: CzColors.accent),
          const SizedBox(width: 8),
          Expanded(
            child: Text(
              'Mẹo: thêm cả điểm đón lẫn điểm trả để lọc chính xác hơn',
              style: CzText.body(size: 12, color: CzColors.muted),
            ),
          ),
        ],
      ),
    );
  }
}

// ── Sticky finish button ──────────────────────────────────────────────────

class _StickyFinishButton extends StatelessWidget {
  final bool enabled;
  final VoidCallback onTap;

  const _StickyFinishButton({
    required this.enabled,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 28),
      decoration: const BoxDecoration(
        color: Colors.white,
        border: Border(top: BorderSide(color: CzColors.line)),
      ),
      child: ElevatedButton(
        style: ElevatedButton.styleFrom(
          backgroundColor: enabled
              ? CzColors.accent
              : CzColors.faint.withValues(alpha: 0.3),
          foregroundColor: Colors.white,
          minimumSize: const Size.fromHeight(48),
          shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(12)),
          elevation: enabled ? 8 : 0,
          shadowColor:
              enabled ? CzColors.accent.withValues(alpha: 0.44) : Colors.transparent,
        ),
        onPressed: enabled ? onTap : null,
        child: Text(
          'Bắt đầu canh me',
          style: CzText.heading(
            size: 15,
            color: enabled ? Colors.white : CzColors.muted,
          ),
        ),
      ),
    );
  }
}
