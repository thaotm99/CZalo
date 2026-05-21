import 'package:czalo_app/utils/pii_redactor.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  group('PiiRedactor', () {
    test('redacts Vietnamese mobile number 09x', () {
      expect(PiiRedactor.redact('0912345678 đặt 1 chỗ từ HL'), '[SDT] đặt 1 chỗ từ HL');
    });

    test('redacts Vietnamese mobile number 08x', () {
      expect(PiiRedactor.redact('gọi cho 0836543210 nhé'), 'gọi cho [SDT] nhé');
    });

    test('redacts +84 prefix number', () {
      expect(PiiRedactor.redact('+84912345678 là số của tôi'), '[SDT] là số của tôi');
    });

    test('redacts standalone 9-digit number', () {
      expect(PiiRedactor.redact('mã số 123456789 của khách'), 'mã số [SDT] của khách');
    });

    test('preserves location names', () {
      final result = PiiRedactor.redact('Còn chỗ Hòa Lạc về Hà Nội không?');
      expect(result, 'Còn chỗ Hòa Lạc về Hà Nội không?');
    });

    test('preserves short numbers (not phone)', () {
      final result = PiiRedactor.redact('còn 2 chỗ lúc 7h');
      expect(result, 'còn 2 chỗ lúc 7h');
    });

    test('redacts multiple phone numbers in one message', () {
      final result = PiiRedactor.redact('lh 0912345678 hoặc 0836543210');
      expect(result, 'lh [SDT] hoặc [SDT]');
    });

    test('empty string returns empty', () {
      expect(PiiRedactor.redact(''), '');
    });
  });
}
