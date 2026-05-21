class PiiRedactor {
  // Local VN format: 0[3-9]XXXXXXXX — word boundary works (starts with digit)
  static final _phoneLocal = RegExp(r'\b0[3-9]\d{8}\b');
  // International format: +84XXXXXXXXX — \b fails before '+', use lookahead/behind
  static final _phoneIntl = RegExp(r'\+84\d{9}');
  // Any 9-11 digit run not already replaced (catches edge cases)
  static final _longDigits = RegExp(r'\b\d{9,11}\b');

  static String redact(String text) {
    return text
        .replaceAll(_phoneLocal, '[SDT]')
        .replaceAll(_phoneIntl, '[SDT]')
        .replaceAll(_longDigits, '[SDT]');
  }
}
