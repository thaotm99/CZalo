// App.jsx — assembles the CZalo prototype.
// Mounts the same store-backed app inside an iOS frame AND an Android frame
// inside a DesignCanvas, with Tweaks for visual variants.

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "#2F80FF",
  "voiceStyle": "waveform",
  "noticeStyle": "top",
  "density": "regular",
  "showBothFrames": true,
  "showAllScreens": true
}/*EDITMODE-END*/;

function PhoneApp({ accent, voiceStyle, noticeStyle, setVoiceStyle, setNoticeStyle }) {
  const [s] = useStore();
  const [authMode, setAuthMode] = React.useState('login'); // 'login' | 'register' | 'forgot'

  // Splash logic
  if (!s.booted) return <SplashScreen accent={accent} onDone={() => CZ.bootDone()}/>;
  // Auth (login / register / forgot)
  if (!s.authed) {
    if (authMode === 'forgot') return <ForgotPasswordScreen accent={accent}
      onDone={() => setAuthMode('login')}
      onCancel={() => setAuthMode('login')}/>;
    return authMode === 'register'
      ? <RegisterScreen accent={accent} onRegister={(p) => CZ.login(p)} onSwitchLogin={() => setAuthMode('login')}/>
      : <LoginScreen accent={accent} onLogin={(p) => CZ.login(p)}
          onSwitchRegister={() => setAuthMode('register')}
          onForgot={() => setAuthMode('forgot')}/>;
  }
  // Link Zalo
  if (!s.linked) return <QRLinkScreen accent={accent} onLink={() => CZ.linkAccount()} onCancel={() => CZ.linkAccount()}/>;
  // Onboarding
  if (!s.onboarded) return <OnboardingScreen accent={accent} onDone={(kws) => CZ.finishOnboarding(kws)}/>;

  // Modal screens
  if (s.screen === 'upgrade') return <UpgradeScreen accent={accent} onClose={() => CZ.closeScreen()}/>;
  if (s.screen === 'reply') return <ReplyScreen msg={s.replyTo} accent={accent} onClose={() => CZ.closeScreen()}/>;
  if (s.screen === 'edit-profile') return <EditProfileScreen accent={accent} onClose={() => CZ.closeScreen()}/>;
  if (s.screen === 'change-password') return <ChangePasswordScreen accent={accent} onClose={() => CZ.closeScreen()}/>;
  if (s.screen === 'user-guide') return <UserGuideScreen accent={accent} onClose={() => CZ.closeScreen()}/>;
  if (s.screen === 'forgot-password') return <ForgotPasswordScreen accent={accent}
    onDone={() => CZ.closeScreen()} onCancel={() => CZ.closeScreen()}/>;

  // Main tab navigation
  const tab = s.tab;
  let title = '';
  if (tab === 'home') title = 'Canh me';
  if (tab === 'messages') title = 'Tin nhắn';
  if (tab === 'notifications') title = 'Thông báo';
  if (tab === 'settings') title = 'Cài đặt';
  if (tab === 'account') title = 'Tài khoản';

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', position: 'relative', background: CZ_CSS.bg, fontFamily: CZ_CSS.font, fontSize: s.fontSize, color: CZ_CSS.text }}>
      <TopBar title={title} accent={accent}/>

      <div style={{ flex: 1, overflow: 'auto' }}>
        {tab === 'home' && <HomeScreen accent={accent} voiceStyle={voiceStyle}/>}
        {tab === 'messages' && <MessagesScreen accent={accent}/>}
        {tab === 'notifications' && <NotificationsScreen accent={accent}/>}
        {tab === 'settings' && <SettingsScreen accent={accent} voiceStyle={voiceStyle} setVoiceStyle={setVoiceStyle} noticeStyle={noticeStyle} setNoticeStyle={setNoticeStyle}/>}
        {tab === 'account' && <AccountScreen accent={accent}/>}
      </div>

      <BottomTab tab={tab} accent={accent} onChange={CZ.goTab}/>

      {s.notice && (
        <NoticeOverlay
          msg={s.notice}
          accent={accent}
          voiceStyle={voiceStyle}
          noticeStyle={noticeStyle}
          voiceOn={s.voiceOn}
          duration={s.noticeDuration}
          onAccept={(m) => CZ.acceptCuoc(m)}
          onReply={(m) => { CZ.openReply(m); }}
          onDismiss={() => CZ.dismissNotice()}/>
      )}
      {s.toast && <SendToast toast={s.toast} accent={accent}/>}
    </div>
  );
}

