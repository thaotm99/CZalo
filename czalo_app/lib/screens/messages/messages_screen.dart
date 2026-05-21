import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../components/cz_card.dart';
import '../../models/zalo_message.dart';
import '../../router/app_router.dart';
import '../../store/app_providers.dart';
import '../../store/app_state.dart';
import '../../theme/cz_colors.dart';
import '../../theme/cz_typography.dart';

// ── Segmented tab button ──────────────────────────────────────────────────
class _SegTab extends StatelessWidget {
  final String label;
  final bool active;
  final int? badge;
  final VoidCallback onTap;
  const _SegTab({
    required this.label,
    required this.active,
    required this.onTap,
    this.badge,
  });
  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  label,
                  style: CzText.body(
                    size: 13,
                    color: active ? CzColors.accent : CzColors.muted,
                    weight: active ? FontWeight.w700 : FontWeight.w500,
                  ),
                ),
                if (badge != null && badge! > 0) ...[
                  const SizedBox(width: 4),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 1),
                    decoration: BoxDecoration(
                      color: CzColors.accent,
                      borderRadius: CzRadius.fullBr,
                    ),
                    child: Text('$badge',
                        style: CzText.micro(color: Colors.white)),
                  ),
                ],
              ],
            ),
          ),
          Container(
            height: 2,
            width: double.infinity,
            color: active ? CzColors.accent : Colors.transparent,
          ),
        ],
      ),
    );
  }
}

// ── Avatar with optional matched badge ───────────────────────────────────
class _Avatar extends StatelessWidget {
  final ZaloMessage msg;
  const _Avatar({required this.msg});
  @override
  Widget build(BuildContext context) {
    final letter = msg.sender.isNotEmpty ? msg.sender[0] : '?';
    return Stack(
      clipBehavior: Clip.none,
      children: [
        CircleAvatar(
          radius: 21,
          backgroundColor: Color(msg.avatar),
          child: Text(letter,
              style: CzText.heading(size: 14, color: Colors.white)),
        ),
        if (msg.matched)
          Positioned(
            bottom: 0, right: -2,
            child: Container(
              width: 12, height: 12,
              decoration: const BoxDecoration(
                color: CzColors.success, shape: BoxShape.circle,
              ),
              child: const Icon(Icons.check, size: 8, color: Colors.white),
            ),
          ),
      ],
    );
  }
}

// ── Conversation row (tab 0 — deduped by sender) ─────────────────────────
class _ConvoRow extends StatelessWidget {
  final ZaloMessage msg;
  const _ConvoRow({required this.msg});

