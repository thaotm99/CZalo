import 'dart:async';
import 'dart:math';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/zalo_message.dart';
import 'app_state.dart';

// ── Sample data (mirrors data.js) ─────────────────────────────────────────
const _sampleMessages = [
  (id: 1, group: 'Xe ghép HN-HP', sender: 'Minh Hà', avatar: 0xFFFF6B6B, text: 'Có ai chạy Hà Nội - Hải Phòng 8h tối nay không ạ, 2 khách'),
  (id: 2, group: 'Xe ghép HN-NB', sender: 'Tuấn Anh', avatar: 0xFF4ECDC4, text: 'Đặt 3 khách HN - Ninh Bình mai 10h sáng, có bác nào nhận k'),
  (id: 3, group: 'Xe ghép HN-HP', sender: 'Phương Linh', avatar: 0xFFFFD93D, text: 'Mai 6h sáng Hải Phòng ra Hà Nội, 1 khách + 1 va li to'),
  (id: 4, group: 'Xe ghép Nội Bài', sender: 'Quang Hùng', avatar: 0xFFA78BFA, text: 'Cần xe đi Nội Bài bay 14h, đón Cầu Giấy 11h30, 2 người'),
  (id: 5, group: 'Xe ghép HN-Lào Cai', sender: 'Mai Anh', avatar: 0xFF34D399, text: 'Lào Cai - Hà Nội tối nay 22h, 4 người ạ, ai có 7 chỗ'),
  (id: 6, group: 'Xe ghép HN-Hà Nam', sender: 'Đức Long', avatar: 0xFFFB923C, text: 'Đặt 2 khách Hà Nam - Hà Nội 5h chiều mai, gấp ạ'),
  (id: 7, group: 'Xe ghép HN-HP', sender: 'Thu Hương', avatar: 0xFFF472B6, text: 'Ai đi từ Hà Nội về Hải Phòng 4h chiều liên hệ em với'),
  (id: 8, group: 'Tổng các tuyến', sender: 'Bảo Sơn', avatar: 0xFF60A5FA, text: 'Chào shop, mai có xe từ HN đi Nam Định không?'),
  (id: 9, group: 'Xe ghép Nội Bài', sender: 'Linh Đan', avatar: 0xFFFCD34D, text: 'Bay Nội Bài 6h sáng mai, cần đón Mỹ Đình 3h30 sáng, 1 khách'),
  (id: 10, group: 'Tổng các tuyến', sender: 'Hoàng Nam', avatar: 0xFFA3E635, text: 'Bán xe Innova 2020 đời cũ, ai cần ib em ạ'),
  (id: 11, group: 'Xe ghép HN-NB', sender: 'Quỳnh Trang', avatar: 0xFFF87171, text: 'Ninh Bình ra Hà Nội chiều nay 16h, 2 khách, có sẵn xe k ạ'),
  (id: 12, group: 'Xe ghép HN-HP', sender: 'Tiến Đạt', avatar: 0xFF22D3EE, text: 'Hải Phòng - Hà Nội 7h tối mai, 1 khách'),
];

const _sampleHistory = [
  HistoryEntry(id: 'h1', time: '14:32', date: 'Hôm nay', sender: 'Phương Linh', group: 'Xe ghép HN-HP', text: 'HP ra HN 6h sáng 1 khách', status: RideStatus.accepted),
  HistoryEntry(id: 'h2', time: '11:08', date: 'Hôm nay', sender: 'Quang Hùng', group: 'Xe ghép Nội Bài', text: 'Cần xe Nội Bài bay 14h, 2 người', status: RideStatus.accepted),
  HistoryEntry(id: 'h3', time: '09:45', date: 'Hôm nay', sender: 'Mai Anh', group: 'Xe ghép HN-Lào Cai', text: 'Lào Cai - Hà Nội tối nay 22h', status: RideStatus.missed),
  HistoryEntry(id: 'h4', time: '20:14', date: 'Hôm qua', sender: 'Đức Long', group: 'Xe ghép HN-Hà Nam', text: 'Hà Nam - Hà Nội 5h chiều', status: RideStatus.accepted),
  HistoryEntry(id: 'h5', time: '17:50', date: 'Hôm qua', sender: 'Thu Hương', group: 'Xe ghép HN-HP', text: 'HN - HP 4h chiều', status: RideStatus.accepted),
  HistoryEntry(id: 'h6', time: '08:21', date: 'Hôm qua', sender: 'Tuấn Anh', group: 'Xe ghép HN-NB', text: '3 khách HN - Ninh Bình 10h', status: RideStatus.declined),
];

