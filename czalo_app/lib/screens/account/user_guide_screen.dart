import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../theme/cz_colors.dart';
import '../../theme/cz_typography.dart';
import '../../components/cz_card.dart';
import '../../components/cz_section.dart';

class UserGuideScreen extends StatelessWidget {
  const UserGuideScreen({super.key});

  static const _steps = [
    _StepData(
      num: '1',
      title: 'Liên kết Zalo',
      desc: 'Vào Tài khoản → Liên kết Zalo → Quét mã',
      tip: 'Dùng Zalo Web hoặc thiết bị khác để quét',
    ),
    _StepData(
      num: '2',
      title: 'Cài từ khoá',
      desc: 'Cài đặt → Từ khoá lọc cuốc',
      tip: 'Thêm cả điểm đón và điểm trả',
    ),
    _StepData(
      num: '3',
      title: 'Bật lắng nghe',
      desc: 'Nhấn nút Canh me ở màn hình chính',
      tip: 'Cần cấp quyền Notification Listener',
    ),
    _StepData(
      num: '4',
      title: 'Nhận thông báo',
      desc: 'Thông báo hiện trên đầu màn hình, có giọng đọc',
      tip: 'Điều chỉnh kiểu thông báo trong Cài đặt',
    ),
    _StepData(
      num: '5',
      title: 'Trả lời tự động',
      desc: 'Nhấn Nhận cuốc để mở Zalo trả lời',
      tip: 'Có thể bật Tự động nhận trong Cài đặt',
    ),
    _StepData(
      num: '6',
      title: 'Xem lịch sử',
      desc: 'Tab Tin nhắn → Lịch sử',
      tip: 'Lọc theo ngày để xem chi tiết',
    ),
  ];

