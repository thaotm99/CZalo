import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../models/zalo_message.dart';
import '../../store/app_providers.dart';
import '../../theme/cz_colors.dart';
import '../../theme/cz_typography.dart';

// ── Filter pill ───────────────────────────────────────────────────────────
class _FilterPill extends StatelessWidget {
  final String label;
  final bool active;
  final VoidCallback onTap;
  const _FilterPill({
    required this.label,
    required this.active,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
        margin: const EdgeInsets.only(right: 8),
        decoration: BoxDecoration(
          color: active ? CzColors.accent : Colors.transparent,
          borderRadius: CzRadius.fullBr,
          border: active
              ? null
              : Border.all(color: CzColors.line),
        ),
        child: Text(
          label,
          style: CzText.body(
            size: 13,
            color: active ? Colors.white : CzColors.muted,
            weight: FontWeight.w600,
          ),
        ),
      ),
    );
  }
}

// ── Notification item ─────────────────────────────────────────────────────
class _NotifItem extends StatelessWidget {
  final ZaloMessage msg;
  const _NotifItem({required this.msg});

  String _relTime() {
    final diff = (DateTime.now().millisecondsSinceEpoch - msg.ts) ~/ 1000;
    if (diff < 60) return 'vừa xong';
    if (diff < 3600) return '${diff ~/ 60} phút trước';
    return '${diff ~/ 3600}h trước';
  }

  @override
  Widget build(BuildContext context) {
    final letter = msg.sender.isNotEmpty ? msg.sender[0] : '?';
    return Container(
      margin: const EdgeInsets.symmetric(vertical: 4, horizontal: 14),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: CzColors.card,
        borderRadius: BorderRadius.circular(14),
        border: Border(
          left: BorderSide(
            color: msg.matched ? CzColors.accent : Colors.transparent,
            width: 3,
          ),
        ),
        boxShadow: CzShadows.card,
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Avatar
          CircleAvatar(
            radius: 16,
            backgroundColor: Color(msg.avatar),
            child: Text(letter,
                style: CzText.heading(size: 12, color: Colors.white)),
          ),
          const SizedBox(width: 10),
          // Text content
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Text(msg.sender, style: CzText.heading(size: 13)),
                    const Spacer(),
                    Text(_relTime(),
                        style: CzText.caption(
                            size: 11, color: CzColors.muted)),
                  ],
                ),
                Text(msg.group,
                    style:
                        CzText.caption(size: 11, color: CzColors.muted)),
                const SizedBox(height: 2),
                Text(msg.text,
                    style: CzText.body(size: 13, color: CzColors.muted),
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis),
              ],
            ),
          ),
          // Matched actions
          if (msg.matched) ...[
            const SizedBox(width: 8),
            Column(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(
                      horizontal: 6, vertical: 2),
                  decoration: BoxDecoration(
                    color: CzColors.accent.withValues(alpha: 0.12),
                    borderRadius: CzRadius.fullBr,
                  ),
                  child: Text('KHỚP TỪ KHOÁ',
                      style: CzText.micro(color: CzColors.accent)
                          .copyWith(fontSize: 9)),
                ),
                const SizedBox(height: 4),
                Text('Trả lời →',
                    style: CzText.body(
                        size: 12,
                        color: CzColors.accent,
                        weight: FontWeight.w600)),
              ],
            ),
          ],
        ],
      ),
    );
  }
}

// ── Empty state ───────────────────────────────────────────────────────────
class _EmptyState extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.notifications_none_rounded,
              size: 48, color: CzColors.faint),
          const SizedBox(height: 12),
          Text('Chưa có thông báo',
              style: CzText.heading(size: 15)),
          const SizedBox(height: 4),
          Text('Tin từ Zalo sẽ hiện ở đây',
              style: CzText.body(size: 13, color: CzColors.muted)),
        ],
      ),
    );
  }
}

// ── Notifications screen ──────────────────────────────────────────────────
class NotificationsScreen extends ConsumerWidget {
  const NotificationsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state = ref.watch(appProvider);
    final filter = state.feedFilter;

    final filtered = switch (filter) {
      1 => state.feedMessages.where((m) => m.matched).toList(),
      2 => state.feedMessages.where((m) => !m.matched).toList(),
      _ => state.feedMessages,
    };

    return Scaffold(
      backgroundColor: CzColors.bg,
      body: SafeArea(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(14, 12, 14, 8),
              child: Text('Thông báo', style: CzText.title(size: 17)),
            ),
            // Filter pills
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 14),
              child: Row(
                children: [
                  _FilterPill(
                    label: 'Tất cả',
                    active: filter == 0,
                    onTap: () =>
                        ref.read(appProvider.notifier).setFeedFilter(0),
                  ),
                  _FilterPill(
                    label: 'Đã khớp',
                    active: filter == 1,
                    onTap: () =>
                        ref.read(appProvider.notifier).setFeedFilter(1),
                  ),
                  _FilterPill(
                    label: 'Khác',
                    active: filter == 2,
                    onTap: () =>
                        ref.read(appProvider.notifier).setFeedFilter(2),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 8),
            // Content
            Expanded(
              child: filtered.isEmpty
                  ? _EmptyState()
                  : ListView.builder(
                      padding: const EdgeInsets.only(bottom: 24),
                      itemCount: filtered.length,
                      itemBuilder: (_, i) => _NotifItem(msg: filtered[i]),
                    ),
            ),
          ],
        ),
      ),
    );
  }
}
