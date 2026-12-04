(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const L={new:'Nouveau',contacted:'Contacté',won:'Gagné',lost:'Perdu'},C={new:'#3fae5a',contacted:'#e0b341',won:'#56c874',lost:'#f87171'};
let pw=sessionStorage.getItem('pw')||'',data=[],f='all',q='';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const api=(u,o={})=>fetch(u,{...o,headers:{'Content-Type':'application/json','x-admin':pw}});
function toast(m){const d=document.createElement('div');d.className='toast';d.textContent=m;$('#toast').append(d);setTimeout(()=>d.remove(),3000)}
function count(el,n){const t0=performance.now();(function s(t){const k=Math.min(1,(t-t0)/900);el.textContent=Math.round(n*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(s)})(t0)}
async function load(){$('#list').innerHTML='<div class="skel h-24"></div>'.repeat(3);$('#login').classList.add('hidden');$('#app').classList.remove('hidden');
 const r=await api('/api/leads');if(!r.ok){$('#app').classList.add('hidden');$('#login').classList.remove('hidden');$('#le').textContent='Mot de passe incorrect.';sessionStorage.removeItem('pw');return}
 data=await r.json();draw(true)}
function draw(first){const c=k=>data.filter(x=>x.status===k).length,rate=data.length?Math.round(c('won')/data.length*100):0;
 const S=[['Total',data.length,''],['Nouveaux',c('new'),''],['Contactés',c('contacted'),''],['Gagnés',c('won'),''],['Conversion',rate,'%']];
 $('#st').innerHTML=S.map((s,i)=>`<div class="card stc" style="animation-delay:${i*80}ms"><p class="text-sm">${s[0]}</p><b class="disp text-3xl g"><span data-c="${s[1]}">0</span>${s[2]}</b></div>`).join('');
 $$('[data-c]').forEach(e=>count(e,+e.dataset.c));
 const days=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return{k:d.toDateString(),n:0,l:d.toLocaleDateString('fr-FR',{weekday:'short'})}});
 data.forEach(l=>{const d=days.find(x=>x.k===new Date(l.date).toDateString());if(d)d.n++});const mx=Math.max(1,...days.map(d=>d.n));
 $('#ch').innerHTML=days.map((d,i)=>{const h=d.n/mx*60;return`<rect class="bar" style="animation-delay:${i*90}ms" x="${i*40+8}" y="${70-h}" width="24" height="${h}" rx="5" fill="#3fae5a"/><text x="${i*40+20}" y="85" text-anchor="middle" font-size="9" fill="#9fb39a">${d.l}</text><text x="${i*40+20}" y="${66-h}" text-anchor="middle" font-size="9" fill="#c5d9b5">${d.n||''}</text>`}).join('');
 const rows=data.filter(x=>(f==='all'||x.status===f)&&(!q||(x.name+x.phone+x.message).toLowerCase().includes(q)));
 $('#list').innerHTML=rows.length?rows.map((l,i)=>`<div class="card stc" id="r${l.id}" style="animation-delay:${i*50}ms"><div class="flex justify-between gap-3 flex-wrap"><b class="text-lg">${esc(l.name)}</b><span class="badge" style="background:${C[l.status]}22;color:${C[l.status]}">${L[l.status]}</span></div>
 <p class="text-sm mt-1"><a class="g underline" href="https://wa.me/${esc(l.phone.replace(/\D/g,''))}" target="_blank" rel="noopener">${esc(l.phone)}</a> · ${esc(l.service)} · ${new Date(l.date).toLocaleString('fr-FR')}</p>
 <p class="mute mt-2">${esc(l.message)}</p><div class="flex gap-3 items-center mt-3"><select data-id="${l.id}" class="bg-[#0b0f0c] border border-white/10 rounded-lg px-3 py-2">${Object.entries(L).map(([k,v])=>`<option value="${k}" ${l.status===k?'selected':''}>${v}</option>`).join('')}</select><button data-del="${l.id}" class="text-red-400 text-sm">Supprimer</button></div></div>`).join(''):'<p class="py-10 text-center mute">Aucune demande pour le moment.</p>';
 $$('.tab').forEach(t=>t.classList.toggle('bg-white/5',t.dataset.f===f))}
document.addEventListener('click',async e=>{const t=e.target;if(t.dataset.f){closeDrawer();f=t.dataset.f;$('#clientsPanel').classList.add('hidden');$('#teamPanel').classList.add('hidden');$('#testiPanel').classList.add('hidden');draw()}
 if(t.dataset.del&&confirm('Supprimer cette demande ?')){const row=$('#r'+t.dataset.del);row.classList.add('row-out');await api('/api/leads/'+t.dataset.del,{method:'DELETE'});setTimeout(()=>{data=data.filter(x=>x.id!=t.dataset.del);draw();toast('Supprimée')},350)}});
