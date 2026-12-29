/**
 * ARZ storefront motion and bag.
 *
 * The page has one loop (scenes) driven by scroll: hero cloth, collections, categories, details.
 * Prices, discounts and checkout stay with theme.js: getAutoDiscount() and themeCheckout().
 * Everything still works with reduced motion on, just without the movement.
 */
(() => {
const root=document.getElementById('Arz');if(!root)return;
const $=(q,e=root)=>[...e.querySelectorAll(q)],C=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const still=matchMedia('(prefers-reduced-motion:reduce)'),calm=still.matches,fine=matchMedia('(hover:hover) and (pointer:fine)').matches,off=[];
const on=(t,e,f,o)=>{t.addEventListener(e,f,o);off.push(()=>t.removeEventListener(e,f,o))};
const layer=document.querySelector('.layer');
const el=(tag,cls)=>{const e=document.createElement(tag);e.className=cls;return e};
const lock=(k,yes)=>yes?window.themeLockScroll?.(k):window.themeUnlockScroll?.(k);
root.classList.toggle('live',!calm);

/* scroll scenes share one loop: each returns true while it still has to settle */
const scenes=[];let busy=false,was=0;const E=x=>x*x*(3-2*x),live=()=>root.classList.contains('live');
const loop=now=>{const dt=Math.min(.05,Math.max(.001,(now-was)/1000));was=now;let more=false;if(root.isConnected)for(const f of scenes)more=f(dt,now)||more;if(more)requestAnimationFrame(loop);else busy=false};
const kick=()=>{if(!busy){busy=true;was=performance.now();requestAnimationFrame(loop)}};on(document,'scroll',kick,{capture:true,passive:true});on(window,'resize',kick);
const ease=(v,to,dt)=>{const n=v+(to-v)*(1-Math.exp(-dt*(self.Lenis?15:9)));return Math.abs(to-n)<.0006?to:n};
const foc=i=>getComputedStyle(i).objectPosition.split(' ').map(v=>parseFloat(v)/100);

/* the cloth: folds one photograph over into the next. p 0..1 is how far it has been pulled */
const weave=async(host,pics,plain)=>{let cv;try{
const load=async i=>{const f=await (await fetch(i.currentSrc||i.src)).blob(),m=await createImageBitmap(f),k=1600/Math.max(m.width,m.height);return k<1?createImageBitmap(m,{resizeWidth:Math.round(m.width*k),resizeHeight:Math.round(m.height*k),resizeQuality:'high'}):m};
const maps=await Promise.all(pics.map(load));cv=el('canvas','cloth');cv.setAttribute('aria-hidden','true');const gl=cv.getContext('webgl',{antialias:false,alpha:false});if(!gl)throw 0;
const sh=(k,c)=>{const x=gl.createShader(k);gl.shaderSource(x,c);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(x);return x};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,-a.y)*.5+.5;gl_Position=vec4(a,0.,1.);}'));
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 v;uniform sampler2D uA,uB;uniform vec4 fA,fB,p;
vec3 pic(sampler2D m,vec4 f,vec2 u){float s=max(p.z/f.x,p.w/f.y);vec2 z=f.xy*s;return texture2D(m,(u*p.zw-(p.zw-z)*f.zw)/z).rgb;}
void main(){float x=1.-v.x;float bow=.055*sin(v.y*3.1416)+.012*sin(v.y*11.+p.x*9.);float f=mix(-.32,1.32,p.x)+bow;float e=(x-f)/.12;
float w=exp(-e*e)*smoothstep(0.,.06,p.x)*smoothstep(1.,.94,p.x);float r=cos(e*6.2)*w;vec2 u=v+vec2(r*.017,0.);float k=p.x>0.?smoothstep(.035,-.035,x-f):0.;
gl_FragColor=vec4(mix(pic(uA,fA,u),pic(uB,fB,u),k)*(1.+r*.46)-w*.07,1.);}`));
gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw gl.getProgramInfoLog(pr);gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
const U={};for(const n of['uA','uB','fA','fB','p'])U[n]=gl.getUniformLocation(pr,n);
if(plain){const c=document.createElement('canvas');c.width=c.height=4;const x=c.getContext('2d');x.fillStyle=plain;x.fillRect(0,0,4,4);maps.push(c)}
const tex=maps.map(m=>{const id=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,id);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,m);for(const[k,x]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,x);const o={id,w:m.width,h:m.height};m.close&&m.close();return o});
let F=[],lost=false,lastA=0,lastB=0,lastP=0;const bind=(u,n,k)=>{const x=tex[n],f=F[n]||[.5,.5];gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,x.id);gl.uniform1i(U['u'+k],u);gl.uniform4f(U['f'+k],x.w,x.h,f[0],f[1])};
const draw=(A,B,P)=>{if(lost)return;lastA=A;lastB=B;lastP=P;bind(0,A,'A');bind(1,B,'B');gl.uniform4f(U.p,P,1,cv.width,cv.height);gl.drawArrays(gl.TRIANGLES,0,3)};
const size=()=>{const q=Math.min(1.5,devicePixelRatio||1);cv.width=host.clientWidth*q;cv.height=host.clientHeight*q;F=pics.map(foc);gl.viewport(0,0,cv.width,cv.height);draw(lastA,lastB,lastP)};
on(cv,'webglcontextlost',()=>{lost=true;host.classList.remove('gl')});host.prepend(cv);size();const ro=new ResizeObserver(size);ro.observe(host);off.push(()=>ro.disconnect());host.classList.add('gl');return{draw}}catch(e){cv&&cv.remove();return null}};
/* n stops along a pinned track: which photograph, and how far the cloth is across */
const step=(v,n)=>{const i=Math.min(n-2,Math.floor(v)),q=C((v-i-.08)/.8);return[i,E(q)]};

/* hero: scrolling pulls the cloth */
const hero=$('.hero')[0];
if(hero){
const track=hero.parentNode,slides=$('.slide',hero),dots=$('.dots button',hero),N=slides.length,shown=s=>$('img',s).find(i=>i.offsetWidth)||$('img',s)[0];
let cur=0,v=null,cloth=null,intro=1;root.classList.toggle('dusk',slides[0].classList.contains('night'));
const place=()=>slides.forEach(s=>{const i=shown(s),tall=i.classList.contains('tall-only'),w=hero.clientWidth,h=hero.clientHeight,iw=i.naturalWidth,ih=i.naturalHeight;if(!iw)return;const k=Math.max(w/iw,h/ih),f=foc(i);for(const p of $('.pin',s)){const [x,y]=(tall?p.dataset.t:p.dataset.w||'').split(',').map(Number);if(!x){p.hidden=true;continue}const X=(w-iw*k)*f[0]+x*iw*k,Y=(h-ih*k)*f[1]+y*ih*k;p.hidden=X<24||X>w-24||Y<90||Y>h*.8;p.style.left=X+'px';p.style.top=Y+'px';p.classList.toggle('flip',X>w*.6)}});
const mark=n=>{if(n===cur)return;cur=n;root.classList.toggle('dusk',slides[n].classList.contains('night'));slides.forEach((e,i)=>e.classList.toggle('on',i===n));dots.forEach((e,i)=>e.classList.toggle('on',i===n));$('.pin.open',hero).forEach(p=>p.classList.remove('open'))};
const span=()=>track.offsetHeight-innerHeight*2,top=()=>track.getBoundingClientRect().top+scrollY;
const go=n=>{n=C(n,0,N-1);if(!live())return mark(n);scrollTo({top:top()+span()*n/(N-1),behavior:calm?'auto':'smooth'})};
scenes.push(dt=>{if(!live())return false;const to=C(-track.getBoundingClientRect().top/Math.max(1,span()))*(N-1);if(v===null)v=to;v=ease(v,to,dt);
if(intro<1){intro=Math.min(1,intro+dt/1.7);const q=E(intro);if(cloth)cloth.draw(N,0,q);hero.classList.toggle('pre',q<.45);if(intro<1)return true}
if(N<2)return false;const [i,q]=step(v,N);mark(q>.5?i+1:i);hero.classList.toggle('sweep',q>.02&&q<.98);hero.style.setProperty('--v',(v/(N-1)).toFixed(3));if(cloth)cloth.draw(i,i+1,q);return v!==to});
if(!calm){hero.classList.add('pre');const free=setTimeout(()=>hero.classList.remove('pre'),1600);
weave(hero,slides.map(shown),'#e2d6c4').then(c=>{cloth=c;clearTimeout(free);if(c&&scrollY<40&&hero.classList.contains('pre')){intro=0;c.draw(N,0,0);if(!live()){const t0=performance.now(),f=n=>{const q=C((n-t0)/1700);c.draw(N,0,E(q));if(E(q)>.45)hero.classList.remove('pre');if(q<1&&!live())requestAnimationFrame(f);else intro=Math.max(intro,q)};requestAnimationFrame(f)}}else hero.classList.remove('pre');kick();setTimeout(()=>{if(intro<1){intro=1;hero.classList.remove('pre');kick();if(c&&!live())c.draw(0,1,0)}},3200)})}
$('img',hero).forEach(i=>i.complete||on(i,'load',place));place();on(window,'resize',place);
dots.forEach((e,i)=>on(e,'click',()=>go(i)));
let drag=null;on(hero,'dragstart',e=>e.preventDefault());on(hero,'pointerdown',e=>{if(!e.button&&live()&&!e.target.closest('a,button'))drag={x:e.clientX,y:scrollY,go:0,n:cur,d:0}});
on(hero,'pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x;if(!drag.go&&Math.abs(dx)>8){drag.go=1;hero.setPointerCapture(e.pointerId)}drag.d=dx;if(drag.go)scrollTo({top:C(drag.y-dx/hero.clientWidth*span()/(N-1)*1.2,top(),top()+span()),behavior:'instant'})});
const up=()=>{if(drag&&drag.go)go(drag.n+(Math.abs(drag.d)>60?(drag.d<0?1:-1):0));drag=null};on(hero,'pointerup',up);on(hero,'pointercancel',up);
on(hero,'click',e=>{const p=e.target.closest('.pin>button');if(!p)return;const w=p.parentNode,o=w.classList.contains('open');$('.pin.open',hero).forEach(x=>{x.classList.remove('open');x.firstElementChild.setAttribute('aria-expanded','false')});w.classList.toggle('open',!o);p.setAttribute('aria-expanded',String(!o))})}

/* collections: scrolling unrolls one piece over the last */
const pin=$('.pinc')[0];if(pin){const sets=$('.duo a[data-peek]',pin).map(a=>({im:$('img',a),nm:$('.piece',a)[0],bars:$('.leaf i',a),L:JSON.parse(a.dataset.peek),at:0}));let v=null;
scenes.push(dt=>{if(!live())return false;const r=pin.getBoundingClientRect();if(r.top>innerHeight||r.bottom<-innerHeight)return false;const to=C(-r.top/(r.height-innerHeight));if(v===null)v=to;v=ease(v,to,dt);
sets.forEach((s,k)=>{const n=s.im.length-1,x=C((v-.05-k*.045)/.86)*n;let at=0;const Q=s.im.map((e,i)=>i?E(C((x-i+1)/.8)):1);s.im.forEach((e,i)=>{const q=Q[i],seen=q>0&&!(Q[i+1]>=1);if(e._s!==seen){e._s=seen;e.style.visibility=seen?'visible':'hidden'}if(i&&q!==e._q){e._q=q;e.style.clipPath='inset('+((1-q)*100).toFixed(2)+'% 0 0 0)';e.style.transform='translate3d(0,'+((1-q)*12).toFixed(2)+'%,0)'}if(q>.5)at=i});
if(at!==s.at){s.at=at;s.nm.textContent=at?s.L[at-1]:'';s.bars.forEach((e,i)=>e.classList.toggle('on',i===at))}});return v!==to});
on(window,'load',()=>sets.forEach(s=>s.im.forEach(i=>i.loading='eager')))}

/* categories: scrolling down carries the photographs sideways */
const glide=$('.glide')[0];if(glide){const strip=$('.strip',glide)[0],A=$('a',strip);let v=null;
scenes.push(dt=>{if(!live()){strip.style.transform='';return false}const r=glide.getBoundingClientRect();if(r.top>innerHeight*1.2||r.bottom<-innerHeight)return false;const to=C((-r.top/(r.height-innerHeight)-.03)/.92);if(v===null)v=to;v=ease(v,to,dt);
strip.style.transform='translate3d('+(-v*(strip.scrollWidth-innerWidth)).toFixed(1)+'px,0,0)';for(const a of A){const t=a.getBoundingClientRect();a.style.setProperty('--x',C((t.left+t.width/2-innerWidth/2)/innerWidth,-1,1).toFixed(3))}return v!==to});
A.forEach((a,i)=>on(a,'focus',()=>{if(live()&&a.matches(':focus-visible'))scrollTo({top:glide.getBoundingClientRect().top+scrollY+(glide.offsetHeight-innerHeight)*(.03+.92*i/(A.length-1))})}))}

/* headings, cards, photos and the header follow the scroll */
{const hero=$('.hero')[0],coll=$('.coll')[0],zoom=$('.zoom')[0],sq=$('.sq')[0],say=$('.zoom .say')[0],foot=$('.foot')[0],LINK='.duo a,.ttl,.list .card,.foot .mark,.band,.banner',ONCE='.seq .card,.faq .fold';
let z=null,was=scrollY;
scenes.push(dt=>{if(!live())return false;const vh=innerHeight,top=scrollY;
if(Math.abs(top-was)>6){root.classList.toggle('down',top>was&&top>160);was=top}root.classList.toggle('past',top>140);
let more=false;if(zoom){const r=zoom.getBoundingClientRect(),Z=C(C(-r.top/(r.height-vh))/.37);if(z===null)z=Z;z=ease(z,Z,dt);more=z!==Z;const q=E(C(z/.72));sq.style.setProperty('--z',(3.1-2.1*q).toFixed(3));sq.parentNode.style.setProperty('--k',z>.72?1:0);say.style.setProperty('--e',E(C((z-.6)/.25)).toFixed(3))}
if(hero&&coll)hero.style.setProperty('--h',C(1-coll.getBoundingClientRect().top/vh).toFixed(3));
for(const e of $(LINK)){const t=e.getBoundingClientRect();if(t.top>vh*1.6||t.bottom<-vh)continue;const d=t.left/innerWidth*.22;e.style.setProperty('--e',E(C((vh-t.top)/(vh*.62)-(e.matches('.ttl')?0:d))).toFixed(3));e.style.setProperty('--y',C((vh-t.top)/(vh+t.height)).toFixed(3))}
for(const e of $(ONCE))if(!e.dataset.in){const t=e.getBoundingClientRect();if(t.height&&t.top<vh*.94)e.dataset.in=1}
return more})}

/* a tailor's glass over the cloth */
const glass=(box,pic,k)=>{const g=el('div','glass');layer.append(g);let held=false;const move=e=>{const i=pic();if(!i||e.target.closest('a,button,.say')){g.classList.remove('on');return}const r=i.getBoundingClientRect(),b=box.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom){g.classList.remove('on');return}
const s=getComputedStyle(i),nw=i.naturalWidth,nh=i.naturalHeight,c=Math.max(r.width/nw,r.height/nh),W=nw*c,H=nh*c,p=s.objectPosition.split(' ').map(v=>parseFloat(v)/100),ox=r.left+(r.width-W)*p[0],oy=r.top+(r.height-H)*p[1],R=g.offsetWidth/2,lift=e.pointerType==='mouse'?0:R*1.15;
g.style.backgroundImage='url("'+(i.currentSrc||i.src)+'")';g.style.backgroundSize=W*k+'px '+H*k+'px';g.style.backgroundPosition=(R-(e.clientX-ox)*k)+'px '+(R-(e.clientY-oy)*k)+'px';g.style.transform='translate('+(e.clientX-R)+'px,'+(e.clientY-R-lift)+'px)';g.classList.add('on');box.classList.add('used')};
on(box,'pointermove',e=>{if(e.pointerType==='mouse'?!e.buttons:held)move(e)});on(box,'pointerleave',()=>g.classList.remove('on'));
let t=0;on(box,'pointerdown',e=>{if(e.pointerType==='mouse')return;t=setTimeout(()=>{held=true;move(e)},220)});on(box,'touchmove',e=>{if(held)e.preventDefault();else clearTimeout(t)},{passive:false});
const end=()=>{clearTimeout(t);held=false;g.classList.remove('on')};on(box,'pointerup',end);on(box,'pointercancel',end);on(window,'scroll',()=>{if(!held)g.classList.remove('on')},{passive:true});on(box,'contextmenu',e=>{if(held)e.preventDefault()})};
const zoom=$('.zoom .stick')[0];
if(zoom){const track=zoom.parentNode,im=$('.sq img',zoom),tabs=$('.picks2 button',zoom),h=$('h3',zoom)[0],p=$('.say p',zoom)[0],N=im.length,A=.4,B=.97;let cur=0,v=null,cloth=null,asked=false;
const mark=i=>{if(i===cur)return;cur=i;const b=tabs[i];im.forEach((e,j)=>e.classList.toggle('on',i===j));tabs.forEach((e,j)=>e.setAttribute('aria-pressed',String(i===j)));h.textContent=b.dataset.n;p.textContent=b.dataset.d;$('.say .btn',zoom)[0].href=b.dataset.u;h.animate&&!calm&&[h,p].forEach(e=>e.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:700,easing:'cubic-bezier(.22,1,.36,1)'}))};
scenes.push(dt=>{if(!live())return false;const r=track.getBoundingClientRect(),vh=innerHeight;if(r.top>vh*2.5||r.bottom<-vh)return false;if(!asked&&!calm){asked=true;weave(zoom,im).then(c=>{cloth=c;kick()})}
const to=C((C(-r.top/(r.height-vh))-A)/(B-A))*(N-1);if(v===null)v=to;v=ease(v,to,dt);const [i,q]=step(v,N);mark(q>.5?i+1:i);zoom.classList.toggle('woven',!!cloth&&v>0);if(cloth&&v>0)cloth.draw(i,i+1,q);return v!==to});
tabs.forEach((b,i)=>on(b,'click',()=>{if(!live())return mark(i);const y=track.getBoundingClientRect().top+scrollY,L=track.offsetHeight-innerHeight;scrollTo({top:y+L*(i?A+(B-A)*i/(N-1):A-.02),behavior:calm?'auto':'smooth'})}));
glass(zoom,()=>im[cur],2.4)}
const reel=$('.reel')[0];if(reel&&fine)glass(reel.parentNode,()=>$('img',reel.children[Math.round(reel.scrollLeft/reel.clientWidth)])[0],1.9);

/* footer: a window onto the studio passes across the letters */
const big=$('.foot .mark')[0],hole=big&&$('.hole',big)[0];if(hole)scenes.push(()=>{if(!live())return false;const r=big.getBoundingClientRect(),q=C((innerHeight*1.02-r.top)/(r.height+innerHeight*.12));hole.setAttribute('cx',(-60+q*300).toFixed(1));hole.setAttribute('r',(Math.sin(q*Math.PI*.8)*74).toFixed(1));return false});

/* a dialog that keeps the keyboard inside and gives focus back */
const sheet=(box,key)=>{let back=null;const isOpen=()=>box.classList.contains('open');
const open=()=>{if(isOpen())return;back=document.activeElement;box.inert=false;box.classList.add('open');lock(key,true);$('button,a[href]',box)[0]?.focus({preventScroll:true})};
const shut=()=>{if(!isOpen())return;box.classList.remove('open');box.inert=true;lock(key,false);back?.focus?.({preventScroll:true})};
on(document,'keydown',e=>{if(!isOpen())return;if(e.key==='Escape')shut();if(e.key==='Tab'){const f=$('button:not([disabled]),a[href]',box).filter(x=>x.offsetParent),a=document.activeElement;if(e.shiftKey&&a===f[0]){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&a===f.at(-1)){e.preventDefault();f[0].focus()}}});
return{open,shut}};

const menuBox=document.getElementById('ArzMenu');
if(menuBox){const menu=sheet(menuBox,'arz-menu');on(root,'click',e=>{if(e.metaKey||e.ctrlKey)return;if(e.target.closest('[data-menu]')){e.preventDefault();menu.open()}else if(e.target.closest('[data-menu-close]'))menu.shut()})}

/* bag: always painted from Shopify's own cart, never from our own copy */
const bagBox=document.getElementById('ArzBag'),bag=sheet(bagBox,'arz-bag'),R=window.routes,FREE=+bagBox.dataset.free;
const money=c=>window.themeFormatMoney(c).replace(/[.,]00(?=\D*$)/,'');
const save=i=>window.getAutoDiscount?window.getAutoDiscount(i.product_title).amount*i.quantity:0;
const price=i=>{const cut=save(i);return cut?Math.max(0,i.original_line_price-cut):i.final_line_price};
const nice=s=>{const n=s.split(' | ')[0].trim().toLowerCase();return n.charAt(0).toUpperCase()+n.slice(1)};
const oops=$('.oops',bagBox)[0],bags=[bagBox,...$('[data-bagpage]')];let cart=null,busyBag=false;
const say2=(box,msg)=>{box.textContent=msg;box.hidden=!msg};
const api=async(url,body)=>{const r=await fetch(url+'.js',body?{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(body)}:{headers:{Accept:'application/json'}});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.description||j.message||'Something went wrong. Please try again.');return j};
const button=(cls,label,text,data)=>{const b=el('button',cls);b.type='button';b.setAttribute('aria-label',label);b.textContent=text;Object.assign(b.dataset,data);return b};
const paint=c=>{cart=c;document.querySelectorAll('[data-cart-count]').forEach(e=>{e.textContent=c.item_count});$('[data-bag]').forEach(e=>e.setAttribute('aria-label','Bag, '+c.item_count+(c.item_count===1?' item':' items')));
for(const b of bags)fill(b,c)};
const fill=(b0,c)=>{const goods=$('.goods',b0)[0],sum=$('.sum',b0)[0];goods.replaceChildren(...c.items.map((i,k)=>{const row=el('div','item'),ph=el('a','ph'),info=el('div',''),r=el('div','r'),n=el('a',''),p=el('span','num'),q=el('div','qty'),x=el('span','num');ph.href=n.href=i.url;ph.tabIndex=-1;
if(i.image){const m=new Image();m.alt='';const u=new URL(i.image,location.href);u.searchParams.set('width','300');m.src=u;ph.append(m)}
n.textContent=nice(i.product_title);if(save(i)){const s=el('s','');s.textContent=money(i.original_line_price);p.append(s,' ')}p.append(money(price(i)));r.append(n,p);info.append(r);
if(i.variant_title){const v=el('p','soft');v.textContent=(i.options_with_values?.[0]?.name||'Size')+' '+i.variant_title;info.append(v)}
x.textContent=i.quantity;q.append(button('','One fewer '+nice(i.product_title),'\u2013',{do:'less',line:k+1}),x,button('','One more '+nice(i.product_title),'+',{do:'plus',line:k+1}));info.append(q);row.append(ph,info);return row}));
if(!c.items.length){const e=el('p','soft empty');e.textContent='Your bag is empty.';goods.append(e)}
sum.hidden=!c.items.length;const t=c.items.reduce((a,i)=>a+price(i),0);$('.total',sum)[0].textContent=money(t);$('.note2',sum)[0].textContent=t>FREE?'Your order ships free.':'Spend over '+money(FREE)+' for free shipping.';requestAnimationFrame(()=>{$('.ship i',sum)[0].style.transform='scaleX('+Math.min(1,t/FREE)+')'})};
const refresh=async()=>paint(await api(R.cart_url));
const fly=(img,then)=>{const to=$('[data-bag]')[0];if(calm||!img||!to)return then();const a=img.getBoundingClientRect(),b=to.getBoundingClientRect(),f=new Image();f.src=img.currentSrc||img.src;f.className='fly';f.style.cssText='left:'+a.left+'px;top:'+a.top+'px;width:'+a.width+'px;height:'+a.height+'px';layer.append(f);
const y=Math.max(10,b.top);f.animate([{transform:'none',opacity:1},{transform:'translate('+(b.left-a.left-a.width*.32)+'px,'+(y-a.top-a.height*.36)+'px) scale(.3) rotate(-5deg)',opacity:1,offset:.75},{transform:'translate('+(b.left+b.width/2-a.left-a.width/2)+'px,'+(y+b.height/2-a.top-a.height/2)+'px) scale(.03)',opacity:.3}],{duration:900,easing:'cubic-bezier(.5,.05,.2,1)'}).onfinish=()=>{f.remove();then()}};
/* adds first, then celebrates: the photo only flies once Shopify has said yes */
const add=async(body,img)=>{await api(R.cart_add_url,body);root.classList.remove('down');await refresh();fly(img,bag.open)};
on(root,'click',e=>{if(e.metaKey||e.ctrlKey)return;if(e.target.closest('[data-bag]')){e.preventDefault();say2(oops,'');bag.open();refresh().catch(x=>say2(oops,x.message))}});
for(const box of bags)on(box,'click',async e=>{const oops=$('.oops',box)[0];if(e.target.classList.contains('veil'))return bag.shut();const b=e.target.closest('[data-do]');if(!b)return;const k=b.dataset.do;if(k==='shut')return bag.shut();if(k==='pay'){e.preventDefault();b.textContent='One moment';return window.themeCheckout()}
if(busyBag)return;busyBag=true;say2(oops,'');const line=+b.dataset.line,want=cart.items[line-1].quantity+(k==='plus'?1:-1);
try{paint(await api(R.cart_change_url,{line,quantity:want}));if(k==='plus'&&cart.items[line-1]&&cart.items[line-1].quantity<want)say2(oops,'That is all we have left in this size.')}catch(x){say2(oops,x.message);refresh().catch(()=>{})}busyBag=false;($('[data-do="'+k+'"][data-line="'+line+'"]',box)[0]||$('.x,.link',box)[0]).focus({preventScroll:true})});
window.openCartDrawer=bag.open;window.closeCartDrawer=bag.shut;window.updateCartDrawer=c=>c&&c.items&&'item_count'in c?paint(c):refresh();
refresh().catch(()=>{});
on(window,'pageshow',e=>{if(e.persisted)refresh().catch(()=>{})});

/* quick add on cards */
const closeCards=()=>$('.card.pick').forEach(c=>{c.classList.remove('pick');$('.szs',c)[0].inert=true;$('.add',c)[0].setAttribute('aria-expanded','false')});
on(root,'click',async e=>{const card=e.target.closest('.card'),plus=e.target.closest('.add'),size=e.target.closest('.szs button');if(!card||!(plus||size))return;
if(plus&&!plus.dataset.variant){const was=card.classList.contains('pick');closeCards();if(!was){card.classList.add('pick');$('.szs',card)[0].inert=false;plus.setAttribute('aria-expanded','true')}return}
const b=size||plus;if(b.disabled||b.dataset.wait)return;b.dataset.wait=1;try{await add({id:+b.dataset.variant,quantity:1},$('.ph img',card)[0]);closeCards()}catch(x){say2(oops,x.message);bag.open()}delete b.dataset.wait});

/* load more on the home page */
on(root,'click',e=>{const b=e.target.closest('[data-load]');if(!b)return;const list=b.closest('.list'),next=$('.card',list)[9];list.dataset.more='1';$('a',next)[0]?.focus({preventScroll:true});kick()});

/* product page */
const page=$('[data-product]')[0];
if(page){const info=JSON.parse(document.getElementById('ArzProduct').textContent),form=document.getElementById('ProductForm'),id=form.elements.id,groups=$('.sizes',form),ctas=$('[data-cta]',page),bad=$('.oops',form)[0],picked=groups.map(()=>null);
const label=()=>{const v=id.value&&info.variants.find(x=>x.id==id.value);ctas.forEach(b=>{if(b.disabled)return;b.textContent=v?'Add to bag':picked.every(Boolean)?'Sold out':'Choose a size'})};
const pick=(g,b)=>{const all=$('button',groups[g]);all.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));picked[g]=b.dataset.value;groups[g].style.setProperty('--i',all.indexOf(b));groups[g].classList.add('set');$('[data-chosen]',form)[g].textContent=b.dataset.value;say2(bad,'');
const v=picked.every(Boolean)&&info.variants.find(x=>x.available&&x.options.every((o,k)=>o===picked[k]));id.value=v?v.id:'';label()};
groups.forEach((g,k)=>{on(g,'click',e=>{const b=e.target.closest('button');if(b&&!b.disabled)pick(k,b)});const free=$('button:not([disabled])',g);if($('button',g).length===1&&free.length===1)pick(k,free[0])});
const ask=()=>{const g=groups.find((_,k)=>!picked[k])||groups[0];g.classList.remove('ask');void g.offsetWidth;g.classList.add('ask');g.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'});$('button:not([disabled])',g)[0]?.focus({preventScroll:true})};
let wait=false;on(form,'submit',async e=>{e.preventDefault();if(wait)return;if(!id.value)return groups.length&&ask();
if(info.prepay&&!window.__prepayConfirmed&&window.openPrepayPopup)return window.openPrepayPopup();window.__prepayConfirmed=false;
wait=true;ctas.forEach(b=>{b.textContent='Adding'});const properties={};new FormData(form).forEach((v,k)=>{const m=k.match(/^properties\[(.+)\]$/);if(m)properties[m[1]]=v});
try{await add({id:+id.value,quantity:1,properties},$('.reel img',page)[0])}catch(x){say2(bad,x.message)}wait=false;label()});
$('[data-chart]',form).forEach(b=>on(b,'click',()=>{const c=$('.chart',form)[0],o=c.dataset.open!=='true';c.dataset.open=String(o);b.setAttribute('aria-expanded',String(o))}));
$('[data-unit]',form).forEach(b=>on(b,'click',()=>{const cm=b.textContent==='Inches';b.textContent=cm?'Cm':'Inches';$('td[data-in]',form).forEach(t=>{t.textContent=cm?Math.round(parseFloat(t.dataset.in)*2.54*2)/2:t.dataset.in})}));
const slides=[...reel.children],n=slides.length,at=()=>Math.round(reel.scrollLeft/reel.clientWidth),to=i=>reel.scrollTo({left:((i+n)%n)*reel.clientWidth,behavior:calm?'auto':'smooth'}),bt=$('.arrows button',page);
if(bt.length){on(bt[0],'click',()=>to(at()-1));on(bt[1],'click',()=>to(at()+1))}on(reel,'keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();to(at()+d)}});
const seen=()=>{const k=at(),c=$('.count',page)[0];if(c)c.textContent=(k+1)+' / '+n;slides.forEach((s,i)=>{const v=$('video',s)[0];if(!v)return;if(i===k){if(!v.src&&v.dataset.src)v.src=v.dataset.src;v.play().catch(()=>{})}else v.pause()})};on(reel,'scroll',seen,{passive:true});
const acts=$('.acts',page)[0],foot=$('.foot')[0];if(live())scenes.push(()=>{root.classList.toggle('buy',acts.getBoundingClientRect().bottom<0&&foot.getBoundingClientRect().top>innerHeight);return false});label()}

/* smooth wheel on computers; the page never waits for it */
if(fine&&!calm&&!window.Shopify?.designMode){const s=document.createElement('script');s.src=layer.dataset.lenis;s.onload=()=>{const l=new Lenis({autoRaf:true,lerp:.085,wheelMultiplier:.95,allowNestedScroll:true,prevent:n=>n.closest?.('.layer,.menux')});document.addEventListener('theme:overlay',e=>e.detail.open?l.stop():l.start())};document.head.append(s)}
if(window.Shopify?.designMode)document.addEventListener('shopify:section:load',()=>location.reload());
kick();
})();
