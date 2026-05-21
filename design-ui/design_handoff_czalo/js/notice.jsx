// Notice card — slides down from top when a matched message arrives.
// Includes voice indicator (3 styles configurable via Tweaks).

function VoiceIndicator({ style = 'waveform', color = '#2F80FF', playing = true }) {
  const c = color;
  if (style === 'waveform') {
    return (
      <div style={{ display: 'flex', gap: 3, alignItems: 'center', height: 22 }}>
        {[0, 1, 2, 3, 4, 5, 6].map(i => (
          <div key={i} style={{
            width: 3, borderRadius: 2, background: c,
            height: 6 + (i % 3) * 5,
            animation: playing ? `cz-wave-${i % 3} 0.9s ease-in-out ${i * 0.08}s infinite` : 'none',
          }}/>
        ))}
      </div>
    );
  }
  if (style === 'pulse') {
    return (
      <div style={{ display: 'flex', gap: 5, alignItems: 'center', height: 22 }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{
            width: 7, height: 7, borderRadius: '50%', background: c,
            animation: playing ? `cz-pulse 1s ease-in-out ${i * 0.15}s infinite` : 'none',
          }}/>
        ))}
      </div>
    );
  }
  // speaker
  return (
    <div style={{ display: 'flex', alignItems: 'center', height: 22, position: 'relative' }}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M4 9h4l5-4v14l-5-4H4V9z" fill={c} stroke={c} strokeWidth="1.6" strokeLinejoin="round"/>
      </svg>
      <div style={{ position: 'relative', width: 22, height: 22, marginLeft: 2 }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{
            position: 'absolute', inset: 0,
            border: `1.8px solid ${c}`, borderRadius: '50%',
            borderLeftColor: 'transparent', borderBottomColor: 'transparent',
            transform: `scale(${0.3 + i * 0.3}) rotate(45deg)`,
            opacity: playing ? 1 : 0.3,
            animation: playing ? `cz-ripple 1.2s ease-out ${i * 0.25}s infinite` : 'none',
          }}/>
        ))}
      </div>
    </div>
  );
}