// ── Keyword suggestions (mirrors data.js) ─────────────────────────────────
const keywordSuggestions = [
  'Hà Nội', 'Hải Phòng', 'Ninh Bình', 'Nam Định', 'Lào Cai',
  'Hà Nam', 'Nội Bài', 'Mỹ Đình', 'Cầu Giấy', 'Quảng Ninh',
  'Vinh', 'Thái Bình',
];

const quickReplies = [
  'OK em nhận',
  'Còn xe ạ, anh/chị inbox em',
  'Để mai em báo lại',
  'Em đầy xe rồi ạ, xin lỗi',
  'Mấy giờ đón ạ?',
  'Bao nhiêu khách ạ?',
];

// ── SharedPreferences keys ──────────────────────────────────────────────────
const _kAuthed = 'cz_authed';
const _kPhone = 'cz_phone';
const _kLinked = 'cz_linked';
const _kOnboarded = 'cz_onboarded';
const _kKeywords = 'cz_keywords';
const _kHideKeywords = 'cz_hide_keywords';
const _kListening = 'cz_listening';
const _kVoiceOn = 'cz_voice_on';
const _kSpeed = 'cz_speed';
const _kVoiceStyle = 'cz_voice_style';
const _kNoticeStyle = 'cz_notice_style';
const _kNoticeDuration = 'cz_notice_duration';
const _kFontSize = 'cz_font_size';
const _kTemplate = 'cz_template';
const _kAutoAccept = 'cz_auto_accept';

// ── Notifier ───────────────────────────────────────────────────────────────
class AppNotifier extends StateNotifier<AppState> {
  AppNotifier() : super(const AppState(history: _sampleHistory));

  // ── Boot ──────────────────────────────────────────────────────────────────
  Future<void> boot() async {
    final prefs = await SharedPreferences.getInstance();
    final authed = prefs.getBool(_kAuthed) ?? false;
    final phone = prefs.getString(_kPhone) ?? '';
    final linked = prefs.getBool(_kLinked) ?? false;
    final onboarded = prefs.getBool(_kOnboarded) ?? false;
    final keywords = prefs.getStringList(_kKeywords) ?? [];
    final hideKeywords = prefs.getStringList(_kHideKeywords) ?? [];
    final listening = prefs.getBool(_kListening) ?? true;
    final voiceOn = prefs.getBool(_kVoiceOn) ?? true;
    final speed = prefs.getDouble(_kSpeed) ?? 1.0;
    final voiceStyleIdx = prefs.getInt(_kVoiceStyle) ?? 0;
    final noticeStyleIdx = prefs.getInt(_kNoticeStyle) ?? 0;
    final noticeDuration = prefs.getInt(_kNoticeDuration) ?? 10;
    final fontSize = prefs.getInt(_kFontSize) ?? 14;
    final template = prefs.getString(_kTemplate) ?? 'Ok, em nhận';
    final autoAccept = prefs.getBool(_kAutoAccept) ?? false;

    state = state.copyWith(
      booted: true,
      authed: authed,
      phone: phone,
      linked: linked,
      onboarded: onboarded,
      keywords: keywords,
      hideKeywords: hideKeywords,
      listening: listening,
      voiceOn: voiceOn,
      speed: speed,
      voiceStyle: VoiceStyle.values[voiceStyleIdx.clamp(0, 2)],
      noticeStyle: NoticeStyle.values[noticeStyleIdx.clamp(0, 2)],
      noticeDuration: noticeDuration,
      fontSize: fontSize,
      autoReplyTemplate: template,
      autoAccept: autoAccept,
    );
  }