  String _relTime() {
    final diff = (DateTime.now().millisecondsSinceEpoch - msg.ts) ~/ 1000;
    if (diff < 60) return 'vừa xong';
    if (diff < 3600) return '${diff ~/ 60} phút trước';
    return '${diff ~/ 3600}h trước';
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: CzCard(
        padding: const EdgeInsets.all(12),
        onTap: () => context.push(Routes.reply),
        child: Row(
          children: [
            _Avatar(msg: msg),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(children: [
                    Text(msg.sender, style: CzText.heading(size: 13)),
                    const Spacer(),
                    Text(_relTime(),
                        style: CzText.caption(size: 11, color: CzColors.muted)),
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

// ── Match row (tab 1 — same layout as ConvoRow but for matched messages) ─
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
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: CzCard(
        padding: const EdgeInsets.all(12),
        onTap: () => context.push(Routes.reply),
        child: Row(
          children: [
            _Avatar(msg: msg),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(children: [
                    Text(msg.sender, style: CzText.heading(size: 13)),
                    const Spacer(),
                    Text(_relTime(),
                        style: CzText.caption(size: 11, color: CzColors.muted)),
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

// ── History status pill ───────────────────────────────────────────────────
class _StatusPill extends StatelessWidget {
  final RideStatus status;
  const _StatusPill({required this.status});
  @override
  Widget build(BuildContext context) {
    final (label, bg, fg) = switch (status) {
      RideStatus.accepted => ('Đã nhận', CzColors.successBg, CzColors.successText),
      RideStatus.missed => ('Bỏ lỡ', CzColors.warningBg, CzColors.warningText),
      RideStatus.declined => ('Đã từ chối', CzColors.faint.withValues(alpha: 0.3), CzColors.muted),
    };
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
      decoration: BoxDecoration(color: bg, borderRadius: CzRadius.fullBr),
      child: Text(label, style: CzText.micro(color: fg)),
    );
  }
}

// ── History row (tab 2) ───────────────────────────────────────────────────
class _HistoryRow extends StatelessWidget {
  final HistoryEntry entry;
  const _HistoryRow({required this.entry});
  @override
  Widget build(BuildContext context) {
    final dotColor = switch (entry.status) {
      RideStatus.accepted => CzColors.success,
      RideStatus.missed   => CzColors.warning,
      RideStatus.declined => CzColors.muted,
    };
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: CzCard(
        padding: const EdgeInsets.all(12),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Padding(
              padding: const EdgeInsets.only(top: 4),
              child: Container(
                width: 8, height: 8,
                decoration: BoxDecoration(
                    color: dotColor, shape: BoxShape.circle),
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(children: [
                    Text(entry.sender, style: CzText.heading(size: 13)),
                    const Spacer(),
                    Text(entry.time,
                        style: CzText.caption(size: 11, color: CzColors.muted)),
                  ]),
                  Row(children: [
                    Text(entry.group,
                        style: CzText.caption(size: 11, color: CzColors.muted)),
                    const Spacer(),
                    _StatusPill(status: entry.status),
                  ]),
                  Text(entry.text,
                      style: CzText.body(size: 12, color: CzColors.muted)),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

// ── Messages screen ───────────────────────────────────────────────────────
class MessagesScreen extends ConsumerWidget {
  const MessagesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state = ref.watch(appProvider);
    final tab = state.msgTab;

    // Deduplicate feedMessages by sender (keep latest per sender)
    final Map<String, ZaloMessage> deduped = {};
    for (final m in state.feedMessages) {
      if (!deduped.containsKey(m.sender) || m.ts > deduped[m.sender]!.ts) {
        deduped[m.sender] = m;
      }
    }
    final convos = deduped.values.toList()
      ..sort((a, b) => b.ts.compareTo(a.ts));

    // Group history by date
    final Map<String, List<HistoryEntry>> grouped = {};
    for (final h in state.history) {
      (grouped[h.date] ??= []).add(h);
    }

    return Scaffold(
      backgroundColor: CzColors.bg,
      body: SafeArea(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(14, 12, 14, 0),
              child: Text('Tin nhắn', style: CzText.title(size: 17)),
            ),
            const SizedBox(height: 8),
            // Segmented tabs
            Row(
              children: [
                Expanded(child: _SegTab(label: 'Tất cả', active: tab == 0,
                    onTap: () => ref.read(appProvider.notifier).setMsgTab(0))),
                Expanded(child: _SegTab(label: 'Đang canh', active: tab == 1,
                    badge: state.matches.length,
                    onTap: () => ref.read(appProvider.notifier).setMsgTab(1))),
                Expanded(child: _SegTab(label: 'Lịch sử', active: tab == 2,
                    onTap: () => ref.read(appProvider.notifier).setMsgTab(2))),
              ],
            ),
            // Search bar
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
              child: Container(
                height: 40,
                decoration: BoxDecoration(
                  color: CzColors.card,
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: CzColors.line),
                ),
                child: Row(
                  children: [
                    const SizedBox(width: 10),
                    const Icon(Icons.search, size: 18, color: CzColors.muted),
                    const SizedBox(width: 8),
                    Expanded(
                      child: TextField(
                        style: CzText.body(size: 13),
                        decoration: InputDecoration(
                          hintText: 'Tìm kiếm...',
                          hintStyle: CzText.body(size: 13, color: CzColors.muted),
                          border: InputBorder.none,
                          focusedBorder: InputBorder.none,
                          enabledBorder: InputBorder.none,
                          isDense: true,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
            // Content
            Expanded(
              child: ListView(
                padding: const EdgeInsets.fromLTRB(14, 0, 14, 24),
                children: [
                  if (tab == 0) ...[
                    for (final m in convos) _ConvoRow(msg: m),
                  ] else if (tab == 1) ...[
                    for (final m in state.matches) _MatchRow(msg: m),
                  ] else ...[
                    for (final date in grouped.keys) ...[
                      Padding(
                        padding: const EdgeInsets.only(top: 12, bottom: 6),
                        child: Text(date.toUpperCase(),
                            style: CzText.caption(
                                size: 11, color: CzColors.muted)),
                      ),
                      for (final h in grouped[date]!) _HistoryRow(entry: h),
                    ],
                  ],
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
