import 'dart:async';
import 'package:flutter/material.dart';
import '../models/driver_route.dart';
import '../models/zalo_message.dart';
import '../services/filter_pipeline_service.dart';
import '../services/foreground_task_service.dart';
import '../services/notification_bridge_service.dart';
import '../services/permission_service.dart';
import 'accessibility_consent_screen.dart';
import 'setup_screen.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> with WidgetsBindingObserver {
  bool _nlsGranted = false;
  bool _a11yEnabled = false;
  DriverRoute? _route;
  StreamSubscription<ZaloMessage>? _msgSub;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _msgSub = NotificationBridgeService.messageStream.listen(
      (msg) => FilterPipelineService.process(msg),
      onError: (e) => debugPrint('[NLS] stream error: $e'),
      cancelOnError: false,
    );
    _refresh();
  }

  @override
  void dispose() {
    _msgSub?.cancel();
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) _refresh();
  }

  Future<void> _refresh() async {
    final granted = await PermissionService.isNotificationListenerGranted();
    final a11y = await PermissionService.isAccessibilityServiceEnabled();
    final route = await DriverRoute.load();
    if (granted) {
      await ForegroundTaskService.startIfNeeded();
    } else {
      await ForegroundTaskService.stop();
    }
    if (mounted) {
      setState(() {
        _nlsGranted = granted;
        _a11yEnabled = a11y;
        _route = route;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Czalo')),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            _StatusCard(granted: _nlsGranted),
            const SizedBox(height: 12),
            _FallbackCard(
              enabled: _a11yEnabled,
              onTap: () async {
                await Navigator.of(context).push(
                  MaterialPageRoute(builder: (_) => const AccessibilityConsentScreen()),
                );
                _refresh();
              },
            ),
            const SizedBox(height: 12),
            if (_route != null) _RouteCard(route: _route!),
            const Spacer(),
            OutlinedButton(
              onPressed: () => Navigator.of(context).pushReplacement(
                MaterialPageRoute(builder: (_) => const SetupScreen()),
              ),
              child: const Text('Đổi tuyến'),
            ),
          ],
        ),
      ),
    );
  }
}

class _StatusCard extends StatelessWidget {
  final bool granted;
  const _StatusCard({required this.granted});

  @override
  Widget build(BuildContext context) {
    return Card(
      color: granted ? Colors.green.shade50 : Colors.red.shade50,
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Row(
          children: [
            Icon(granted ? Icons.hearing : Icons.hearing_disabled,
                color: granted ? Colors.green : Colors.red, size: 32),
            const SizedBox(width: 16),
            Expanded(
              child: Text(
                granted ? 'Đang lắng nghe Zalo...' : 'Chưa cấp quyền — nhấn Đổi tuyến để cấp',
                style: TextStyle(fontSize: 15, color: granted ? Colors.green.shade800 : Colors.red.shade800),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _FallbackCard extends StatelessWidget {
  final bool enabled;
  final VoidCallback onTap;
  const _FallbackCard({required this.enabled, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return Card(
      color: enabled ? Colors.blue.shade50 : Colors.grey.shade100,
      child: InkWell(
        onTap: enabled ? null : onTap,
        borderRadius: BorderRadius.circular(8),
        child: Padding(
          padding: const EdgeInsets.all(12),
          child: Row(
            children: [
              Icon(
                enabled ? Icons.accessibility_new_rounded : Icons.accessibility_outlined,
                color: enabled ? Colors.blue : Colors.grey,
                size: 24,
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Text(
                  enabled
                      ? 'Fallback: Đang hoạt động'
                      : 'Fallback: Chưa bật — nhấn để bật khi Zalo tắt preview',
                  style: TextStyle(
                    fontSize: 13,
                    color: enabled ? Colors.blue.shade800 : Colors.grey.shade700,
                  ),
                ),
              ),
              if (!enabled) const Icon(Icons.chevron_right, color: Colors.grey, size: 18),
            ],
          ),
        ),
      ),
    );
  }
}

class _RouteCard extends StatelessWidget {
  final DriverRoute route;
  const _RouteCard({required this.route});

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('Tuyến hiện tại', style: TextStyle(fontWeight: FontWeight.bold)),
            const SizedBox(height: 8),
            Text('${route.pickupText}  →  ${route.dropoffText}', style: const TextStyle(fontSize: 16)),
          ],
        ),
      ),
    );
  }
}
