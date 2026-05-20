import 'package:shared_preferences/shared_preferences.dart';
import 'app_lat_lng.dart';

class DriverRoute {
  final String pickupText;
  final String dropoffText;
  // lat/lng added in Phase 6 after Goong geocoding
  final double? pickupLat;
  final double? pickupLng;
  final double? dropoffLat;
  final double? dropoffLng;

  const DriverRoute({
    required this.pickupText,
    required this.dropoffText,
    this.pickupLat,
    this.pickupLng,
    this.dropoffLat,
    this.dropoffLng,
  });

  bool get isConfigured => pickupText.isNotEmpty && dropoffText.isNotEmpty;
  bool get hasCoordinates => pickupLat != null && dropoffLat != null;

  AppLatLng? get pickupCoord =>
      pickupLat != null && pickupLng != null ? AppLatLng(lat: pickupLat!, lng: pickupLng!) : null;
  AppLatLng? get dropoffCoord =>
      dropoffLat != null && dropoffLng != null ? AppLatLng(lat: dropoffLat!, lng: dropoffLng!) : null;

  static Future<void> save(DriverRoute route) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('pickup_text', route.pickupText);
    await prefs.setString('dropoff_text', route.dropoffText);
    if (route.pickupLat != null) await prefs.setDouble('pickup_lat', route.pickupLat!);
    if (route.pickupLng != null) await prefs.setDouble('pickup_lng', route.pickupLng!);
    if (route.dropoffLat != null) await prefs.setDouble('dropoff_lat', route.dropoffLat!);
    if (route.dropoffLng != null) await prefs.setDouble('dropoff_lng', route.dropoffLng!);
  }

  static Future<DriverRoute?> load() async {
    final prefs = await SharedPreferences.getInstance();
    final pickup = prefs.getString('pickup_text') ?? '';
    final dropoff = prefs.getString('dropoff_text') ?? '';
    if (pickup.isEmpty || dropoff.isEmpty) return null;
    return DriverRoute(
      pickupText: pickup,
      dropoffText: dropoff,
      pickupLat: prefs.getDouble('pickup_lat'),
      pickupLng: prefs.getDouble('pickup_lng'),
      dropoffLat: prefs.getDouble('dropoff_lat'),
      dropoffLng: prefs.getDouble('dropoff_lng'),
    );
  }
}
