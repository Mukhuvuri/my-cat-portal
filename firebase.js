// ===== LEARNER PORTAL - FIREBASE ONLY - QUIZZES + FILES SPLIT =====
const firebaseConfig = {
  apiKey: "AIzaSyCbrhyddNrOnz58VHsogepQ6uK5fB7oH1M",
  authDomain: "my-cat-portal.firebaseapp.com",
  projectId: "my-cat-portal",
  storageBucket: "my-cat-portal.firebasestorage.app",
  messagingSenderId: "1014638324831",
  appId: "1:1014638324831:web:ca5b1b608a12ce4df5ffea"
};
let db = null;
try{ firebase.initializeApp(firebaseConfig); db = firebase.firestore(); console.log("Firebase Connected ✅"); }
catch(e){ console.log("Firebase init fail", e); }

let DB = null, current = null;
let knownQuizIds = new Set(), savingCloud = false;
let savedFiles = {}; // docId -> length already uploaded
const LOCAL_KEY = 'portalDB_v2';
const FILE_KEYS = ['notes','contents','assignments','pats','assignSubs','patSubs'];

function defaultDB(){
  return {users:[{name:'',surname:'',title:'Mr',user:'admin',pass:'Admin@123',role:'admin',school:'',grade:'',grades:[],cell:'',email:'',pic:'',parentName:'',parentSurname:'',parentRel:'',parentCell:'',parentAlt:'',subject:'',failed:0,locked:false,status:'Approved'}],notes:[],attendance:[],resets:[],announcements:[],quizzes:[],assignments:[],contents:[],questions:[],chats:[],results:[],pats:[],patSubs:[],assignSubs:[]};
}
function newId(p){ return p+'_'+Date.now()+'_'+Math.random().toString(36).slice(2,8); }
function ensureIds(){
  if(!DB.quizzes) DB.quizzes=[];
  DB.quizzes.forEach(q=>{ if(!q.id) q.id=newId('quiz'); });
  FILE_KEYS.forEach(k=>{ (DB[k]||[]).forEach(it=>{ if((it.docData||it.docName) && !it.docId) it.docId=newId('file'); }); });
}
function refreshUI(oldPic){
  try{ localStorage.setItem(LOCAL_KEY, JSON.stringify(DB)); }catch(e){}
  if(typeof fillSchools==='function') fillSchools();
  if(current){
    let fresh=DB.users.find(u=>u.user===current.user);
    if(fresh) current=fresh;
    if(current.pic!==oldPic && typeof updateGreeting==='function') updateGreeting();
    let dash=document.getElementById('dashPage');
    if(dash && !dash.classList.contains('hidden') && typeof renderDash==='function') renderDash();
  }
}
async function uploadFile(it){
  if(!it.docData || savedFiles[it.docId]===it.docData.length) return;
  const SIZE=700000, chunks=Math.ceil(it.docData.length/SIZE);
  let batch=db.batch();
  batch.set(db.collection('files').doc(it.docId),{docName:it.docName||'',chunks:chunks,updatedAt:new Date().toISOString()});
  for(let i=0;i<chunks;i++){
    batch.set(db.collection('fileChunks').doc(it.docId+'_'+i),
      {fileId:it.docId,index:i,data:it.docData.slice(i*SIZE,(i+1)*SIZE)});
  }
  await batch.commit();
  savedFiles[it.docId]=it.docData.length;
}
async function fetchFile(docId){
  let snap=await db.collection('fileChunks').where('fileId','==',docId).get();
  let parts=[];
  snap.forEach(d=>parts[d.data().index]=d.data().data);
  return parts.join('');
}
async function attachFiles(){
  let jobs=[];
  FILE_KEYS.forEach(k=>{ (DB[k]||[]).forEach(it=>{
    if(it.docId && !it.docData) jobs.push(fetchFile(it.docId).then(data=>{
      if(data){ it.docData=data; savedFiles[it.docId]=data.length; }
    }).catch(()=>{}));
    else if(it.docId && it.docData && !savedFiles[it.docId]){ /* old file in main, will migrate on save */ }
  });});
  await Promise.all(jobs);
}

