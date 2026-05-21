// Notifications feed, Account, Upgrade, Reply screens

// ─────────────────────────────────────────────────────────────
// Notifications — live feed of all incoming messages with status
// ─────────────────────────────────────────────────────────────
function NotificationsScreen({ accent }) {
  const [s] = useStore();
  const [filter, setFilter] = React.useState('all'); // all | matched | other
  const items = s.feedMessages.filter(m => filter === 'all' || (filter === 'matched' ? m.matched : !m.matched));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '4px 14px 0', display: 'flex', gap: 6 }}>
        {[
          { v: 'all', label: 'Tất cả', n: s.feedMessages.length },
          { v: 'matched', label: 'Đã khớp', n: s.feedMessages.filter(m => m.matched).length },
          { v: 'other', label: 'Khác', n: s.feedMessages.filter(m => !m.matched).length },
        ].map(t => (
          <button key={t.v} onClick={() => setFilter(t.v)} style={{
            padding: '8px 12px', borderRadius: 999,
            background: filter === t.v ? CZ_CSS.text : '#fff',
            color: filter === t.v ? '#fff' : CZ_CSS.muted,
            border: filter === t.v ? 'none' : `1px solid ${CZ_CSS.line}`,
            fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
          }}>{t.label} {t.n ? <span style={{ opacity: 0.7 }}>· {t.n}</span> : ''}</button>
        ))}
      </div>
      <div style={{ flex: 1, overflow: 'auto', padding: 14, paddingBottom: 100 }}>
        {items.length === 0
          ? <EmptyState icon={<Ic.bell style={{ width: 26, height: 26 }}/>} title="Chưa có thông báo" sub="Bấm 'Bắn tin nhắn giả' ở Canh me để test." accent={accent}/>
          : <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {items.map(m => (
                <div key={m.ts} style={{
                  background: '#fff', borderRadius: 14, padding: 12,
                  border: `1px solid ${m.matched ? accent + '40' : CZ_CSS.line}`,
                  display: 'flex', gap: 10,
                  position: 'relative', overflow: 'hidden',
                }}>
                  {m.matched && <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, background: accent }}/>}
                  <div style={{ width: 32, height: 32, borderRadius: 16, background: m.avatar, color: '#fff', fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{m.sender[0]}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: CZ_CSS.text }}>{m.sender}</div>
                      <div style={{ fontSize: 11, color: CZ_CSS.muted }}>{relTime(m.ts)}</div>
                    </div>
                    <div style={{ fontSize: 11, color: CZ_CSS.muted }}>{m.group}</div>
                    <div style={{ fontSize: 13, color: CZ_CSS.text, marginTop: 4, lineHeight: 1.35 }}>{m.text}</div>
                    {m.matched && (
                      <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{
                          fontSize: 10, fontWeight: 700, letterSpacing: 0.4,
                          padding: '2px 7px', borderRadius: 999,
                          background: `${accent}15`, color: accent, textTransform: 'uppercase',
                        }}>Khớp từ khoá</span>
                        <button onClick={() => CZ.openReply(m)} style={{
                          fontSize: 11, fontWeight: 600, color: accent,
                          background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'inherit',
                        }}>Trả lời →</button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
        }
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Account
// ─────────────────────────────────────────────────────────────
function AccountScreen({ accent }) {
  const [s] = useStore();
  return (
    <div style={{ padding: '4px 14px 100px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Profile */}
      <Card style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 16 }}>
        <CZLogo size={56} color={accent}/>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 17, fontWeight: 800, color: CZ_CSS.text }}>Tài xế CZ</div>
          <div style={{ fontSize: 13, color: CZ_CSS.muted, fontVariantNumeric: 'tabular-nums', marginTop: 2 }}>{s.phone ? formatPhone(s.phone) : '0912 345 678'}</div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 6, padding: '2px 8px', borderRadius: 999, background: '#FEF3C7', color: '#92400E', fontSize: 10.5, fontWeight: 700, letterSpacing: 0.3, textTransform: 'uppercase' }}>
            Gói miễn phí
          </div>
        </div>
        <button onClick={() => CZ.goScreen('edit-profile')} style={iconBtn}>
          <Ic.edit style={{ width: 16, height: 16 }}/>
        </button>
      </Card>

      {/* Plan */}
      <Section title="Gói thành viên">
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0 10px', borderBottom: `1px solid ${CZ_CSS.line}` }}>
            <div>
              <div style={{ fontSize: 13, color: CZ_CSS.muted }}>Hiện tại</div>
              <div style={{ fontSize: 15, fontWeight: 700, color: CZ_CSS.text }}>Miễn phí</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 13, color: CZ_CSS.muted }}>Hết hạn</div>
              <div style={{ fontSize: 15, fontWeight: 700, color: CZ_CSS.text, fontVariantNumeric: 'tabular-nums' }}>21/06/2026</div>
            </div>
          </div>
          <button onClick={() => CZ.goScreen('upgrade')} style={{
            width: '100%', height: 44, borderRadius: 12, border: 'none',
            background: `linear-gradient(135deg, ${accent}, ${shade(accent, -12)})`,
            color: '#fff', fontSize: 14, fontWeight: 700, fontFamily: 'inherit',
            marginTop: 12, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            boxShadow: `0 6px 14px ${accent}44`,
          }}>
            <Ic.zap style={{ width: 14, height: 14 }}/>
            Nâng cấp lên Pro
          </button>
        </Card>
      </Section>

      {/* Settings list */}
      <Section title="Cài đặt">
        <Card style={{ padding: 0 }}>
          <AccountRow icon={<Ic.user style={{ width: 18, height: 18 }}/>} title="Thông tin cá nhân" accent={accent}
            onClick={() => CZ.goScreen('edit-profile')}/>
          <Divider/>
          <AccountRow icon={<Ic.shield style={{ width: 18, height: 18 }}/>} title="Đổi mật khẩu" accent={accent}
            onClick={() => CZ.goScreen('change-password')}/>
          <Divider/>
          <AccountRow icon={<Ic.qr style={{ width: 18, height: 18 }}/>} title="Liên kết Zalo"
            detail={s.linked ? 'Đã liên kết' : 'Chưa liên kết'}
            accent={accent}/>
          <Divider/>
          <AccountRow icon={<Ic.car style={{ width: 18, height: 18 }}/>} title="Thông tin xe" detail="Innova · 7 chỗ" accent={accent}/>
          <Divider/>
          <AccountRow icon={<Ic.link style={{ width: 18, height: 18 }}/>} title="Hướng dẫn sử dụng" accent={accent}
            onClick={() => CZ.goScreen('user-guide')}/>
          <Divider/>
          <AccountRow icon={<Ic.bell style={{ width: 18, height: 18 }}/>} title="Hỗ trợ" accent={accent}/>
        </Card>
      </Section>

      <button style={{
        height: 44, borderRadius: 12, background: '#fff',
        border: '1px solid rgba(239,68,68,0.2)', color: '#DC2626',
        fontSize: 13, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer',
      }}>
        Đăng xuất
      </button>
    </div>
  );
}

