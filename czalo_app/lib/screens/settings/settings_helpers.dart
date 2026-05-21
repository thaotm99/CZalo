part of 'settings_screen.dart';

// ── Row Toggle ─────────────────────────────────────────────────────────────

class _RowToggle extends StatelessWidget {
  final IconData icon;
  final Color iconBg;
  final Color iconColor;
  final String title;
  final String? sub;
  final bool value;
  final ValueChanged<bool> onChanged;

  const _RowToggle({
    required this.icon,
    required this.iconBg,
    required this.iconColor,
    required this.title,
    this.sub,
    required this.value,
    required this.onChanged,
  });

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Container(
          width: 36,
          height: 36,
          decoration: BoxDecoration(
            color: iconBg,
            borderRadius: BorderRadius.circular(10),
          ),
          child: Icon(icon, size: 18, color: iconColor),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(title,
                  style: CzText.body(size: 14, weight: FontWeight.w700)),
              if (sub != null)
                Text(sub!,
                    style: CzText.body(size: 12, color: CzColors.muted)),
            ],
          ),
        ),
        Switch(
          value: value,
          onChanged: onChanged,
          activeThumbColor: CzColors.accent,
          activeTrackColor: CzColors.accent.withValues(alpha: 0.4),
        ),
      ],
    );
  }
}

// ── Keyword Editor ─────────────────────────────────────────────────────────

class _KeywordEditor extends StatefulWidget {
  final List<String> keywords;
  final Future<void> Function(String) onAdd;
  final Future<void> Function(String) onRemove;
  final TagChipVariant variant;
  final List<String> suggestions;

  const _KeywordEditor({
    required this.keywords,
    required this.onAdd,
    required this.onRemove,
    required this.variant,
    required this.suggestions,
  });

  @override
  State<_KeywordEditor> createState() => _KeywordEditorState();
}

class _KeywordEditorState extends State<_KeywordEditor> {
  final _ctrl = TextEditingController();
  final _focus = FocusNode();

  @override
  void dispose() {
    _ctrl.dispose();
    _focus.dispose();
    super.dispose();
  }

  void _submit() {
    final kw = _ctrl.text.trim();
    if (kw.isNotEmpty) {
      widget.onAdd(kw);
      _ctrl.clear();
    }
  }

  void _onKey(KeyEvent e) {
    if (e is KeyDownEvent) {
      if (e.logicalKey.keyLabel == 'Backspace' && _ctrl.text.isEmpty &&
          widget.keywords.isNotEmpty) {
        widget.onRemove(widget.keywords.last);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        if (widget.keywords.isNotEmpty) ...[
          Wrap(
            spacing: 6,
            runSpacing: 6,
            children: widget.keywords
                .map((kw) => TagChip(
                      label: kw,
                      variant: widget.variant,
                      onRemove: () => widget.onRemove(kw),
                    ))
                .toList(),
          ),
          const SizedBox(height: 8),
        ],
        KeyboardListener(
          focusNode: FocusNode(),
          onKeyEvent: _onKey,
          child: Container(
            decoration: BoxDecoration(
              color: CzColors.bg,
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: CzColors.line),
            ),
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 2),
            child: Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _ctrl,
                    focusNode: _focus,
                    style: CzText.body(size: 13),
                    decoration: InputDecoration(
                      hintText: 'Thêm từ khoá...',
                      hintStyle: CzText.body(size: 13, color: CzColors.faint),
                      border: InputBorder.none,
                      focusedBorder: InputBorder.none,
                      enabledBorder: InputBorder.none,
                      isDense: true,
                      contentPadding: EdgeInsets.zero,
                    ),
                    onSubmitted: (_) => _submit(),
                  ),
                ),
                GestureDetector(
                  onTap: _submit,
                  child: Container(
                    padding: const EdgeInsets.all(4),
                    child: Icon(Icons.add_circle_rounded,
                        size: 20, color: CzColors.accent),
                  ),
                ),
              ],
            ),
          ),
        ),
        if (widget.suggestions.isNotEmpty) ...[
          const SizedBox(height: 8),
          Wrap(
            spacing: 6,
            runSpacing: 6,
            children: widget.suggestions
                .where((s) => !widget.keywords.contains(s))
                .map((s) => GestureDetector(
                      onTap: () => widget.onAdd(s),
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 10, vertical: 5),
                        decoration: BoxDecoration(
                          color: CzColors.bg,
                          borderRadius: CzRadius.fullBr,
                          border: Border.all(color: CzColors.line),
                        ),
                        child: Text(s,
                            style: CzText.body(
                                size: 12, color: CzColors.muted)),
                      ),
                    ))
                .toList(),
          ),
        ],
      ],
    );
  }
}

// ── Slider Row ─────────────────────────────────────────────────────────────

class _SliderRow extends StatelessWidget {
  final String label;
  final double value;
  final double min;
  final double max;
  final int divisions;
  final String Function(double) format;
  final ValueChanged<double> onChanged;

