# Handoff: CZalo — Trợ lý canh cuốc xe ghép qua Zalo

## Overview

**CZalo** là ứng dụng mobile dành cho **tài xế xe ghép** (Việt Nam) giúp họ không bỏ lỡ cuốc khi tin nhắn đến trong các nhóm Zalo. App lắng nghe tin nhắn Zalo, lọc theo từ khoá tài xế đã setup (ví dụ: "Hà Nội", "Hải Phòng", "Nội Bài"…), và bắn thông báo có **giọng đọc** + cho phép **trả lời tự động** ngay từ notice, để tài xế không cần liên tục mở Zalo khi đang lái.

**Tính năng chính:**
- Liên kết tài khoản Zalo qua QR
- Lắng nghe tin nhắn từ các nhóm Zalo đã chọn
- Lọc tin nhắn theo danh sách từ khoá (gộp chung — bất kỳ keyword nào khớp đều bắn notice)
- Hiện notice trên đầu màn hình với giọng đọc (text-to-speech)
- Trả lời 1-chạm bằng template do tài xế cấu hình ("Ok, em nhận")
- Lịch sử cuốc đã canh được (đã nhận / bỏ lỡ / từ chối)
- Tuỳ chỉnh: từ khoá, mẫu trả lời, voice indicator, thời gian hiện notice, cỡ chữ, gói Pro

## About the Design Files

Các file trong gói handoff là **bản thiết kế tham khảo dựng bằng HTML** — prototype mô tả giao diện và hành vi dự kiến, **không phải production code để copy-paste**. Nhiệm vụ developer là **dựng lại các thiết kế này trong môi trường codebase mục tiêu** (React Native, Flutter, native iOS/Android…) theo pattern và component library đã có. Nếu chưa có codebase, hãy chọn framework phù hợp nhất (React Native + Expo là gợi ý mạnh vì app cần access notification Zalo — thực tế phải build native module để lắng nghe Zalo notifications).

## Fidelity

**High-fidelity** — các mockup là pixel-perfect với màu chính xác, typography hoàn chỉnh, spacing, animation và interaction state đầy đủ. Developer nên dựng lại UI bám sát thiết kế, dùng component library của codebase mục tiêu.

---

## Design Tokens

### Colors

| Token | Hex | Usage |
|---|---|---|
| `accent` | `#2F80FF` | Brand blue — màu chủ đạo, primary buttons, voice indicator, brand logo |
| `accent-dark` | `#1F6FE0` | Hover/pressed state cho accent (≈ shade -10%) |
| `text` | `#0F172A` | Heading + body chính (slate-900) |
| `muted` | `#64748B` | Subtext, captions (slate-500) |
| `faint` | `#94A3B8` | Disabled, placeholder (slate-400) |
| `line` | `rgba(15,23,42,0.08)` | Border, divider |
| `card` | `#FFFFFF` | Surface mặc định |
| `bg` | `#F7F9FC` | Page background |
| `success` | `#10B981` | Trạng thái "đã nhận", liên kết thành công |
| `success-bg` | `#DCFCE7` | Background nhạt cho success badge |
| `success-text` | `#059669` | Text trên success-bg |
| `warning` | `#F59E0B` | Trạng thái "bỏ lỡ", gói Free badge |
| `warning-bg` | `#FEF3C7` | Background warning badge |
| `warning-text` | `#D97706` | Text trên warning-bg |
| `danger` | `#EF4444` | Hide-keywords, đăng xuất |
| `danger-text` | `#DC2626` | Reset button text |
| `pro-gradient` | `linear-gradient(135deg, #F59E0B, #F97316)` | Pro plan badge |

**Brand color (Tweaks):** user có thể đổi accent giữa 5 swatch — `#2F80FF`, `#00B894`, `#F2994A`, `#7A5AE0`, `#E84393`.

### Typography

**Font family:** `"Be Vietnam Pro"` (Google Fonts, weights 400/500/600/700/800) — chọn vì hỗ trợ tiếng Việt rất tốt và có character distinct. Fallback: `system-ui`, `-apple-system`, `sans-serif`.

