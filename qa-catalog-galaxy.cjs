const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const root=__dirname,output=process.env.GALAXY_QA_OUTPUT;
const origin='https://korniichuksl-gif.github.io',langs=['index.html','apps-pl.html','apps-en.html','apps-ru.html','apps-be.html'];
const expected=['organization','abyssinka','typova','well','sfera-enterprise','sfera-dokshablon','useranenji','bore'];
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript','.svg':'image/svg+xml','.png':'image/png','.json':'application/json'};
const eq=(a,b)=>assert.deepEqual(a,b);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{let browser;try{
 if(!output)throw Error('Set GALAXY_QA_OUTPUT to a private QA folder');
 fs.mkdirSync(output,{recursive:true});
 browser=await chromium.launch({channel:'chrome',headless:true});
 let runs=0;
 for(const width of [390,820,1660]){
  const context=await browser.newContext({viewport:{width,height:900},deviceScaleFactor:1,reducedMotion:'reduce'});
  const errors=[];
  await context.route('**/*',async route=>{
   const u=new URL(route.request().url());
   if(u.origin==='https://lesnik-guest-comments.lesnik-apps-a3d.workers.dev'){
    assert.equal(route.request().method(),'GET');
    return route.fulfill({status:200,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:JSON.stringify({enabled:true,comments:[]})});
   }
   if(u.origin!==origin)return route.abort();
   let rel=decodeURIComponent(u.pathname).replace(/^\//,'');if(!rel||rel.endsWith('/'))rel+='index.html';
   const p=path.resolve(root,rel);
   if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile())return route.fulfill({status:404,body:'not found'});
   return route.fulfill({status:200,body:fs.readFileSync(p),contentType:mime[path.extname(p)]||'application/octet-stream'});
  });
  const page=await context.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  for(const f of langs){
   await page.goto(origin+'/'+f);
   await page.locator('.catalog-galaxy').waitFor({state:'attached'});
   await page.locator('.catalog-motion-toggle').waitFor({state:'visible'});
   await page.waitForFunction(()=>[...document.querySelectorAll('.galaxy-orbit-icon')].every(i=>i.complete&&i.naturalWidth>0));
   const actual=await page.locator('.galaxy-orbit-icon').evaluateAll(imgs=>imgs.map(i=>i.getAttribute('src').split('/').at(-1).split('.')[0]));
   eq(actual,expected);
   assert.equal(await page.locator('.catalog-galaxy').getAttribute('aria-hidden'),'true');
   assert.equal(await page.locator('.catalog-galaxy').evaluate(e=>getComputedStyle(e).pointerEvents),'none');
   assert.equal(await page.locator('.catalog-galaxy').evaluate(e=>getComputedStyle(e).zIndex),'-1');
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   assert.equal(await page.locator('a.card-permalink').count(),8);
   const motion=page.locator('.catalog-motion-toggle');
   const state=()=>page.locator('html').getAttribute('data-catalog-motion');
   assert.equal(await state(),'off');
   const icon=page.locator('.galaxy-orbit-icon').first();
   const readDistance=()=>icon.evaluate(e=>getComputedStyle(e).offsetDistance);
   const readPlay=()=>icon.evaluate(e=>getComputedStyle(e).animationPlayState);
   const a=await readDistance();await sleep(180);assert.equal(await readPlay(),'paused');assert.equal(await readDistance(),a);
   if(f==='index.html')await page.screenshot({path:path.join(output,'catalog-'+width+'-off.png')});
   await motion.click();assert.equal(await state(),'on');assert.equal(await readPlay(),'running');
   const b=await readDistance();await sleep(240);const c=await readDistance();assert.notEqual(c,b);
   if(f==='index.html'){await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:path.join(output,'catalog-'+width+'-on.png')});}
   // Tap actual app control while the galaxy moves, open full comments/details and dismiss.
   await page.locator('#sfera-dokshablon .guest-comments').waitFor({state:'attached'});
   await page.locator('#sfera-dokshablon .card-permalink').click();
   const modal=page.locator('.card-share-dialog');assert(await modal.isVisible());
   assert(await modal.locator('.tile-more').isVisible());
   assert(await modal.locator('.guest-comments textarea').isVisible());
   assert(await modal.locator('.download').count()>0);
   await modal.locator('.card-share-close').click();assert(!(await modal.isVisible()));
   await motion.click();assert.equal(await state(),'off');assert.equal(await readPlay(),'paused');
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   console.log('PASS '+f+' '+width+'px: 8 icons, static/reduced, animated, frozen, modal+comments intact');runs++;
  }
  await context.close();assert.deepEqual(errors,[]);
 }
 console.log('PASS '+runs+'/15 layouts, 30 motion states and 15 share modals; screenshots 6; no page errors, no live requests.');
}finally{await browser?.close()}})().catch(e=>{console.error(e);process.exitCode=1});
