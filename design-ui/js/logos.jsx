// Logo concepts for CZalo. Each is a distinct visual direction.
// All use the same render API: <LogoX size={96} color="#2F80FF" mono={false}/>
// so they can be compared 1:1.

// ─────────────────────────────────────────────────────────────
// Squircle wrapper — gradient bg + inner shine
// ─────────────────────────────────────────────────────────────
function Squircle({ size, color, mono, children }) {
  if (mono) {
    return (
      <div style={{
        width: size, height: size, borderRadius: size * 0.27,
        background: '#fff',
        border: `1px solid ${color}22`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: color,
      }}>{children}</div>
    );
  }
  return (
    <div style={{
      width: size, height: size, borderRadius: size * 0.27,
      background: `linear-gradient(135deg, ${color} 0%, ${shade(color, -10)} 100%)`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: `0 6px 18px ${color}44, 0 1px 0 rgba(255,255,255,0.4) inset`,
      color: '#fff',
    }}>{children}</div>
  );
}

// 1. SIGNAL-C — current logo. C arc + pulse dot (listening signal)
function LogoSignalC({ size = 96, color = '#2F80FF', mono = false }) {
  return (
    <Squircle size={size} color={color} mono={mono}>
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 60 60" fill="none">
        <path d="M44 18 Q30 12 22 22 Q14 32 22 42 Q30 50 44 44"
              stroke="currentColor" strokeWidth="6" strokeLinecap="round"/>
        <circle cx="48" cy="14" r="4.5" fill="currentColor"/>
        <circle cx="48" cy="14" r="8.5" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.6"/>
        <circle cx="48" cy="14" r="13" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.4"/>
      </svg>
    </Squircle>
  );
}

// 2. SOUNDWAVE-C — bars arranged in a C arc shape (voice + listening)
function LogoSoundwave({ size = 96, color = '#2F80FF', mono = false }) {
  return (
    <Squircle size={size} color={color} mono={mono}>
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 60 60" fill="none">
        {/* 5 vertical bars forming a C arc — outer bars are tall, middle are short = arc */}
        <rect x="13" y="22" width="6" height="16" rx="3" fill="currentColor"/>
        <rect x="22" y="14" width="6" height="32" rx="3" fill="currentColor"/>
        <rect x="31" y="10" width="6" height="40" rx="3" fill="currentColor"/>
        <rect x="40" y="14" width="6" height="32" rx="3" fill="currentColor" opacity="0.7"/>
        <rect x="49" y="22" width="6" height="16" rx="3" fill="currentColor" opacity="0.5"/>
      </svg>
    </Squircle>
  );
}

// 3. RADAR SWEEP — circle with rotating sweep line + dot (radar finding rides)
function LogoRadar({ size = 96, color = '#2F80FF', mono = false }) {
  return (
    <Squircle size={size} color={color} mono={mono}>
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 60 60" fill="none">
        <circle cx="30" cy="30" r="22" stroke="currentColor" strokeWidth="2.5" strokeOpacity="0.4"/>
        <circle cx="30" cy="30" r="14" stroke="currentColor" strokeWidth="2" strokeOpacity="0.55"/>
        <circle cx="30" cy="30" r="6" stroke="currentColor" strokeWidth="2" strokeOpacity="0.75"/>
        {/* sweep line + arc gradient */}
        <path d="M30 30 L48 18 A22 22 0 0 0 30 8 Z" fill="currentColor" opacity="0.85"/>
        <circle cx="30" cy="30" r="3.5" fill="currentColor"/>
        {/* pinged dot */}
        <circle cx="44" cy="20" r="3" fill="currentColor"/>
      </svg>
    </Squircle>
  );
}

// 4. VOICE BURST — central dot with 4 ripples (voice broadcasting outward)
function LogoBurst({ size = 96, color = '#2F80FF', mono = false }) {
  return (
    <Squircle size={size} color={color} mono={mono}>
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 60 60" fill="none">
        {/* Central squircle representing the "C" */}
        <rect x="22" y="22" width="16" height="16" rx="5" fill="currentColor"/>
        {/* 3 arcs opening to the right */}
        <path d="M44 22 Q50 30 44 38" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" opacity="0.85"/>
        <path d="M49 18 Q56 30 49 42" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.55"/>
        <path d="M54 14 Q62 30 54 46" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity="0.3"/>
      </svg>
    </Squircle>
  );
}

// 5. PIN + WAVE — location pin with signal wave above (pickup point + listening)
function LogoPinWave({ size = 96, color = '#2F80FF', mono = false }) {
  return (
    <Squircle size={size} color={color} mono={mono}>
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 60 60" fill="none">
        {/* signal waves above */}
        <path d="M16 16 Q30 6 44 16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity="0.4"/>
        <path d="M20 20 Q30 14 40 20" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity="0.65"/>
        {/* pin */}
        <path d="M30 25 C22 25 18 31 18 37 C18 44 30 54 30 54 C30 54 42 44 42 37 C42 31 38 25 30 25 Z"
              fill="currentColor"/>
        <circle cx="30" cy="36" r="4" fill={mono ? '#fff' : color === '#2F80FF' ? '#fff' : 'rgba(255,255,255,0.95)'} />
      </svg>
    </Squircle>
  );
}

