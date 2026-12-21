// ===== files.js V2 - TRUE ONLINE - Firebase Storage + IndexedDB backup =====
// ADD-ONLY - Old code in script.js stays, this overrides upload/download only.
// ALL types: PDF, Word, Excel, PPT, Images, ZIP, Video - ANY size.

const FILE_DB_NAME = 'PortalAllFilesDB';
const FILE_STORE = 'files';

function fileDB(){
  return new Promise((resolve, reject)=>{
    let req = indexedDB.open(FILE_DB_NAME, 1);
    req.onupgradeneeded = ()=>{ if(!req.result.objectStoreNames.contains(FILE_STORE)) req.result.createObjectStore(FILE_STORE); };
    req.onsuccess = ()=> resolve(req.result);
    req.onerror = ()=> reject(req.error);
  });
}
async function filePut(id, blob){
  let db = await fileDB();
  return new Promise((res, rej)=>{
    let tx = db.transaction(FILE_STORE, 'readwrite');
    tx.objectStore(FILE_STORE).put(blob, id);
    tx.oncomplete = ()=> res(true);
    tx.onerror = ()=> rej(tx.error);
  });
}
async function fileGet(id){
  let db = await fileDB();
  return new Promise((res, rej)=>{
    let req = db.transaction(FILE_STORE, 'readonly').objectStore(FILE_STORE).get(id);
    req.onsuccess = ()=> res(req.result || null);
    req.onerror = ()=> rej(req.error);
  });
}

// Upload: 1) Firebase Storage (online, all devices) 2) IndexedDB (offline backup)
async function storeUpload(file){
  if(!file) return null;
  let docId = 'file_' + Date.now() + '_' + Math.random().toString(36).slice(2,9);
  let downloadURL = '';
  // Try Firebase Storage first - TRUE ONLINE
  try{
    if(typeof firebase !== 'undefined' && firebase.storage){
      let storage = firebase.storage();
      let ref = storage.ref('portal-files/' + docId + '_' + file.name);
      let snap = await ref.put(file);
      downloadURL = await snap.ref.getDownloadURL();
    }
  }catch(e){ console.log('Storage upload fail, using local backup:', e); }
  // Always keep local backup too
  try{ await filePut(docId, file); }catch(e){}
  if(!downloadURL){
    // If Storage blocked, we still save locally - teacher on same device can still download
    console.log('Saved locally only - check Storage Rules in Firebase Console');
  }
  return { docId: docId, docName: file.name, docType: file.type || '', docSize: file.size, docURL: downloadURL, docData: '' };
}

// Download: 1) Firebase URL (any device) 2) IndexedDB (same device) 3) Old base64
async function openStoredDoc(item){
  if(!item) return alert('No document');
  if(item.docURL){
    let a = document.createElement('a'); a.href = item.docURL; a.download = item.docName || 'document'; a.target = '_blank'; document.body.appendChild(a); a.click(); a.remove(); return;
  }
  if(item.docId){
    let blob = await fileGet(item.docId);
    if(blob){
      let url = URL.createObjectURL(blob);
      let a = document.createElement('a'); a.href = url; a.download = item.docName || 'document'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(()=> URL.revokeObjectURL(url), 5000); return;
    }
  }
  if(item.docData){ let a = document.createElement('a'); a.href = item.docData; a.download = item.docName || 'document'; a.click(); return; }
  alert('File not found online. Re-upload it. If you see "permission denied" in Console, fix Storage Rules - Step 3 below.');
}

document.addEventListener('DOMContentLoaded', ()=>{
  ['nFile','cFile','aFile','patFile'].forEach(id=>{ let el=document.getElementById(id); if(el) el.removeAttribute('accept'); });
});
setInterval(()=>{ document.querySelectorAll('input[type="file"]').forEach(el=>{ if(!el.id.includes('Pic') && el.id!=='rPic' && el.id!=='adminPic') el.removeAttribute('accept'); }); }, 1000);

