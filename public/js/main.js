(()=>{
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,FINE=matchMedia('(hover:hover) and (pointer:fine)').matches,MOBILE=matchMedia('(max-width:767px)').matches;
gsap.registerPlugin(ScrollTrigger);
let lenis=null,menuOpen=false;
if(!RM&&!MOBILE){lenis=new Lenis({lerp:.1});lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0);lenis.stop()}

/* ---------- helpers ---------- */
function split(el){const t=el.textContent.trim();el.setAttribute('aria-label',t);
 el.innerHTML=t.split(' ').map(w=>`<span class="mask" style="display:inline-block;margin-inline-end:.25em" aria-hidden="true">${[...w].map(c=>`<span class="ch">${c}</span>`).join('')}</span>`).join('');
 el.lastElementChild.classList.add('g');return $$('.ch',el)}
function toast(m){const d=document.createElement('div');d.className='toast';d.textContent=m;$('#toast').append(d);setTimeout(()=>gsap.to(d,{opacity:0,x:40,duration:.4,onComplete:()=>d.remove()}),3500)}
const ox=()=>document.dir==='rtl'?'40px':'calc(100% - 40px)';

/* ---------- i18n ---------- */
const D={
 en:{n1:'Services',n2:'Clients',n3:'Team',mContact:'Contact',cta:'Start my project',b1:'Start my project',b2:'Message us on WhatsApp',h1:'Where ideas become identity',hsub:'We turn your social media into clients. Ads, content, branding and video, by a team in Sétif.',
  mqSoc:'Social media',mqBrand:'Branding',mqVid:'Video',mqCont:'Content',mqAds:'Ads',
  mani:'We are not here to impress. We are here to connect. One bold idea is enough to stand out from the crowd.',
  srvTitle:'What we <span class="g">do</span>',srv1t:'Social media',srv1d:'A clear plan and a steady rhythm so your page works for you.',srv2t:'Branding',srv2d:'Identities that look like no other.',srv3t:'Video',srv3d:'Shooting and editing videos that hold attention.',srv4t:'Copywriting',srv4d:'Words that sell, not just fill space.',srv5t:'Advertising (Ads)',srv5d:'From the first click to the message received.',
  cliTitle:'They already <span class="g">stand out</span>',cli1d:'Language school',cli2d:'Wholesale perfumed oils',cli3d:'Stationery, Sétif',cli4d:'Coffee, brunch &amp; bakery',cli5d:'Chocolate trade show',cli6d:'Airport delivery',
  parTitle:'Brands we <span class="g">worked with</span>',
  metTitle:'Our <span class="g">method</span>',st1t:'Diagnosis',st1d:'We understand your business, your audience, your competition.',st2t:'Strategy',st2d:'A clear plan that sells, not just content.',st3t:'Production',st3d:'Photo, video, design and copy by the same team.',st4t:'Results',st4d:'We measure, we adjust, we grow.',
  stat1:'clients accompanied',stat2:'services under one roof',stat3:'experts in the team',stat4:'languages: AR, EN',
  tt:'One team, from idea to <span class="g">publication</span>',namePh:'First Last',role1:'Photographer',role2:'Designer',role3:'On-camera talent',role4:'Role to confirm',
  tstTitle:'What they <span class="g">say</span>',quote:'[Client testimonial to add]',tcap1:'Client 1, sector',tcap2:'Client 2, sector',tcap3:'Client 3, sector',
  faqTitle:'Frequently asked <span class="g">questions</span>',f1q:'How long to get started?',f1a:'[Answer to complete with the agency]',f2q:'Which services can I choose separately?',f2a:'[Answer to complete with the agency]',f3q:'Do you work outside Sétif?',f3a:'[Answer to complete with the agency]',
  ct:'Your brand deserves better than a <span class="g">template</span>.',ctSub:'Tell us about your business. We reply on WhatsApp.',lblName:'Your name',lblPhone:'Phone / WhatsApp',lblService:'Service',lblMsg:'Your project in a few words',srvOpt1:'Social media',srvOpt2:'Branding',srvOpt3:'Video',srvOpt4:'Copywriting',srvOpt5:'Advertising (Ads)',btnSend:'Send my request',okTitle:'Thank you!',okMsg:'We reply very soon.',
  footerNote:'© Brandly Hub · @brandly.hub · Sétif, Algeria',ctaProj:'Project'},
 ar:{n1:'الخدمات',n2:'العملاء',n3:'الفريق',mContact:'تواصل',cta:'ابدأ مشروعك',b1:'ابدأ مشروعك',b2:'راسلنا على واتساب',h1:'حيث تتحول الأفكار إلى هوية',hsub:'نحول صفحاتك إلى زبائن. إعلانات، محتوى، هوية بصرية وفيديو، من فريق في سطيف.',
  mqSoc:'وسائل التواصل',mqBrand:'الهوية البصرية',mqVid:'فيديو',mqCont:'محتوى',mqAds:'إعلانات',
  mani:'لسنا هنا لإثارة الإعجاب، بل للتواصل. فكرة جريئة واحدة تكفي لتتميّز عن الحشد.',
  srvTitle:'ما <span class="g">نفعله</span>',srv1t:'وسائل التواصل',srv1d:'خطة واضحة وإيقاع منتظم لتعمل صفحتك لصالحك.',srv2t:'الهوية البصرية',srv2d:'هويات لا تشبه أي هوية أخرى.',srv3t:'فيديو',srv3d:'تصوير ومونتاج فيديوهات تحبس الانتباه.',srv4t:'كتابة المحتوى',srv4d:'نصوص تبيع، لا مجرد كلمات تملأ الفراغ.',srv5t:'الإعلانات (Ads)',srv5d:'من النقرة الأولى إلى الرسالة المستلمة.',
  cliTitle:'هم بالفعل <span class="g">يتفوّقون</span>',cli1d:'مدرسة لغات',cli2d:'زيوت عطرية بالجملة',cli3d:'قرطاسية، سطيف',cli4d:'قهوة، برنش ومخبوزات',cli5d:'معرض الشوكولاتة',cli6d:'التوصيل إلى المطار',
  parTitle:'علامات <span class="g">عملنا معها</span>',
  metTitle:'<span class="g">منهجنا</span>',st1t:'التشخيص',st1d:'نفهم نشاطك وجمهورك ومنافسيك.',st2t:'الاستراتيجية',st2d:'خطة واضحة تبيع، لا مجرد محتوى.',st3t:'الإنتاج',st3d:'تصوير وفيديو وتصميم وكتابة من الفريق نفسه.',st4t:'النتائج',st4d:'نقيس، نعدّل، ننمو.',
  stat1:'عميل تمت مرافقته',stat2:'خدمات تحت سقف واحد',stat3:'خبراء في الفريق',stat4:'اللغات: AR، EN',
  tt:'فريق واحد، من الفكرة إلى <span class="g">النشر</span>',namePh:'الاسم الكامل',role1:'مصوّر',role2:'مصمّم',role3:'وجه على الشاشة',role4:'الدور قيد التأكيد',
  tstTitle:'ما <span class="g">يقولونه</span>',quote:'[شهادة عميل تُضاف]',tcap1:'عميل 1، القطاع',tcap2:'عميل 2، القطاع',tcap3:'عميل 3، القطاع',
  faqTitle:'الأسئلة <span class="g">الشائعة</span>',f1q:'كم يستغرق البدء؟',f1a:'[إجابة تُستكمل مع الوكالة]',f2q:'أي الخدمات يمكنني اختيارها بشكل منفصل؟',f2a:'[إجابة تُستكمل مع الوكالة]',f3q:'هل تعملون خارج سطيف؟',f3a:'[إجابة تُستكمل مع الوكالة]',
  ct:'علامتك تستحق أفضل من مجرد <span class="g">قالب</span>.',ctSub:'حدّثنا عن نشاطك. نرد عليك على واتساب.',lblName:'اسمك',lblPhone:'الهاتف / واتساب',lblService:'الخدمة',lblMsg:'مشروعك في كلمات قليلة',srvOpt1:'وسائل التواصل',srvOpt2:'الهوية البصرية',srvOpt3:'فيديو',srvOpt4:'كتابة المحتوى',srvOpt5:'الإعلانات (Ads)',btnSend:'أرسل طلبي',okTitle:'شكرًا!',okMsg:'نرد عليك قريبًا.',
  footerNote:'© Brandly Hub · @brandly.hub · سطيف، الجزائر',ctaProj:'المشروع'}};
function setLang(l){document.documentElement.lang=l;document.documentElement.dir=l==='ar'?'rtl':'ltr';
 $$('[data-i]').forEach(e=>{const v=D[l][e.dataset.i];if(!v)return;e.dataset.i==='h1'?split(e):e.innerHTML=v});
 $$('.lb').forEach(b=>b.style.color=b.dataset.l===l?'var(--g)':'')}
$$('.lb').forEach(b=>b.addEventListener('click',()=>{setLang(b.dataset.l);ScrollTrigger.refresh()}));

/* ---------- clients (from dashboard) ---------- */
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
let clientList=[];
function igEmbed(url){return `<blockquote class="instagram-media" data-instgrm-permalink="${esc(url)}" data-instgrm-version="14" style="background:#fff;border:0;border-radius:12px;box-shadow:0 0 1px rgba(0,0,0,.5);margin:0;padding:0;width:100%;max-width:100%"><a href="${esc(url)}" target="_blank" rel="noopener">Voir ce reel sur Instagram</a></blockquote>`}
function openIg(c){const m=$('#igModal');$('#igModalBody').innerHTML=igEmbed(c.url);$('#igOpen').href=c.url;m.classList.remove('hidden');document.body.style.overflow='hidden';if(window.instgrm&&instgrm.Embeds)instgrm.Embeds.process()}
function closeIg(){const m=$('#igModal');m.classList.add('hidden');$('#igModalBody').innerHTML='';document.body.style.overflow=''}
async function loadClients(){
 const tr=$('#clientsTrack');if(!tr)return;
 try{const r=await fetch('/api/clients');if(r.ok)clientList=await r.json()}catch{clientList=[]}
 tr.innerHTML=clientList.map((c,i)=>`<button class="card client ig-card" data-ig="${i}"><div class="ig-head"><h3 class="text-2xl">${esc(c.name)}</h3>${c.desc?`<p class="mute text-sm">${esc(c.desc)}</p>`:''}<span class="ig-play">▶</span></div><div class="ig-thumb">${c.thumb?`<img src="${esc(c.thumb)}" alt="" loading="lazy">`:'<span class="ig-ig">Instagram</span>'}</div></button>`).join('');
}
loadClients();
async function loadPartners(){
 const w=$('#partnerWall');if(!w)return;
 let list=[];try{const r=await fetch('/api/partners');if(r.ok)list=await r.json()}catch{}
 const only=list.filter(p=>p.logo);
 w.innerHTML=only.length?only.map(p=>`<a href="${esc(p.url)}" target="_blank" rel="noopener" aria-label="${esc(p.name)}"><img src="${esc(p.logo)}" alt="${esc(p.name)}" loading="lazy"></a>`).join(''):'';
}
loadPartners();
async function loadTeam(){
 const g=$('#teamGrid');if(!g)return;
 let list=[];try{const r=await fetch('/api/team');if(r.ok)list=await r.json()}catch{}
 g.innerHTML=list.map((m,i)=>`<div class="person"><div class="ph"${i%2?'':' data-par="-4"'}>${m.photo?`<img src="${esc(m.photo)}" alt="" loading="lazy">`:'<span>Photo</span>'}</div><b class="block mt-3">${esc(m.name)}</b><span class="mute text-sm">${esc(m.role)}</span></div>`).join('');
}
loadTeam();
$('#igClose').addEventListener('click',closeIg);
$('#igModal').addEventListener('click',e=>{if(e.target.id==='igModal')closeIg()});
addEventListener('keydown',e=>{if(e.key==='Escape')closeIg()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-ig]');if(b)openIg(clientList[+b.dataset.ig])});

/* ---------- chairs ---------- */
const chairsEl=$('#chairs');for(let i=0;i<11;i++){const d=document.createElement('div');d.className='chair';chairsEl.append(d)}
const chs=$$('.chair');let cur=5,usedPtr=false;
const setC=i=>{chs.forEach((c,k)=>{c.classList.toggle('on',k===i);c.classList.toggle('near',Math.abs(k-i)===1)});cur=i};setC(5);
$('.hero').addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;usedPtr=true;const r=chairsEl.getBoundingClientRect();setC(Math.max(0,Math.min(10,Math.floor((e.clientX-r.left)/r.width*11))));
 if(FINE){const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;gsap.to('.px',{x:x*70,y:y*50,duration:1.2,overwrite:'auto'})}});
