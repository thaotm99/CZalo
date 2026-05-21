class ZaloMessage {
  final int id;
  final String sender;
  final String text;
  final String group; // Zalo group name
  final int avatar; // ARGB color int for avatar circle
  final int ts; // milliseconds since epoch
  final bool matched; // passed keyword filter

  // Legacy fields kept for NLS bridge compatibility
  final String? source; // 'nls' | 'accessibility'

  const ZaloMessage({
    required this.id,
    required this.sender,
    required this.text,
    this.group = '',
    this.avatar = 0xFF2F80FF,
    int? ts,
    this.matched = false,
    this.source,
  }) : ts = ts ?? 0;

  // Build from NLS notification map (NotificationBridgeService)
  factory ZaloMessage.fromMap(Map<dynamic, dynamic> map) {
    return ZaloMessage(
      id: DateTime.now().millisecondsSinceEpoch,
      sender: map['sender']?.toString() ?? '',
      text: map['text']?.toString() ?? '',
      group: map['groupName']?.toString() ?? '',
      ts: (map['timestamp'] as num?)?.toInt() ?? DateTime.now().millisecondsSinceEpoch,
      source: map['source']?.toString() ?? 'nls',
    );
  }

  bool get hasContent => text.isNotEmpty;

  // Legacy accessor kept for services that read groupName
  String? get groupName => group.isEmpty ? null : group;

  // Legacy accessor kept for services that read timestamp
  DateTime get timestamp => DateTime.fromMillisecondsSinceEpoch(ts);
}
