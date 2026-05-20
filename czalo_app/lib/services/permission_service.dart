import 'package:notification_listener_service/notification_listener_service.dart';

class PermissionService {
  static Future<bool> isNotificationListenerGranted() async {
    return await NotificationListenerService.isPermissionGranted();
  }

  static Future<void> openNotificationListenerSettings() async {
    await NotificationListenerService.requestPermission();
  }
}