setInterval(()=>{if(!usedPtr)setC((cur+1)%11)},1300);

/* ---------- cursor, magnet, tilt, ripple ---------- */
if(FINE){document.documentElement.classList.add('has-cur');const d=$('.cur-dot'),r=$('.cur-ring');
 const dx=gsap.quickTo(d,'x',{duration:.05}),dy=gsap.quickTo(d,'y',{duration:.05}),rx=gsap.quickTo(r,'x',{duration:.4,ease:'power3'}),ry=gsap.quickTo(r,'y',{duration:.4,ease:'power3'});
 addEventListener('pointermove',e=>{dx(e.clientX);dy(e.clientY);rx(e.clientX);ry(e.clientY)});
 document.addEventListener('pointerover',e=>{const t=e.target.closest('a,button,[data-cur]');if(t){r.classList.add('hov');r.textContent=t.dataset.cur||''}});
 document.addEventListener('pointerout',e=>{if(e.target.closest('a,button,[data-cur]')){r.classList.remove('hov');r.textContent=''}});
 $$('.mag').forEach(b=>{const x=gsap.quickTo(b,'x',{duration:.5,ease:'power3'}),y=gsap.quickTo(b,'y',{duration:.5,ease:'power3'});
  b.addEventListener('pointermove',e=>{const q=b.getBoundingClientRect();x((e.clientX-q.left-q.width/2)*.3);y((e.clientY-q.top-q.height/2)*.4)});b.addEventListener('pointerleave',()=>{x(0);y(0)})});
 $$('.tilt').forEach(c=>{c.addEventListener('pointermove',e=>{const q=c.getBoundingClientRect(),px=(e.clientX-q.left)/q.width,py=(e.clientY-q.top)/q.height;c.style.setProperty('--mx',px*100+'%');c.style.setProperty('--my',py*100+'%');gsap.to(c,{rotateY:(px-.5)*12,rotateX:-(py-.5)*12,duration:.4,transformPerspective:800})});
  c.addEventListener('pointerleave',()=>gsap.to(c,{rotateX:0,rotateY:0,duration:.6,ease:'power3'}))})}
