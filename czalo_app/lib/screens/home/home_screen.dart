import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../components/cz_card.dart';
import '../../components/cz_logo.dart';
import '../../components/cz_section.dart';
import '../../components/tag_chip.dart';
import '../../components/voice_indicator.dart';
import '../../models/zalo_message.dart';
import '../../router/app_router.dart';
import '../../store/app_providers.dart';
import '../../store/app_state.dart';
import '../../theme/cz_colors.dart';
import '../../theme/cz_typography.dart';

// ── Top bar ─────────────────────────────────────────────────────────────────
class _TopBar extends StatelessWidget {
  const _TopBar();
  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        CzLogo(size: 32),
        const SizedBox(width: 8),
        Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            Text('CZALO', style: CzText.micro(color: CzColors.muted)),
            Text('Canh me', style: CzText.title(size: 17)),
          ],
        ),
        const Spacer(),
        GestureDetector(
          onTap: () => context.go(Routes.upgrade),
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                colors: [CzColors.accent, CzColors.accentDark],
              ),
              borderRadius: CzRadius.fullBr,
            ),
            child: Text('PRO', style: CzText.micro(color: Colors.white)),
          ),
        ),
      ],
    );
  }
}

// ── Stat cell ─────────────────────────────────────────────────────────────
class _StatCell extends StatelessWidget {
  final String value;
  final String label;
  final Color color;
  const _StatCell({required this.value, required this.label, required this.color});
  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Column(
        children: [
          Text(value, style: CzText.stat(size: 26, color: color)),
          const SizedBox(height: 3),
          Text(label, style: CzText.caption(size: 10, color: CzColors.muted),
              textAlign: TextAlign.center),
        ],
      ),
    );
  }
}

// ── Match row card ─────────────────────────────────────────────────────────
class _MatchRow extends StatelessWidget {
  final ZaloMessage msg;
  const _MatchRow({required this.msg});

  String _relTime() {
    final diff = (DateTime.now().millisecondsSinceEpoch - msg.ts) ~/ 1000;
    if (diff < 60) return 'vừa xong';
    if (diff < 3600) return '${diff ~/ 60} phút trước';
    return '${diff ~/ 3600}h trước';
  }

