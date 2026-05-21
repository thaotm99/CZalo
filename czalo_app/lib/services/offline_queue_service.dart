import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/zalo_message.dart';

class OfflineQueueService {
  static const _key = 'offline_msg_queue';
  static const _maxSize = 50;

  static Future<void> enqueue(ZaloMessage msg) async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getStringList(_key) ?? [];
    if (raw.length >= _maxSize) raw.removeAt(0);
    raw.add(jsonEncode({
      'id': msg.id,
      'sender': msg.sender,
      'text': msg.text,
      'ts': msg.ts,
      'source': msg.source,
    }));
    await prefs.setStringList(_key, raw);
    debugPrint('[Queue] enqueued: ${msg.text.substring(0, msg.text.length.clamp(0, 40))}');
  }

  static Future<List<ZaloMessage>> dequeueAll() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getStringList(_key) ?? [];
    if (raw.isEmpty) return [];
    await prefs.remove(_key);
    return raw.map((s) {
      final m = jsonDecode(s) as Map<String, dynamic>;
      return ZaloMessage(
        id: m['id'] as int,
        sender: m['sender'] as String,
        text: m['text'] as String,
        ts: m['ts'] as int,
        source: m['source'] as String? ?? 'nls',
      );
    }).toList();
  }

  static Future<int> get pendingCount async {
    final prefs = await SharedPreferences.getInstance();
    return (prefs.getStringList(_key) ?? []).length;
  }
}