| Style | Size | Weight | Letter-spacing | Usage |
|---|---|---|---|---|
| Display | 22-28pt | 800 | -0.4 to -0.6 | Onboarding heading, hero |
| Title | 17pt | 800 | -0.3 | Top bar title, screen title |
| Heading | 14-15pt | 700 | 0 | Card title, button label |
| Body | 13-14pt | 500-600 | 0 | Body text |
| Caption | 11-12pt | 500-700 | 0.2-0.4 (uppercase) | Section label, badge, hint |
| Micro | 10-10.5pt | 700 | 0.4 (uppercase) | Plan badge, status pill |

Tabular-nums cho mọi số liệu (stats, timer, giá tiền, số điện thoại).

### Spacing

Padding scale: `4 · 6 · 8 · 10 · 12 · 14 · 16 · 18 · 20 · 24` (px). Inset content trong cards thường 14–16. Page padding `14`.

### Radius

| Size | Px | Usage |
|---|---|---|
| xs | 8 | Pill, small button |
| sm | 10-12 | Input, segment button |
| md | 14 | Card, list item |
| lg | 18-22 | Hero card, notice card, modal |
| xl | 24-26 | QR card |
| full | 999 | Tag chip, status badge |

### Shadow

```css
/* Card */
box-shadow: 0 1px 0 rgba(15,23,42,0.04), 0 1px 3px rgba(15,23,42,0.04);

/* Hero / Notice */
box-shadow: 0 20px 50px rgba(15,23,42,0.18), 0 6px 20px rgba(15,23,42,0.10);

/* Primary button glow (tinted with accent) */
box-shadow: 0 8px 16px rgba(47,128,255,0.44);

/* Bottom tab */
box-shadow: 0 -2px 12px rgba(15,23,42,0.04);
```

---

## Screens / Views

### 1. Splash

**Purpose:** App khởi động — ~1.6s animation trước khi vào next screen.

**Layout:** Full screen, center column.
- Center: Logo CZ 96px + wordmark "CZalo" 28pt 800 + tagline "Canh cuốc qua tin nhắn" 13pt muted
- Background: white
- 3 concentric ripple circles (380px diameter, border `${accent}28`) staggered 0.4s, duration 2s, animation `cz-ripple-big`
- Logo entry animation: `cz-bounce-in` 0.6s cubic-bezier(.2,.8,.3,1)

**Logo (CZLogo component):**
- Squircle 96px, `borderRadius: 26%` of size
- Background: `linear-gradient(135deg, accent 0%, accent-dark 100%)`
- Inside SVG: white "C" arc + white pulse-dot-with-2-rings (top-right corner) suggesting "signal listening"
- Box-shadow: `0 6px 18px ${accent}55, 0 1px 0 rgba(255,255,255,0.4) inset`

---

### 2. QR Link Zalo

**Purpose:** Liên kết tài khoản Zalo qua quét QR (tài xế mở Zalo trên máy khác → Cá nhân → Thiết bị → Thêm thiết bị → quét).

**Layout:**
- Top bar: back button (left) + "Liên kết Zalo" title (center, 16pt 700)
- Heading "Quét mã để kết nối" (22pt 800, -0.4 letter-spacing)
- Subtitle (max 280px wide, line-height 1.45)
- 3-step progress: "Mã QR" → "Quét" → "Hoàn tất" (numbered circles 26px, connected by lines, accent when active, check icon when done)
- QR card: 200×200 fake-QR, padded 18 inside white rounded-24 card with `0 6px 20px rgba(15,23,42,0.08)` shadow
- Timer line below QR with green pulsing dot: "Mã hiệu lực còn 02:47"
- Primary CTA bottom: "Giả lập quét xong" (48px height, accent bg, shadow `0 8px 20px ${accent}44`)

**States:** show-QR → scanning (spinner overlay) → success (green check 56px) → navigate to onboarding.

**FakeQR component** is procedurally generated for prototype only. Real implementation should embed actual Zalo OAuth QR.

---

### 3. Onboarding — Setup từ khoá

**Purpose:** Single-step setup — tài xế nhập danh sách từ khoá lọc cuốc.

