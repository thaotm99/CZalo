// Login + Register screens — phone-based auth.
// Flow: Splash → Login/Register → QR Link Zalo → Onboarding → Tabs.

// Vietnamese phone validation: starts with 0, 10 digits total (e.g. 0912345678)
function isValidPhone(p) {
  return /^0\d{9}$/.test(p.replace(/\s/g, ''));
}

// Format phone as "0912 345 678" for display
function formatPhone(p) {
  const digits = p.replace(/\D/g, '').slice(0, 10);
  if (digits.length <= 4) return digits;
  if (digits.length <= 7) return digits.slice(0, 4) + ' ' + digits.slice(4);
  return digits.slice(0, 4) + ' ' + digits.slice(4, 7) + ' ' + digits.slice(7);
}

// ─────────────────────────────────────────────────────────────
// Field — shared input control
// ─────────────────────────────────────────────────────────────
function Field({ label, type = 'text', value, onChange, placeholder, error, accent, icon, autoFocus, onEnter, maxLength }) {
  const [focused, setFocused] = React.useState(false);
  const [show, setShow] = React.useState(false);
  const isPwd = type === 'password';
  const actualType = isPwd && !show ? 'password' : (type === 'tel' ? 'tel' : 'text');
  const borderColor = error ? '#EF4444' : (focused ? accent : CZ_CSS.line);
  return (
    <div>
      <label style={{ fontSize: 12, fontWeight: 600, color: CZ_CSS.muted, marginBottom: 6, display: 'block' }}>{label}</label>
      <div style={{
        background: '#fff', borderRadius: 12, padding: '0 12px',
        border: `1.5px solid ${borderColor}`,
        display: 'flex', alignItems: 'center', gap: 8,
        height: 50, transition: 'border-color .15s',
      }}>
        {icon && <div style={{ color: focused ? accent : CZ_CSS.muted, display: 'flex' }}>{icon}</div>}
        <input
          type={actualType}
          inputMode={type === 'tel' ? 'numeric' : undefined}
          autoFocus={autoFocus}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={(e) => { if (e.key === 'Enter' && onEnter) onEnter(); }}
          placeholder={placeholder}
          maxLength={maxLength}
          style={{
            flex: 1, border: 'none', outline: 'none',
            fontSize: 15, fontFamily: 'inherit',
            background: 'transparent', color: CZ_CSS.text,
            letterSpacing: type === 'tel' ? 0.5 : 0,
            fontVariantNumeric: type === 'tel' ? 'tabular-nums' : 'normal',
          }}/>
        {isPwd && (
          <button onClick={() => setShow(!show)} style={{
            background: 'none', border: 'none', padding: 6,
            color: CZ_CSS.muted, cursor: 'pointer', display: 'flex', alignItems: 'center',
          }} aria-label={show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}>
            {show
              ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M3 3l18 18M10.6 6.1A10 10 0 0 1 12 6c5 0 9 4 10 6-0.5 1-1.7 2.4-3.4 3.6M6.6 7.6C4.5 9 3 11 2 12c1 2 5 6 10 6 1.7 0 3.2-.4 4.5-1.1M9.9 9.9a3 3 0 0 0 4.2 4.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
              : <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8"/></svg>
            }
          </button>
        )}
      </div>
      {error && <div style={{ fontSize: 12, color: '#EF4444', marginTop: 6, display: 'flex', alignItems: 'center', gap: 4 }}>
        <span style={{ fontSize: 12 }}>⚠</span> {error}
      </div>}
    </div>
  );
}

const PhoneIcon = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path d="M5 4a2 2 0 0 1 2-2h2l2 4-2 1c1 2 3 4 5 5l1-2 4 2v2a2 2 0 0 1-2 2c-7 0-14-7-14-14z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
  </svg>
);
const LockIcon = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <rect x="4" y="10" width="16" height="11" rx="2" stroke="currentColor" strokeWidth="1.8"/>
    <path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="1.8"/>
  </svg>
);

