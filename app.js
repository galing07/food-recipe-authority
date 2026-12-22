const q=document.querySelector('#search'),f=document.querySelector('#filter');function run(){const s=(q?.value||'').toLowerCase(),c=f?.value||'';document.querySelectorAll('[data-title]').forEach(el=>{el.style.display=(!s||el.dataset.title.includes(s))&&(!c||el.dataset.cat===c)?'':'none'})}q?.addEventListener('input',run);f?.addEventListener('change',run);

// Language selector on every page: load i18n.js once if the page
// doesn't already include it (home loads it directly).
if(!window.__ssI18nLoading&&!document.querySelector('script[src*="i18n.js"]')){
  window.__ssI18nLoading=1;
  const _s=document.createElement('script');
  _s.src='/i18n.js?v=3';_s.defer=true;
  document.head.appendChild(_s);
}
