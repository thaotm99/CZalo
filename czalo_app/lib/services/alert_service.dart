import 'package:flutter/foundation.dart';
import '../models/booking_extraction.dart';
import '../models/zalo_message.dart';
import '../utils/dedup_tracker.dart';
import 'overlay_service.dart';
import 'tts_service.dart';
import 'vibration_service.dart';

class AlertService {
  static Future<void> init() async {
    await TtsService.init();
    await OverlayService.init();
  }

  static Future<void> trigger(ZaloMessage msg, BookingExtraction extraction) async {
    if (DedupTracker.isDuplicate(msg)) {
      debugPrint('[Alert] duplicate — skipped');
      return;
    }
    await Future.wait([
      TtsService.speak(extraction),
      VibrationService.bookingPattern(),
      OverlayService.show(extraction),
    ]);
    debugPrint('[Alert] triggered: ${extraction.pickupRaw} → ${extraction.dropoffRaw}');
  }
}
