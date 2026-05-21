import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'cz_colors.dart';

abstract final class CzText {
  static TextStyle get _base => GoogleFonts.beVietnamPro(
        color: CzColors.textPrimary,
        height: 1.4,
      );

  // Display — 22-28pt 800, onboarding headings
  static TextStyle display({double size = 24, Color? color}) => _base.copyWith(
        fontSize: size,
        fontWeight: FontWeight.w800,
        letterSpacing: -0.5,
        color: color,
      );

  // Title — 17pt 800, top bar / screen title
  static TextStyle title({double size = 17, Color? color}) => _base.copyWith(
        fontSize: size,
        fontWeight: FontWeight.w800,
        letterSpacing: -0.3,
        color: color,
      );

  // Heading — 14-15pt 700, card titles / buttons
  static TextStyle heading({double size = 14.5, Color? color}) => _base.copyWith(
        fontSize: size,
        fontWeight: FontWeight.w700,
        color: color,
      );

  // Body — 13-14pt 500-600
  static TextStyle body({double size = 13.5, Color? color, FontWeight? weight}) =>
      _base.copyWith(
        fontSize: size,
        fontWeight: weight ?? FontWeight.w500,
        color: color,
      );

  // Caption — 11-12pt 700 uppercase, section labels / badges
  static TextStyle caption({double size = 11, Color? color, bool upper = true}) =>
      _base.copyWith(
        fontSize: size,
        fontWeight: FontWeight.w700,
        letterSpacing: upper ? 0.4 : 0,
        color: color ?? CzColors.muted,
      );

  // Micro — 10pt 700 uppercase, plan badge / status pill
  static TextStyle micro({Color? color}) => _base.copyWith(
        fontSize: 10,
        fontWeight: FontWeight.w700,
        letterSpacing: 0.4,
        color: color ?? CzColors.muted,
      );

  // Numbers — tabular-nums for stats / prices
  static TextStyle stat({double size = 26, Color? color}) => _base.copyWith(
        fontSize: size,
        fontWeight: FontWeight.w800,
        letterSpacing: -0.4,
        fontFeatures: const [FontFeature.tabularFigures()],
        color: color,
      );
}
