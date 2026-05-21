// Icons + the CZalo logo mark.
// Logo: original "Cz" wordmark in a rounded squircle with a signal-wave glyph.

function CZLogo({ size = 56, color = '#2F80FF', mono = false }) {
  const bg = mono ? '#fff' : color;
  return (
    <div style={{
      width: size, height: size, borderRadius: size * 0.27,
      background: mono ? '#fff' : `linear-gradient(135deg, ${color} 0%, ${shade(color, -10)} 100%)`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: mono ? 'none' : `0 6px 18px ${color}55, 0 1px 0 rgba(255,255,255,0.4) inset`,
      position: 'relative', overflow: 'hidden',
    }}>
      <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 60 60" fill="none">
        {/* C arc */}
        <path d="M44 18 Q30 12 22 22 Q14 32 22 42 Q30 50 44 44"
              stroke={mono ? color : '#fff'} strokeWidth="6" strokeLinecap="round" fill="none"/>
        {/* signal pulse dot top-right */}
        <circle cx="48" cy="14" r="4.5" fill={mono ? color : '#fff'}/>
        <circle cx="48" cy="14" r="8.5" stroke={mono ? color : '#fff'} strokeOpacity="0.55" strokeWidth="1.6" fill="none"/>
        <circle cx="48" cy="14" r="13" stroke={mono ? color : '#fff'} strokeOpacity="0.25" strokeWidth="1.4" fill="none"/>
      </svg>
    </div>
  );
}

function CZWordmark({ size = 28, color = '#2F80FF' }) {
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: size * 0.3,
      fontFamily: '"Be Vietnam Pro", system-ui, sans-serif',
      fontSize: size, fontWeight: 800, letterSpacing: -size * 0.04,
      color: color,
    }}>
      <CZLogo size={size * 1.3} color={color}/>
      <span>CZalo</span>
    </div>
  );
}

// Shade hex color helper
function shade(hex, pct) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, (n >> 16) + Math.round(255 * pct / 100)));
  const g = Math.min(255, Math.max(0, ((n >> 8) & 0xff) + Math.round(255 * pct / 100)));
  const b = Math.min(255, Math.max(0, (n & 0xff) + Math.round(255 * pct / 100)));
  return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
}

// ─────────────────────────────────────────────────────────────
// Icon set (line, 24px viewBox)
// ─────────────────────────────────────────────────────────────
const Ic = {
  home: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M3 11l9-8 9 8v10a2 2 0 0 1-2 2h-4v-7H9v7H5a2 2 0 0 1-2-2V11z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></svg>,
  bell: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M6 8a6 6 0 1 1 12 0c0 7 3 7 3 10H3c0-3 3-3 3-10z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/><path d="M10 21a2 2 0 0 0 4 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>,
  chat: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M4 5h16v11H8l-4 4V5z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></svg>,
  history: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M3 12a9 9 0 1 0 3-6.7M3 4v4h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/><path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>,
  cog: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8"/><path d="M19.4 13.5a7.6 7.6 0 0 0 0-3l2-1.5-2-3.4-2.4.8a7.5 7.5 0 0 0-2.6-1.5L13.8 2h-3.6l-.6 2.9A7.5 7.5 0 0 0 7 6.4l-2.4-.8-2 3.4 2 1.5a7.6 7.6 0 0 0 0 3l-2 1.5 2 3.4 2.4-.8a7.5 7.5 0 0 0 2.6 1.5l.6 2.9h3.6l.6-2.9a7.5 7.5 0 0 0 2.6-1.5l2.4.8 2-3.4-2-1.5z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/></svg>,
  user: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.8"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>,
  ear: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M7 8a5 5 0 0 1 10 0c0 4-3 4-3 7a2 2 0 0 1-4 0c0-2-3-2-3-4 0-2 2-3 3-3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  search: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8"/><path d="M16 16l4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>,
  plus: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/></svg>,
  close: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
  check: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M5 12l5 5L20 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  back: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  arrowRight: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M5 12h14M13 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  pin: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M12 22s7-7.6 7-13a7 7 0 1 0-14 0c0 5.4 7 13 7 13z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/><circle cx="12" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.8"/></svg>,
  flag: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M5 22V4h13l-2 4 2 4H5" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></svg>,
  send: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></svg>,
  volume: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M4 9h4l5-4v14l-5-4H4V9z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/><path d="M17 8c1.5 1 2.5 2.5 2.5 4s-1 3-2.5 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>,
  zap: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/></svg>,
  shield: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-4z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></svg>,
  star: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M12 3l2.7 5.7 6.3.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.3-.9L12 3z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/></svg>,
  car: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M4 16v-3l2-6h12l2 6v3" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/><rect x="3" y="13" width="18" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.8"/><circle cx="7.5" cy="18" r="1.5" fill="currentColor"/><circle cx="16.5" cy="18" r="1.5" fill="currentColor"/></svg>,
  qr: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><rect x="3" y="3" width="7" height="7" stroke="currentColor" strokeWidth="1.8"/><rect x="14" y="3" width="7" height="7" stroke="currentColor" strokeWidth="1.8"/><rect x="3" y="14" width="7" height="7" stroke="currentColor" strokeWidth="1.8"/><path d="M14 14h3v3h-3zM20 14h1v1M14 20h1v1M17 17h4v4" stroke="currentColor" strokeWidth="1.8"/></svg>,
  link: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 1 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  trash: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M4 7h16M9 7V4h6v3M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  edit: (p) => <svg viewBox="0 0 24 24" fill="none" {...p}><path d="M4 20l4-1 11-11-3-3L5 16l-1 4z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/></svg>,
};

// Fake QR pattern (NOT a real QR — original art for prototype)
function FakeQR({ size = 200, color = '#0F172A' }) {
  // deterministic pattern
  const cells = 25;
  const cellSize = size / cells;
  const data = [];
  // seeded pseudo-random
  let seed = 1234;
  const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 0xffffffff; };
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      if (rand() > 0.55) data.push({ r, c });
    }
  }
  // finder squares
  const finders = [[0,0],[0,cells-7],[cells-7,0]];
  return (
    <svg width={size} height={size} viewBox={`0 0 ${cells} ${cells}`} style={{ display: 'block' }}>
      <rect width={cells} height={cells} fill="#fff"/>
      {data.map((d, i) => {
        // skip cells inside finder area
        const inFinder = finders.some(([fr, fc]) => d.r >= fr && d.r < fr+7 && d.c >= fc && d.c < fc+7);
        if (inFinder) return null;
        return <rect key={i} x={d.c} y={d.r} width={1} height={1} fill={color}/>;
      })}
      {finders.map(([r, c], i) => (
        <g key={i} transform={`translate(${c}, ${r})`}>
          <rect width="7" height="7" fill={color}/>
          <rect x="1" y="1" width="5" height="5" fill="#fff"/>
          <rect x="2" y="2" width="3" height="3" fill={color}/>
        </g>
      ))}
    </svg>
  );
}

Object.assign(window, { CZLogo, CZWordmark, Ic, FakeQR, shade });
