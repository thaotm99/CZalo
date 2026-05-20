import 'package:flutter_test/flutter_test.dart';
import 'package:czalo_app/models/zalo_message.dart';
import 'package:czalo_app/utils/dedup_tracker.dart';

ZaloMessage _msg(String sender, String text) => ZaloMessage(
      sender: sender,
      text: text,
      timestamp: DateTime(2025),
      source: 'nls',
    );

void main() {
  group('DedupTracker', () {
    test('first occurrence is not a duplicate', () {
      final msg = _msg('dedup_sender_1', 'Còn chỗ từ HL về HN không?');
      expect(DedupTracker.isDuplicate(msg), isFalse);
    });

    test('same message within window is duplicate', () {
      final msg = _msg('dedup_sender_2', 'Đặt 1 chỗ đi HN sáng mai');
      DedupTracker.isDuplicate(msg); // first call registers it
      expect(DedupTracker.isDuplicate(msg), isTrue);
    });

    test('different text from same sender is not duplicate', () {
      final msg1 = _msg('dedup_sender_3', 'Còn chỗ không?');
      final msg2 = _msg('dedup_sender_3', 'Bạn ơi 7h sáng nhé');
      DedupTracker.isDuplicate(msg1);
      expect(DedupTracker.isDuplicate(msg2), isFalse);
    });

    test('same text from different senders is not duplicate', () {
      const text = 'Còn ghế về Mỹ Đình không?';
      final msg1 = _msg('dedup_sender_4a', text);
      final msg2 = _msg('dedup_sender_4b', text);
      DedupTracker.isDuplicate(msg1);
      expect(DedupTracker.isDuplicate(msg2), isFalse);
    });
  });
}
