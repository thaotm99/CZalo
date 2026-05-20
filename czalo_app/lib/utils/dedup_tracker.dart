import '../models/zalo_message.dart';

class DedupTracker {
  static final Map<String, DateTime> _seen = {};
  static const _window = Duration(seconds: 30);

  static bool isDuplicate(ZaloMessage msg) {
    final key = '${msg.sender}:${msg.text.hashCode}';
    final last = _seen[key];
    final now = DateTime.now();
    if (last != null && now.difference(last) < _window) return true;
    _seen[key] = now;
    _seen.removeWhere((_, t) => now.difference(t) > _window * 2);
    return false;
  }
}
