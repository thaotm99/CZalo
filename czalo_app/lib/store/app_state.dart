import '../models/zalo_message.dart';

enum AppTab { home, messages, notifications, settings, account }

enum ModalScreen { none, upgrade, reply, editProfile, changePassword, userGuide }

enum VoiceStyle { waveform, pulse, speaker }

enum NoticeStyle { top, center, bottom }

enum RideStatus { accepted, missed, declined }

class ToastData {
  final String sender;
  final String text;
  final int ts;
  const ToastData({required this.sender, required this.text, required this.ts});
}

class HistoryEntry {
  final String id;
  final String time;
  final String date;
  final String sender;
  final String group;
  final String text;
  final RideStatus status;
  const HistoryEntry({
    required this.id,
    required this.time,
    required this.date,
    required this.sender,
    required this.group,
    required this.text,
    required this.status,
  });
}

class AppState {
  // Boot / auth
  final bool booted;
  final bool authed;
  final String phone;

  // Onboarding
  final bool linked;
  final bool onboarded;

  // Navigation
  final AppTab tab;
  final ModalScreen modal;

  // Filter keywords
  final List<String> keywords;
  final List<String> hideKeywords;

  // Listening / messages
  final bool listening;
  final int matchedToday;
  final int readToday;
  final List<ZaloMessage> matches;
  final List<ZaloMessage> feedMessages;

  // Active notice overlay
  final ZaloMessage? notice;

  // Reply context
  final ZaloMessage? replyTo;

  // Auto-reply settings
  final String autoReplyTemplate;
  final bool autoAccept;

  // Voice settings
  final bool voiceOn;
  final double speed; // 0.5 – 2.0
  final VoiceStyle voiceStyle;

  // Notice settings
  final NoticeStyle noticeStyle;
  final int noticeDuration; // seconds
  final int fontSize; // 12 – 20 pt

  // UI state
  final int msgTab; // 0=all 1=matched 2=history
  final int feedFilter; // 0=all 1=matched 2=other

  // Toast after auto-reply
  final ToastData? toast;

  // History (sample data — real app reads from DB)
  final List<HistoryEntry> history;

  const AppState({
    this.booted = false,
    this.authed = false,
    this.phone = '',
    this.linked = false,
    this.onboarded = false,
    this.tab = AppTab.home,
    this.modal = ModalScreen.none,
    this.keywords = const [],
    this.hideKeywords = const [],
    this.listening = true,
    this.matchedToday = 0,
    this.readToday = 0,
    this.matches = const [],
    this.feedMessages = const [],
    this.notice,
    this.replyTo,
    this.autoReplyTemplate = 'Ok, em nhận',
    this.autoAccept = false,
    this.voiceOn = true,
    this.speed = 1.0,
    this.voiceStyle = VoiceStyle.waveform,
    this.noticeStyle = NoticeStyle.top,
    this.noticeDuration = 10,
    this.fontSize = 14,
    this.msgTab = 0,
    this.feedFilter = 0,
    this.toast,
    this.history = const [],
  });

  AppState copyWith({
    bool? booted,
    bool? authed,
    String? phone,
    bool? linked,
    bool? onboarded,
    AppTab? tab,
    ModalScreen? modal,
    List<String>? keywords,
    List<String>? hideKeywords,
    bool? listening,
    int? matchedToday,
    int? readToday,
    List<ZaloMessage>? matches,
    List<ZaloMessage>? feedMessages,
    ZaloMessage? notice,
    bool clearNotice = false,
    ZaloMessage? replyTo,
    bool clearReplyTo = false,
    String? autoReplyTemplate,
    bool? autoAccept,
    bool? voiceOn,
    double? speed,
    VoiceStyle? voiceStyle,
    NoticeStyle? noticeStyle,
    int? noticeDuration,
    int? fontSize,
    int? msgTab,
    int? feedFilter,
    ToastData? toast,
    bool clearToast = false,
    List<HistoryEntry>? history,
  }) {
    return AppState(
      booted: booted ?? this.booted,
      authed: authed ?? this.authed,
      phone: phone ?? this.phone,
      linked: linked ?? this.linked,
      onboarded: onboarded ?? this.onboarded,
      tab: tab ?? this.tab,
      modal: modal ?? this.modal,
      keywords: keywords ?? this.keywords,
      hideKeywords: hideKeywords ?? this.hideKeywords,
      listening: listening ?? this.listening,
      matchedToday: matchedToday ?? this.matchedToday,
      readToday: readToday ?? this.readToday,
      matches: matches ?? this.matches,
      feedMessages: feedMessages ?? this.feedMessages,
      notice: clearNotice ? null : (notice ?? this.notice),
      replyTo: clearReplyTo ? null : (replyTo ?? this.replyTo),
      autoReplyTemplate: autoReplyTemplate ?? this.autoReplyTemplate,
      autoAccept: autoAccept ?? this.autoAccept,
      voiceOn: voiceOn ?? this.voiceOn,
      speed: speed ?? this.speed,
      voiceStyle: voiceStyle ?? this.voiceStyle,
      noticeStyle: noticeStyle ?? this.noticeStyle,
      noticeDuration: noticeDuration ?? this.noticeDuration,
      fontSize: fontSize ?? this.fontSize,
      msgTab: msgTab ?? this.msgTab,
      feedFilter: feedFilter ?? this.feedFilter,
      toast: clearToast ? null : (toast ?? this.toast),
      history: history ?? this.history,
    );
  }
}
