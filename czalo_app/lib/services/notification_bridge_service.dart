import 'package:notification_listener_service/notification_listener_service.dart';
import '../models/zalo_message.dart';

class NotificationBridgeService {
  static Stream<ZaloMessage>? _stream;

  static Stream<ZaloMessage> get messageStream {
    _stream ??= NotificationListenerService.notificationsStream
        .where((event) => event.packageName == 'com.zing.zalo')
        .map((event) => ZaloMessage(
              id: DateTime.now().millisecondsSinceEpoch,
              sender: event.title ?? '',
              text: event.content ?? '',
              ts: DateTime.now().millisecondsSinceEpoch,
              source: 'nls',
            ))
        .where((msg) => msg.hasContent);
    return _stream!;
  }
}
