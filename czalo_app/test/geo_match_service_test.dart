import 'package:flutter_test/flutter_test.dart';
import 'package:czalo_app/models/app_lat_lng.dart';
import 'package:czalo_app/services/geo_match_service.dart';

void main() {
  group('GeoMatchService.distanceKm (Haversine)', () {
    test('same point → 0 km', () {
      final p = AppLatLng(lat: 21.0, lng: 105.5);
      expect(GeoMatchService.distanceKm(p, p), 0.0);
    });

    test('1 degree longitude at equator ≈ 111 km', () {
      final a = AppLatLng(lat: 0, lng: 0);
      final b = AppLatLng(lat: 0, lng: 1);
      expect(GeoMatchService.distanceKm(a, b), closeTo(111.32, 0.5));
    });

    test('Hòa Lạc to Hà Nội center ≈ 33 km', () {
      final hoaLac = AppLatLng(lat: 21.0067, lng: 105.5231);
      final haNoi = AppLatLng(lat: 21.0285, lng: 105.8542);
      expect(GeoMatchService.distanceKm(hoaLac, haNoi), closeTo(33.0, 2.0));
    });

    test('distance is symmetric', () {
      final a = AppLatLng(lat: 21.0, lng: 105.5);
      final b = AppLatLng(lat: 21.5, lng: 106.0);
      expect(
        GeoMatchService.distanceKm(a, b),
        closeTo(GeoMatchService.distanceKm(b, a), 0.001),
      );
    });

    test('within 5 km radius check', () {
      final center = AppLatLng(lat: 21.0, lng: 105.5);
      final nearby = AppLatLng(lat: 21.01, lng: 105.51); // ~1.5 km
      final far = AppLatLng(lat: 21.1, lng: 105.6);     // ~13 km
      expect(GeoMatchService.distanceKm(center, nearby) <= 5.0, isTrue);
      expect(GeoMatchService.distanceKm(center, far) <= 5.0, isFalse);
    });
  });
}