function AccountRow({ icon, title, detail, accent, onClick }) {
  return (
    <div onClick={onClick} role={onClick ? 'button' : undefined}
      style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, cursor: onClick ? 'pointer' : 'default' }}>
      <div style={{ width: 32, height: 32, borderRadius: 16, background: `${accent}12`, color: accent, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{icon}</div>
      <div style={{ flex: 1, fontSize: 14, fontWeight: 600, color: CZ_CSS.text }}>{title}</div>
      {detail && <div style={{ fontSize: 12, color: CZ_CSS.muted }}>{detail}</div>}
      <svg width="8" height="14" viewBox="0 0 8 14" fill="none">
        <path d="M1 1l6 6-6 6" stroke={CZ_CSS.faint} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Upgrade
// ─────────────────────────────────────────────────────────────
function UpgradeScreen({ accent, onClose }) {
  const [picked, setPicked] = React.useState('quarter');
  const plans = [
    { id: 'month', label: '1 tháng', price: '99.000đ', sub: '/tháng', save: null },
    { id: 'quarter', label: '3 tháng', price: '249.000đ', sub: 'tiết kiệm 16%', save: 'Phổ biến' },
    { id: 'year', label: '1 năm', price: '799.000đ', sub: 'tiết kiệm 33%', save: 'Tốt nhất' },
  ];
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#fff', fontFamily: CZ_CSS.font, display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', padding: '52px 16px 8px' }}>
        <button onClick={onClose} style={iconBtn}>
          <Ic.close style={{ width: 18, height: 18 }}/>
        </button>
        <div style={{ flex: 1, textAlign: 'center', fontSize: 15, fontWeight: 700, marginRight: 36 }}>Nâng cấp Pro</div>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: '8px 16px 16px' }}>
        {/* Hero */}
        <div style={{
          background: `linear-gradient(135deg, ${accent}, ${shade(accent, -15)})`,
          borderRadius: 22, padding: '20px 18px', color: '#fff',
          position: 'relative', overflow: 'hidden',
        }}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{
              position: 'absolute', right: -40 + i * 30, top: -30 + i * 20, width: 140, height: 140,
              border: '1px solid rgba(255,255,255,0.15)', borderRadius: '50%',
            }}/>
          ))}
          <div style={{ position: 'relative' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 9px', borderRadius: 999, background: 'rgba(255,255,255,0.2)', fontSize: 10.5, fontWeight: 700, letterSpacing: 0.4 }}>
              <Ic.star style={{ width: 11, height: 11 }}/>
              PRO
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, marginTop: 12, letterSpacing: -0.5, lineHeight: 1.2 }}>
              Không bao giờ<br/>bỏ lỡ một cuốc
            </div>
            <div style={{ fontSize: 13, marginTop: 8, opacity: 0.92, lineHeight: 1.4 }}>
              Mở khoá toàn bộ tính năng để canh me trên mọi tuyến, tự động trả lời, lưu lịch sử không giới hạn.
            </div>
          </div>
        </div>

        {/* Benefits */}
        <Section title="Quyền lợi Pro" style={{ marginTop: 16 }}>
          {[
            { icon: <Ic.pin style={{ width: 16, height: 16 }}/>, title: 'Không giới hạn từ khoá', sub: 'Canh nhiều tuyến cùng lúc' },
            { icon: <Ic.zap style={{ width: 16, height: 16 }}/>, title: 'Tự động trả lời', sub: 'Soạn sẵn template cá nhân' },
            { icon: <Ic.volume style={{ width: 16, height: 16 }}/>, title: 'Giọng đọc nâng cao', sub: 'Chọn nam/nữ, tăng/giảm tốc độ' },
            { icon: <Ic.history style={{ width: 16, height: 16 }}/>, title: 'Lịch sử 30 ngày', sub: 'Xem lại mọi cuốc đã canh' },
            { icon: <Ic.shield style={{ width: 16, height: 16 }}/>, title: 'Bỏ quảng cáo', sub: 'Trải nghiệm sạch sẽ' },
          ].map((b, i) => (
            <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: '10px 4px' }}>
              <div style={{ width: 32, height: 32, borderRadius: 10, background: `${accent}12`, color: accent, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{b.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: CZ_CSS.text }}>{b.title}</div>
                <div style={{ fontSize: 12, color: CZ_CSS.muted, marginTop: 1 }}>{b.sub}</div>
              </div>
              <div style={{ width: 20, height: 20, borderRadius: 10, background: '#DCFCE7', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Ic.check style={{ width: 13, height: 13 }}/>
              </div>
            </div>
          ))}
        </Section>

        {/* Plans */}
        <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {plans.map(p => (
            <button key={p.id} onClick={() => setPicked(p.id)} style={{
              background: '#fff', borderRadius: 14, padding: '12px 14px',
              border: `1.5px solid ${picked === p.id ? accent : CZ_CSS.line}`,
              display: 'flex', alignItems: 'center', gap: 10,
              cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
              transition: 'border-color .15s',
              position: 'relative',
            }}>
              <div style={{
                width: 18, height: 18, borderRadius: 9,
                border: `2px solid ${picked === p.id ? accent : CZ_CSS.line}`,
                background: picked === p.id ? accent : '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {picked === p.id && <div style={{ width: 7, height: 7, borderRadius: 3.5, background: '#fff' }}/>}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: CZ_CSS.text }}>{p.label}</div>
                <div style={{ fontSize: 11, color: CZ_CSS.muted, marginTop: 1 }}>{p.sub}</div>
              </div>
              <div style={{ fontSize: 15, fontWeight: 800, color: CZ_CSS.text, fontVariantNumeric: 'tabular-nums' }}>{p.price}</div>
              {p.save && <div style={{
                position: 'absolute', top: -8, right: 14,
                padding: '2px 8px', borderRadius: 999,
                background: accent, color: '#fff',
                fontSize: 9.5, fontWeight: 700, letterSpacing: 0.4, textTransform: 'uppercase',
              }}>{p.save}</div>}
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding: 16, paddingBottom: 28, borderTop: `1px solid ${CZ_CSS.line}` }}>
        <button onClick={onClose} style={{
          width: '100%', height: 50, borderRadius: 14, border: 'none',
          background: accent, color: '#fff', fontSize: 15, fontWeight: 700,
          cursor: 'pointer', fontFamily: 'inherit',
          boxShadow: `0 8px 18px ${accent}55`,
        }}>
          Thanh toán
        </button>
        <div style={{ fontSize: 11, color: CZ_CSS.muted, textAlign: 'center', marginTop: 8 }}>
          Tự động gia hạn · Huỷ bất kỳ lúc nào
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Reply screen
// ─────────────────────────────────────────────────────────────
function ReplyScreen({ msg, accent, onClose }) {
  const [text, setText] = React.useState('');
  const [sent, setSent] = React.useState(false);

  function send(t) {
    setText(t);
    setSent(true);
    setTimeout(() => onClose(), 900);
  }

  if (!msg) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, background: CZ_CSS.bg, fontFamily: CZ_CSS.font, display: 'flex', flexDirection: 'column' }}>
      {/* nav */}
      <div style={{ display: 'flex', alignItems: 'center', padding: '52px 14px 10px', background: '#fff', borderBottom: `1px solid ${CZ_CSS.line}`, gap: 10 }}>
        <button onClick={onClose} style={iconBtn}><Ic.back style={{ width: 20, height: 20 }}/></button>
        <div style={{
          width: 36, height: 36, borderRadius: 18, background: msg.avatar,
          color: '#fff', fontWeight: 700, fontSize: 14,
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>{msg.sender[0]}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: CZ_CSS.text }}>{msg.sender}</div>
          <div style={{ fontSize: 11, color: accent, fontWeight: 600 }}>{msg.group}</div>
        </div>
      </div>

      {/* chat */}
      <div style={{ flex: 1, padding: 14, display: 'flex', flexDirection: 'column', gap: 8, overflow: 'auto' }}>
        <div style={{ alignSelf: 'flex-start', maxWidth: '78%', background: '#fff', borderRadius: 14, borderTopLeftRadius: 4, padding: '10px 12px', fontSize: 13.5, color: CZ_CSS.text, lineHeight: 1.4, boxShadow: '0 1px 2px rgba(15,23,42,0.04)' }}>
          {msg.text}
          <div style={{ fontSize: 10, color: CZ_CSS.muted, marginTop: 4, textAlign: 'right' }}>{relTime(msg.ts)}</div>
        </div>
        {sent && (
          <div style={{ alignSelf: 'flex-end', maxWidth: '78%', background: accent, color: '#fff', borderRadius: 14, borderTopRightRadius: 4, padding: '10px 12px', fontSize: 13.5, lineHeight: 1.4, animation: 'cz-bounce-in .25s' }}>
            {text}
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.8)', marginTop: 4, textAlign: 'right' }}>Vừa xong · ✓</div>
          </div>
        )}
      </div>

      {/* quick replies */}
      {!sent && (
        <div style={{ padding: '0 14px 10px' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: CZ_CSS.muted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 }}>Trả lời nhanh</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {window.QUICK_REPLIES.map(q => (
              <button key={q} onClick={() => send(q)} style={{
                padding: '8px 12px', borderRadius: 999,
                background: '#fff', border: `1px solid ${CZ_CSS.line}`,
                color: CZ_CSS.text, fontSize: 12.5, fontWeight: 500,
                cursor: 'pointer', fontFamily: 'inherit',
              }}>{q}</button>
            ))}
          </div>
        </div>
      )}

      {/* composer */}
      <div style={{
        padding: '8px 14px 22px', background: '#fff',
        borderTop: `1px solid ${CZ_CSS.line}`,
        display: 'flex', gap: 8, alignItems: 'flex-end',
      }}>
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && text.trim()) send(text); }}
          placeholder="Nhập tin nhắn..."
          disabled={sent}
          style={{
            flex: 1, border: `1px solid ${CZ_CSS.line}`, outline: 'none',
            borderRadius: 22, padding: '10px 14px', fontSize: 14, fontFamily: 'inherit',
            background: CZ_CSS.bg,
          }}/>
        <button onClick={() => text.trim() && send(text)} disabled={!text.trim() || sent} style={{
          width: 44, height: 44, borderRadius: 22, border: 'none',
          background: text.trim() && !sent ? accent : CZ_CSS.line,
          color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: text.trim() && !sent ? 'pointer' : 'default',
        }}>
          <Ic.send style={{ width: 18, height: 18 }}/>
        </button>
      </div>
    </div>
  );
}

Object.assign(window, { NotificationsScreen, AccountScreen, AccountRow, UpgradeScreen, ReplyScreen });