document.addEventListener('pointerdown',e=>{const b=e.target.closest('.btn');if(!b)return;const q=b.getBoundingClientRect(),s=Math.max(q.width,q.height),r=document.createElement('span');r.className='rip';r.style.cssText=`width:${s}px;height:${s}px;left:${e.clientX-q.left-s/2}px;top:${e.clientY-q.top-s/2}px`;b.append(r);setTimeout(()=>r.remove(),700)});

/* ---------- marquee (speed reacts to scroll velocity) ---------- */
$$('.mq-track').forEach((tr,i)=>{tr.innerHTML+=tr.innerHTML;const dir=i%2?1:-1;let x=dir>0?-tr.scrollWidth/2:0,p=false;
 tr.parentElement.addEventListener('pointerenter',()=>p=true);tr.parentElement.addEventListener('pointerleave',()=>p=false);
 gsap.ticker.add(()=>{if(p)return;const v=lenis?Math.abs(lenis.velocity):0,w=tr.scrollWidth/2;x+=dir*(.6+v*.5);if(x<=-w)x+=w;if(x>0)x-=w;tr.style.transform=`translate3d(${x}px,0,0)`})});

/* ---------- nav, menu, anchors ---------- */
const nav=$('.nav'),burger=$('.burger'),menu=$('#menu'),back=$('.back');let last=0;
function openMenu(){menuOpen=true;burger.classList.add('open');burger.setAttribute('aria-expanded','true');if(MOBILE){gsap.set(menu,{visibility:'visible',clipPath:'none',opacity:0});gsap.to(menu,{opacity:1,duration:.2});gsap.from('#menu a,#menu .lb',{y:40,opacity:0,stagger:.05,duration:.5,ease:'expo.out'});lenis&&lenis.stop();return}gsap.set(menu,{visibility:'visible',clipPath:`circle(0px at ${ox()} 36px)`});gsap.to(menu,{clipPath:`circle(150% at ${ox()} 36px)`,duration:.9,ease:'expo.inOut'});gsap.from('#menu a,#menu .lb',{y:60,opacity:0,stagger:.07,delay:.35,duration:.7,ease:'expo.out'});lenis&&lenis.stop()}
function closeMenu(){if(!menuOpen)return;menuOpen=false;burger.classList.remove('open');burger.setAttribute('aria-expanded','false');if(MOBILE){gsap.to(menu,{opacity:0,duration:.15,onComplete:()=>gsap.set(menu,{visibility:'hidden',opacity:1})});lenis&&lenis.start();return}gsap.to(menu,{clipPath:`circle(0px at ${ox()} 36px)`,duration:.7,ease:'expo.inOut',onComplete:()=>gsap.set(menu,{visibility:'hidden'})});lenis&&lenis.start()}
burger.addEventListener('click',()=>menuOpen?closeMenu():openMenu());
$('#menuClose').addEventListener('click',closeMenu);
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href');const t=id.length>1&&$(id);if(!t&&id!=='#top')return;e.preventDefault();closeMenu();const tgt=t||0;lenis?lenis.scrollTo(tgt,{offset:-60,duration:1.4}):scrollTo({top:t?t.offsetTop-60:0,behavior:'smooth'})}));
addEventListener('scroll',()=>{const y=scrollY;nav.classList.toggle('solid',y>40);nav.classList.toggle('hide',y>last&&y>240&&!menuOpen);last=y;
 gsap.set('.progress',{scaleX:y/Math.max(1,document.documentElement.scrollHeight-innerHeight)});
 gsap.to(back,{opacity:y>700?1:0,pointerEvents:y>700?'auto':'none',duration:.3,overwrite:true})},{passive:true});