**Layout:**
- Header (white, border-bottom): pin icon (32px squircle, `${accent}14` bg) + "BƯỚC CUỐI" label + title "Bạn quan tâm tuyến nào?" (22pt 800) + subtitle với inline bold "từ khoá"
- Selected chips card (min-height 90, padding 16):
  - Label "ĐÃ CHỌN (N)" 11pt 700 uppercase muted
  - Empty state: "Chưa có. Gõ địa điểm hoặc chọn gợi ý bên dưới."
  - Filled: TagChip với icon pin, có nút X để xoá
- Input field: white pill, border 1.5px (becomes accent on focus), plus-icon prefix, placeholder "VD: Hà Nội, Hải Phòng, Nội Bài...", Enter to add, "Thêm" button khi có text
- Suggestion chips (Section "Gợi ý nhanh"): pill outline buttons với plus prefix icon — gợi ý từ `KEYWORD_SUGGESTIONS.pickup` + `dropoff` merged
- Tip card: light-accent bg, zap icon + hint text "Mẹo: thêm cả điểm đón và điểm trả..."
- Sticky bottom: full-width CTA "Bắt đầu canh me" (disabled when 0 keywords, accent bg + glow shadow when enabled)

**Keyword suggestions data** (see `js/data.js`):
- Pickup: `['Hà Nội', 'Hải Phòng', 'Ninh Bình', 'Nam Định', 'Lào Cai', 'Hà Nam', 'Nội Bài', 'Mỹ Đình', 'Cầu Giấy']`
- Dropoff: `['Hải Phòng', 'Hà Nội', 'Ninh Bình', 'Nội Bài', 'Lào Cai', 'Quảng Ninh', 'Vinh', 'Thái Bình']`

---

### 4. Home — Canh me (TAB)

**Purpose:** Dashboard chính, hiển thị trạng thái "đang lắng nghe" và các cuốc khớp gần đây.

**Top bar:** CZ logo 32px + "CZALO" caption + screen title "Canh me" + Pro pill (right) → mở Upgrade.

**Hero listening card:**
- White rounded-22 card, padding 20×18
- Top-right: 3 ambient ripple rings (240px, border `${accent}22`, staggered 0.6s, animation `cz-ripple-big`)
- Status pill: green dot pulsing + "ĐANG CANH ME" (success-bg, success-text, 11pt 700 letter-spacing 0.2)
- Headline: "Đang lắng nghe / N từ khoá" (22pt 800, -0.4 letter-spacing, line-height 1.2)
- Voice indicator (3 styles user-selectable — see Components)
- Stats row (3 cells, dividers 1px line, padding 14×12):
  - "Cuốc khớp hôm nay" (accent color, 26pt 800, tabular-nums)
  - "Tin đã đọc"
  - "Trong nhóm"

**"Từ khoá đang canh" section:**
- Card với label "TỪ KHOÁ LỌC (N)" + nếu có hide keywords thì "ẨN N" (danger red)
- Hiển thị chips, empty state link "Thêm trong Cài đặt →"
- Section header có nút "Sửa →" link sang Settings

**"Test thử" section:**
- 2 nút row:
  - Primary "Bắn tin nhắn giả" (flex 1, accent bg, zap icon prefix)
  - Square 48×48 play/pause button (success-bg green when listening, danger-bg red when paused)

**"Cuốc khớp gần đây (N)" section:**
- Empty state card: ear icon 48px squircle, "Đang chờ cuốc khớp" + helper text
- Filled: list of MatchRow cards (avatar + sender + group + text + rel-time)

---

### 5. Messages (TAB)

**Purpose:** Danh sách hội thoại + lịch sử cuốc đã canh.

**Tabs (segmented, underline style):**
- Tất cả (default)
- Đang canh (with badge = `matches.length`, accent bg when active)
- Lịch sử

**Search bar** (40px height, line border, search icon prefix, fontSize 13).

**Tất cả:** flat list of unique conversations (deduped by sender), each row: avatar 42px + matched-badge bottom-right (success check) + sender + group (muted, accent if matched) + latest text + rel-time.

