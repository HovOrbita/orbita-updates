'use strict';
// «Мостик» для мобильного приложения (App Store / Google Play): программа работает сама, без компьютера.
// Цены и графики — прямо с бирж (через нативный HTTP приложения, без ограничений браузера),
// рисунки, списки и настройки — в памяти телефона. Позиции с бирж и синхронизация с компьютером
// появятся через наш сервер (ключи бирж на телефон не кладём).
(function () {
  window.ORBITA_REMOTE = true;
  window.ORBITA_PHONE = true;
  window.ORBITA_APP = true; // признак «мобильное приложение»
  if (!/[?&]w=phone\b/.test(location.search)) { try { history.replaceState(null, '', location.pathname + '?w=phone' + location.hash); } catch { /* */ } }

  const ALLOWED = new Set(['api.binance.com', 'data-api.binance.vision', 'fapi.binance.com', 'api.bybit.com', 'www.okx.com', 'api.gateio.ws', 'fx-api.gateio.ws', 'api.mexc.com',
    't.me', 'translate.googleapis.com', 'api.mymemory.translated.net', 'api.gdeltproject.org']);
  const KEY = 'orbitaAppState';
  const nativeHttp = () => { const C = window.Capacitor; return C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.CapacitorHttp; };

  async function get(url, ms) {
    const H = nativeHttp();
    if (H) {
      const r = await Promise.race([H.get({ url, headers: { Accept: 'application/json' }, responseType: 'text', connectTimeout: ms, readTimeout: ms }),
        new Promise((_, bad) => setTimeout(() => bad(new Error('timeout')), ms + 1000))]);
      const text = typeof r.data === 'string' ? r.data : JSON.stringify(r.data);
      return { status: r.status, ok: r.status >= 200 && r.status < 300, text };
    }
    const r = await fetch(url, { signal: AbortSignal.timeout(ms) });
    return { status: r.status, ok: r.ok, text: await r.text() };
  }
  async function fetchJSON(url) {
    let u; try { u = new URL(url); } catch { return { ok: false, status: 0, text: 'bad url' }; }
    if (u.protocol !== 'https:' || !ALLOWED.has(u.hostname)) return { ok: false, status: 0, text: 'host not allowed' };
    const tries = [url];
    if (u.hostname === 'api.gateio.ws' && u.pathname.startsWith('/api/v4/futures/')) tries.push(url.replace('://api.gateio.ws', '://fx-api.gateio.ws'));
    let last = null;
    for (const href of tries) {
      try { const r = await get(href, 12000); let data = null; try { data = JSON.parse(r.text); } catch { /* */ } return { ok: r.ok, status: r.status, data, text: data ? undefined : r.text.slice(0, 300) }; }
      catch (e) { last = e; }
    }
    return { ok: false, status: 0, text: String(last && last.message || last) };
  }
  async function fetchText(url) {
    let u; try { u = new URL(url); } catch { return { ok: false, status: 0, text: '' }; }
    if (u.protocol !== 'https:' || !ALLOWED.has(u.hostname)) return { ok: false, status: 0, text: '' };
    try { const r = await get(url, 15000); return { ok: r.ok, status: r.status, text: r.text.slice(0, 3e6) }; } catch (e) { return { ok: false, status: 0, text: String(e && e.message || e) }; }
  }
  const soon = msg => () => Promise.resolve({ ok: false, error: msg });
  const LATER = 'Появится после запуска: позиции с бирж на телефоне — через ваш аккаунт Orbita';

  window.orbita = {
    phone: true, app: true,
    fetchJSON, fetchText,
    loadState: () => { try { return localStorage.getItem(KEY); } catch { return null; } },
    saveState: json => { try { localStorage.setItem(KEY, json); return true; } catch { return false; } },
    licStatus: async () => ({ need: false, ok: true, machine: 'app' }),
    licActivate: soon('—'),
    newWindow: soon('На телефоне — одно окно'),
    acctList: async () => [],
    acctSave: soon(LATER), acctDel: soon(LATER), acctFetch: soon(LATER), acctOpenTime: soon(LATER),
    updCheck: async () => ({ ok: true, latest: true }),
    updInstall: soon('Приложение обновляется через App Store / Google Play'),
    onUpdProgress: () => {},
    onStateChanged: () => {},
  };
  document.documentElement.classList.add('phone', 'app');
})();

// выбрали монету в списке — закрываем список, чтобы был виден график
document.addEventListener('click', e => {
  if (!e.target.closest || !e.target.closest('.wl-row, .ac-row')) return;
  setTimeout(() => { try { if (App.isPhone && App.state.settings.sideOpen) { App.state.settings.sideOpen = false; Panels.render(); } } catch { /* */ } }, 60);
}, true);
['gesturestart', 'gesturechange'].forEach(t => document.addEventListener(t, e => e.preventDefault(), { passive: false }));
let lastEnd = 0;
document.addEventListener('touchend', e => { const n = Date.now(); if (n - lastEnd < 300 && e.target.closest && e.target.closest('.cell')) e.preventDefault(); lastEnd = n; }, { passive: false });
