import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../store/app_providers.dart';
import '../store/app_state.dart';
import '../screens/splash_screen.dart';
import '../screens/auth/login_screen.dart';
import '../screens/auth/register_screen.dart';
import '../screens/auth/forgot_password_screen.dart';
import '../screens/onboarding/qr_link_screen.dart';
import '../screens/onboarding/onboarding_screen.dart';
import '../screens/main_shell.dart';
import '../screens/home/home_screen.dart';
import '../screens/messages/messages_screen.dart';
import '../screens/notifications/notifications_screen.dart';
import '../screens/settings/settings_screen.dart';
import '../screens/account/account_screen.dart';
import '../screens/account/upgrade_screen.dart';
import '../screens/account/reply_screen.dart';
import '../screens/account/edit_profile_screen.dart';
import '../screens/account/change_password_screen.dart';
import '../screens/account/user_guide_screen.dart';

// Named route constants
abstract final class Routes {
  static const splash = '/';
  static const login = '/login';
  static const register = '/register';
  static const forgotPassword = '/forgot-password';
  static const qrLink = '/qr-link';
  static const onboarding = '/onboarding';
  static const home = '/app/home';
  static const messages = '/app/messages';
  static const notifications = '/app/notifications';
  static const settings = '/app/settings';
  static const account = '/app/account';
  static const upgrade = '/upgrade';
  static const reply = '/reply';
  static const editProfile = '/edit-profile';
  static const changePassword = '/change-password';
  static const userGuide = '/user-guide';
}

final routerProvider = Provider<GoRouter>((ref) {
  final notifier = ValueNotifier<AppState>(ref.read(appProvider));
  ref.listen(appProvider, (_, next) => notifier.value = next);

  return GoRouter(
    initialLocation: Routes.splash,
    refreshListenable: notifier,
    redirect: (context, state) {
      final app = notifier.value;
      if (!app.booted) return Routes.splash;

      final loc = state.matchedLocation;
      final onSplash = loc == Routes.splash;
      final onAuth = loc == Routes.login ||
          loc == Routes.register ||
          loc == Routes.forgotPassword;
      final onOnboarding =
          loc == Routes.qrLink || loc == Routes.onboarding;

      if (!app.authed) {
        if (onAuth || onSplash) return null;
        return Routes.login;
      }
      if (!app.linked) {
        if (loc == Routes.qrLink || onSplash) return null;
        return Routes.qrLink;
      }
      if (!app.onboarded) {
        if (loc == Routes.onboarding || onSplash) return null;
        return Routes.onboarding;
      }
      // Fully onboarded — redirect away from pre-app screens
      if (onSplash || onAuth || onOnboarding) return Routes.home;
      return null;
    },
    routes: [
      GoRoute(path: Routes.splash, builder: (_, _) => const SplashScreen()),
      GoRoute(path: Routes.login, builder: (_, _) => const LoginScreen()),
      GoRoute(path: Routes.register, builder: (_, _) => const RegisterScreen()),
      GoRoute(path: Routes.forgotPassword, builder: (_, _) => const ForgotPasswordScreen()),
      GoRoute(path: Routes.qrLink, builder: (_, _) => const QrLinkScreen()),
      GoRoute(path: Routes.onboarding, builder: (_, _) => const OnboardingScreen()),

      // Main shell with bottom nav
      ShellRoute(
        builder: (context, state, child) => MainShell(child: child),
        routes: [
          GoRoute(path: Routes.home, builder: (_, _) => const HomeScreen()),
          GoRoute(path: Routes.messages, builder: (_, _) => const MessagesScreen()),
          GoRoute(path: Routes.notifications, builder: (_, _) => const NotificationsScreen()),
          GoRoute(path: Routes.settings, builder: (_, _) => const SettingsScreen()),
          GoRoute(path: Routes.account, builder: (_, _) => const AccountScreen()),
        ],
      ),

      // Modals (full-screen pages on top of shell)
      GoRoute(
        path: Routes.upgrade,
        pageBuilder: (_, _) => const MaterialPage(
          fullscreenDialog: true,
          child: UpgradeScreen(),
        ),
      ),
      GoRoute(
        path: Routes.reply,
        pageBuilder: (_, _) => const MaterialPage(
          fullscreenDialog: true,
          child: ReplyScreen(),
        ),
      ),
      GoRoute(
        path: Routes.editProfile,
        pageBuilder: (_, _) => const MaterialPage(
          fullscreenDialog: true,
          child: EditProfileScreen(),
        ),
      ),
      GoRoute(
        path: Routes.changePassword,
        pageBuilder: (_, _) => const MaterialPage(
          fullscreenDialog: true,
          child: ChangePasswordScreen(),
        ),
      ),
      GoRoute(
        path: Routes.userGuide,
        pageBuilder: (_, _) => const MaterialPage(
          fullscreenDialog: true,
          child: UserGuideScreen(),
        ),
      ),
    ],
  );
});
