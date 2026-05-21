import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../theme/cz_colors.dart';
import '../../theme/cz_typography.dart';
import '../../store/app_providers.dart';

class ReplyScreen extends ConsumerStatefulWidget {
  const ReplyScreen({super.key});

  @override
  ConsumerState<ReplyScreen> createState() => _ReplyScreenState();
}

class _ReplyScreenState extends ConsumerState<ReplyScreen> {
  final _ctrl = TextEditingController();
  bool _sent = false;
  String _sentText = '';

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  void _onSend() {
    final text = _ctrl.text.trim();
    if (text.isEmpty) return;
    setState(() {
      _sent = true;
      _sentText = text;
    });
    Future.delayed(const Duration(milliseconds: 900), () {
      if (mounted) context.pop();
    });
  }

  void _setQuickReply(String text) {
    _ctrl.text = text;
    setState(() {});
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(appProvider);
    final msg = state.replyTo;
    final sender = msg?.sender ?? 'Người dùng';
    final group = msg?.group ?? '';
    final msgText = msg?.text ?? '';

    return Scaffold(
      backgroundColor: CzColors.bg,
      appBar: AppBar(
        backgroundColor: CzColors.card,
        elevation: 0.5,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new_rounded,
              size: 18, color: CzColors.textPrimary),
          onPressed: () => context.pop(),
        ),
        title: Row(
          children: [
            // Avatar circle
            Container(
              width: 36,
              height: 36,
              decoration: BoxDecoration(
                color: CzColors.accent.withValues(alpha: 0.15),
                shape: BoxShape.circle,
              ),
              child: Center(
                child: Text(
                  sender.isNotEmpty ? sender[0] : '?',
                  style: CzText.body(
                      size: 15,
                      color: CzColors.accent,
                      weight: FontWeight.w700),
                ),
              ),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(sender,
                      style: CzText.body(
                          size: 14, weight: FontWeight.w700),
                      overflow: TextOverflow.ellipsis),
                  if (group.isNotEmpty)
                    Text(group,
                        style: CzText.body(
                            size: 11,
                            color: CzColors.accent,
                            weight: FontWeight.w700),
                        overflow: TextOverflow.ellipsis),
                ],
              ),
            ),
          ],
        ),
      ),
      body: Column(
        children: [
          // Message list
          Expanded(
            child: ListView(
              padding: const EdgeInsets.all(16),
              children: [
                // Their bubble
                Align(
                  alignment: Alignment.centerLeft,
                  child: ConstrainedBox(
                    constraints: BoxConstraints(
                      maxWidth:
                          MediaQuery.of(context).size.width * 0.75,
                    ),
                    child: Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: CzColors.card,
                        borderRadius: const BorderRadius.only(
                          topLeft: CzRadius.md,
                          topRight: CzRadius.md,
                          bottomRight: CzRadius.md,
                          bottomLeft: Radius.circular(2),
                        ),
                        boxShadow: CzShadows.card,
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(msgText,
                              style: CzText.body(size: 14)),
                          const SizedBox(height: 4),
                          Text('vừa xong',
                              style: CzText.body(
                                  size: 10, color: CzColors.muted)),
                        ],
                      ),
                    ),
                  ),
                ),
                // Sent bubble
                if (_sent) ...[
                  const SizedBox(height: 8),
                  Align(
                    alignment: Alignment.centerRight,
                    child: ConstrainedBox(
                      constraints: BoxConstraints(
                        maxWidth:
                            MediaQuery.of(context).size.width * 0.75,
                      ),
                      child: Container(
                        padding: const EdgeInsets.all(12),
                        decoration: const BoxDecoration(
                          color: CzColors.accent,
                          borderRadius: BorderRadius.only(
                            topLeft: CzRadius.md,
                            topRight: CzRadius.md,
                            bottomLeft: CzRadius.md,
                            bottomRight: Radius.circular(2),
                          ),
                        ),
                        child: Text(_sentText,
                            style: CzText.body(
                                size: 14, color: Colors.white)),
                      ),
                    ),
                  ),
                ],
              ],
            ),
          ),

          // Quick replies
          if (!_sent)
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              padding:
                  const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
              child: Row(
                children: quickReplies.map((r) {
                  return Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: GestureDetector(
                      onTap: () => _setQuickReply(r),
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 12, vertical: 6),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: CzRadius.fullBr,
                          border: Border.all(color: CzColors.accent),
                        ),
                        child: Text(r,
                            style: CzText.body(
                                size: 12,
                                color: CzColors.accent,
                                weight: FontWeight.w600)),
                      ),
                    ),
                  );
                }).toList(),
              ),
            ),

          // Composer
          Container(
            padding:
                const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
            decoration: BoxDecoration(
              color: CzColors.card,
              border: Border(
                  top: BorderSide(color: CzColors.line)),
            ),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Expanded(
                  child: TextField(
                    controller: _ctrl,
                    maxLines: 4,
                    minLines: 1,
                    keyboardType: TextInputType.multiline,
                    style: CzText.body(size: 14),
                    onChanged: (_) => setState(() {}),
                    decoration: InputDecoration(
                      hintText: 'Nhập tin nhắn...',
                      hintStyle: CzText.body(
                          size: 14, color: CzColors.faint),
                      border: InputBorder.none,
                      focusedBorder: InputBorder.none,
                      enabledBorder: InputBorder.none,
                      isDense: true,
                      contentPadding: EdgeInsets.zero,
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                AnimatedContainer(
                  duration: const Duration(milliseconds: 200),
                  width: 44,
                  height: 44,
                  decoration: BoxDecoration(
                    color: _ctrl.text.trim().isNotEmpty
                        ? CzColors.accent
                        : CzColors.faint,
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: IconButton(
                    padding: EdgeInsets.zero,
                    icon: const Icon(Icons.send_rounded,
                        color: Colors.white, size: 20),
                    onPressed:
                        _ctrl.text.trim().isNotEmpty ? _onSend : null,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
