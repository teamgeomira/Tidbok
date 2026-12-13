/*!
 * TimeBook TG · js/ui.js
 * Små förbättringar av gränssnittet. Skriver aldrig till databasen.
 */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const t = (key, fallback) => {
    try { return (translations[state.currentLanguage] || {})[key] || fallback || key; } catch (e) { return fallback || key; }
  };

  // ---- Datum och hälsning i sidhuvudet ----
  function renderPageHead() {
    const d = $('page-date');
    if (d) {
      let lang = 'sv';
      try { lang = state.currentLanguage || 'sv'; } catch (e) {}
      d.textContent = new Date().toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    }
    const g = $('page-greeting');
    const n = $('user-name');
    if (g && n) {
      const first = (n.textContent || '').trim().split(' ')[0];
      g.textContent = first ? `${t('ui_hello', 'Hej')}, ${first}` : t('ui_welcome', 'Välkommen tillbaka');
    }
    document.documentElement.lang = (typeof state !== 'undefined' && state.currentLanguage) || 'sv';
  }

  // ---- Profilavatar speglar initialerna i toppmenyn ----
  function mirrorAvatar() {
    const src = $('user-avatar'), dst = $('profile-avatar');
    if (src && dst) dst.textContent = (src.textContent || '').trim() || 'U';
    renderPageHead();
  }

  // ---- Live-beräkning av arbetstid i formulären ----
  function minutes(v) {
    if (!v || v.indexOf(':') < 0) return null;
    const [h, m] = v.split(':').map(Number);
    return h * 60 + m;
  }
  function bindDuration(startId, endId, breakId, outId) {
    const s = $(startId), e = $(endId), b = $(breakId), out = $(outId);
    if (!s || !e || !b || !out) return;
    const update = () => {
      const a = minutes(s.value), z = minutes(e.value);
      const br = parseInt(b.value || '0', 10) || 0;
      const label = out.querySelector('.val');
      if (a === null || z === null) { label.textContent = '–'; out.classList.remove('warn'); return; }
      const worked = z - a - br;
      label.textContent = `${(worked / 60).toFixed(2)} ${t('ui_hours_short', 'h')}`;
      out.classList.toggle('warn', worked <= 0);
    };
    ['input', 'change'].forEach(ev => [s, e, b].forEach(el => el.addEventListener(ev, update)));
    // app.js sätter värden programmatiskt (suggestTimesByDay / reset) – fånga det också
    const date = $(startId === 'start-time' ? 'entry-date' : 'edit-entry-date');
    if (date) date.addEventListener('change', () => setTimeout(update, 0));
    const reset = $('reset-form');
    if (reset && startId === 'start-time') reset.addEventListener('click', () => setTimeout(update, 0));
    const form = $(startId === 'start-time' ? 'time-entry-form' : 'edit-record-form');
    if (form) form.addEventListener('submit', () => setTimeout(update, 50));
    const modal = $('edit-record-modal');
    if (modal && startId !== 'start-time') new MutationObserver(() => setTimeout(update, 30)).observe(modal, { attributes: true, attributeFilter: ['class'] });
    setInterval(update, 1000); // säkerhetsnät för programmatiska ändringar
    update();
  }

  // ---- Visa/dölj lösenord ----
  function bindPasswordToggles() {
    document.querySelectorAll('.pw-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const input = $(btn.dataset.target);
        if (!input) return;
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        btn.innerHTML = show ? '<i class="fas fa-eye-slash"></i>' : '<i class="fas fa-eye"></i>';
        btn.setAttribute('aria-pressed', String(show));
      });
    });
  }

  // ---- Mobilmeny för Geomira-appar ----
  function bindAppsMenu() {
    const btn = $('apps-menu-btn'), nav = $('apps-nav');
    if (!btn || !nav) return;
    btn.addEventListener('click', (e) => { e.stopPropagation(); nav.classList.toggle('open'); btn.setAttribute('aria-expanded', nav.classList.contains('open')); });
    document.addEventListener('click', (e) => { if (!nav.contains(e.target) && e.target !== btn) nav.classList.remove('open'); });
  }

  // ---- Stäng användarmenyn vid klick utanför ----
  function bindUserMenuOutside() {
    const menu = $('user-dropdown'), btn = $('user-menu-btn');
    if (!menu || !btn) return;
    document.addEventListener('click', (e) => {
      if (!menu.classList.contains('hidden') && !menu.contains(e.target) && !btn.contains(e.target)) menu.classList.add('hidden');
    });
  }

  // ---- Språkbyte: uppdatera även nya element ----
  function bindLanguageRefresh() {
    document.querySelectorAll('[data-lang]').forEach(a => a.addEventListener('click', () => setTimeout(renderPageHead, 0)));
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindDuration('start-time', 'end-time', 'break-time', 'duration-pill');
    bindDuration('edit-start-time', 'edit-end-time', 'edit-break-time', 'edit-duration-pill');
    bindPasswordToggles();
    bindAppsMenu();
    bindUserMenuOutside();
    bindLanguageRefresh();
    const av = $('user-avatar');
    if (av) new MutationObserver(mirrorAvatar).observe(av, { childList: true, characterData: true, subtree: true });
    const un = $('user-name');
    if (un) new MutationObserver(renderPageHead).observe(un, { childList: true, characterData: true, subtree: true });
    setTimeout(renderPageHead, 0);
  });
})();
