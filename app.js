require('dotenv').config();
const express=require('express'),path=require('path'),fs=require('fs'),mongoose=require('mongoose');
const app=express(),PASS=process.env.ADMIN_PASSWORD||'brandly123';
const MONGODB_URI=process.env.MONGODB_URI||'mongodb://127.0.0.1:27017/brandly';
const PUBLIC_DIR=path.join(process.cwd(),'public');

/* ---------- schemas ---------- */
const leadSchema=new mongoose.Schema({
  id:Number,name:String,phone:String,service:String,message:String,
  status:{type:String,default:'new'},date:{type:Date,default:Date.now}
},{versionKey:false});
const clientSchema=new mongoose.Schema({
  id:Number,name:String,url:String,desc:String,thumb:String,logo:String
},{versionKey:false});
const teamSchema=new mongoose.Schema({
  id:Number,name:String,role:String,photo:String
},{versionKey:false});
const testimonialSchema=new mongoose.Schema({
  id:Number,name:String,text:String,role:String
},{versionKey:false});
const partnerSchema=new mongoose.Schema({
  id:Number,name:String,url:String,logo:String
},{versionKey:false});
const Lead=mongoose.model('Lead',leadSchema);
const Client=mongoose.model('Client',clientSchema);
const Team=mongoose.model('Team',teamSchema);
const Testimonial=mongoose.model('Testimonial',testimonialSchema);
const Partner=mongoose.model('Partner',partnerSchema);

