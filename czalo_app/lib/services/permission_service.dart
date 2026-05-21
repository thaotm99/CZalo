import 'package:flutter/services.dart';
import 'package:notification_listener_service/notification_listener_service.dart';

class PermissionService {
  static const _channel = MethodChannel('com.czalo.czalo_app/accessibility_status');

  static Future<bool> isNotificationListenerGranted() async {
    return await NotificationListenerService.isPermissionGranted();
  }

  static Future<void> openNotificationListenerSettings() async {
    await NotificationListenerService.requestPermission();
  }

  static Future<void> openAccessibilitySettings() async {
    try {
      await _channel.invokeMethod('openAccessibilitySettings');
    } catch (_) {
      // Fallback: no-op if native not wired yet
    }
  }

  static Future<bool> isAccessibilityServiceEnabled() async {
    try {
      final result = await _channel.invokeMethod<bool>('isEnabled');
      return result ?? false;
    } catch (_) {
      return false;
    }
  }
}
