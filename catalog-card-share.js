(()=>{'use strict';
if(document.querySelector('.card-share-dialog'))return;
const dict={
 uk:{close:'Закрити',copy:'Копіювати адресу',copied:'Адресу скопійовано',share:'Поділитися',open:'Відкрити картку',label:'Посилання на застосунок'},
 pl:{close:'Zamknij',copy:'Kopiuj adres',copied:'Skopiowano adres',share:'Udostępnij',open:'Otwórz kartę',label:'Link do aplikacji'},
 en:{close:'Close',copy:'Copy address',copied:'Address copied',share:'Share',open:'Open card',label:'Application link'},
 ru:{close:'Закрыть',copy:'Копировать адрес',copied:'Адрес скопирован',share:'Поделиться',open:'Открыть карточку',label:'Ссылка на приложение'},
 be:{close:'Закрыць',copy:'Капіраваць адрас',copied:'Адрас скапіраваны',share:'Падзяліцца',open:'Адкрыць картку',label:'Спасылка на праграму'}
};
const t=dict[document.documentElement.lang]||dict.uk;
if(!('HTMLDialogElement' in window)||!HTMLDialogElement.prototype.showModal)return;
const d=document.createElement('dialog');d.className='card-share-dialog';d.setAttribute('aria-labelledby','card-share-title');document.body.append(d);
const st=document.createElement('style');st.textContent='.card-permalink{display:block;text-align:center;border:1px solid #528390;border-radius:9px;padding:8px;font-size:.83rem;font-weight:650;text-decoration:none;color:#97e5ee}.card-permalink:hover{background:#184659}.card-share-dialog{box-sizing:border-box;width:min(520px,calc(100% - 24px));max-height:90vh;overflow:auto;background:#123548;color:#edf8ff;border:1px solid #6bc5d3;border-radius:18px;padding:20px;box-shadow:0 18px 60px #0006}.card-share-dialog::backdrop{background:#04141dcc}.card-share-dialog h2{font-size:1.18rem;margin:0}.card-share-dialog header{display:flex;align-items:center;gap:12px;flex-wrap:nowrap}.card-share-dialog header img{width:66px;height:66px;object-fit:contain}.card-share-dialog .card-share-address{display:block;width:100%;box-sizing:border-box;border:1px solid #528390;border-radius:8px;padding:10px;margin:12px 0;color:#edf8ff;background:#091f2e;font:inherit;font-size:.85rem}.card-share-dialog .card-share-buttons{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.card-share-dialog button,.card-share-dialog .card-share-open{cursor:pointer;border:1px solid #528390;border-radius:9px;padding:9px 12px;font:inherit;font-size:.9rem;color:#97e5ee;background:#102f40;text-decoration:none}.card-share-dialog .card-share-close{margin-left:auto}.card-share-dialog .card-share-status{min-height:1.5em;font-size:.85rem;color:#bcebc8}.card-share-dialog .download{display:block;margin:8px 0;text-align:center}';document.head.append(st);const extra=document.createElement('style');extra.textContent='.card-modal-ready>section>.tile-more,.card-modal-ready>section>.guest-comments,.card-modal-ready>section>.sfera-comments{display:none!important}.card-share-dialog{width:min(760px,calc(100% - 24px))}.card-share-dialog .tile-more>summary,.card-share-dialog .guest-comments>summary,.card-share-dialog .sfera-comments>summary{display:none!important}.card-share-dialog .tile-more{margin-top:14px}.card-share-dialog .tile-more img{max-width:100%;height:auto}.card-share-dialog .tile-more .content-group{display:block}.card-share-dialog .guest-comments{margin-top:16px}.card-share-dialog .card-share-status{margin:3px 0}';document.head.append(extra);
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e}
const movable=[];

const fullCards=[];
const releaseFrames=[];
for(const card of document.querySelectorAll('article[data-card-id]')){
 const section=card.querySelector(':scope > section'),more=section?.querySelector(':scope > .tile-more');if(!more)continue;
 const briefs=[...section.querySelectorAll(':scope > .tile-brief')];briefs.slice(1).forEach(x=>x.classList.add('catalog-secondary-summary'));
 const status=section.querySelector(':scope > .tile-status');if(status&&briefs[0])briefs[0].before(status);
 let action=section.querySelector('.card-permalink');
 if(!action){action=el('button','card-permalink',t.open);action.type='button';action.setAttribute('data-preview-only','')}
 section.append(action);card.classList.add('card-modal-ready');fullCards.push(card);
 if(['burym','sfera','other'].includes(card.dataset.series)&&section.querySelector('.tile-actions .download[href]')){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.classList.add('release-frame');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');svg.setAttribute('preserveAspectRatio','none');
  for(const cls of ['release-frame-border','release-frame-sparks']){const rect=document.createElementNS(ns,'rect');rect.setAttribute('class',cls);rect.setAttribute('pathLength','100');svg.append(rect)}
  card.classList.add('release-frame-ready');card.append(svg);releaseFrames.push({card,svg});
 }
}
if(fullCards.length){
 document.body.classList.add('catalog-card-standard');
 const panels=[...document.querySelectorAll('.family-panel')].filter(p=>p.querySelector('article.card-modal-ready'));
 let pending=false;

 function layoutDetachedCable(){
  const panel=document.getElementById('sfera-family'),hub=document.getElementById('sfera-enterprise'),docs=document.getElementById('sfera-dokshablon');
  if(!panel||!hub||!docs)return;
  let cable=panel.querySelector(':scope>.sfera-detached-cable');
  const ns='http://www.w3.org/2000/svg';
  if(!cable){cable=document.createElementNS(ns,'svg');cable.classList.add('sfera-detached-cable');cable.setAttribute('aria-hidden','true');cable.append(document.createElementNS(ns,'path'));panel.append(cable)}
  const pr=panel.getBoundingClientRect(),hr=hub.getBoundingClientRect(),dr=docs.getBoundingClientRect(),top=hr.bottom+23,bottom=dr.top+1,height=Math.max(0,bottom-top);
  if(height<12){cable.style.display='none';return}
  const rail=Math.max(pr.left+5,Math.min(hr.left,dr.left)-10),left=rail-3,tip=hr.left+10-left,end=dr.left+35-left,width=Math.max(tip,end)+4;
  cable.style.display='block';cable.style.left=(left-pr.left-panel.clientLeft)+'px';cable.style.top=(top-pr.top-panel.clientTop)+'px';cable.style.width=width+'px';cable.style.height=height+'px';
  cable.setAttribute('viewBox','0 0 '+width+' '+height);cable.setAttribute('preserveAspectRatio','none');
  cable.firstElementChild.setAttribute('d','M'+tip+' 1 C'+tip+' 9 3 9 3 20 V'+(height-28)+' Q3 '+(height-11)+' '+end+' '+height);
 }

 function uniformFamilyCards(){
  pending=false;
  for(const p of panels){
   const cards=[...p.querySelectorAll('article[data-card-id].card-modal-ready:not(#organization):not(#sfera-enterprise):not(#hydrogeo)')];if(!cards.length)continue;
   for(const prop of ['--catalog-card-height','--catalog-header-height','--catalog-status-height','--catalog-hub-width'])p.style.removeProperty(prop);
   const maxSize=sel=>Math.ceil(Math.max(0,...cards.map(c=>c.querySelector(sel)?.getBoundingClientRect().height||0)));
   p.style.setProperty('--catalog-header-height',maxSize('.tile-header')+'px');
   p.style.setProperty('--catalog-status-height',maxSize('.tile-status')+'px');
   p.style.setProperty('--catalog-card-height',Math.ceil(Math.max(...cards.map(c=>c.getBoundingClientRect().height)))+'px');
  }
  layoutDetachedCable();
  for(const {card,svg} of releaseFrames){const w=card.clientWidth,h=card.clientHeight;if(w<10||h<10)continue;svg.setAttribute('viewBox','0 0 '+w+' '+h);for(const rect of svg.children){rect.setAttribute('x','2');rect.setAttribute('y','2');rect.setAttribute('width',w-4);rect.setAttribute('height',h-4);rect.setAttribute('rx','15');rect.setAttribute('ry','15')}}

 }
 function scheduleCardLayout(){if(!pending){pending=true;requestAnimationFrame(uniformFamilyCards)}}
 uniformFamilyCards();window.addEventListener('resize',scheduleCardLayout);document.fonts?.ready.then(scheduleCardLayout);
}

function restore(){for(const saved of movable.splice(0)){saved.node.open=saved.open;saved.parent.insertBefore(saved.node,saved.next&&saved.next.parentNode===saved.parent?saved.next:null)}d.removeAttribute('data-product')}
d.addEventListener('close',restore);
document.addEventListener('click',e=>{
 const a=e.target.closest('.card-permalink');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
 const card=a.closest('article');if(!card)return;const preview=a.hasAttribute('data-preview-only');const href=preview?null:new URL(a.href);if(href&&(href.origin!==location.origin||!href.pathname.startsWith('/download/')))return;
 e.preventDefault();if(d.open)d.close();restore();d.replaceChildren();d.dataset.product=card.id;const head=el('header');const img=card.querySelector('.tile-header .tile-icon,.tile-header .sfera-planned-icon')?.cloneNode(true);if(img){img.removeAttribute('width');img.removeAttribute('height');head.append(img)}const h=el('h2','',card.querySelector('h2')?.textContent||'LesNIK');h.id='card-share-title';const close=el('button','card-share-close',t.close);close.type='button';close.onclick=()=>d.close();head.append(h,close);d.append(head);
 const sourceStatus=card.querySelector(':scope > section > .tile-status');if(sourceStatus){const info=el('span','modal-card-status'+(card.matches('.sfera-planned,#hydrogeo')?' planned':''),sourceStatus.textContent);d.append(info)}for(const brief of card.querySelectorAll(':scope > section > .tile-brief')){const copy=brief.cloneNode(true);copy.classList.remove('catalog-secondary-summary');d.append(copy)}if(href){const field=el('input','card-share-address');field.value=href.href;field.readOnly=true;field.setAttribute('aria-label',t.label);d.append(field);
 const row=el('div','card-share-buttons');const copy=el('button','',t.copy);copy.type='button';const status=el('p','card-share-status');status.setAttribute('role','status');copy.onclick=async()=>{field.focus();field.select();try{await navigator.clipboard.writeText(href.href);status.textContent=t.copied}catch{status.textContent='Ctrl+C'}};row.append(copy);
 if(navigator.share){const b=el('button','',t.share);b.type='button';b.onclick=async()=>{try{await navigator.share({title:h.textContent,url:href.href})}catch{}};row.append(b)}
 const open=el('a','card-share-open',t.open);open.href=href.href;row.append(open);d.append(row,status);}
 for(const l of card.querySelectorAll('.tile-actions .download'))d.append(l.cloneNode(true));const extras=el('div','modal-card-extras');for(const item of card.querySelectorAll(':scope > section > .install-confirm,:scope > section > .downloads,:scope > section > .tv-module,:scope > section > .sfera-unavailable'))extras.append(item.cloneNode(true));if(extras.childElementCount)d.append(extras);for(const node of card.querySelectorAll(':scope > section > .tile-more,:scope > section > .guest-comments,:scope > section > .sfera-comments')){movable.push({node,parent:node.parentNode,next:node.nextSibling,open:node.open});d.append(node);node.open=true;for(const p of node.querySelectorAll('.guest-comments,.sfera-comments'))p.open=true}d.showModal();close.focus();
});
})();