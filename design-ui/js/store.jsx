// Shared store + custom hook so both phones (iOS + Android) reflect the same app state.
// Subscribe pattern with React useSyncExternalStore-ish logic via useState+useEffect.

const CZ_STORE = (function() {
  const listeners = new Set();
  let state = {
    booted: false,            // splash done
    authed: false,            // logged in (phone + password)
    phone: '',                // user's phone
    linked: false,            // Zalo linked
    onboarded: false,         // pickup/dropoff zones set
    tab: 'home',              // home | messages | settings | notifications | account
    screen: null,             // null = tab view; or 'upgrade', 'qr-link', 'onboarding', 'reply', 'add-keywords'
    keywords: [],             // unified filter keywords — any match triggers a notice
    hideKeywords: [],         // ignore-list — message is silenced if it contains any of these
    listening: true,
    matchedToday: 0,
    readToday: 0,
    matches: [],              // [{id, msg, ts}]
    notice: null,             // active notice {msg, ts}
    replyTo: null,            // msg being replied to
    speed: 1.0,
    voiceOn: true,
    autoAccept: false,
    autoReplyTemplate: 'Ok, em nhận',  // template auto-sent when user accepts a cuốc
    toast: null,              // {text, ts} — brief confirmation overlay
    noticeDuration: 15,
    fontSize: 14,
    feedFilter: 'all',        // all | listening | history
    msgTab: 'all',            // all | notice | history
    // simulation
    feedMessages: [],         // simulated message stream
  };

  function get() { return state; }
  function set(patch) {
    state = typeof patch === 'function' ? patch(state) : { ...state, ...patch };
    listeners.forEach(l => l(state));
  }
  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }
  return { get, set, subscribe };
})();

function useStore() {
  const [s, setS] = React.useState(CZ_STORE.get());
  React.useEffect(() => CZ_STORE.subscribe(setS), []);
  return [s, CZ_STORE.set];
}

// ─────────────────────────────────────────────────────────────
// Actions
// ─────────────────────────────────────────────────────────────
const CZ = {
  bootDone() { CZ_STORE.set({ booted: true }); },
  login(phone) { CZ_STORE.set({ authed: true, phone }); },
  logout() { CZ_STORE.set({ authed: false, phone: '' }); },
  linkAccount() { CZ_STORE.set({ linked: true }); },
  finishOnboarding(keywords) {
    CZ_STORE.set({ keywords, onboarded: true });
  },
  goTab(tab) { CZ_STORE.set({ tab, screen: null }); },
  goScreen(screen, data = {}) { CZ_STORE.set({ screen, ...data }); },
  closeScreen() { CZ_STORE.set({ screen: null, replyTo: null }); },
  reset() {
    CZ_STORE.set({
      booted: false, authed: false, phone: '', linked: false, onboarded: false,
      tab: 'home', screen: null,
      keywords: [], hideKeywords: [],
      matchedToday: 0, readToday: 0, matches: [], notice: null,
      replyTo: null,
    });
  },

  addKeyword(kind, kw) {
    const s = CZ_STORE.get();
    const key = kind === 'hide' ? 'hideKeywords' : 'keywords';
    if (s[key].includes(kw)) return;
    CZ_STORE.set({ [key]: [...s[key], kw] });
  },
  removeKeyword(kind, kw) {
    const s = CZ_STORE.get();
    const key = kind === 'hide' ? 'hideKeywords' : 'keywords';
    CZ_STORE.set({ [key]: s[key].filter(k => k !== kw) });
  },

  // Simulate a Zalo message arriving. Picks a random sample message,
  // checks keywords, fires Notice if matched.
  simulateRandom() {
    const pool = window.SAMPLE_MESSAGES;
    const msg = pool[Math.floor(Math.random() * pool.length)];
    CZ.deliverMessage(msg);
  },
  deliverMessage(msg) {
    const s = CZ_STORE.get();
    const all = s.keywords.map(k => k.toLowerCase());
    const hide = s.hideKeywords.map(k => k.toLowerCase());
    const text = msg.text.toLowerCase();
    const isHidden = hide.some(k => k && text.includes(k));
    const matched = !isHidden && (all.length === 0 ? false : all.some(k => k && text.includes(k)));
    const entry = { ...msg, ts: Date.now(), matched };
    CZ_STORE.set(prev => ({
      ...prev,
      feedMessages: [entry, ...prev.feedMessages].slice(0, 50),
      readToday: prev.readToday + 1,
      ...(matched ? {
        matchedToday: prev.matchedToday + 1,
        matches: [entry, ...prev.matches].slice(0, 20),
        notice: entry,
      } : {})
    }));
    // If auto-accept is on, fire the template immediately and skip the notice
    if (matched && CZ_STORE.get().autoAccept) {
      setTimeout(() => CZ.acceptCuoc(entry), 600);
    }
  },
  dismissNotice() { CZ_STORE.set({ notice: null }); },
  openReply(msg) { CZ_STORE.set({ screen: 'reply', replyTo: msg, notice: null }); },
  sendReply(text) {
    // just close + acknowledge
    CZ_STORE.set({ screen: null, replyTo: null });
  },
  setListening(v) { CZ_STORE.set({ listening: v }); },
  setSpeed(v) { CZ_STORE.set({ speed: v }); },
  setVoiceOn(v) { CZ_STORE.set({ voiceOn: v }); },
  setAutoAccept(v) { CZ_STORE.set({ autoAccept: v }); },
  setAutoReplyTemplate(v) { CZ_STORE.set({ autoReplyTemplate: v }); },
  // Accept a cuốc: auto-send the configured template, show toast, dismiss notice.
  acceptCuoc(msg) {
    const s = CZ_STORE.get();
    const template = (s.autoReplyTemplate || '').trim() || 'Ok, em nhận';
    CZ_STORE.set({
      notice: null,
      toast: { text: template, sender: msg.sender, ts: Date.now() },
    });
    // auto-clear toast
    setTimeout(() => {
      const cur = CZ_STORE.get();
      if (cur.toast && cur.toast.ts === CZ_STORE.get().toast?.ts) {
        CZ_STORE.set({ toast: null });
      }
    }, 2400);
  },
  clearToast() { CZ_STORE.set({ toast: null }); },
  // Seed rich demo data so the showcase section has content to display.
  // Idempotent — only seeds messages/matches if currently empty.
  seedDemo() {
    const s = CZ_STORE.get();
    if (s.matches.length > 0) return;
    const samples = window.SAMPLE_MESSAGES;
    const now = Date.now();
    const matched = samples.slice(0, 5).map((m, i) => ({ ...m, ts: now - i * 8 * 60000, matched: true }));
    const feed = samples.map((m, i) => ({ ...m, ts: now - i * 5 * 60000, matched: i < 4 }));
    CZ_STORE.set({
      keywords: s.keywords.length ? s.keywords : ['Hà Nội', 'Hải Phòng', 'Nội Bài'],
      matches: matched,
      feedMessages: feed,
      matchedToday: 5,
      readToday: 12,
    });
  },
  setNoticeDuration(v) { CZ_STORE.set({ noticeDuration: v }); },
  setFontSize(v) { CZ_STORE.set({ fontSize: v }); },
  setMsgTab(v) { CZ_STORE.set({ msgTab: v }); },
};

Object.assign(window, { CZ_STORE, useStore, CZ });