document.addEventListener('change',async e=>{const id=e.target.dataset.id;if(!id)return;await api('/api/leads/'+id,{method:'PATCH',body:JSON.stringify({status:e.target.value})});data.find(x=>x.id==id).status=e.target.value;draw();toast('Statut mis à jour')});
$('#q').addEventListener('input',e=>{q=e.target.value.toLowerCase();draw()});
$('#lf').addEventListener('submit',e=>{e.preventDefault();pw=$('#pw').value;sessionStorage.setItem('pw',pw);load()});
const out=()=>{sessionStorage.removeItem('pw');location.reload()};$('#out').onclick=out;$('#out2').onclick=out;
/* ---------- clients / reels ---------- */
let clients=[];
async function loadClients(){const r=await api('/api/clients');if(r.ok){clients=await r.json();drawClients()}}
function drawClients(){const el=$('#clientsList');el.innerHTML=clients.length?clients.map(c=>`<div class="card stc flex justify-between gap-3 items-center flex-wrap"><div class="flex gap-3 items-center">${c.thumb?`<img src="${esc(c.thumb)}" alt="" style="width:48px;height:64px;object-fit:cover;border-radius:8px">`:''}<div><b>${esc(c.name)}</b>${c.desc?`<p class="mute text-sm">${esc(c.desc)}</p>`:''}<a class="g text-sm underline" href="${esc(c.url)}" target="_blank" rel="noopener">Voir le reel</a></div></div><button data-cdel="${c.id}" class="text-red-400 text-sm">Supprimer</button></div>`).join(''):'<p class="py-6 text-center mute">Aucun client pour le moment.</p>'}
$('#clg').addEventListener('change',e=>{const f=e.target.files[0],img=$('#clgPrev');if(!f){img.classList.add('hidden');return}if(f.size>2*1024*1024){toast('Logo trop lourd (max 2 Mo)');e.target.value='';img.classList.add('hidden');return}const rd=new FileReader();rd.onload=()=>{img.src=rd.result;img.classList.remove('hidden')};rd.readAsDataURL(f)});
$('#cf').addEventListener('submit',async e=>{e.preventDefault();const name=$('#cn').value.trim(),url=$('#cu').value.trim(),desc=$('#cd').value.trim(),thumb=$('#cth').value.trim(),file=$('#clg').files[0];if(!name||!url)return;if(file&&file.size>2*1024*1024){toast('Logo trop lourd (max 2 Mo)');return}let logo='';if(file){logo=await new Promise(res=>{const rd=new FileReader();rd.onload=()=>res(rd.result);rd.readAsDataURL(file)})}const r=await api('/api/clients',{method:'POST',body:JSON.stringify({name,url,desc,thumb,logo})});if(r.ok){e.target.reset();$('#clgPrev').classList.add('hidden');toast('Client ajouté');loadClients()}else toast('Erreur')});
document.addEventListener('click',async e=>{const id=e.target.dataset.cdel;if(id&&confirm('Supprimer ce client ?')){await api('/api/clients/'+id,{method:'DELETE'});clients=clients.filter(x=>x.id!=id);drawClients();toast('Supprimé')}});
$('#showClients').onclick=()=>{const p=$('#clientsPanel');$('#teamPanel').classList.add('hidden');$('#testiPanel').classList.add('hidden');p.classList.toggle('hidden');if(!p.classList.contains('hidden'))loadClients()};
$('#showClientsM').onclick=()=>{closeDrawer();const p=$('#clientsPanel');p.classList.add('hidden');$('#teamPanel').classList.add('hidden');$('#testiPanel').classList.add('hidden');p.classList.toggle('hidden');if(!p.classList.contains('hidden'))loadClients();window.scrollTo(0,0)};
/* ---------- team ---------- */
let team=[];
async function loadTeam(){const r=await api('/api/team');if(r.ok){team=await r.json();drawTeam()}}
function drawTeam(){const el=$('#teamList');el.innerHTML=team.length?team.map(m=>`<div class="card stc flex justify-between gap-3 items-center flex-wrap"><div class="flex gap-3 items-center">${m.photo?`<img src="${esc(m.photo)}" alt="" style="width:48px;height:64px;object-fit:cover;border-radius:8px">`:''}<div><b>${esc(m.name)}</b><p class="mute text-sm">${esc(m.role)}</p></div></div><button data-tdel="${m.id}" class="text-red-400 text-sm">Supprimer</button></div>`).join(''):'<p class="py-6 text-center mute">Aucun membre pour le moment.</p>'}
$('#tp').addEventListener('change',e=>{const f=e.target.files[0],img=$('#tpPrev');if(!f){img.classList.add('hidden');return}if(f.size>2*1024*1024){toast('Image trop lourde (max 2 Mo)');e.target.value='';img.classList.add('hidden');return}const rd=new FileReader();rd.onload=()=>{img.src=rd.result;img.classList.remove('hidden')};rd.readAsDataURL(f)});
$('#tf').addEventListener('submit',async e=>{e.preventDefault();const name=$('#tn').value.trim(),role=$('#tr').value.trim(),file=$('#tp').files[0];if(!name)return;if(file&&file.size>2*1024*1024){toast('Image trop lourde (max 2 Mo)');return}let photo='';if(file){photo=await new Promise(res=>{const rd=new FileReader();rd.onload=()=>res(rd.result);rd.readAsDataURL(file)})}const r=await api('/api/team',{method:'POST',body:JSON.stringify({name,role,photo})});if(r.ok){e.target.reset();$('#tpPrev').classList.add('hidden');toast('Membre ajouté');loadTeam()}else toast('Erreur')});
document.addEventListener('click',async e=>{const id=e.target.dataset.tdel;if(id&&confirm('Supprimer ce membre ?')){await api('/api/team/'+id,{method:'DELETE'});team=team.filter(x=>x.id!=id);drawTeam();toast('Supprimé')}});
$('#showTeam').onclick=()=>{const p=$('#teamPanel');$('#clientsPanel').classList.add('hidden');$('#testiPanel').classList.add('hidden');p.classList.toggle('hidden');if(!p.classList.contains('hidden'))loadTeam()};
$('#showTeamM').onclick=()=>{closeDrawer();const p=$('#teamPanel');p.classList.add('hidden');$('#clientsPanel').classList.add('hidden');$('#testiPanel').classList.add('hidden');p.classList.toggle('hidden');if(!p.classList.contains('hidden'))loadTeam();window.scrollTo(0,0)};
/* ---------- mobile drawer ---------- */
function openDrawer(){$('#drawer').classList.remove('-translate-x-full');$('#drawerOverlay').classList.remove('hidden');$('#burger').setAttribute('aria-expanded','true')}
function closeDrawer(){$('#drawer').classList.add('-translate-x-full');$('#drawerOverlay').classList.add('hidden');$('#burger').setAttribute('aria-expanded','false')}
$('#burger').onclick=()=>$('#drawer').classList.contains('-translate-x-full')?openDrawer():closeDrawer();
$('#drawerOverlay').onclick=closeDrawer;
/* ---------- testimonials ---------- */
let testi=[];
async function loadTesti(){const r=await api('/api/testimonials');if(r.ok){testi=await r.json();drawTesti()}}
function drawTesti(){const el=$('#testiList');el.innerHTML=testi.length?testi.map(t=>`<div class="card stc flex justify-between gap-3 items-start flex-wrap"><div><b>${esc(t.name)}</b>${t.role?`<span class="mute text-sm"> · ${esc(t.role)}</span>`:''}<p class="mute text-sm mt-1">${esc(t.text)}</p></div><button data-tdel2="${t.id}" class="text-red-400 text-sm">Supprimer</button></div>`).join(''):'<p class="py-6 text-center mute">Aucun avis pour le moment.</p>'}
$('#tpf').addEventListener('submit',async e=>{e.preventDefault();const name=$('#tpn').value.trim(),role=$('#tpr').value.trim(),text=$('#tpt').value.trim();if(!name||!text)return;const r=await api('/api/testimonials',{method:'POST',body:JSON.stringify({name,role,text})});if(r.ok){e.target.reset();toast('Avis ajouté');loadTesti()}else toast('Erreur')});
document.addEventListener('click',async e=>{const id=e.target.dataset.tdel2;if(id&&confirm('Supprimer cet avis ?')){await api('/api/testimonials/'+id,{method:'DELETE'});testi=testi.filter(x=>x.id!=id);drawTesti();toast('Supprimé')}});
$('#showTesti').onclick=()=>{const p=$('#testiPanel');$('#clientsPanel').classList.add('hidden');$('#teamPanel').classList.add('hidden');p.classList.toggle('hidden');if(!p.classList.contains('hidden'))loadTesti()};
$('#showTestiM').onclick=()=>{closeDrawer();const p=$('#testiPanel');p.classList.add('hidden');$('#clientsPanel').classList.add('hidden');$('#teamPanel').classList.add('hidden');p.classList.toggle('hidden');if(!p.classList.contains('hidden'))loadTesti();window.scrollTo(0,0)};
if(pw)load();
})();