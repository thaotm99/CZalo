class ZaloMessage {
  final String sender;
  final String text;
  final String? groupName;
  final DateTime timestamp;
  final String source; // 'nls' | 'accessibility'

  const ZaloMessage({
    required this.sender,
    required this.text,
    this.groupName,
    required this.timestamp,
    required this.source,
  });

  factory ZaloMessage.fromMap(Map<dynamic, dynamic> map) {
    return ZaloMessage(
      sender: map['sender']?.toString() ?? '',
      text: map['text']?.toString() ?? '',
      groupName: map['groupName']?.toString(),
      timestamp: DateTime.fromMillisecondsSinceEpoch(
        (map['timestamp'] as num?)?.toInt() ?? DateTime.now().millisecondsSinceEpoch,
      ),
      source: map['source']?.toString() ?? 'nls',
    );
  }

  bool get hasContent => text.isNotEmpty;
}
