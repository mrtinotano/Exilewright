// Language: ?lang=xx, else the one picked before, else the browser's if the game has it, else English.
// The English text is the page's own; i18n/<code>.json has the other nine, keyed by data-i.
(() => {
  const LANGS = ['en', 'es', 'pt', 'fr', 'de', 'ru', 'ja', 'ko', 'th', 'zh'];
  const sel = document.getElementById('lang');
  const nodes = [...document.querySelectorAll('[data-i]')];
  const en = new Map(nodes.map(e => [e, e.innerHTML]));
  const pick = () => {
    const q = new URLSearchParams(location.search).get('lang');
    let saved = null; try { saved = localStorage.getItem('lang'); } catch {}
    const nav = (navigator.languages || [navigator.language]).map(l => (l || '').slice(0, 2).toLowerCase());
    return [q, saved, ...nav].find(l => LANGS.includes(l)) || 'en';
  };
  // the translations are this site's own files; only <b>, <a href> and line text are expected in them
  const safe = html => {
    const t = document.createElement('template'); t.innerHTML = html;
    t.content.querySelectorAll('*').forEach(e => {
      if (!['B', 'A', 'BR'].includes(e.tagName)) e.replaceWith(e.textContent);
      else [...e.attributes].forEach(a => { if (!(e.tagName === 'A' && a.name === 'href' && /^https:\/\//.test(a.value))) e.removeAttribute(a.name); });
    });
    return t.innerHTML;
  };
  const apply = async lang => {
    let dict = {};
    if (lang !== 'en') try { dict = await (await fetch(`i18n/${lang}.json`)).json(); } catch {}
    nodes.forEach(e => { const v = dict[e.dataset.i]; e.innerHTML = v ? safe(v) : en.get(e); });
    document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : lang;
    if (dict['meta.title']) document.title = dict['meta.title'];
    sel.value = lang;
  };
  sel.onchange = () => { try { localStorage.setItem('lang', sel.value); } catch {} apply(sel.value); };
  apply(pick());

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
