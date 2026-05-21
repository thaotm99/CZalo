import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:czalo_app/main.dart';

void main() {
  testWidgets('App renders without crashing', (tester) async {
    await tester.pumpWidget(const ProviderScope(child: CzaloApp()));
    // Pump past all staggered animation timers (splash screen uses ~400ms stagger × 3)
    await tester.pump(const Duration(milliseconds: 1500));
    expect(find.byType(CzaloApp), findsOneWidget);
  });
}
