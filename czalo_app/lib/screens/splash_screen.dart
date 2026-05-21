import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../theme/cz_colors.dart';
import '../theme/cz_typography.dart';
import '../components/cz_logo.dart';
import '../store/app_providers.dart';

class SplashScreen extends ConsumerStatefulWidget {
  const SplashScreen({super.key});

  @override
  ConsumerState<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends ConsumerState<SplashScreen>
    with TickerProviderStateMixin {
  late final AnimationController _logoCtrl;
  late final Animation<double> _logoScale;

  late final List<AnimationController> _rippleCtls;
  late final List<Animation<double>> _rippleScales;
  late final List<Animation<double>> _rippleOpacities;

  @override
  void initState() {
    super.initState();
    _setupLogoAnimation();
    _setupRippleAnimations();
    _boot();
  }

  void _setupLogoAnimation() {
    _logoCtrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 600),
    );
    // scale from 0.85 → 1.04 → 1.0 (bounce-in)
    _logoScale = TweenSequence([
      TweenSequenceItem(
        tween: Tween(begin: 0.85, end: 1.04)
            .chain(CurveTween(curve: Curves.easeOut)),
        weight: 70,
      ),
      TweenSequenceItem(
        tween: Tween(begin: 1.04, end: 1.0)
            .chain(CurveTween(curve: Curves.easeIn)),
        weight: 30,
      ),
    ]).animate(_logoCtrl);
    _logoCtrl.forward();
  }

  void _setupRippleAnimations() {
    _rippleCtls = List.generate(
      3,
      (_) => AnimationController(
        vsync: this,
        duration: const Duration(milliseconds: 2000),
      ),
    );
    _rippleScales = _rippleCtls
        .map((c) => Tween(begin: 0.6, end: 1.2).animate(
              CurvedAnimation(parent: c, curve: Curves.easeOut),
            ))
        .toList();
    _rippleOpacities = _rippleCtls
        .map((c) => Tween(begin: 0.8, end: 0.0).animate(
              CurvedAnimation(parent: c, curve: Curves.easeOut),
            ))
        .toList();

    // Stagger — 400ms between each ring
    for (var i = 0; i < 3; i++) {
      Future.delayed(Duration(milliseconds: i * 400), () {
        if (mounted) _rippleCtls[i].repeat();
      });
    }
  }

  Future<void> _boot() async {
    await ref.read(appProvider.notifier).boot();
    // GoRouter redirect handles navigation once booted=true
  }

  @override
  void dispose() {
    _logoCtrl.dispose();
    for (final c in _rippleCtls) {
      c.dispose();
    }
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            SizedBox(
              width: 380,
              height: 380,
              child: Stack(
                alignment: Alignment.center,
                children: [
                  // Ripple rings — staggered looping scale+fade
                  for (var i = 0; i < 3; i++)
                    AnimatedBuilder(
                      animation: _rippleCtls[i],
                      builder: (_, child) => Transform.scale(
                        scale: _rippleScales[i].value,
                        child: Opacity(
                          opacity: _rippleOpacities[i].value,
                          child: child,
                        ),
                      ),
                      child: Container(
                        width: 380,
                        height: 380,
                        decoration: BoxDecoration(
                          shape: BoxShape.rectangle,
                          borderRadius: BorderRadius.circular(190),
                          border: Border.all(
                            color: CzColors.accent.withValues(alpha: 0.16),
                            width: 2,
                          ),
                        ),
                      ),
                    ),
                  // Logo with bounce-in entry
                  ScaleTransition(
                    scale: _logoScale,
                    child: const CzLogo(size: 96),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            Text(
              'CZalo',
              style: CzText.display(size: 28, color: CzColors.textPrimary),
            ),
            const SizedBox(height: 6),
            Text(
              'Canh cuốc qua tin nhắn',
              style: CzText.body(size: 13, color: CzColors.muted),
            ),
          ],
        ),
      ),
    );
  }
}
