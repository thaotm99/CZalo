// Screen showcase — renders each screen in isolation inside its own phone
// frame, for an at-a-glance overview of the full app. Shares the live store
// for data, but routing decisions are bypassed so every screen is reachable
// regardless of the current auth/onboarding step.

const SHOWCASE_SCREENS = [
  // Pre-login flow
  { id: 'splash',        label: '01 Splash',           kind: 'modal' },
  { id: 'login',         label: '02 Đăng nhập',        kind: 'modal' },
  { id: 'register',      label: '03 Đăng ký',          kind: 'modal' },
  { id: 'qr',            label: '04 Liên kết Zalo',    kind: 'modal' },
  { id: 'onboarding',    label: '05 Onboarding · từ khoá', kind: 'modal' },
  // Main tabs
  { id: 'home',          label: '06 Canh me',          kind: 'tab',   tab: 'home' },
  { id: 'home-notice',   label: '07 Canh me · Notice', kind: 'tab',   tab: 'home', overlay: 'notice' },
  { id: 'messages',      label: '08 Tin nhắn · Tất cả',   kind: 'tab', tab: 'messages', msgTab: 'all' },
  { id: 'messages-match',label: '09 Tin nhắn · Đang canh', kind: 'tab', tab: 'messages', msgTab: 'notice' },
  { id: 'messages-hist', label: '10 Lịch sử',          kind: 'tab',   tab: 'messages', msgTab: 'history' },
  { id: 'notifications', label: '11 Thông báo',        kind: 'tab',   tab: 'notifications' },
  { id: 'settings',      label: '12 Cài đặt',          kind: 'tab',   tab: 'settings' },
  { id: 'account',       label: '13 Tài khoản',        kind: 'tab',   tab: 'account' },
  // Modal sub-screens
  { id: 'upgrade',       label: '14 Nâng cấp Pro',     kind: 'modal' },
  { id: 'reply',         label: '15 Trả lời',          kind: 'modal' },
  { id: 'edit-profile',  label: '16 Thông tin cá nhân', kind: 'modal' },
  { id: 'change-password', label: '17 Đổi mật khẩu',   kind: 'modal' },
  { id: 'user-guide',    label: '18 Hướng dẫn sử dụng', kind: 'modal' },
  { id: 'forgot-phone',  label: '19 Quên MK · SĐT',  kind: 'modal', overlay: 'phone' },
  { id: 'forgot-otp',    label: '20 Quên MK · OTP',  kind: 'modal', overlay: 'otp' },
  { id: 'forgot-newpw',  label: '21 Quên MK · Đặt lại', kind: 'modal', overlay: 'newpw' },
];

function ShowcaseScreen({ name, msgTab, overlay, accent, voiceStyle, noticeStyle }) {
  // Pre-auth & modal screens — return the bare component (no shell)
  if (name === 'splash')      return <SplashScreen accent={accent} onDone={() => {}}/>;
  if (name === 'login')       return <LoginScreen accent={accent} onLogin={() => {}} onSwitchRegister={() => {}}/>;
  if (name === 'register')    return <RegisterScreen accent={accent} onRegister={() => {}} onSwitchLogin={() => {}}/>;
  if (name === 'qr')          return <QRLinkScreen accent={accent} onLink={() => {}} onCancel={() => {}}/>;
  if (name === 'onboarding')  return <OnboardingScreen accent={accent} onDone={() => {}}/>;
  if (name === 'upgrade')     return <UpgradeScreen accent={accent} onClose={() => {}}/>;
  if (name === 'edit') {
    // edit-profile (showcase id 'edit-profile' → strip-hyphen → 'edit')
    return <EditProfileScreen accent={accent} onClose={() => {}}/>;
  }
  if (name === 'change')      return <ChangePasswordScreen accent={accent} onClose={() => {}}/>;
  if (name === 'user')        return <UserGuideScreen accent={accent} onClose={() => {}}/>;
  if (name === 'forgot') {
    // showcase ids forgot-phone / forgot-otp / forgot-newpw → step index
    const stepMap = { phone: 0, otp: 1, newpw: 2 };
    const step = stepMap[overlay] ?? 0;
    return <ForgotPasswordScreen accent={accent} initialStep={step} onDone={() => {}} onCancel={() => {}}/>;
  }
  if (name === 'reply') {
    const seed = window.SAMPLE_MESSAGES[0];
    const m = { ...seed, ts: Date.now() - 60000, matched: true };
    return <ReplyScreen msg={m} accent={accent} onClose={() => {}}/>;
  }

  // Tab screens — wrap in TopBar + tab content + BottomTab
  const titles = {
    home: 'Canh me', messages: 'Tin nhắn', notifications: 'Thông báo',
    settings: 'Cài đặt', account: 'Tài khoản',
  };
  const tab = name;
  const [s] = useStore();

  // Apply msgTab override locally (read by MessagesScreen via store) — only
  // for messages screen; sync once on mount.
  React.useEffect(() => {
    if (tab === 'messages' && msgTab && s.msgTab !== msgTab) {
      CZ_STORE.set({ msgTab });
    }
  }, []);

  let content = null;
  if (tab === 'home') content = <HomeScreen accent={accent} voiceStyle={voiceStyle}/>;
  if (tab === 'messages') content = <MessagesScreen accent={accent}/>;
  if (tab === 'notifications') content = <NotificationsScreen accent={accent}/>;
  if (tab === 'settings') content = (
    <SettingsScreen accent={accent}
      voiceStyle={voiceStyle} setVoiceStyle={() => {}}
      noticeStyle={noticeStyle} setNoticeStyle={() => {}}/>
  );
  if (tab === 'account') content = <AccountScreen accent={accent}/>;

  // For the home+notice variant, render a synthesized notice card on top
  const noticeOverlay = overlay === 'notice' ? (() => {
    const seed = window.SAMPLE_MESSAGES[0];
    const m = { ...seed, ts: Date.now(), matched: true };
    return (
      <NoticeCard
        msg={m}
        accent={accent}
        voiceStyle={voiceStyle}
        voiceOn={true}
        duration={9999}
        onAccept={() => {}}
        onReply={() => {}}
        onDismiss={() => {}}/>
    );
  })() : null;

  return (
    <div style={{
      height: '100%', display: 'flex', flexDirection: 'column',
      position: 'relative', background: CZ_CSS.bg,
      fontFamily: CZ_CSS.font, fontSize: s.fontSize, color: CZ_CSS.text,
    }}>
      <TopBar title={titles[tab]} accent={accent}/>
      <div style={{ flex: 1, overflow: 'auto' }}>{content}</div>
      <BottomTab tab={tab} accent={accent} onChange={() => {}}/>
      {noticeOverlay}
    </div>
  );
}

Object.assign(window, { ShowcaseScreen, SHOWCASE_SCREENS });