**Đang canh:** list of `s.matches` using MatchRow cards.

**Lịch sử:** 
- "Lọc theo ngày" card with placeholder date range
- Grouped by date ("Hôm nay", "Hôm qua")
- Each row: status dot (green/amber/gray) + sender/time + group + text + status pill ("Đã nhận" / "Bỏ lỡ" / "Đã từ chối")

History sample data in `data.js` (`SAMPLE_HISTORY`).

---

### 6. Notifications (TAB)

**Purpose:** Feed mọi tin nhắn Zalo đến (cả khớp và không), với filter.

**Top filter (pill row):** "Tất cả", "Đã khớp", "Khác" — count badges.

**List:** mỗi item:
- White rounded-14 card
- 3px left bar accent nếu matched
- Avatar 32px + sender + time + group + text
- Nếu matched: "KHỚP TỪ KHOÁ" pill + "Trả lời →" link

Empty state: bell icon, "Chưa có thông báo".

---

### 7. Settings (TAB)

**Purpose:** Toàn bộ cấu hình app.

**Sections:**

1. **Canh me tổng** — toggle master (ear icon)
2. **Từ khoá lọc cuốc** — KeywordEditor (input + chips, Enter to add, Backspace empty to remove last)
3. **Bỏ qua tin có các từ này** — KeywordEditor với accent danger red
4. **Mẫu trả lời khi nhận cuốc** (NEW):
   - Subtitle giải thích
   - Textarea 2 rows, 200 char max, counter "X/200", "Gửi tự động qua Zalo" hint
   - 3 preset chips: "Ok, em nhận" / "Còn xe ạ, anh/chị inbox em" / "Em nhận cuốc này, lát em ib"
   - Toggle "Tự động nhận khi khớp" — fire template ngay không cần xác nhận
5. **Giọng nói:**
   - Toggle "Đọc thông báo cuốc"
   - Slider "Tốc độ đọc" 0.5x–2.0x (step 0.1)
   - Segment "Kiểu visual" — Sóng / Chấm / Loa (với live preview)
6. **Thông báo:**
   - Segment "Kiểu thông báo" — Trên / Giữa / Dưới
   - Slider "Thời gian hiện" 5–60s (step 5)
   - Slider "Cỡ chữ" 12–20pt
7. **Reset prototype** (only for prototype — bỏ ở production)

---

### 8. Account (TAB)

**Profile card:** CZ logo 56 + "Tài xế CZ" 17pt 800 + phone 0912 345 678 (tabular-nums) + "Gói miễn phí" yellow pill + edit icon button.

**Gói thành viên card:**
- Row: "Hiện tại — Miễn phí" / "Hết hạn — DD/MM/YYYY"
- Primary CTA: "Nâng cấp lên Pro" with accent gradient + zap icon

**Cài đặt list (rows with icon, title, optional detail, chevron):**
- Đổi mật khẩu
- Liên kết Zalo (detail: "Đã liên kết" / "Chưa liên kết")
- Thông tin xe (detail: "Innova · 7 chỗ")
- Hướng dẫn sử dụng
- Hỗ trợ

**Đăng xuất** button at bottom (white, danger red border + text).

---

### 9. Upgrade (MODAL)

**Hero card:** accent gradient bg, "PRO" pill + headline "Không bao giờ / bỏ lỡ một cuốc" (22pt 800) + tagline.

**Benefits list** (5 rows): icon squircle 32px + title + sub + green check 20×20 trailing.
- Không giới hạn từ khoá
- Tự động trả lời
- Giọng đọc nâng cao
- Lịch sử 30 ngày
- Bỏ quảng cáo

**Plans (radio cards):**
- 1 tháng — 99.000đ /tháng
- 3 tháng — 249.000đ (tiết kiệm 16%) — badge "Phổ biến"
- 1 năm — 799.000đ (tiết kiệm 33%) — badge "Tốt nhất"

Selected card has accent border + filled radio.

**Sticky bottom:** "Thanh toán" CTA + "Tự động gia hạn · Huỷ bất kỳ lúc nào" hint.

---