back.addEventListener('click',()=>lenis?lenis.scrollTo(0,{duration:1.6}):scrollTo({top:0,behavior:'smooth'}));

/* ---------- FAQ ---------- */
$$('.faq-i').forEach(it=>{const q=$('.faq-q',it),a=$('.faq-a',it);q.addEventListener('click',()=>{const o=it.classList.toggle('open');q.setAttribute('aria-expanded',o);gsap.to(a,{height:o?'auto':0,duration:.6,ease:'power3.out'});if(o)gsap.from($('p',a),{y:14,opacity:0,duration:.6,delay:.1});setTimeout(()=>ScrollTrigger.refresh(),700)})});

/* ---------- testimonials carousel ---------- */
const car=$('.car'),tk=$('.car-track'),dots=$('.dots');let sl=[],ci=0,sx=0,drag=false;
function buildDots(){dots.innerHTML='';sl.forEach((_,i)=>{const b=document.createElement('button');b.setAttribute('aria-label','Slide '+(i+1));b.addEventListener('click',()=>go(i));dots.append(b)})}
function go(i){if(!sl.length)return;ci=Math.max(0,Math.min(sl.length-1,i));const s=sl[ci];gsap.to(tk,{x:-(s.offsetLeft-(car.clientWidth-s.offsetWidth)/2),duration:.8,ease:'expo.out'});sl.forEach((e,k)=>e.classList.toggle('act',k===ci));$$('button',dots).forEach((b,k)=>b.classList.toggle('act',k===ci))}
car.addEventListener('pointerdown',e=>{drag=true;sx=e.clientX});addEventListener('pointerup',e=>{if(!drag)return;drag=false;const d=e.clientX-sx;if(Math.abs(d)>50)go(ci+(d<0?1:-1))});addEventListener('resize',()=>go(ci));
async function loadTestimonials(){
 let list=[];try{const r=await fetch('/api/testimonials');if(r.ok)list=await r.json()}catch{}
 tk.innerHTML=list.map(t=>`<figure class="slide card"><blockquote class="text-xl">${esc(t.text)}</blockquote><figcaption class="mute mt-4">${esc(t.name)}${t.role?' · '+esc(t.role):''}</figcaption></figure>`).join('');
 sl=$$('.slide');buildDots();go(0);
}
loadTestimonials();

