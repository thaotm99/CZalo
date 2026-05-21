import 'package:flutter/material.dart';
import '../store/app_state.dart';
import '../theme/cz_colors.dart';

class VoiceIndicator extends StatefulWidget {
  final VoiceStyle style;
  final bool playing;
  final Color color;

  const VoiceIndicator({
    super.key,
    this.style = VoiceStyle.waveform,
    this.playing = true,
    this.color = CzColors.accent,
  });

  @override
  State<VoiceIndicator> createState() => _VoiceIndicatorState();
}

class _VoiceIndicatorState extends State<VoiceIndicator>
    with TickerProviderStateMixin {
  late List<AnimationController> _controllers;
  late List<Animation<double>> _animations;

  @override
  void initState() {
    super.initState();
    _buildAnimations();
  }

  @override
  void didUpdateWidget(VoiceIndicator old) {
    super.didUpdateWidget(old);
    if (old.style != widget.style) {
      _disposeAnimations();
      _buildAnimations();
    }
    for (final c in _controllers) {
      widget.playing ? c.repeat(reverse: true) : c.stop();
    }
  }

  void _buildAnimations() {
    final count = widget.style == VoiceStyle.waveform ? 7
        : widget.style == VoiceStyle.pulse ? 3
        : 3;

    _controllers = List.generate(count, (i) => AnimationController(
      vsync: this,
      duration: Duration(milliseconds: widget.style == VoiceStyle.waveform ? 900
          : widget.style == VoiceStyle.pulse ? 1000
          : 1200),
    ));

    _animations = _controllers.map((c) => CurvedAnimation(
      parent: c, curve: Curves.easeInOut,
    )).toList();

    if (widget.playing) {
      for (var i = 0; i < _controllers.length; i++) {
        final delay = widget.style == VoiceStyle.waveform ? i * 80
            : widget.style == VoiceStyle.pulse ? i * 150
            : i * 250;
        Future.delayed(Duration(milliseconds: delay), () {
          if (mounted) _controllers[i].repeat(reverse: true);
        });
      }
    }
  }

  void _disposeAnimations() {
    for (final c in _controllers) {
      c.dispose();
    }
  }

  @override
  void dispose() {
    _disposeAnimations();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return switch (widget.style) {
      VoiceStyle.waveform => _buildWaveform(),
      VoiceStyle.pulse    => _buildPulse(),
      VoiceStyle.speaker  => _buildSpeaker(),
    };
  }

  Widget _buildWaveform() {
    // 7 bars: heights alternate [6,8,11,14,11,8,6] px base → animate to [18,22,16,22,16,22,18]
    const minH = [6.0, 8.0, 10.0, 14.0, 10.0, 8.0, 6.0];
    const maxH = [18.0, 22.0, 16.0, 22.0, 16.0, 22.0, 18.0];
    return SizedBox(
      height: 22,
      child: Row(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.center,
        children: List.generate(7, (i) {
          return AnimatedBuilder(
            animation: _animations[i],
            builder: (_, __) {
              final h = minH[i] + (maxH[i] - minH[i]) * _animations[i].value;
              return Container(
                width: 3,
                height: h,
                margin: const EdgeInsets.symmetric(horizontal: 1.5),
                decoration: BoxDecoration(
                  color: widget.color,
                  borderRadius: CzRadius.fullBr,
                ),
              );
            },
          );
        }),
      ),
    );
  }

  Widget _buildPulse() {
    return SizedBox(
      height: 22,
      child: Row(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.center,
        children: List.generate(3, (i) {
          return AnimatedBuilder(
            animation: _animations[i],
            builder: (_, __) {
              final scale = 1.0 + _animations[i].value * 0.5;
              final opacity = 1.0 - _animations[i].value * 0.7;
              return Container(
                margin: const EdgeInsets.symmetric(horizontal: 3),
                child: Transform.scale(
                  scale: scale,
                  child: Opacity(
                    opacity: opacity.clamp(0.3, 1.0),
                    child: Container(
                      width: 7, height: 7,
                      decoration: BoxDecoration(
                        color: widget.color,
                        shape: BoxShape.circle,
                      ),
                    ),
                  ),
                ),
              );
            },
          );
        }),
      ),
    );
  }

  Widget _buildSpeaker() {
    return SizedBox(
      height: 22,
      child: Row(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          Icon(Icons.volume_up_rounded, size: 16, color: widget.color),
          const SizedBox(width: 4),
          ...List.generate(3, (i) {
            return AnimatedBuilder(
              animation: _animations[i],
              builder: (_, __) {
                final opacity = (1.0 - _animations[i].value * 0.8).clamp(0.2, 1.0);
                final scale = 1.0 + _animations[i].value * 0.6;
                return Transform.scale(
                  scale: scale,
                  child: Opacity(
                    opacity: opacity,
                    child: Container(
                      width: 6 + i * 2.0, height: 6 + i * 2.0,
                      margin: const EdgeInsets.symmetric(horizontal: 1),
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        border: Border.all(color: widget.color, width: 1.5),
                      ),
                    ),
                  ),
                );
              },
            );
          }),
        ],
      ),
    );
  }
}

