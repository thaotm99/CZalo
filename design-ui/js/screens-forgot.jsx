// ForgotPasswordScreen — 3-step flow: phone → OTP → new password.
// Reusable from both Login ("Quên mật khẩu?") and Change Password ("Quên mật khẩu hiện tại?").

function ForgotPasswordScreen({ accent, onDone, onCancel, initialStep = 0 }) {
  const [step, setStep] = React.useState(initialStep); // 0=phone, 1=otp, 2=new-pw, 3=done
  const [phone, setPhone] = React.useState(initialStep > 0 ? '0912 345 678' : '');
  const [otp, setOtp] = React.useState(['', '', '', '', '', '']);
  const [pw, setPw] = React.useState('');
  const [pw2, setPw2] = React.useState('');
  const [err, setErr] = React.useState({});
  const [submitting, setSubmitting] = React.useState(false);
  const [resendSec, setResendSec] = React.useState(0);
  const otpRefs = React.useRef([]);

  // Resend countdown timer (during OTP step)
  React.useEffect(() => {
    if (step !== 1 || resendSec <= 0) return;
    const t = setTimeout(() => setResendSec(resendSec - 1), 1000);
    return () => clearTimeout(t);
  }, [step, resendSec]);

  // Password strength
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

  function submitPhone() {
    const e = {};
    if (!phone.trim()) e.phone = 'Vui lòng nhập số điện thoại';
    else if (!isValidPhone(phone)) e.phone = 'Số điện thoại không hợp lệ (10 số, bắt đầu bằng 0)';
    setErr(e);
    if (Object.keys(e).length) return;
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setStep(1);
      setResendSec(60);
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
    }, 700);
  }

  function setOtpDigit(i, v) {
    const digit = v.replace(/\D/g, '').slice(-1);
    const next = [...otp]; next[i] = digit; setOtp(next);
    if (digit && i < 5) otpRefs.current[i + 1]?.focus();
    if (err.otp) setErr({ ...err, otp: null });
  }
  function onOtpKey(i, e) {
    if (e.key === 'Backspace' && !otp[i] && i > 0) {
      otpRefs.current[i - 1]?.focus();
    }
  }
  function onOtpPaste(i, e) {
    const text = (e.clipboardData || window.clipboardData).getData('text').replace(/\D/g, '').slice(0, 6);
    if (!text) return;
    e.preventDefault();
    const next = [...otp];
    for (let k = 0; k < 6; k++) next[k] = text[k] || '';
    setOtp(next);
    const lastIdx = Math.min(text.length, 6) - 1;
    otpRefs.current[lastIdx]?.focus();
  }

  function submitOtp() {
    const code = otp.join('');
    if (code.length !== 6) { setErr({ otp: 'Vui lòng nhập đủ 6 số' }); return; }
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      // demo: any code starting with 0 fails, others pass
      if (code === '000000') { setErr({ otp: 'Mã OTP không đúng' }); return; }
      setStep(2);
    }, 700);
  }

  function submitNewPw() {
    const e = {};
    if (!pw) e.pw = 'Vui lòng nhập mật khẩu mới';
    else if (pw.length < 6) e.pw = 'Mật khẩu tối thiểu 6 ký tự';
    if (!pw2) e.pw2 = 'Vui lòng nhập lại mật khẩu';
    else if (pw && pw2 !== pw) e.pw2 = 'Mật khẩu nhập lại không khớp';
    setErr(e);
    if (Object.keys(e).length) return;
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setStep(3);
      setTimeout(() => onDone(phone.replace(/\s/g, '')), 1400);
    }, 700);
  }

  // ─── Render shared header (back + step dots) ───
  const totalSteps = 3;
  const Header = ({ title, sub }) => (
    <div style={{ padding: '52px 16px 18px', background: '#fff', borderBottom: `1px solid ${CZ_CSS.line}` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <button onClick={() => step === 0 ? onCancel() : setStep(step - 1)} style={iconBtn} aria-label="Quay lại">
          <Ic.back style={{ width: 20, height: 20 }}/>
        </button>
        <div style={{ display: 'flex', gap: 6, marginLeft: 'auto' }}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{
              width: i === step ? 22 : 6, height: 6, borderRadius: 3,
              background: i <= step ? accent : CZ_CSS.line,
              transition: 'all .25s',
            }}/>
          ))}
        </div>
        <div style={{ fontSize: 11, fontWeight: 700, color: CZ_CSS.muted, letterSpacing: 0.4, marginLeft: 8 }}>
          {Math.min(step + 1, totalSteps)}/{totalSteps}
        </div>
      </div>
      <div style={{ fontSize: 22, fontWeight: 800, color: CZ_CSS.text, letterSpacing: -0.4, lineHeight: 1.2 }}>{title}</div>
      <div style={{ fontSize: 13, color: CZ_CSS.muted, marginTop: 6, lineHeight: 1.45 }}>{sub}</div>
    </div>
  );

  const LockIc = <Ic.shield style={{ width: 16, height: 16 }}/>;

  // ─── Step 0: Enter phone ───
  if (step === 0) return (
    <div style={{ position: 'absolute', inset: 0, background: CZ_CSS.bg, fontFamily: CZ_CSS.font, display: 'flex', flexDirection: 'column' }}>
      <Header title="Quên mật khẩu?" sub="Nhập số điện thoại đã đăng ký. Chúng tôi sẽ gửi mã OTP qua Zalo để xác minh."/>
      <div style={{ flex: 1, overflow: 'auto', padding: 16 }}>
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
          onEnter={submitPhone}/>
        <div style={{
          background: `${accent}08`, border: `1px solid ${accent}20`,
          borderRadius: 12, padding: '10px 12px',
          display: 'flex', gap: 10, alignItems: 'flex-start',
          marginTop: 16, fontSize: 12, color: CZ_CSS.muted, lineHeight: 1.45,
        }}>
          <div style={{ color: accent, marginTop: 1 }}>
            <Ic.shield style={{ width: 16, height: 16 }}/>
          </div>
          <div>
            <b style={{ color: CZ_CSS.text }}>Lưu ý:</b> Mã OTP có hiệu lực trong 60 giây.
            Nếu không nhận được, kiểm tra Zalo của số điện thoại trên.
          </div>
        </div>
      </div>
      <FooterCTA
        label={submitting ? 'Đang gửi mã...' : 'Gửi mã OTP'}
        loading={submitting} onClick={submitPhone}
        accent={accent}/>
    </div>
  );

  // ─── Step 1: Enter OTP ───
  if (step === 1) return (
    <div style={{ position: 'absolute', inset: 0, background: CZ_CSS.bg, fontFamily: CZ_CSS.font, display: 'flex', flexDirection: 'column' }}>
      <Header title="Nhập mã xác minh" sub={<>Đã gửi mã 6 số tới <b style={{ color: CZ_CSS.text }}>{phone}</b> qua Zalo.</>}/>
      <div style={{ flex: 1, overflow: 'auto', padding: 16 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: CZ_CSS.muted, marginBottom: 10 }}>Mã OTP</div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between' }}>
          {otp.map((d, i) => (
            <input
              key={i}
              ref={el => otpRefs.current[i] = el}
              value={d}
              onChange={e => setOtpDigit(i, e.target.value)}
              onKeyDown={e => onOtpKey(i, e)}
              onPaste={e => onOtpPaste(i, e)}
              inputMode="numeric"
              maxLength={1}
              style={{
                width: 46, height: 56, borderRadius: 12,
                border: `1.5px solid ${err.otp ? '#EF4444' : (d ? accent : CZ_CSS.line)}`,
                outline: 'none', fontSize: 22, fontWeight: 700,
                color: CZ_CSS.text, fontFamily: 'inherit',
                textAlign: 'center', background: '#fff',
                transition: 'border-color .15s', fontVariantNumeric: 'tabular-nums',
              }}/>
          ))}
        </div>
        {err.otp && (
          <div style={{ fontSize: 12, color: '#EF4444', marginTop: 8, display: 'flex', alignItems: 'center', gap: 4 }}>
            <span>⚠</span> {err.otp}
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 18, fontSize: 13 }}>
          <div style={{ color: CZ_CSS.muted }}>
            Không nhận được mã?
          </div>
          {resendSec > 0 ? (
            <div style={{ color: CZ_CSS.faint, fontVariantNumeric: 'tabular-nums' }}>Gửi lại sau {resendSec}s</div>
          ) : (
            <button onClick={() => { setResendSec(60); setOtp(['','','','','','']); }} style={{
              background: 'none', border: 'none', padding: 0,
              color: accent, fontWeight: 700, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
            }}>Gửi lại</button>
          )}
        </div>
      </div>
      <FooterCTA
        label={submitting ? 'Đang xác minh...' : 'Xác minh'}
        loading={submitting} onClick={submitOtp}
        accent={accent}
        disabled={otp.join('').length !== 6}/>
    </div>
  );

  // ─── Step 2: Set new password ───
  if (step === 2) return (
    <div style={{ position: 'absolute', inset: 0, background: CZ_CSS.bg, fontFamily: CZ_CSS.font, display: 'flex', flexDirection: 'column' }}>
      <Header title="Tạo mật khẩu mới" sub="Đặt mật khẩu mới để truy cập tài khoản. Mật khẩu cần tối thiểu 6 ký tự."/>
      <div style={{ flex: 1, overflow: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <Field
            label="Mật khẩu mới"
            type="password"
            value={pw}
            onChange={(v) => { setPw(v); if (err.pw) setErr({ ...err, pw: null }); }}
            placeholder="Tối thiểu 6 ký tự"
            icon={LockIc}
            error={err.pw}
            accent={accent}
            autoFocus/>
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
          placeholder="Nhập lại mật khẩu mới"
          icon={LockIc}
          error={err.pw2}
          accent={accent}
          onEnter={submitNewPw}/>
      </div>
      <FooterCTA
        label={submitting ? 'Đang lưu...' : 'Đặt lại mật khẩu'}
        loading={submitting} onClick={submitNewPw}
        accent={accent}/>
    </div>
  );

  // ─── Step 3: Done ───
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#fff', fontFamily: CZ_CSS.font, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, gap: 20 }}>
      <div style={{
        width: 88, height: 88, borderRadius: 44,
        background: '#10B981', color: '#fff',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 12px 28px rgba(16,185,129,0.4)',
        animation: 'cz-bounce-in .4s',
      }}>
        <Ic.check style={{ width: 44, height: 44 }}/>
      </div>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 22, fontWeight: 800, color: CZ_CSS.text, letterSpacing: -0.4 }}>Đặt lại thành công!</div>
        <div style={{ fontSize: 14, color: CZ_CSS.muted, marginTop: 8, lineHeight: 1.45, maxWidth: 280 }}>
          Bạn có thể đăng nhập lại bằng mật khẩu mới ngay bây giờ.
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: CZ_CSS.faint, marginTop: 4 }}>
        <div style={{ width: 14, height: 14, border: `2px solid ${CZ_CSS.faint}`, borderTopColor: 'transparent', borderRadius: 7, animation: 'cz-spin .8s linear infinite' }}/>
        <span>Tự động chuyển về đăng nhập...</span>
      </div>
    </div>
  );
}

function FooterCTA({ label, onClick, loading, disabled, accent }) {
  const off = disabled || loading;
  return (
    <div style={{ padding: 16, paddingBottom: 28, background: '#fff', borderTop: `1px solid ${CZ_CSS.line}` }}>
      <button onClick={onClick} disabled={off} style={{
        width: '100%', height: 52, borderRadius: 14, border: 'none',
        background: off ? CZ_CSS.line : accent,
        color: off ? CZ_CSS.faint : '#fff',
        fontSize: 15, fontWeight: 700, cursor: off ? 'default' : 'pointer',
        fontFamily: 'inherit', letterSpacing: 0.1,
        boxShadow: off ? 'none' : `0 8px 18px ${accent}55`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        transition: 'all .15s',
      }}>
        {loading && <div style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: 8, animation: 'cz-spin .8s linear infinite' }}/>}
        {label}
      </button>
    </div>
  );
}

Object.assign(window, { ForgotPasswordScreen, FooterCTA });
