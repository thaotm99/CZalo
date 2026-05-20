import 'package:flutter_tts/flutter_tts.dart';
import '../models/booking_extraction.dart';

class TtsService {
  static FlutterTts? _tts;

  static Future<void> init() async {
    _tts = FlutterTts();
    await _tts!.setLanguage('vi-VN');
    await _tts!.setSpeechRate(0.85);
    await _tts!.setVolume(1.0);
    await _tts!.setPitch(1.0);
  }

  static Future<void> speak(BookingExtraction extraction) async {
    if (_tts == null) await init();
    final pickup = extraction.pickupRaw.isNotEmpty ? extraction.pickupRaw : 'không rõ điểm đón';
    final dropoff = extraction.dropoffRaw.isNotEmpty ? extraction.dropoffRaw : 'không rõ điểm trả';
    final time = extraction.timeRaw.isNotEmpty ? ', ${extraction.timeRaw}' : '';
    final seats = extraction.seats > 1 ? ', ${extraction.seats} người' : '';
    await _tts!.speak('Có khách đặt xe từ $pickup về $dropoff$time$seats');
  }

  static Future<void> stop() async => _tts?.stop();
}