/* ---------- helpers ---------- */
const isImg=u=>/^https?:\/\/.+\.(jpg|jpeg|png|webp|gif)(\?|$)/i.test(u||'');
async function ogImage(url){
  try{const r=await fetch(url,{headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64)','Accept-Language':'en'}});
   const h=await r.text();const m=h.match(/<meta[^>]+property="og:image"[^>]+content="([^"]+)"/i)||h.match(/<meta[^>]+content="([^"]+)"[^>]+property="og:image"/i);
   return m?m[1].replace(/&amp;/g,'&'):''}catch{return''}
}
async function resolveThumb(c){if(isImg(c.thumb))return c;const t=await ogImage(c.url);if(t)c.thumb=t;return c}
const readJSON=f=>{try{return JSON.parse(fs.readFileSync(path.join(process.cwd(),f)))}catch{return[]}};

/* ---------- one-time migration from JSON files ---------- */
async function migrate(){
  const c=mongoose.connection.db;
  const done=await c.collection('meta').findOne({key:'migrated'});
  if(done)return;
  const leads=readJSON('data.json');if(leads.length)await Lead.insertMany(leads);
  const clients=readJSON('clients.json');if(clients.length)await Client.insertMany(clients);
  const team=readJSON('team.json');if(team.length)await Team.insertMany(team);
  await c.collection('meta').insertOne({key:'migrated',at:new Date()});
  console.log('Migrated JSON data into MongoDB.');
}

/* ---------- db connection (cached for serverless) ---------- */
let connecting=null;
async function connectDB(){
  if(mongoose.connection.readyState===1)return;
  if(!connecting)connecting=mongoose.connect(MONGODB_URI,{serverSelectionTimeoutMS:15000}).then(migrate).catch(e=>{connecting=null;throw e});
  return connecting;
}

/* ---------- app ---------- */
app.set('trust proxy',1);
app.use(express.json({limit:'6mb'}));
app.use(express.static(PUBLIC_DIR));
const auth=(q,s,n)=>q.get('x-admin')===PASS?n():s.status(401).json({error:'unauthorized'});
const hits={};

app.post('/api/contact',async(q,s)=>{
  await connectDB();
  const t=Date.now();hits[q.ip]=(hits[q.ip]||[]).filter(x=>t-x<6e4);
  if(hits[q.ip].length>=3)return s.status(429).json({error:'Trop de demandes, réessayez dans une minute.'});
  hits[q.ip].push(t);
  const{name,phone,service,message}=q.body||{};
  if(!name||!phone)return s.status(400).json({error:'Nom et téléphone requis.'});
  await Lead.create({id:t,name:String(name).slice(0,80),phone:String(phone).slice(0,30),service:String(service||'').slice(0,60),message:String(message||'').slice(0,1000),status:'new',date:new Date()});
  s.json({ok:true});
});
app.get('/api/leads',auth,async(q,s)=>{await connectDB();s.json(await Lead.find().sort({id:-1}))});
app.patch('/api/leads/:id',auth,async(q,s)=>{
  await connectDB();
  const l=await Lead.findOne({id:+q.params.id});if(!l)return s.sendStatus(404);
  if(['new','contacted','won','lost'].includes(q.body.status))l.status=q.body.status;
  await l.save();s.json(l);
});
app.delete('/api/leads/:id',auth,async(q,s)=>{await connectDB();await Lead.deleteOne({id:+q.params.id});s.json({ok:true})});

app.get('/api/clients',async(q,s)=>{
  await connectDB();
  const d=await Client.find();
  for(const c of d){if(!isImg(c.thumb)){await resolveThumb(c);await c.save()}}
  s.json(d);
});
app.post('/api/clients',auth,async(q,s)=>{
  await connectDB();
  const{name,url,desc,thumb,logo}=q.body||{};
  if(!name||!url)return s.status(400).json({error:'Nom et lien requis.'});
  if(logo&&String(logo).length>3000000)return s.status(413).json({error:'Logo trop lourd (max 2 Mo).'});
  const c={id:Date.now(),name:String(name).slice(0,80),url:String(url).slice(0,300),desc:String(desc||'').slice(0,120),thumb:String(thumb||'').slice(0,300),logo:String(logo||'').slice(0,8000000)};
  await resolveThumb(c);await Client.create(c);s.json({ok:true,id:c.id});
});
app.patch('/api/clients/:id',auth,async(q,s)=>{
  await connectDB();
  const c=await Client.findOne({id:+q.params.id});if(!c)return s.sendStatus(404);
  const{name,url,desc,thumb,logo}=q.body||{};
  if(name!=null)c.name=String(name).slice(0,80);
  if(url!=null)c.url=String(url).slice(0,300);
  if(desc!=null)c.desc=String(desc).slice(0,120);
  if(thumb!=null)c.thumb=String(thumb).slice(0,300);
  if(logo!=null){if(String(logo).length>3000000)return s.status(413).json({error:'Logo trop lourd (max 2 Mo).'});c.logo=String(logo).slice(0,8000000)}
  await c.save();s.json(c);
});
app.delete('/api/clients/:id',auth,async(q,s)=>{await connectDB();await Client.deleteOne({id:+q.params.id});s.json({ok:true})});

app.get('/api/team',async(q,s)=>{await connectDB();s.json(await Team.find())});
app.post('/api/team',auth,async(q,s)=>{
  await connectDB();
  const{name,role,photo}=q.body||{};
  if(!name)return s.status(400).json({error:'Nom requis.'});
  if(photo&&String(photo).length>3000000)return s.status(413).json({error:'Image trop lourde (max 2 Mo).'});
  const m={id:Date.now(),name:String(name).slice(0,80),role:String(role||'').slice(0,80),photo:String(photo||'').slice(0,8000000)};
  await Team.create(m);s.json({ok:true,id:m.id});
});
app.patch('/api/team/:id',auth,async(q,s)=>{
  await connectDB();
  const m=await Team.findOne({id:+q.params.id});if(!m)return s.sendStatus(404);
  const{name,role,photo}=q.body||{};
  if(name!=null)m.name=String(name).slice(0,80);
  if(role!=null)m.role=String(role).slice(0,80);
  if(photo!=null)m.photo=String(photo).slice(0,8000000);
  await m.save();s.json(m);
});
app.delete('/api/team/:id',auth,async(q,s)=>{await connectDB();await Team.deleteOne({id:+q.params.id});s.json({ok:true})});

app.get('/api/testimonials',async(q,s)=>{await connectDB();s.json(await Testimonial.find())});
app.post('/api/testimonials',auth,async(q,s)=>{
  await connectDB();
  const{name,text,role}=q.body||{};
  if(!name||!text)return s.status(400).json({error:'Nom et texte requis.'});
  const m={id:Date.now(),name:String(name).slice(0,80),text:String(text).slice(0,500),role:String(role||'').slice(0,80)};
  await Testimonial.create(m);s.json({ok:true,id:m.id});
});
app.patch('/api/testimonials/:id',auth,async(q,s)=>{
  await connectDB();
  const m=await Testimonial.findOne({id:+q.params.id});if(!m)return s.sendStatus(404);
  const{name,text,role}=q.body||{};
  if(name!=null)m.name=String(name).slice(0,80);
  if(text!=null)m.text=String(text).slice(0,500);
  if(role!=null)m.role=String(role).slice(0,80);
  await m.save();s.json(m);
});
app.delete('/api/testimonials/:id',auth,async(q,s)=>{await connectDB();await Testimonial.deleteOne({id:+q.params.id});s.json({ok:true})});

app.get('/api/partners',async(q,s)=>{await connectDB();s.json(await Partner.find())});
app.post('/api/partners',auth,async(q,s)=>{
  await connectDB();
  const{name,url,logo}=q.body||{};
  if(!name||!url)return s.status(400).json({error:'Nom et lien requis.'});
  if(logo&&String(logo).length>3000000)return s.status(413).json({error:'Logo trop lourd (max 2 Mo).'});
  const m={id:Date.now(),name:String(name).slice(0,80),url:String(url).slice(0,300),logo:String(logo||'').slice(0,8000000)};
  await Partner.create(m);s.json({ok:true,id:m.id});
});
app.patch('/api/partners/:id',auth,async(q,s)=>{
  await connectDB();
  const m=await Partner.findOne({id:+q.params.id});if(!m)return s.sendStatus(404);
  const{name,url,logo}=q.body||{};
  if(name!=null)m.name=String(name).slice(0,80);
  if(url!=null)m.url=String(url).slice(0,300);
  if(logo!=null){if(String(logo).length>3000000)return s.status(413).json({error:'Logo trop lourd (max 2 Mo).'});m.logo=String(logo).slice(0,8000000)}
  await m.save();s.json(m);
});
app.delete('/api/partners/:id',auth,async(q,s)=>{await connectDB();await Partner.deleteOne({id:+q.params.id});s.json({ok:true})});

module.exports=app;
module.exports.connectDB=connectDB;