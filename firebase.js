// ===== LEARNER PORTAL - FIREBASE ONLY - QUIZZES SPLIT =====
const firebaseConfig = {
  apiKey: "AIzaSyCbrhyddNrOnz58VHsogepQ6uK5fB7oH1M",
  authDomain: "my-cat-portal.firebaseapp.com",
  projectId: "my-cat-portal",
  storageBucket: "my-cat-portal.firebasestorage.app",
  messagingSenderId: "1014638324831",
  appId: "1:1014638324831:web:ca5b1b608a12ce4df5ffea"
};
let db = null;
try{
  firebase.initializeApp(firebaseConfig);
  db = firebase.firestore();
  console.log("Firebase Connected ✅");
}catch(e){ console.log("Firebase init fail", e); }

let DB = null;
let current = null;
let knownQuizIds = new Set();
let savingCloud = false;

function defaultDB(){
  return {users:[{name:'',surname:'',title:'Mr',user:'admin',pass:'Admin@123',role:'admin',school:'',grade:'',grades:[],cell:'',email:'',pic:'',parentName:'',parentSurname:'',parentRel:'',parentCell:'',parentAlt:'',subject:'',failed:0,locked:false,status:'Approved'}],notes:[],attendance:[],resets:[],announcements:[],quizzes:[],assignments:[],contents:[],questions:[],chats:[],results:[],pats:[],patSubs:[],assignSubs:[]};
}

const LOCAL_KEY = 'portalDB_v2';

function ensureQuizIds(){
  if(!DB.quizzes) DB.quizzes = [];
  DB.quizzes.forEach((q,i)=>{
    if(!q.id) q.id = 'quiz_' + Date.now() + '_' + i + '_' + Math.random().toString(36).slice(2,7);
  });
}

function refreshUI(oldPic){
  try{ localStorage.setItem(LOCAL_KEY, JSON.stringify(DB)); }catch(e){}
  if(typeof fillSchools === 'function') fillSchools();
  if(current){
    let fresh = DB.users.find(u=>u.user===current.user);
    if(fresh) current = fresh;
    if(current.pic !== oldPic && typeof updateGreeting === 'function') updateGreeting();
    let dash = document.getElementById('dashPage');
    if(dash && !dash.classList.contains('hidden') && typeof renderDash === 'function') renderDash();
  }
}

async function save(){
  if(!DB) return;
  ensureQuizIds();
  try{ localStorage.setItem(LOCAL_KEY, JSON.stringify(DB)); }catch(e){}
  try{ localStorage.removeItem('portalDB'); }catch(e){}
  if(!db) return;
  savingCloud = true;
  try{
    // Main doc WITHOUT quizzes - this frees the 1MB
    let mainDB = {...DB, quizzes: []};
    await db.collection("portal").doc("main").set({
      data: JSON.stringify(mainDB),
      updatedAt: new Date().toISOString()
    });

    // Each quiz = its own document
    let batch = db.batch();
    let currentIds = new Set();
    DB.quizzes.forEach((q,i)=>{
      currentIds.add(q.id);
      batch.set(db.collection("quizzes").doc(q.id), {
        data: JSON.stringify(q),
        order: i,
        updatedAt: new Date().toISOString()
      });
    });
    // Delete quizzes we knew about that user deleted
    knownQuizIds.forEach(id=>{
      if(!currentIds.has(id)) batch.delete(db.collection("quizzes").doc(id));
    });
    await batch.commit();
    knownQuizIds = currentIds;

    let s = document.getElementById("syncStatus");
    if(s) s.innerText = "☁️ Sync: Connected ✅";
  }catch(e){
    console.log("saveCloud fail", e);
    let s = document.getElementById("syncStatus");
    if(s) s.innerText = "⚠️ Sync: Offline - saved locally";
  }
  setTimeout(()=>{ savingCloud = false; }, 500);
}

async function loadCloud(){
  try{ localStorage.removeItem('portalDB'); }catch(e){}
  if(!db){
    DB = JSON.parse(localStorage.getItem(LOCAL_KEY)||'null') || defaultDB();
    if(typeof fillSchools === 'function') fillSchools();
    if(typeof tryAutoLogin === 'function') tryAutoLogin();
    return;
  }
  try{
    let doc = await db.collection("portal").doc("main").get();
    let oldQuizzes = [];
    if(doc.exists && doc.data().data){
      DB = JSON.parse(doc.data().data);
      oldQuizzes = DB.quizzes || []; // migration: quizzes still inside main
    } else {
      DB = JSON.parse(localStorage.getItem(LOCAL_KEY)||'null') || defaultDB();
      oldQuizzes = DB.quizzes || [];
    }

    // Load split quizzes
    let snap = await db.collection("quizzes").get();
    if(!snap.empty){
      let list = [];
      snap.forEach(d=>{
        knownQuizIds.add(d.id);
        try{ list.push({order: d.data().order ?? 0, quiz: JSON.parse(d.data().data)}); }catch(e){}
      });
      list.sort((a,b)=>a.order-b.order);
      DB.quizzes = list.map(x=>x.quiz);
    } else {
      DB.quizzes = oldQuizzes;
      ensureQuizIds();
      if(DB.quizzes.length) await save(); // migrate old quizzes out of main
    }

    if(!DB.pats) DB.pats=[];
    if(!DB.patSubs) DB.patSubs=[];
    if(!DB.assignSubs) DB.assignSubs=[];
    ensureQuizIds();
    refreshUI(current ? current.pic : null);
    if(typeof tryAutoLogin === 'function') tryAutoLogin();
    let s = document.getElementById("syncStatus");
    if(s) s.innerText = "☁️ Sync: Connected ✅";

    // Live sync: main doc (keep our quizzes)
    db.collection("portal").doc("main").onSnapshot(snap=>{
      if(savingCloud || !snap.exists || !snap.data().data) return;
      let newDB = JSON.parse(snap.data().data);
      newDB.quizzes = DB.quizzes;
      if(JSON.stringify(newDB) === JSON.stringify(DB)) return;
      let oldPic = current ? current.pic : null;
      DB = newDB;
      refreshUI(oldPic);
    });

    // Live sync: quizzes collection
    db.collection("quizzes").onSnapshot(snap=>{
      if(savingCloud) return;
      let list = [];
      knownQuizIds = new Set();
      snap.forEach(d=>{
        knownQuizIds.add(d.id);
        try{ list.push({order: d.data().order ?? 0, quiz: JSON.parse(d.data().data)}); }catch(e){}
      });
      list.sort((a,b)=>a.order-b.order);
      let newQuizzes = list.map(x=>x.quiz);
      if(JSON.stringify(newQuizzes) === JSON.stringify(DB.quizzes)) return;
      DB.quizzes = newQuizzes;
      refreshUI(current ? current.pic : null);
    });

  }catch(e){
    console.log("loadCloud fail", e);
    DB = JSON.parse(localStorage.getItem(LOCAL_KEY)||'null') || defaultDB();
    if(typeof fillSchools === 'function') fillSchools();
    if(typeof tryAutoLogin === 'function') tryAutoLogin();
    let s = document.getElementById("syncStatus");
    if(s) s.innerText = "⚠️ Sync: Offline - using local data";
  }
}
loadCloud();