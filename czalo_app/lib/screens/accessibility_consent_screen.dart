import 'package:flutter/material.dart';
import '../services/permission_service.dart';
import '../theme/cz_colors.dart';
import '../theme/cz_typography.dart';

class AccessibilityConsentScreen extends StatefulWidget {
  const AccessibilityConsentScreen({super.key});

  @override
  State<AccessibilityConsentScreen> createState() => _AccessibilityConsentScreenState();
}

class _AccessibilityConsentScreenState extends State<AccessibilityConsentScreen> {
  bool _agreed = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: CzColors.bg,
      appBar: AppBar(
        backgroundColor: CzColors.bg,
        elevation: 0,
        title: Text('Tính năng đọc tin nhắn Zalo', style: CzText.title(size: 16)),
      ),
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const Icon(Icons.accessibility_new_rounded, size: 56, color: CzColors.accent),
            const SizedBox(height: 20),
            Text(
              'Czalo cần quyền Accessibility để đọc nội dung tin nhắn Zalo khi tính năng xem trước thông báo bị tắt.',
              style: CzText.body(size: 14),
            ),
            const SizedBox(height: 16),
            _BulletItem(
              icon: Icons.devices_rounded,
              text: 'Xử lý hoàn toàn trên thiết bị — không gửi lên server.',
            ),
            _BulletItem(
              icon: Icons.lock_outline_rounded,
              text: 'Chỉ đọc tin nhắn Zalo, không truy cập ứng dụng khác.',
            ),
            _BulletItem(
              icon: Icons.delete_outline_rounded,
              text: 'Không lưu trữ nội dung tin nhắn sau khi lọc xong.',
            ),
            _BulletItem(
              icon: Icons.block_rounded,
              text: 'Không thu thập danh bạ, ảnh hay dữ liệu cá nhân.',
            ),
            const SizedBox(height: 24),
            Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: CzColors.warningBg,
                borderRadius: BorderRadius.circular(10),
              ),
              child: Text(
                'Tính năng này được dùng để giúp tài xế xe ghép không bỏ lỡ tin đặt xe khi đang lái, tránh nhìn điện thoại.',
                style: CzText.body(size: 13, color: CzColors.warningText),
              ),
            ),
            const Spacer(),
            CheckboxListTile(
              value: _agreed,
              onChanged: (v) => setState(() => _agreed = v ?? false),
              title: Text(
                'Tôi đã đọc và đồng ý cho Czalo sử dụng quyền Accessibility theo mục đích trên.',
                style: CzText.body(size: 13),
              ),
              controlAffinity: ListTileControlAffinity.leading,
              contentPadding: EdgeInsets.zero,
            ),
            const SizedBox(height: 12),
            ElevatedButton(
              onPressed: _agreed ? _openSettings : null,
              style: ElevatedButton.styleFrom(
                backgroundColor: CzColors.accent,
                padding: const EdgeInsets.symmetric(vertical: 14),
                disabledBackgroundColor: CzColors.faint,
              ),
              child: Text(
                'Mở Cài đặt Accessibility',
                style: CzText.body(size: 15, color: Colors.white),
              ),
            ),
            const SizedBox(height: 8),
            TextButton(
              onPressed: () => Navigator.of(context).pop(),
              child: Text('Để sau', style: CzText.body(size: 14, color: CzColors.muted)),
            ),
          ],
        ),
      ),
    );
  }

  void _openSettings() {
    PermissionService.openAccessibilitySettings();
    Navigator.of(context).pop(true);
  }
}

class _BulletItem extends StatelessWidget {
  final IconData icon;
  final String text;
  const _BulletItem({required this.icon, required this.text});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, size: 18, color: CzColors.accent),
          const SizedBox(width: 10),
          Expanded(child: Text(text, style: CzText.body(size: 13))),
        ],
      ),
    );
  }
}
