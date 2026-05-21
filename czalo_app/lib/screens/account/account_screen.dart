import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../theme/cz_colors.dart';
import '../../theme/cz_typography.dart';
import '../../components/cz_card.dart';
import '../../components/cz_logo.dart';
import '../../store/app_providers.dart';
import '../../router/app_router.dart';

class AccountScreen extends ConsumerWidget {
  const AccountScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state = ref.watch(appProvider);
    final notifier = ref.read(appProvider.notifier);
    final displayName =
        state.phone.isEmpty ? 'Tài xế CZ' : state.phone;

    return Scaffold(
      backgroundColor: CzColors.bg,
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(14),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // Profile card
              CzCard(
                borderRadius: 20,
                shadow: CzShadows.hero,
                child: Row(
                  children: [
                    const CzLogo(size: 56),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(displayName,
                              style: CzText.title(size: 17)),
                          const SizedBox(height: 4),
                          Container(
                            padding: const EdgeInsets.symmetric(
                                horizontal: 8, vertical: 3),
                            decoration: BoxDecoration(
                              color: CzColors.warningBg,
                              borderRadius: CzRadius.fullBr,
                            ),
                            child: Text('Gói miễn phí',
                                style: CzText.micro(
                                    color: CzColors.warningText)),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 8),
                    IconButton(
                      icon: const Icon(Icons.edit_outlined,
                          color: CzColors.accent, size: 20),
                      onPressed: () => context.push(Routes.editProfile),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // Plan card
              CzCard(
                child: Column(
                  children: [
                    _PlanRow(label: 'Hiện tại', value: 'Miễn phí'),
                    const Divider(height: 16),
                    _PlanRow(label: 'Hết hạn', value: '21/06/2026'),
                    const SizedBox(height: 12),
                    _GradientButton(
                      label: 'Nâng cấp lên Pro',
                      onTap: () => context.push(Routes.upgrade),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // Settings list card
              CzCard(
                padding: EdgeInsets.zero,
                child: Column(
                  children: [
                    _AccountRow(
                      icon: Icons.edit_outlined,
                      title: 'Chỉnh sửa hồ sơ',
                      route: Routes.editProfile,
                    ),
                    const _RowDivider(),
                    _AccountRow(
                      icon: Icons.lock_outline,
                      title: 'Đổi mật khẩu',
                      route: Routes.changePassword,
                    ),
                    const _RowDivider(),
                    _AccountRow(
                      icon: Icons.qr_code_scanner_rounded,
                      title: 'Liên kết Zalo',
                      detail: state.linked ? 'Đã liên kết' : 'Chưa liên kết',
                      detailColor:
                          state.linked ? CzColors.success : CzColors.muted,
                    ),
                    const _RowDivider(),
                    const _AccountRow(
                      icon: Icons.directions_car_outlined,
                      title: 'Thông tin xe',
                      detail: 'Innova · 7 chỗ',
                    ),
                    const _RowDivider(),
                    _AccountRow(
                      icon: Icons.help_outline_rounded,
                      title: 'Hướng dẫn sử dụng',
                      route: Routes.userGuide,
                    ),
                    const _RowDivider(),
                    const _AccountRow(
                      icon: Icons.support_agent_rounded,
                      title: 'Hỗ trợ',
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),

              // Logout
              OutlinedButton(
                style: OutlinedButton.styleFrom(
                  foregroundColor: CzColors.danger,
                  side: const BorderSide(color: CzColors.danger),
                  minimumSize: const Size.fromHeight(48),
                  shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(11)),
                ),
                onPressed: () => notifier.logout(),
                child: Text('Đăng xuất',
                    style: CzText.heading(size: 15, color: CzColors.danger)),
              ),
              const SizedBox(height: 24),
            ],
          ),
        ),
      ),
    );
  }
}

// ── Plan Row ───────────────────────────────────────────────────────────────

class _PlanRow extends StatelessWidget {
  final String label;
  final String value;

  const _PlanRow({required this.label, required this.value});

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Text(label, style: CzText.body(size: 13, color: CzColors.muted)),
        const Spacer(),
        Text(value, style: CzText.body(size: 13, weight: FontWeight.w700)),
      ],
    );
  }
}

// ── Gradient Button ────────────────────────────────────────────────────────

class _GradientButton extends StatelessWidget {
  final String label;
  final VoidCallback onTap;

  const _GradientButton({required this.label, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        height: 48,
        decoration: BoxDecoration(
          gradient: const LinearGradient(
            colors: [CzColors.accent, CzColors.accentDark],
          ),
          borderRadius: BorderRadius.circular(11),
        ),
        child: Center(
          child: Text(label,
              style: CzText.heading(size: 15, color: Colors.white)),
        ),
      ),
    );
  }
}

// ── Account Row ────────────────────────────────────────────────────────────

class _AccountRow extends StatelessWidget {
  final IconData icon;
  final String title;
  final String? detail;
  final Color? detailColor;
  final String? route;

  const _AccountRow({
    required this.icon,
    required this.title,
    this.detail,
    this.detailColor,
    this.route,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: route != null ? () => context.push(route!) : null,
      borderRadius: BorderRadius.circular(14),
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 16),
        child: Row(
          children: [
            Icon(icon, size: 20, color: CzColors.muted),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title,
                      style: CzText.body(
                          size: 14, weight: FontWeight.w600)),
                  if (detail != null)
                    Text(detail!,
                        style: CzText.body(
                            size: 12,
                            color: detailColor ?? CzColors.muted)),
                ],
              ),
            ),
            if (route != null)
              const Icon(Icons.chevron_right,
                  size: 16, color: CzColors.faint),
          ],
        ),
      ),
    );
  }
}

// ── Row Divider ────────────────────────────────────────────────────────────

class _RowDivider extends StatelessWidget {
  const _RowDivider();

  @override
  Widget build(BuildContext context) {
    return const Divider(
      height: 1,
      indent: 48,
      endIndent: 0,
    );
  }
}
