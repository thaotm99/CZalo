import 'dart:async';
import 'dart:math';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../theme/cz_colors.dart';
import '../../theme/cz_typography.dart';
import '../../components/cz_card.dart';
import '../../store/app_providers.dart';

class QrLinkScreen extends ConsumerStatefulWidget {
  const QrLinkScreen({super.key});

  @override
  ConsumerState<QrLinkScreen> createState() => _QrLinkScreenState();
}

class _QrLinkScreenState extends ConsumerState<QrLinkScreen>
    with TickerProviderStateMixin {
  int _step = 0; // 0=show-qr, 1=scanning, 2=success
  int _secondsLeft = 180; // 3:00 countdown
  Timer? _timer;

  late final AnimationController _pulseCtrl;
  late final Animation<double> _pulseScale;
  late final Animation<double> _pulseOpacity;

  late final AnimationController _successCtrl;
  late final Animation<double> _successScale;

  @override
  void initState() {
    super.initState();
    _startTimer();
    _setupPulse();
    _setupSuccess();
  }

  void _startTimer() {
    _timer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (_secondsLeft > 0) {
        setState(() => _secondsLeft--);
      } else {
        _timer?.cancel();
      }
    });
  }

  void _setupPulse() {
    _pulseCtrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1200),
    )..repeat(reverse: true);
    _pulseScale = Tween(begin: 1.0, end: 1.2).animate(
      CurvedAnimation(parent: _pulseCtrl, curve: Curves.easeInOut),
    );
    _pulseOpacity = Tween(begin: 0.9, end: 0.4).animate(
      CurvedAnimation(parent: _pulseCtrl, curve: Curves.easeInOut),
    );
  }

  void _setupSuccess() {
    _successCtrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 500),
    );
    _successScale = TweenSequence([
      TweenSequenceItem(
        tween: Tween(begin: 0.7, end: 1.1).chain(CurveTween(curve: Curves.easeOut)),
        weight: 70,
      ),
      TweenSequenceItem(
        tween: Tween(begin: 1.1, end: 1.0).chain(CurveTween(curve: Curves.easeIn)),
        weight: 30,
      ),
    ]).animate(_successCtrl);
  }

  @override
  void dispose() {
    _timer?.cancel();
    _pulseCtrl.dispose();
    _successCtrl.dispose();
    super.dispose();
  }

  String get _timerLabel {
    final m = _secondsLeft ~/ 60;
    final s = _secondsLeft % 60;
    return '${m.toString().padLeft(2, '0')}:${s.toString().padLeft(2, '0')}';
  }

  void _simulateScan() async {
    setState(() => _step = 1);
    await Future.delayed(const Duration(milliseconds: 1100));
    if (!mounted) return;
    setState(() => _step = 2);
    _successCtrl.forward();
    await Future.delayed(const Duration(milliseconds: 900));
    if (!mounted) return;
    await ref.read(appProvider.notifier).linkAccount();
    // GoRouter redirect handles navigation
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: CzColors.bg,
      appBar: AppBar(
        backgroundColor: CzColors.bg,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new_rounded,
              size: 20, color: CzColors.textPrimary),
          onPressed: () => Navigator.of(context).maybePop(),
        ),
        title: Text(
          'Liên kết Zalo',
          style: CzText.title(size: 16),
        ),
        centerTitle: true,
      ),
      body: Column(
        children: [
          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Quét mã để kết nối',
                      style: CzText.display(size: 22)),
                  const SizedBox(height: 10),
                  ConstrainedBox(
                    constraints: const BoxConstraints(maxWidth: 280),
                    child: Text(
                      'Mở Zalo → Cá nhân → Thiết bị → Thêm thiết bị → Quét mã bên dưới',
                      style: CzText.body(
                          size: 13,
                          color: CzColors.muted,
                          weight: FontWeight.w500),
                    ),
                  ),
                  const SizedBox(height: 24),
                  _ProgressRow(currentStep: _step),
                  const SizedBox(height: 24),
                  Center(
                    child: CzCard(
                      padding: const EdgeInsets.all(18),
                      child: _QrCardContent(step: _step, successScale: _successScale),
                    ),
                  ),
                  const SizedBox(height: 20),
                  _TimerRow(
                    timerLabel: _timerLabel,
                    pulseScale: _pulseScale,
                    pulseOpacity: _pulseOpacity,
                    pulseCtrl: _pulseCtrl,
                  ),
                ],
              ),
            ),
          ),
          _StickyButton(loading: _step == 1, onTap: _simulateScan),
        ],
      ),
    );
  }
}

// ── 3-step progress row ───────────────────────────────────────────────────

class _ProgressRow extends StatelessWidget {
  final int currentStep;
  const _ProgressRow({required this.currentStep});

  static const _labels = ['Mã QR', 'Quét', 'Hoàn tất'];

  @override
  Widget build(BuildContext context) {
    return Row(
      children: List.generate(3, (i) {
        final active = i <= currentStep;
        return Expanded(
          child: Row(
            children: [
              Column(
                children: [
                  Container(
                    width: 26,
                    height: 26,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      color: active ? CzColors.accent : CzColors.faint.withValues(alpha: 0.3),
                    ),
                    child: Center(
                      child: active
                          ? (i < currentStep
                              ? const Icon(Icons.check, size: 13, color: Colors.white)
                              : Text('${i + 1}',
                                  style: CzText.caption(size: 11, color: Colors.white)))
                          : Text('${i + 1}',
                              style: CzText.caption(size: 11, color: CzColors.muted)),
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(_labels[i],
                      style: CzText.caption(
                          size: 10,
                          color: active ? CzColors.accent : CzColors.faint)),
                ],
              ),
              if (i < 2)
                Expanded(
                  child: Container(
                    height: 1,
                    margin: const EdgeInsets.only(bottom: 20),
                    color: i < currentStep
                        ? CzColors.accent
                        : CzColors.faint.withValues(alpha: 0.3),
                  ),
                ),
            ],
          ),
        );
      }),
    );
  }
}

// ── QR card content (switches between states) ─────────────────────────────

class _QrCardContent extends StatelessWidget {
  final int step;
  final Animation<double> successScale;

