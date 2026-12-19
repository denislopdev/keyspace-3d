(() => {
  'use strict';

  const NS = 'denislopdev-keyspace-3d';
  const API = 'https://abacus.jasoncameron.dev';
  const THEME_KEY = 'keyspace.theme';
  const LOCAL_KEY = 'keyspace.stats.v1';
  const THEMES = ['cyan', 'amber', 'violet', 'emerald', 'light'];
  const LANGS = [
    ['en', 'English'],
    ['ru', 'Русский'],
    ['he', 'עברית'],
    ['uk', 'Українська'],
    ['es', 'Español']
  ];
  const STAYS = [
    ['stay-under1', 'Under 1 minute'],
    ['stay-1to5', '1–5 minutes'],
    ['stay-5to15', '5–15 minutes'],
    ['stay-15plus', '15+ minutes']
  ];
  const REFS = [
    ['ref-direct', 'Direct / bookmark'],
    ['ref-google', 'Google'],
    ['ref-github', 'GitHub'],
    ['ref-bing', 'Bing'],
    ['ref-duckduckgo', 'DuckDuckGo'],
    ['ref-yandex', 'Yandex'],
    ['ref-facebook', 'Facebook'],
    ['ref-twitter', 'X / Twitter'],
    ['ref-reddit', 'Reddit'],
    ['ref-youtube', 'YouTube'],
    ['ref-linkedin', 'LinkedIn'],
    ['ref-instagram', 'Instagram'],
    ['ref-other', 'Other sites']
  ];

  const localHost = /^(localhost|127\.0\.0\.1)$/i.test(location.hostname);

  function $(id) { return document.getElementById(id); }

  function currentTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    return THEMES.includes(saved) ? saved : 'cyan';
  }

  function applyTheme(name) {
    const theme = THEMES.includes(name) ? name : 'cyan';
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    const colors = { cyan: '#0a101a', amber: '#1a1208', violet: '#120816', emerald: '#07140f', light: '#eef4f8' };
    if (meta) meta.setAttribute('content', colors[theme] || colors.cyan);
    const btn = $('theme');
    if (btn) btn.textContent = 'Theme: ' + theme;
    return theme;
  }

  function cycleTheme() {
    const next = THEMES[(THEMES.indexOf(currentTheme()) + 1) % THEMES.length];
    return applyTheme(next);
  }

  function blankLocal() {
    return { visits: 0, languages: {}, referrers: {}, stays: {}, totalMs: 0, sessions: 0 };
  }

  function loadLocal() {
    try { return { ...blankLocal(), ...JSON.parse(localStorage.getItem(LOCAL_KEY) || '{}') }; }
    catch { return blankLocal(); }
  }

  function saveLocal(data) {
    try { localStorage.setItem(LOCAL_KEY, JSON.stringify(data)); } catch { /* ignore */ }
  }

  function bump(map, key) { map[key] = (map[key] || 0) + 1; }

  function referrerInfo() {
    const raw = document.referrer || '';
    if (!raw) return { key: 'ref-direct', label: 'Direct / bookmark' };
    let host = '';
    try { host = new URL(raw).hostname.replace(/^www\./, '').toLowerCase(); }
    catch { return { key: 'ref-other', label: 'Other sites' }; }
    if (!host || host === location.hostname) return { key: 'ref-direct', label: 'Direct / bookmark' };
    const rules = [
      ['google.', 'ref-google', 'Google'],
      ['github.', 'ref-github', 'GitHub'],
      ['bing.', 'ref-bing', 'Bing'],
      ['duckduckgo.', 'ref-duckduckgo', 'DuckDuckGo'],
      ['yandex.', 'ref-yandex', 'Yandex'],
      ['facebook.', 'ref-facebook', 'Facebook'],
      ['twitter.', 'ref-twitter', 'X / Twitter'],
      ['x.com', 'ref-twitter', 'X / Twitter'],
      ['t.co', 'ref-twitter', 'X / Twitter'],
      ['reddit.', 'ref-reddit', 'Reddit'],
      ['youtube.', 'ref-youtube', 'YouTube'],
      ['linkedin.', 'ref-linkedin', 'LinkedIn'],
      ['instagram.', 'ref-instagram', 'Instagram']
    ];
    for (const [needle, key, label] of rules) {
      if (host === needle.replace(/\.$/, '') || host.includes(needle) || host.endsWith(needle.replace(/\.$/, ''))) {
        return { key, label, host };
      }
    }
    return { key: 'ref-other', label: host, host };
  }

  function stayKey(ms) {
    const min = ms / 60000;
    if (min < 1) return 'stay-under1';
    if (min < 5) return 'stay-1to5';
    if (min < 15) return 'stay-5to15';
    return 'stay-15plus';
  }

  async function counter(path, tries) {
    const left = tries == null ? 2 : tries;
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 5000);
    try {
      const res = await fetch(API + path, { signal: ctl.signal, cache: 'no-store' });
      if (res.status === 404) return 0;
      if (res.status === 429 && left > 0) {
        clearTimeout(t);
        await new Promise((resolve) => setTimeout(resolve, 1200));
        return counter(path, left - 1);
      }
      if (!res.ok) return null;
      const data = await res.json();
      return typeof data.value === 'number' ? data.value : 0;
    } catch {
      return null;
    } finally {
      clearTimeout(t);
    }
  }

  function hit(key) {
    if (localHost) return counter('/get/' + NS + '/' + key);
    return counter('/hit/' + NS + '/' + key);
  }

  function hitOnLeave(key) {
    if (localHost) return;
    try {
      const beacon = new Image();
      beacon.referrerPolicy = 'no-referrer';
      beacon.src = API + '/hit/' + NS + '/' + key + '/shield?t=' + Date.now();
    } catch { /* ignore */ }
  }

  function get(key) { return counter('/get/' + NS + '/' + key); }

  function startTracking() {
    applyTheme(currentTheme());
    const local = loadLocal();
    const sessionFlag = 'keyspace.session';
    const started = Date.now();
    let staySent = false;

    if (!sessionStorage.getItem(sessionFlag)) {
      sessionStorage.setItem(sessionFlag, '1');
      local.visits += 1;
      const lang = (document.getElementById('language') || {}).value || 'en';
      bump(local.languages, lang);
      const ref = referrerInfo();
      bump(local.referrers, ref.label);
      saveLocal(local);
      hit('visits');
      hit('lang-' + lang);
      hit(ref.key);
    }

    const langSelect = document.getElementById('language');
    if (langSelect) {
      langSelect.addEventListener('change', () => {
        const lang = langSelect.value || 'en';
        const mark = 'keyspace.lang.' + lang;
        if (sessionStorage.getItem(mark)) return;
        sessionStorage.setItem(mark, '1');
        const next = loadLocal();
        bump(next.languages, lang);
        saveLocal(next);
        hit('lang-' + lang);
      });
    }

    const finish = () => {
      if (staySent) return;
      staySent = true;
      const ms = Date.now() - started;
      const next = loadLocal();
      next.totalMs += ms;
      next.sessions += 1;
      bump(next.stays, stayKey(ms));
      saveLocal(next);
      hitOnLeave(stayKey(ms));
    };
    window.addEventListener('pagehide', finish);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') finish();
    });
    document.addEventListener('click', (event) => {
      const link = event.target && event.target.closest ? event.target.closest('a[href]') : null;
      if (link) finish();
    }, true);
  }

  function fmt(n) {
    return n === null || n === undefined ? '—' : Number(n).toLocaleString('en-CA');
  }

  function fmtDur(ms) {
    const s = Math.max(0, Math.round(ms / 1000));
    const m = Math.floor(s / 60);
    return m ? m + 'm ' + String(s % 60).padStart(2, '0') + 's' : s + 's';
  }

  function rowsHtml(pairs) {
    return pairs.map(([label, value]) => '<tr><td>' + label + '</td><td>' + value + '</td></tr>').join('');
  }

  async function renderStatsPage() {
    applyTheme(currentTheme());
    const status = $('stats-status');
    const local = loadLocal();
    $('local-visits').textContent = fmt(local.visits);
    $('local-avg').textContent = local.sessions ? fmtDur(local.totalMs / local.sessions) : '—';
    $('local-ref').textContent = document.referrer ? referrerInfo().label : 'Direct / bookmark';

    const localLangRows = LANGS.map(([code, label]) => [label, fmt(local.languages[code] || 0)]);
    $('local-langs').innerHTML = rowsHtml(localLangRows);
    const localRefRows = Object.entries(local.referrers).sort((a, b) => b[1] - a[1]);
    $('local-refs').innerHTML = localRefRows.length ? rowsHtml(localRefRows.map(([k, v]) => [k, fmt(v)])) : rowsHtml([['No visits recorded yet', '0']]);
    $('local-stays').innerHTML = rowsHtml(STAYS.map(([key, label]) => [label, fmt(local.stays[key] || 0)]));

    if (status) status.textContent = 'Loading global counters…';
    const visits = await get('visits');
    $('global-visits').textContent = fmt(visits);

    const langCounts = [];
    for (const [code, label] of LANGS) langCounts.push([label, fmt(await get('lang-' + code))]);
    $('global-langs').innerHTML = rowsHtml(langCounts);

    const refCounts = [];
    for (const [key, label] of REFS) refCounts.push([label, fmt(await get(key))]);
    $('global-refs').innerHTML = rowsHtml(refCounts);

    const stayCounts = [];
    let weighted = 0, totalStay = 0;
    const mids = { 'stay-under1': 30000, 'stay-1to5': 180000, 'stay-5to15': 600000, 'stay-15plus': 1200000 };
    for (const [key, label] of STAYS) {
      const value = await get(key);
      stayCounts.push([label, fmt(value)]);
      if (typeof value === 'number') {
        weighted += value * mids[key];
        totalStay += value;
      }
    }
    $('global-stays').innerHTML = rowsHtml(stayCounts);
    $('global-avg').textContent = totalStay ? fmtDur(weighted / totalStay) : '—';
    if (status) status.textContent = visits === null ? 'Global counters are temporarily unavailable. Local numbers are still shown.' : 'Global numbers come from the free Abacus counter. Local numbers stay in this browser.';
  }

  window.KeySpaceStats = { applyTheme, cycleTheme, currentTheme, startTracking, renderStatsPage, THEMES };
  applyTheme(currentTheme());
})();
