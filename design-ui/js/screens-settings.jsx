// Settings screen
function SettingsScreen({ accent, voiceStyle, setVoiceStyle, noticeStyle, setNoticeStyle }) {
  const [s] = useStore();
  return (
    <div style={{ padding: '4px 14px 100px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Listening master */}
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 38, height: 38, borderRadius: 19, background: s.listening ? `${accent}14` : 'rgba(15,23,42,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: s.listening ? accent : CZ_CSS.muted }}>
            <Ic.ear style={{ width: 20, height: 20 }}/>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: CZ_CSS.text }}>Canh me tổng</div>
            <div style={{ fontSize: 12, color: CZ_CSS.muted }}>Bật/tắt lắng nghe tin nhắn Zalo</div>
          </div>
          <Toggle value={s.listening} onChange={CZ.setListening} accent={accent}/>
        </div>
      </Card>

      {/* Unified keywords filter */}
      <KeywordEditor
        title="Từ khoá lọc cuốc"
        subtitle="Bất kỳ tin nhắn Zalo nào chứa 1 trong các từ này sẽ kích notice"
        kind="keyword"
        words={s.keywords}
        accent={accent}/>

      {/* Hide */}
      <KeywordEditor
        title="Bỏ qua tin có các từ này"
        subtitle="VD: tin rao xe, bán đồ, không liên quan"
        kind="hide"
        words={s.hideKeywords}
        accent="#EF4444"/>

      {/* Auto-reply template */}
      <Section title="Mẫu trả lời khi nhận cuốc">
        <Card>
          <div style={{ fontSize: 12, color: CZ_CSS.muted, marginBottom: 10, lineHeight: 1.45 }}>
            Tin nhắn này sẽ được gửi tự động về Zalo khi bạn nhấn <b style={{ color: CZ_CSS.text }}>Nhận cuốc</b>.
          </div>
          <AutoReplyEditor accent={accent}/>
          <Divider/>
          <RowToggle
            icon={<Ic.zap style={{ width: 18, height: 18 }}/>}
            title="Tự động nhận khi khớp"
            sub="Bỏ qua bước xác nhận — gửi luôn template"
            value={s.autoAccept}
            onChange={CZ.setAutoAccept}
            accent={accent}/>
        </Card>
      </Section>

      {/* Voice settings */}
      <Section title="Giọng nói">
        <Card>
          <RowToggle
            icon={<Ic.volume style={{ width: 18, height: 18 }}/>}
            title="Đọc thông báo cuốc"
            sub="Bắn loa khi có cuốc khớp"
            value={s.voiceOn}
            onChange={CZ.setVoiceOn} accent={accent}/>
          {s.voiceOn && (
            <>
              <Divider/>
              <SliderRow
                label="Tốc độ đọc"
                value={s.speed}
                min={0.5} max={2.0} step={0.1}
                onChange={CZ.setSpeed}
                format={v => v.toFixed(1) + 'x'}
                accent={accent}/>
              <Divider/>
              <SegmentRow
                label="Kiểu visual"
                value={voiceStyle}
                options={[
                  { v: 'waveform', label: 'Sóng' },
                  { v: 'pulse', label: 'Chấm' },
                  { v: 'speaker', label: 'Loa' },
                ]}
                onChange={setVoiceStyle}
                preview={<VoiceIndicator style={voiceStyle} color={accent}/>}
                accent={accent}/>
            </>
          )}
        </Card>
      </Section>

      {/* Notice settings */}
      <Section title="Thông báo">
        <Card>
          <SegmentRow
            label="Kiểu thông báo"
            value={noticeStyle}
            options={[
              { v: 'top', label: 'Trên' },
              { v: 'center', label: 'Giữa' },
              { v: 'bottom', label: 'Dưới' },
            ]}
            onChange={setNoticeStyle}
            accent={accent}/>
          <Divider/>
          <SliderRow
            label="Thời gian hiện"
            value={s.noticeDuration}
            min={5} max={60} step={5}
            onChange={CZ.setNoticeDuration}
            format={v => `${v}s`}
            accent={accent}/>
          <Divider/>
          <SliderRow
            label="Cỡ chữ"
            value={s.fontSize}
            min={12} max={20} step={1}
            onChange={CZ.setFontSize}
            format={v => `${v}pt`}
            accent={accent}/>
        </Card>
      </Section>

      <button onClick={() => CZ.reset()} style={{
        marginTop: 8, height: 44, borderRadius: 12, background: '#fff',
        border: '1px solid rgba(239,68,68,0.2)', color: '#DC2626',
        fontSize: 13, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer',
      }}>
        Reset prototype
      </button>
    </div>
  );
}

function KeywordEditor({ title, subtitle, kind, words, accent }) {
  const [val, setVal] = React.useState('');
  return (
    <Section title={title}>
      <Card>
        <div style={{ fontSize: 12, color: CZ_CSS.muted, marginBottom: 10 }}>{subtitle}</div>
        <div style={{
          background: CZ_CSS.bg, borderRadius: 10, padding: 8, minHeight: 40,
          display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center',
        }}>
          {words.map(w => (
            <TagChip key={w} label={w} accent={accent} kind={kind === 'dropoff' ? 'dropoff' : 'pickup'}
              onRemove={() => CZ.removeKeyword(kind, w)}/>
          ))}
          <input
            value={val}
            onChange={e => setVal(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && val.trim()) {
                CZ.addKeyword(kind, val.trim()); setVal('');
              }
              if (e.key === 'Backspace' && !val && words.length) {
                CZ.removeKeyword(kind, words[words.length - 1]);
              }
            }}
            placeholder={words.length ? 'Thêm...' : 'Gõ từ khoá rồi Enter'}
            style={{
              flex: 1, minWidth: 100, border: 'none', outline: 'none',
              background: 'transparent', fontSize: 13, fontFamily: 'inherit',
              padding: '6px 4px', color: CZ_CSS.text,
            }}/>
        </div>
      </Card>
    </Section>
  );
}

