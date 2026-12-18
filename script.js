{
/* ---------------------------------------------------------------
   YOUR PHOTOS
   HERO  = the big photo the intro zooms into
   WORKS = your pieces, shown in the intro and the Work grid.
   To add a piece, copy a line and change the file name and text.
   `kind` is optional (e.g. 'Wheel thrown, celadon glaze').
---------------------------------------------------------------- */
const HERO='hero.png';
const WORKS=[
  {title:'Mini vase',kind:'',src:'mini-vase.jpg'},
];

const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- work grid ---------- */
$('#tiles').innerHTML=WORKS.map((w,i)=>`<button class="tile" type="button" data-i="${i}" aria-label="View ${esc(w.title)}"><div class="ph"><img src="${esc(w.src)}" alt="${esc(w.title)}" loading="lazy"></div><b>${esc(w.title)}</b>${w.kind?`<small>${esc(w.kind)}</small>`:''}</button>`).join('');
$('#count').textContent=WORKS.length+(WORKS.length===1?' piece':' pieces');

const tileIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.style.transitionDelay=(+e.target.dataset.i%4)*70+'ms';e.target.classList.add('in');tileIO.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
document.querySelectorAll('.tile').forEach(t=>reduce?t.classList.add('in'):tileIO.observe(t));

/* ---------- hero ---------- */
const heroImg=$('#heroImg');
heroImg.src=HERO;
function heroOn(){$('#hero').classList.add('on')}

/* ---------- nav turns solid after the hero ---------- */
const nav=$('#nav');
function onScroll(){
  const y=scrollY,h=innerHeight;
  nav.classList.toggle('solid',y>h*.8);
  if(!reduce&&y<h)heroImg.style.transform=`scale(${1+y/h*.12}) translateY(${y*.25}px)`;
}
addEventListener('scroll',onScroll,{passive:true});
onScroll();

/* ---------- intro: stream → focus → pan into hero ---------- */
const intro=$('#intro');
function runIntro(){
  // 5 columns of 7 tiles each, cycling through WORKS (works with 1 piece or many)
  const cols=Array.from({length:5},(_,c)=>{
    const seq=Array.from({length:7},(_,k)=>(k*3+c*5)%WORKS.length);
    const html=seq.map(i=>`<img src="${esc(WORKS[i].src)}" data-i="${i}" alt="">`).join('');
    return `<div class="col">${html}${html}</div>`;
  }).join('');
  intro.insertAdjacentHTML('afterbegin',cols);
  document.body.style.overflow='hidden';

  // load the hero photo now, and only zoom once it's ready
  const pre=new Image();pre.src=HERO;
  const ready=pre.decode().catch(()=>{});
  setTimeout(()=>ready.then(focus),2600);

  function focus(){
    const midCol=intro.querySelectorAll('.col')[2];
    const cy=innerHeight/2;let best,bd=1e9;
    midCol.querySelectorAll('img').forEach(im=>{const r=im.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-cy);if(d<bd){bd=d;best=im}});
    best.classList.add('pick');best.src=HERO;
    intro.querySelectorAll('.col').forEach(c=>{const tr=getComputedStyle(c).transform;c.style.animation='none';c.style.transform=tr});
    intro.classList.add('focus');
    setTimeout(()=>{
      const r=best.getBoundingClientRect();
      const fly=best.cloneNode();fly.id='fly';
      Object.assign(fly.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
      document.body.append(fly);best.style.opacity=0;
      const a=fly.animate([
        {left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',borderRadius:'6px'},
        {left:'0px',top:'0px',width:innerWidth+'px',height:innerHeight+'px',borderRadius:'0px'}
      ],{duration:1300,easing:'cubic-bezier(.7,0,.2,1)',fill:'forwards'});
      a.onfinish=()=>{intro.style.transition='none';intro.classList.add('gone');heroOn();document.body.style.overflow='';
        fly.animate([{opacity:1},{opacity:0}],{duration:500,fill:'forwards'}).onfinish=()=>{fly.remove();intro.remove()}};
    },650);
  }
}

/* ---------- lightbox ---------- */
const lb=$('#lb');let cur=0,lastFocus=null;
function show(i){cur=(i+WORKS.length)%WORKS.length;const w=WORKS[cur];$('#lbImg').src=w.src;$('#lbImg').alt=w.title;
  $('#lbCap').innerHTML=`${esc(w.title)}<small>${w.kind?esc(w.kind)+' · ':''}${cur+1} of ${WORKS.length}</small>`}
function openLb(i){lastFocus=document.activeElement;show(i);lb.classList.add('open');document.body.style.overflow='hidden';$('#lbX').focus()}
function closeLb(){lb.classList.remove('open');document.body.style.overflow='';lastFocus&&lastFocus.focus()}
$('#tiles').addEventListener('click',e=>{const t=e.target.closest('.tile');if(t)openLb(+t.dataset.i)});
$('#lbX').onclick=closeLb;$('#lbP').onclick=()=>show(cur-1);$('#lbN').onclick=()=>show(cur+1);
lb.addEventListener('click',e=>{if(e.target===lb)closeLb()});
addEventListener('keydown',e=>{if(!lb.classList.contains('open'))return;if(e.key==='Escape')closeLb();if(e.key==='ArrowLeft')show(cur-1);if(e.key==='ArrowRight')show(cur+1)});

/* ---------- start ---------- */
if(!reduce&&!location.hash)runIntro();else{intro.remove();heroOn()}
}
