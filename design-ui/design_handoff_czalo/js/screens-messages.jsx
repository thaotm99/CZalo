// Messages / History / Notifications / Account / Upgrade / Reply / Settings

// ─────────────────────────────────────────────────────────────
// Messages — Conversations (filtered + history tab)
// ─────────────────────────────────────────────────────────────
function MessagesScreen({ accent }) {
  const [s] = useStore();
  const tab = s.msgTab;
  const setTab = (t) => CZ.setMsgTab(t);
  const [q, setQ] = React.useState('');

  // synthesize conversation list from feedMessages grouped by sender
  const convos = React.useMemo(() => {
    const map = new Map();
    s.feedMessages.forEach(m => {
      if (!map.has(m.sender)) map.set(m.sender, m);
    });
    return [...map.values()];
  }, [s.feedMessages]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Tabs */}
      <div style={{ padding: '0 16px', display: 'flex', gap: 22, borderBottom: `1px solid ${CZ_CSS.line}` }}>
        {[
          { k: 'all', label: 'Tất cả' },
          { k: 'notice', label: 'Đang canh', badge: s.matches.length },
          { k: 'history', label: 'Lịch sử' },
        ].map(({ k, label, badge }) => (
          <button key={k} onClick={() => setTab(k)} style={{
            background: 'none', border: 'none', padding: '12px 0',
            fontSize: 14, fontWeight: 600,
            color: tab === k ? accent : CZ_CSS.muted,
            borderBottom: tab === k ? `2.5px solid ${accent}` : '2.5px solid transparent',
            cursor: 'pointer', fontFamily: 'inherit',
            display: 'flex', alignItems: 'center', gap: 6,
          }}>
            {label}
            {badge ? <span style={{ background: tab === k ? accent : '#E2E8F0', color: tab === k ? '#fff' : CZ_CSS.muted, fontSize: 10, fontWeight: 700, padding: '1px 7px', borderRadius: 9 }}>{badge}</span> : null}
          </button>
        ))}
      </div>

      {/* Search */}
      <div style={{ padding: 14 }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: '#fff', border: `1px solid ${CZ_CSS.line}`,
          borderRadius: 12, padding: '0 12px', height: 40,
        }}>
          <Ic.search style={{ width: 16, height: 16, color: CZ_CSS.muted }}/>
          <input value={q} onChange={e => setQ(e.target.value)}
            placeholder={tab === 'history' ? 'Tìm theo nội dung, nhóm...' : 'Tìm cuộc trò chuyện...'}
            style={{ flex: 1, border: 'none', outline: 'none', fontSize: 13, fontFamily: 'inherit', background: 'transparent' }}/>
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: '0 14px 100px' }}>
        {tab === 'history' ? <HistoryList q={q} accent={accent}/> :
         tab === 'notice' ? <MatchedList items={s.matches} accent={accent}/> :
                            <AllConvos items={convos} accent={accent}/>}
      </div>
    </div>
  );
}