### 10. Reply (MODAL)

**Purpose:** Chat-style view to reply to a matched message.

**Top bar:** back + avatar + sender + group (accent color, 11pt 700).

**Chat area:**
- Their bubble (left, white, border-top-left-radius 4) — original message + time
- Your bubble (right, accent, border-top-right-radius 4) — reply text (animated in)

**Quick replies row:** 6 preset chips từ `QUICK_REPLIES` data.

**Composer:** input pill + send button (44×44, accent bg, disabled gray when empty).

---

## Components

### CZLogo

Original wordmark. Square squircle with C-arc + signal dot. See "Splash" section above for full spec.

### VoiceIndicator (3 variants)

Width auto, height 22px, controlled by `style` prop:

1. **`waveform`** — 7 vertical bars (3×6px to 3×11px height varying), animated `cz-wave-{0|1|2}` with stagger 0.08s, duration 0.9s
2. **`pulse`** — 3 circles (7px diameter), animated `cz-pulse` (scale 1→1.5, opacity 1→0.3), stagger 0.15s
3. **`speaker`** — speaker icon + 3 concentric arc rings, animated `cz-ripple`

Color = accent prop. `playing={false}` to freeze.

### TagChip

Pill, padding `6 6 6 10`, radius 999. Icon prefix (pin or flag), label, optional X button (18px circle).
- Pickup variant: bg `${accent}14`, text accent
- Dropoff variant: bg `#10B98114`, text `#059669`
- Hide variant: red

### Card

`background: white; border-radius: 16; padding: 16; box-shadow: 0 1px 0 rgba(15,23,42,0.04), 0 1px 3px rgba(15,23,42,0.04); border: 1px solid rgba(15,23,42,0.04);`

### Section

Label "TITLE" (11pt 700 muted uppercase letter-spacing 0.6) + optional right action link + children.

### NoticeCard (3 styles)

**`top` (default):**
- Slides from top with `cz-slide-in` 0.35s spring
- White rounded-22 card with sharp shadow + 1px subtle border
- Header row: "Cz" 26px gradient squircle + "CZALO · CUỐC MỚI" caption + group name + VoiceIndicator (if voiceOn) + X close
- Body row: avatar 34 + sender 13pt 700 + message 14pt body
- Matched chips row (pin icon + keyword pills in `${accent}18` bg)
- 3 actions: "Bỏ qua" (secondary), "Trả lời" (ghost), "Nhận cuốc" (primary accent)
- 3px progress bar at bottom — countdown animation `cz-countdown` linear `${duration}s`
- Swipe up to dismiss (drag tracking with `mouseDown/Move/Up`, threshold -40px)
- Auto-dismiss after `noticeDuration` seconds

**`center`:** modal overlay (rgba(15,23,42,0.4) backdrop), centered card max 340w, bounce-in animation.

**`bottom`:** floating bubble 96px above bottom tab, slide-up animation, compact 1-line preview + accept + close.

### Notice Behavior

1. Tin nhắn Zalo arrives → `deliverMessage(msg)`
2. Check against `keywords` (lowercase contains, any match) AND `hideKeywords` (any match → skip)
3. If matched:
   - Push to `feedMessages`, `matches`, increment `matchedToday`
   - Set `notice = entry` → triggers NoticeOverlay render
   - If `autoAccept` is on → 600ms later call `acceptCuoc(entry)` automatically
4. User actions on notice:
   - "Nhận cuốc" → `acceptCuoc(msg)` → send template via Zalo, show SendToast, dismiss notice
   - "Trả lời" → open Reply modal
   - "Bỏ qua" / X / swipe up → just dismiss
   - Auto-dismiss after `noticeDuration`s

### SendToast

Bottom-center floating dark pill (after auto-reply):
- `background: #0F172A; color: #fff; border-radius: 14; padding: 10×14;`
- Green check circle 30px + "ĐÃ GỬI ZALO · {sender}" caption + "{template}" body (truncated 220px max)
- Animation: `cz-toast-in` 0.35s (slide up + fade)
- Auto-clear after 2.4s

### Toggle, SliderRow, SegmentRow, RowToggle, Divider

