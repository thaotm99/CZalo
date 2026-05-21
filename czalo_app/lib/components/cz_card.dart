import 'package:flutter/material.dart';
import '../theme/cz_colors.dart';

class CzCard extends StatelessWidget {
  final Widget child;
  final EdgeInsetsGeometry? padding;
  final double? borderRadius;
  final Color? color;
  final List<BoxShadow>? shadow;
  final VoidCallback? onTap;

  const CzCard({
    super.key,
    required this.child,
    this.padding,
    this.borderRadius,
    this.color,
    this.shadow,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final r = borderRadius ?? 14.0;
    final Widget content = Container(
      decoration: BoxDecoration(
        color: color ?? CzColors.card,
        borderRadius: BorderRadius.circular(r),
        border: Border.all(color: CzColors.line.withOpacity(0.5)),
        boxShadow: shadow ?? CzShadows.card,
      ),
      padding: padding ?? const EdgeInsets.all(16),
      child: child,
    );

    if (onTap != null) {
      return GestureDetector(onTap: onTap, child: content);
    }
    return content;
  }
}
