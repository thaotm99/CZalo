import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'services/alert_service.dart';
import 'services/foreground_task_service.dart';
import 'services/gemini_service.dart';
import 'router/app_router.dart';
import 'store/app_providers.dart';
import 'theme/cz_theme.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  ForegroundTaskService.init();
  await AlertService.init();
  await GeminiService.init();
  runApp(const ProviderScope(child: CzaloApp()));
}

class CzaloApp extends ConsumerStatefulWidget {
  const CzaloApp({super.key});

  @override
  ConsumerState<CzaloApp> createState() => _CzaloAppState();
}

class _CzaloAppState extends ConsumerState<CzaloApp> {
  @override
  void initState() {
    super.initState();
    // Boot: load persisted state from SharedPreferences
    ref.read(appProvider.notifier).boot();
  }

  @override
  Widget build(BuildContext context) {
    final router = ref.watch(routerProvider);
    return MaterialApp.router(
      title: 'CZalo',
      debugShowCheckedModeBanner: false,
      theme: buildCzTheme(),
      routerConfig: router,
    );
  }
}
