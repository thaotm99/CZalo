import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../theme/cz_colors.dart';
import '../../theme/cz_typography.dart';
import '../../components/cz_card.dart';
import '../../components/cz_section.dart';
import '../../components/tag_chip.dart';
import '../../components/voice_indicator.dart';
import '../../store/app_providers.dart';
import '../../store/app_state.dart';
import 'api_keys_screen.dart';

part 'settings_helpers.dart';

class SettingsScreen extends ConsumerWidget {
  const SettingsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state = ref.watch(appProvider);
    final notifier = ref.read(appProvider.notifier);

    return Scaffold(
      backgroundColor: CzColors.bg,
      appBar: AppBar(
        backgroundColor: CzColors.bg,
        elevation: 0,
        title: Text('Cài đặt', style: CzText.title(size: 17)),
        centerTitle: false,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Section 1 — Master toggle
            CzCard(
              child: _RowToggle(
                icon: Icons.hearing_rounded,
                iconBg: CzColors.accent.withValues(alpha: 0.1),
                iconColor: CzColors.accent,
                title: 'Canh me',
                sub: 'Lắng nghe tin nhắn Zalo',
                value: state.listening,
                onChanged: notifier.setListening,
              ),
            ),
            const SizedBox(height: 20),

            // Section 2 — Từ khoá lọc
            CzSection(
              title: 'TỪ KHOÁ LỌC CUỐC',
              child: CzCard(
                child: _KeywordEditor(
                  keywords: state.keywords,
                  onAdd: notifier.addKeyword,
                  onRemove: notifier.removeKeyword,
                  variant: TagChipVariant.pickup,
                  suggestions: keywordSuggestions,
                ),
              ),
            ),
            const SizedBox(height: 20),

            // Section 3 — Bỏ qua từ
            CzSection(
              title: 'BỎ QUA TIN CÓ CÁC TỪ NÀY',
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  CzCard(
                    child: _KeywordEditor(
                      keywords: state.hideKeywords,
                      onAdd: notifier.addHideKeyword,
                      onRemove: notifier.removeHideKeyword,
                      variant: TagChipVariant.hide,
                      suggestions: const [],
                    ),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    'Tin nhắn chứa các từ này sẽ bị bỏ qua dù có khớp từ khoá.',
                    style: CzText.body(size: 12, color: CzColors.muted),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 20),

            // Section 4 — Mẫu trả lời
            CzSection(
              title: 'MẪU TRẢ LỜI KHI NHẬN CUỐC',
              child: _ReplyTemplateCard(state: state, notifier: notifier),
            ),
            const SizedBox(height: 20),

            // Section 5 — Giọng nói
            CzSection(
              title: 'GIỌNG NÓI',
              child: _VoiceCard(state: state, notifier: notifier),
            ),
            const SizedBox(height: 20),

            // Section 6 — Thông báo
            CzSection(
              title: 'THÔNG BÁO',
              child: _NoticeCard(state: state, notifier: notifier),
            ),
            const SizedBox(height: 20),

            // Section 7 — API Keys
            CzSection(
              title: 'TÍCH HỢP AI',
              child: CzCard(
                child: ListTile(
                  leading: const Icon(Icons.key_rounded, color: CzColors.accent),
                  title: Text('API Keys', style: CzText.body(size: 14)),
                  subtitle: Text('Gemini & Goong Maps', style: CzText.body(size: 12, color: CzColors.muted)),
                  trailing: const Icon(Icons.chevron_right, color: CzColors.muted),
                  contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 2),
                  onTap: () => Navigator.of(context).push(
                    MaterialPageRoute(builder: (_) => const ApiKeysScreen()),
                  ),
                ),
              ),
            ),
            const SizedBox(height: 32),
          ],
        ),
      ),
    );
  }
}
