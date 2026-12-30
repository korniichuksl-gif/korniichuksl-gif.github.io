'use strict';
(()=>{
  // A finite set of existing, approved product icons. No new remote resources.
  if(!document.querySelector('main #burym-family')||document.querySelector('.catalog-galaxy'))return;
  const galaxy=document.createElement('div');
  galaxy.className='catalog-galaxy';
  galaxy.setAttribute('aria-hidden','true');
  const stars=document.createElement('div');
  stars.className='galaxy-stars';
  // Deterministic distribution keeps the same atmosphere on reload, with no animation timers.
  for(let i=0;i<66;i++){
    const star=document.createElement('i');
    star.className='galaxy-star';
    star.style.setProperty('--x',((i*73.37+11.6)%100).toFixed(2)+'%');
    star.style.setProperty('--y',((i*43.27+5.3)%100).toFixed(2)+'%');
    star.style.setProperty('--dot',i%11===0?'2.5px':i%3===0?'1.5px':'1px');
    star.style.setProperty('--glow',(0.16+(i%6)*0.059).toFixed(2));
    stars.append(star);
  }
  galaxy.append(stars);
  const rails=[
    {side:'left',products:['organization','abyssinka','typova','well'],duration:88},
    {side:'right',products:['sfera-enterprise','sfera-dokshablon','useranenji','bore'],duration:106}
  ];
  for(const {side,products,duration}of rails){
    const rail=document.createElement('div');
    rail.className='galaxy-rail galaxy-rail-'+side;
    products.forEach((id,i)=>{
      const icon=document.createElement('img'),phase=(i+0.32)/products.length;
      const angle=phase*2*Math.PI;
      icon.className='galaxy-orbit-icon'+(i>=2?' galaxy-secondary':'');
      icon.src='product-icons/share/'+id+'.png';
      icon.alt='';
      icon.draggable=false;
      icon.width=64;icon.height=64;
      icon.decoding='async';
      icon.style.setProperty('--duration',duration+'s');
      icon.style.setProperty('--delay',(-phase*duration).toFixed(2)+'s');
      icon.style.setProperty('--fallback-x',(50+35*Math.cos(angle)).toFixed(2)+'%');
      icon.style.setProperty('--fallback-y',(50+41*Math.sin(angle)).toFixed(2)+'%');
      rail.append(icon);
    });
    galaxy.append(rail);
  }
  document.body.classList.add('catalog-galaxy-active');
  document.body.prepend(galaxy);
})();
