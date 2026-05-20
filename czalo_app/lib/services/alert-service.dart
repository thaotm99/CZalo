import 'package:flutter/foundation.dart';
import '../models/booking_extraction.dart';
import '../models/zalo_message.dart';

// Phase 7 implements TTS + vibration + overlay.
class AlertService {
  static Future<void> init() async {
    debugPrint('[AlertService] init — Phase 7 will wire TTS');
  }

  static Future<void> trigger(ZaloMessage msg, BookingExtraction extraction) async {
    debugPrint('[AlertService] ALERT: ${extraction.pickupRaw} → ${extraction.dropoffRaw}');
  }
}
