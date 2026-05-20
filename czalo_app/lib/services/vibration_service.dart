import 'package:vibration/vibration.dart';

class VibrationService {
  // 3 short pulses + 1 long — distinct from system notification pattern
  static const _bookingPattern = [0, 200, 100, 200, 100, 600];

  static Future<void> bookingPattern() async {
    if (await Vibration.hasVibrator()) {
      await Vibration.vibrate(pattern: _bookingPattern);
    }
  }
}
