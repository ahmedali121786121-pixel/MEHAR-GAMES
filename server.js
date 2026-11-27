require('dotenv').config();
const express=require('express');
const path=require('path');
const fs=require('fs');
const crypto=require('crypto');
const session=require('express-session');
const multer=require('multer');

const app=express();
const PORT=3005;
const DATA=path.join(__dirname,'private-data');
const UPLOADS=path.join(DATA,'payment-slips');
const DB=path.join(DATA,'requests.json');

fs.mkdirSync(UPLOADS,{recursive:true});
if(!fs.existsSync(DB))fs.writeFileSync(DB,'[]');

if(!process.env.ADMIN_PASSWORD||!process.env.SESSION_SECRET)
 throw new Error('Missing Admin security settings in .env');

app.set('trust proxy',1);
app.use(express.json({limit:'100kb'}));
app.use(express.urlencoded({extended:true}));
app.use(session({
 name:'mehar_admin_session',
 secret:process.env.SESSION_SECRET,
 resave:false,
 saveUninitialized:false,
 cookie:{httpOnly:true,sameSite:'strict',secure:'auto',maxAge:7200000}
}));
app.use(express.static(path.join(__dirname,'public')));

const readDB=()=>JSON.parse(fs.readFileSync(DB,'utf8'));
const saveDB=data=>fs.writeFileSync(DB,JSON.stringify(data,null,2));
const adminOnly=(req,res,next)=>{
 if(req.session?.isAdmin)return next();
 res.status(401).json({error:'Admin login required'});
};

const storage=multer.diskStorage({
 destination:(req,file,cb)=>cb(null,UPLOADS),
 filename:(req,file,cb)=>{
  const ext={ 'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp' }[file.mimetype];
  cb(null,crypto.randomBytes(20).toString('hex')+ext);
 }
});
const upload=multer({
 storage,
 limits:{fileSize:5*1024*1024},
 fileFilter:(req,file,cb)=>{
  if(!['image/jpeg','image/png','image/webp'].includes(file.mimetype))
   return cb(new Error('Only JPG, PNG and WEBP images allowed'));
  cb(null,true);
 }
});

app.get('/',(req,res)=>res.sendFile(path.join(__dirname,'public','index.html')));
app.get('/admin',(req,res)=>res.sendFile(path.join(__dirname,'public','admin.html')));

app.post('/api/admin/login',(req,res)=>{
 const a=crypto.createHash('sha256').update(String(req.body.password||'')).digest();
 const b=crypto.createHash('sha256').update(process.env.ADMIN_PASSWORD).digest();
 if(!crypto.timingSafeEqual(a,b))return res.status(401).json({error:'Incorrect password'});
 req.session.isAdmin=true;
 res.json({success:true});
});

app.post('/api/admin/logout',adminOnly,(req,res)=>{
 req.session.destroy(()=>res.json({success:true}));
});

app.get('/api/admin/requests',adminOnly,(req,res)=>res.json(readDB()));

app.get('/api/admin/slip/:filename',adminOnly,(req,res)=>{
 const filename=path.basename(req.params.filename);
 const file=path.join(UPLOADS,filename);
 if(!fs.existsSync(file))return res.sendStatus(404);
 res.sendFile(file);
});

/* Customer Plus status: tied to this browser/device ID */
app.get('/api/plus-status',(req,res)=>{
 const id=String(req.query.clientId||'');
 if(!/^[a-f0-9-]{30,40}$/i.test(id))
  return res.status(400).json({error:'Invalid customer ID'});
 const active=readDB().some(r=>r.clientId===id&&r.status==='approved');
 res.json({plusActive:active});
});

/* Customer submits JazzCash payment proof */
app.post('/api/payment-request',upload.single('screenshot'),(req,res)=>{
 if(!req.file)return res.status(400).json({error:'Payment screenshot required'});
 const name=String(req.body.name||'').trim().slice(0,80);
 const mobile=String(req.body.mobile||'').trim().slice(0,30);
 const clientId=String(req.body.clientId||'');
 if(!name||!mobile||!/^[a-f0-9-]{30,40}$/i.test(clientId)){
  fs.unlinkSync(req.file.path);
  return res.status(400).json({error:'Please enter valid details'});
 }
 const requests=readDB();
 const pending=requests.some(r=>r.clientId===clientId&&r.status==='pending');
 if(pending){
  fs.unlinkSync(req.file.path);
  return res.status(409).json({error:'You already have a pending request'});
 }
 requests.push({
  id:crypto.randomUUID(),clientId,name,mobile,
  screenshot:req.file.filename,status:'pending',
  createdAt:new Date().toISOString()
 });
 saveDB(requests);
 res.json({success:true,message:'Payment submitted. Await Admin approval.'});
});

/* Admin approves or rejects a payment */
app.post('/api/admin/requests/:id/decision',adminOnly,(req,res)=>{
 const decision=req.body.decision;
 if(!['approved','rejected'].includes(decision))
  return res.status(400).json({error:'Invalid decision'});
 const requests=readDB();
 const item=requests.find(r=>r.id===req.params.id);
 if(!item)return res.status(404).json({error:'Request not found'});
 item.status=decision;
 item.reviewedAt=new Date().toISOString();
 saveDB(requests);
 res.json({success:true,request:item});
});

app.use((err,req,res,next)=>{
 console.error(err.message);
 res.status(400).json({error:err.message||'Request failed'});
});

app.listen(PORT,'0.0.0.0',()=>console.log('MEHAR GAMES running on port '+PORT));
