// All screens for CZalo prototype.
// Tab screens: Home (Canh me), Messages, Notifications, Settings, Account
// Modal screens: Splash, QR-Link, Onboarding, Upgrade, Reply

const CZ_CSS = {
  font: '"Be Vietnam Pro", "Inter", system-ui, -apple-system, sans-serif',
  text: '#0F172A',
  muted: '#64748B',
  faint: '#94A3B8',
  line: 'rgba(15,23,42,0.08)',
  card: '#FFFFFF',
  bg: '#F7F9FC',
  bgWarm: '#F4F6FB',
};

// ─────────────────────────────────────────────────────────────
// Shared mini-components
// ─────────────────────────────────────────────────────────────
function Card({ children, style }) {
  return <div style={{
    background: '#fff', borderRadius: 16, padding: 16,
    boxShadow: '0 1px 0 rgba(15,23,42,0.04), 0 1px 3px rgba(15,23,42,0.04)',
    border: '1px solid rgba(15,23,42,0.04)',
    ...style,
  }}>{children}</div>;
}
function Section({ title, action, children, style }) {
  return (
    <div style={style}>
      {title && <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
        padding: '0 4px 8px', fontSize: 11, fontWeight: 700,
        color: CZ_CSS.muted, letterSpacing: 0.6, textTransform: 'uppercase',
      }}>
        <span>{title}</span>
        {action}
      </div>}
      {children}
    </div>
  );
}
function TagChip({ label, onRemove, accent, kind = 'pickup' }) {
  const bg = kind === 'pickup' ? `${accent}14` : '#10B98114';
  const fg = kind === 'pickup' ? accent : '#059669';
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '6px 6px 6px 10px', borderRadius: 999,
      background: bg, color: fg, fontSize: 13, fontWeight: 600,
    }}>
      {kind === 'pickup'
        ? <Ic.pin style={{ width: 12, height: 12 }}/>
        : <Ic.flag style={{ width: 12, height: 12 }}/>}
      <span>{label}</span>
      {onRemove && (
        <button onClick={onRemove} style={{
          width: 18, height: 18, borderRadius: 9, border: 'none',
          background: 'rgba(15,23,42,0.06)', color: fg,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: 0, cursor: 'pointer',
        }}>
          <Ic.close style={{ width: 10, height: 10 }}/>
        </button>
      )}
    </div>
  );
}
function Stat({ value, label, accent }) {
  return (
    <div style={{ flex: 1, padding: '14px 12px', textAlign: 'left' }}>
      <div style={{ fontSize: 26, fontWeight: 800, color: accent, fontVariantNumeric: 'tabular-nums', letterSpacing: -0.5, lineHeight: 1.1 }}>{value}</div>
      <div style={{ fontSize: 11, color: CZ_CSS.muted, fontWeight: 500, marginTop: 2 }}>{label}</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// 1. Splash
// ─────────────────────────────────────────────────────────────
function SplashScreen({ accent, onDone }) {
  React.useEffect(() => {
    const t = setTimeout(() => onDone(), 1600);
    return () => clearTimeout(t);
  }, []);
  return (
    <div style={{
      position: 'absolute', inset: 0, background: '#fff',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      gap: 24, fontFamily: CZ_CSS.font,
    }}>
      {/* concentric ripples */}
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{
            position: 'absolute', width: 380, height: 380,
            border: `1px solid ${accent}28`, borderRadius: '50%',
            animation: `cz-ripple-big 2s ease-out ${i * 0.4}s infinite`,
          }}/>
        ))}
      </div>
      <div style={{ position: 'relative', animation: 'cz-bounce-in .6s cubic-bezier(.2,.8,.3,1)' }}>
        <CZLogo size={96} color={accent}/>
      </div>
      <div style={{ fontSize: 28, fontWeight: 800, color: accent, letterSpacing: -0.6, position: 'relative' }}>
        CZalo
      </div>
      <div style={{ fontSize: 13, color: CZ_CSS.muted, position: 'relative', marginTop: -16 }}>
        Canh cuốc qua tin nhắn
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// 2. QR link Zalo
// ─────────────────────────────────────────────────────────────
function QRLinkScreen({ accent, onLink, onCancel }) {
  const [scanning, setScanning] = React.useState(false);
  const [step, setStep] = React.useState(0); // 0=show QR, 1=scanning, 2=success
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#fff', fontFamily: CZ_CSS.font, display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', padding: '20px 16px 8px', color: CZ_CSS.text, paddingTop: 56 }}>
        <button onClick={onCancel} style={{ ...iconBtn, color: CZ_CSS.text }}>
          <Ic.back style={{ width: 22, height: 22 }}/>
        </button>
        <div style={{ flex: 1, textAlign: 'center', fontSize: 16, fontWeight: 700, marginRight: 40 }}>Liên kết Zalo</div>
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '12px 24px 40px' }}>
        <div style={{ fontSize: 22, fontWeight: 800, color: CZ_CSS.text, textAlign: 'center', marginTop: 8, letterSpacing: -0.4 }}>
          Quét mã để kết nối
        </div>
        <div style={{ fontSize: 13, color: CZ_CSS.muted, textAlign: 'center', marginTop: 6, maxWidth: 280, lineHeight: 1.45 }}>
          Mở Zalo trên điện thoại khác, vào{' '}
          <b style={{ color: CZ_CSS.text }}>Cá nhân → Thiết bị → Thêm thiết bị</b> rồi quét mã dưới đây.
        </div>

        {/* steps */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 22, marginBottom: 14 }}>
          {['Mã QR', 'Quét', 'Hoàn tất'].map((label, i) => (
            <React.Fragment key={label}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, width: 64 }}>
                <div style={{
                  width: 26, height: 26, borderRadius: 13,
                  background: i <= step ? accent : '#fff',
                  border: i <= step ? 'none' : `1.5px solid ${CZ_CSS.line}`,
                  color: i <= step ? '#fff' : CZ_CSS.faint,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 12, fontWeight: 700,
                  transition: 'all .3s',
                }}>{i < step ? <Ic.check style={{ width: 14, height: 14 }}/> : i + 1}</div>
                <div style={{ fontSize: 10.5, color: i <= step ? accent : CZ_CSS.faint, fontWeight: 600 }}>{label}</div>
              </div>
              {i < 2 && <div style={{ width: 24, height: 1, background: i < step ? accent : CZ_CSS.line, marginBottom: 14, transition: 'background .3s' }}/>}
            </React.Fragment>
          ))}
        </div>

        {/* QR */}
        <div style={{
          background: '#fff', borderRadius: 24, padding: 18,
          border: `1px solid ${CZ_CSS.line}`,
          boxShadow: '0 6px 20px rgba(15,23,42,0.08)',
          position: 'relative',
        }}>
          <FakeQR size={200} color={step >= 1 ? accent : '#0F172A'}/>
          {step === 1 && (
            <div style={{
              position: 'absolute', inset: 18, borderRadius: 8,
              background: 'rgba(255,255,255,0.85)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10,
            }}>
              <div style={{ width: 36, height: 36, border: `3px solid ${accent}`, borderTopColor: 'transparent', borderRadius: 18, animation: 'cz-spin 0.9s linear infinite' }}/>
              <div style={{ fontSize: 13, color: accent, fontWeight: 600 }}>Đang xác thực...</div>
            </div>
          )}
          {step === 2 && (
            <div style={{
              position: 'absolute', inset: 18, borderRadius: 8,
              background: 'rgba(255,255,255,0.94)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10,
            }}>
              <div style={{ width: 56, height: 56, background: '#10B981', borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', animation: 'cz-bounce-in .35s' }}>
                <Ic.check style={{ width: 30, height: 30 }}/>
              </div>
              <div style={{ fontSize: 15, color: '#10B981', fontWeight: 700 }}>Đã liên kết!</div>
            </div>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 16, fontSize: 12, color: CZ_CSS.muted, fontVariantNumeric: 'tabular-nums' }}>
          <div style={{ width: 8, height: 8, borderRadius: 4, background: step === 0 ? '#10B981' : CZ_CSS.faint, animation: step === 0 ? 'cz-pulse 1.4s ease infinite' : 'none' }}/>
          <span>Mã hiệu lực còn 02:47</span>
        </div>

        <button onClick={() => {
          setStep(1);
          setTimeout(() => setStep(2), 1100);
          setTimeout(() => onLink(), 2000);
        }} style={{
          width: '100%', maxWidth: 320, height: 48, borderRadius: 14, border: 'none',
          background: accent, color: '#fff', fontSize: 15, fontWeight: 700,
          marginTop: 'auto', cursor: 'pointer', fontFamily: 'inherit',
          boxShadow: `0 8px 20px ${accent}44`,
          letterSpacing: 0.1,
        }}>
          Giả lập quét xong
        </button>
      </div>
    </div>
  );
}