  const _SliderRow({
    required this.label,
    required this.value,
    required this.min,
    required this.max,
    required this.divisions,
    required this.format,
    required this.onChanged,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Text(label,
                style: CzText.body(size: 13, weight: FontWeight.w600)),
            const Spacer(),
            Text(format(value),
                style: CzText.body(
                    size: 13,
                    color: CzColors.accent,
                    weight: FontWeight.w700)),
          ],
        ),
        SliderTheme(
          data: SliderTheme.of(context).copyWith(
            trackHeight: 3,
            thumbShape:
                const RoundSliderThumbShape(enabledThumbRadius: 7),
          ),
          child: Slider(
            value: value,
            min: min,
            max: max,
            divisions: divisions,
            activeColor: CzColors.accent,
            inactiveColor: CzColors.accent.withValues(alpha: 0.15),
            onChanged: onChanged,
          ),
        ),
      ],
    );
  }
}

// ── Segment Row ────────────────────────────────────────────────────────────

class _SegmentRow extends StatelessWidget {
  final String label;
  final List<String> options;
  final int selected;
  final ValueChanged<int> onChanged;
  final Widget? preview;

  const _SegmentRow({
    required this.label,
    required this.options,
    required this.selected,
    required this.onChanged,
    this.preview,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: CzText.body(size: 13, weight: FontWeight.w600)),
        const SizedBox(height: 8),
        Row(
          children: List.generate(options.length, (i) {
            final isSelected = i == selected;
            return Expanded(
              child: GestureDetector(
                onTap: () => onChanged(i),
                child: Container(
                  padding: const EdgeInsets.symmetric(vertical: 8),
                  decoration: BoxDecoration(
                    color: isSelected ? CzColors.accent : Colors.white,
                    border: Border.all(color: CzColors.accent, width: 1),
                    borderRadius: BorderRadius.horizontal(
                      left: i == 0 ? CzRadius.sm : Radius.zero,
                      right: i == options.length - 1 ? CzRadius.sm : Radius.zero,
                    ),
                  ),
                  child: Center(
                    child: Text(
                      options[i],
                      style: CzText.body(
                        size: 13,
                        color: isSelected ? Colors.white : CzColors.textPrimary,
                        weight: FontWeight.w600,
                      ),
                    ),
                  ),
                ),
              ),
            );
          }),
        ),
        if (preview != null) ...[
          const SizedBox(height: 12),
          Center(child: preview!),
        ],
      ],
    );
  }
}

// ── Reply Template Card ────────────────────────────────────────────────────

class _ReplyTemplateCard extends StatefulWidget {
  final AppState state;
  final AppNotifier notifier;

  const _ReplyTemplateCard({required this.state, required this.notifier});

  @override
  State<_ReplyTemplateCard> createState() => _ReplyTemplateCardState();
}

class _ReplyTemplateCardState extends State<_ReplyTemplateCard> {
  late TextEditingController _ctrl;
  Timer? _debounce;

  static const _presets = [
    'Ok, em nhận',
    'Còn xe ạ, anh/chị inbox em',
    'Em nhận cuốc này, lát em ib',
  ];

  @override
  void initState() {
    super.initState();
    _ctrl = TextEditingController(text: widget.state.autoReplyTemplate);
  }

  @override
  void didUpdateWidget(_ReplyTemplateCard old) {
    super.didUpdateWidget(old);
    // Sync if template changed externally (preset tap)
    if (widget.state.autoReplyTemplate != _ctrl.text &&
        _debounce?.isActive != true) {
      _ctrl.text = widget.state.autoReplyTemplate;
    }
  }

  @override
  void dispose() {
    _debounce?.cancel();
    _ctrl.dispose();
    super.dispose();
  }

  void _onTextChanged(String v) {
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 500), () {
      widget.notifier.setAutoReplyTemplate(v);
    });
  }

  void _selectPreset(String p) {
    _ctrl.text = p;
    widget.notifier.setAutoReplyTemplate(p);
  }

  @override
  Widget build(BuildContext context) {
    final current = widget.state.autoReplyTemplate;
    return CzCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Gửi tự động qua Zalo khi nhận cuốc',
              style: CzText.body(size: 12, color: CzColors.muted)),
          const SizedBox(height: 8),
          TextField(
            controller: _ctrl,
            maxLines: 3,
            maxLength: 200,
            style: CzText.body(size: 14),
            decoration: InputDecoration(
              border: OutlineInputBorder(
                borderRadius: BorderRadius.circular(11),
                borderSide: BorderSide(color: CzColors.line),
              ),
              focusedBorder: OutlineInputBorder(
                borderRadius: BorderRadius.circular(11),
                borderSide:
                    const BorderSide(color: CzColors.accent, width: 1.5),
              ),
              contentPadding: const EdgeInsets.all(12),
              counterStyle: CzText.body(size: 11, color: CzColors.faint),
            ),
            onChanged: _onTextChanged,
          ),
          const SizedBox(height: 8),
          Wrap(
            spacing: 8,
            runSpacing: 6,
            children: _presets.map((p) {
              final isSelected = current == p;
              return GestureDetector(
                onTap: () => _selectPreset(p),
                child: Container(
                  padding: const EdgeInsets.symmetric(
                      horizontal: 12, vertical: 6),
                  decoration: BoxDecoration(
                    color: isSelected ? CzColors.accent : Colors.white,
                    borderRadius: CzRadius.fullBr,
                    border: Border.all(
                        color: CzColors.accent,
                        width: isSelected ? 0 : 1),
                  ),
                  child: Text(
                    p,
                    style: CzText.body(
                      size: 12,
                      color: isSelected ? Colors.white : CzColors.accent,
                      weight: FontWeight.w600,
                    ),
                  ),
                ),
              );
            }).toList(),
          ),
          const SizedBox(height: 12),
          const Divider(height: 1),
          const SizedBox(height: 12),
          _RowToggle(
            icon: Icons.bolt_rounded,
            iconBg: CzColors.warning.withValues(alpha: 0.1),
            iconColor: CzColors.warning,
            title: 'Tự động nhận khi khớp',
            sub: 'Gửi mẫu ngay khi có cuốc khớp',
            value: widget.state.autoAccept,
            onChanged: widget.notifier.setAutoAccept,
          ),
        ],
      ),
    );
  }
}

