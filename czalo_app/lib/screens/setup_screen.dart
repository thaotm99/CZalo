import 'package:flutter/material.dart';
import '../models/driver_route.dart';
import '../services/goong_geocoding_service.dart';
import '../services/permission_service.dart';
import '../utils/abbreviation_normalizer.dart';
import 'home_screen.dart';

// Phase 2 implements full setup flow with permission guidance.
class SetupScreen extends StatefulWidget {
  const SetupScreen({super.key});

  @override
  State<SetupScreen> createState() => _SetupScreenState();
}

class _SetupScreenState extends State<SetupScreen> {
  final _pickupCtrl = TextEditingController();
  final _dropoffCtrl = TextEditingController();
  final _formKey = GlobalKey<FormState>();
  bool _saving = false;

  @override
  void dispose() {
    _pickupCtrl.dispose();
    _dropoffCtrl.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _saving = true);

    final pickupText = _pickupCtrl.text.trim();
    final dropoffText = _dropoffCtrl.text.trim();
    // Geocode once at setup — coords cached in SharedPreferences for Phase 6 radius check
    final pickupCoord = await GoongGeocodingService.geocode(
      AbbreviationNormalizer.normalize(pickupText),
    );
    final dropoffCoord = await GoongGeocodingService.geocode(
      AbbreviationNormalizer.normalize(dropoffText),
    );
    await DriverRoute.save(DriverRoute(
      pickupText: pickupText,
      dropoffText: dropoffText,
      pickupLat: pickupCoord?.lat,
      pickupLng: pickupCoord?.lng,
      dropoffLat: dropoffCoord?.lat,
      dropoffLng: dropoffCoord?.lng,
    ));

    final granted = await PermissionService.isNotificationListenerGranted();
    if (!granted && mounted) {
      await _showPermissionDialog();
    }

    if (mounted) {
      Navigator.of(context).pushReplacement(
        MaterialPageRoute(builder: (_) => const HomeScreen()),
      );
    }
  }

  Future<void> _showPermissionDialog() async {
    return showDialog(
      context: context,
      barrierDismissible: false,
      builder: (ctx) => AlertDialog(
        title: const Text('Cần cấp quyền'),
        content: const Text(
          'Vào Cài đặt → Ứng dụng có quyền truy cập thông báo → bật Czalo.\n\n'
          'Quyền này cho phép app đọc tin nhắn Zalo để lọc khách đặt xe.',
        ),
        actions: [
          TextButton(
            onPressed: () {
              Navigator.pop(ctx);
              PermissionService.openNotificationListenerSettings();
            },
            child: const Text('Mở Cài đặt'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Thiết lập tuyến')),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const Text('Nhập tuyến xe bạn chạy', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
              const SizedBox(height: 24),
              TextFormField(
                controller: _pickupCtrl,
                decoration: const InputDecoration(labelText: 'Điểm đón', hintText: 'VD: Hòa Lạc', border: OutlineInputBorder()),
                validator: (v) => (v == null || v.trim().isEmpty) ? 'Vui lòng nhập điểm đón' : null,
              ),
              const SizedBox(height: 16),
              TextFormField(
                controller: _dropoffCtrl,
                decoration: const InputDecoration(labelText: 'Điểm trả', hintText: 'VD: Hà Nội', border: OutlineInputBorder()),
                validator: (v) => (v == null || v.trim().isEmpty) ? 'Vui lòng nhập điểm trả' : null,
              ),
              const SizedBox(height: 32),
              ElevatedButton(
                onPressed: _saving ? null : _save,
                style: ElevatedButton.styleFrom(padding: const EdgeInsets.symmetric(vertical: 16)),
                child: _saving
                    ? const CircularProgressIndicator()
                    : const Text('Bắt đầu lắng nghe', style: TextStyle(fontSize: 16)),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
