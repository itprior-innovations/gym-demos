(function(){
const G=window.GYM,T=window.I18N;let lang=localStorage.getItem('gymlang')||'en';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
document.documentElement.style.setProperty('--acc',G.accent);
// ---- text
function paint(){
 document.documentElement.lang=lang;const d=T[lang];
 $$('[data-i]').forEach(e=>{const v=d[e.dataset.i];if(v!==undefined)e.textContent=v});
 $$('[data-cfg]').forEach(e=>{const k=e.dataset.cfg;let v;
  if(k==='name')v=G.name;else if(k==='city_t')v=G.city[lang];else if(k==='address_t')v=G.address[lang];
  else if(k==='hours_t')v=G.hours[lang];else if(k==='phone')v=G.phone||'';e.textContent=v});
 $('#phoneli').style.display=G.phone?'':'none';
 buildChapters();fine();
}
function fine(){$('#fine').textContent=T[lang][G.whatsapp?'fine_live':'fine_demo']}
// ---- chapters
const SHOTS=[1.8,1.6,1.8,1.6,1.8,1.6,1.6,1.8];const TOTAL=SHOTS.reduce((a,b)=>a+b,0);
let edges=[],acc=0;SHOTS.forEach(s=>{edges.push(acc/TOTAL);acc+=s});edges.push(1);
let cur=-1;
function buildChapters(){
 const box=$('#chapters');box.innerHTML='';
 T[lang].ch.forEach((c,i)=>{const el=document.createElement('div');el.className='ch';
  el.innerHTML=c.map(l=>'<span class="ln"><span>'+l+'</span></span>').join('')+(i===7?'<a class="cta go" href="#join">'+T[lang].join+'</a>':'');box.appendChild(el)});
 const keep=cur;cur=-1;setChapter(keep<0?0:keep,true);
}
function setChapter(i,force){
 if(i===cur&&!force)return;const els=$$('.ch');
 els.forEach((e,k)=>{if(k===i){e.classList.remove('out');e.classList.add('on')}else if(e.classList.contains('on')){e.classList.remove('on');e.classList.add('out');setTimeout(()=>e.classList.remove('out'),500)}});
 cur=i;$('#count').textContent=String(i+1).padStart(2,'0');
}
// ---- video scrub
const vid=$('#vid');const mobile=matchMedia('(max-width:760px)').matches;
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
vid.poster=mobile?'media/poster-m.jpg':'media/poster-d.jpg';
vid.src=mobile?'media/scroll-mobile.mp4':'media/scroll-desktop.mp4';
vid.load();
const hero=$('#hero');let target=0,shown=0,ready=false;
vid.addEventListener('loadedmetadata',()=>{ready=true});
function prog(){const r=hero.getBoundingClientRect();const max=hero.offsetHeight-innerHeight;return Math.min(1,Math.max(0,-r.top/max))}
function tick(){
 target=prog();shown+=(target-shown)*0.14;if(Math.abs(target-shown)<0.0003)shown=target;
 if(ready&&vid.duration){const t=Math.min(vid.duration-0.04,shown*vid.duration);if(Math.abs(vid.currentTime-t)>0.012&&!vid.seeking)vid.currentTime=t}
 let i=0;for(;i<SHOTS.length-1;i++)if(shown<edges[i+1])break;setChapter(i);
 $('#bar').style.transform='scaleX('+shown+')';
 $('#hint').style.opacity=shown>0.02?0:1;
 $('#nav').classList.toggle('solid',scrollY>innerHeight*0.6||false);
 requestAnimationFrame(tick);
}
if(reduce){vid.loop=true;vid.autoplay=true;vid.play&&vid.play()}else requestAnimationFrame(tick);
// ---- reveal + counters
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');const b=e.target.querySelector('[data-n]');if(b)count(b);io.unobserve(e.target)}}),{threshold:.2});
$$('.rev').forEach(e=>io.observe(e));
function count(b){const n=+b.dataset.n,s=b.dataset.suf||'',t0=performance.now();(function f(t){const p=Math.min(1,(t-t0)/1400),e=1-Math.pow(1-p,3);b.textContent=Math.round(n*e)+(p===1?s:'');if(p<1)requestAnimationFrame(f)})(t0)}
// ---- form
$('#form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target);const n=(f.get('name')||'').trim();
 if(!n){e.target.name.focus();return}
 const d=T[lang];const goal=d[{strength:'g1',fatloss:'g2',conditioning:'g3',beginner:'g4'}[f.get('goal')]],time=d[f.get('time')==='morning'?'t1':'t2'];
 const msg=`Hi ${G.name}, I am ${n}. Goal: ${goal}. Preferred time: ${time}.`;
 if(G.whatsapp)location.href='https://wa.me/'+G.whatsapp+'?text='+encodeURIComponent(msg);else $('#fine').textContent=d.fine_ok});
$('#lang').addEventListener('click',()=>{lang=lang==='en'?'te':'en';localStorage.setItem('gymlang',lang);paint()});
document.title=G.name+' | '+G.tag.en;
paint();
})();
