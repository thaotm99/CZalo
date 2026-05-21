import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:url_launcher/url_launcher.dart';
import '../models/zalo_message.dart';
import '../store/app_providers.dart';
import '../store/app_state.dart';
import '../theme/cz_colors.dart';
import '../theme/cz_typography.dart';
import 'cz_logo.dart';
import 'voice_indicator.dart';

class NoticeOverlay extends ConsumerWidget {
  const NoticeOverlay({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state = ref.watch(appProvider);
    if (state.notice == null) return const SizedBox.shrink();

    return switch (state.noticeStyle) {
      NoticeStyle.top    => _TopNotice(msg: state.notice!, state: state),
      NoticeStyle.center => _CenterNotice(msg: state.notice!, state: state),
      NoticeStyle.bottom => _BottomNotice(msg: state.notice!, state: state),
    };
  }
}

// ── Shared action row ──────────────────────────────────────────────────────
Widget _actionRow(
    BuildContext context, WidgetRef ref, ZaloMessage msg, AppState state) {
  final notifier = ref.read(appProvider.notifier);
  return Row(
    children: [
      Expanded(
        child: OutlinedButton(
          onPressed: notifier.dismissNotice,
          style: OutlinedButton.styleFrom(
            minimumSize: const Size(0, 38),
            textStyle: CzText.body(size: 13),
            side: const BorderSide(color: CzColors.line),
            foregroundColor: CzColors.muted,
          ),
          child: const Text('Bỏ qua'),
        ),
      ),
      const SizedBox(width: 8),
      Expanded(
        child: OutlinedButton(
          onPressed: () {
            notifier.dismissNotice();
            // Open reply modal — handled by router
          },
          style: OutlinedButton.styleFrom(
            minimumSize: const Size(0, 38),
            textStyle: CzText.body(size: 13),
            side: BorderSide(color: CzColors.accent.withOpacity(0.4)),
            foregroundColor: CzColors.accent,
          ),
          child: const Text('Trả lời'),
        ),
      ),
      const SizedBox(width: 8),
      Expanded(
        flex: 2,
        child: ElevatedButton(
          onPressed: () async {
            notifier.acceptCuoc(msg);
            final uri = Uri.parse('zalo://');
            if (await canLaunchUrl(uri)) launchUrl(uri);
          },
          style: ElevatedButton.styleFrom(
            minimumSize: const Size(0, 38),
            backgroundColor: CzColors.accent,
            textStyle: CzText.body(size: 13, weight: FontWeight.w700),
          ),
          child: const Text('Nhận cuốc'),
        ),
      ),
    ],
  );
}

Widget _noticeBody(ZaloMessage msg, AppState state) {
  return Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      // Header
      Row(
        children: [
          CzLogo(size: 26),
          const SizedBox(width: 8),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('CZALO · CUỐC MỚI',
                    style: CzText.caption(size: 10, color: CzColors.muted)),
                Text(msg.group,
                    style: CzText.body(size: 12, color: CzColors.accent,
                        weight: FontWeight.w600)),
              ],
            ),
          ),
          if (state.voiceOn)
            VoiceIndicator(
                style: state.voiceStyle, playing: true, color: CzColors.accent),
        ],
      ),
      const SizedBox(height: 10),
      // Body
      Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _Avatar(msg: msg, size: 34),
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(msg.sender,
                    style: CzText.heading(size: 13, color: CzColors.textPrimary)),
                const SizedBox(height: 2),
                Text(msg.text,
                    style: CzText.body(
                        size: state.fontSize.toDouble(),
                        color: CzColors.muted),
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis),
              ],
            ),
          ),
        ],
      ),
    ],
  );
}

// ── Top slide-down notice ──────────────────────────────────────────────────
class _TopNotice extends ConsumerStatefulWidget {
  final ZaloMessage msg;
  final AppState state;
  const _TopNotice({required this.msg, required this.state});

  @override
  ConsumerState<_TopNotice> createState() => _TopNoticeState();
}

