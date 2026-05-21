import 'package:flutter/material.dart';
import '../theme/cz_colors.dart';
import '../theme/cz_typography.dart';

class CzSection extends StatelessWidget {
  final String title;
  final Widget child;
  final String? actionLabel;
  final VoidCallback? onAction;

  const CzSection({
    super.key,
    required this.title,
    required this.child,
    this.actionLabel,
    this.onAction,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(title.toUpperCase(),
                style: CzText.caption(size: 11, color: CzColors.muted)),
            if (actionLabel != null)
              GestureDetector(
                onTap: onAction,
                child: Text(actionLabel!,
                    style: CzText.body(size: 12, color: CzColors.accent,
                        weight: FontWeight.w600)),
              ),
          ],
        ),
        const SizedBox(height: 8),
        child,
      ],
    );
  }
}
