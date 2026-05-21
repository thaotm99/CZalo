// Home screen — "Canh me" — the main listening dashboard
function HomeScreen({ accent, voiceStyle }) {
  const [s] = useStore();
  return (
    <div style={{ padding: '0 14px 100px', display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Hero listening card */}
      <div style={{
        position: 'relative', background: '#fff',
        borderRadius: 22, padding: '20px 18px',
        border: '1px solid rgba(15,23,42,0.05)',
        overflow: 'hidden',
        boxShadow: '0 1px 0 rgba(15,23,42,0.04), 0 2px 6px rgba(15,23,42,0.04)',
      }}>
        {/* ambient rings */}
        {s.listening && [0, 1, 2].map(i => (
          <div key={i} style={{
            position: 'absolute', right: -60, top: -40, width: 240, height: 240,
            border: `1px solid ${accent}22`, borderRadius: '50%',
            animation: `cz-ripple-big 2.4s ease-out ${i * 0.6}s infinite`, pointerEvents: 'none',
          }}/>
        ))}
        <div style={{ position: 'relative' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '4px 10px 4px 8px', borderRadius: 999,
            background: s.listening ? '#10B98112' : 'rgba(15,23,42,0.05)',
            fontSize: 11, fontWeight: 700, color: s.listening ? '#059669' : CZ_CSS.muted,
            letterSpacing: 0.2,
          }}>
            <div style={{
              width: 7, height: 7, borderRadius: 4,
              background: s.listening ? '#10B981' : CZ_CSS.faint,
              animation: s.listening ? 'cz-pulse 1.3s ease infinite' : 'none',
            }}/>
            {s.listening ? 'ĐANG CANH ME' : 'TẠM DỪNG'}
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, color: CZ_CSS.text, marginTop: 12, lineHeight: 1.2, letterSpacing: -0.4 }}>
            {s.listening
              ? <>Đang lắng nghe<br/>{s.keywords.length} từ khoá</>
              : 'Bật canh me để nhận cuốc'}
          </div>
          <div style={{ marginTop: 10 }}>
            {s.listening && <VoiceIndicator style={voiceStyle} color={accent}/>}
          </div>
          {/* stats row */}
          <div style={{ display: 'flex', gap: 0, marginTop: 18, marginLeft: -4, marginRight: -4, marginBottom: -6 }}>
            <Stat value={s.matchedToday} label="Cuốc khớp hôm nay" accent={accent}/>
            <div style={{ width: 1, background: CZ_CSS.line }}/>
            <Stat value={s.readToday} label="Tin đã đọc" accent={CZ_CSS.text}/>
            <div style={{ width: 1, background: CZ_CSS.line }}/>
            <Stat value={s.feedMessages.length} label="Trong nhóm" accent={CZ_CSS.text}/>
          </div>
        </div>
      </div>

      {/* Active filters */}
      <Section title="Từ khoá đang canh"
        action={<button onClick={() => CZ.goTab('settings')} style={{ fontSize: 11, fontWeight: 700, color: accent, background: 'none', border: 'none', textTransform: 'uppercase', letterSpacing: 0.4, cursor: 'pointer' }}>Sửa →</button>}>
        <Card>
          <div style={{ fontSize: 11, fontWeight: 700, color: CZ_CSS.muted, marginBottom: 8, display: 'flex', justifyContent: 'space-between' }}>
            <span>TỪ KHOÁ LỌC ({s.keywords.length})</span>
            {s.hideKeywords.length > 0 && <span style={{ color: '#EF4444' }}>ẨN {s.hideKeywords.length}</span>}
          </div>
          {s.keywords.length === 0
            ? <div style={{ fontSize: 13, color: CZ_CSS.faint, padding: '8px 0' }}>Chưa có từ khoá nào. Thêm trong Cài đặt →</div>
            : <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {s.keywords.map(k => <TagChip key={k} label={k} accent={accent} kind="pickup"/>)}
              </div>
          }
        </Card>
      </Section>

      {/* Test simulate buttons */}
      <Section title="Test thử">
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => CZ.simulateRandom()} style={{
            flex: 1, height: 48, borderRadius: 14, border: 'none',
            background: accent, color: '#fff', fontSize: 13, fontWeight: 700,
            cursor: 'pointer', fontFamily: 'inherit', letterSpacing: 0.1,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            boxShadow: `0 6px 14px ${accent}33`,
          }}>
            <Ic.zap style={{ width: 16, height: 16 }}/>
            Bắn tin nhắn giả
          </button>
          <button onClick={() => CZ.setListening(!s.listening)} style={{
            width: 48, height: 48, borderRadius: 14, border: 'none',
            background: s.listening ? '#FEE2E2' : '#DCFCE7',
            color: s.listening ? '#DC2626' : '#059669',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', fontFamily: 'inherit',
          }}>
            {s.listening
              ? <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>
              : <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M7 5l12 7-12 7V5z"/></svg>
            }
          </button>
        </div>
      </Section>

      {/* Recent matches */}
      <Section title={`Cuốc khớp gần đây (${s.matches.length})`}>
        {s.matches.length === 0 ? (
          <Card style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px 16px' }}>
            <div style={{ width: 48, height: 48, borderRadius: 24, background: `${accent}10`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: accent }}>
              <Ic.ear style={{ width: 22, height: 22 }}/>
            </div>
            <div style={{ fontSize: 14, fontWeight: 600, color: CZ_CSS.text, marginTop: 10 }}>Đang chờ cuốc khớp</div>
            <div style={{ fontSize: 12, color: CZ_CSS.muted, marginTop: 2, textAlign: 'center' }}>
              Khi có tin nhắn khớp từ khoá, sẽ hiển thị ở đây và bắn thông báo có giọng nói.
            </div>
          </Card>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {s.matches.slice(0, 4).map(m => (
              <MatchRow key={m.ts} m={m} accent={accent}/>
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}

function MatchRow({ m, accent }) {
  return (
    <button onClick={() => CZ.openReply(m)} style={{
      display: 'flex', gap: 10, alignItems: 'flex-start',
      padding: 12, background: '#fff', borderRadius: 14,
      border: '1px solid rgba(15,23,42,0.04)',
      width: '100%', textAlign: 'left', cursor: 'pointer',
      fontFamily: 'inherit',
    }}>
      <div style={{
        width: 36, height: 36, borderRadius: 18, background: m.avatar || '#94A3B8',
        color: '#fff', fontWeight: 700, fontSize: 14,
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>{m.sender[0]}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: CZ_CSS.text }}>{m.sender}</div>
          <div style={{ fontSize: 11, color: CZ_CSS.muted }}>{relTime(m.ts)}</div>
        </div>
        <div style={{ fontSize: 11, color: CZ_CSS.muted, marginTop: 1 }}>{m.group}</div>
        <div style={{ fontSize: 13, color: CZ_CSS.text, marginTop: 6, lineHeight: 1.35 }}>{m.text}</div>
      </div>
    </button>
  );
}

function relTime(ts) {
  const d = Math.floor((Date.now() - ts) / 1000);
  if (d < 60) return `${d}s`;
  if (d < 3600) return `${Math.floor(d/60)}p`;
  return `${Math.floor(d/3600)}h`;
}

Object.assign(window, { HomeScreen, MatchRow, relTime });
