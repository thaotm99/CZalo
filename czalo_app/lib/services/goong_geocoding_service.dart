import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import '../models/app_lat_lng.dart';
import 'api_key_store.dart';

class GoongGeocodingService {
  static const _baseUrl = 'https://rsapi.goong.io/geocode';

  static Future<AppLatLng?> geocode(String address) async {
    final key = await ApiKeyStore.getGoongKey();
    if (key == null || key.isEmpty) return null;
    try {
      final uri = Uri.parse(
        '$_baseUrl?address=${Uri.encodeComponent(address)}&api_key=$key',
      );
      final resp = await http.get(uri).timeout(const Duration(seconds: 5));
      if (resp.statusCode != 200) return null;
      final data = jsonDecode(resp.body) as Map<String, dynamic>;
      final results = data['results'] as List?;
      if (results == null || results.isEmpty) return null;
      final loc = (results.first as Map)['geometry']['location'];
      return AppLatLng(
        lat: (loc['lat'] as num).toDouble(),
        lng: (loc['lng'] as num).toDouble(),
      );
    } catch (e) {
      debugPrint('[Goong] geocode error: $e');
      return null;
    }
  }
}