async function save(){
  if(!DB) return;
  ensureIds();
  try{ localStorage.setItem(LOCAL_KEY, JSON.stringify(DB)); }catch(e){}
  try{ localStorage.removeItem('portalDB'); }catch(e){}
  if(!db) return;
  savingCloud=true;
  try{
    // 1) Upload new files separately, chunked
    for(let k of FILE_KEYS) for(let it of (DB[k]||[])) await uploadFile(it);

    // 2) Main doc without quizzes and without docData
    let mainDB=JSON.parse(JSON.stringify(DB));
    mainDB.quizzes=[];
    FILE_KEYS.forEach(k=>{ (mainDB[k]||[]).forEach(it=>{ delete it.docData; }); });
    await db.collection('portal').doc('main').set({data:JSON.stringify(mainDB),updatedAt:new Date().toISOString()});

    // 3) Quizzes separate
    let batch=db.batch(), currentIds=new Set();
    DB.quizzes.forEach((q,i)=>{ currentIds.add(q.id);
      batch.set(db.collection('quizzes').doc(q.id),{data:JSON.stringify(q),order:i,updatedAt:new Date().toISOString()}); });
    knownQuizIds.forEach(id=>{ if(!currentIds.has(id)) batch.delete(db.collection('quizzes').doc(id)); });
    await batch.commit(); knownQuizIds=currentIds;

    let s=document.getElementById('syncStatus'); if(s) s.innerText='☁️ Sync: Connected ✅';
  }catch(e){
    console.log('saveCloud fail',e);
    let s=document.getElementById('syncStatus'); if(s) s.innerText='⚠️ Sync: Offline - saved locally';
  }
  setTimeout(()=>{savingCloud=false;},500);
}

async function loadCloud(){
  try{ localStorage.removeItem('portalDB'); }catch(e){}
  if(!db){
    DB=JSON.parse(localStorage.getItem(LOCAL_KEY)||'null')||defaultDB();
    if(typeof fillSchools==='function') fillSchools();
    if(typeof tryAutoLogin==='function') tryAutoLogin();
    return;
  }
  try{
    let doc=await db.collection('portal').doc('main').get();
    let oldQuizzes=[];
    if(doc.exists && doc.data().data){ DB=JSON.parse(doc.data().data); oldQuizzes=DB.quizzes||[]; }
    else { DB=JSON.parse(localStorage.getItem(LOCAL_KEY)||'null')||defaultDB(); oldQuizzes=DB.quizzes||[]; }

    let snap=await db.collection('quizzes').get();
    if(!snap.empty){
      let list=[]; snap.forEach(d=>{ knownQuizIds.add(d.id);
        try{ list.push({order:d.data().order??0,quiz:JSON.parse(d.data().data)}); }catch(e){} });
      list.sort((a,b)=>a.order-b.order); DB.quizzes=list.map(x=>x.quiz);
    } else DB.quizzes=oldQuizzes;

    ['pats','patSubs','assignSubs'].forEach(k=>{ if(!DB[k]) DB[k]=[]; });
    ensureIds();
    await attachFiles();          // bring files back into memory for downloadDoc()
    refreshUI(current?current.pic:null);
    if(typeof tryAutoLogin==='function') tryAutoLogin();
    let s=document.getElementById('syncStatus'); if(s) s.innerText='☁️ Sync: Connected ✅';

    // Migrate old quizzes/files still inside main
    if(oldQuizzes.length || FILE_KEYS.some(k=>(DB[k]||[]).some(it=>it.docData && !savedFiles[it.docId]))) await save();

    db.collection('portal').doc('main').onSnapshot(async snap=>{
      if(savingCloud || !snap.exists || !snap.data().data) return;
      let cache={};
      FILE_KEYS.forEach(k=>(DB[k]||[]).forEach(it=>{ if(it.docId&&it.docData) cache[it.docId]=it.docData; }));
      let newDB=JSON.parse(snap.data().data); newDB.quizzes=DB.quizzes;
      FILE_KEYS.forEach(k=>(newDB[k]||[]).forEach(it=>{ if(cache[it.docId]) it.docData=cache[it.docId]; }));
      if(JSON.stringify(newDB)===JSON.stringify(DB)) return;
      let oldPic=current?current.pic:null; DB=newDB; ensureIds();
      await attachFiles(); refreshUI(oldPic);
    });

    db.collection('quizzes').onSnapshot(snap=>{
      if(savingCloud) return;
      let list=[]; knownQuizIds=new Set();
      snap.forEach(d=>{ knownQuizIds.add(d.id);
        try{ list.push({order:d.data().order??0,quiz:JSON.parse(d.data().data)}); }catch(e){} });
      list.sort((a,b)=>a.order-b.order);
      let nq=list.map(x=>x.quiz);
      if(JSON.stringify(nq)===JSON.stringify(DB.quizzes)) return;
      DB.quizzes=nq; refreshUI(current?current.pic:null);
    });
  }catch(e){
    console.log('loadCloud fail',e);
    DB=JSON.parse(localStorage.getItem(LOCAL_KEY)||'null')||defaultDB();
    if(typeof fillSchools==='function') fillSchools();
    if(typeof tryAutoLogin==='function') tryAutoLogin();
    let s=document.getElementById('syncStatus'); if(s) s.innerText='⚠️ Sync: Offline - using local data';
  }
}
loadCloud();