Standard form controls. See `js/screens-settings.jsx`.

### Bottom Tab Nav

5 tabs (Canh me / Tin nhắn / Thông báo / Cài đặt / Tài khoản):
- Absolute bottom, white bg, 1px top border, padding `8px top, 26px bottom` (safe area)
- Each: icon 22px + label 10pt (accent + 700 when active, faint + 500 when not)

---

## Interactions & Behavior

### Animations (define in CSS):

```css
@keyframes cz-spin { to { transform: rotate(360deg); } }
@keyframes cz-pulse { 0%,100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.5); opacity: 0.3; } }
@keyframes cz-wave-0 { 0%,100% { height: 6px } 50% { height: 18px } }
@keyframes cz-wave-1 { 0%,100% { height: 8px } 50% { height: 22px } }
@keyframes cz-wave-2 { 0%,100% { height: 10px } 50% { height: 16px } }
@keyframes cz-ripple { 0% { transform: scale(0.3) rotate(45deg); opacity: 1; } 100% { transform: scale(1.6) rotate(45deg); opacity: 0; } }
@keyframes cz-ripple-big { 0% { transform: scale(0.6); opacity: 0.8; } 100% { transform: scale(1.2); opacity: 0; } }
@keyframes cz-slide-in { from { transform: translateY(-120%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
@keyframes cz-slide-up { from { transform: translateY(40px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
@keyframes cz-fade-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes cz-bounce-in { 0% { transform: scale(0.85); opacity: 0; } 60% { transform: scale(1.04); opacity: 1; } 100% { transform: scale(1); } }
@keyframes cz-toast-in { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
@keyframes cz-countdown { from { width: 100%; } to { width: 0; } }
```

### Navigation Flow

```
Splash (1.6s)
  ↓
QR Link Zalo (user simulates scan → 1.1s spinner → 0.9s success → onLink)
  ↓
Onboarding (single step keyword setup)
  ↓
Tab Nav (Canh me / Tin nhắn / Thông báo / Cài đặt / Tài khoản)
  ├─→ Upgrade (modal, close to return)
  └─→ Reply (modal, from Notice "Trả lời" or matched message tap)
```

### Real-world Integration (Production)

The hardest part: **lắng nghe tin nhắn Zalo trên Android/iOS**:

- **Android:** dùng `NotificationListenerService` (cần permission `BIND_NOTIFICATION_LISTENER_SERVICE` user-granted) để đọc notification text của Zalo app. Filter theo package `com.zing.zalo`. Parse `android.text` / `android.title` / `extras` để lấy group + sender + message.
- **iOS:** **không có API public** để đọc tin nhắn từ app khác. Workaround thực tế trong dev community: yêu cầu user xài Zalo Web qua webview của app, hoặc share extension / Siri shortcut. Một số app làm Zalo bot qua API không chính thức (rất rủi ro bị ban).
- **Auto-reply:** gửi tin nhắn Zalo cũng không có public API. Cần dùng deep-link `zalo://chat?phone=...` (chỉ mở chat, không gửi tự động) hoặc Accessibility Service trên Android để mô phỏng gõ.

→ Trước khi dev: **xác minh chiến lược tích hợp** với Zalo. Nếu không khả thi public API, prototype này chỉ là UI cho một bot/companion mà user vận hành thủ công.

### State Management

State được centralize trong `CZ_STORE` (xem `js/store.jsx`) — recommend migrate sang Zustand / Redux Toolkit / Riverpod tuỳ stack.

Key state shape:

```ts
{
  // Onboarding
  booted: boolean,
  linked: boolean,           // Zalo linked
  onboarded: boolean,        // keywords set

  // Navigation
  tab: 'home' | 'messages' | 'notifications' | 'settings' | 'account',
  screen: null | 'upgrade' | 'reply',
  replyTo: Message | null,

  // Filter
  keywords: string[],
  hideKeywords: string[],

  // Listening
  listening: boolean,
  matchedToday: number,
  readToday: number,
  matches: Message[],        // recent matches
  notice: Message | null,    // currently displayed notice
  feedMessages: Message[],   // all incoming

  // Reply
  autoReplyTemplate: string, // default "Ok, em nhận"
  autoAccept: boolean,

  // Voice + notice
  voiceOn: boolean,
  speed: number,             // 0.5 - 2.0
  noticeDuration: number,    // 5 - 60 seconds
  fontSize: number,          // 12 - 20

  // Toast
  toast: { text, sender, ts } | null,
}
```

