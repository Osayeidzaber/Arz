/**
 * Motion for the five design proposals (v1 to v5). No dependencies, no scroll locking:
 * nothing here ever holds the page. Films load only when they are about to be seen.
 */
(() => {
const root=document.getElementById('Arz');if(!root||!root.dataset.v)return;
const v=root.dataset.v,$=(q,e=root)=>[...e.querySelectorAll(q)],C=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,fine=matchMedia('(hover:hover) and (pointer:fine)').matches,phone=()=>innerWidth<761;
const seen=e=>{const r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight};

/* ---------- films ---------- */
const play=m=>{if(!m||calm)return;if(!m.src)m.src=m.dataset.src;m.play().catch(()=>{})},stop=m=>m&&m.pause();
const film=e=>e&&e.querySelector('video');
if(!calm){const io=new IntersectionObserver(l=>l.forEach(x=>x.isIntersecting?play(film(x.target)):stop(film(x.target))),{rootMargin:'80px'});$('[data-auto]').forEach(e=>film(e)&&io.observe(e))}
/* cards: the man in the photo starts to move when you point at him */
if(fine&&!calm)$('.card .ph[data-clip]').forEach(ph=>{const card=ph.closest('.card');ph.classList.add('film');let m,t;
card.addEventListener('pointerenter',()=>{t=setTimeout(()=>{if(!m){m=document.createElement('video');m.muted=m.loop=m.playsInline=true;m.setAttribute('aria-hidden','true');m.src=ph.dataset.clip;m.addEventListener('playing',()=>m.classList.add('go'));ph.append(m)}play(m)},90)});
card.addEventListener('pointerleave',()=>{clearTimeout(t);if(m){m.classList.remove('go');setTimeout(()=>{if(!m.classList.contains('go'))m.pause()},450)}})});

/* ---------- staying inside a version while you browse ---------- */
const keep=a=>{const u=new URL(a.href,location.href);if(u.origin!==location.origin||u.searchParams.has('view')||!/^\/($|collections\/|products\/)/.test(u.pathname))return;u.searchParams.set('view',v);a.href=u.href};
for(const e of ['pointerdown','focusin','click'])document.addEventListener(e,x=>{const a=x.target.closest&&x.target.closest('a[href]');if(a&&!a.closest('.vbar'))keep(a)},true);
/* the photo you press becomes the product page's first photo */
document.addEventListener('click',e=>{const a=e.target.closest('a[href*="/products/"]');if(!a||calm)return;const ph=a.querySelector('.ph');$('.reel>div').forEach(d=>{d.style.viewTransitionName='none'});if(ph)ph.style.viewTransitionName='piece'});
addEventListener('pageshow',e=>{if(e.persisted)$('.ph').forEach(p=>{p.style.viewTransitionName=''})});

/* horizontal drag that leaves vertical scrolling alone */
const drag=(box,{start,move,end})=>{let d=null;box.addEventListener('dragstart',e=>e.preventDefault());
box.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('button')||(start&&start(e)===false))return;d={x:e.clientX,y:e.clientY,go:false,px:e.clientX,t:e.timeStamp,vx:0,id:e.pointerId}});
box.addEventListener('pointermove',e=>{if(!d)return;const dx=e.clientX-d.x;if(!d.go){if(Math.abs(dx)<8)return;d.go=true;box.setPointerCapture(d.id)}const dt=Math.max(1,e.timeStamp-d.t);d.vx=d.vx*.6+(e.clientX-d.px)/dt*.4;d.px=e.clientX;d.t=e.timeStamp;move(dx,e)});
const up=e=>{if(!d)return;const was=d;d=null;if(was.go){box.dataset.moved='1';setTimeout(()=>delete box.dataset.moved,60);end(e.clientX-was.x,e.timeStamp-was.t>90?0:was.vx)}};
box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);box.addEventListener('click',e=>{if(box.dataset.moved){e.preventDefault();e.stopPropagation()}},true)};
/* one frame loop per component, asleep when off screen */
const loop=(box,step)=>{let on=false,last=0;const tick=n=>{if(!on)return;const dt=Math.min(.05,(n-last)/1000);last=n;if(step(dt)===false){on=false;return}requestAnimationFrame(tick)};const go=()=>{if(!on&&seen(box)){on=true;last=performance.now();requestAnimationFrame(tick)}};
new IntersectionObserver(l=>{if(l[0].isIntersecting)go();else on=false}).observe(box);return go};

