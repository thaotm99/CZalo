import 'package:flutter_test/flutter_test.dart';
import 'package:czalo_app/utils/abbreviation_normalizer.dart';

void main() {
  group('AbbreviationNormalizer', () {
    test('known abbreviations normalize correctly', () {
      expect(AbbreviationNormalizer.normalize('hn'), 'Hà Nội');
      expect(AbbreviationNormalizer.normalize('hl'), 'Hòa Lạc');
      expect(AbbreviationNormalizer.normalize('md'), 'Mỹ Đình');
      expect(AbbreviationNormalizer.normalize('mđ'), 'Mỹ Đình');
      expect(AbbreviationNormalizer.normalize('hd'), 'Hà Đông');
      expect(AbbreviationNormalizer.normalize('cg'), 'Cầu Giấy');
    });

    test('full Vietnamese names normalize to canonical form', () {
      expect(AbbreviationNormalizer.normalize('ha noi'), 'Hà Nội');
      expect(AbbreviationNormalizer.normalize('hoa lac'), 'Hòa Lạc');
      expect(AbbreviationNormalizer.normalize('my dinh'), 'Mỹ Đình');
    });

    test('case-insensitive lookup', () {
      expect(AbbreviationNormalizer.normalize('HN'), 'Hà Nội');
      expect(AbbreviationNormalizer.normalize('HL'), 'Hòa Lạc');
    });

    test('unknown strings returned unchanged', () {
      expect(AbbreviationNormalizer.normalize('Đà Nẵng'), 'Đà Nẵng');
      expect(AbbreviationNormalizer.normalize('xyz'), 'xyz');
    });

    test('whitespace trimmed before lookup', () {
      expect(AbbreviationNormalizer.normalize('  hn  '), 'Hà Nội');
    });
  });
}
