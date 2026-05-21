import 'package:flutter/material.dart';
import '../../theme/cz_colors.dart';
import '../../theme/cz_typography.dart';

class UpgradeScreen extends StatefulWidget {
  const UpgradeScreen({super.key});

  @override
  State<UpgradeScreen> createState() => _UpgradeScreenState();
}

class _UpgradeScreenState extends State<UpgradeScreen> {
  int _selected = 1; // 3-month default

  static const _plans = [
    _PlanOption('1 tháng', '99.000đ', '/tháng', null, null),
    _PlanOption('3 tháng', '249.000đ', '/tháng', 'Tiết kiệm 16%', 'Phổ biến'),
    _PlanOption('1 năm', '799.000đ', '/năm', 'Tiết kiệm 33%', 'Tốt nhất'),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: CloseButton(color: Colors.white),
      ),
      extendBodyBehindAppBar: true,
      body: Column(
        children: [
          // Hero gradient card
          Container(
            width: double.infinity,
            padding: const EdgeInsets.fromLTRB(24, 80, 24, 28),
            decoration: const BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
                colors: [CzColors.accent, CzColors.accentDark],
              ),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(
                      horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: Colors.white.withValues(alpha: 0.2),
                    borderRadius: CzRadius.fullBr,
                  ),
                  child: Text('PRO',
                      style: CzText.micro(color: Colors.white)),
                ),
                const SizedBox(height: 12),
                Text('Không bao giờ\nbỏ lỡ một cuốc',
                    style: CzText.display(size: 26, color: Colors.white)),
                const SizedBox(height: 8),
                Text(
                  'Nhận thông báo tức thì, trả lời tự động, không giới hạn.',
                  style: CzText.body(
                      size: 14,
                      color: Colors.white.withValues(alpha: 0.85)),
                ),
              ],
            ),
          ),

          Expanded(
            child: SingleChildScrollView(
              child: Column(
                children: [
                  // Benefits
                  Padding(
                    padding: const EdgeInsets.symmetric(
                        horizontal: 16, vertical: 8),
                    child: Column(
                      children: const [
                        _BenefitRow(
                          icon: Icons.bolt_rounded,
                          title: 'Không giới hạn từ khoá',
                          sub: 'Thêm tất cả tuyến bạn muốn',
                        ),
                        _BenefitRow(
                          icon: Icons.reply_rounded,
                          title: 'Tự động trả lời',
                          sub: 'Gửi mẫu ngay khi có cuốc',
                        ),
                        _BenefitRow(
                          icon: Icons.volume_up_rounded,
                          title: 'Giọng đọc nâng cao',
                          sub: 'Chất lượng cao hơn',
                        ),
                        _BenefitRow(
                          icon: Icons.history_rounded,
                          title: 'Lịch sử 30 ngày',
                          sub: 'Xem lại cuốc đã canh',
                        ),
                        _BenefitRow(
                          icon: Icons.block_rounded,
                          title: 'Bỏ quảng cáo',
                          sub: 'Trải nghiệm sạch sẽ',
                        ),
                      ],
                    ),
                  ),

                  // Plan cards
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    child: Column(
                      children: List.generate(_plans.length, (i) {
                        return Padding(
                          padding: const EdgeInsets.only(bottom: 10),
                          child: _PlanCard(
                            plan: _plans[i],
                            selected: _selected == i,
                            onTap: () => setState(() => _selected = i),
                          ),
                        );
                      }),
                    ),
                  ),

                  const SizedBox(height: 100), // space for sticky bottom
                ],
              ),
            ),
          ),
        ],
      ),
      bottomNavigationBar: _StickyBottom(onPay: () {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
              content: Text('Tính năng sắp ra mắt 🚀'),
              behavior: SnackBarBehavior.floating),
        );
      }),
    );
  }
}

// ── Benefit Row ────────────────────────────────────────────────────────────

class _BenefitRow extends StatelessWidget {
  final IconData icon;
  final String title;
  final String sub;

  const _BenefitRow(
      {required this.icon, required this.title, required this.sub});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        children: [
          Container(
            width: 32,
            height: 32,
            decoration: BoxDecoration(
              color: CzColors.accent.withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(10),
            ),
            child: Icon(icon, size: 16, color: CzColors.accent),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title,
                    style:
                        CzText.body(size: 14, weight: FontWeight.w700)),
                Text(sub,
                    style:
                        CzText.body(size: 12, color: CzColors.muted)),
              ],
            ),
          ),
          const Icon(Icons.check_circle_rounded,
              size: 20, color: CzColors.success),
        ],
      ),
    );
  }
}

// ── Plan Option data ───────────────────────────────────────────────────────

class _PlanOption {
  final String period;
  final String price;
  final String unit;
  final String? saving;
  final String? badge;

  const _PlanOption(
      this.period, this.price, this.unit, this.saving, this.badge);
}

// ── Plan Card ──────────────────────────────────────────────────────────────

class _PlanCard extends StatelessWidget {
  final _PlanOption plan;
  final bool selected;
  final VoidCallback onTap;

  const _PlanCard(
      {required this.plan, required this.selected, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(
            color: selected ? CzColors.accent : CzColors.line,
            width: selected ? 2 : 1,
          ),
        ),
        child: Row(
          children: [
            Container(
              width: 20,
              height: 20,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                border: Border.all(
                  color: selected ? CzColors.accent : CzColors.faint,
                  width: 2,
                ),
                color: selected ? CzColors.accent : Colors.transparent,
              ),
              child: selected
                  ? const Icon(Icons.check,
                      size: 12, color: Colors.white)
                  : null,
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Text(plan.period,
                          style: CzText.body(
                              size: 14, weight: FontWeight.w700)),
                      if (plan.badge != null) ...[
                        const SizedBox(width: 8),
                        Container(
                          padding: const EdgeInsets.symmetric(
                              horizontal: 8, vertical: 2),
                          decoration: BoxDecoration(
                            color: CzColors.accent,
                            borderRadius: CzRadius.fullBr,
                          ),
                          child: Text(plan.badge!,
                              style: CzText.micro(color: Colors.white)),
                        ),
                      ],
                    ],
                  ),
                  if (plan.saving != null)
                    Text(plan.saving!,
                        style: CzText.body(
                            size: 12, color: CzColors.success)),
                ],
              ),
            ),
            Column(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Text(plan.price,
                    style: CzText.body(
                        size: 15, weight: FontWeight.w800)),
                Text(plan.unit,
                    style:
                        CzText.body(size: 11, color: CzColors.muted)),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

// ── Sticky Bottom ──────────────────────────────────────────────────────────

class _StickyBottom extends StatelessWidget {
  final VoidCallback onPay;

  const _StickyBottom({required this.onPay});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 24),
      decoration: BoxDecoration(
        color: Colors.white,
        border: Border(top: BorderSide(color: CzColors.line)),
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: CzColors.accent,
              foregroundColor: Colors.white,
              minimumSize: const Size.fromHeight(48),
              shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(11)),
              elevation: 0,
            ),
            onPressed: onPay,
            child: Text('Thanh toán',
                style: CzText.heading(size: 15, color: Colors.white)),
          ),
          const SizedBox(height: 8),
          Text('Tự động gia hạn · Huỷ bất kỳ lúc nào',
              style: CzText.body(size: 12, color: CzColors.muted),
              textAlign: TextAlign.center),
        ],
      ),
    );
  }
}