/* ---------- 1: rail ---------- */
$('.rail').forEach(r=>{const s=$('.rs',r)[0];$('[data-rail]',r).forEach(b=>b.addEventListener('click',()=>s.scrollBy({left:b.dataset.rail*s.clientWidth*.75,behavior:calm?'auto':'smooth'})))});

/* ---------- 2: pleats ---------- */
$('[data-pleats]').forEach(box=>{const P=$('.pl',box);let cur=P.findIndex(p=>p.classList.contains('on')),auto=!calm,t,h;
const open=i=>{if(i!==cur)stop(film(P[cur]));cur=i;P.forEach((p,k)=>p.classList.toggle('on',k===i));if(seen(box))play(film(P[i]))};
const next=()=>{clearTimeout(t);if(auto)t=setTimeout(()=>{if(seen(box)&&!document.hidden){const vis=P.filter(p=>p.offsetWidth);open(P.indexOf(vis[(vis.indexOf(P[cur])+1)%vis.length]))}next()},5200)};
P.forEach((p,i)=>{if(fine)p.addEventListener('pointerenter',()=>{auto=false;clearTimeout(h);h=setTimeout(()=>open(i),110)});p.addEventListener('focus',()=>{if(p.matches(':focus-visible')){auto=false;open(i)}});p.addEventListener('click',e=>{auto=false;if(i!==cur){e.preventDefault();e.stopImmediatePropagation();open(i)}})});
new IntersectionObserver(l=>l[0].isIntersecting?play(film(P[cur])):stop(film(P[cur]))).observe(box);open(cur);next()});
if(v==='v2')$('.reel').forEach(r=>{const S=[...r.children];S[0].classList.add('on');S.forEach((s,i)=>s.addEventListener('click',()=>{if(phone()||s.classList.contains('on'))return;S.forEach(x=>{x.classList.toggle('on',x===s);stop(film(x))});const m=film(s);if(m)play(m)}))});
else if(v!=='v4'&&!calm){const io=new IntersectionObserver(l=>l.forEach(x=>x.isIntersecting?play(x.target):x.target.pause()),{threshold:.4});$('.reel video').forEach(m=>io.observe(m))}

/* ---------- 3: wall ---------- */
$('[data-wall]').forEach(box=>{if(calm)return;const cols=$('.tk',box).map((t,i)=>{const one=[...t.children];one.forEach(a=>{const c=a.cloneNode(true);c.tabIndex=-1;c.setAttribute('aria-hidden','true');t.append(c)});return{t,y:0,dir:i%2?1:-1,rate:[26,34,22][i%3],h:0}});
/* one film for the whole wall, handed from column to column: several moving videos halve the frame rate */
const m=document.createElement('video');m.muted=m.loop=m.playsInline=true;m.setAttribute('aria-hidden','true');m.addEventListener('playing',()=>m.classList.add('go'));let at=-1,left=0;
const hand=()=>{if(!seen(box)||document.hidden)return stop(m);const r=m.isConnected&&m.getBoundingClientRect(),b=box.getBoundingClientRect();if(--left>0&&r&&r.bottom>b.top+60&&r.top<b.bottom-60)return play(m);
const vis=cols.filter(c=>c.t.offsetWidth);at=(at+1)%vis.length;const mid=b.top+b.height/2;let best=null,d=1e9;for(const p of vis[at].t.querySelectorAll('[data-film]')){const q=p.getBoundingClientRect(),x=Math.abs(q.top+q.height/2-mid);if(x<d){d=x;best=p}}
if(!best)return;left=6;m.classList.remove('go');setTimeout(()=>{m.src=best.dataset.film;best.after(m);m.play().catch(()=>{})},400)};
setInterval(hand,900);hand();
let sy=scrollY,push=0,slow=1,aim=1;box.addEventListener('pointerenter',()=>{aim=.12});box.addEventListener('pointerleave',()=>{aim=1});
loop(box,dt=>{push+=((scrollY-sy)/Math.max(dt,.008)-push)*Math.min(1,dt*7);sy=scrollY;slow+=(aim-slow)*Math.min(1,dt*5);
for(const c of cols){if(!c.h||Math.random()<.01)c.h=c.t.scrollHeight/2;c.y+=c.dir*(c.rate*slow+C(Math.abs(push)*.32,0,520))*dt;c.y=((c.y%c.h)-c.h)%c.h;c.t.style.transform='translate3d(0,'+c.y.toFixed(2)+'px,0)'}})});