function NoticeOverlay({ msg, accent, voiceStyle, noticeStyle, voiceOn, duration, onAccept, onReply, onDismiss }) {
  // 'top' = NoticeCard (existing behaviour)
  // 'center' = centered modal
  // 'bottom' = floating bubble bottom
  if (noticeStyle === 'top') {
    return <NoticeCard msg={msg} accent={accent} voiceStyle={voiceStyle} voiceOn={voiceOn} duration={duration}
      onAccept={onAccept} onReply={onReply} onDismiss={onDismiss}/>;
  }
  if (noticeStyle === 'center') return <NoticeCenter msg={msg} accent={accent} voiceStyle={voiceStyle} voiceOn={voiceOn} duration={duration} onAccept={onAccept} onReply={onReply} onDismiss={onDismiss}/>;
  return <NoticeBottom msg={msg} accent={accent} voiceStyle={voiceStyle} voiceOn={voiceOn} duration={duration} onAccept={onAccept} onReply={onReply} onDismiss={onDismiss}/>;
}

function NoticeCenter({ msg, accent, voiceStyle, voiceOn, duration, onAccept, onReply, onDismiss }) {
  React.useEffect(() => { const t = setTimeout(() => onDismiss('timeout'), duration * 1000); return () => clearTimeout(t); }, [msg]);
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 100, background: 'rgba(15,23,42,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, animation: 'cz-fade-in .2s' }}>
      <div style={{ background: '#fff', borderRadius: 22, padding: 20, width: '100%', maxWidth: 340, animation: 'cz-bounce-in .3s', fontFamily: CZ_CSS.font }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <div style={{ width: 32, height: 32, borderRadius: 10, background: `linear-gradient(135deg, ${accent}, ${shade(accent,-12)})`, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 13 }}>Cz</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11, color: CZ_CSS.muted, fontWeight: 700, letterSpacing: 0.4 }}>CUỐC MỚI KHỚP</div>
            <div style={{ fontSize: 13, color: CZ_CSS.text, fontWeight: 600 }}>{msg.group}</div>
          </div>
          {voiceOn && <VoiceIndicator style={voiceStyle} color={accent}/>}
        </div>
        <div style={{ background: CZ_CSS.bg, borderRadius: 12, padding: 14, marginBottom: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: CZ_CSS.text }}>{msg.sender}</div>
          <div style={{ fontSize: 14, color: CZ_CSS.text, marginTop: 4, lineHeight: 1.4 }}>{msg.text}</div>
        </div>
        <MatchedChips text={msg.text} accent={accent}/>
        <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
          <button onClick={() => onDismiss('skip')} style={btnSecondary}>Bỏ qua</button>
          <button onClick={() => onAccept(msg)} style={{ ...btnPrimary, background: accent }}>Nhận cuốc</button>
        </div>
      </div>
    </div>
  );
}

