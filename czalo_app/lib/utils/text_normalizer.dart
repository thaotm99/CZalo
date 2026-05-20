class TextNormalizer {
  static final _stripPunctuation = RegExp(
    r'[^\w\sàáảãạăắặẳẵặâấầẩẫậđèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ]',
  );
  static final _collapseSpaces = RegExp(r'\s+');

  static String normalize(String text) {
    return text
        .toLowerCase()
        .trim()
        .replaceAll(_stripPunctuation, ' ')
        .replaceAll(_collapseSpaces, ' ')
        .trim();
  }
}