/* ---------- 4: blinds ---------- */
$('[data-blinds]').forEach(box=>{const all=$(':scope>img',box),set=()=>all.filter(i=>i.classList.contains(getComputedStyle(all[0]).display==='none'?'tall-only':'wide-only'));let pics=set();const host=$('.bs',box)[0],h=$('h1',box)[0],btn=$('.ht .btn',box)[0],dots=$('.bd button',box),T=h.dataset.titles.split('|'),L=h.dataset.links.split('|');
let cur=0,busy=false,auto=!calm,t,S=[],W=0,H=0;
const paint=(b,n,i)=>{const p=pics[n],k=Math.max(W/p.naturalWidth,H/p.naturalHeight),w=p.naturalWidth*k,hh=p.naturalHeight*k,x=(W-w)*p.dataset.x/100-i*W/S.length,y=(H-hh)*p.dataset.y/100;b.style.backgroundImage='url("'+(p.currentSrc||p.src)+'")';b.style.backgroundSize=w+'px '+hh+'px';b.style.backgroundPosition=x+'px '+y+'px'};
const build=()=>{pics=set();W=box.clientWidth;H=box.clientHeight;const n=W<761?4:8;host.replaceChildren(...Array.from({length:n},()=>{const i=document.createElement('i');i.append(document.createElement('b'),document.createElement('b'));return i}));S=[...host.children];const w=W/n;S.forEach((s,i)=>{s.style.transformOrigin='50% 50% '+(-w/2)+'px';s.lastChild.style.transform='translateX('+w/2+'px) translateZ('+(-w/2)+'px) rotateY(90deg)';paint(s.firstChild,cur,i)})};
const ready=()=>Promise.all(pics.map(p=>{p.loading='eager';return p.decode?p.decode().catch(()=>{}):0}));
const say=n=>{if(T[n]!==h.firstChild.textContent){const a=h.firstChild;a.animate([{transform:'none'},{transform:'translateY(-110%)'}],{duration:320,easing:'ease-in',fill:'forwards'}).onfinish=()=>{const b=document.createElement('span');b.textContent=T[n];h.replaceChildren(b);b.animate([{transform:'translateY(110%)'},{transform:'none'}],{duration:620,easing:'cubic-bezier(.22,1,.36,1)'})}}btn.href=L[n];dots.forEach((d,i)=>d.classList.toggle('on',i===n))};
const go=n=>{if(busy||n===cur)return;if(calm){cur=n;S.forEach((s,i)=>paint(s.firstChild,cur,i));h.firstChild.textContent=T[n];btn.href=L[n];return}busy=true;say(n);const back=n<cur&&!(cur===pics.length-1&&n===0);S.forEach((s,i)=>paint(s.lastChild,n,i));
Promise.all(S.map((s,i)=>s.animate([{transform:'rotateY(0)',filter:'brightness(1)'},{transform:'rotateY(-45deg)',filter:'brightness(.62)'},{transform:'rotateY(-90deg)',filter:'brightness(1)'}],{duration:1150,delay:(back?S.length-1-i:i)*75,easing:'cubic-bezier(.65,0,.25,1)',fill:'both'}).finished)).then(()=>{cur=n;S.forEach((s,i)=>{paint(s.firstChild,cur,i);s.getAnimations().forEach(a=>a.cancel())});busy=false}).catch(()=>{busy=false})};
const next=()=>{clearTimeout(t);if(auto)t=setTimeout(()=>{if(seen(box)&&!document.hidden)go((cur+1)%pics.length);next()},5600)};
ready().then(()=>{build();box.classList.add('set');next()});let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(box.clientWidth!==W||Math.abs(box.clientHeight-H)>120)ready().then(build)},160)});
dots.forEach((d,i)=>d.addEventListener('click',()=>{auto=false;go(i)}));drag(box,{move(){},end(dx){if(Math.abs(dx)>40){auto=false;go((cur+(dx<0?1:pics.length-1))%pics.length)}}});box.style.touchAction='pan-y'});