function AllConvos({ items, accent }) {
  if (items.length === 0) return <EmptyState icon={<Ic.chat style={{ width: 26, height: 26 }}/>} title="Chưa có hội thoại" sub="Sẽ hiển thị khi có tin nhắn mới từ nhóm Zalo." accent={accent}/>;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0, background: '#fff', borderRadius: 14, overflow: 'hidden', border: '1px solid rgba(15,23,42,0.04)' }}>
      {items.map((m, i) => (
        <div key={m.sender + i} style={{
          display: 'flex', gap: 12, padding: '12px 14px', alignItems: 'center',
          borderBottom: i < items.length - 1 ? `1px solid ${CZ_CSS.line}` : 'none',
        }}>
          <div style={{
            width: 42, height: 42, borderRadius: 21, background: m.avatar,
            color: '#fff', fontWeight: 700, fontSize: 16,
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            position: 'relative',
          }}>
            {m.sender[0]}
            {m.matched && <div style={{ position: 'absolute', bottom: -2, right: -2, width: 18, height: 18, borderRadius: 9, background: accent, border: '2px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
              <Ic.check style={{ width: 10, height: 10 }}/>
            </div>}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: CZ_CSS.text }}>{m.sender}</div>
              <div style={{ fontSize: 11, color: CZ_CSS.muted }}>{relTime(m.ts)}</div>
            </div>
            <div style={{ fontSize: 11, color: m.matched ? accent : CZ_CSS.muted, fontWeight: 500 }}>{m.group}</div>
            <div style={{ fontSize: 13, color: CZ_CSS.muted, marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.text}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function MatchedList({ items, accent }) {
  if (items.length === 0) return <EmptyState icon={<Ic.bell style={{ width: 26, height: 26 }}/>} title="Chưa có cuốc khớp" sub="Hãy đảm bảo đã thêm từ khoá đón/trả và đang canh me." accent={accent}/>;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {items.map(m => <MatchRow key={m.ts} m={m} accent={accent}/>)}
    </div>
  );
}

function HistoryList({ q, accent }) {
  const items = window.SAMPLE_HISTORY.filter(h =>
    !q || h.text.toLowerCase().includes(q.toLowerCase()) || h.sender.toLowerCase().includes(q.toLowerCase()) || h.group.toLowerCase().includes(q.toLowerCase())
  );
  // group by date
  const groups = items.reduce((acc, h) => {
    (acc[h.date] = acc[h.date] || []).push(h);
    return acc;
  }, {});
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Card style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
        <Ic.history style={{ width: 16, height: 16, color: accent }}/>
        <div style={{ flex: 1, fontSize: 12 }}>
          <div style={{ fontWeight: 700, color: CZ_CSS.text }}>Lọc theo ngày</div>
          <div style={{ color: CZ_CSS.muted, fontVariantNumeric: 'tabular-nums', marginTop: 1 }}>--/--/----  →  --/--/----</div>
        </div>
        <div style={{ color: CZ_CSS.faint }}>▾</div>
      </Card>

      {Object.entries(groups).map(([day, list]) => (
        <div key={day}>
          <div style={{ fontSize: 11, fontWeight: 700, color: CZ_CSS.muted, textTransform: 'uppercase', letterSpacing: 0.6, padding: '0 4px 6px' }}>
            {day} · {list.length} cuốc
          </div>
          <div style={{ background: '#fff', borderRadius: 14, overflow: 'hidden', border: '1px solid rgba(15,23,42,0.04)' }}>
            {list.map((h, i) => (
              <div key={h.id} style={{
                padding: '12px 14px', borderBottom: i < list.length - 1 ? `1px solid ${CZ_CSS.line}` : 'none',
                display: 'flex', gap: 10,
              }}>
                <div style={{
                  width: 6, height: 6, borderRadius: 3, marginTop: 8, flexShrink: 0,
                  background: h.status === 'accepted' ? '#10B981' : h.status === 'missed' ? '#F59E0B' : '#94A3B8',
                }}/>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: CZ_CSS.text }}>{h.sender}</div>
                    <div style={{ fontSize: 11, color: CZ_CSS.muted, fontVariantNumeric: 'tabular-nums' }}>{h.time}</div>
                  </div>
                  <div style={{ fontSize: 11, color: CZ_CSS.muted }}>{h.group}</div>
                  <div style={{ fontSize: 13, color: CZ_CSS.text, marginTop: 4, lineHeight: 1.35 }}>{h.text}</div>
                  <div style={{ marginTop: 6 }}>
                    <span style={{
                      fontSize: 10.5, fontWeight: 700, letterSpacing: 0.3,
                      padding: '2px 8px', borderRadius: 999,
                      background: h.status === 'accepted' ? '#DCFCE7' : h.status === 'missed' ? '#FEF3C7' : '#F1F5F9',
                      color: h.status === 'accepted' ? '#059669' : h.status === 'missed' ? '#D97706' : CZ_CSS.muted,
                      textTransform: 'uppercase',
                    }}>
                      {h.status === 'accepted' ? 'Đã nhận' : h.status === 'missed' ? 'Bỏ lỡ' : 'Đã từ chối'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState({ icon, title, sub, accent }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '64px 24px', textAlign: 'center' }}>
      <div style={{ width: 60, height: 60, borderRadius: 30, background: `${accent}12`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: accent }}>
        {icon}
      </div>
      <div style={{ fontSize: 15, fontWeight: 700, color: CZ_CSS.text, marginTop: 14 }}>{title}</div>
      <div style={{ fontSize: 13, color: CZ_CSS.muted, marginTop: 4, lineHeight: 1.4, maxWidth: 260 }}>{sub}</div>
    </div>
  );
}

Object.assign(window, { MessagesScreen, AllConvos, MatchedList, HistoryList, EmptyState });