/* ---------- form ---------- */
function burst(el){const q=el.getBoundingClientRect();for(let i=0;i<26;i++){const p=document.createElement('i');p.className='pt';p.style.left=q.left+q.width/2+'px';p.style.top=q.top+q.height/2+'px';document.body.append(p);gsap.to(p,{x:gsap.utils.random(-130,130),y:gsap.utils.random(-130,130),opacity:0,scale:0,duration:1,ease:'power3.out',onComplete:()=>p.remove()})}}
const f=$('#f');f.addEventListener('submit',async e=>{e.preventDefault();const bt=$('button',f),lab=$('span',bt),old=lab.innerHTML;let valid=true;
 $$('[required]',f).forEach(i=>{const bad=!i.value.trim();i.parentElement.classList.toggle('err',bad);if(bad){valid=false;i.parentElement.classList.remove('shake');void i.offsetWidth;i.parentElement.classList.add('shake')}});if(!valid)return;
 bt.disabled=true;lab.innerHTML='<i class="spin"></i>';
 try{const r=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(f)))});const j=await r.json();if(!r.ok)throw new Error(j.error||'Erreur');
  lab.innerHTML='<svg class="ic" aria-hidden="true"><use href="#i-check"/></svg>';burst(bt);toast('Demande envoyée ✓');
  gsap.to(f,{opacity:0,duration:.6,delay:.9,onComplete:()=>{f.style.display='none';$('#ok').classList.remove('hidden');gsap.from('#ok',{y:30,opacity:0,duration:.7})}})}
 catch(err){lab.innerHTML=old;bt.disabled=false;toast(err.message||'Erreur réseau')}});

