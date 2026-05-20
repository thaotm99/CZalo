import 'package:flutter/services.dart';
import '../models/zalo_message.dart';

// Phase 3 will implement the full EventChannel bridge to Kotlin NLS.
// Placeholder exposes the stream contract so other services can depend on it.
class NotificationBridgeService {
  static const _channel = EventChannel('com.czalo/notifications');
  static Stream<ZaloMessage>? _stream;

  static Stream<ZaloMessage> get messageStream {
    _stream ??= _channel
        .receiveBroadcastStream()
        .map((data) => ZaloMessage.fromMap(data as Map))
        .where((msg) => msg.hasContent);
    return _stream!;
  }
}
