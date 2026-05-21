import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class ApiKeyStore {
  static const _storage = FlutterSecureStorage();
  static const _goongKey = 'goong_api_key';
  static const _geminiKey = 'gemini_api_key';

  static Future<String?> getGoongKey() => _storage.read(key: _goongKey);
  static Future<void> setGoongKey(String key) =>
      _storage.write(key: _goongKey, value: key);

  static Future<String?> getGeminiKey() => _storage.read(key: _geminiKey);
  static Future<void> setGeminiKey(String key) =>
      _storage.write(key: _geminiKey, value: key);
}
