'use strict';
(()=>{const end=Date.parse('2027-01-08T00:00:00+02:00'),start=Date.parse('2026-12-29T00:00:00+02:00');if(Date.now()<start||Date.now()>=end)return;const header=document.querySelector('main>header');if(!header)return;
const snow=document.createElement('div');snow.className='holiday-snow';snow.setAttribute('aria-hidden','true');for(let i=1;i<=16;i++){const flake=document.createElement('span');flake.className='holiday-flake holiday-flake-'+i;flake.textContent=i%3===0?'✧':i%3===1?'❄':'❅';snow.append(flake)}
const santa=document.createElement('img');santa.className='holiday-santa';santa.src='holiday-santa.svg';santa.alt='';santa.setAttribute('aria-hidden','true');santa.width=88;santa.height=76;header.append(santa);document.body.prepend(snow);const timer=setInterval(()=>{if(Date.now()>=end){snow.remove();santa.remove();clearInterval(timer)}},60000);
})();