/* ---------- scroll animations (after loader) ---------- */
function initScroll(){
 const m=$('.mani');m.innerHTML=m.textContent.trim().split(' ').map(w=>`<span class="w">${w}</span>`).join(' ');
 if(!RM)gsap.to('.mani .w',{opacity:1,stagger:.1,ease:'none',scrollTrigger:{trigger:m,start:'top 80%',end:'bottom 45%',scrub:true}});
 if(RM)return;
 $$('[data-rv]').forEach(el=>{const t=el.dataset.rv;
  if(t==='mask')gsap.fromTo(el,{clipPath:'inset(0 0 100% 0)',y:50},{clipPath:'inset(0 0 0% 0)',y:0,duration:1.1,ease:'expo.out',scrollTrigger:{trigger:el,start:'top 88%',once:true}});
  else gsap.from(el,{scale:.85,opacity:0,duration:1,ease:'back.out(1.5)',scrollTrigger:{trigger:el,start:'top 90%',once:true}})});
 $$('[data-stg]').forEach(el=>gsap.from(el.children,{y:60,opacity:0,stagger:.12,duration:1,ease:'expo.out',scrollTrigger:{trigger:el,start:'top 85%',once:true}}));
 $$('[data-par]').forEach(el=>gsap.to(el,{yPercent:+el.dataset.par,ease:'none',scrollTrigger:{trigger:el,scrub:true}}));
 ScrollTrigger.matchMedia({'(min-width:768px)':()=>{const tr=$('.hs-track');gsap.to(tr,{x:()=>(document.dir==='rtl'?1:-1)*(tr.scrollWidth-innerWidth),ease:'none',scrollTrigger:{trigger:'.hs',pin:true,scrub:1,end:()=>'+='+tr.scrollWidth,invalidateOnRefresh:true}})}});
 const lp=$('.line-svg path');lp.style.strokeDasharray=100;lp.style.strokeDashoffset=100;gsap.to(lp,{strokeDashoffset:0,ease:'none',scrollTrigger:{trigger:'.steps',start:'top 70%',end:'bottom 70%',scrub:true}});
 $$('.step .dot').forEach(d=>gsap.from(d,{scale:0,duration:1,ease:'elastic.out(1,.5)',scrollTrigger:{trigger:d,start:'top 85%',once:true}}));
  gsap.from('.step',{x:document.dir==='rtl'?50:-50,opacity:0,stagger:.16,duration:.85,ease:'expo.out',scrollTrigger:{trigger:'.steps',start:'top 82%',once:true}});
 $$('.ring .fg').forEach(c=>{c.style.strokeDasharray=264;c.style.strokeDashoffset=264});
 $$('[data-n]').forEach(el=>{const n=+el.dataset.n,o={v:0};ScrollTrigger.create({trigger:el,start:'top 90%',once:true,onEnter:()=>{gsap.to(o,{v:n,duration:2,ease:'power2.out',onUpdate:()=>el.textContent=Math.round(o.v)});const c=el.parentElement.querySelector('.fg');gsap.to(c,{strokeDashoffset:264*(1-n/(+el.dataset.max||n)),duration:2,ease:'power2.out'})}})});
 gsap.fromTo('.big-foot',{xPercent:-8},{xPercent:8,ease:'none',scrollTrigger:{trigger:'footer',start:'top bottom',scrub:true}});
 ScrollTrigger.refresh()}

