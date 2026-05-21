import 'package:flutter/material.dart';

abstract final class CzColors {
  // Brand
  static const accent = Color(0xFF2F80FF);
  static const accentDark = Color(0xFF1F6FE0);

  // Text
  static const textPrimary = Color(0xFF0F172A);
  static const muted = Color(0xFF64748B);
  static const faint = Color(0xFF94A3B8);

  // Surface
  static const card = Color(0xFFFFFFFF);
  static const bg = Color(0xFFF7F9FC);
  static const line = Color(0x14000000); // rgba(15,23,42,0.08)

  // Semantic
  static const success = Color(0xFF10B981);
  static const successBg = Color(0xFFDCFCE7);
  static const successText = Color(0xFF059669);

  static const warning = Color(0xFFF59E0B);
  static const warningBg = Color(0xFFFEF3C7);
  static const warningText = Color(0xFFD97706);

  static const danger = Color(0xFFEF4444);
  static const dangerText = Color(0xFFDC2626);
  static const dangerBg = Color(0xFFFFEDED);

  // Accent-tinted surfaces
  static Color accentBg(double opacity) => accent.withValues(alpha: opacity);

  // Accent swatches (user-selectable brand colors)
  static const List<Color> accentSwatches = [
    Color(0xFF2F80FF), // blue (default)
    Color(0xFF00B894), // green
    Color(0xFFF2994A), // orange
    Color(0xFF7A5AE0), // purple
    Color(0xFFE84393), // pink
  ];
}

// Shadow definitions
abstract final class CzShadows {
  static const card = [
    BoxShadow(color: Color(0x0A0F172A), blurRadius: 3, offset: Offset(0, 1)),
    BoxShadow(color: Color(0x0A0F172A), blurRadius: 0, offset: Offset(0, 1)),
  ];

  static const hero = [
    BoxShadow(color: Color(0x2E0F172A), blurRadius: 50, offset: Offset(0, 20)),
    BoxShadow(color: Color(0x1A0F172A), blurRadius: 20, offset: Offset(0, 6)),
  ];

  static const button = [
    BoxShadow(color: Color(0x702F80FF), blurRadius: 16, offset: Offset(0, 8)),
  ];

  static const bottomTab = [
    BoxShadow(color: Color(0x0A0F172A), blurRadius: 12, offset: Offset(0, -2)),
  ];

  static const logo = [
    BoxShadow(color: Color(0x882F80FF), blurRadius: 18, offset: Offset(0, 6)),
  ];
}

// Radius constants
abstract final class CzRadius {
  static const xs = Radius.circular(8);
  static const sm = Radius.circular(11);
  static const md = Radius.circular(14);
  static const lg = Radius.circular(20);
  static const xl = Radius.circular(24);
  static const full = Radius.circular(999);

  static const BorderRadius xsBr = BorderRadius.all(xs);
  static const BorderRadius smBr = BorderRadius.all(sm);
  static const BorderRadius mdBr = BorderRadius.all(md);
  static const BorderRadius lgBr = BorderRadius.all(lg);
  static const BorderRadius xlBr = BorderRadius.all(xl);
  static const BorderRadius fullBr = BorderRadius.all(full);
}
