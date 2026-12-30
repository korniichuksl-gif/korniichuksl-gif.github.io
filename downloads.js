'use strict';
const locale=document.documentElement.lang,number=new Intl.NumberFormat(locale),owner="korniichuksl-gif";
const cards={
 "sfera-enterprise":/^Sfera-Enterprise-\d+\.\d+\.\d+(?:\.apk|-PWA-Windows\.zip)$/i,
 "sfera-dokshablon":/^Sfera-DokShablon-\d+\.\d+\.\d+(?:\.apk|-PWA-Windows\.zip)$/i,
 abyssinka:/^Burym-Abyssinka-.*\.apk$/i,
 typova:/^Burym(?:o)?-Typova-.*\.apk$/i,
 organization:/^Burym-Organization-(?:Office-\d+\.\d+\.\d+\.zip|.*(?:-(?:PWA|selfhost)\.zip|\.apk))$/i,
 well:/^Burym-Well-.*\.apk$/i,
 bore:/^Burym-Prokol-.*\.apk$/i,
 useranenji:/^UserAnenjiSolarMonitor-(?:Setup-.*\.exe|TV-.*\.apk)$/i
};
const TTL=300000,MAX_PAGES=3;
const waitLabel={uk:'перевірено',en:'checked',pl:'sprawdzono',ru:'проверено',be:'праверана'}[locale]||'checked';
function valid(info,ids){return info&&Number.isFinite(info.time)&&info.time>0&&info.time<=Date.now()+60000&&ids.every(id=>Number.isSafeInteger(info.values?.[id])&&info.values[id]>=0)}
function retryAt(response){const now=Date.now(),seconds=Number(response.headers.get("Retry-After")),reset=Number(response.headers.get("X-RateLimit-Reset"))*1000,delay=seconds>0?seconds*1000:reset>now?reset-now:60000;return now+Math.max(60000,Math.min(delay,3600000))}
async function counts(repo,ids){
 const totals=Object.fromEntries(ids.map(id=>[id,0])),matched=new Set(),seen=new Set(),signal=AbortSignal.timeout(12000);
 for(let page=1;page<=MAX_PAGES;page++){
  const res=await fetch("https://api.github.com/repos/"+owner+"/"+repo+"/releases?per_page=100&page="+page,{credentials:"omit",referrerPolicy:"no-referrer",signal,redirect:"error"});
  if(!res.ok){const e=Error("GitHub "+res.status);e.retryAt=retryAt(res);throw e}
  const releases=await res.json();if(!Array.isArray(releases)||releases.length>100)throw Error("incomplete");
  for(const release of releases){if(release.draft)continue;if(!Array.isArray(release.assets))throw Error("incomplete");
   for(const asset of release.assets){const id=ids.find(x=>typeof asset.name==="string"&&cards[x].test(asset.name));if(!id)continue;
    if(!Number.isSafeInteger(asset.download_count)||asset.download_count<0||!Number.isSafeInteger(asset.id)||asset.id<=0||seen.has(asset.id))throw Error("invalid asset");
    seen.add(asset.id);matched.add(id);totals[id]+=asset.download_count;if(!Number.isSafeInteger(totals[id]))throw Error("invalid total");
   }
  }
  if(releases.length<100){if(ids.some(id=>!matched.has(id)))throw Error("missing asset");return totals}
 }
 throw Error("incomplete pagination");
}
function show(info,ids){if(!valid(info,ids))return;for(const id of ids){const node=document.querySelector("#"+id+" .downloads");if(!node)continue;
 const b=node.querySelector("b"),time=node.querySelector("time");if(!b||!time)continue;b.textContent=number.format(info.values[id]);time.dateTime=new Date(info.time).toISOString();time.textContent=new Date(info.time).toLocaleString(locale,{dateStyle:"short",timeStyle:"short"});time.setAttribute("title",waitLabel+" "+time.textContent);
}}
async function update(repo,ids){const key="downloads:v4:"+repo;let saved;try{saved=JSON.parse(localStorage.getItem(key))}catch{}const cached=valid(saved,ids)?saved:null;let info=cached;
 if((!cached||Date.now()-cached.time>TTL)&&!(Number.isFinite(saved?.retryAt)&&Date.now()<saved.retryAt)){
  try{info={time:Date.now(),values:await counts(repo,ids)};try{localStorage.setItem(key,JSON.stringify(info))}catch{}}
  catch(e){try{localStorage.setItem(key,JSON.stringify({...cached,retryAt:e?.retryAt??Date.now()+60000}))}catch{}}
 }
 // If no valid fresh or cached aggregate exists, the dated, verified static snapshot stays visible.
 show(info,ids);
}
update(owner+".github.io",["abyssinka","typova","organization","well","bore","sfera-enterprise","sfera-dokshablon"]);
update("useranenji-solar-monitor",["useranenji"]);
