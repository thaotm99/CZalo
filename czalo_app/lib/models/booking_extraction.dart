class BookingExtraction {
  final bool isBooking;
  final String intent; // new | cancel | confirm | ask | other
  final String pickupRaw;
  final String dropoffRaw;
  final String timeRaw;
  final int seats;
  final double confidence;

  const BookingExtraction({
    required this.isBooking,
    required this.intent,
    required this.pickupRaw,
    required this.dropoffRaw,
    required this.timeRaw,
    required this.seats,
    required this.confidence,
  });

  bool get shouldAlert => isBooking && confidence > 0.85;

  factory BookingExtraction.fromJson(Map<String, dynamic> json) {
    return BookingExtraction(
      isBooking: json['is_booking'] as bool? ?? false,
      intent: json['intent']?.toString() ?? 'other',
      pickupRaw: json['pickup_raw']?.toString() ?? '',
      dropoffRaw: json['dropoff_raw']?.toString() ?? '',
      timeRaw: json['time_raw']?.toString() ?? '',
      seats: (json['seats'] as num?)?.toInt() ?? 1,
      confidence: (json['confidence'] as num?)?.toDouble() ?? 0.0,
    );
  }
}
