class AbbreviationNormalizer {
  static const Map<String, String> _map = {
    'hn': 'Hà Nội', 'hà nội': 'Hà Nội', 'ha noi': 'Hà Nội',
    'hl': 'Hòa Lạc', 'hòa lạc': 'Hòa Lạc', 'hoa lac': 'Hòa Lạc',
    'mđ': 'Mỹ Đình', 'md': 'Mỹ Đình', 'mỹ đình': 'Mỹ Đình', 'my dinh': 'Mỹ Đình',
    'hd': 'Hà Đông', 'hà đông': 'Hà Đông', 'ha dong': 'Hà Đông',
    'cg': 'Cầu Giấy', 'cầu giấy': 'Cầu Giấy', 'cau giay': 'Cầu Giấy',
    'km': 'Kim Mã', 'kim mã': 'Kim Mã', 'kim ma': 'Kim Mã',
    'dd': 'Đống Đa', 'đống đa': 'Đống Đa', 'dong da': 'Đống Đa',
    'st': 'Sơn Tây', 'sơn tây': 'Sơn Tây', 'son tay': 'Sơn Tây',
    'hb': 'Hòa Bình', 'hòa bình': 'Hòa Bình', 'hoa binh': 'Hòa Bình',
  };

  static String normalize(String raw) {
    final key = raw.toLowerCase().trim();
    return _map[key] ?? raw;
  }
}