// ─────────────────────────────────────────────────────────────
// LoginScreen
// ─────────────────────────────────────────────────────────────
function LoginScreen({ accent, onLogin, onSwitchRegister, onForgot }) {
  const [phone, setPhone] = React.useState('');
  const [pw, setPw] = React.useState('');
  const [err, setErr] = React.useState({});
  const [submitting, setSubmitting] = React.useState(false);

  function submit() {
    const e = {};
    if (!phone.trim()) e.phone = 'Vui lòng nhập số điện thoại';
    else if (!isValidPhone(phone)) e.phone = 'Số điện thoại không hợp lệ';
    if (!pw) e.pw = 'Vui lòng nhập mật khẩu';
    else if (pw.length < 6) e.pw = 'Mật khẩu tối thiểu 6 ký tự';
    setErr(e);
    if (Object.keys(e).length) return;
    setSubmitting(true);
    setTimeout(() => onLogin(phone.replace(/\s/g, '')), 700);
  }

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#fff', fontFamily: CZ_CSS.font, display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 1, overflow: 'auto', padding: '64px 22px 24px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, marginBottom: 32 }}>
          <CZLogo size={64} color={accent}/>
          <div style={{ fontSize: 24, fontWeight: 800, color: CZ_CSS.text, letterSpacing: -0.5, marginTop: 4 }}>Đăng nhập CZalo</div>
          <div style={{ fontSize: 13, color: CZ_CSS.muted, textAlign: 'center', maxWidth: 280, lineHeight: 1.45 }}>
            Đăng nhập để bắt đầu canh cuốc qua tin nhắn Zalo
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Field
            label="Số điện thoại"
            type="tel"
            value={phone}
            onChange={(v) => { setPhone(formatPhone(v)); if (err.phone) setErr({ ...err, phone: null }); }}
            placeholder="0912 345 678"
            icon={PhoneIcon}
            error={err.phone}
            accent={accent}
            maxLength={12}
            autoFocus
            onEnter={submit}/>
          <Field
            label="Mật khẩu"
            type="password"
            value={pw}
            onChange={(v) => { setPw(v); if (err.pw) setErr({ ...err, pw: null }); }}
            placeholder="Nhập mật khẩu"
            icon={LockIcon}
            error={err.pw}
            accent={accent}
            onEnter={submit}/>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: -4 }}>
            <button onClick={onForgot} style={{
              background: 'none', border: 'none', padding: 0,
              fontSize: 13, fontWeight: 600, color: accent, cursor: 'pointer', fontFamily: 'inherit',
            }}>Quên mật khẩu?</button>
          </div>
        </div>

        <button
          onClick={submit}
          disabled={submitting}
          style={{
            width: '100%', height: 52, borderRadius: 14, border: 'none',
            background: submitting ? CZ_CSS.faint : accent,
            color: '#fff', fontSize: 15, fontWeight: 700,
            cursor: submitting ? 'default' : 'pointer', fontFamily: 'inherit',
            boxShadow: submitting ? 'none' : `0 8px 18px ${accent}55`,
            marginTop: 28, letterSpacing: 0.2,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          }}>
          {submitting && <div style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: 8, animation: 'cz-spin .8s linear infinite' }}/>}
          {submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>

        {/* Divider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '24px 0 16px' }}>
          <div style={{ flex: 1, height: 1, background: CZ_CSS.line }}/>
          <div style={{ fontSize: 11, color: CZ_CSS.faint, fontWeight: 600, letterSpacing: 0.4, textTransform: 'uppercase' }}>Hoặc</div>
          <div style={{ flex: 1, height: 1, background: CZ_CSS.line }}/>
        </div>

        {/* Zalo quick login */}
        <button style={{
          width: '100%', height: 48, borderRadius: 14,
          background: '#fff', border: `1px solid ${CZ_CSS.line}`,
          color: CZ_CSS.text, fontSize: 14, fontWeight: 600,
          cursor: 'pointer', fontFamily: 'inherit',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="#0068FF"><path d="M12 2C6.5 2 2 5.8 2 10.5c0 2.6 1.4 4.9 3.6 6.4l-.6 2.4c-.1.4.3.7.7.5l2.8-1.3c1.1.3 2.3.5 3.5.5 5.5 0 10-3.8 10-8.5S17.5 2 12 2z"/></svg>
          Đăng nhập bằng Zalo
        </button>

        <div style={{ flex: 1 }}/>

        <div style={{
          textAlign: 'center', fontSize: 13, color: CZ_CSS.muted, marginTop: 24,
        }}>
          Chưa có tài khoản?{' '}
          <button onClick={onSwitchRegister} style={{
            background: 'none', border: 'none', padding: 0,
            fontSize: 13, fontWeight: 700, color: accent, cursor: 'pointer', fontFamily: 'inherit',
          }}>Đăng ký ngay →</button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// RegisterScreen
// ─────────────────────────────────────────────────────────────
function RegisterScreen({ accent, onRegister, onSwitchLogin }) {
  const [phone, setPhone] = React.useState('');
  const [pw, setPw] = React.useState('');
  const [pw2, setPw2] = React.useState('');
  const [err, setErr] = React.useState({});
  const [submitting, setSubmitting] = React.useState(false);

  // Password strength: 0=empty, 1=weak, 2=ok, 3=strong
  const strength = React.useMemo(() => {
    if (!pw) return 0;
    let s = 0;
    if (pw.length >= 6) s++;
    if (pw.length >= 10) s++;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
    if (/\d/.test(pw) && /[^a-zA-Z0-9]/.test(pw)) s++;
    return Math.min(s, 3);
  }, [pw]);
  const strengthLabel = ['', 'Yếu', 'Khá ổn', 'Mạnh'][strength];
  const strengthColor = ['', '#EF4444', '#F59E0B', '#10B981'][strength];

  function submit() {
    const e = {};
    if (!phone.trim()) e.phone = 'Vui lòng nhập số điện thoại';
    else if (!isValidPhone(phone)) e.phone = 'Số điện thoại không hợp lệ (10 số, bắt đầu bằng 0)';
    if (!pw) e.pw = 'Vui lòng nhập mật khẩu';
    else if (pw.length < 6) e.pw = 'Mật khẩu tối thiểu 6 ký tự';
    if (!pw2) e.pw2 = 'Vui lòng nhập lại mật khẩu';
    else if (pw && pw2 !== pw) e.pw2 = 'Mật khẩu nhập lại không khớp';
    setErr(e);
    if (Object.keys(e).length) return;
    setSubmitting(true);
    setTimeout(() => onRegister(phone.replace(/\s/g, '')), 800);
  }

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#fff', fontFamily: CZ_CSS.font, display: 'flex', flexDirection: 'column' }}>
      {/* Back chip */}
      <div style={{ padding: '52px 16px 0' }}>
        <button onClick={onSwitchLogin} style={iconBtn} aria-label="Quay lại">
          <Ic.back style={{ width: 20, height: 20 }}/>
        </button>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: '12px 22px 24px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ marginBottom: 28 }}>
          <CZLogo size={52} color={accent}/>
          <div style={{ fontSize: 24, fontWeight: 800, color: CZ_CSS.text, letterSpacing: -0.5, marginTop: 16 }}>Tạo tài khoản</div>
          <div style={{ fontSize: 13, color: CZ_CSS.muted, marginTop: 6, lineHeight: 1.45 }}>
            Đăng ký bằng số điện thoại để bắt đầu sử dụng CZalo miễn phí
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Field
            label="Số điện thoại"
            type="tel"
            value={phone}
            onChange={(v) => { setPhone(formatPhone(v)); if (err.phone) setErr({ ...err, phone: null }); }}
            placeholder="Nhập số điện thoại"
            icon={PhoneIcon}
            error={err.phone}
            accent={accent}
            maxLength={12}
            autoFocus
            onEnter={submit}/>
          <div>
            <Field
              label="Mật khẩu"
              type="password"
              value={pw}
              onChange={(v) => { setPw(v); if (err.pw) setErr({ ...err, pw: null }); }}
              placeholder="Tối thiểu 6 ký tự"
              icon={LockIcon}
              error={err.pw}
              accent={accent}
              onEnter={submit}/>
            {/* Strength meter */}
            {pw && !err.pw && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
                <div style={{ display: 'flex', gap: 3, flex: 1 }}>
                  {[1, 2, 3].map(i => (
                    <div key={i} style={{
                      flex: 1, height: 4, borderRadius: 2,
                      background: strength >= i ? strengthColor : CZ_CSS.line,
                      transition: 'background .2s',
                    }}/>
                  ))}
                </div>
                <div style={{ fontSize: 11, fontWeight: 600, color: strengthColor }}>{strengthLabel}</div>
              </div>
            )}
          </div>
          <Field
            label="Nhập lại mật khẩu"
            type="password"
            value={pw2}
            onChange={(v) => { setPw2(v); if (err.pw2) setErr({ ...err, pw2: null }); }}
            placeholder="Nhập lại mật khẩu"
            icon={LockIcon}
            error={err.pw2}
            accent={accent}
            onEnter={submit}/>
        </div>

        <div style={{ fontSize: 12, color: CZ_CSS.muted, lineHeight: 1.5, marginTop: 18 }}>
          Bằng việc đăng ký, bạn đồng ý với <b style={{ color: CZ_CSS.text }}>Điều khoản sử dụng</b> và <b style={{ color: CZ_CSS.text }}>Chính sách bảo mật</b> của CZalo.
        </div>

        <button
          onClick={submit}
          disabled={submitting}
          style={{
            width: '100%', height: 52, borderRadius: 14, border: 'none',
            background: submitting ? CZ_CSS.faint : accent,
            color: '#fff', fontSize: 15, fontWeight: 700,
            cursor: submitting ? 'default' : 'pointer', fontFamily: 'inherit',
            boxShadow: submitting ? 'none' : `0 8px 18px ${accent}55`,
            marginTop: 18, letterSpacing: 0.2,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          }}>
          {submitting && <div style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: 8, animation: 'cz-spin .8s linear infinite' }}/>}
          {submitting ? 'Đang tạo tài khoản...' : 'Tạo tài khoản'}
        </button>

        <div style={{ flex: 1 }}/>

        <div style={{
          textAlign: 'center', fontSize: 13, color: CZ_CSS.muted, marginTop: 24,
        }}>
          Đã có tài khoản?{' '}
          <button onClick={onSwitchLogin} style={{
            background: 'none', border: 'none', padding: 0,
            fontSize: 13, fontWeight: 700, color: accent, cursor: 'pointer', fontFamily: 'inherit',
          }}>Đăng nhập</button>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { LoginScreen, RegisterScreen, Field, isValidPhone, formatPhone });