function Toggle({ value, onChange, accent }) {
  return (
    <button onClick={() => onChange(!value)} style={{
      width: 44, height: 26, borderRadius: 13,
      background: value ? accent : '#E2E8F0',
      border: 'none', cursor: 'pointer', position: 'relative',
      transition: 'background .15s', padding: 0,
    }}>
      <div style={{
        position: 'absolute', top: 3, left: value ? 21 : 3,
        width: 20, height: 20, borderRadius: 10, background: '#fff',
        transition: 'left .15s', boxShadow: '0 2px 4px rgba(0,0,0,0.15)',
      }}/>
    </button>
  );
}

function RowToggle({ icon, title, sub, value, onChange, accent }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '6px 0' }}>
      {icon && <div style={{ width: 32, height: 32, borderRadius: 16, background: `${accent}12`, color: accent, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{icon}</div>}
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: CZ_CSS.text }}>{title}</div>
        {sub && <div style={{ fontSize: 12, color: CZ_CSS.muted }}>{sub}</div>}
      </div>
      <Toggle value={value} onChange={onChange} accent={accent}/>
    </div>
  );
}

function SliderRow({ label, value, min, max, step, onChange, format, accent }) {
  return (
    <div style={{ padding: '8px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: CZ_CSS.text }}>{label}</div>
        <div style={{ fontSize: 13, fontWeight: 700, color: accent, fontVariantNumeric: 'tabular-nums' }}>{format(value)}</div>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(parseFloat(e.target.value))}
        style={{
          width: '100%', accentColor: accent,
        }}/>
    </div>
  );
}

function SegmentRow({ label, value, options, onChange, preview, accent }) {
  return (
    <div style={{ padding: '8px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: CZ_CSS.text }}>{label}</div>
        {preview}
      </div>
      <div style={{ display: 'flex', background: CZ_CSS.bg, borderRadius: 10, padding: 3 }}>
        {options.map(o => (
          <button key={o.v} onClick={() => onChange(o.v)} style={{
            flex: 1, height: 32, borderRadius: 8, border: 'none',
            background: value === o.v ? '#fff' : 'transparent',
            color: value === o.v ? CZ_CSS.text : CZ_CSS.muted,
            fontSize: 12, fontWeight: value === o.v ? 700 : 500,
            cursor: 'pointer', fontFamily: 'inherit',
            boxShadow: value === o.v ? '0 1px 3px rgba(15,23,42,0.08)' : 'none',
            transition: 'all .15s',
          }}>{o.label}</button>
        ))}
      </div>
    </div>
  );
}

function Divider() {
  return <div style={{ height: 1, background: CZ_CSS.line, margin: '4px -16px' }}/>;
}

// ─────────────────────────────────────────────────────────────
// Auto-reply template editor
// ─────────────────────────────────────────────────────────────
function AutoReplyEditor({ accent }) {
  const [s] = useStore();
  const [val, setVal] = React.useState(s.autoReplyTemplate);
  const [focused, setFocused] = React.useState(false);
  const presets = [
    'Ok, em nhận',
    'Còn xe ạ, anh/chị inbox em',
    'Em nhận cuốc này, lát em ib',
  ];
  // Keep local value synced with store (e.g. when reset)
  React.useEffect(() => { setVal(s.autoReplyTemplate); }, [s.autoReplyTemplate]);

  return (
    <div>
      <div style={{
        background: '#fff', borderRadius: 12,
        border: `1.5px solid ${focused ? accent : CZ_CSS.line}`,
        transition: 'border-color .15s', overflow: 'hidden',
      }}>
        <textarea
          value={val}
          onChange={(e) => setVal(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => { setFocused(false); CZ.setAutoReplyTemplate(val); }}
          placeholder="VD: Ok, em nhận"
          rows={2}
          maxLength={200}
          style={{
            display: 'block', width: '100%', border: 'none', outline: 'none',
            padding: '10px 12px', fontSize: 14, fontFamily: 'inherit',
            color: CZ_CSS.text, background: 'transparent', resize: 'none',
            lineHeight: 1.45,
          }}/>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '6px 10px', borderTop: `1px solid ${CZ_CSS.line}`,
          background: CZ_CSS.bg,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: CZ_CSS.muted }}>
            <Ic.send style={{ width: 11, height: 11 }}/>
            Gửi tự động qua Zalo
          </div>
          <div style={{ fontSize: 11, color: CZ_CSS.faint, fontVariantNumeric: 'tabular-nums' }}>
            {val.length}/200
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
        {presets.map(p => (
          <button key={p} onClick={() => { setVal(p); CZ.setAutoReplyTemplate(p); }} style={{
            padding: '6px 10px', borderRadius: 999,
            background: val === p ? `${accent}14` : '#fff',
            border: `1px solid ${val === p ? accent : CZ_CSS.line}`,
            color: val === p ? accent : CZ_CSS.text,
            fontSize: 12, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
          }}>{p}</button>
        ))}
      </div>
    </div>
  );
}

Object.assign(window, { SettingsScreen, KeywordEditor, AutoReplyEditor, Toggle, RowToggle, SliderRow, SegmentRow, Divider });