  const _QrCardContent({required this.step, required this.successScale});

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 200,
      height: 200,
      child: Stack(
        alignment: Alignment.center,
        children: [
          ClipRRect(
            borderRadius: BorderRadius.circular(8),
            child: CustomPaint(
              size: const Size(200, 200),
              painter: _FakeQrPainter(),
            ),
          ),
          if (step == 1)
            Container(
              width: 200,
              height: 200,
              decoration: BoxDecoration(
                color: Colors.white.withValues(alpha: 0.85),
                borderRadius: BorderRadius.circular(8),
              ),
              child: const Center(
                child: CircularProgressIndicator(
                  color: CzColors.accent,
                  strokeWidth: 3,
                ),
              ),
            ),
          if (step == 2)
            ScaleTransition(
              scale: successScale,
              child: Container(
                width: 72,
                height: 72,
                decoration: const BoxDecoration(
                  color: CzColors.success,
                  shape: BoxShape.circle,
                ),
                child: const Icon(Icons.check_rounded,
                    color: Colors.white, size: 36),
              ),
            ),
        ],
      ),
    );
  }
}

// ── Fake QR painter (procedural grid) ─────────────────────────────────────

class _FakeQrPainter extends CustomPainter {
  final List<List<bool>> _grid;

  _FakeQrPainter() : _grid = _buildGrid();

  static List<List<bool>> _buildGrid() {
    final rng = Random(DateTime.now().millisecondsSinceEpoch ~/ 60000);
    return List.generate(
        21, (_) => List.generate(21, (_) => rng.nextBool()));
  }

  @override
  void paint(Canvas canvas, Size size) {
    final cellW = size.width / 21;
    final cellH = size.height / 21;
    final paint = Paint()..color = const Color(0xFF1A1A2E);

    canvas.drawRect(Rect.fromLTWH(0, 0, size.width, size.height),
        Paint()..color = Colors.white);

    for (var r = 0; r < 21; r++) {
      for (var c = 0; c < 21; c++) {
        // Preserve finder patterns (corners)
        final inFinder = (r < 7 && c < 7) ||
            (r < 7 && c >= 14) ||
            (r >= 14 && c < 7);
        final draw = inFinder || _grid[r][c];
        if (draw) {
          canvas.drawRect(
            Rect.fromLTWH(c * cellW + 1, r * cellH + 1,
                cellW - 2, cellH - 2),
            paint,
          );
        }
      }
    }
    // Finder pattern outlines
    final borderPaint = Paint()
      ..color = const Color(0xFF1A1A2E)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 3;
    for (final offset in [
      const Offset(0, 0),
      Offset(size.width - 7 * cellW, 0),
      Offset(0, size.height - 7 * cellH),
    ]) {
      canvas.drawRect(
        Rect.fromLTWH(offset.dx + 1, offset.dy + 1,
            7 * cellW - 2, 7 * cellH - 2),
        borderPaint,
      );
    }
  }

  @override
  bool shouldRepaint(_FakeQrPainter old) => false;
}

// ── Timer row with pulsing dot ────────────────────────────────────────────

class _TimerRow extends StatelessWidget {
  final String timerLabel;
  final Animation<double> pulseScale;
  final Animation<double> pulseOpacity;
  final AnimationController pulseCtrl;

  const _TimerRow({
    required this.timerLabel,
    required this.pulseScale,
    required this.pulseOpacity,
    required this.pulseCtrl,
  });

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        AnimatedBuilder(
          animation: pulseCtrl,
          builder: (_, child) => Transform.scale(
            scale: pulseScale.value,
            child: Opacity(
              opacity: pulseOpacity.value,
              child: Container(
                width: 10,
                height: 10,
                decoration: const BoxDecoration(
                  color: CzColors.success,
                  shape: BoxShape.circle,
                ),
              ),
            ),
          ),
        ),
        const SizedBox(width: 8),
        Text(
          'Mã hiệu lực còn $timerLabel',
          style: CzText.body(size: 13, color: CzColors.muted),
        ),
      ],
    );
  }
}

// ── Sticky bottom button ──────────────────────────────────────────────────

class _StickyButton extends StatelessWidget {
  final bool loading;
  final VoidCallback onTap;

  const _StickyButton({required this.loading, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.fromLTRB(20, 12, 20, 28),
      decoration: const BoxDecoration(
        color: Colors.white,
        border: Border(top: BorderSide(color: CzColors.line)),
      ),
      child: ElevatedButton(
        style: ElevatedButton.styleFrom(
          backgroundColor: CzColors.accent,
          foregroundColor: Colors.white,
          minimumSize: const Size.fromHeight(48),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          elevation: 0,
          shadowColor: CzColors.accent.withValues(alpha: 0.44),
        ).copyWith(
          elevation: WidgetStateProperty.all(8),
        ),
        onPressed: loading ? null : onTap,
        child: loading
            ? const SizedBox(
                width: 20,
                height: 20,
                child: CircularProgressIndicator(
                    strokeWidth: 2, color: Colors.white),
              )
            : Text('Giả lập quét xong',
                style: CzText.heading(size: 15, color: Colors.white)),
      ),
    );
  }
}