/* ---------- loader + hero intro ---------- */
function heroIn(){const hch=$$('#h1 .ch'),M=matchMedia('(max-width:767px)').matches;return gsap.timeline()
 .from(hch,M?{yPercent:60,opacity:0,stagger:.015,duration:.6,ease:'expo.out',transformOrigin:'0 100%'}:{yPercent:110,rotateX:-90,opacity:0,filter:'blur(12px)',stagger:.025,duration:1,ease:'expo.out',transformOrigin:'0 100%'})
 .from('.hero-p',{y:30,opacity:0,duration:.8},'-=.6').from('.hero-b>*',{y:30,opacity:0,stagger:.12,duration:.7,ease:'back.out(1.7)'},'-=.5')
 .from('.chair',{yPercent:100,opacity:0,stagger:.05,duration:.9,ease:'elastic.out(1,.6)'},'-=.6')}
setLang('en');
const L=$('#loader');
if(RM||MOBILE){L.remove();lenis&&lenis.start();heroIn();requestAnimationFrame(()=>setTimeout(initScroll,60))}else{
 const path=$('path',L),len=path.getTotalLength();path.style.strokeDasharray=len;path.style.strokeDashoffset=len;
 function reveal(){gsap.timeline({onComplete:()=>{L.remove();lenis&&lenis.start()}})
  .to('.curtain.t',{yPercent:-101,duration:.9,ease:'expo.inOut'},'<.1').to('.curtain.b',{yPercent:101,duration:.9,ease:'expo.inOut'},'<')
  .add(heroIn,'-=.5')}
 gsap.timeline({onComplete:()=>{initScroll();reveal()}})
 .to(path,{strokeDashoffset:0,duration:1.4,ease:'power2.inOut'})
 .to('.l-in',{opacity:0,y:-30,duration:.5},'+=.1')}
})();