// ===== OVERRIDES - Same names, this wins, old stays =====
function addNote(){
  let f=document.getElementById('nFile'); let grades=getSelectedGrades('n');
  (async()=>{ let file=(f&&f.files[0])?f.files[0]:null; let s=file?await storeUpload(file):null; if(file&&!s)return;
    DB.notes.push({title:nTitle.value,text:nText.value,grades:grades,grade:grades[0],docName:s?s.docName:'',docData:'',docId:s?s.docId:'',docType:s?s.docType:'',docSize:s?s.docSize:0,docURL:s?s.docURL:'',school:current.school,by:ukey(current)}); save(); openPage('notes'); })();
}
function addContent(){
  let f=document.getElementById('cFile'); let grades=getSelectedGrades('c');
  (async()=>{ let file=(f&&f.files[0])?f.files[0]:null; let s=file?await storeUpload(file):null; if(file&&!s)return;
    DB.contents.push({title:cTitle.value,text:cText.value,grades:grades,grade:grades[0],docName:s?s.docName:'',docData:'',docId:s?s.docId:'',docType:s?s.docType:'',docSize:s?s.docSize:0,docURL:s?s.docURL:'',school:current.school,by:ukey(current),appear:cAppear.value||today()}); save(); openPage('content'); })();
}
function addAssign(){
  let f=document.getElementById('aFile'); let grades=getSelectedGrades('a');
  (async()=>{ let file=(f&&f.files[0])?f.files[0]:null; let s=file?await storeUpload(file):null; if(file&&!s)return;
    DB.assignments.push({title:aTitle.value,text:aText.value,grades:grades,grade:grades[0],docName:s?s.docName:'',docData:'',docId:s?s.docId:'',docType:s?s.docType:'',docSize:s?s.docSize:0,docURL:s?s.docURL:'',appear:aAppear.value||today(),due:aDue.value||today(),school:current.school,by:ukey(current)}); save(); openPage('assignment'); })();
}
function addPat(){
  let f=document.getElementById('patFile'); let grades=getSelectedGrades('pat');
  (async()=>{ let file=(f&&f.files[0])?f.files[0]:null; let s=file?await storeUpload(file):null; if(file&&!s)return;
    DB.pats.push({title:patTitle.value,text:patText.value,grades:grades,grade:grades[0],docName:s?s.docName:'',docData:'',docId:s?s.docId:'',docType:s?s.docType:'',docSize:s?s.docSize:0,docURL:s?s.docURL:'',appear:patAppear.value||today(),due:patDue.value||today(),school:current.school,by:ukey(current)}); save(); openPage('pat'); })();
}
function submitAssign(assignIdx){
  let inp=document.getElementById('assignSub_'+assignIdx); if(!inp||!inp.files[0]) return alert('Choose your Assignment file first - Drop Box');
  (async()=>{ let s=await storeUpload(inp.files[0]); if(!s)return;
    DB.assignSubs.push({assignIdx:assignIdx,learner:ukey(current),school:current.school,docName:s.docName,docData:'',docId:s.docId,docType:s.docType,docSize:s.docSize,docURL:s.docURL,date:today()}); save(); alert('Assignment Submitted: '+s.docName); openPage('assignment'); })();
}
function submitPat(patIdx){
  let inp=document.getElementById('patSub_'+patIdx); if(!inp||!inp.files[0]) return alert('Choose your PAT file first - Drop Box');
  (async()=>{ let s=await storeUpload(inp.files[0]); if(!s)return;
    DB.patSubs.push({patIdx:patIdx,learner:ukey(current),school:current.school,docName:s.docName,docData:'',docId:s.docId,docType:s.docType,docSize:s.docSize,docURL:s.docURL,date:today()}); save(); alert('PAT Submitted: '+s.docName); openPage('pat'); })();
}
function downloadDoc(key, idx){ openStoredDoc(DB[key][idx]); }
function downloadPatSub(idx){ openStoredDoc(DB.patSubs[idx]); }
function downloadAssignSub(idx){ openStoredDoc(DB.assignSubs[idx]); }