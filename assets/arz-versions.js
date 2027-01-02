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
/* only the film nearest the middle of the screen plays: several at once halve the frame rate */
const autos=$('[data-auto]').filter(film);let now=null,due=0;
const choose=()=>{due=0;const r=$('[data-reel]')[0],b=r&&r.getBoundingClientRect();let best=null,d=1e9;if(!(b&&b.bottom>innerHeight*.35))for(const e of autos){const q=e.getBoundingClientRect();if(q.bottom<40||q.top>innerHeight-40)continue;const x=Math.abs(q.top+q.height/2-innerHeight/2)+q.left/50;if(x<d){d=x;best=e}}if(best!==now){stop(film(now));now=best;play(film(best))}};
if(!calm&&autos.length){const ask=()=>{if(!due)due=setTimeout(choose,160)};addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);ask();
if(fine)autos.forEach(e=>e.addEventListener('pointerenter',()=>{if(e!==now){stop(film(now));now=e;play(film(e))}}))}
/* cards: the man in the photo starts to move when you point at him */
if(fine&&!calm)$('.card .ph[data-clip]').forEach(ph=>{const card=ph.closest('.card');ph.classList.add('film');let m,t;
card.addEventListener('pointerenter',()=>{t=setTimeout(()=>{if(!m){m=document.createElement('video');m.className='hov';m.muted=m.loop=m.playsInline=true;m.setAttribute('aria-hidden','true');m.src=ph.dataset.clip;m.addEventListener('playing',()=>m.classList.add('go'));ph.append(m)}play(m)},90)});
card.addEventListener('pointerleave',()=>{clearTimeout(t);if(m){m.classList.remove('go');setTimeout(()=>{if(!m.classList.contains('go'))m.pause()},450)}})});

/* ---------- staying inside a version while you browse ---------- */
const keep=a=>{const u=new URL(a.href,location.href);if(u.origin!==location.origin||u.searchParams.has('view')||!/^\/($|collections\/|products\/)/.test(u.pathname))return;u.searchParams.set('view',v);a.href=u.href};
for(const e of ['pointerdown','focusin','click'])document.addEventListener(e,x=>{const a=x.target.closest&&x.target.closest('a[href]');if(a&&!a.closest('.vbar'))keep(a)},true);
/* the photo you press becomes the product page's first photo */
document.addEventListener('click',e=>{const a=e.target.closest('a[href*="/products/"]');if(!a||calm)return;const ph=a.querySelector('.man')||a.querySelector('.ph');$('.reel>div').forEach(d=>{d.style.viewTransitionName='none'});if(ph)ph.style.viewTransitionName='piece'});
addEventListener('pageshow',e=>{if(e.persisted)$('.ph,.man').forEach(p=>{p.style.viewTransitionName=''})});

/* ---------- 1: the grid changes size and every photo glides to its new place ---------- */
$('.dens').forEach(d=>{const g=$('.g1')[0];d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const cards=[...g.children],was=cards.map(c=>c.getBoundingClientRect());
g.dataset.c=b.dataset.cols;if(!phone())g.style.setProperty('--c',b.dataset.cols);else g.style.removeProperty('--c');$('button',d).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));if(calm)return;
cards.forEach((c,i)=>{const a=was[i],n=c.getBoundingClientRect();if((a.bottom<-200||a.top>innerHeight+200)&&(n.bottom<-200||n.top>innerHeight+200))return;c.animate([{transformOrigin:'0 0',transform:'translate('+(a.left-n.left)+'px,'+(a.top-n.top)+'px) scale('+a.width/n.width+')'},{transformOrigin:'0 0',transform:'none'}],{duration:620,easing:'cubic-bezier(.22,1,.36,1)'})})})});

/* ---------- 2: the book ---------- */
$('[data-book]').forEach(box=>{const S=$('.sp',box),btn=$('.bkb button');let at=0,busy=false;const pg=(s,k)=>$('.pg.'+k,s)[0],T={duration:520,fill:'both'},IN='cubic-bezier(.5,0,.9,.5)',OUT='cubic-bezier(.15,.6,.3,1)';
const turn=async d=>{if(busy)return;const n=(at+d+S.length)%S.length,a=S[at],b=S[n];if(calm){a.classList.remove('on');b.classList.add('on');at=n;return}
busy=true;const one=phone(),off=one?'l':d>0?'r':'l',onto=one?'l':d>0?'l':'r',deg=d>0?-90:90,runs=[];b.classList.add('mv');b.style.zIndex=1;a.style.zIndex=2;
const go=(e,k,o)=>{const r=e.animate(k,{...T,...o});runs.push(r);return r.finished};
if(one){await go(pg(a,'l'),[{transform:'rotateY(0)',filter:'brightness(1)'},{transform:'rotateY('+(d>0?-96:96)+'deg)',filter:'brightness(.5)'}],{duration:620,easing:IN})}
else{/* the far page waits underneath, the near page swings over the spine and lands as the next one */
pg(b,onto).style.visibility='hidden';await go(pg(a,off),[{transform:'rotateY(0)',filter:'brightness(1)'},{transform:'rotateY('+deg+'deg)',filter:'brightness(.55)'}],{easing:IN});
b.style.zIndex=3;pg(b,onto).style.visibility='';await go(pg(b,onto),[{transform:'rotateY('+-deg+'deg)',filter:'brightness(.55)'},{transform:'rotateY(0)',filter:'brightness(1)'}],{easing:OUT})}
a.classList.remove('on');b.classList.add('on');b.classList.remove('mv');a.style.zIndex=b.style.zIndex='';runs.forEach(r=>r.cancel());at=n;busy=false};
btn.forEach(b=>b.addEventListener('click',()=>turn(+b.dataset.page)));let x=null;box.style.touchAction='pan-y';box.addEventListener('touchstart',e=>{x=e.touches[0].clientX},{passive:true});box.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-x;if(Math.abs(d)>45)turn(d<0?1:-1)})});

