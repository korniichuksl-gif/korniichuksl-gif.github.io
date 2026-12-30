import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const base='https://korniichuksl-gif.github.io';
const langs={
 uk:['index.html','index.html','Усі застосунки','Завантаження','Поділитися посиланням','Зауваження: відкрийте APK/ZIP після завантаження.'],
 pl:['apps-pl.html','pl.html','Wszystkie aplikacje','Pobieranie','Udostępnij link','Otwórz pobrany plik po pobraniu.'],
 en:['apps-en.html','en.html','All apps','Download','Share link','Open the downloaded file after downloading.'],
 ru:['apps-ru.html','ru.html','Все приложения','Загрузка','Поделиться ссылкой','Откройте загруженный файл после скачивания.'],
 be:['apps-be.html','be.html','Усе праграмы','Спампоўванне','Падзяліцца спасылкай','Адкрыйце спампаваны файл пасля загрузкі.']
};
const openText={uk:'Відкрити картку',pl:'Otwórz kartę',en:'Open card',ru:'Открыть карточку',be:'Адкрыць картку'};
const keys=['organization','abyssinka','typova','well','bore','sfera-enterprise','sfera-dokshablon','useranenji'];
const escape=x=>x.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const plain=x=>x.replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
const style='*{box-sizing:border-box}body{margin:0;background:#091f2e;color:#eaf8ff;font:17px/1.55 system-ui,sans-serif}main{max-width:680px;padding:28px 20px;margin:auto}article{border:1px solid #4c7889;background:#123548;border-radius:20px;padding:clamp(18px,4vw,32px)}header{display:flex;align-items:center;gap:18px}img{width:92px;height:92px;object-fit:contain;flex:none;border-radius:12px}h1{font-size:clamp(24px,4vw,34px);line-height:1.2;margin:0}p{color:#c6deea}a{color:#97e5ee;word-break:break-word}nav{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}nav a{border:1px solid #4c7889;padding:7px 12px;border-radius:8px;text-decoration:none}nav a[aria-current]{background:#97e5ee;color:#091f2e;font-weight:bold}.download{display:block;margin:12px 0;padding:14px;background:#ffae50;color:#091f2e;text-align:center;text-decoration:none;border-radius:10px;font-weight:700}footer{margin-top:25px;font-size:.85em}';
function urlFor(id,lang){return base+'/download/'+id+'/'+(lang==='uk'?'':langs[lang][1])}
function readCard(html,id){
 const m=html.match(new RegExp('<article id="'+id+'"[^>]*>([\\s\\S]*?)</article>'));
 if(!m)throw Error('Missing card '+id);const card=m[1];const title=plain(card.match(/<h2[^>]*>([\s\S]*?)<\/h2>/)?.[1]??'');
 const summary=plain(card.match(/<div class="tile-brief[^"]*"[^>]*>([\s\S]*?)<\/div>/)?.[1]??card.match(/<p class="tile-brief[^"]*"[^>]*>([\s\S]*?)<\/p>/)?.[1]??'');
 const actions=card.match(/<div class="tile-actions"[^>]*>([\s\S]*?)<\/div>/)?.[1]??'';
 const links=[...actions.matchAll(/<a class="download" href="([^"]+)">([\s\S]*?)<\/a>/g)].map(m=>({url:m[1],label:plain(m[2])}));
 if(!title||!summary||!links.length||links.some(x=>!/^https:\/\/github\.com\/korniichuksl-gif\/(?:korniichuksl-gif\.github\.io|useranenji-solar-monitor)\/releases\/download\//.test(x.url)))throw Error('Invalid card '+id);
 const body=card.match(/<details class="tile-more"[^>]*>([\s\S]*?)<\/details>\s*(?:<details class="sfera-comments"[\s\S]*?<\/details>)?\s*<\/section>/)?.[1]??'';
const details=body.replace(/^\s*<summary[^>]*>[\s\S]*?<\/summary>/,'').replace(/\b(src|href)="(?!https?:|#|mailto:|tel:|data:|\/)([^"]+)"/g,(_,key,rel)=>key+'="/'+rel+'"');
const brief=card.match(/<div class="tile-brief[^"]*"[^>]*>([\s\S]*?)<\/div>/)?.[1]??'<p>'+escape(summary)+'</p>';
return {title,summary,links,details,brief};
}
function meta(name,content,attr='property'){return '<meta '+attr+'="'+name+'" content="'+escape(content)+'">'}
for(const [lang,[catalog,file,all,download,share,note]] of Object.entries(langs)){
 const html=fs.readFileSync(path.join(root,catalog),'utf8');
 for(const id of keys){
  const {title,summary,links,details,brief}=readCard(html,id);const url=urlFor(id,lang);const icon=base+'/product-icons/share/'+id+'.png';
  const nav=Object.keys(langs).map(k=>'<a href="'+urlFor(id,k)+'"'+(k===lang?' aria-current="page"':'')+'>'+({uk:'UA',pl:'PL',en:'EN',ru:'RU',be:'BY'}[k])+'</a>').join('');
  const alternate=Object.keys(langs).map(k=>'<link rel="alternate" hreflang="'+k+'" href="'+urlFor(id,k)+'">').join('');
  const metaTags=[meta('og:type','website'),meta('og:title',title+' | LesNIK'),meta('og:description',summary),meta('og:url',url),meta('og:image',icon),meta('og:image:width','512'),meta('og:image:height','512'),meta('og:image:alt',title),meta('twitter:card','summary','name'),meta('twitter:title',title+' | LesNIK','name'),meta('twitter:description',summary,'name'),meta('twitter:image',icon,'name')].join('\n');
  const out='<!doctype html><html lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="'+escape(summary)+'"><title>'+escape(title)+' | LesNIK</title><link rel="canonical" href="'+url+'"><link rel="icon" href="'+icon+'">'+alternate+'\n'+metaTags+'\n'+(id==='sfera-enterprise'?'':'<link rel="stylesheet" href="/guest-comments.css"><script src="/guest-comments.js" defer></script>')+'<style>'+style+'.tile-more{margin-top:18px}.tile-more>summary{display:none}.tile-more img{max-width:100%;height:auto}.content-group,.version-change{border:1px solid #50717d;border-radius:9px;padding:12px;margin:12px 0}.tile-more .guest-comments summary{display:none}</style></head><body><main><nav aria-label="Language">'+nav+'</nav><article id="'+id+'"><section><header><img src="'+icon+'" width="92" height="92" alt=""><h1>'+escape(title)+'</h1></header><div class="tile-brief structured-copy">'+brief+'</div><h2>'+download+'</h2>'+links.map(l=>'<a class="download" href="'+escape(l.url)+'">'+escape(l.label)+'</a>').join('')+'<p>'+escape(note)+'</p><details class="tile-more" open><summary>'+download+'</summary>'+details+'</details><p><a href="'+base+'/'+catalog+'#'+id+'">'+all+'</a></p><footer>© 2026 LesNIK</footer></section></article></main></body></html>\n';
  const dir=path.join(root,'download',id);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,file),out,'utf8');
 }
 // Set explicit homepage preview rather than leaving message apps to select a QR from body.
 const tag=meta('og:image',base+'/product-icons/share/catalog.png')+'\n'+meta('og:image:width','1200')+'\n'+meta('og:image:height','630')+'\n'+meta('twitter:image',base+'/product-icons/share/catalog.png','name')+'\n';
 let updated=html.replace(/<meta (?:property|name)="(?:og:image(?::width|:height)?|twitter:image)"[^>]*>\s*/g,'');
 updated=updated.replace('</head>',tag+'</head>');
  for(const id of keys){
  const cardPattern=new RegExp('(<article id="'+id+'"[^>]*>[\\s\\S]*?<div class="tile-actions"[^>]*>)([\\s\\S]*?)(</div>)');
  updated=updated.replace(cardPattern,(_,start,actions,end)=>start+actions.replace(/<a class="card-permalink"[^>]*>[\s\S]*?<\/a>/g,'')+'<a class="card-permalink" href="'+urlFor(id,lang)+'">'+escape(openText[lang])+'</a>'+end);
 }
 updated=updated.replace(/<script src="catalog-card-share\.js(?:\?[^"]*)?" defer><\/script>\s*/g,'').replace('</head>','<script src="catalog-card-share.js?v=standard6" defer></script>\n</head>');
 if(updated!==html)fs.writeFileSync(path.join(root,catalog),updated,'utf8');
}
console.log('Generated '+(keys.length*Object.keys(langs).length)+' language-specific stable download pages and 5 catalog previews.');
/** Stable catalogue sockets describe the visual family, not live network integration. */
const socketPlan={
 organization:['burym',null,'hub'],abyssinka:['burym','organization','field'],typova:['burym','organization','field'],well:['burym','organization','field'],bore:['burym','organization','field'],hydrogeo:['burym','organization','geo-service'],
 'sfera-enterprise':['sfera',null,'hub'],'sfera-dokshablon':['sfera','sfera-enterprise','documents'],'sfera-estimates':['sfera','sfera-enterprise','estimates'],'sfera-warehouse':['sfera','sfera-enterprise','warehouse'],'sfera-finance':['sfera','sfera-enterprise','finance'],'sfera-workshop':['sfera','sfera-enterprise','industrial'],'sfera-site':['sfera','sfera-workshop','industrial'],'sfera-supervisor':['sfera','sfera-site','industrial'],'sfera-crew':['sfera','sfera-supervisor','industrial'],'sfera-personnel':['sfera','sfera-enterprise','personnel'],'sfera-training':['sfera','sfera-enterprise','training'],'sfera-safety':['sfera','sfera-enterprise','safety'],'sfera-security':['sfera','sfera-enterprise','security'],useranenji:['other',null,'standalone']
};
const cards=Object.entries(socketPlan).map(([id,[series,parentId,slot]])=>{
 const published=keys.includes(id),localized={};
 for(const [lang,[catalog]] of Object.entries(langs)){
  const html=fs.readFileSync(path.join(root,catalog),'utf8');const match=html.match(new RegExp('<article id="'+id+'"[^>]*>([\\s\\S]*?)</article>'));if(!match)throw Error('Registry missing '+id+' '+lang);
  const title=plain(match[1].match(/<h2[^>]*>([\s\S]*?)<\/h2>/)?.[1]??'');if(!title)throw Error('Missing title '+id);
  const card=published?readCard(html,id):null;
  localized[lang]={title,catalogUrl:base+'/'+catalog+'#'+id,shareUrl:published?urlFor(id,lang):null,downloads:card?.links??[]};
 }
 return {id,series,status:published?'published':'planned',socket:{parentId,slot,scope:'catalog-visual',runtimeConnection:'unverified'},previewImage:published?base+'/product-icons/share/'+id+'.png':null,localized};
});
for(const c of cards){if(c.socket.parentId&&!cards.some(p=>p.id===c.socket.parentId&&p.series===c.series))throw Error('Bad socket '+c.id)}
fs.writeFileSync(path.join(root,'product-cards.json'),JSON.stringify({schema:1,principle:'catalog visual topology only; runtime connection is not asserted',cards},null,2)+'\n','utf8');
for(const [lang,[catalog]] of Object.entries(langs)){const p=path.join(root,catalog);let html=fs.readFileSync(p,'utf8');for(const {id,series,socket} of cards){const re=new RegExp('(<article id="'+id+'")([^>]*>)');html=html.replace(re,(_,start,rest)=>start+' data-card-id="'+id+'" data-series="'+series+'" data-socket-parent="'+(socket.parentId??'')+'"'+rest.replace(/\s+data-(?:card-id|series|socket-parent)="[^"]*"/g,''))}fs.writeFileSync(p,html,'utf8')}
console.log('Card registry: '+cards.length+' cards, '+keys.length+' published, all parent sockets validated.');
