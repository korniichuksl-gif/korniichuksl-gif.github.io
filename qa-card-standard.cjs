const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const root=__dirname,output=process.env.CARD_STANDARD_QA_OUTPUT;
const origin='https://korniichuksl-gif.github.io',langs=['index.html','apps-pl.html','apps-en.html','apps-ru.html','apps-be.html'];
const code=['#burym-family','#sfera-family','#other-family'];
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript','.svg':'image/svg+xml','.png':'image/png','.json':'application/json'};
(async()=>{let browser;try{
 if(!output)throw Error('Set CARD_STANDARD_QA_OUTPUT to private folder');fs.mkdirSync(output,{recursive:true});
 browser=await chromium.launch({channel:'chrome',headless:true});let layoutCount=0,modalCount=0;
 for(const width of [390,820,1660]){
  const context=await browser.newContext({viewport:{width,height:900},deviceScaleFactor:1,reducedMotion:'reduce'});
  await context.route('**/*',async route=>{
   const u=new URL(route.request().url());if(u.origin==='https://lesnik-guest-comments.lesnik-apps-a3d.workers.dev'){
    assert.equal(route.request().method(),'GET');
    return route.fulfill({status:200,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:JSON.stringify({enabled:true,comments:[]})});
   }
   if(u.origin!==origin)return route.abort();
   let rel=decodeURIComponent(u.pathname).replace(/^\//,'');if(!rel||rel.endsWith('/'))rel+='index.html';
   const p=path.resolve(root,rel);if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile())return route.fulfill({status:404,body:'not found'});
   return route.fulfill({status:200,body:fs.readFileSync(p),contentType:mime[path.extname(p)]||'application/octet-stream'});
  });
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  for(const f of langs){
   await page.goto(origin+'/'+f);await page.locator('body.catalog-card-standard').waitFor({state:'attached'});
   await page.locator('#sfera-dokshablon .guest-comments').waitFor({state:'attached'});
   await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
   await page.waitForFunction(()=>[...document.querySelectorAll('article[data-card-id] .tile-header img')].every(i=>i.complete&&i.naturalWidth>0));
   await page.evaluate(()=>Promise.all([...document.querySelectorAll('article[data-card-id] .tile-header img')].map(i=>i.decode().catch(()=>{}))));
   assert.equal(await page.locator('article[data-card-id].card-modal-ready').count(),20);
   assert.equal(await page.locator('article[data-card-id].card-modal-ready>section>.card-permalink').count(),20);
   const results=await page.evaluate(code=>{
    function l(c){const rgb=c.match(/[\d.]+/g).slice(0,3).map(Number).map(v=>{const n=v/255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4});return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]}
    function contrast(a,b){const values=[l(a),l(b)].sort((x,y)=>y-x);return (values[0]+.05)/(values[1]+.05)}
    return code.map(selector=>{
     const p=document.querySelector(selector);return {family:selector,innerWidth:p.clientWidth-parseFloat(getComputedStyle(p).paddingLeft)-parseFloat(getComputedStyle(p).paddingRight),cards:[...p.querySelectorAll('article[data-card-id].card-modal-ready')].map(c=>{
      const s=c.querySelector(':scope > section'),b=s.querySelector(':scope>.card-permalink'),title=s.querySelector('.tile-header h2'),status=s.querySelector('.tile-status'),brief=s.querySelector('.tile-brief'),rect=c.getBoundingClientRect(),sr=s.getBoundingClientRect(),br=b.getBoundingClientRect(),ts=getComputedStyle(title),ss=getComputedStyle(s),bs=getComputedStyle(b),cs=getComputedStyle(brief),ps=getComputedStyle(status);
      return {id:c.id,w:rect.width,h:rect.height,x:rect.x,y:rect.y,bottom:sr.bottom-br.bottom,buttonH:br.height,buttonW:br.width,buttonText:b.textContent,font:ts.fontSize,buttonFont:bs.fontSize,cardbg:ss.backgroundColor,briefbg:cs.backgroundColor,buttonbg:bs.backgroundColor,contrast:[contrast(ts.color,ss.backgroundColor),contrast(ps.color,ss.backgroundColor),contrast(cs.color,cs.backgroundColor),contrast(bs.color,bs.backgroundColor)],opacity:getComputedStyle(c).opacity,buttonLast:s.lastElementChild===b,scrollWidth:s.scrollWidth,clientWidth:s.clientWidth,titleScroll:title.scrollWidth,titleWidth:title.clientWidth,briefScroll:brief.scrollWidth,briefWidth:brief.clientWidth,hiddenDetails:[...s.querySelectorAll(':scope>.tile-more,:scope>.guest-comments,:scope>.sfera-comments')].every(e=>getComputedStyle(e).display==='none')};
     })};
    })
   },code);
   for(const fam of results){
    const isHub=c=>['organization','sfera-enterprise','hydrogeo'].includes(c.id);
    const first=fam.cards.find(c=>!isHub(c));
    for(const c of fam.cards){
     if(isHub(c)){
      assert.ok(Math.abs(c.w-fam.innerWidth)<=1.1,JSON.stringify({f,width,family:fam.family,hub:c.id,actual:c.w,expected:fam.innerWidth}));
      assert.ok(c.w>=first.w,JSON.stringify({f,width,hub:c.id,child:first.w}));
     }else{
      assert.ok(Math.abs(c.w-first.w)<=1.1,JSON.stringify({f,width,family:fam.family,widthMismatch:[first.id,first.w,c.id,c.w]}));
      assert.ok(Math.abs(c.h-first.h)<=1.1,JSON.stringify({f,width,family:fam.family,heightMismatch:[first.id,first.h,c.id,c.h]}));
     }
     assert.ok(Math.abs(c.bottom-first.bottom)<=1.1,JSON.stringify({f,width,bottom:[first.id,first.bottom,c.id,c.bottom]}));
     assert.ok(Math.abs(c.buttonH-first.buttonH)<=1.1,JSON.stringify({f,width,buttonH:[first.id,first.buttonH,c.id,c.buttonH]}));
     assert.equal(c.buttonText,first.buttonText);assert.equal(c.font,first.font);assert.equal(c.buttonFont,first.buttonFont);const activeSfera=['sfera-enterprise','sfera-dokshablon'];const standard=fam.cards.find(x=>!activeSfera.includes(x.id))||first;if(activeSfera.includes(c.id)){assert.notEqual(c.cardbg,standard.cardbg);assert.notEqual(c.briefbg,standard.briefbg)}else{assert.equal(c.cardbg,standard.cardbg);assert.equal(c.briefbg,standard.briefbg)}assert.equal(c.buttonbg,first.buttonbg);
     assert.equal(c.opacity,'1');assert.equal(c.buttonLast,true);assert.equal(c.hiddenDetails,true);
     assert.ok(c.contrast.every(v=>v>=4.5),JSON.stringify({f,width,id:c.id,contrast:c.contrast}));
     assert.ok(c.scrollWidth<=c.clientWidth+1&&c.titleScroll<=c.titleWidth+1&&c.briefScroll<=c.briefWidth+1,JSON.stringify({f,width,overflow:c}));
    }
   }

   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   assert.equal(await page.locator('#burym-family .org-wires svg .org-wire').count(),4);
   assert.equal(await page.locator('#sfera-family .sfera-planned-wires svg path').count(),3);
   const wire=await page.evaluate(()=>{
    const org=document.querySelector('#burym-family .org-wires'),svg=org.querySelector('svg'),fields=[...document.querySelectorAll('#burym-family .family-branches>article')],center=e=>{const r=e.getBoundingClientRect();return r.left+r.width/2};
    const geo=document.querySelector('#burym-family .geo-connectors'),fan=document.querySelector('#sfera-family .sfera-planned-wires'),fr=fan.getBoundingClientRect();
    return {orgDisplay:getComputedStyle(svg).display,fields:fields.map(center),orgSockets:[...svg.querySelectorAll('.org-socket-node')].map(center),geoEnds:[...geo.querySelectorAll(':scope>span')].map(center),
      rail:getComputedStyle(document.querySelector('#burym-family .family-branches')).borderLeftWidth,stubs:fields.map(e=>getComputedStyle(e,'::before').display),branches:fields.map(e=>getComputedStyle(e,'::after').borderTopWidth),geoRail:getComputedStyle(geo).borderLeftWidth,
      fanSockets:[...fan.querySelectorAll('rect')].map(e=>(center(e)-fr.left)/fr.width)};
   });
   if(width>1000){
    assert.notEqual(wire.orgDisplay,'none');
    for(let i=0;i<4;i++){assert.ok(Math.abs(wire.fields[i]-wire.orgSockets[i])<3,JSON.stringify({f,width,wire}));assert.ok(Math.abs(wire.fields[i]-wire.geoEnds[i])<=1,JSON.stringify({f,width,wire}));}
   }else{
    assert.equal(wire.orgDisplay,'none');assert.equal(wire.rail,'2px');assert.equal(wire.geoRail,'2px');assert(wire.stubs.every(x=>x==='block'));assert.equal(wire.branches[0],'2px');assert.equal(wire.branches[2],'2px');
   }
   wire.fanSockets.forEach((v,i)=>assert.ok(Math.abs(v-[1/6,.5,5/6][i])<.004,JSON.stringify({f,width,wire})));
   const detached=await page.evaluate(()=>{
    const cable=document.querySelector('#sfera-family>.sfera-detached-cable'),p=cable?.querySelector('path'),hub=document.querySelector('#sfera-enterprise').getBoundingClientRect(),doc=document.querySelector('#sfera-dokshablon').getBoundingClientRect();
    if(!p)return null;const matrix=p.getScreenCTM(),tip=p.getPointAtLength(0).matrixTransform(matrix),end=p.getPointAtLength(p.getTotalLength()).matrixTransform(matrix);
    return {count:cable.childElementCount,aria:cable.getAttribute('aria-hidden'),pointer:getComputedStyle(cable).pointerEvents,stroke:getComputedStyle(p).stroke,animation:getComputedStyle(p).animationName,gap:tip.y-hub.bottom,endGap:end.y-doc.top,tipInside:tip.x>=hub.left&&tip.x<=hub.right,endInside:end.x>=doc.left&&end.x<=doc.right};
   });
   assert(detached&&detached.count===1&&detached.aria==='true'&&detached.pointer==='none'&&detached.stroke==='rgb(140, 165, 172)'&&detached.animation==='none'&&detached.gap>=20&&detached.gap<=27&&Math.abs(detached.endGap)<=2&&detached.tipInside&&detached.endInside,JSON.stringify({f,width,detached}));
   if(f==='index.html'){
    for(const [id,label] of [['organization','burym-hub'],['hydrogeo','geo-hub'],['sfera-enterprise','sfera-hub'],['sfera-dokshablon','sfera-children']]){
     await page.locator('#'+id).evaluate(e=>window.scrollTo(0,window.scrollY+e.getBoundingClientRect().top-85));
     await page.screenshot({path:path.join(output,label+'-'+width+'.png')});
    }
   }

   const ids=results.flatMap(fam=>fam.cards.map(c=>c.id));
   for(const id of (process.env.CARD_QA_GEOMETRY_ONLY?[]:ids)){
    const c=page.locator('#'+id),expectedDownloads=await c.locator('.tile-actions .download').count();
    await c.locator(':scope > section > .card-permalink').click();
    const modal=page.locator('.card-share-dialog');assert(await modal.isVisible(),id);assert.equal(await modal.getAttribute('data-product'),id);
    assert(await modal.locator('.tile-more').isVisible(),id);assert(await modal.locator('.modal-card-status').isVisible(),id);
    if(expectedDownloads)assert.equal(await modal.locator(':scope > .download').count(),expectedDownloads,id);
    if(id==='sfera-enterprise'){assert.equal(await modal.locator('.guest-comments textarea').count(),0);assert(await modal.locator('.feedback-unavailable').isVisible(),id)}else assert(await modal.locator('.guest-comments,.sfera-comments').first().isVisible(),id);
    if(id==='sfera-dokshablon')assert(await modal.locator('.modal-card-extras .downloads').isVisible());
    await modal.locator('.card-share-close').click();assert(!(await modal.isVisible()));modalCount++;
   }
   console.log('PASS '+f+' '+width+'px: '+results.map(g=>g.family+' '+g.cards.length+' cards '+g.cards[0].w.toFixed(1)+'x'+g.cards[0].h.toFixed(1)).join('; ')+'; equal style/bottom; '+(process.env.CARD_QA_GEOMETRY_ONLY?'geometry only':'20 modals'));layoutCount++;
  }
  await context.close();assert.deepEqual(errors,[]);
 }
 console.log('PASS '+layoutCount+'/15 layouts with twenty real cards each; '+(process.env.CARD_QA_GEOMETRY_ONLY?'geometry-only (modal tests skipped)':modalCount+'/300 modal opens')+'; contrast >=4.5; no overflow/page errors/live requests.');
}finally{await browser?.close()}})().catch(e=>{console.error(e);process.exitCode=1});