class _TopNoticeState extends ConsumerState<_TopNotice>
    with SingleTickerProviderStateMixin {
  late AnimationController _ctrl;
  late Animation<Offset> _slide;
  double _dragY = 0;
  Timer? _autoTimer;

  @override
  void initState() {
    super.initState();
    _ctrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 350),
    );
    _slide = Tween(begin: const Offset(0, -1.2), end: Offset.zero)
        .animate(CurvedAnimation(parent: _ctrl, curve: Curves.easeOutCubic));
    _ctrl.forward();

    _autoTimer = Timer(
      Duration(seconds: widget.state.noticeDuration),
      () => ref.read(appProvider.notifier).dismissNotice(),
    );
  }

  @override
  void dispose() {
    _ctrl.dispose();
    _autoTimer?.cancel();
    super.dispose();
  }

  void _onDragUpdate(DragUpdateDetails d) {
    if (d.delta.dy < 0) setState(() => _dragY += d.delta.dy);
  }

  void _onDragEnd(DragEndDetails d) {
    if (_dragY < -40) {
      ref.read(appProvider.notifier).dismissNotice();
    } else {
      setState(() => _dragY = 0);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Positioned(
      top: MediaQuery.of(context).padding.top + 8,
      left: 12, right: 12,
      child: SlideTransition(
        position: _slide,
        child: Transform.translate(
          offset: Offset(0, _dragY),
          child: GestureDetector(
            onVerticalDragUpdate: _onDragUpdate,
            onVerticalDragEnd: _onDragEnd,
            child: Container(
              decoration: BoxDecoration(
                color: CzColors.card,
                borderRadius: CzRadius.lgBr,
                boxShadow: CzShadows.hero,
                border: Border.all(color: CzColors.line.withOpacity(0.6)),
              ),
              child: Column(
                children: [
                  Padding(
                    padding: const EdgeInsets.fromLTRB(14, 14, 14, 10),
                    child: _noticeBody(widget.msg, widget.state),
                  ),
                  Padding(
                    padding: const EdgeInsets.fromLTRB(14, 0, 14, 12),
                    child: Consumer(builder: (_, ref, __) =>
                        _actionRow(context, ref, widget.msg, widget.state)),
                  ),
                  // Countdown bar
                  ClipRRect(
                    borderRadius: const BorderRadius.vertical(
                        bottom: CzRadius.lg),
                    child: TweenAnimationBuilder<double>(
                      tween: Tween(begin: 1.0, end: 0.0),
                      duration: Duration(seconds: widget.state.noticeDuration),
                      builder: (_, v, __) => LinearProgressIndicator(
                        value: v,
                        minHeight: 3,
                        backgroundColor: Colors.transparent,
                        color: CzColors.accent,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

// ── Center modal notice ────────────────────────────────────────────────────
class _CenterNotice extends ConsumerWidget {
  final ZaloMessage msg;
  final AppState state;
  const _CenterNotice({required this.msg, required this.state});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Positioned.fill(
      child: GestureDetector(
        onTap: ref.read(appProvider.notifier).dismissNotice,
        child: Container(
          color: Colors.black.withOpacity(0.4),
          child: Center(
            child: GestureDetector(
              onTap: () {}, // don't dismiss on card tap
              child: Container(
                margin: const EdgeInsets.symmetric(horizontal: 24),
                constraints: const BoxConstraints(maxWidth: 340),
                decoration: BoxDecoration(
                  color: CzColors.card,
                  borderRadius: CzRadius.lgBr,
                  boxShadow: CzShadows.hero,
                ),
                padding: const EdgeInsets.all(16),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    _noticeBody(msg, state),
                    const SizedBox(height: 12),
                    _actionRow(context, ref, msg, state),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

// ── Bottom bubble notice ───────────────────────────────────────────────────
class _BottomNotice extends ConsumerStatefulWidget {
  final ZaloMessage msg;
  final AppState state;
  const _BottomNotice({required this.msg, required this.state});

  @override
  ConsumerState<_BottomNotice> createState() => _BottomNoticeState();
}

class _BottomNoticeState extends ConsumerState<_BottomNotice>
    with SingleTickerProviderStateMixin {
  late AnimationController _ctrl;
  late Animation<Offset> _slide;

  @override
  void initState() {
    super.initState();
    _ctrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 350),
    );
    _slide = Tween(begin: const Offset(0, 1.5), end: Offset.zero)
        .animate(CurvedAnimation(parent: _ctrl, curve: Curves.easeOutCubic));
    _ctrl.forward();
    Timer(
      Duration(seconds: widget.state.noticeDuration),
      () => ref.read(appProvider.notifier).dismissNotice(),
    );
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Positioned(
      bottom: 80 + MediaQuery.of(context).padding.bottom,
      left: 12, right: 12,
      child: SlideTransition(
        position: _slide,
        child: Container(
          decoration: BoxDecoration(
            color: CzColors.card,
            borderRadius: CzRadius.lgBr,
            boxShadow: CzShadows.hero,
          ),
          padding: const EdgeInsets.all(14),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              _noticeBody(widget.msg, widget.state),
              const SizedBox(height: 10),
              _actionRow(context, ref, widget.msg, widget.state),
            ],
          ),
        ),
      ),
    );
  }
}

// ── Avatar circle ──────────────────────────────────────────────────────────
class _Avatar extends StatelessWidget {
  final ZaloMessage msg;
  final double size;
  const _Avatar({required this.msg, required this.size});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: size, height: size,
      decoration: BoxDecoration(
        color: Color(msg.avatar),
        shape: BoxShape.circle,
      ),
      child: Center(
        child: Text(
          msg.sender.isNotEmpty ? msg.sender[0].toUpperCase() : '?',
          style: CzText.heading(
              size: size * 0.4, color: Colors.white),
        ),
      ),
    );
  }
}
