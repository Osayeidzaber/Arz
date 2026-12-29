/** Tailoring request: same fields and services as the old form (Web3Forms email, ImgBB upload, Discord note). */
(() => {
const form=document.getElementById('TailorForm');if(!form)return;
const box=form.closest('.tailor'),bar=box.querySelector('.ship i'),oops=form.querySelector('.oops'),send=form.querySelector('[type=submit]'),file=form.querySelector('[type=file]'),note=form.querySelector('[data-file]');
let step=1,imageUrl='',upload=null;
const say=m=>{oops.textContent=m;oops.hidden=!m};
const go=n=>{step=n;box.dataset.step=n;bar.style.transform='scaleX('+Math.min(1,n/3)+')';say('');const t=box.querySelector('.st'+n);(t.querySelector('input:not([hidden]),a')||t).focus({preventScroll:true});box.querySelector('.form').scrollIntoView({block:'nearest'})};
const f=n=>form.elements[n],text=n=>f(n).value.trim();
const check=()=>{for(const [n,m] of [['name','Please add your name.'],['phone','Please add your phone number.'],['email','Please add your email.']])if(!text(n)||!f(n).checkValidity()){say(n==='email'&&text(n)?'That email does not look right.':m);f(n).setAttribute('aria-invalid','true');f(n).focus();return false}else f(n).removeAttribute('aria-invalid');return true};
bar.style.transform='scaleX(.3333)';
form.addEventListener('click',e=>{if(e.target.closest('[data-next]')){if(step>1||check())go(step+1)}else if(e.target.closest('[data-back]'))go(step-1)});
form.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input')&&step<3){e.preventDefault();if(step>1||check())go(step+1)}});
file.addEventListener('change',()=>{const x=file.files[0];imageUrl='';upload=null;note.textContent='';if(!x)return;if(x.size>10*1024*1024){file.value='';note.textContent='That file is over 10MB. Please choose a smaller one.';return}
form.querySelectorAll('[name=design]').forEach(r=>{r.checked=false});note.textContent=x.name;if(!form.dataset.upload||!x.type.startsWith('image/'))return;note.textContent='Uploading '+x.name;
const d=new FormData();d.append('image',x);d.append('key',form.dataset.upload);upload=fetch('https://api.imgbb.com/1/upload',{method:'POST',body:d}).then(r=>r.json()).then(j=>{if(!j.success)throw 0;imageUrl=j.data.url;note.textContent=x.name+' is ready'}).catch(()=>{note.textContent=x.name+' could not be uploaded. Send the request and we will ask you for it.'})});
form.addEventListener('change',e=>{if(e.target.name==='design'){file.value='';imageUrl='';upload=null;note.textContent=''}});
form.addEventListener('submit',async e=>{e.preventDefault();if(step<3)return;if(f('botcheck').checked)return;const picked=form.querySelector('[name=design]:checked'),own=file.files[0];if(!picked&&!own)return say('Please choose a design or upload your own.');
send.disabled=true;send.textContent='Sending';say('');try{if(upload)await upload;
const own4=['chest','length','shoulder','sleeve'].map(k=>text('measurement_'+k)),size=own4.some(Boolean)?`Custom: Chest ${own4[0]||'-'}" / Length ${own4[1]||'-'}" / Shoulder ${own4[2]||'-'}" / Sleeve ${own4[3]||'-'}"`:'Standard: '+(form.querySelector('[name=size]:checked')?.value||'-');
const design=picked?'Catalog Selection: '+picked.value:'Custom Upload: '+own.name,d=new FormData(),row={access_key:form.dataset.key,subject:'New Custom Order - ARZ',from_name:'ARZ Custom Orders',name:text('name'),email:text('email'),phone:text('phone'),location:text('location')||'-',message:text('message')||'-',size,design};
for(const k in row)d.append(k,row[k]);if(imageUrl)d.append('design_image_url',imageUrl);
const j=await (await fetch('https://api.web3forms.com/submit',{method:'POST',body:d})).json();if(!j.success)throw new Error(j.message||'');
if(form.dataset.hook)fetch(form.dataset.hook,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({embeds:[{title:'New Custom Order Request',color:12497525,fields:[['Name',row.name,1],['Email',row.email,1],['Phone',row.phone,1],['Location',row.location,1],['Size',size],['Design',design+(imageUrl?'\n**Image:** '+imageUrl:'')],['Message',row.message]].map(([name,value,inline])=>({name,value,inline:!!inline})),timestamp:new Date().toISOString(),...(imageUrl?{image:{url:imageUrl}}:{})}]})}).catch(()=>{});
form.hidden=true;go(4)}catch(x){say((x&&x.message)||'We could not send your request. Please try again.')}send.disabled=false;send.textContent='Send request'});
})();
