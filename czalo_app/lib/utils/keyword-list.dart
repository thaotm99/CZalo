// Phase 4 expands this into the full filter logic.
class KeywordList {
  static const List<String> bookingKeywords = [
    'đón', 'don', 'trả', 'tra', 'về', 've',
    'ghép', 'ghep', 'chỗ', 'cho', 'ghế', 'ghe',
    'tuyến', 'tuyen', 'chuyến', 'chuyen',
    'đặt', 'dat', 'book',
    'từ', 'tu', 'đến', 'den', 'tới', 'toi',
    'hòa lạc', 'hoa lac', 'hl',
    'hà nội', 'ha noi', 'hn',
    'mỹ đình', 'my dinh', 'mđ', 'md',
    'hà đông', 'ha dong',
    'sáng', 'sang', 'chiều', 'chieu', 'tối', 'toi',
    'mai', 'hôm nay', 'hom nay', 'giờ', 'gio',
  ];

  static const List<String> noisePatterns = [
    'ok', 'oke', 'okay',
    'đã nhận', 'da nhan', 'đã thấy', 'da thay',
    'cảm ơn', 'cam on', 'thanks', 'tks',
    'hi', 'hello', 'chào', 'chao',
  ];
}