### Message shape

```ts
type Message = {
  id: number,
  group: string,             // 'Xe ghép HN-HP'
  sender: string,            // 'Minh Hà'
  avatar: string,            // hex color for avatar circle
  text: string,
  ts?: number,               // Date.now() when delivered
  matched?: boolean,
};
```

---

## Files

```
design_handoff_czalo/
├── README.md                    ← this file
├── CZalo Prototype.html         ← entry; loads React + all scripts
├── js/
│   ├── data.js                  ← SAMPLE_MESSAGES, SAMPLE_HISTORY, KEYWORD_SUGGESTIONS, QUICK_REPLIES
│   ├── store.jsx                ← CZ_STORE (subscribe pattern), useStore hook, CZ actions
│   ├── icons.jsx                ← CZLogo, CZWordmark, Ic.* icon set, FakeQR
│   ├── notice.jsx               ← NoticeCard (top), VoiceIndicator, MatchedChips, button styles
│   ├── app.jsx                  ← PhoneApp shell, NoticeOverlay/Center/Bottom, SendToast, TopBar, BottomTab
│   ├── root.jsx                 ← Root mount + Tweaks panel
│   ├── screens-onboarding.jsx   ← Splash, QRLink, Onboarding, plus shared Card/Section/TagChip/Stat
│   ├── screens-home.jsx         ← HomeScreen, MatchRow, relTime()
│   ├── screens-messages.jsx     ← MessagesScreen with tabs (Tất cả / Đang canh / Lịch sử)
│   ├── screens-settings.jsx     ← SettingsScreen + KeywordEditor + AutoReplyEditor + form controls
│   └── screens-rest.jsx         ← Notifications, Account, Upgrade, Reply
└── starters/                    ← Reference only — frame chrome (iOS/Android device shells, design canvas, tweaks shell)
    ├── ios-frame.jsx
    ├── android-frame.jsx
    └── (omitted: design-canvas.jsx, tweaks-panel.jsx — prototype-only scaffolding)
```

### How to view the prototype

Open `CZalo Prototype.html` in a browser. Both iOS + Android frames render side-by-side with synced state. Tweaks panel (bottom-right toggle) lets you switch accent color, notice style, voice indicator style.

### Recommended Tech Stack for Production

- **Cross-platform:** React Native + Expo (with custom dev client for native modules — Zalo notification listener)
- **State:** Zustand (mirrors the simple subscribe pattern used in prototype)
- **Form:** React Hook Form for settings
- **Animation:** Reanimated 3 (port the keyframes above)
- **Voice:** `expo-speech` for TTS (`Speech.speak(text, { language: 'vi-VN', rate: state.speed })`)
- **Storage:** `expo-secure-store` for Zalo token, `AsyncStorage` for settings
- **Notifications listener:** Native Android module (Kotlin) wrapping `NotificationListenerService`. iOS: TBD (see Real-world Integration above)

---

## Notes for the implementer

- **Reset behavior:** the "Reset prototype" button in Settings is dev-only — remove from production.
- **Fake QR:** replace `FakeQR` component with real Zalo OAuth flow.
- **Sample messages:** the `data.js` file is for demo. Real app must hook into Android NotificationListener.
- **Auto-reply trustworthiness:** before shipping auto-send, add a brief "Are you sure?" confirmation in onboarding to manage user expectations — sending a wrong reply hurts the driver's reputation in the Zalo group.
- **Vietnamese voice:** test TTS on Android — `vi-VN` voice quality varies by device. Consider using a 3rd-party TTS (Viettel AI, FPT.AI) for production.
- **Battery:** notification listener + always-listening voice indicator drain battery. Add an in-app warning + setting to disable when battery < 20%.