// 6. CHAT BUBBLE C — speech bubble in C shape
function LogoChatC({ size = 96, color = '#2F80FF', mono = false }) {
  return (
    <Squircle size={size} color={color} mono={mono}>
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 60 60" fill="none">
        <path d="M14 20 C14 14 18 10 24 10 L42 10 C46 10 50 14 50 18 L50 22"
              stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" fill="none"/>
        <path d="M50 38 L50 42 C50 46 46 50 42 50 L24 50 C18 50 14 46 14 40 L14 26 L8 30 L14 20"
              fill="currentColor"/>
        {/* 3 dots inside (typing/messages) */}
        <circle cx="22" cy="35" r="2.5" fill="#fff"/>
        <circle cx="30" cy="35" r="2.5" fill="#fff"/>
        <circle cx="38" cy="35" r="2.5" fill="#fff"/>
      </svg>
    </Squircle>
  );
}

// 7. COMPASS-C — C arc + arrow tip (route + direction)
function LogoCompass({ size = 96, color = '#2F80FF', mono = false }) {
  return (
    <Squircle size={size} color={color} mono={mono}>
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 60 60" fill="none">
        <path d="M44 16 Q30 8 20 18 Q12 28 18 40 Q24 50 38 50"
              stroke="currentColor" strokeWidth="6" strokeLinecap="round" fill="none"/>
        {/* arrow head at end of C */}
        <path d="M38 50 L46 50 L46 42" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      </svg>
    </Squircle>
  );
}

// 8. LIGHTNING-C — C with lightning bolt (instant alert)
function LogoLightning({ size = 96, color = '#2F80FF', mono = false }) {
  return (
    <Squircle size={size} color={color} mono={mono}>
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 60 60" fill="none">
        <path d="M46 18 Q34 10 24 18 Q14 28 24 42 Q34 52 46 44"
              stroke="currentColor" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.55"/>
        {/* lightning bolt at center */}
        <path d="M32 14 L20 32 L28 32 L24 46 L40 26 L32 26 L36 14 Z"
              fill="currentColor"/>
      </svg>
    </Squircle>
  );
}

// 9. EAR + DOT — abstract ear shape made of nested C-curves
function LogoEar({ size = 96, color = '#2F80FF', mono = false }) {
  return (
    <Squircle size={size} color={color} mono={mono}>
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 60 60" fill="none">
        {/* outer ear curve */}
        <path d="M44 14 Q30 8 20 16 Q12 24 14 36 Q16 46 26 50 Q34 52 36 46 Q38 42 34 38 Q30 34 32 30 Q34 26 38 28"
              stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
        {/* signal dot in upper right */}
        <circle cx="46" cy="20" r="3.5" fill="currentColor"/>
      </svg>
    </Squircle>
  );
}

// 10. ROAD-C — route line forming C shape, with destination pin
function LogoRoadC({ size = 96, color = '#2F80FF', mono = false }) {
  return (
    <Squircle size={size} color={color} mono={mono}>
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 60 60" fill="none">
        {/* dashed C route */}
        <path d="M44 16 Q26 14 18 28 Q14 42 26 48 Q38 52 46 44"
              stroke="currentColor" strokeWidth="3" strokeLinecap="round" fill="none"
              strokeDasharray="4 4"/>
        {/* start pin (top right) */}
        <circle cx="44" cy="16" r="4" fill="currentColor"/>
        {/* destination pin (bottom right) — larger */}
        <path d="M46 38 C42 38 40 42 40 46 C40 50 46 54 46 54 C46 54 52 50 52 46 C52 42 50 38 46 38 Z"
              fill="currentColor"/>
        <circle cx="46" cy="45" r="2" fill={mono ? '#fff' : 'rgba(255,255,255,0.95)'}/>
      </svg>
    </Squircle>
  );
}

window.LOGO_OPTIONS = [
  { id: 'signal',    Comp: LogoSignalC,    name: 'Signal C',       concept: 'Bản gốc. Chữ C cong + chấm tín hiệu góc trên, gợi ý "lắng nghe".', current: true },
  { id: 'soundwave', Comp: LogoSoundwave,  name: 'Soundwave',      concept: '5 thanh sóng âm xếp theo đường C — nhấn vào giọng nói + nghe.' },
  { id: 'radar',     Comp: LogoRadar,      name: 'Radar',          concept: 'Radar quét + chấm "ping" — ẩn dụ tìm cuốc, đậm chất công nghệ.' },
  { id: 'burst',     Comp: LogoBurst,      name: 'Voice Burst',    concept: 'Khối C đặc + 3 cung sóng phát ra — ý tưởng phát thông báo có giọng nói.' },
  { id: 'pinwave',   Comp: LogoPinWave,    name: 'Pin Wave',       concept: 'Pin định vị + sóng tín hiệu phía trên — kết hợp địa điểm + nghe tin nhắn.' },
  { id: 'chatc',     Comp: LogoChatC,      name: 'Chat C',         concept: 'Bong bóng chat hình chữ C + 3 chấm — nhấn vào tin nhắn.' },
  { id: 'compass',   Comp: LogoCompass,    name: 'Compass C',      concept: 'Đường C + mũi tên kết — định hướng cuốc, mạnh mẽ và rõ ràng.' },
  { id: 'lightning', Comp: LogoLightning,  name: 'Lightning C',    concept: 'C + tia chớp — nhấn vào tốc độ, "không bỏ lỡ một cuốc".' },
  { id: 'ear',       Comp: LogoEar,        name: 'Ear',            concept: 'Hình tai cách điệu + dot — ẩn dụ trực diện cho "canh me / lắng nghe".' },
  { id: 'roadc',     Comp: LogoRoadC,      name: 'Route C',        concept: 'Đường đi nét đứt hình C + pin đích — gắn liền nghề tài xế.' },
];

Object.assign(window, {
  Squircle, LogoSignalC, LogoSoundwave, LogoRadar, LogoBurst, LogoPinWave,
  LogoChatC, LogoCompass, LogoLightning, LogoEar, LogoRoadC,
});
