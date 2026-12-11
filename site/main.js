// Language: each one has its own page (en at the root, the others in <code>/, made by tools/site_pages.py).
// The root sends a visitor on to ?lang=xx, else the one picked before, else the browser's if the game has it.
(() => {
  const LANGS = ['en', 'es', 'pt', 'fr', 'de', 'ru', 'ja', 'ko', 'th', 'zh', 'tr'];
  const sel = document.getElementById('lang');
  const root = new URL('.', document.currentScript.src);
  const go = (lang, how) => location[how](new URL(lang === 'en' ? './' : `${lang}/`, root).href + location.hash);
  if (sel.value === 'en') {
    const q = new URLSearchParams(location.search).get('lang');
    let saved = null; try { saved = localStorage.getItem('lang'); } catch {}
    const nav = (navigator.languages || [navigator.language]).map(l => (l || '').slice(0, 2).toLowerCase());
    const want = [q, saved, ...nav].find(l => LANGS.includes(l)) || 'en';
    if (want !== 'en') return go(want, 'replace');
  }
  sel.onchange = () => { try { localStorage.setItem('lang', sel.value); } catch {} go(sel.value, 'assign'); };

  // the visitor's system first
  const plat = (navigator.userAgentData?.platform || navigator.platform || navigator.userAgent || '').toLowerCase();
  const os = /mac|iphone|ipad/.test(plat) ? 'mac' : /win/.test(plat) ? 'win' : '';
  if (os === 'mac') {
    const win = document.querySelector('.cta [data-os="win"]'), mac = document.querySelector('.cta [data-os="mac"]');
    win.classList.remove('primary'); mac.classList.add('primary'); mac.after(win);
  }
  if (os) document.querySelector(`.dl-card[data-os="${os}"]`)?.classList.add('mine');

  // a clip opens big on a click (or Enter), and a click or Esc closes it
  const zoom = document.body.appendChild(document.createElement('dialog')), big = zoom.appendChild(document.createElement('img'));
  zoom.className = 'zoom';
  zoom.onclick = () => zoom.close();
  document.querySelectorAll('.shot:not(.win) img').forEach(i => {
    const open = () => { big.src = i.src; big.alt = i.alt; zoom.showModal(); };
    i.tabIndex = 0; i.setAttribute('role', 'button'); i.setAttribute('aria-label', i.alt);
    i.onclick = open;
    i.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } };
  });
})();
