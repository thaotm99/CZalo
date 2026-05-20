import 'package:flutter_test/flutter_test.dart';
import 'package:czalo_app/main.dart';

void main() {
  testWidgets('App renders without crashing', (WidgetTester tester) async {
    await tester.pumpWidget(const CzaloApp(startAtHome: false));
    expect(find.text('Thiết lập tuyến'), findsOneWidget);
  });
}
