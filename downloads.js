const locale = document.documentElement.lang;
const number = new Intl.NumberFormat(locale);
const owner = "korniichuksl-gif";
const cards = {
  abyssinka: /^Burym-Abyssinka-.*\.apk$/i,
  typova: /^Burymo-Typova-.*\.apk$/i,
  useranenji: /^UserAnenjiSolarMonitor-Setup-.*\.exe$/i
};

async function counts(repo, ids) {
  const totals = Object.fromEntries(ids.map(id => [id, 0]));
  for (let page=1; ; page++) {
    const res = await fetch("https://api.github.com/repos/"+owner+"/"+repo+"/releases?per_page=100&page="+page,{
      credentials:"omit",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(12000)
    });
    if (!res.ok) throw Error("GitHub "+res.status);
    const releases = await res.json();
    for (const release of releases) {
      if (release.draft) continue;
      for (const asset of release.assets) {
        for (const id of ids) {
          if (cards[id].test(asset.name) && Number.isSafeInteger(asset.download_count)) {
            totals[id] += asset.download_count;
          }
        }
      }
    }
    if (releases.length < 100) return totals;
  }
}
async function update(repo,ids) {
  const key="downloads:"+repo;
  let cached;
  try {cached=JSON.parse(localStorage.getItem(key));} catch {}
  let info=cached;
  if(!cached || Date.now()-cached.time>300000) {
    try {
      info={time:Date.now(),values:await counts(repo,ids)};
      try {localStorage.setItem(key,JSON.stringify(info));} catch {}
    } catch {}
  }
  if(!info)return;
  for (const id of ids) {
    const value=info.values?.[id];
    if(!Number.isSafeInteger(value)||value<0)continue;
    const node=document.querySelector("#"+id+" .downloads");
    node.querySelector("b").textContent=number.format(value);
    node.querySelector("time").dateTime=new Date(info.time).toISOString();
    node.querySelector("time").textContent=new Date(info.time).toLocaleDateString(locale);
  }
}
update(owner+".github.io",["abyssinka","typova"]);
update("useranenji-solar-monitor",["useranenji"]);