  @override
  Widget build(BuildContext context) {
    final avatarColor = Color(msg.avatar);
    final letter = msg.sender.isNotEmpty ? msg.sender[0] : '?';
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: CzCard(
        padding: const EdgeInsets.all(12),
        onTap: () => context.push(Routes.reply),
        child: Row(
          children: [
            Stack(
              clipBehavior: Clip.none,
              children: [
                CircleAvatar(
                  radius: 21,
                  backgroundColor: avatarColor,
                  child: Text(letter,
                      style: CzText.heading(size: 14, color: Colors.white)),
                ),
                if (msg.matched)
                  Positioned(
                    bottom: 0, right: -2,
                    child: Container(
                      width: 12, height: 12,
                      decoration: const BoxDecoration(
                        color: CzColors.success,
                        shape: BoxShape.circle,
                      ),
                      child: const Icon(Icons.check, size: 8, color: Colors.white),
                    ),
                  ),
              ],
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(children: [
                    Text(msg.sender, style: CzText.heading(size: 13)),
                    const Spacer(),
                    Text(_relTime(), style: CzText.caption(size: 11, color: CzColors.muted)),
                  ]),
                  Text(msg.group,
                      style: CzText.caption(
                          size: 11,
                          color: msg.matched ? CzColors.accent : CzColors.muted)),
                  Text(msg.text,
                      style: CzText.body(size: 13, color: CzColors.muted),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

// ── Home screen ───────────────────────────────────────────────────────────
class HomeScreen extends ConsumerWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state = ref.watch(appProvider);
    final listening = state.listening;

    return Scaffold(
      backgroundColor: CzColors.bg,
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(14),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const _TopBar(),
              const SizedBox(height: 16),
              _HeroCard(listening: listening,
                  keywords: state.keywords,
                  matchedToday: state.matchedToday,
                  readToday: state.readToday,
                  feedCount: state.feedMessages.length,
                  voiceOn: state.voiceOn,
                  voiceStyle: state.voiceStyle),
              const SizedBox(height: 16),
              _KeywordsSection(
                  keywords: state.keywords,
                  hideKeywords: state.hideKeywords),
              const SizedBox(height: 16),
              _TestRow(listening: listening, ref: ref),
              const SizedBox(height: 16),
              CzSection(
                title: 'CUỐC KHỚP GẦN ĐÂY (${state.matches.length})',
                child: state.matches.isEmpty
                    ? _EmptyMatches()
                    : Column(
                        children: state.matches
                            .take(4)
                            .map((m) => _MatchRow(msg: m))
                            .toList(),
                      ),
              ),
              const SizedBox(height: 24),
            ],
          ),
        ),
      ),
    );
  }
}

// ── Hero card (extracted for line budget) ─────────────────────────────────
class _HeroCard extends StatelessWidget {
  final bool listening;
  final List<String> keywords;
  final int matchedToday, readToday, feedCount;
  final bool voiceOn;
  final VoiceStyle voiceStyle;
  const _HeroCard({
    required this.listening, required this.keywords,
    required this.matchedToday, required this.readToday,
    required this.feedCount, required this.voiceOn, required this.voiceStyle,
  });
  @override
  Widget build(BuildContext context) {
    return CzCard(
      padding: EdgeInsets.zero,
      borderRadius: 22,
      child: Padding(
        padding: const EdgeInsets.fromLTRB(20, 18, 20, 20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Status pill
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
              decoration: BoxDecoration(
                color: listening
                    ? CzColors.successBg
                    : CzColors.faint.withValues(alpha: 0.2),
                borderRadius: CzRadius.fullBr,
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Container(
                    width: 8, height: 8,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      color: listening ? CzColors.success : CzColors.faint,
                    ),
                  ),
                  const SizedBox(width: 6),
                  Text(listening ? 'ĐANG CANH ME' : 'TẠM DỪNG',
                      style: CzText.micro(
                          color: listening
                              ? CzColors.successText
                              : CzColors.muted)),
                ],
              ),
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                Flexible(
                  child: Text('Đang lắng nghe',
                      style: CzText.display(size: 22),
                      overflow: TextOverflow.ellipsis),
                ),
                if (listening && keywords.isNotEmpty) ...[
                  const SizedBox(width: 4),
                  Text('/ ${keywords.length} từ khoá',
                      style: CzText.body(size: 14, color: CzColors.muted)),
                ],
              ],
            ),
            const SizedBox(height: 10),
            if (voiceOn && listening)
              VoiceIndicator(style: voiceStyle, playing: true),
            const SizedBox(height: 16),
            IntrinsicHeight(
              child: Row(
                children: [
                  _StatCell(value: '$matchedToday',
                      label: 'Cuốc khớp hôm nay', color: CzColors.accent),
                  _Divider(),
                  _StatCell(value: '$readToday',
                      label: 'Tin đã đọc', color: CzColors.textPrimary),
                  _Divider(),
                  _StatCell(value: '$feedCount',
                      label: 'Trong nhóm', color: CzColors.textPrimary),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _Divider extends StatelessWidget {
  @override
  Widget build(BuildContext context) =>
      Container(width: 1, color: CzColors.line, margin: const EdgeInsets.symmetric(vertical: 4));
}

class _KeywordsSection extends StatelessWidget {
  final List<String> keywords;
  final List<String> hideKeywords;
  const _KeywordsSection({required this.keywords, required this.hideKeywords});
  @override
  Widget build(BuildContext context) {
    return CzSection(
      title: 'TỪ KHOÁ LỌC (${keywords.length})',
      actionLabel: 'Sửa →',
      onAction: () => context.go(Routes.settings),
      child: CzCard(
        child: keywords.isEmpty
            ? Text('Thêm trong Cài đặt →',
                style: CzText.body(size: 13, color: CzColors.muted))
            : Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Wrap(
                    spacing: 6,
                    runSpacing: 6,
                    children: keywords
                        .map((k) => TagChip(label: k))
                        .toList(),
                  ),
                  if (hideKeywords.isNotEmpty) ...[
                    const SizedBox(height: 6),
                    Text('ẨN ${hideKeywords.length}',
                        style: CzText.micro(color: CzColors.danger)),
                  ],
                ],
              ),
      ),
    );
  }
}

class _TestRow extends StatelessWidget {
  final bool listening;
  final WidgetRef ref;
  const _TestRow({required this.listening, required this.ref});
  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(
          child: ElevatedButton.icon(
            style: ElevatedButton.styleFrom(
              backgroundColor: CzColors.accent,
              foregroundColor: Colors.white,
              shape: RoundedRectangleBorder(
                  borderRadius: CzRadius.smBr),
              padding: const EdgeInsets.symmetric(vertical: 12),
            ),
            icon: const Icon(Icons.bolt_rounded, size: 16),
            label: const Text('Bắn tin nhắn giả'),
            onPressed: () =>
                ref.read(appProvider.notifier).simulateRandom(),
          ),
        ),
        const SizedBox(width: 8),
        GestureDetector(
          onTap: () =>
              ref.read(appProvider.notifier).setListening(!listening),
          child: Container(
            width: 48, height: 48,
            decoration: BoxDecoration(
              color: listening ? CzColors.success : CzColors.danger,
              borderRadius: CzRadius.smBr,
            ),
            child: Icon(
              listening ? Icons.pause_rounded : Icons.play_arrow_rounded,
              size: 24,
              color: Colors.white,
            ),
          ),
        ),
      ],
    );
  }
}

class _EmptyMatches extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return CzCard(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Container(
            width: 48, height: 48,
            decoration: BoxDecoration(
              color: CzColors.accent.withValues(alpha: 0.1),
              borderRadius: CzRadius.smBr,
            ),
            child: const Icon(Icons.hearing_rounded,
                size: 24, color: CzColors.accent),
          ),
          const SizedBox(height: 10),
          Text('Đang chờ cuốc khớp',
              style: CzText.heading(size: 14)),
          const SizedBox(height: 4),
          Text('Tin nhắn khớp từ khoá sẽ hiện ở đây',
              style: CzText.body(size: 12, color: CzColors.muted),
              textAlign: TextAlign.center),
        ],
      ),
    );
  }
}
