import 'package:flutter/material.dart';
import '../theme/cz_colors.dart';
import '../theme/cz_typography.dart';

enum TagChipVariant { pickup, dropoff, hide }

class TagChip extends StatelessWidget {
  final String label;
  final TagChipVariant variant;
  final VoidCallback? onRemove;

  const TagChip({
    super.key,
    required this.label,
    this.variant = TagChipVariant.pickup,
    this.onRemove,
  });

  @override
  Widget build(BuildContext context) {
    final (bg, fg, icon) = switch (variant) {
      TagChipVariant.pickup  => (CzColors.accent.withOpacity(0.12), CzColors.accent, Icons.location_on_rounded),
      TagChipVariant.dropoff => (CzColors.success.withOpacity(0.12), CzColors.successText, Icons.flag_rounded),
      TagChipVariant.hide    => (CzColors.danger.withOpacity(0.10), CzColors.dangerText, Icons.block_rounded),
    };

    return Container(
      padding: EdgeInsets.only(left: 10, top: 6, bottom: 6, right: onRemove != null ? 4 : 10),
      decoration: BoxDecoration(color: bg, borderRadius: CzRadius.fullBr),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 12, color: fg),
          const SizedBox(width: 5),
          Text(label, style: CzText.body(size: 13, color: fg, weight: FontWeight.w600)),
          if (onRemove != null) ...[
            const SizedBox(width: 4),
            GestureDetector(
              onTap: onRemove,
              child: Container(
                width: 18, height: 18,
                decoration: BoxDecoration(color: fg.withOpacity(0.15), shape: BoxShape.circle),
                child: Icon(Icons.close_rounded, size: 11, color: fg),
              ),
            ),
          ],
        ],
      ),
    );
  }
}