function NoticeCard({ msg, accent, voiceStyle, voiceOn, duration, onAccept, onReply, onDismiss }) {
  const [dragY, setDragY] = React.useState(0);
  const [closing, setClosing] = React.useState(false);
  const startY = React.useRef(null);
  const timer = React.useRef(null);

  React.useEffect(() => {
    if (!msg) return;
    timer.current = setTimeout(() => triggerClose('timeout'), duration * 1000);
    return () => clearTimeout(timer.current);
  }, [msg, duration]);

  function triggerClose(reason) {
    setClosing(true);
    setTimeout(() => onDismiss && onDismiss(reason), 250);
  }

  function onTouchStart(e) {
    startY.current = (e.touches ? e.touches[0] : e).clientY;
    clearTimeout(timer.current);
  }
  function onTouchMove(e) {
    if (startY.current == null) return;
    const y = (e.touches ? e.touches[0] : e).clientY - startY.current;
    setDragY(Math.min(0, y)); // only swipe up
  }
  function onTouchEnd() {
    if (dragY < -40) triggerClose('swipe');
    else setDragY(0);
    startY.current = null;
  }

  if (!msg) return null;

  return (
    <div style={{
      position: 'absolute', top: 0, left: 0, right: 0, zIndex: 100,
      paddingTop: 56, padding: '56px 10px 0',
      pointerEvents: 'none',
    }}>
      <div
        onMouseDown={onTouchStart} onMouseMove={onTouchStart && (e => startY.current != null && onTouchMove(e))}
        onMouseUp={onTouchEnd} onMouseLeave={onTouchEnd}
        onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}
        style={{
          background: '#fff', borderRadius: 22,
          boxShadow: '0 1px 0 rgba(255,255,255,0.6) inset, 0 20px 50px rgba(15,23,42,0.18), 0 6px 20px rgba(15,23,42,0.10)',
          border: '1px solid rgba(15,23,42,0.06)',
          padding: '14px 14px 12px',
          transform: closing ? 'translateY(-150%)' : `translateY(${dragY}px)`,
          transition: closing ? 'transform .25s cubic-bezier(.4,0,.2,1)' : (startY.current == null ? 'transform .2s' : 'none'),
          pointerEvents: 'auto',
          fontFamily: '"Be Vietnam Pro", system-ui',
          animation: 'cz-slide-in .35s cubic-bezier(.2,.8,.3,1)',
        }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <div style={{
            width: 26, height: 26, borderRadius: 8,
            background: `linear-gradient(135deg, ${accent}, ${shade(accent, -12)})`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontSize: 12, fontWeight: 800, letterSpacing: -0.2,
            boxShadow: `0 2px 6px ${accent}66`,
          }}>Cz</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600, letterSpacing: 0.2 }}>CZALO · CUỐC MỚI</div>
            <div style={{ fontSize: 12, color: '#0F172A', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {msg.group}
            </div>
          </div>
          {voiceOn && <VoiceIndicator style={voiceStyle} color={accent}/>}
          <button onClick={() => triggerClose('manual')} style={{
            width: 22, height: 22, borderRadius: 11, border: 'none',
            background: 'rgba(15,23,42,0.06)', color: '#64748B',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0,
            cursor: 'pointer',
          }}>
            <Ic.close style={{ width: 12, height: 12 }}/>
          </button>
        </div>
        {/* sender + text */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 17,
            background: msg.avatar || '#94A3B8',
            color: '#fff', fontWeight: 700, fontSize: 13,
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>{(msg.sender || '?')[0]}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{msg.sender}</div>
            <div style={{ fontSize: 14, color: '#1E293B', lineHeight: 1.4, marginTop: 2 }}>{msg.text}</div>
          </div>
        </div>
        {/* matched chips */}
        <MatchedChips text={msg.text} accent={accent}/>
        {/* actions */}
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button onClick={() => triggerClose('skip')} style={btnSecondary}>Bỏ qua</button>
          <button onClick={() => onReply(msg)} style={btnGhost}>Trả lời</button>
          <button onClick={() => onAccept(msg)} style={{ ...btnPrimary, background: accent }}>
            Nhận cuốc
          </button>
        </div>
        {/* progress bar */}
        <div style={{
          height: 3, background: 'rgba(15,23,42,0.06)', borderRadius: 2, marginTop: 10, overflow: 'hidden',
        }}>
          <div style={{
            height: '100%', background: accent, borderRadius: 2,
            animation: `cz-countdown ${duration}s linear forwards`,
          }}/>
        </div>
      </div>
    </div>
  );
}

function MatchedChips({ text, accent }) {
  const s = CZ_STORE.get();
  const matched = s.keywords.filter(k => text.toLowerCase().includes(k.toLowerCase()));
  if (!matched.length) return null;
  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      {matched.map(k => (
        <div key={k} style={{
          padding: '3px 8px', borderRadius: 999,
          background: `${accent}18`, color: accent,
          fontSize: 11, fontWeight: 600,
          display: 'flex', alignItems: 'center', gap: 4,
        }}>
          <Ic.pin style={{ width: 10, height: 10 }}/>
          {k}
        </div>
      ))}
    </div>
  );
}

const btnPrimary = {
  flex: 1, height: 36, borderRadius: 10, border: 'none',
  background: '#2F80FF', color: '#fff',
  fontSize: 13, fontWeight: 700, letterSpacing: 0.1,
  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
  fontFamily: 'inherit',
};
const btnSecondary = {
  flex: 1, height: 36, borderRadius: 10, border: 'none',
  background: 'rgba(15,23,42,0.05)', color: '#475569',
  fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
};
const btnGhost = {
  flex: 1, height: 36, borderRadius: 10,
  background: '#fff', border: '1px solid rgba(15,23,42,0.12)', color: '#0F172A',
  fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
};

Object.assign(window, { NoticeCard, VoiceIndicator, btnPrimary, btnSecondary, btnGhost });
