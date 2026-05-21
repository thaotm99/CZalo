import 'package:flutter/services.dart';
import 'package:flutter/foundation.dart';
import '../models/zalo_message.dart';

// EventChannel must match the channel name registered in ZaloAccessibilityService.kt
// MainActivity wires the EventChannel sink when the service connects.
class AccessibilityBridgeService {
  static const _channel = EventChannel('com.czalo.czalo_app/accessibility');
  static Stream<ZaloMessage>? _stream;

  static Stream<ZaloMessage> get messageStream {
    _stream ??= _channel
        .receiveBroadcastStream()
        .where((event) => event is Map)
        .map((event) {
          final m = Map<dynamic, dynamic>.from(event as Map);
          return ZaloMessage(
            id: (m['timestamp'] as num?)?.toInt() ??
                DateTime.now().millisecondsSinceEpoch,
            sender: m['sender']?.toString() ?? 'zalo',
            text: m['text']?.toString() ?? '',
            ts: (m['timestamp'] as num?)?.toInt() ??
                DateTime.now().millisecondsSinceEpoch,
            source: 'accessibility',
          );
        })
        .where((msg) => msg.hasContent)
        .cast<ZaloMessage>();
    return _stream!;
  }

  static Future<bool> isEnabled() async {
    try {
      const method = MethodChannel('com.czalo.czalo_app/accessibility_status');
      final result = await method.invokeMethod<bool>('isEnabled');
      return result ?? false;
    } catch (e) {
      debugPrint('[A11y] isEnabled error: $e');
      return false;
    }
  }
}
