import 'package:flutter/foundation.dart';
import '../models/zalo_message.dart';

// Orchestrates Tier 1 → Tier 3 → Tier 4 → Alert pipeline.
// Each tier implemented in its own phase; stubs here keep the wiring clear.
class FilterPipelineService {
  static Future<void> process(ZaloMessage message) async {
    debugPrint('[Pipeline] Received: ${message.sender}: ${message.text}');
    // Tier 1 — Phase 4
    // Tier 3 — Phase 5
    // Tier 4 — Phase 6
    // Alert  — Phase 7
  }
}
