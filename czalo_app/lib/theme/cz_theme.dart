import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:google_fonts/google_fonts.dart';
import 'cz_colors.dart';

ThemeData buildCzTheme() {
  final base = ThemeData(
    useMaterial3: true,
    colorScheme: ColorScheme.fromSeed(
      seedColor: CzColors.accent,
      brightness: Brightness.light,
      surface: CzColors.card,
    ),
    scaffoldBackgroundColor: CzColors.bg,
    textTheme: GoogleFonts.beVietnamProTextTheme(),
    appBarTheme: const AppBarTheme(
      backgroundColor: CzColors.card,
      foregroundColor: CzColors.textPrimary,
      elevation: 0,
      scrolledUnderElevation: 0,
      systemOverlayStyle: SystemUiOverlayStyle(
        statusBarColor: Colors.transparent,
        statusBarIconBrightness: Brightness.dark,
      ),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: CzColors.card,
      border: OutlineInputBorder(
        borderRadius: CzRadius.smBr,
        borderSide: const BorderSide(color: CzColors.line),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: CzRadius.smBr,
        borderSide: BorderSide(color: CzColors.line.withValues(alpha: 0.5)),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: CzRadius.smBr,
        borderSide: const BorderSide(color: CzColors.accent, width: 1.5),
      ),
      errorBorder: OutlineInputBorder(
        borderRadius: CzRadius.smBr,
        borderSide: const BorderSide(color: CzColors.danger),
      ),
      focusedErrorBorder: OutlineInputBorder(
        borderRadius: CzRadius.smBr,
        borderSide: const BorderSide(color: CzColors.danger, width: 1.5),
      ),
      contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
    ),
    elevatedButtonTheme: ElevatedButtonThemeData(
      style: ElevatedButton.styleFrom(
        backgroundColor: CzColors.accent,
        foregroundColor: Colors.white,
        minimumSize: const Size.fromHeight(48),
        shape: const RoundedRectangleBorder(borderRadius: CzRadius.smBr),
        elevation: 0,
        textStyle: GoogleFonts.beVietnamPro(
          fontWeight: FontWeight.w700,
          fontSize: 15,
        ),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        foregroundColor: CzColors.accent,
        minimumSize: const Size.fromHeight(48),
        shape: const RoundedRectangleBorder(borderRadius: CzRadius.smBr),
        side: const BorderSide(color: CzColors.accent),
        textStyle: GoogleFonts.beVietnamPro(
          fontWeight: FontWeight.w700,
          fontSize: 15,
        ),
      ),
    ),
    cardTheme: CardThemeData(
      color: CzColors.card,
      elevation: 0,
      shape: RoundedRectangleBorder(
        borderRadius: CzRadius.mdBr,
        side: BorderSide(color: CzColors.line.withValues(alpha: 0.5)),
      ),
      margin: EdgeInsets.zero,
    ),
    dividerTheme: const DividerThemeData(
      color: CzColors.line,
      thickness: 1,
      space: 0,
    ),
    sliderTheme: SliderThemeData(
      activeTrackColor: CzColors.accent,
      inactiveTrackColor: CzColors.faint.withValues(alpha: 0.3),
      thumbColor: CzColors.accent,
      overlayColor: CzColors.accent.withValues(alpha: 0.12),
      trackHeight: 4,
    ),
    switchTheme: SwitchThemeData(
      thumbColor: WidgetStateProperty.resolveWith((s) =>
          s.contains(WidgetState.selected) ? Colors.white : CzColors.faint),
      trackColor: WidgetStateProperty.resolveWith((s) =>
          s.contains(WidgetState.selected) ? CzColors.accent : CzColors.line),
    ),
    bottomNavigationBarTheme: const BottomNavigationBarThemeData(
      backgroundColor: CzColors.card,
      selectedItemColor: CzColors.accent,
      unselectedItemColor: CzColors.faint,
      showUnselectedLabels: true,
      type: BottomNavigationBarType.fixed,
      elevation: 0,
    ),
  );
  return base;
}
