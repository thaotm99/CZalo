import 'dart:async';
import 'package:notification_listener_service/notification_listener_service.dart';
import '../models/zalo_message.dart';
import 'accessibility_bridge_service.dart';

class NotificationBridgeService {
  static Stream<ZaloMessage>? _stream;

  static Stream<ZaloMessage> get messageStream {
    _stream ??= _buildMergedStream();
    return _stream!;
  }

  static Stream<ZaloMessage> _buildMergedStream() {
    final nlsStream = NotificationListenerService.notificationsStream
        .where((e) => e.packageName == 'com.zing.zalo')
        .map((e) => ZaloMessage(
              id: DateTime.now().millisecondsSinceEpoch,
              sender: e.title ?? '',
              text: e.content ?? '',
              ts: DateTime.now().millisecondsSinceEpoch,
              source: 'nls',
            ))
        // Only pass NLS messages with real content. Empty means Zalo
        // preview is disabled — accessibility fallback handles those.
        .where((msg) => msg.hasContent);

    return _merge([nlsStream, AccessibilityBridgeService.messageStream]);
  }

  static Stream<ZaloMessage> _merge(List<Stream<ZaloMessage>> sources) {
    late StreamController<ZaloMessage> ctrl;
    final subs = <StreamSubscription<ZaloMessage>>[];

    ctrl = StreamController<ZaloMessage>.broadcast(
      onListen: () {
        for (final s in sources) {
          subs.add(s.listen(
            ctrl.add,
            onError: ctrl.addError,
            cancelOnError: false,
          ));
        }
      },
      onCancel: () {
        for (final sub in subs) {
          sub.cancel();
        }
        subs.clear();
      },
    );

    return ctrl.stream;
  }
}
