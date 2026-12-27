"use strict";
// Отдельное окно Orion: тема как в программе, подписи монет и переход к графику в главном окне
(() => {
  try {
    const st = window.orbita && window.orbita.loadState ? window.orbita.loadState() : null;
    const s = st && (st.settings || (st.state && st.state.settings));
    if (s && s.theme) document.documentElement.dataset.theme = s.theme;
  } catch {
  }
})();
window.Data = window.Data || { label: (s) => {
  const raw = String(s || "").split(":").pop().replace(/[-_]/g, ""), q = (/(USDT|USDC|USD|BTC)$/.exec(raw) || [""])[0], base = q ? raw.slice(0, -q.length) : raw;
  return { base, quote: q, short: base };
} };
window.App = window.App || { isMain: false, active: () => null, setInterval: () => {}, screenshot: async () => null,
  setSymbol: (sym) => window.orbita && window.orbita.orionChart && window.orbita.orionChart(sym, "") };
