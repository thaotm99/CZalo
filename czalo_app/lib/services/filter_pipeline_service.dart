import 'package:flutter/foundation.dart';
import '../models/booking_extraction.dart';
import '../models/driver_route.dart';
import '../models/zalo_message.dart';
import 'alert_service.dart';
import 'geo_match_service.dart';
import 'keyword_filter_service.dart';

class FilterPipelineService {
  static Future<void> process(ZaloMessage message) async {
    // Tier 1
    final t1 = KeywordFilterService.check(message);
    if (!t1.passed) {
      debugPrint('[T1 REJECT] ${t1.reason}: ${message.text}');
      return;
    }
    debugPrint('[T1 PASS] ${message.sender}: ${message.text}');

    // Tier 3 stub — Phase 5 (Gemini) not implemented; use message text directly
    final extraction = _stubExtraction(message);

    // Tier 4
    await _processTier4(message, extraction);
  }

  // Phase 5 stub: passes full message text so GeoMatchService fuzzy-matches against driver route
  static BookingExtraction _stubExtraction(ZaloMessage message) {
    return BookingExtraction(
      isBooking: true,
      intent: 'new',
      pickupRaw: message.text,
      dropoffRaw: message.text,
      timeRaw: '',
      seats: 1,
      confidence: 0.9,
    );
  }

  static Future<void> _processTier4(
    ZaloMessage msg,
    BookingExtraction extraction,
  ) async {
    final route = await DriverRoute.load();
    if (route == null) return;
    final matched = await GeoMatchService.isMatch(
      extraction: extraction,
      driverRoute: route,
    );
    if (!matched) {
      debugPrint('[T4 NO MATCH] ${msg.text}');
      return;
    }
    debugPrint('[T4 MATCH] → Alert');
    await AlertService.trigger(msg, extraction);
  }
}
