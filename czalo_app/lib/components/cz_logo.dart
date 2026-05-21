import 'dart:math';
import 'package:flutter/material.dart';
import '../theme/cz_colors.dart';

class CzLogo extends StatelessWidget {
  final double size;
  final Color color;

  const CzLogo({super.key, this.size = 96, this.color = CzColors.accent});

  @override
  Widget build(BuildContext context) {
    final radius = size * 0.26;
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(radius),
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [color, CzColors.accentDark],
        ),
        boxShadow: [
          BoxShadow(
            color: color.withOpacity(0.53),
            blurRadius: 18,
            offset: const Offset(0, 6),
          ),
        ],
      ),
      child: CustomPaint(painter: _LogoPainter(size: size)),
    );
  }
}

class _LogoPainter extends CustomPainter {
  final double size;
  const _LogoPainter({required this.size});

  @override
  void paint(Canvas canvas, Size canvasSize) {
    final paint = Paint()
      ..color = Colors.white
      ..style = PaintingStyle.stroke
      ..strokeWidth = size * 0.055
      ..strokeCap = StrokeCap.round;

    final cx = canvasSize.width * 0.46;
    final cy = canvasSize.height * 0.52;
    final r = canvasSize.width * 0.24;

    // C arc — 210° arc (from ~150° to ~360° clockwise gap on right)
    final rect = Rect.fromCircle(center: Offset(cx, cy), radius: r);
    canvas.drawArc(rect, pi * 0.72, pi * 1.56, false, paint);

    // Signal dot (top-right quadrant)
    final dotX = canvasSize.width * 0.68;
    final dotY = canvasSize.height * 0.22;
    final dotR = size * 0.048;

    // Filled dot
    canvas.drawCircle(
      Offset(dotX, dotY),
      dotR,
      Paint()..color = Colors.white,
    );

    // Ring 1
    canvas.drawCircle(
      Offset(dotX, dotY),
      dotR * 2.0,
      Paint()
        ..color = Colors.white.withOpacity(0.5)
        ..style = PaintingStyle.stroke
        ..strokeWidth = size * 0.025,
    );

    // Ring 2
    canvas.drawCircle(
      Offset(dotX, dotY),
      dotR * 3.2,
      Paint()
        ..color = Colors.white.withOpacity(0.25)
        ..style = PaintingStyle.stroke
        ..strokeWidth = size * 0.02,
    );
  }

  @override
  bool shouldRepaint(_LogoPainter old) => old.size != size;
}
