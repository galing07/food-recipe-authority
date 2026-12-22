const q=document.querySelector('#search'),f=document.querySelector('#filter');function run(){const s=(q?.value||'').toLowerCase(),c=f?.value||'';document.querySelectorAll('[data-title]').forEach(el=>{el.style.display=(!s||el.dataset.title.includes(s))&&(!c||el.dataset.cat===c)?'':'none'})}q?.addEventListener('input',run);f?.addEventListener('change',run);

const _s=document.createElement('script');_s.src='/i18n.js';_s.defer=true;document.head.appendChild(_s);
