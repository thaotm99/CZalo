import 'dart:math';
import '../models/app_lat_lng.dart';
import '../models/booking_extraction.dart';
import '../models/driver_route.dart';
import '../utils/abbreviation_normalizer.dart';
import 'goong_geocoding_service.dart';

class GeoMatchService {
  static const defaultRadiusKm = 5.0;

  static double distanceKm(AppLatLng a, AppLatLng b) {
    const r = 6371.0;
    final dLat = _rad(b.lat - a.lat);
    final dLng = _rad(b.lng - a.lng);
    final x = sin(dLat / 2) * sin(dLat / 2) +
        cos(_rad(a.lat)) * cos(_rad(b.lat)) * sin(dLng / 2) * sin(dLng / 2);
    return r * 2 * atan2(sqrt(x), sqrt(1 - x));
  }

  static Future<bool> isMatch({
    required BookingExtraction extraction,
    required DriverRoute driverRoute,
  }) async {
    final pickupNorm = AbbreviationNormalizer.normalize(extraction.pickupRaw);
    final dropoffNorm = AbbreviationNormalizer.normalize(extraction.dropoffRaw);

    final pickupCoord = await GoongGeocodingService.geocode(pickupNorm);
    final dropoffCoord = await GoongGeocodingService.geocode(dropoffNorm);

    if (pickupCoord == null || dropoffCoord == null || !driverRoute.hasCoordinates) {
      return _fuzzyTextMatch(pickupNorm, dropoffNorm, driverRoute);
    }

    final driverPickup = AppLatLng(lat: driverRoute.pickupLat!, lng: driverRoute.pickupLng!);
    final driverDropoff = AppLatLng(lat: driverRoute.dropoffLat!, lng: driverRoute.dropoffLng!);

    return distanceKm(pickupCoord, driverPickup) <= defaultRadiusKm &&
        distanceKm(dropoffCoord, driverDropoff) <= defaultRadiusKm;
  }

  static bool _fuzzyTextMatch(String pickup, String dropoff, DriverRoute route) {
    final msgText = '$pickup $dropoff'.toLowerCase();
    final rp = route.pickupText.toLowerCase();
    final rd = route.dropoffText.toLowerCase();
    // message must reference both driver's pickup and dropoff locations
    return msgText.contains(rp) && msgText.contains(rd);
  }

  static double _rad(double deg) => deg * pi / 180;
}
