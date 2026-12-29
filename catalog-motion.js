'use strict';
(()=>{const panel=document.getElementById('burym-family'),note=panel?.querySelector('.family-note');if(!note)return;
const root=document.documentElement,media=matchMedia('(prefers-reduced-motion: reduce)'),key='lesnik.catalog.motion.v1';
const translations={uk:['Анімація','увімкнена','вимкнена'],en:['Animation','on','off'],pl:['Animacja','włączona','wyłączona'],ru:['Анимация','включена','выключена'],be:['Анімацыя','уключана','выключана']};const words=translations[root.lang]??translations.uk;
let override=null;try{const saved=localStorage.getItem(key);if(saved==='on'||saved==='off')override=saved}catch{}
const b=document.createElement('button');b.type='button';b.className='catalog-motion-toggle';b.setAttribute('aria-label',words[0]);note.after(b);
function apply(){const on=override?override==='on':!media.matches;root.dataset.catalogMotion=on?'on':'off';b.setAttribute('aria-pressed',String(on));b.textContent=words[0]+': '+words[on?1:2];for(const svg of panel.querySelectorAll('.org-wires svg'))try{if(on)svg.unpauseAnimations();else svg.pauseAnimations()}catch{}}
b.addEventListener('click',()=>{override=root.dataset.catalogMotion==='on'?'off':'on';try{localStorage.setItem(key,override)}catch{}apply()});if(media.addEventListener)media.addEventListener('change',apply);else media.addListener(apply);apply();
})();
