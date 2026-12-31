// What both online coaching pages do: the sign-up links, the moving water, the
// way things arrive, the price switch and the questions.
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const still=matchMedia("(prefers-reduced-motion:reduce)").matches;
const WA="https://wa.me/972542491388?text="+encodeURIComponent("היי עומר, אשמח להתחיל שבוע חינם בליווי הגלישה 🌊");
$$("[data-join]").forEach(a=>{a.href||=WA;a.target="_blank";a.rel="noopener"});

// Moving water at the seams between the sections.
$$("[data-edge]").forEach(e=>{const c=e.dataset.edge,p=(d)=>`<svg viewBox="0 0 2400 60" preserveAspectRatio="none"><path fill="${c}" d="${d}"/></svg>`;
  e.innerHTML=p("M0 34C150 4 300 4 450 30S750 60 900 34 1100 12 1200 34 1500 4 1650 30 1950 60 2100 34 2300 12 2400 34V60H0Z")+p("M0 30C200 56 400 8 600 30S1000 52 1200 30 1600 8 1800 30 2200 52 2400 30V60H0Z")});

requestAnimationFrame(()=>requestAnimationFrame(()=>$("#hero").classList.add("in0")));

// Things arrive once, as they come into view.
const see=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;see.unobserve(e.target);e.target.classList.add("in");
  e.target.querySelectorAll("[data-draw]").forEach(draw);}),{threshold:.18,rootMargin:"0px 0px -6% 0px"});
$$(".rise,.lift,.wipe").forEach(e=>see.observe(e));
$$("[data-draw]").forEach(p=>{const l=p.getTotalLength();if(!still){p.style.strokeDasharray=l;p.style.strokeDashoffset=l}});
function draw(p){if(still)return;p.animate([{strokeDashoffset:p.getTotalLength()},{strokeDashoffset:0}],{duration:2200,delay:700,easing:"cubic-bezier(.5,.1,.2,1)",fill:"forwards"})}

// Films below the fold load and play only while they are on screen.
const vio=new IntersectionObserver(es=>es.forEach(({target:v,isIntersecting:i})=>{if(still)return;if(i){if(!v.src)v.src=v.dataset.src;v.play().catch(()=>{})}else v.pause()}),{rootMargin:"200px"});
$$("video[data-src]").forEach(v=>vio.observe(v));

// The bar on top turns solid after the first screen; the button at the bottom waits for it and leaves at the price.
const nav=$("#nav"),dock=$("#dock"),hero=$("#hero"),price=$("#price");
function bars(){const y=scrollY,H=innerHeight,h=hero.offsetHeight;nav.classList.toggle("on",y>h-90);
  dock.classList.toggle("on",y>h*.8&&!(price.getBoundingClientRect().top<H*.75))}
addEventListener("scroll",bars,{passive:true});bars();

// Price
$$("#pick button").forEach(b=>b.onclick=()=>{const m=b.dataset.p==="120";$("#pick").classList.toggle("m",m);$$("#pick button").forEach(x=>x.setAttribute("aria-pressed",x===b));
  const el=$("#amount"),from=+el.textContent.slice(1),to=+b.dataset.p,t0=performance.now();$("#per").textContent=m?"בלי התחייבות, חודש בחודש":"במסלול חצי שנתי";$("#year").textContent=m?"₪1,440":"₪1,188";
  (function f(t){const k=still?1:Math.min(1,(t-t0)/420);el.textContent="₪"+Math.round(from+(to-from)*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)})(t0)});

// Questions open like water, not like a switch.
$$("#faq details").forEach(d=>{const a=$(".ans",d);$("summary",d).onclick=e=>{if(still)return;e.preventDefault();const open=!d.classList.contains("open");d.classList.toggle("open",open);const h0=d.open?a.offsetHeight:0;d.open=true;
  a.getAnimations().forEach(x=>x.cancel());const x=a.animate({height:[h0+"px",(open?a.scrollHeight:0)+"px"]},{duration:380,easing:"cubic-bezier(.22,.9,.24,1)"});x.onfinish=()=>{if(!open)d.open=false}}});
})();
