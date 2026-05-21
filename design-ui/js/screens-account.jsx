// Account sub-screens: edit profile, change password, user guide

// ─────────────────────────────────────────────────────────────
// Shared modal shell with back button + title
// ─────────────────────────────────────────────────────────────
function ModalScreen({ title, accent, onClose, children, footer }) {
  return (
    <div style={{ position: 'absolute', inset: 0, background: CZ_CSS.bg, fontFamily: CZ_CSS.font, display: 'flex', flexDirection: 'column' }}>
      <div style={{
        padding: '52px 14px 12px', background: '#fff',
        borderBottom: `1px solid ${CZ_CSS.line}`,
        display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <button onClick={onClose} style={iconBtn} aria-label="Quay lại">
          <Ic.back style={{ width: 20, height: 20 }}/>
        </button>
        <div style={{ flex: 1, fontSize: 16, fontWeight: 700, color: CZ_CSS.text, marginRight: 36, textAlign: 'center' }}>{title}</div>
      </div>
      <div style={{ flex: 1, overflow: 'auto' }}>{children}</div>
      {footer && (
        <div style={{ padding: 14, paddingBottom: 28, background: '#fff', borderTop: `1px solid ${CZ_CSS.line}` }}>
          {footer}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Edit Profile
// ─────────────────────────────────────────────────────────────
function EditProfileScreen({ accent, onClose }) {
  const [s] = useStore();
  const [name, setName] = React.useState('Tài xế CZ');
  const [phone, setPhone] = React.useState(s.phone ? formatPhone(s.phone) : '0912 345 678');
  const [email, setEmail] = React.useState('');
  const [vehicle, setVehicle] = React.useState('Innova');
  const [seats, setSeats] = React.useState('7');
  const [plate, setPlate] = React.useState('30A-123.45');
  const [saved, setSaved] = React.useState(false);

  function save() {
    setSaved(true);
    setTimeout(() => onClose(), 700);
  }

  return (
    <ModalScreen title="Thông tin cá nhân" accent={accent} onClose={onClose}
      footer={
        <button onClick={save} style={{
          width: '100%', height: 50, borderRadius: 14, border: 'none',
          background: saved ? '#10B981' : accent, color: '#fff',
          fontSize: 15, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
          boxShadow: `0 8px 18px ${accent}44`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          transition: 'background .2s',
        }}>
          {saved && <Ic.check style={{ width: 18, height: 18 }}/>}
          {saved ? 'Đã lưu' : 'Lưu thay đổi'}
        </button>
      }>
      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 18 }}>
        {/* Avatar */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <div style={{ position: 'relative' }}>
            <div style={{
              width: 88, height: 88, borderRadius: 44,
              background: `linear-gradient(135deg, ${accent}, ${shade(accent,-12)})`,
              color: '#fff', fontSize: 32, fontWeight: 800,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: `0 8px 20px ${accent}44`,
            }}>{name[0] || 'T'}</div>
            <button style={{
              position: 'absolute', bottom: 0, right: 0,
              width: 28, height: 28, borderRadius: 14,
              background: '#fff', border: `1px solid ${CZ_CSS.line}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', boxShadow: '0 2px 6px rgba(15,23,42,0.15)',
            }}>
              <Ic.edit style={{ width: 13, height: 13, color: CZ_CSS.muted }}/>
            </button>
          </div>
          <button style={{ background: 'none', border: 'none', color: accent, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
            Thay đổi ảnh đại diện
          </button>
        </div>

        <Section title="Thông tin liên hệ">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Field label="Họ tên" value={name} onChange={setName} placeholder="Nhập họ tên" accent={accent}/>
            <Field label="Số điện thoại" type="tel" value={phone}
              onChange={(v) => setPhone(formatPhone(v))} placeholder="0912 345 678"
              accent={accent} icon={<Ic.user style={{ width: 16, height: 16 }}/>}
              maxLength={12}/>
            <Field label="Email (tuỳ chọn)" value={email} onChange={setEmail} placeholder="tenban@gmail.com" accent={accent}/>
          </div>
        </Section>

        <Section title="Thông tin xe">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Field label="Loại xe" value={vehicle} onChange={setVehicle} placeholder="VD: Innova, Vios..." accent={accent}/>
            <div style={{ display: 'flex', gap: 10 }}>
              <div style={{ flex: 1 }}>
                <Field label="Số chỗ" value={seats} onChange={setSeats} placeholder="7" accent={accent}/>
              </div>
              <div style={{ flex: 2 }}>
                <Field label="Biển số xe" value={plate} onChange={setPlate} placeholder="30A-123.45" accent={accent}/>
              </div>
            </div>
          </div>
        </Section>
      </div>
    </ModalScreen>
  );
}

// ─────────────────────────────────────────────────────────────
// Change Password
// ─────────────────────────────────────────────────────────────
function ChangePasswordScreen({ accent, onClose }) {
  const [cur, setCur] = React.useState('');
  const [pw, setPw] = React.useState('');
  const [pw2, setPw2] = React.useState('');
  const [err, setErr] = React.useState({});
  const [submitting, setSubmitting] = React.useState(false);
  const [done, setDone] = React.useState(false);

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
    if (!cur) e.cur = 'Vui lòng nhập mật khẩu hiện tại';
    if (!pw) e.pw = 'Vui lòng nhập mật khẩu mới';
    else if (pw.length < 6) e.pw = 'Mật khẩu tối thiểu 6 ký tự';
    else if (pw === cur) e.pw = 'Mật khẩu mới phải khác mật khẩu cũ';
    if (!pw2) e.pw2 = 'Vui lòng nhập lại mật khẩu';
    else if (pw && pw2 !== pw) e.pw2 = 'Mật khẩu nhập lại không khớp';
    setErr(e);
    if (Object.keys(e).length) return;
    setSubmitting(true);
    setTimeout(() => { setSubmitting(false); setDone(true); setTimeout(() => onClose(), 1100); }, 700);
  }

  const LockIc = <Ic.shield style={{ width: 16, height: 16 }}/>;

  return (
    <ModalScreen title="Đổi mật khẩu" accent={accent} onClose={onClose}
      footer={
        <button onClick={submit} disabled={submitting || done} style={{
          width: '100%', height: 50, borderRadius: 14, border: 'none',
          background: done ? '#10B981' : (submitting ? CZ_CSS.faint : accent),
          color: '#fff', fontSize: 15, fontWeight: 700,
          cursor: (submitting || done) ? 'default' : 'pointer', fontFamily: 'inherit',
          boxShadow: submitting ? 'none' : `0 8px 18px ${accent}44`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        }}>
          {submitting && <div style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: 8, animation: 'cz-spin .8s linear infinite' }}/>}
          {done && <Ic.check style={{ width: 18, height: 18 }}/>}
          {done ? 'Đã đổi mật khẩu' : (submitting ? 'Đang xử lý...' : 'Đổi mật khẩu')}
        </button>
      }>
      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{
          background: `${accent}08`, border: `1px solid ${accent}20`,
          borderRadius: 12, padding: '10px 12px',
          display: 'flex', gap: 10, alignItems: 'flex-start',
        }}>
          <div style={{ color: accent, marginTop: 1 }}>
            <Ic.shield style={{ width: 16, height: 16 }}/>
          </div>
          <div style={{ fontSize: 12, color: CZ_CSS.muted, lineHeight: 1.45 }}>
            Mật khẩu mạnh nên có ít nhất 6 ký tự, kết hợp chữ và số.
          </div>
        </div>

        <Field
          label="Mật khẩu hiện tại"
          type="password"
          value={cur}
          onChange={(v) => { setCur(v); if (err.cur) setErr({ ...err, cur: null }); }}
          placeholder="Nhập mật khẩu hiện tại"
          icon={LockIc}
          error={err.cur}
          accent={accent}/>

        <div>
          <Field
            label="Mật khẩu mới"
            type="password"
            value={pw}
            onChange={(v) => { setPw(v); if (err.pw) setErr({ ...err, pw: null }); }}
            placeholder="Tối thiểu 6 ký tự"
            icon={LockIc}
            error={err.pw}
            accent={accent}/>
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
          label="Nhập lại mật khẩu mới"
          type="password"
          value={pw2}
          onChange={(v) => { setPw2(v); if (err.pw2) setErr({ ...err, pw2: null }); }}
          placeholder="Nhập lại mật khẩu"
          icon={LockIc}
          error={err.pw2}
          accent={accent}/>

        <button onClick={() => CZ.goScreen('forgot-password')} style={{
          background: 'none', border: 'none', padding: '6px 0',
          fontSize: 13, fontWeight: 600, color: accent, cursor: 'pointer',
          fontFamily: 'inherit', alignSelf: 'flex-start',
        }}>
          Quên mật khẩu hiện tại?
        </button>
      </div>
    </ModalScreen>
  );
}

// ─────────────────────────────────────────────────────────────
// User Guide
// ─────────────────────────────────────────────────────────────
function UserGuideScreen({ accent, onClose }) {
  const steps = [
    {
      icon: <Ic.qr style={{ width: 22, height: 22 }}/>,
      title: 'Liên kết tài khoản Zalo',
      desc: 'Mở Zalo trên điện thoại khác → Cá nhân → Thiết bị → Thêm thiết bị, rồi quét mã QR trong CZalo. Đây là bước bắt buộc để app đọc được tin nhắn nhóm.',
      tip: 'CZalo chỉ đọc tin nhắn để lọc, không gửi bất cứ thông tin nào ra ngoài.',
    },
    {
      icon: <Ic.pin style={{ width: 22, height: 22 }}/>,
      title: 'Thiết lập từ khoá lọc cuốc',
      desc: 'Vào Cài đặt → Từ khoá lọc cuốc, thêm các địa điểm hoặc tuyến bạn hay chạy (VD: "Hà Nội", "Hải Phòng", "Nội Bài"). App sẽ chỉ bắn thông báo khi tin nhắn chứa các từ này.',
      tip: 'Có thể dùng cả "Bỏ qua tin có các từ này" để loại tin spam như rao xe, bán đồ.',
    },
    {
      icon: <Ic.ear style={{ width: 22, height: 22 }}/>,
      title: 'Bật canh me',
      desc: 'Ở màn Canh me, đảm bảo trạng thái "Đang canh me" (vòng tròn nháy xanh). App sẽ chạy nền, lắng nghe tin nhắn Zalo mới và lọc realtime.',
      tip: 'Khi không cần, bấm "Tạm dừng" để tiết kiệm pin.',
    },
    {
      icon: <Ic.bell style={{ width: 22, height: 22 }}/>,
      title: 'Nhận thông báo có giọng nói',
      desc: 'Khi có tin khớp, notice card trượt từ trên xuống với giọng đọc tự động. Vuốt lên để bỏ qua, hoặc bấm Trả lời / Nhận cuốc ngay từ notice.',
      tip: 'Tuỳ chỉnh kiểu notice và voice indicator trong Cài đặt → Thông báo.',
    },
    {
      icon: <Ic.send style={{ width: 22, height: 22 }}/>,
      title: 'Trả lời tự động',
      desc: 'Vào Cài đặt → Mẫu trả lời khi nhận cuốc, soạn sẵn câu trả lời (VD: "Ok, em nhận"). Khi bấm Nhận cuốc trên notice, tin nhắn sẽ được gửi tự động về Zalo.',
      tip: 'Bật "Tự động nhận khi khớp" nếu muốn gửi luôn không cần xác nhận — dùng cẩn thận!',
    },
    {
      icon: <Ic.history style={{ width: 22, height: 22 }}/>,
      title: 'Xem lịch sử cuốc',
      desc: 'Tab Tin nhắn → Lịch sử để xem lại các cuốc đã canh được trong các ngày trước, phân loại theo trạng thái: đã nhận, bỏ lỡ, đã từ chối.',
    },
  ];

  const faqs = [
    { q: 'Tại sao app không bắn thông báo?', a: 'Kiểm tra: (1) Đã liên kết Zalo chưa? (2) Có từ khoá nào trong Cài đặt chưa? (3) Trạng thái Canh me có đang bật không?' },
    { q: 'App có gửi tin nhắn thay tôi không?', a: 'Có — nhưng chỉ khi bạn chủ động bấm "Nhận cuốc" trên notice (hoặc bật chế độ tự động). Tin gửi đi là mẫu bạn đã setup trong Cài đặt.' },
    { q: 'Có tốn pin nhiều không?', a: 'App được tối ưu chạy nền nhẹ. Tuy nhiên khi bật giọng đọc liên tục có thể tốn thêm ~5-10% pin/giờ. Tạm dừng canh me khi không cần.' },
    { q: 'Đổi điện thoại có mất từ khoá không?', a: 'Không. Đăng nhập lại bằng số điện thoại + mật khẩu, mọi thiết lập sẽ được khôi phục từ tài khoản.' },
  ];

  return (
    <ModalScreen title="Hướng dẫn sử dụng" accent={accent} onClose={onClose}>
      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Hero */}
        <div style={{
          background: `linear-gradient(135deg, ${accent}, ${shade(accent,-15)})`,
          borderRadius: 18, padding: 18, color: '#fff',
          position: 'relative', overflow: 'hidden',
        }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 9px', borderRadius: 999, background: 'rgba(255,255,255,0.2)', fontSize: 10.5, fontWeight: 700, letterSpacing: 0.4 }}>
            <Ic.zap style={{ width: 11, height: 11 }}/>
            BẮT ĐẦU NHANH
          </div>
          <div style={{ fontSize: 20, fontWeight: 800, marginTop: 10, letterSpacing: -0.4, lineHeight: 1.25 }}>
            6 bước để canh cuốc<br/>thông minh hơn
          </div>
          <div style={{ fontSize: 12, marginTop: 6, opacity: 0.9 }}>
            Đọc qua một lần là bạn đã sẵn sàng.
          </div>
        </div>

        {/* Steps */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {steps.map((st, i) => (
            <div key={i} style={{
              background: '#fff', borderRadius: 16, padding: 14,
              border: '1px solid rgba(15,23,42,0.04)',
              boxShadow: '0 1px 3px rgba(15,23,42,0.04)',
              display: 'flex', gap: 12,
            }}>
              <div style={{
                width: 42, height: 42, borderRadius: 12,
                background: `${accent}12`, color: accent, flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                position: 'relative',
              }}>
                {st.icon}
                <div style={{
                  position: 'absolute', top: -5, right: -5,
                  width: 18, height: 18, borderRadius: 9,
                  background: accent, color: '#fff',
                  fontSize: 10, fontWeight: 800,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: `0 2px 4px ${accent}55`,
                }}>{i + 1}</div>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: CZ_CSS.text }}>{st.title}</div>
                <div style={{ fontSize: 13, color: CZ_CSS.muted, marginTop: 4, lineHeight: 1.45 }}>{st.desc}</div>
                {st.tip && (
                  <div style={{
                    background: '#FEF3C7', color: '#92400E',
                    borderRadius: 8, padding: '6px 10px',
                    fontSize: 11.5, marginTop: 8, lineHeight: 1.4,
                    display: 'flex', gap: 6, alignItems: 'flex-start',
                  }}>
                    <span>💡</span>
                    <span><b>Mẹo:</b> {st.tip}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* FAQ */}
        <Section title="Câu hỏi thường gặp">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0, background: '#fff', borderRadius: 14, overflow: 'hidden', border: '1px solid rgba(15,23,42,0.04)' }}>
            {faqs.map((f, i) => (
              <FaqItem key={i} q={f.q} a={f.a} accent={accent} divider={i < faqs.length - 1}/>
            ))}
          </div>
        </Section>

        {/* Contact */}
        <div style={{
          background: '#fff', borderRadius: 16, padding: 14,
          border: '1px solid rgba(15,23,42,0.04)',
          display: 'flex', alignItems: 'center', gap: 12,
        }}>
          <div style={{ width: 38, height: 38, borderRadius: 19, background: `${accent}14`, color: accent, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Ic.chat style={{ width: 18, height: 18 }}/>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: CZ_CSS.text }}>Cần thêm trợ giúp?</div>
            <div style={{ fontSize: 12, color: CZ_CSS.muted, marginTop: 1 }}>Liên hệ hỗ trợ qua Zalo 24/7</div>
          </div>
          <button style={{
            padding: '8px 14px', borderRadius: 10, border: 'none',
            background: accent, color: '#fff', fontSize: 12, fontWeight: 700,
            cursor: 'pointer', fontFamily: 'inherit',
          }}>Chat ngay</button>
        </div>

        <div style={{ fontSize: 11, color: CZ_CSS.faint, textAlign: 'center', padding: '6px 0' }}>
          CZalo v1.0.0 · © 2026
        </div>
      </div>
    </ModalScreen>
  );
}

function FaqItem({ q, a, accent, divider }) {
  const [open, setOpen] = React.useState(false);
  return (
    <div style={{ borderBottom: divider ? `1px solid ${CZ_CSS.line}` : 'none' }}>
      <button onClick={() => setOpen(!open)} style={{
        width: '100%', padding: '14px 14px', background: 'none', border: 'none',
        display: 'flex', alignItems: 'center', gap: 10, textAlign: 'left',
        cursor: 'pointer', fontFamily: 'inherit',
      }}>
        <div style={{ flex: 1, fontSize: 13, fontWeight: 600, color: CZ_CSS.text }}>{q}</div>
        <div style={{
          width: 22, height: 22, borderRadius: 11,
          background: open ? accent : `${accent}14`, color: open ? '#fff' : accent,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'all .2s',
          transform: open ? 'rotate(45deg)' : 'rotate(0)',
        }}>
          <Ic.plus style={{ width: 12, height: 12 }}/>
        </div>
      </button>
      {open && (
        <div style={{ padding: '0 14px 14px', fontSize: 13, color: CZ_CSS.muted, lineHeight: 1.5, animation: 'cz-fade-in .2s' }}>
          {a}
        </div>
      )}
    </div>
  );
}

Object.assign(window, { ModalScreen, EditProfileScreen, ChangePasswordScreen, UserGuideScreen, FaqItem });