  // ── Auth ──────────────────────────────────────────────────────────────────
  Future<void> login(String phone) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_kAuthed, true);
    await prefs.setString(_kPhone, phone);
    state = state.copyWith(authed: true, phone: phone);
  }

  Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_kAuthed, false);
    await prefs.setBool(_kLinked, false);
    await prefs.setBool(_kOnboarded, false);
    state = const AppState(booted: true, history: _sampleHistory);
  }

  Future<void> linkAccount() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_kLinked, true);
    state = state.copyWith(linked: true);
  }

  Future<void> finishOnboarding(List<String> keywords) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_kOnboarded, true);
    await prefs.setStringList(_kKeywords, keywords);
    state = state.copyWith(onboarded: true, keywords: keywords);
  }

  // ── Navigation ────────────────────────────────────────────────────────────
  void goTab(AppTab tab) => state = state.copyWith(tab: tab);

  void openModal(ModalScreen modal, {ZaloMessage? replyTo}) =>
      state = state.copyWith(modal: modal, replyTo: replyTo);

  void closeModal() =>
      state = state.copyWith(modal: ModalScreen.none, clearReplyTo: true);

  // ── Keywords ──────────────────────────────────────────────────────────────
  Future<void> addKeyword(String kw) async {
    final kw_ = kw.trim();
    if (kw_.isEmpty || state.keywords.contains(kw_)) return;
    final updated = [...state.keywords, kw_];
    state = state.copyWith(keywords: updated);
    (await SharedPreferences.getInstance()).setStringList(_kKeywords, updated);
  }

  Future<void> removeKeyword(String kw) async {
    final updated = state.keywords.where((k) => k != kw).toList();
    state = state.copyWith(keywords: updated);
    (await SharedPreferences.getInstance()).setStringList(_kKeywords, updated);
  }

  Future<void> addHideKeyword(String kw) async {
    final kw_ = kw.trim();
    if (kw_.isEmpty || state.hideKeywords.contains(kw_)) return;
    final updated = [...state.hideKeywords, kw_];
    state = state.copyWith(hideKeywords: updated);
    (await SharedPreferences.getInstance()).setStringList(_kHideKeywords, updated);
  }

  Future<void> removeHideKeyword(String kw) async {
    final updated = state.hideKeywords.where((k) => k != kw).toList();
    state = state.copyWith(hideKeywords: updated);
    (await SharedPreferences.getInstance()).setStringList(_kHideKeywords, updated);
  }

  // ── Message delivery ──────────────────────────────────────────────────────
  void deliverMessage(ZaloMessage msg) {
    if (!state.listening) return;

    final text = msg.text.toLowerCase();
    // Skip if any hide keyword matches
    if (state.hideKeywords.any((k) => text.contains(k.toLowerCase()))) return;

    final matched = state.keywords.isEmpty ||
        state.keywords.any((k) => text.contains(k.toLowerCase()));

    final entry = ZaloMessage(
      id: msg.id,
      group: msg.group,
      sender: msg.sender,
      avatar: msg.avatar,
      text: msg.text,
      ts: DateTime.now().millisecondsSinceEpoch,
      matched: matched,
    );

    final feed = [entry, ...state.feedMessages];
    if (matched) {
      final matches = [entry, ...state.matches];
      state = state.copyWith(
        feedMessages: feed,
        matches: matches,
        matchedToday: state.matchedToday + 1,
        readToday: state.readToday + 1,
        notice: entry,
      );
      if (state.autoAccept) {
        Future.delayed(const Duration(milliseconds: 600), () => acceptCuoc(entry));
      }
    } else {
      state = state.copyWith(feedMessages: feed, readToday: state.readToday + 1);
    }
  }

  // ── Simulate random message (test button) ─────────────────────────────────
  void simulateRandom() {
    final rng = Random();
    final sample = _sampleMessages[rng.nextInt(_sampleMessages.length)];
    deliverMessage(ZaloMessage(
      id: DateTime.now().millisecondsSinceEpoch,
      group: sample.group,
      sender: sample.sender,
      avatar: sample.avatar,
      text: sample.text,
      ts: DateTime.now().millisecondsSinceEpoch,
      matched: false,
    ));
  }

  // ── Accept ride (deep-link to Zalo) ──────────────────────────────────────
  void acceptCuoc(ZaloMessage msg) {
    final now = DateTime.now();
    final timeStr =
        '${now.hour.toString().padLeft(2, '0')}:${now.minute.toString().padLeft(2, '0')}';
    final entry = HistoryEntry(
      id: 'a${msg.id}',
      time: timeStr,
      date: 'Hôm nay',
      sender: msg.sender,
      group: msg.group,
      text: msg.text.length > 60 ? '${msg.text.substring(0, 60)}...' : msg.text,
      status: RideStatus.accepted,
    );
    state = state.copyWith(
      clearNotice: true,
      history: [entry, ...state.history],
      toast: ToastData(
        sender: msg.sender,
        text: state.autoReplyTemplate,
        ts: now.millisecondsSinceEpoch,
      ),
    );
    // Actual deep-link launched by UI layer (url_launcher)
    Future.delayed(const Duration(milliseconds: 2400), clearToast);
  }

  void dismissNotice() => state = state.copyWith(clearNotice: true);

  void clearToast() => state = state.copyWith(clearToast: true);

  // ── Settings ──────────────────────────────────────────────────────────────
  Future<void> setListening(bool v) async {
    state = state.copyWith(listening: v);
    (await SharedPreferences.getInstance()).setBool(_kListening, v);
  }

  Future<void> setVoiceOn(bool v) async {
    state = state.copyWith(voiceOn: v);
    (await SharedPreferences.getInstance()).setBool(_kVoiceOn, v);
  }

  Future<void> setSpeed(double v) async {
    state = state.copyWith(speed: v);
    (await SharedPreferences.getInstance()).setDouble(_kSpeed, v);
  }

  Future<void> setVoiceStyle(VoiceStyle v) async {
    state = state.copyWith(voiceStyle: v);
    (await SharedPreferences.getInstance()).setInt(_kVoiceStyle, v.index);
  }

  Future<void> setNoticeStyle(NoticeStyle v) async {
    state = state.copyWith(noticeStyle: v);
    (await SharedPreferences.getInstance()).setInt(_kNoticeStyle, v.index);
  }

  Future<void> setNoticeDuration(int v) async {
    state = state.copyWith(noticeDuration: v);
    (await SharedPreferences.getInstance()).setInt(_kNoticeDuration, v);
  }

  Future<void> setFontSize(int v) async {
    state = state.copyWith(fontSize: v);
    (await SharedPreferences.getInstance()).setInt(_kFontSize, v);
  }

  Future<void> setAutoReplyTemplate(String v) async {
    state = state.copyWith(autoReplyTemplate: v);
    (await SharedPreferences.getInstance()).setString(_kTemplate, v);
  }

  Future<void> setAutoAccept(bool v) async {
    state = state.copyWith(autoAccept: v);
    (await SharedPreferences.getInstance()).setBool(_kAutoAccept, v);
  }

  void setMsgTab(int v) => state = state.copyWith(msgTab: v);
  void setFeedFilter(int v) => state = state.copyWith(feedFilter: v);
}

// ── Provider ───────────────────────────────────────────────────────────────
final appProvider = StateNotifierProvider<AppNotifier, AppState>(
  (ref) => AppNotifier(),
);
