import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import '../models/booking_extraction.dart';

class OverlayService {
  static final _plugin = FlutterLocalNotificationsPlugin();
  static bool _initialized = false;

  static Future<void> init() async {
    if (_initialized) return;
    await _plugin.initialize(
      const InitializationSettings(
        android: AndroidInitializationSettings('@mipmap/ic_launcher'),
      ),
    );
    _initialized = true;
  }

  static Future<void> show(BookingExtraction extraction) async {
    await init();
    final pickup = extraction.pickupRaw.isNotEmpty ? extraction.pickupRaw : '?';
    final dropoff = extraction.dropoffRaw.isNotEmpty ? extraction.dropoffRaw : '?';
    final time = extraction.timeRaw.isNotEmpty ? ' | ${extraction.timeRaw}' : '';

    await _plugin.show(
      extraction.hashCode & 0x7FFFFFFF,
      'Có khách đặt xe',
      '$pickup → $dropoff$time',
      const NotificationDetails(
        android: AndroidNotificationDetails(
          'booking_alert',
          'Đặt xe',
          channelDescription: 'Alert khi có khách khớp tuyến',
          importance: Importance.max,
          priority: Priority.max,
          fullScreenIntent: true,
          ticker: 'Có khách đặt xe',
          playSound: false,
        ),
      ),
    );
  }
}