/* ---------- 4: deck ---------- */
$('[data-deck]').forEach(box=>{let order=$(':scope>a',box);const see=$('.deck .di a')[0],E='cubic-bezier(.22,1,.36,1)';
const rest=k=>k>3?'translateX(-50%) translate(0,26px) scale(.86) rotate(0deg)':'translateX(-50%) translate('+[0,26,-22,8][k]+'px,'+[0,8,14,22][k]+'px) scale('+(1-k*.035)+') rotate('+[0,3.2,-3.6,1.4][k]+'deg)';
const lay=(ms=520)=>{order.forEach((c,k)=>{c.style.zIndex=20-k;c.style.transition=calm?'none':'transform '+ms+'ms '+E+',opacity .3s';c.style.transform=rest(k);c.style.opacity=k>3?0:1;c.tabIndex=k?-1:0;c.style.pointerEvents=k?'none':'';if(k||!seen(box))stop(film(c));else play(film(c))});see.href=order[0].href};
let flying=false;const away=(dir=1,dx=0,speed=0)=>{if(flying)return;const c=order[0];order=[...order.slice(1),c];if(calm)return lay();flying=true;const far=Math.max(box.clientWidth*.9,420);
c.style.transition='none';c.animate([{transform:'translateX(-50%) translate('+dx+'px,0) rotate('+dx*.045+'deg)'},{transform:'translateX(-50%) translate('+dir*far+'px,'+(-20)+'px) rotate('+dir*18+'deg)'}],{duration:C(420-Math.abs(speed)*120,240,420),easing:'cubic-bezier(.3,.6,.5,1)'}).onfinish=()=>{c.style.transform=rest(5);c.style.opacity=0;flying=false;lay()};
order.slice(0,-1).forEach((o,k)=>{o.style.zIndex=20-k;o.style.transition='transform .6s '+E+',opacity .3s';o.style.transform=rest(k);o.style.opacity=k>3?0:1});c.style.zIndex=30};
drag(box,{start:e=>!flying&&order[0].contains(e.target),move(dx){const c=order[0];c.style.transition='none';c.style.transform='translateX(-50%) translate('+dx+'px,'+Math.abs(dx)*.04+'px) rotate('+dx*.045+'deg)'},end(dx,vx){if(Math.abs(dx)>110||Math.abs(vx)>.55)away(Math.sign(Math.abs(vx)>.55?vx:dx)||1,dx,vx);else lay(620)}});
$('.deck [data-next]').forEach(b=>b.addEventListener('click',()=>away(1)));new IntersectionObserver(l=>l[0].isIntersecting?play(film(order[0])):stop(film(order[0])),{threshold:.2}).observe(box);lay(0)});

/* ---------- 5: runway ---------- */
$('[data-run]').forEach(box=>{const stage=$('.rstage',box)[0],ring=$('.rw',box)[0],A=$(':scope>a',ring),N=A.length,step=360/N,lab=$('.rp',box)[0];let R=0,w=0,ang=0,aim=0,cur=-1,held=false,base=0,auto=!calm,t;
const size=()=>{const H=stage.clientHeight,h=H*1.03;w=Math.round(h*(phone()?.52:.56));R=w/2/Math.tan(Math.PI/N);stage.style.setProperty('--w',w+1+'px');stage.style.setProperty('--h',h+'px');stage.style.setProperty('--p',Math.round(R*1.28)+'px');A.forEach((a,i)=>{a.style.transform='rotateY('+-i*step+'deg) translateZ('+-R+'px)'});draw()};
const draw=()=>{ring.style.transform='translateZ('+R*.94+'px) rotateY('+ang.toFixed(3)+'deg)';A.forEach((a,i)=>{const d=Math.abs(((ang-i*step)%360+540)%360-180);a.style.visibility=d<82?'visible':'hidden'});const n=((Math.round(ang/step)%N)+N)%N;if(n!==cur){stop(film(A[cur]));cur=n;A.forEach((a,i)=>{a.tabIndex=i===n?0:-1});const g=$('.tg',A[n])[0];lab.innerHTML=g.innerHTML;lab.href=A[n].href;if(!calm)lab.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:380,easing:'cubic-bezier(.22,1,.36,1)'});if(seen(box))play(film(A[n]))}};
const go=loop(box,dt=>{if(!held){const d=aim-ang;if(Math.abs(d)<.01){ang=aim;draw();return false}ang+=d*(1-Math.exp(-dt*4.6))}draw()});
const turn=n=>{aim=(Math.round(aim/step)+n)*step;if(calm)ang=aim;go()};
const next=()=>{clearTimeout(t);if(auto)t=setTimeout(()=>{if(seen(box)&&!document.hidden)turn(1);next()},4600)};
drag(box,{start(){base=ang;auto=false},move(dx){held=true;ang=base+dx/w*step;go()},end(dx,vx){held=false;aim=Math.round((ang+C(vx,-2.4,2.4)*260/w*step)/step)*step;go()}});
A.forEach((a,i)=>a.addEventListener('click',e=>{if(i!==cur){e.preventDefault();e.stopImmediatePropagation();auto=false;const d=((i*step-aim)%360+540)%360-180;aim+=d;go()}}));
$('[data-turn]',box).forEach(b=>b.addEventListener('click',()=>{auto=false;turn(+b.dataset.turn)}));
box.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();auto=false;turn(d)}});addEventListener('resize',size);size();
if(!calm){ang=-step*2.2;draw()}go();next()});
})();
