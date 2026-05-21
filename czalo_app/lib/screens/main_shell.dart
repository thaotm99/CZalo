import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../router/app_router.dart';
import '../store/app_providers.dart';
import '../store/app_state.dart';
import '../theme/cz_colors.dart';
import '../theme/cz_typography.dart';
import '../components/notice_overlay.dart';
import '../components/send_toast.dart';

class MainShell extends ConsumerWidget {
  final Widget child;
  const MainShell({super.key, required this.child});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state = ref.watch(appProvider);
    final currentTab = _tabFromLocation(GoRouterState.of(context).matchedLocation);

    return Scaffold(
      body: Stack(
        children: [
          child,
          // Notice overlay renders on top of all tab content
          NoticeOverlay(),
          // SendToast renders at bottom center
          if (state.toast != null) SendToast(data: state.toast!),
        ],
      ),
      bottomNavigationBar: _CzBottomNav(currentTab: currentTab),
    );
  }

  AppTab _tabFromLocation(String loc) {
    if (loc.startsWith('/app/messages')) return AppTab.messages;
    if (loc.startsWith('/app/notifications')) return AppTab.notifications;
    if (loc.startsWith('/app/settings')) return AppTab.settings;
    if (loc.startsWith('/app/account')) return AppTab.account;
    return AppTab.home;
  }
}

class _CzBottomNav extends ConsumerWidget {
  final AppTab currentTab;
  const _CzBottomNav({required this.currentTab});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final matchCount = ref.watch(appProvider.select((s) => s.matches.length));

    return Container(
      decoration: const BoxDecoration(
        color: CzColors.card,
        border: Border(top: BorderSide(color: CzColors.line, width: 1)),
        boxShadow: CzShadows.bottomTab,
      ),
      child: SafeArea(
        top: false,
        child: SizedBox(
          height: 56,
          child: Row(
            children: [
              _NavItem(icon: Icons.hearing_rounded, label: 'Canh me',
                  route: Routes.home, active: currentTab == AppTab.home),
              _NavItem(icon: Icons.chat_bubble_outline_rounded, label: 'Tin nhắn',
                  route: Routes.messages, active: currentTab == AppTab.messages,
                  badge: matchCount > 0 ? matchCount : null),
              _NavItem(icon: Icons.notifications_none_rounded, label: 'Thông báo',
                  route: Routes.notifications, active: currentTab == AppTab.notifications),
              _NavItem(icon: Icons.tune_rounded, label: 'Cài đặt',
                  route: Routes.settings, active: currentTab == AppTab.settings),
              _NavItem(icon: Icons.person_outline_rounded, label: 'Tài khoản',
                  route: Routes.account, active: currentTab == AppTab.account),
            ],
          ),
        ),
      ),
    );
  }
}

class _NavItem extends StatelessWidget {
  final IconData icon;
  final String label;
  final String route;
  final bool active;
  final int? badge;

  const _NavItem({
    required this.icon, required this.label,
    required this.route, required this.active, this.badge,
  });

  @override
  Widget build(BuildContext context) {
    final color = active ? CzColors.accent : CzColors.faint;
    return Expanded(
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTap: () => context.go(route),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Stack(
              clipBehavior: Clip.none,
              children: [
                Icon(icon, size: 22, color: color),
                if (badge != null)
                  Positioned(
                    top: -4, right: -6,
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 1),
                      decoration: BoxDecoration(
                        color: CzColors.accent,
                        borderRadius: CzRadius.fullBr,
                      ),
                      child: Text('$badge',
                          style: CzText.micro(color: Colors.white)),
                    ),
                  ),
              ],
            ),
            const SizedBox(height: 3),
            Text(label,
                style: CzText.micro(color: color).copyWith(fontSize: 10)),
          ],
        ),
      ),
    );
  }
}