/* ---------- 4: one reel, six men ---------- */
$('[data-reel]').forEach(box=>{const m=film(box),B=$('.seg4 button',box),a=$('.cap4 a',box)[0];let cur=0,on=false;
const show=i=>{cur=i;a.textContent=$('span',B[i])[0].textContent;a.href=B[i].dataset.url};
const tick=()=>{if(!on)return;const t=m.currentTime,i=B.findIndex(b=>t>=+b.dataset.from&&t<+b.dataset.to);if(i>=0&&i!==cur)show(i);B.forEach((b,k)=>b.style.setProperty('--p',k<cur?1:k>cur?0:C((t-b.dataset.from)/(b.dataset.to-b.dataset.from))));requestAnimationFrame(tick)};
B.forEach((b,i)=>b.addEventListener('click',()=>{if(!m.src)m.src=m.dataset.src;const go=()=>{m.currentTime=+b.dataset.from+.02;show(i);B.forEach((x,k)=>x.style.setProperty('--p',k<i?1:0))};m.readyState?go():m.addEventListener('loadedmetadata',go,{once:true})}));
new IntersectionObserver(l=>{const yes=l[0].isIntersecting;if(yes){play(m);if(!on){on=true;tick()}}else{stop(m);on=false}}).observe(box)});

/* ---------- 5: touch a cloth and it turns into the man wearing it ---------- */
$('[data-mosaic]').forEach(box=>{const pane=$('.turn',box)[0],h=$('h2',pane)[0],p=$('p',pane)[0],go=$('.tx5 a',pane)[0],back=$('[data-back]',pane)[0];let from=null,run=0;
const pic=src=>{const i=new Image();i.src=src;i.alt='';return i},E=x=>x*x*(3-2*x);
const sweep=(draw,a,b,ms,id)=>new Promise(r=>{const t0=performance.now(),f=n=>{if(id!==run)return r();const q=C((n-t0)/ms);draw(a+(b-a)*E(q));q<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)});
const clear=()=>$(':scope>:is(img,canvas,video)',pane).forEach(x=>x.remove());
const open=async b=>{const id=++run;from=b;const tile=b.getBoundingClientRect(),all=box.getBoundingClientRect(),worn=$('.wn :is(img,video)',b)[0],cloth=pic($('.ph img',b)[0].currentSrc||$('.ph img',b)[0].src),man=pic(worn.poster||worn.currentSrc||worn.src);
clear();pane.style.setProperty('--c',b.dataset.c);h.textContent=$('.t5 b',b)[0].textContent;p.textContent=$('.t5 .num',b)[0].textContent;go.href=b.dataset.url;cloth.style.objectPosition='50% 50%';man.style.opacity=0;pane.prepend(man,cloth);pane.hidden=false;pane.classList.remove('in');
if(calm){cloth.remove();man.style.opacity=1}else{
await pane.animate([{clipPath:'inset('+(tile.top-all.top)+'px '+(all.right-tile.right)+'px '+(all.bottom-tile.bottom)+'px '+(tile.left-all.left)+'px)'},{clipPath:'inset(0)'}],{duration:620,easing:'cubic-bezier(.22,1,.36,1)'}).finished.catch(()=>{});if(id!==run)return;
await Promise.all([cloth,man].map(i=>i.decode().catch(()=>{})));const w=window.ArzWeave&&await window.ArzWeave(pane,[cloth,man]);if(id!==run)return;
if(w){w.draw(0,0,0);cloth.style.opacity=0;pane.classList.add('in');await sweep(q=>w.draw(0,1,q),0,1,1500,id);if(id!==run)return;man.style.opacity=1;$('canvas',pane).forEach(c=>c.remove())}else{man.style.opacity=1;cloth.remove()}}
pane.classList.add('in');if(worn.dataset&&worn.dataset.src&&!calm){const m=document.createElement('video');m.muted=m.loop=m.playsInline=true;m.src=worn.dataset.src;m.style.cssText='position:absolute;inset:0;opacity:0;transition:opacity .5s';m.addEventListener('playing',()=>{m.style.opacity=1});man.after(m);m.play().catch(()=>{})}
back.focus({preventScroll:true})};
const close=async()=>{if(pane.hidden)return;run++;pane.classList.remove('in');if(!calm)await pane.animate([{opacity:1},{opacity:0}],{duration:260}).finished.catch(()=>{});pane.hidden=true;clear();if(from)from.focus({preventScroll:true})};
$('.sw',box).forEach(b=>b.addEventListener('click',()=>open(b)));back.addEventListener('click',close);box.addEventListener('keydown',e=>{if(e.key==='Escape')close()})});
/* no mouse to point with: the cloth in the middle of the screen opens by itself */
if(v==='v5'&&!fine){const io=new IntersectionObserver(l=>l.forEach(x=>x.target.classList.toggle('on',x.isIntersecting)),{rootMargin:'-30% 0px -34% 0px'});$('.c5').forEach(c=>io.observe(c))}
})();