// ── Voice Card ─────────────────────────────────────────────────────────────

class _VoiceCard extends StatefulWidget {
  final AppState state;
  final AppNotifier notifier;

  const _VoiceCard({required this.state, required this.notifier});

  @override
  State<_VoiceCard> createState() => _VoiceCardState();
}

class _VoiceCardState extends State<_VoiceCard> {
  late int _selectedStyle;

  @override
  void initState() {
    super.initState();
    _selectedStyle = widget.state.voiceStyle.index;
  }

  @override
  void didUpdateWidget(_VoiceCard old) {
    super.didUpdateWidget(old);
    if (widget.state.voiceStyle.index != _selectedStyle) {
      setState(() => _selectedStyle = widget.state.voiceStyle.index);
    }
  }

  @override
  Widget build(BuildContext context) {
    return CzCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _RowToggle(
            icon: Icons.volume_up_rounded,
            iconBg: CzColors.accent.withValues(alpha: 0.1),
            iconColor: CzColors.accent,
            title: 'Đọc thông báo cuốc',
            value: widget.state.voiceOn,
            onChanged: widget.notifier.setVoiceOn,
          ),
          const Divider(height: 20),
          _SliderRow(
            label: 'Tốc độ đọc',
            value: widget.state.speed,
            min: 0.5,
            max: 2.0,
            divisions: 15,
            format: (v) => '${v.toStringAsFixed(1)}x',
            onChanged: widget.notifier.setSpeed,
          ),
          const Divider(height: 20),
          _SegmentRow(
            label: 'Kiểu visual',
            options: const ['Sóng', 'Chấm', 'Loa'],
            selected: _selectedStyle,
            onChanged: (i) {
              setState(() => _selectedStyle = i);
              widget.notifier.setVoiceStyle(VoiceStyle.values[i]);
            },
            preview: VoiceIndicator(
              style: VoiceStyle.values[_selectedStyle],
              playing: true,
              color: CzColors.accent,
            ),
          ),
        ],
      ),
    );
  }
}

// ── Notice Card ────────────────────────────────────────────────────────────

class _NoticeCard extends StatefulWidget {
  final AppState state;
  final AppNotifier notifier;

  const _NoticeCard({required this.state, required this.notifier});

  @override
  State<_NoticeCard> createState() => _NoticeCardState();
}

class _NoticeCardState extends State<_NoticeCard> {
  late int _selectedNotice;

  @override
  void initState() {
    super.initState();
    _selectedNotice = widget.state.noticeStyle.index;
  }

  @override
  void didUpdateWidget(_NoticeCard old) {
    super.didUpdateWidget(old);
    if (widget.state.noticeStyle.index != _selectedNotice) {
      setState(() => _selectedNotice = widget.state.noticeStyle.index);
    }
  }

  @override
  Widget build(BuildContext context) {
    return CzCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _SegmentRow(
            label: 'Kiểu thông báo',
            options: const ['Trên', 'Giữa', 'Dưới'],
            selected: _selectedNotice,
            onChanged: (i) {
              setState(() => _selectedNotice = i);
              widget.notifier.setNoticeStyle(NoticeStyle.values[i]);
            },
          ),
          const Divider(height: 20),
          _SliderRow(
            label: 'Thời gian hiện',
            value: widget.state.noticeDuration.toDouble(),
            min: 5,
            max: 60,
            divisions: 11,
            format: (v) => '${v.round()}s',
            onChanged: (v) => widget.notifier.setNoticeDuration(v.round()),
          ),
          const Divider(height: 20),
          _SliderRow(
            label: 'Cỡ chữ thông báo',
            value: widget.state.fontSize.toDouble(),
            min: 12,
            max: 20,
            divisions: 8,
            format: (v) => '${v.round()}pt',
            onChanged: (v) => widget.notifier.setFontSize(v.round()),
          ),
        ],
      ),
    );
  }
}
