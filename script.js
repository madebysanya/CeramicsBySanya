{
// Everything reads from index.html: the hero photo and the photos in the Work grid.
const $=s=>document.querySelector(s);
const heroImg=$('#heroImg');
const HERO=heroImg.getAttribute('src');
const tiles=[...document.querySelectorAll('.tile')];
const works=tiles.map(t=>({src:t.querySelector('img').getAttribute('src'),title:t.querySelector('figcaption').textContent}));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- grid: fade tiles in on scroll, click to open ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}));
tiles.forEach((t,i)=>{t.tabIndex=0;t.onclick=()=>openLb(i);t.onkeydown=e=>{if(e.key==='Enter')openLb(i)};reduce?t.classList.add('in'):io.observe(t)});

/* ---------- nav turns solid after the hero ---------- */
const nav=$('#nav');
function onScroll(){
  const y=scrollY,h=innerHeight;
  nav.classList.toggle('solid',y>h*.8);
  if(!reduce&&y<h)heroImg.style.transform=`scale(${1+y/h*.12}) translateY(${y*.25}px)`;
}
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* ---------- intro: hero + your work stream by, then zoom into the hero (about 2.6s) ---------- */
const intro=$('#intro');
function heroOn(){$('#hero').classList.add('on')}
function runIntro(){
  const pool=[HERO,...works.map(w=>w.src)];
  document.body.style.overflow='hidden';
  // Wait until every photo is downloaded (max 8s) so the animation never shows blank tiles
  const bar=$('#introBar');let n=0;
  const loads=[...new Set(pool)].map(src=>{const im=new Image();im.src=src;return im.decode().catch(()=>{}).then(()=>{bar.style.width=(++n/new Set(pool).size*100)+'%'})});
  Promise.race([Promise.all(loads),new Promise(r=>setTimeout(r,8000))]).then(()=>{bar.parentNode.remove();start(pool)});
}
function start(pool){
  intro.insertAdjacentHTML('afterbegin',Array.from({length:5},(_,c)=>{
    const imgs=Array.from({length:7},(_,k)=>`<img src="${pool[(k*3+c*5)%pool.length]}" alt="">`).join('');
    return `<div class="col">${imgs}${imgs}</div>`;
  }).join(''));
  // TIMING (ms) — tweak these to taste
  const STREAM=1800, ZOOM=1400;
  setTimeout(()=>{
    // pick the tile nearest the centre of the middle column and turn it into the hero
    let best,bd=1e9;
    intro.querySelectorAll('.col')[2].querySelectorAll('img').forEach(im=>{const r=im.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-innerHeight/2);if(d<bd){bd=d;best=im}});
    best.src=HERO;best.classList.add('pick');
    intro.querySelectorAll('.col').forEach(c=>{c.style.transform=getComputedStyle(c).transform;c.style.animation='none'});
    intro.classList.add('focus');
    // the chosen tile simply grows to fill the screen
    const r=best.getBoundingClientRect(),fly=best.cloneNode();fly.id='fly';
    document.body.append(fly);best.style.opacity=0;
    fly.animate([
      {left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',borderRadius:'6px'},
      {left:'0px',top:'0px',width:innerWidth+'px',height:innerHeight+'px',borderRadius:'0px'}
    ],{duration:ZOOM,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'}).onfinish=()=>{
      heroOn();document.body.style.overflow='';intro.remove();
      fly.animate([{opacity:1},{opacity:0}],{duration:500,fill:'forwards'}).onfinish=()=>fly.remove();
    };
  },STREAM);
}

/* ---------- lightbox ---------- */
const lb=$('#lb');let cur=0;
function show(i){cur=(i+works.length)%works.length;$('#lbImg').src=works[cur].src;$('#lbCap').textContent=works[cur].title}
function openLb(i){show(i);lb.classList.add('open');document.body.style.overflow='hidden'}
function closeLb(){lb.classList.remove('open');document.body.style.overflow=''}
$('#lbX').onclick=closeLb;$('#lbP').onclick=()=>show(cur-1);$('#lbN').onclick=()=>show(cur+1);
lb.onclick=e=>{if(e.target===lb)closeLb()};
addEventListener('keydown',e=>{if(!lb.classList.contains('open'))return;if(e.key==='Escape')closeLb();if(e.key==='ArrowLeft')show(cur-1);if(e.key==='ArrowRight')show(cur+1)});

/* ---------- start ---------- */
if(!reduce&&!location.hash)runIntro();else{intro.remove();heroOn()}
}
