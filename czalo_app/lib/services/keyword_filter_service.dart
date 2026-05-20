import '../models/zalo_message.dart';
import '../utils/keyword_list.dart';
import '../utils/text_normalizer.dart';

class FilterResult {
  final bool passed;
  final String? reason;
  const FilterResult.passed() : passed = true, reason = null;
  const FilterResult.rejected(this.reason) : passed = false;
}

class KeywordFilterService {
  static FilterResult check(ZaloMessage message) {
    final text = TextNormalizer.normalize(message.text);

    if (text.length < 5) return const FilterResult.rejected('too_short');

    final isOnlyNoise = KeywordList.noisePatterns
        .any((p) => text == p || text.replaceAll(p, '').trim().isEmpty);
    if (isOnlyNoise) return const FilterResult.rejected('noise');

    final hasKeyword = KeywordList.bookingKeywords.any(text.contains);
    if (hasKeyword) return const FilterResult.passed();

    return const FilterResult.rejected('no_keyword');
  }
}
