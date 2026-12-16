// ===== LEARNER PORTAL - FIREBASE ONLY =====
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
function defaultDB(){
  return {users:[{name:'',surname:'',title:'Mr',user:'admin',pass:'Admin@123',role:'admin',school:'',grade:'',grades:[],cell:'',email:'',pic:'',parentName:'',parentSurname:'',parentRel:'',parentCell:'',parentAlt:'',subject:'',failed:0,locked:false,status:'Approved'}],notes:[],attendance:[],resets:[],announcements:[],quizzes:[],assignments:[],contents:[],questions:[],chats:[],results:[],pats:[],patSubs:[],assignSubs:[]};
}

// NEW KEY - old my-cat-pc site used 'portalDB', we never use it again
const LOCAL_KEY = 'portalDB_v2';

async function save(){
  try{ localStorage.setItem(LOCAL_KEY, JSON.stringify(DB)); }catch(e){}
  // Delete the old poisoned key so it can never come back
  try{ localStorage.removeItem('portalDB'); }catch(e){}
  if(!db || !DB) return;
  try{
    await db.collection("portal").doc("main").set({ data: JSON.stringify(DB), updatedAt: new Date().toISOString() });
    let s = document.getElementById("syncStatus");
    if(s) s.innerText = "☁️ Sync: Connected ✅";
  }catch(e){
    console.log("saveCloud fail", e);
    let s = document.getElementById("syncStatus");
    if(s) s.innerText = "⚠️ Sync: Offline - saved locally";
  }
}
async function loadCloud(){
  // Always delete the old key first - this stops my-cat-pc from contaminating us
  try{ localStorage.removeItem('portalDB'); }catch(e){}
  if(!db){
    DB = JSON.parse(localStorage.getItem(LOCAL_KEY)||'null') || defaultDB();
    if(typeof fillSchools === 'function') fillSchools();
    if(typeof tryAutoLogin === 'function') tryAutoLogin();
    return;
  }
  try{
    let doc = await db.collection("portal").doc("main").get();
    if(doc.exists && doc.data().data){
      // CLOUD WINS - ignore phone's old local copy completely
      DB = JSON.parse(doc.data().data);
    } else {
      DB = JSON.parse(localStorage.getItem(LOCAL_KEY)||'null') || defaultDB();
      await save();
    }
    if(!DB.pats) DB.pats=[];
    if(!DB.patSubs) DB.patSubs=[];
    if(!DB.assignSubs) DB.assignSubs=[];
    if(typeof fillSchools === 'function') fillSchools();
    if(typeof tryAutoLogin === 'function') tryAutoLogin();
    let s = document.getElementById("syncStatus");
    if(s) s.innerText = "☁️ Sync: Connected ✅";
    db.collection("portal").doc("main").onSnapshot(snap=>{
      if(!snap.exists) return;
      let d = snap.data();
      if(!d.data) return;
      let newDB = JSON.parse(d.data);
      if(JSON.stringify(newDB) === JSON.stringify(DB)) return;
      let oldPic = current ? current.pic : null;
      DB = newDB;
      try{ localStorage.setItem(LOCAL_KEY, JSON.stringify(DB)); }catch(e){}
      if(typeof fillSchools === 'function') fillSchools();
      if(current){
        let fresh = DB.users.find(u=>u.user===current.user);
        if(fresh) current = fresh;
        if(current.pic !== oldPic){
          if(typeof updateGreeting === 'function') updateGreeting();
        }
        let dash = document.getElementById('dashPage');
        if(dash && !dash.classList.contains('hidden')){
          if(typeof renderDash === 'function') renderDash();
        }
      }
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