const iconBtn = {
  width: 36, height: 36, borderRadius: 18, border: 'none',
  background: 'rgba(15,23,42,0.04)', color: CZ_CSS.text,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  padding: 0, cursor: 'pointer',
};

// ─────────────────────────────────────────────────────────────
// 3. Onboarding — single-step keyword filter setup
// ─────────────────────────────────────────────────────────────
function OnboardingScreen({ accent, onDone }) {
  const [keywords, setKeywords] = React.useState([]);
  const [input, setInput] = React.useState('');

  // Merge pickup + dropoff suggestions, dedupe
  const suggestions = React.useMemo(() => {
    const merged = [...window.KEYWORD_SUGGESTIONS.pickup, ...window.KEYWORD_SUGGESTIONS.dropoff];
    return [...new Set(merged)];
  }, []);

  function add(kw) {
    const k = kw.trim();
    if (!k || keywords.includes(k)) return;
    setKeywords([...keywords, k]);
    setInput('');
  }

  return (
    <div style={{ position: 'absolute', inset: 0, background: CZ_CSS.bg, fontFamily: CZ_CSS.font, display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ padding: '56px 20px 18px', background: '#fff', borderBottom: `1px solid ${CZ_CSS.line}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
          <div style={{ width: 32, height: 32, borderRadius: 10, background: `${accent}14`, color: accent, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Ic.pin style={{ width: 16, height: 16 }}/>
          </div>
          <div style={{ fontSize: 11, color: CZ_CSS.muted, fontWeight: 700, letterSpacing: 0.4, textTransform: 'uppercase' }}>Bước cuối</div>
        </div>
        <div style={{ fontSize: 22, color: CZ_CSS.text, fontWeight: 800, letterSpacing: -0.4, lineHeight: 1.2 }}>
          Bạn quan tâm tuyến nào?
        </div>
        <div style={{ fontSize: 13, color: CZ_CSS.muted, marginTop: 6, lineHeight: 1.5 }}>
          Thêm <b style={{ color: CZ_CSS.text }}>từ khoá</b> để lọc cuốc. CZalo sẽ bắn thông báo khi tin nhắn Zalo chứa bất kỳ từ nào trong danh sách.
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* Selected chips */}
        <Card style={{ minHeight: 90 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: CZ_CSS.muted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 }}>
            Đã chọn ({keywords.length})
          </div>
          {keywords.length === 0
            ? <div style={{ fontSize: 13, color: CZ_CSS.faint, padding: '8px 0' }}>Chưa có. Gõ địa điểm hoặc chọn gợi ý bên dưới.</div>
            : <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {keywords.map(k => (
                  <TagChip key={k} label={k} kind="pickup" accent={accent}
                    onRemove={() => setKeywords(keywords.filter(x => x !== k))}/>
                ))}
              </div>
          }
        </Card>

        {/* Input */}
        <div style={{
          background: '#fff', borderRadius: 12, padding: '4px 4px 4px 14px',
          border: `1.5px solid ${input ? accent : CZ_CSS.line}`,
          display: 'flex', alignItems: 'center', gap: 8,
          transition: 'border-color .15s',
        }}>
          <Ic.plus style={{ width: 16, height: 16, color: CZ_CSS.muted }}/>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') add(input); }}
            placeholder="VD: Hà Nội, Hải Phòng, Nội Bài..."
            style={{
              flex: 1, border: 'none', outline: 'none', height: 38,
              fontSize: 14, fontFamily: 'inherit', background: 'transparent',
              color: CZ_CSS.text,
            }}/>
          {input && (
            <button onClick={() => add(input)} style={{
              height: 32, padding: '0 12px', borderRadius: 8, border: 'none',
              background: accent, color: '#fff', fontSize: 13, fontWeight: 600,
              cursor: 'pointer', fontFamily: 'inherit',
            }}>Thêm</button>
          )}
        </div>

        <Section title="Gợi ý nhanh">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {suggestions.filter(s => !keywords.includes(s)).map(s => (
              <button key={s} onClick={() => add(s)} style={{
                padding: '8px 12px', borderRadius: 999,
                background: '#fff', border: `1px solid ${CZ_CSS.line}`,
                color: CZ_CSS.text, fontSize: 13, fontWeight: 500,
                cursor: 'pointer', fontFamily: 'inherit',
                display: 'inline-flex', alignItems: 'center', gap: 4,
              }}>
                <Ic.plus style={{ width: 12, height: 12, color: accent }}/>
                {s}
              </button>
            ))}
          </div>
        </Section>

        <div style={{
          background: `${accent}08`, border: `1px solid ${accent}20`,
          borderRadius: 12, padding: '10px 12px',
          display: 'flex', gap: 10, alignItems: 'flex-start',
        }}>
          <div style={{ color: accent, marginTop: 1 }}>
            <Ic.zap style={{ width: 16, height: 16 }}/>
          </div>
          <div style={{ fontSize: 12, color: CZ_CSS.muted, lineHeight: 1.45 }}>
            Mẹo: thêm cả <b style={{ color: CZ_CSS.text }}>điểm đón</b> và <b style={{ color: CZ_CSS.text }}>điểm trả</b> bạn hay chạy. Có thể chỉnh trong Cài đặt bất kỳ lúc nào.
          </div>
        </div>
      </div>

      <div style={{ padding: 16, paddingBottom: 28, background: '#fff', borderTop: `1px solid ${CZ_CSS.line}` }}>
        <button
          disabled={keywords.length === 0}
          onClick={() => onDone(keywords)}
          style={{
            width: '100%', height: 50, borderRadius: 14, border: 'none',
            background: keywords.length === 0 ? CZ_CSS.line : accent,
            color: keywords.length === 0 ? CZ_CSS.faint : '#fff',
            fontSize: 15, fontWeight: 700, cursor: keywords.length === 0 ? 'default' : 'pointer',
            fontFamily: 'inherit', letterSpacing: 0.1,
            boxShadow: keywords.length === 0 ? 'none' : `0 8px 16px ${accent}44`,
            transition: 'all .15s',
          }}>
          Bắt đầu canh me
        </button>
      </div>
    </div>
  );
}

Object.assign(window, {
  CZ_CSS, Card, Section, TagChip, Stat, iconBtn,
  SplashScreen, QRLinkScreen, OnboardingScreen,
});
