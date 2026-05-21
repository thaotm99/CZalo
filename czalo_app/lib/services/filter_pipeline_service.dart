import 'package:flutter/foundation.dart';
import '../models/booking_extraction.dart';
import '../models/driver_route.dart';
import '../models/zalo_message.dart';
import '../utils/pii_redactor.dart';
import '../utils/rate_limiter.dart';
import 'alert_service.dart';
import 'gemini_service.dart';
import 'geo_match_service.dart';
import 'keyword_filter_service.dart';
import 'offline_queue_service.dart';

class FilterPipelineService {
  // Stay under 10 RPM hard limit (Gemini free tier)
  static final _rateLimiter = RateLimiter(maxPerMinute: 9);

  static Future<void> process(ZaloMessage message) async {
    // Tier 1: keyword pre-filter
    final t1 = KeywordFilterService.check(message);
    if (!t1.passed) {
      debugPrint('[T1 REJECT] ${t1.reason}: ${message.text}');
      return;
    }
    debugPrint('[T1 PASS] ${message.sender}: ${message.text}');

    await _processTier3(message);
  }

  static Future<void> _processTier3(ZaloMessage message) async {
    if (!GeminiService.isReady) {
      // No API key configured — fall through with fuzzy geo match only
      debugPrint('[T3 SKIP] Gemini not configured, using fallback');
      await _processTier4(message, _fallbackExtraction(message));
      return;
    }

    if (!_rateLimiter.tryAcquire()) {
      debugPrint('[T3 RATE] throttled — queuing');
      await OfflineQueueService.enqueue(message);
      return;
    }

    final sanitized = PiiRedactor.redact(message.text);
    BookingExtraction? extraction;
    try {
      extraction = await GeminiService.extract(sanitized);
    } catch (e) {
      // Network error — queue for retry
      debugPrint('[T3 NET] offline — queuing: $e');
      await OfflineQueueService.enqueue(message);
      return;
    }

    if (extraction == null) {
      debugPrint('[T3 NULL] Gemini returned null');
      return;
    }

    debugPrint('[T3] booking=${extraction.isBooking} conf=${extraction.confidence}');

    if (!extraction.shouldAlert) {
      debugPrint('[T3 REJECT] not booking or low confidence');
      return;
    }

    await _processTier4(message, extraction);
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

  // Called when connectivity is restored — drain offline queue
  static Future<void> processQueue() async {
    final queued = await OfflineQueueService.dequeueAll();
    if (queued.isEmpty) return;
    debugPrint('[Queue] processing ${queued.length} queued messages');
    for (final msg in queued) {
      await _processTier3(msg);
    }
  }

  // Fallback when Gemini key not set: pass full text to geo matcher
  static BookingExtraction _fallbackExtraction(ZaloMessage message) {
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
}
