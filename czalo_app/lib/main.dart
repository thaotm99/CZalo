import 'package:flutter/material.dart';
import 'models/driver_route.dart';
import 'screens/home_screen.dart';
import 'screens/setup_screen.dart';
import 'services/alert_service.dart';
import 'services/foreground_task_service.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  ForegroundTaskService.init();
  await AlertService.init();
  final route = await DriverRoute.load();
  runApp(CzaloApp(startAtHome: route?.isConfigured == true));
}

class CzaloApp extends StatelessWidget {
  final bool startAtHome;
  const CzaloApp({super.key, required this.startAtHome});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Czalo',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: Colors.teal),
        useMaterial3: true,
      ),
      home: startAtHome ? const HomeScreen() : const SetupScreen(),
    );
  }
}
