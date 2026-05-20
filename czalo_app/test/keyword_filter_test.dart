import 'package:flutter_test/flutter_test.dart';
import 'package:czalo_app/models/zalo_message.dart';
import 'package:czalo_app/services/keyword_filter_service.dart';

ZaloMessage _msg(String text) => ZaloMessage(
      sender: 'test',
      text: text,
      timestamp: DateTime(2025),
      source: 'nls',
    );

void main() {
  group('KeywordFilterService — pass (booking messages)', () {
    test('route with location keywords', () {
      expect(
        KeywordFilterService.check(_msg('Bạn ơi còn chỗ từ Hòa Lạc về Mỹ Đình 7h sáng mai không?')).passed,
        isTrue,
      );
    });

    test('đặt chỗ with time', () {
      expect(
        KeywordFilterService.check(_msg('Đặt 1 chỗ đi Hà Nội 5h chiều nhé')).passed,
        isTrue,
      );
    });

    test('ghép xe abbreviations', () {
      expect(
        KeywordFilterService.check(_msg('Mình muốn ghep xe tu HL ve HN tối nay')).passed,
        isTrue,
      );
    });

    test('tuyến with địa danh', () {
      expect(
        KeywordFilterService.check(_msg('Còn ghế không tuyến Hà Đông - Hòa Lạc?')).passed,
        isTrue,
      );
    });

    test('book keyword', () {
      expect(
        KeywordFilterService.check(_msg('Book cho mình 1 chỗ 6h sáng nha')).passed,
        isTrue,
      );
    });

    test('không dấu hoàn toàn', () {
      expect(
        KeywordFilterService.check(_msg('con cho di ha noi sang mai khong')).passed,
        isTrue,
      );
    });
  });

  group('KeywordFilterService — reject', () {
    test('quá ngắn', () {
      final r = KeywordFilterService.check(_msg('ok'));
      expect(r.passed, isFalse);
      expect(r.reason, 'too_short');
    });

    test('chỉ noise: cảm ơn', () {
      final r = KeywordFilterService.check(_msg('cảm ơn'));
      expect(r.passed, isFalse);
      expect(r.reason, 'noise');
    });

    test('chỉ noise: đã nhận rồi', () {
      final r = KeywordFilterService.check(_msg('đã nhận rồi'));
      expect(r.passed, isFalse);
    });

    test('không có keyword đặt xe', () {
      final r = KeywordFilterService.check(_msg('Trời đẹp quá nhỉ bạn ơi ra ngoài chơi thôi'));
      expect(r.passed, isFalse);
      expect(r.reason, 'no_keyword');
    });

    test('lời chào đơn giản', () {
      final r = KeywordFilterService.check(_msg('hello'));
      expect(r.passed, isFalse);
    });
  });
}