  static const _faqs = [
    _FaqData(
      q: 'App có đọc nội dung tin nhắn Zalo không?',
      a: 'App chỉ đọc text từ notification, không truy cập tài khoản Zalo.',
    ),
    _FaqData(
      q: 'Tại sao không nhận được thông báo?',
      a: 'Kiểm tra quyền Notification Listener trong Cài đặt hệ thống.',
    ),
    _FaqData(
      q: 'Tự động trả lời có rủi ro không?',
      a: 'App mở Zalo để bạn gửi thủ công, không tự gửi.',
    ),
    _FaqData(
      q: 'Pin có bị hao không?',
      a: 'App chạy nền nhẹ, nhưng bật 24/7 có thể tốn ~5-10% pin/ngày.',
    ),
    _FaqData(
      q: 'Hỗ trợ iOS không?',
      a: 'Hiện chỉ hỗ trợ Android do giới hạn của iOS.',
    ),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: CzColors.bg,
      appBar: AppBar(
        backgroundColor: CzColors.bg,
        elevation: 0,
        title: Text('Hướng dẫn sử dụng', style: CzText.title(size: 17)),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new_rounded,
              size: 18, color: CzColors.textPrimary),
          onPressed: () => context.pop(),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Hero card
            CzCard(
              color: CzColors.accent.withValues(alpha: 0.06),
              child: Row(
                children: [
                  const Icon(Icons.menu_book_rounded,
                      size: 32, color: CzColors.accent),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Hướng dẫn sử dụng',
                            style: CzText.body(
                                size: 16, weight: FontWeight.w700)),
                        Text('6 bước để canh cuốc thông minh',
                            style: CzText.body(
                                size: 13, color: CzColors.muted)),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),

            // Step cards
            ...List.generate(_steps.length, (i) {
              final s = _steps[i];
              return Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: CzCard(
                  padding: const EdgeInsets.all(14),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Container(
                        width: 36,
                        height: 36,
                        decoration: BoxDecoration(
                          color: CzColors.accent,
                          borderRadius: BorderRadius.circular(10),
                        ),
                        child: Center(
                          child: Text(s.num,
                              style: CzText.body(
                                  size: 14,
                                  color: Colors.white,
                                  weight: FontWeight.w800)),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(s.title,
                                style: CzText.body(
                                    size: 14, weight: FontWeight.w700)),
                            const SizedBox(height: 4),
                            Text(s.desc,
                                style: CzText.body(
                                    size: 13, color: CzColors.muted)),
                            const SizedBox(height: 6),
                            Container(
                              padding: const EdgeInsets.all(10),
                              decoration: BoxDecoration(
                                color: CzColors.accent.withValues(alpha: 0.08),
                                borderRadius: BorderRadius.circular(8),
                              ),
                              child: Row(
                                crossAxisAlignment:
                                    CrossAxisAlignment.start,
                                children: [
                                  const Icon(Icons.lightbulb_outline,
                                      size: 12, color: CzColors.warning),
                                  const SizedBox(width: 6),
                                  Expanded(
                                    child: Text(s.tip,
                                        style: CzText.body(
                                            size: 12,
                                            color: CzColors.muted)),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              );
            }),

            const SizedBox(height: 8),

            // FAQ section
            CzSection(
              title: 'CÂU HỎI THƯỜNG GẶP',
              child: Column(
                children: _faqs
                    .map((f) => _FaqItem(faq: f))
                    .toList(),
              ),
            ),
            const SizedBox(height: 16),

            // Contact card
            CzCard(
              child: Row(
                children: [
                  const Icon(Icons.support_agent,
                      size: 24, color: CzColors.accent),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Cần hỗ trợ thêm?',
                            style: CzText.body(
                                size: 14, weight: FontWeight.w700)),
                        Text('Liên hệ qua Zalo OA: CZalo Support',
                            style: CzText.body(
                                size: 13, color: CzColors.muted)),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 32),
          ],
        ),
      ),
    );
  }
}

// ── Step Data ──────────────────────────────────────────────────────────────

class _StepData {
  final String num;
  final String title;
  final String desc;
  final String tip;

  const _StepData({
    required this.num,
    required this.title,
    required this.desc,
    required this.tip,
  });
}

// ── FAQ Data ───────────────────────────────────────────────────────────────

class _FaqData {
  final String q;
  final String a;

  const _FaqData({required this.q, required this.a});
}

// ── FAQ Item (collapsible) ─────────────────────────────────────────────────

class _FaqItem extends StatefulWidget {
  final _FaqData faq;

  const _FaqItem({required this.faq});

  @override
  State<_FaqItem> createState() => _FaqItemState();
}

class _FaqItemState extends State<_FaqItem>
    with SingleTickerProviderStateMixin {
  bool _expanded = false;
  late AnimationController _controller;
  late Animation<double> _rotation;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 200),
    );
    _rotation = Tween<double>(begin: 0, end: 0.25)
        .animate(CurvedAnimation(parent: _controller, curve: Curves.easeOut));
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  void _toggle() {
    setState(() => _expanded = !_expanded);
    _expanded ? _controller.forward() : _controller.reverse();
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        InkWell(
          onTap: _toggle,
          borderRadius: BorderRadius.circular(8),
          child: Padding(
            padding: const EdgeInsets.symmetric(vertical: 12),
            child: Row(
              children: [
                Expanded(
                  child: Text(widget.faq.q,
                      style: CzText.body(
                          size: 14, weight: FontWeight.w600)),
                ),
                RotationTransition(
                  turns: _rotation,
                  child: const Icon(Icons.chevron_right,
                      size: 20, color: CzColors.muted),
                ),
              ],
            ),
          ),
        ),
        if (_expanded)
          Padding(
            padding: const EdgeInsets.only(bottom: 12),
            child: Align(
              alignment: Alignment.centerLeft,
              child: Text(widget.faq.a,
                  style:
                      CzText.body(size: 13, color: CzColors.muted)),
            ),
          ),
        const Divider(height: 1),
      ],
    );
  }
}
