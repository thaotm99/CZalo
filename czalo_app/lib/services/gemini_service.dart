import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:google_generative_ai/google_generative_ai.dart';
import '../models/booking_extraction.dart';
import 'api_key_store.dart';

class GeminiService {
  static GenerativeModel? _model;

  static Future<void> init() async {
    final key = await ApiKeyStore.getGeminiKey();
    if (key == null || key.isEmpty) return;
    _model = GenerativeModel(
      model: 'gemini-2.5-flash',
      apiKey: key,
      generationConfig: GenerationConfig(
        responseMimeType: 'application/json',
        responseSchema: Schema.object(
          properties: {
            'is_booking': Schema.boolean(),
            'intent': Schema.enumString(enumValues: ['new', 'cancel', 'confirm', 'ask', 'other']),
            'pickup_raw': Schema.string(),
            'dropoff_raw': Schema.string(),
            'time_raw': Schema.string(),
            'seats': Schema.integer(),
            'confidence': Schema.number(),
          },
        ),
      ),
    );
  }

  static bool get isReady => _model != null;

  static Future<void> reinit() async {
    _model = null;
    await init();
  }

  static Future<BookingExtraction?> extract(String text) async {
    if (_model == null) await init();
    if (_model == null) return null;

    const prompt = '''
Phân tích tin nhắn xe ghép và trả về JSON.

Quy tắc:
- is_booking=true CHỈ khi đây là yêu cầu ĐẶT XE rõ ràng (đặt chỗ, hỏi chỗ, cần xe)
- confidence: 0.0–1.0, thể hiện độ chắc chắn đây là tin đặt xe
- pickup_raw/dropoff_raw: địa danh như trong tin, không chuẩn hóa
- intent: new=đặt mới, cancel=hủy, confirm=xác nhận, ask=hỏi thêm, other=khác
- Nếu không rõ ràng → is_booking=false, confidence thấp

Tin nhắn: "''';

    try {
      final response = await _model!
          .generateContent([Content.text('$prompt$text"')])
          .timeout(const Duration(seconds: 8));
      final raw = response.text ?? '';
      final jsonStr = _extractJson(raw);
      final json = jsonDecode(jsonStr) as Map<String, dynamic>;
      return BookingExtraction.fromJson(json);
    } catch (e) {
      debugPrint('[Gemini] extract error: $e');
      return null;
    }
  }

  // Gemini sometimes wraps JSON in markdown code blocks
  static String _extractJson(String raw) {
    final match = RegExp(r'\{[\s\S]*\}').firstMatch(raw);
    return match?.group(0) ?? raw;
  }
}
