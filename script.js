{
// Everything reads from index.html: the hero video and the photos in the Work grid.
const $=s=>document.querySelector(s);
const heroVid=$('#heroVid');
const tiles=[...document.querySelectorAll('.tile')];
const works=tiles.map(t=>({src:t.querySelector('img').getAttribute('src'),title:t.querySelector('figcaption').textContent}));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- grid: fade tiles in on scroll, click to open ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}));
// Behance-style rows: each tile's width follows its photo's shape, so nothing gets cropped
tiles.forEach(t=>{const im=t.querySelector('img');const fit=()=>{const r=im.naturalWidth/im.naturalHeight||1;t.style.flex=`${r} 1 ${r*240}px`};im.complete?fit():im.onload=fit});
tiles.forEach((t,i)=>{t.tabIndex=0;t.onclick=()=>openLb(i);t.onkeydown=e=>{if(e.key==='Enter')openLb(i)};reduce?t.classList.add('in'):io.observe(t)});

/* ---------- nav turns solid after the hero ---------- */
const nav=$('#nav');
function onScroll(){
  const y=scrollY,h=innerHeight;
  nav.classList.toggle('solid',y>h*.8);
}
addEventListener('scroll',onScroll,{passive:true});onScroll();

function heroOn(){$('#hero').classList.add('on')}

/* ---------- lightbox ---------- */
const lb=$('#lb');let cur=0;
function show(i){cur=(i+works.length)%works.length;$('#lbImg').src=works[cur].src;$('#lbCap').textContent=works[cur].title}
function openLb(i){show(i);lb.classList.add('open');document.body.style.overflow='hidden'}
function closeLb(){lb.classList.remove('open');document.body.style.overflow=''}
$('#lbX').onclick=closeLb;$('#lbP').onclick=()=>show(cur-1);$('#lbN').onclick=()=>show(cur+1);
lb.onclick=e=>{if(e.target===lb)closeLb()};
addEventListener('keydown',e=>{if(!lb.classList.contains('open'))return;if(e.key==='Escape')closeLb();if(e.key==='ArrowLeft')show(cur-1);if(e.key==='ArrowRight')show(cur+1)});

/* ---------- start ---------- */
heroOn();
}