function NoticeBottom({ msg, accent, voiceStyle, voiceOn, duration, onAccept, onReply, onDismiss }) {
  React.useEffect(() => { const t = setTimeout(() => onDismiss('timeout'), duration * 1000); return () => clearTimeout(t); }, [msg]);
  return (
    <div style={{ position: 'absolute', left: 12, right: 12, bottom: 96, zIndex: 100, pointerEvents: 'none', fontFamily: CZ_CSS.font }}>
      <div style={{
        pointerEvents: 'auto',
        background: '#fff', borderRadius: 18,
        padding: '12px 14px',
        boxShadow: '0 12px 40px rgba(15,23,42,0.2), 0 0 0 1px rgba(15,23,42,0.06)',
        animation: 'cz-slide-up .35s cubic-bezier(.2,.8,.3,1)',
        display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <div style={{
          width: 38, height: 38, borderRadius: 19, background: msg.avatar,
          color: '#fff', fontWeight: 700, fontSize: 14,
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>{msg.sender[0]}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 11, color: accent, fontWeight: 700, letterSpacing: 0.3 }}>CUỐC KHỚP · {msg.group}</div>
          <div style={{ fontSize: 13, color: CZ_CSS.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {msg.text}
          </div>
        </div>
        {voiceOn && <VoiceIndicator style={voiceStyle} color={accent}/>}
        <button onClick={() => onAccept(msg)} style={{
          height: 34, padding: '0 12px', borderRadius: 10, border: 'none',
          background: accent, color: '#fff', fontSize: 12.5, fontWeight: 700,
          cursor: 'pointer', fontFamily: 'inherit',
        }}>Nhận</button>
        <button onClick={() => onDismiss('manual')} style={{ ...iconBtn, width: 28, height: 28 }}>
          <Ic.close style={{ width: 12, height: 12 }}/>
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Send confirmation toast — appears briefly after auto-reply fires
// ─────────────────────────────────────────────────────────────
function SendToast({ toast, accent }) {
  return (
    <div style={{
      position: 'absolute', left: 0, right: 0, bottom: 110, zIndex: 200,
      display: 'flex', justifyContent: 'center', pointerEvents: 'none',
      fontFamily: CZ_CSS.font,
    }}>
      <div style={{
        background: '#0F172A', color: '#fff',
        borderRadius: 14, padding: '10px 14px',
        boxShadow: '0 12px 30px rgba(15,23,42,0.35)',
        display: 'flex', alignItems: 'center', gap: 10,
        maxWidth: '88%',
        animation: 'cz-toast-in .35s cubic-bezier(.2,.8,.3,1)',
        pointerEvents: 'auto',
      }}>
        <div style={{
          width: 30, height: 30, borderRadius: 15,
          background: '#10B981', color: '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          animation: 'cz-bounce-in .35s',
        }}>
          <Ic.check style={{ width: 16, height: 16 }}/>
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 10.5, color: 'rgba(255,255,255,0.6)', fontWeight: 700, letterSpacing: 0.4 }}>
            ĐÃ GỬI ZALO · {toast.sender}
          </div>
          <div style={{ fontSize: 13, color: '#fff', marginTop: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 220 }}>
            "{toast.text}"
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Top bar (status-bar-aware)
// ─────────────────────────────────────────────────────────────
function TopBar({ title, accent }) {
  const [s] = useStore();
  return (
    <div style={{ paddingTop: 52, padding: '52px 16px 8px', background: '#fff', borderBottom: `1px solid ${CZ_CSS.line}`, display: 'flex', alignItems: 'center', gap: 10 }}>
      <CZLogo size={32} color={accent}/>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 11, color: CZ_CSS.muted, fontWeight: 600, letterSpacing: 0.3 }}>CZALO</div>
        <div style={{ fontSize: 17, fontWeight: 800, color: CZ_CSS.text, letterSpacing: -0.3, marginTop: -1 }}>{title}</div>
      </div>
      <button onClick={() => CZ.goScreen('upgrade')} style={{
        height: 28, padding: '0 10px', borderRadius: 999, border: 'none',
        background: `${accent}14`, color: accent, fontSize: 11, fontWeight: 700,
        cursor: 'pointer', fontFamily: 'inherit',
        display: 'flex', alignItems: 'center', gap: 3,
      }}>
        <Ic.zap style={{ width: 11, height: 11 }}/>
        PRO
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Bottom tab
// ─────────────────────────────────────────────────────────────
function BottomTab({ tab, accent, onChange }) {
  const items = [
    { k: 'home', icon: Ic.home, label: 'Canh me' },
    { k: 'messages', icon: Ic.chat, label: 'Tin nhắn' },
    { k: 'notifications', icon: Ic.bell, label: 'Thông báo' },
    { k: 'settings', icon: Ic.cog, label: 'Cài đặt' },
    { k: 'account', icon: Ic.user, label: 'Tài khoản' },
  ];
  return (
    <div style={{
      position: 'absolute', left: 0, right: 0, bottom: 0,
      background: '#fff', borderTop: `1px solid ${CZ_CSS.line}`,
      paddingTop: 8, paddingBottom: 26,
      display: 'flex', justifyContent: 'space-around',
      boxShadow: '0 -2px 12px rgba(15,23,42,0.04)',
      fontFamily: CZ_CSS.font,
    }}>
      {items.map(({ k, icon: I, label }) => {
        const active = tab === k;
        return (
          <button key={k} onClick={() => onChange(k)} style={{
            background: 'none', border: 'none', padding: 0,
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
            color: active ? accent : CZ_CSS.faint, cursor: 'pointer', fontFamily: 'inherit',
            flex: 1,
          }}>
            <I style={{ width: 22, height: 22 }}/>
            <span style={{ fontSize: 10, fontWeight: active ? 700 : 500 }}>{label}</span>
          </button>
        );
      })}
    </div>
  );
}

Object.assign(window, { PhoneApp, NoticeOverlay, NoticeCenter, NoticeBottom, TopBar, BottomTab, SendToast, TWEAK_DEFAULTS });
