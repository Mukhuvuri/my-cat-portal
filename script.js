// DB, current and save() now come from firebase.js - LIVE SYNC
function uname(u){ return (u && (u.user || u.username)) || 'No username'; }
function ukey(u){ return (u && (u.user || u.username)) || ''; }
function findUser(name){ return DB.users.find(x=> (x.user||x.username) === name); }
function show(a,b){var x=document.getElementById(a);if(x)x.classList.remove('hidden');var y=document.getElementById(b);if(y)y.classList.add('hidden');}
function showForgot(){show('forgotBox','loginBox')}
function isStrong(p){return /[A-Z]/.test(p)&&/[a-z]/.test(p)&&/[0-9]/.test(p)&&/[^A-Za-z0-9]/.test(p)}
function sentenceCase(s){s=(s||'').trim().toLowerCase();return s?s[0].toUpperCase()+s.slice(1):''}
function formatCell(v){v=(v||'').replace(/\D/g,'');if(v.length>10) throw new Error('Cell must not be more than 10 digits');if(v&&v[0]!=='0') throw new Error('Cell must start with 0');return v?'+27'+v.slice(1):''}
function isValidEmail(e){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e||'')}
function getSchools(){if(!DB) return [];return [...new Set(DB.users.filter(u=>u.role==='admin'&&u.school).map(u=>u.school))]}
function fillSchools(){let s=document.getElementById('rSchoolSelect');if(!s)return;s.innerHTML='<option value="">-- Select School --</option>'+getSchools().map(x=>`<option>${x}</option>`).join('')+'<option value="NEW">Type New School...</option>'}
function schoolSelectChange(){let v=document.getElementById('rSchoolSelect').value;if(v&&v!=='NEW')document.getElementById('rSchool').value=v;else if(v==='NEW')document.getElementById('rSchool').value=''}
function sameSchool(a,b){return a&&b&&a.trim().toLowerCase()===b.trim().toLowerCase()}
function isMainAdmin(){return !!(current&&(current.isMain===true||ukey(current)==='admin'));}
function requireMain(){if(!isMainAdmin()){alert('Only Main Admin can do this!');return false;}return true;}
function isMainUser(u){return !!(u&&(u.isMain===true||ukey(u)==='admin'));}
function myLearners(){return DB.users.filter(u=>u.role==='learner'&&sameSchool(u.school,current.school)&&(u.status==='Approved'||!u.status))}
function myPendingLearners(){return DB.users.filter(u=>u.role==='learner'&&sameSchool(u.school,current.school)&&u.status==='Pending')}
function myRejectedLearners(){return DB.users.filter(u=>u.role==='learner'&&sameSchool(u.school,current.school)&&u.status==='Rejected')}
function myAdmins(){return DB.users.filter(u=>u.role==='admin'&&sameSchool(u.school,current.school))}
function today(){return new Date().toISOString().slice(0,10)}
function readPic(input,cb){
  let f=input.files[0];if(!f)return cb('');
  let r=new FileReader();
  r.onload=e=>{
    let img=new Image();
    img.onload=()=>{
      let canvas=document.createElement('canvas');
      let max=300;
      let w=img.width, h=img.height;
      if(w>h){ if(w>max){ h=h*max/w; w=max; } }
      else{ if(h>max){ w=w*max/h; h=max; } }
      canvas.width=w; canvas.height=h;
      canvas.getContext('2d').drawImage(img,0,0,w,h);
      let small = canvas.toDataURL('image/jpeg', 0.7);
      cb(small);
    };
    img.src=e.target.result;
  };
  r.readAsDataURL(f);
}
function gradeOptions(selected){let grades=['Grade 10','Grade 11','Grade 12'];return `<option value="">-- Select Grade --</option>`+grades.map(g=>`<option ${selected===g?'selected':''}>${g}</option>`).join('')}
function gradeCheckboxes(prefix,selectedGrades){
let all=['All Grades','Grade 10','Grade 11','Grade 12'];
let sel=selectedGrades||[];
let boxes='';
for(let i=0;i<all.length;i++){let g=all[i];let c=sel.includes(g)?' checked':'';boxes=boxes+'<label style="display:block;padding:8px;border-bottom:1px solid #eee"><input type="checkbox" class="grade-chk-'+prefix+'" value="'+g+'"'+c+' onclick="updateGradeLabel(\''+prefix+'\', this)"> '+g+'</label>';}
let label=formatGradeLabel(sel);
return '<div style="position:relative"><button type="button" id="grade-btn-'+prefix+'" onclick="toggleGradeDrop(\''+prefix+'\')" style="width:100%;text-align:left">'+label+' ▼</button><div id="grade-drop-'+prefix+'" style="display:none;position:absolute;left:0;right:0;top:100%;background:#fff;border:1px solid #ccc;z-index:99;max-height:180px;overflow:auto">'+boxes+'</div></div>';
}
function toggleGradeDrop(prefix){
let d=document.getElementById('grade-drop-'+prefix);
if(!d) return;
let open=d.style.display==='block';
document.querySelectorAll('[id^="grade-drop-"]').forEach(function(x){x.style.display='none';});
d.style.display=open?'none':'block';
}
function formatGradeLabel(vals){
if(!vals||!vals.length) return '-- Select Grades --';
if(vals.includes('All Grades')) return 'All Grades';
let nums=[];
for(let i=0;i<vals.length;i++){nums.push(vals[i].replace('Grade ','').trim());}
return 'Grade '+nums.join(', ');
}
function updateGradeLabel(prefix, clicked){
let boxes=document.querySelectorAll('.grade-chk-'+prefix);
let allBox=null;
for(let i=0;i<boxes.length;i++){if(boxes[i].value==='All Grades'){allBox=boxes[i];}}
if(clicked && clicked.value==='All Grades'){
let on=clicked.checked;
for(let i=0;i<boxes.length;i++){boxes[i].checked=on;}
}else if(clicked){
let others=[];
for(let i=0;i<boxes.length;i++){if(boxes[i].value!=='All Grades'){others.push(boxes[i]);}}
let allTicked=true;
for(let i=0;i<others.length;i++){if(!others[i].checked){allTicked=false;}}
if(allBox){allBox.checked=allTicked;}
}
let vals=[];
for(let i=0;i<boxes.length;i++){if(boxes[i].checked){vals.push(boxes[i].value);}}
let btn=document.getElementById('grade-btn-'+prefix);
if(btn){
btn.innerText=formatGradeLabel(vals)+' ▼';
}
}
function getSelectedGrades(prefix){
let boxes=document.querySelectorAll('.grade-chk-'+prefix+':checked');
let vals=[];
for(let i=0;i<boxes.length;i++){vals.push(boxes[i].value);}
if(vals.includes('All Grades')||vals.length===0) return ['All Grades'];
return vals;
}
function getUserGrades(u){
if(u.grades&&Array.isArray(u.grades)&&u.grades.length) return u.grades;
if(u.grade) return [u.grade];
return [];
}
function getItemGrades(item){
if(item.grades&&Array.isArray(item.grades)) return item.grades;
if(item.grade) return [item.grade];
return ['All Grades'];
}
function gradeTagMulti(item){
let gs=getItemGrades(item);
return gs.map(g=>`<span class="grade-tag">For: ${g}</span>`).join(' ');
}
function canSee(item){
if(current.role!=='learner')return true;
let gs=getItemGrades(item);
if(gs.includes('All Grades'))return true;
return gs.includes(current.grade);
}
function filterByGrade(list){if(current.role!=='learner')return list;return list.filter(canSee)}
function getInitials(name){return (name||'').trim()? (name.trim()[0].toUpperCase()):''}
function getGreeting(u){
if(!u) return 'Hello';
if(u.role==='admin'){
let title=u.title||'Mr';let surname=u.surname||'';let initial=getInitials(u.name);let schoolPart=u.school?` - ${u.school}`:'';let ug=getUserGrades(u);let gradePart=ug.length?` - ${formatGradeLabel(ug)}`:'' ;
if(!surname) return `Hello ${title} - Please update your Name, Surname, Grade and School in Admin Settings${schoolPart}`;
return `Hello ${title} ${surname} ${initial}${gradePart}${schoolPart}`;
}else{
return `Hello ${u.name} ${u.surname||''} - ${u.grade||''} - ${u.school||''} - Learner`;
}
}
function updateGreeting(){
document.getElementById('welcomeText').innerText=getGreeting(current);
let tp=document.getElementById('topPic');let ph=document.getElementById('topPicPlaceholder');
if(current.pic){
  if(tp.src !== current.pic) tp.src = current.pic;
  tp.style.display='block';if(ph)ph.style.display='none';
}
else{tp.style.display='none';if(ph)ph.style.display='flex';}
updateChatBadge();
}
function updateChatBadge(){let b=document.getElementById('topChatBadge');if(!b||!current)return;let pending=DB.chats.filter(c=>sameSchool(c.school,current.school)&&!c.approved).length;if(current.role!=='learner'&&pending>0){b.innerText=pending;b.style.display='flex';}else{b.style.display='none';}}
function previewAdminPic(input){
if(!input.files[0])return;
readPic(input, (small)=>{
  let img=document.getElementById('adminBigPic');if(img){img.src=small}
  let ph=document.getElementById('adminBigPlaceholder');if(ph){ph.outerHTML=`<img id="adminBigPic" class="profile-big" src="${small}">`}
  current.pic=small;let u=findUser(ukey(current));if(u) u.pic=small;save();updateGreeting();alert('Profile photo replaced ✅ - Saved!');
});
}
function changeLearnerPic(username, input){
  if(!input.files[0]) return;
  readPic(input, (small)=>{
    let u = findUser(username);
    if(!u) return;
    u.pic = small;
    if(window.viewLearner) window.viewLearner.pic = small;
    save(); updateGreeting();
    alert('Learner Profile Photo Updated ✅');
    openPage('learnerProfile');
  });
}
function viewLearnerProfile(username){
  let u = findUser(username);
  if(!u) return alert('Learner not found');
  window.viewLearner = u;
  openPage('learnerProfile');
}
function viewLearnerByIdx(idx){
  let u=DB.users[idx];
  if(!u) return alert('Learner not found');
  window.viewLearner=u;
  openPage('learnerProfile');
}
function register(){
try{
if(!DB) return alert('Still connecting to cloud... wait 3 seconds and try again');
let school=document.getElementById('rSchool').value.trim();if(!school)return alert('Enter Name of School');
if(!isStrong(rPass.value))return alert('Password must have 1 uppercase, 1 lowercase, 1 number and 1 special character');
if(rPass.value!==rConfirm.value)return alert('Passwords do not match');
if(!rUser.value.trim())return alert('Username is COMPULSORY - Enter Username');
if(findUser(rUser.value))return alert('Username exists');
if(!rCell.value.trim())return alert('Learner Cell is COMPULSORY - Enter 10 digits starting with 0');
if(!rEmail.value.trim())return alert('Learner Email is COMPULSORY - Enter Email');
if(!isValidEmail(rEmail.value.trim()))return alert('Enter a valid Email - e.g. learner@gmail.com');
let cell=formatCell(rCell.value.trim());let pCell=rParentCell.value.trim()?formatCell(rParentCell.value.trim()):'';let pAlt=rParentAlt.value.trim()?formatCell(rParentAlt.value.trim()):'';
if(cell&&DB.users.find(u=>u.role==='learner'&&u.cell===cell))return alert('This Learner Cell is already used');
if(rEmail.value&&DB.users.find(u=>u.role==='learner'&&u.email===rEmail.value.trim()))return alert('This Learner Email is already used');
readPic(document.getElementById('rPic'),pic=>{
  DB.users.push({name:sentenceCase(rName.value),surname:sentenceCase(rSurname.value),title:'',user:rUser.value,username:rUser.value,pass:rPass.value,password:rPass.value,role:'learner',school:school,grade:rGrade.value,grades:[rGrade.value],cell:cell,email:rEmail.value.trim(),pic:pic,parentName:sentenceCase(rParentName.value),parentSurname:sentenceCase(rParentSurname.value),parentRel:rParentRel.value,parentCell:pCell,parentAlt:pAlt,subject:'',failed:0,locked:false,status:'Pending',approved:false});
save();alert('Application Sent ✅ - Wait for Admin of '+school+' to Approve you. You cannot login until Approved.');show('loginBox','registerBox');fillSchools();});
}catch(e){alert(e.message)}
}
function login(){
if(!DB) return alert('Still connecting to cloud... wait 3 seconds');
let u=findUser(loginUser.value);if(!u)return alert('User not found');
let upass = u.pass || u.password;
if(u.role==='learner'){
if(u.status==='Pending')return alert('Your Application is still Pending. Wait for Admin to Approve you.');
if(u.status==='Rejected')return alert('Your Application was Rejected by Admin. Please contact your School Admin.');
}
if(u.locked&&u.role==='learner')return alert('Locked after 3 failed attempts. Ask Admin to Unlock.');
if(upass!==loginPass.value){
if(u.role==='learner'){u.failed=(u.failed||0)+1;if(u.failed>=3){u.locked=true;alert('Locked after 3 failed attempts. Ask Admin to Unlock.')}else alert('Wrong password. Attempt '+u.failed+'/3');save();return;}
else{alert('Wrong password. Admin does not lock. Try again.');return;}
}
u.failed=0;if(ukey(u)==='admin'&&!u.isMain){u.isMain=true;}save();current=u;
try{ sessionStorage.setItem('portalSession', ukey(u)); }catch(e){}
authPage.classList.add('hidden');dashPage.classList.remove('hidden');updateGreeting();renderDash();var lf=document.getElementById('logoutFooter');if(lf)lf.style.display='block';
}
function togglePass(id){let e=document.getElementById(id);if(!e)return;e.type=(e.type==='password'?'text':'password');}
function viewPasswords(){if(current.role!=='admin'&&current.role!=='teacher'){alert('Admin only');return;}let users=DB.users||{};let list='';for(let k in users){let u=users[k];if(!sameSchool(u.school,current.school))continue;list+='<div class="note"><b>'+(u.name||k)+'</b> | User: '+k+' | Role: '+u.role+' | Pass: <b>'+(u.pass||'(no password saved)')+'</b> | Grade: '+(u.grade||'')+'</div>';}if(!list)list='<p>No users found</p>';let a=document.getElementById('contentPage');if(a)a.innerHTML='<div class="card"><h2>Password Viewer - Admin Only</h2><p>Use this ONLY to help a learner who forgot. Do not share.</p>'+list+'<button onclick="backToDash()">Back</button></div>';}
function logout(){current=null;try{ sessionStorage.removeItem('portalSession'); }catch(e){} dashPage.classList.add('hidden');contentPage.classList.add('hidden');authPage.classList.remove('hidden');show('loginBox','forgotBox');show('loginBox','registerBox');var f=document.getElementById('logoutFooter');if(f)f.style.display='none';}
function requestReset(){let u=findUser(forgotUser.value);if(!u)return alert('Username not found');DB.resets.push({user:uname(u),school:u.school,newPass:forgotNew.value,status:'Pending'});save();alert('Request sent to Admin of '+u.school);show('loginBox','forgotBox')}
function card(icon,label,fn){return `<div class="menu-card" onclick="${fn}"><span class="icon">${icon}</span><span>${label}</span></div>`}
function renderDash(){
let ag=document.getElementById('adminGrid'),lg=document.getElementById('learnerGrid');ag.innerHTML='';lg.innerHTML='';
if(current.role==='admin') ag.innerHTML=card('📚','Timetable',`openPage('timetable')`)+card('📄','Content',`openPage('content')`)+card('📝','Create Quiz',`openPage('quiz')`)+card('📚','Create Assignment',`openPage('assignment')`)+card('📢','Announcements',`openPage('announce')`)+card('📊','Marksheet',`window.msGrade='';window.msOpen='';openPage('marksheet')`)+card('📝','Notes',`openPage('notes')`)+card('✅','Attendance',`openPage('attendance')`)+card('📁','PAT',`openPage('pat')`);
else lg.innerHTML=card('📚','Timetable',`openPage('timetable')`)+card('📄','Content',`openPage('content')`)+card('📝','Quiz',`openPage('quiz')`)+card('📚','Assignment',`openPage('assignment')`)+card('📢','Announcements',`openPage('announce')`)+card('❓','Ask Question',`openPage('questions')`)+card('📊','Marksheet',`window.msGrade='';window.msOpen='';openPage('marksheet')`)+card('📝','Notes',`openPage('notes')`)+card('✅','Attendance',`openPage('attendance')`)+card('📁','PAT',`openPage('pat')`);
updateChatBadge();
}
function backToDash(){contentPage.classList.add('hidden');dashPage.classList.remove('hidden')}
function downloadDoc(key,idx){let item=DB[key][idx];if(!item.docData)return alert('No document');let a=document.createElement('a');a.href=item.docData;a.download=item.docName||'document';a.click()}
function downloadPatSub(idx){let s=DB.patSubs[idx];let a=document.createElement('a');a.href=s.docData;a.download=s.docName||'PAT-submission';a.click()}
function downloadAssignSub(idx){let s=DB.assignSubs[idx];let a=document.createElement('a');a.href=s.docData;a.download=s.docName||'Assignment-submission';a.click()}
function topPicClick(){
if(!current) return;
if(current.role==='admin') openPage('adminSettings');
else openPage('profile');
}
function learnerCard(l){
  let idx=DB.users.indexOf(l);
  return `<div class="menu-card" onclick="viewLearnerByIdx(${idx})" style="padding:14px 6px">
    ${l.pic?`<img src="${l.pic}" style="width:110px;height:110px;border-radius:50%;object-fit:cover;border:4px solid #fff;box-shadow:0 0 0 3px #e5e7eb;display:block;margin:0 auto">`:`<div style="width:110px;height:110px;border-radius:50%;background:#e5e7eb;display:flex;align-items:center;justify-content:center;font-size:48px;margin:0 auto">👤</div>`}
    <span style="font-size:18px;margin-top:10px;line-height:1.2">${l.surname||''} ${l.name||''}</span>
  </div>`;
}
function openPage(p){
  if(p==='timetable'){ openTimetable(); return; }
if(p==='adminSettings' && current && current.role!=='admin'){
alert('Learners cannot access Admin Settings - Opening My Profile instead');
p='profile';
}
if(p==='addQuestion'){ openPage('quiz'); return; }
  dashPage.classList.add('hidden');contentPage.classList.remove('hidden');let a=document.getElementById('contentArea');
if(p==='adminSettings'){
a.innerHTML=`<div class="card"><h2>Admin Settings</h2>
<div class="profile-header">
<div class="profile-wrap">
${current.pic?`<img id="adminBigPic" class="profile-big" src="${current.pic}">`:`<div id="adminBigPlaceholder" class="profile-placeholder">👤</div>`}
<div class="camera-btn" onclick="document.getElementById('adminPic').click()">📷</div>
</div>
<div class="profile-name">${current.surname||'Surname'} <span class="verified-badge">✓</span></div>
<p class="profile-sub">${current.title||'Mr'} ${current.surname||''} ${current.name? getInitials(current.name):''} • ${formatGradeLabel(getUserGrades(current))||'Grade'} • ${current.school||'School'} • Username: ${uname(current)}</p>
<p class="profile-sub">Tap 📷 to change profile photo</p>
</div>
<input id="adminPic" type="file" accept="image/*" style="display:none" onchange="previewAdminPic(this)">
<label>Title</label><select id="adminTitle"><option ${current.title==='Mr'?'selected':''}>Mr</option><option ${current.title==='Mrs'?'selected':''}>Mrs</option><option ${current.title==='Ms'?'selected':''}>Ms</option><option ${current.title==='Miss'?'selected':''}>Miss</option><option ${current.title==='Dr'?'selected':''}>Dr</option><option ${current.title==='Prof'?'selected':''}>Prof</option></select>
<label>Admin Surname</label><input id="adminSurname" value="${current.surname||''}" placeholder="Surname - e.g. Mathebula">
<label>Admin Name</label><input id="adminName" value="${current.name}" placeholder="Name">
<label>Choose Grades You Teach</label>${gradeCheckboxes('admin', getUserGrades(current))}
<label>Admin Cell *  (10 digits)</label><input id="adminCell" value="" placeholder="Cell - 10 digits">
<label>Admin Email * </label><input id="adminEmail" value="${current.email||''}" placeholder="Email">
<label>Subject</label><input id="adminSubject" value="${current.subject||''}" placeholder="Subject">
<label>Name of School - Type YOUR school here</label><input id="adminSchool" value="${current.school||''}" placeholder="Name of School">
<label>New Password</label><input id="adminNewPass" type="password" placeholder="New Password">
<button onclick="saveAdmin()">Save Admin Profile</button>
<h3>My Posted Material - Delete Per Task</h3>${listMyMaterial()}</div>
<div class="card"><h2>📥 Learner Applications - Approve / Reject - ${myPendingLearners().length} Pending</h2><div class="grid">${myPendingLearners().map(l=>learnerCard(l)).join('')}</div>${myPendingLearners().length?'<p style="text-align:center;color:#64748b">Approve / Reject</p>':'<p>No pending applications</p>'}<h3>Rejected Applications</h3><div class="grid">${myRejectedLearners().map(l=>learnerCard(l)).join('')}</div>${myRejectedLearners().length?'':'<p>None</p>'}</div>
<div class="card"><h2>🔑 Password Reset Requests</h2><p>Learners who forgot password - Approve here</p><button onclick="openPage('reset')">View Password Reset Requests</button></div>
<div class="card" id="addTeacherCard"><h2>Admin Details - Add Teacher</h2>
<label>Title</label><select id="tTitle"><option>Mr</option><option>Mrs</option><option>Ms</option><option>Miss</option><option>Dr</option><option>Prof</option></select>
<input id="tSurname" placeholder="Teacher Surname"><input id="tName" placeholder="Teacher Name">
<label>Choose Grades Teaches</label>${gradeCheckboxes('t',[])}
<input id="tCell" placeholder="Teacher Cell" maxlength="10"><input id="tEmail" placeholder="Teacher Email" ><input id="tSubject" placeholder="Subject">
<label><b>Name of School</b></label>
<input id="tSchool" placeholder="Name of School">
<input id="tUser" placeholder="Username"><input id="tPass" type="password" placeholder="Password"><label>Profile Picture</label><input id="tPic" type="file" accept="image/*"><button class="green" onclick="addTeacher()">Add Teacher</button>
${myAdmins().filter(t=>ukey(t)!==ukey(current)).map((t,i)=>`<div class="note">${t.pic?`<img class="prof" src="${t.pic}">`:''}<b>${t.title||''} ${t.surname} ${t.name? t.name[0]:''}</b> - Grades: ${getUserGrades(t).join(', ')||'No Grade'} - ${t.subject} - <b>Username: ${uname(t)}</b> - ${t.cell||''} - ${t.locked?'LOCKED':'Active'}<br><label>Grades</label>${gradeCheckboxes('tg_'+uname(t), getUserGrades(t))}
${isMainAdmin()?`<input id="tp${i}" type="password" placeholder="New Password for ${uname(t)}"><button onclick="updateTeacherGrades('${uname(t)}')">Update Grades</button><button onclick="changeAdminPass('${uname(t)}',${i})">Change Admin Password</button><button onclick="unlockUser('${uname(t)}')">Unlock</button>${isMainUser(t)?'<b>MAIN ADMIN - Cannot Delete</b>':`<button class="red" onclick="deleteUser('${uname(t)}')">Delete Teacher</button>`}`:`<p style="text-align:center;color:#ef4444"><b>View Only - Only Main Admin can Change Password, Unlock or Delete.</b></p>`}
</div>`).join('')||'<p>No other admins</p>'}
<div class="card"><h2>Learners Details</h2><div class="grid">${myLearners().map(l=>learnerCard(l)).join('')}</div>${myLearners().length?'':'<p>No approved learners yet</p>'}</div>`;
if(!isMainAdmin()){let at=document.getElementById('addTeacherCard');if(at)at.style.display='none';}
}
if(p==='learnerProfile'){
  let l = window.viewLearner;
  if(!l){ a.innerHTML=`<div class="card"><p>Learner not found</p><button onclick="openPage('adminSettings')">Back</button></div>`; return; }
  let fresh = findUser(uname(l)); if(fresh) { l = fresh; window.viewLearner = fresh; }
    a.innerHTML=`<div class="card"><h2>Learner Profile - Admin View</h2>
  <div class="profile-header"><div class="profile-wrap">${l.pic?`<img class="profile-big" src="${l.pic}">`:`<div class="profile-placeholder">👤</div>`}<div class="camera-btn" onclick="document.getElementById('viewPic').click()">📷</div></div><div class="profile-name">${l.surname||''} <span class="verified-badge">✓</span></div><p class="profile-sub">${l.name} • ${l.grade} • ${l.school} • Learner</p><p class="profile-sub"><b>Username: ${uname(l)}</b></p></div>
  <p><b>Name:</b> ${l.surname} ${l.name}</p>
  <p><b>Username:</b> ${uname(l)}</p>
  <p><b>School:</b> ${l.school}</p>
  <p><b>Grade:</b> ${l.grade||''}</p>
  <p><b>Cell:</b> ${l.cell||''}</p>
  <p><b>Email:</b> ${l.email||''}</p>
  <p><b>Parent:</b> ${l.parentSurname||''} ${l.parentName||''} (${l.parentRel||''}) - ${l.parentCell||''} Alt: ${l.parentAlt||''}</p>
  <p><b>Status:</b> ${l.status||'Approved'} - ${l.locked?'LOCKED':'Active'}</p>
  ${l.status==='Pending'?`<button class="green" onclick="approveLearner('${uname(l)}')">✅ Approve Learner</button><button class="red" onclick="rejectLearner('${uname(l)}')">❌ Reject Learner</button>`:''}
  ${l.status==='Rejected'?`<button class="green" onclick="approveLearner('${uname(l)}')">✅ Approve Now</button>`:''}
  <label>Profile Picture - Admin can change</label><input id="viewPic" type="file" accept="image/*" onchange="changeLearnerPic('${uname(l)}', this)">
  <label>Grade - Change Learner Grade</label><select id="lg_${uname(l)}">${gradeOptions(l.grade)}</select><button onclick="updateLearnerGrade('${uname(l)}')">Update Learner Grade</button>
  <label>Reset Username</label><input id="ru_${uname(l)}" placeholder="New Username for ${uname(l)}"><button class="orange" onclick="resetLearnerUsername('${uname(l)}')">🔄 Reset Username</button>
  <label>Reset Password - Show / Hide</label><div style="display:flex;gap:6px"><input id="lp_${uname(l)}" type="password" placeholder="New Password for ${uname(l)}" style="flex:1"><button style="width:60px" onclick="togglePass('lp_${uname(l)}')">👁️</button></div><button onclick="setTempPass('${uname(l)}')">Change Learner Password</button>
  <button class="grey" onclick="unlockUser('${uname(l)}')">Unlock Learner</button>
  <button class="red" onclick="deleteUser('${uname(l)}')">Delete Learner</button>
  <button onclick="openPage('adminSettings')">⬅ Back to Admin Settings</button></div>`;
  return;
}
if(p==='profile'){
a.innerHTML=`<div class="card"><h2>My Profile - All Registration Info</h2>
<div class="profile-header"><div class="profile-wrap">${current.pic?`<img class="profile-big" src="${current.pic}">`:`<div class="profile-placeholder">👤</div>`}<div class="camera-btn" onclick="document.getElementById('newPic').click()">📷</div></div><div class="profile-name">${current.surname||''} <span class="verified-badge">✓</span></div><p class="profile-sub">${current.name} • ${current.grade} • ${current.school} • Learner</p><p class="profile-sub"><b>Username: ${uname(current)}</b></p></div>
<p><b>Name:</b> ${current.surname} ${current.name}</p>
<p><b>Username:</b> ${uname(current)}</p>
<p><b>School:</b> ${current.school}</p>
<p><b>Grade:</b> ${current.grade||''}</p>
<p><b>Cell:</b> ${current.cell||''}</p>
<p><b>Email:</b> ${current.email||''}</p>
<p><b>Parent:</b> ${current.parentSurname||''} ${current.parentName||''} (${current.parentRel||''}) - ${current.parentCell||''} Alt: ${current.parentAlt||''}</p>
<p><b>Status:</b> ${current.status||'Approved'}</p>
${current.role==='learner'?'<p><b>Grade: '+current.grade+'</b> - Only Admin can change your Grade</p>':'<label>Grade - Your Grade</label><select id="newGrade">'+gradeOptions(current.grade)+'</select>'}<label>Update Cell (10 digits)</label><input id="newCell" value="" placeholder="Cell - 10 digits"><label>Profile Picture</label><input id="newPic" type="file" accept="image/*"><label>Change Password</label><input id="cpNew" type="password" placeholder="New Password"><button onclick="updateProfile()">Update</button></div>`;
}
if(p==='content'){
let all=DB.contents.filter(c=>sameSchool(c.school,current.school)&&today()>=c.appear);
let list=filterByGrade(all);
a.innerHTML=`<div class="card"><h2>Content - ${current.school} ${current.role==='learner'?` - ${current.grade}`:''}</h2>${current.role!=='learner'?`<input id="cTitle" placeholder="Title"><textarea id="cText" placeholder="Content"></textarea><label>Grades - Tick MULTIPLE Grades (Tick All Grades for everyone)</label>${gradeCheckboxes('c', getUserGrades(current))}<label>Upload Document (PDF / Word / PowerPoint/ Video Image)</label><input id="cFile" type="file"><input id="cAppear" type="date"><button onclick="addContent()">Add Content</button>`:''}${list.map(c=>`<div class="note"><b>${c.title}</b> ${gradeTagMulti(c)}<br>${c.text}<br>${c.docName?`<b>📄 ${c.docName}</b> <button class="green" onclick="downloadDoc('contents',${DB.contents.indexOf(c)})">⬇ Download</button>`:''} ${(current.role!=='learner')?`<button class="red" onclick="delItem('contents',${DB.contents.indexOf(c)})">Delete This</button>`:''}</div>`).join('')||'<p>No content for your grade</p>'}</div>`;
}
if(p==='quiz'){
let all=DB.quizzes.filter(c=>sameSchool(c.school,current.school));
let list=filterByGrade(all);
if(current.role==='learner'){
a.innerHTML=`<div class="card"><h2>Quiz - ${current.school} - ${current.grade}</h2>${list.map(q=>{let done=DB.results.find(r=>r.quizId===DB.quizzes.indexOf(q)&&r.learner===ukey(current));let avail=today()>=q.appear&&today()<=q.due;return `<div class="note"><b>${q.title}</b> ${gradeTagMulti(q)} - Appear ${q.appear} Due ${q.due} - ${(q.questions||[]).length} Questions<br>${done?`<b>Already Completed - Score: ${done.score} / ${done.total}</b>`:(avail?`<button onclick="startQuiz(${DB.quizzes.indexOf(q)})">Start Quiz</button>`:`<i>Not available / Expired</i>`)}</div>`}).join('')||'<p>No quiz for your grade</p>'}</div>`;
}else{
a.innerHTML=`<div class="card">
<h2>Create Quiz</h2>
<input id="qTitle" placeholder="Quiz Title"><label>Grades - Tick MULTIPLE Grades</label>
${gradeCheckboxes('q', getUserGrades(current))}<label>Appear Date</label>
<input id="qAppear" type="date"><label>Due Date</label>
<input id="qDue" type="date"><label>Time Limit (minutes) - Leave blank for no timer</label><input id="qTime" type="number" min="1" placeholder="e.g. 30"><hr><h3>Add Question</h3><select id="qType" onchange="updateQForm()"><option>MCQ</option>
<option>One Word</option><option>Picture</option><option>True/False</option>
<option>Short Question</option>
<option>Matching</option></select>
<input id="qQ" placeholder="Question"><div id="mcqBox"><input id="qA" placeholder="Option A"><input id="qB" placeholder="Option B"><input id="qC" placeholder="Option C"><input id="qD" placeholder="Option D"><label>Correct Answer - Pick A / B / C / D</label><select id="qCorrect"><option>A</option><option>B</option><option>C</option><option>D</option></select></div>
<div id="matchBox" class="hidden"><p><b>Column A (Numbers) - Column B (Letters):</b></p><table style="width:100%"><tr><th style="text-align:center">Column A (1, 2, 3...)</th><th style="text-align:center">Column B (A, B, C...)</th></tr><tbody></tbody></table><button type="button" onclick="addMatchRow(this)">+ Add Row</button></div>
<div id="tfBox" class="hidden"><select id="qCorrectTF"><option>True</option>
<option>False</option></select></div><div id="shortBox" class="hidden">
<input id="qCorrectShort" placeholder="Correct Answer (text)"></div><div id="picBox" class="hidden"><label>Upload Picture *</label>
<input id="qPicFile" type="file" accept="image/*" onchange="previewQPic(this)"><img id="qPicPreview" style="width:100%;display:none;margin-top:8px"><input id="qPicQ" placeholder="Question about this picture"></div><input id="qMarks" type="number" placeholder="Marks for this question"><button class="dark" onclick="addQuestionToTemp()">Add Question to Quiz</button><div id="tempQs"></div><button class="green" onclick="saveQuiz()">Save Quiz</button><h3>Posted Quizzes</h3>${list.map(q=>`<div class="note"><b>${q.title}</b> ${gradeTagMulti(q)} - ${(q.questions||[]).length} Questions <button class="blue" onclick="editQuiz(${DB.quizzes.indexOf(q)})">Edit</button> <button class="red" onclick="delItem('quizzes',${DB.quizzes.indexOf(q)})">Delete This</button></div>`).join('')||'<p>No quiz</p>'}</div>`;if(window.editingQuiz===null||window.editingQuiz===undefined||window.editingQuiz===''){window.tempQuestions=[];}
}
}
if(p==='assignment'){
let all=DB.assignments.filter(c=>sameSchool(c.school,current.school));
let list=filterByGrade(all);
if(current.role!=='learner'){
a.innerHTML=`<div class="card"><h2>Assignment</h2><input id="aTitle" placeholder="Title"><textarea id="aText" placeholder="Instructions"></textarea><label>Grades - Tick MULTIPLE Grades</label>${gradeCheckboxes('a', getUserGrades(current))}<label>Upload Document</label><input id="aFile" type="file"><label>Total Marks</label><input id="aTotal" type="number" placeholder="Total Marks e.g. 20"><label>Appear Date</label><input id="aAppear" type="date"><label>Due Date</label><input id="aDue" type="date"><button onclick="addAssign()">Create Assignment</button>
<h3>Assignments Posted</h3>${list.map(c=>`<div class="note"><b>${c.title}</b> ${gradeTagMulti(c)} - Appear ${c.appear} Due ${c.due}<br>${c.text||''}<br>${c.docName?`<b>📄 ${c.docName}</b> <button class="green" onclick="downloadDoc('assignments',${DB.assignments.indexOf(c)})">⬇ Download</button>`:''} <button class="red" onclick="delItem('assignments',${DB.assignments.indexOf(c)})">Delete This</button></div>`).join('')||'<p>No assignment</p>'}
<h3>Assignment Submissions from Learners</h3>${DB.assignSubs.filter(s=>sameSchool(s.school,current.school)).map(s=>`<div class="note"><b>${s.learner}</b> - ${s.date} - 📄 ${s.docName} <button class="green" onclick="downloadAssignSub(${DB.assignSubs.indexOf(s)})">⬇ Download Submission</button></div>`).join('')||'<p>No submissions yet</p>'}</div>`;
}else{
a.innerHTML=`<div class="card"><h2>Assignment - ${current.school} - ${current.grade}</h2>${list.map(c=>{
let mySub=DB.assignSubs.find(s=>s.assignIdx===DB.assignments.indexOf(c)&&s.learner===ukey(current));
return `<div class="note"><b>${c.title}</b> ${gradeTagMulti(c)} - Appear ${c.appear} Due ${c.due}<br>${c.text||''}<br>${c.docName?`<b>📄 ${c.docName}</b> <button class="green" onclick="downloadDoc('assignments',${DB.assignments.indexOf(c)})">⬇ Download Assignment</button>`:''}<br><br><div class="dropbox"><b>📥 ASSIGNMENT DROP BOX - Submit Your Assignment Here</b><br>${mySub?`<p>✅ Already Submitted: ${mySub.docName} on ${mySub.date}</p>`:`<input id="assignSub_${DB.assignments.indexOf(c)}" type="file"><button class="green" onclick="submitAssign(${DB.assignments.indexOf(c)})">Submit Assignment</button>`}</div></div>`}).join('')||'<p>No assignment for your grade</p>'}</div>`;
}
}
if(p==='announce'){
let all=DB.announcements.filter(c=>sameSchool(c.school,current.school));
let list=filterByGrade(all);
a.innerHTML=`<div class="card"><h2>Announcements ${current.role==='learner'?`- ${current.grade}`:''}</h2>${current.role!=='learner'?`<textarea id="anText" placeholder="Announcement"></textarea><label>Grades - Tick MULTIPLE Grades</label>${gradeCheckboxes('an', getUserGrades(current))}<button onclick="addAnnounce()">Post</button>`:''}${list.map(c=>`<div class="note">${gradeTagMulti(c)}<br>${c.text} ${(current.role!=='learner')?`<button class="red" onclick="delItem('announcements',${DB.announcements.indexOf(c)})">Delete This</button>`:''}</div>`).join('')||'<p>No announcements for your grade</p>'}</div>`;
}
if(p==='questions'){
let list=DB.questions.filter(c=>sameSchool(c.school,current.school));
a.innerHTML=`<div class="card"><h2>Ask Questions to Teacher/Admin</h2>${current.role==='learner'?`<textarea id="qq" placeholder="Ask..."></textarea><button onclick="askQ()">Send Question</button>`:''}${list.map(c=>`<div class="note"><b>${c.from}:</b> ${c.text}</div>`).join('')||'<p>No questions</p>'}</div>`;
}
if(p==='chat'){
let all=DB.chats.filter(c=>sameSchool(c.school,current.school));
let chatHtml='';
for(let i=0;i<all.length;i++){let c=all[i];let btns='';btns+=' <button class="blue" onclick="replyChat('+DB.chats.indexOf(c)+')">Reply</button>';if(current.role!=='learner'){btns+=' <button class="red" onclick="delChat('+DB.chats.indexOf(c)+')">Delete</button>';}let replyHtml='';if(c.replyTo){replyHtml='<div style="font-size:12px;color:#555;border-left:3px solid #007bff;padding-left:6px;margin-bottom:4px;">Reply to '+c.replyTo+'</div>';}chatHtml+='<div class="note">'+replyHtml+'<b>'+c.from+':</b> '+c.text+btns+'</div>';}
if(!chatHtml) chatHtml='<p>No messages yet - Be the first to share!</p>';
let sendHtml='';if(current.role==='learner' || current.role!=='learner'){let rep='';if(window.replyToText){rep='<div class="note">Replying to: <b>'+window.replyToText+'</b> <button onclick="cancelReply()">Cancel</button></div>';}sendHtml=rep+'<textarea id="chatText" placeholder="Type reply or message..."></textarea><button onclick="sendChat()">Send</button>';}
a.innerHTML='<div class="card"><h2>Chat - Share Ideas</h2><p>Reply to any message</p>'+sendHtml+'<h3>Messages</h3>'+chatHtml+'</div>';
}
if(p==='marksheet'){
let tasks=getMarksheetTasks();
let msG=current.role==='learner'?current.grade:window.msGrade;if(msG)tasks=tasks.filter(t=>{let src=t.kind==='quiz'?DB.quizzes[t.idx]:t.kind==='assignment'?DB.assignments[t.idx]:DB.pats[t.idx];let gs=(src&&src.grades)||(src&&src.grade?[src.grade]:[]);return !gs.length||gs.includes(msG)||gs.includes('All Grades');});else if(current.role!=='learner')tasks=[];
let rows=current.role==='learner'?[current]:myLearners().filter(l=>{let mg=getUserGrades(current);if(mg.includes('All Grades'))return true;return mg.includes(l.grade);});
rows.sort((a,b)=>(((a.surname||'')+' '+(a.name||'')).toLowerCase()).localeCompare(((b.surname||'')+' '+(b.name||'')).toLowerCase()));
let gradeOrder=g=>g==='Grade 10'?1:g==='Grade 11'?2:g==='Grade 12'?3:99;
rows.sort((a,b)=>gradeOrder(a.grade)-gradeOrder(b.grade));
if(current.role!=='learner'&&window.msGrade)rows=rows.filter(l=>l.grade===window.msGrade);
window.toggleMs=function(id){let el=document.getElementById(id);let was=el.style.display!=='none';document.querySelectorAll('.msTable').forEach(x=>x.style.display='none');el.style.display=was?'none':'block';window.msOpen=was?'':id;};
let pct=(s,t)=>t?Math.round(s/t*100)+'%':'-';
let res=(s,t,p)=>{if(!t)return '-';let r=(s/t*100)>=(p||40)?'Pass':'Fail';return `<span style="color:${r==='Pass'?'green':'red'};font-weight:bold">${r}</span>`;};
window.setPassPct=function(kind,idx,inputId){let v=Number(document.getElementById(inputId).value);if(isNaN(v)||v<0||v>100)return alert('Pass percentage must be 0 to 100');if(kind==='patAll')DB.patPassPct=v;else if(kind.startsWith('combined_')){if(!DB.combinedPassPct||typeof DB.combinedPassPct!=='object')DB.combinedPassPct={};DB.combinedPassPct[kind.slice(9)]=v;}else if(kind==='combined')DB.combinedPassPct=v;else{let arr=kind==='quiz'?DB.quizzes:kind==='assignment'?DB.assignments:DB.pats;arr[idx].passPct=v;}save();alert('Pass percentage set to '+v+'%');openPage('marksheet');};
let passBox=(kind,idx,val,inputId)=>current.role==='learner'?`<p>Pass Percentage: <b>${val}%</b></p>`:`<p>Pass Percentage: <input id="${inputId}" type="number" value="${val}" style="width:60px;text-align:center"> % <button onclick="setPassPct('${kind}',${idx},'${inputId}')">Set</button></p>`;
let nameCell=l=>`<td>${l.surname||''} ${l.name||''}</td>`;
let markCell=(t,ti,l,li)=>{
  let c=getTaskMark(t,ukey(l));
  if(current.role!=='learner'&&(t.kind==='assignment'||t.kind==='pat'))
    return `<td><input id="mmS_${ti}_${li}" type="number" value="${c?c.score:''}" placeholder="Mark" style="width:55px;text-align:center" onchange="window.msOpen=this.closest('.msTable').id;saveManualMark('${t.kind}',${t.idx},'${ukey(l)}',${ti},${li})"></td>`;
  return `<td>${c?c.score:'-'}</td>`;
};
let buttons='',tables='';
tasks.forEach((t,ti)=>{
  if(t.kind==='pat')return;
  let id='msTable_'+ti;
  buttons+=`<button onclick="toggleMs('${id}')">${t.title}</button> `;
  let body=rows.map((l,li)=>{let c=getTaskMark(t,ukey(l));return `<tr>${nameCell(l)}${markCell(t,ti,l,li)}<td>${c?pct(c.score,t.total):'-'}</td><td>${c?res(c.score,t.total,t.passPct):'-'}</td></tr>`;}).join('');
tables+=`<div class="msTable" id="${id}" style="display:${window.msOpen===id?'block':'none'}"><h3>${t.title}</h3>${passBox(t.kind,t.idx,t.passPct,'pass_'+ti)}<div style="overflow-x:auto"><table><tr><th>Surname and Name</th><th>Mark<br><small>Total: ${t.total||0}</small></th><th>Percentage</th><th>Result</th></tr>${body}</table></div></div>`;
});
let patTasks=tasks.map((t,ti)=>({t:t,ti:ti})).filter(x=>x.t.kind==='pat');
let patTotal=patTasks.reduce((a,x)=>a+(x.t.total||0),0);
if(patTasks.length){
  let id='msTable_pat';
  buttons+=`<button onclick="toggleMs('${id}')">PAT</button> `;
  let body=rows.map((l,li)=>{
    let s=patTasks.reduce((a,x)=>{let c=getTaskMark(x.t,ukey(l));return a+(c?c.score:0);},0);
    let has=patTasks.some(x=>getTaskMark(x.t,ukey(l)));
return `<tr>${nameCell(l)}${patTasks.map(x=>markCell(x.t,x.ti,l,li)).join('')}<td><b>${has?s:'-'}</b></td><td>${has?pct(s,patTotal):'-'}</td><td>${has?res(s,patTotal,DB.patPassPct):'-'}</td></tr>`;
  }).join('');
  tables+=`<div class="msTable" id="${id}" style="display:${window.msOpen===id?'block':'none'}"><h3>PAT</h3>${passBox('patAll',0,DB.patPassPct==null?40:DB.patPassPct,'pass_patAll')}<div style="overflow-x:auto"><table><tr><th>Surname and Name</th>${patTasks.map(x=>`<th>${x.t.title}<br><small>Total: ${x.t.total||0}</small></th>`).join('')}<th>PAT Total<br><small>Total: ${patTotal}</small></th><th>Percentage</th><th>Result</th></tr>${body}</table></div></div>`;
}
let grandTotal=tasks.reduce((a,t)=>a+(t.total||0),0);
if(msG)buttons+=`<button class="dark" onclick="toggleMs('msTable_all')">All Tasks Combined - ${msG}</button>`;
let allBody=rows.map(l=>{
  let cells=tasks.filter(t=>t.kind!=='pat').map(t=>{let c=getTaskMark(t,ukey(l));return `<td>${c?c.score:'-'}</td>`;}).join('');
  let patScore=patTasks.reduce((a,x)=>{let c=getTaskMark(x.t,ukey(l));return a+(c?c.score:0);},0);
  let ts=tasks.reduce((a,t)=>{let c=getTaskMark(t,ukey(l));return a+(c?c.score:0);},0);
return `<tr>${nameCell(l)}${cells}${patTasks.length?`<td>${patScore}</td>`:''}<td><b>${ts}</b></td><td>${pct(ts,grandTotal)}</td><td>${res(ts,grandTotal,(DB.combinedPassPct&&typeof DB.combinedPassPct==='object'&&DB.combinedPassPct[msG]!=null)?DB.combinedPassPct[msG]:(typeof DB.combinedPassPct==='number'?DB.combinedPassPct:40))}</td></tr>`;
}).join('');
if(msG)tables+=`<div class="msTable" id="msTable_all" style="display:${window.msOpen==='msTable_all'?'block':'none'}"><h3>All Tasks Combined - ${msG}</h3>${passBox('combined_'+msG,0,(DB.combinedPassPct&&typeof DB.combinedPassPct==='object'&&DB.combinedPassPct[msG]!=null)?DB.combinedPassPct[msG]:(typeof DB.combinedPassPct==='number'?DB.combinedPassPct:40),'pass_combined')}<div style="overflow-x:auto"><table><tr><th>Surname and Name</th>${tasks.filter(t=>t.kind!=='pat').map(t=>`<th>${t.title}<br><small>Total: ${t.total||0}</small></th>`).join('')}${patTasks.length?`<th>PAT<br><small>Total: ${patTotal}</small></th>`:''}<th>Total Marks<br><small>Total: ${grandTotal}</small></th><th>Percentage</th><th>Result</th></tr>${allBody}</table></div></div>`;
a.innerHTML=`<div class="card"><h2>${current.school} - Marksheet${window.msGrade&&current.role!=='learner'?' - '+window.msGrade:''}</h2><p>${current.role!=='learner'&&!window.msGrade?'Click a grade':'Click a task to open its table'}</p>${current.role!=='learner'?['Grade 10','Grade 11','Grade 12'].map(g=>`<button class="${window.msGrade===g?'dark':''}" onclick="window.msGrade='${g}';window.msOpen='';openPage('marksheet')">${g}</button>`).join(' ')+'<br><br>':''}${buttons}${tables}<br>${current.role!=='learner'&&window.msGrade?`<button onclick="downloadMarksheet('print')">🖨️ Print</button><button class="dark" onclick="downloadMarksheet('pdf')">⬇ Download PDF</button><button class="dark" onclick="downloadMarksheet('excel')">⬇ Download Excel</button>`:''}</div>`;
}
if(p==='reset'){
let list=DB.resets.filter(r=>sameSchool(r.school,current.school));
a.innerHTML=`<div class="card"><h2>Password Reset Requests</h2>${list.map(r=>`<p>${r.user} - ${r.status} <button onclick="approveReset(${DB.resets.indexOf(r)})">Approve</button></p>`).join('')||'<p>None</p>'}</div>`;
}
if(p==='notes'){
let all=DB.notes.filter(n=>sameSchool(n.school,current.school));
let list=filterByGrade(all);
a.innerHTML=`<div class="card"><h2>Notes - ${current.school} ${current.role==='learner'?`- ${current.grade}`:''}</h2>${current.role!=='learner'?`<input id="nTitle" placeholder="Title"><textarea id="nText" placeholder="Note"></textarea><label>Grades - Tick MULTIPLE Grades</label>${gradeCheckboxes('n', getUserGrades(current))}<label>Upload Document</label><input id="nFile" type="file"><button onclick="addNote()">Add Note</button>`:''}${list.map(n=>`<div class="note"><b>${n.title}</b> ${gradeTagMulti(n)}<br>${n.text}<br>${n.docName?`<b>📄 ${n.docName}</b> <button class="green" onclick="downloadDoc('notes',${DB.notes.indexOf(n)})">⬇ Download</button>`:''} ${(current.role!=='learner')?`<button class="red" onclick="delItem('notes',${DB.notes.indexOf(n)})">Delete This</button>`:''}</div>`).join('')||'<p>No notes for your grade</p>'}</div>`;
}
if(p==='attendance'){
  let date=today();
if(current.role!=='learner'){
let filterGrade=window.attFilterGrade||'All Grades';
let learners=myLearners().filter(l=>filterGrade==='All Grades'||l.grade===filterGrade);
learners.sort(function(a,b){ let x=(a.surname||'')+' '+(a.name||''); let y=(b.surname||'')+' '+(b.name||''); return x.toLowerCase().localeCompare(y.toLowerCase()); });
let histHtml=DB.attendance.filter(x=>sameSchool(x.school,current.school)).map(x=>`<p>${x.date} - ${x.learner} - ${x.grade||''} - ${x.status} <button onclick="delAttendance(${DB.attendance.indexOf(x)})" style="background:#dc2626;color:#fff;border:none;padding:4px 10px;margin-left:8px">Delete</button></p>`).join('')||'<p>None</p>';
let delAllBtn=`<br><button onclick="clearAttendance()" style="background:#dc2626;color:#fff;border:none;padding:10px;margin-top:10px">Delete All Attendance History</button>`;
a.innerHTML=`<div class="card"><h2>Attendance - ${current.school} - ${date}</h2><label>Show Grade</label><select id="attGradeFilter" onchange="window.attFilterGrade=this.value;openPage('attendance')"><option ${filterGrade==='All Grades'?'selected':''}>All Grades</option>${['Grade 7','Grade 8','Grade 9','Grade 10','Grade 11','Grade 12'].map(g=>`<option ${filterGrade===g?'selected':''}>${g}</option>`).join('')}</select><table><tr><th>Learner</th><th>Grade</th><th>Username</th><th>Status</th></tr>${learners.map((l,i)=>`<tr><td>${l.surname} ${l.name}</td><td><span class="grade-tag">${l.grade||'No Grade'}</span></td><td>${uname(l)}</td><td><select id="att${i}"><option>Present</option><option>Absent</option></select></td></tr>`).join('')}</table><button onclick="saveAttendanceFiltered('${date}')">Save</button><h3>History</h3>${DB.attendance.filter(x=>sameSchool(x.school,current.school)).map(x=>`<p>${x.date} - ${x.learner} - ${x.grade||''} - ${x.status} <button onclick="delAttendance(${DB.attendance.indexOf(x)})" style="background:#dc2626;color:#fff;border:none;padding:4px 10px;margin-left:8px;cursor:pointer">Delete</button></p>`).join('')||'<p>None</p>'}<br><button onclick="clearAttendance()" style="background:#dc2626;color:#fff;border:none;padding:10px;margin-top:10px;cursor:pointer">Delete All Attendance History</button></div>`;
}else{let mine=DB.attendance.filter(x=>x.learner===ukey(current));a.innerHTML=`<div class="card"><h2>My Attendance - ${current.grade} - Username: ${uname(current)}</h2>${mine.map(x=>`<p>${x.date} - ${x.grade||current.grade} - ${x.status}</p>`).join('')||'<p>None</p>'}</div>`}
}
if(p==='pat'){
let all=DB.pats.filter(c=>sameSchool(c.school,current.school));
let list=filterByGrade(all);
if(current.role!=='learner'){
a.innerHTML=`<div class="card"><h2>PAT - Practical Assessment Task - ${current.school}</h2><input id="patTitle" placeholder="PAT Title"><textarea id="patText" placeholder="PAT Instructions"></textarea><label>Grades - Tick MULTIPLE Grades</label>${gradeCheckboxes('pat', getUserGrades(current))}<label>Upload PAT Document</label><input id="patFile" type="file"><label>Total Marks</label><input id="patTotal" type="number" placeholder="Total Marks e.g. 50"><label>Appear Date</label><input id="patAppear" type="date"><label>Due Date</label><input id="patDue" type="date"><button onclick="addPat()">Create PAT</button>
<h3>PATs Posted</h3>${list.map(pat=>`<div class="note"><b>${pat.title}</b> ${gradeTagMulti(pat)} - Appear ${pat.appear} Due ${pat.due}<br>${pat.text||''}<br>${pat.docName?`<b>📄 ${pat.docName}</b> <button class="green" onclick="downloadDoc('pats',${DB.pats.indexOf(pat)})">⬇ Download</button>`:''} <button class="red" onclick="delItem('pats',${DB.pats.indexOf(pat)})">Delete This</button></div>`).join('')||'<p>No PAT yet</p>'}
<h3>PAT Submissions from Learners</h3>${DB.patSubs.filter(s=>sameSchool(s.school,current.school)).map(s=>`<div class="note"><b>${s.learner}</b> - ${s.date} - 📄 ${s.docName} <button class="green" onclick="downloadPatSub(${DB.patSubs.indexOf(s)})">⬇ Download Submission</button></div>`).join('')||'<p>No submissions yet</p>'}</div>`;
}else{
a.innerHTML=`<div class="card"><h2>PAT - ${current.school} - ${current.grade}</h2>${list.map(pat=>{
    let mySub=DB.patSubs.find(s=>s.patIdx===DB.pats.indexOf(pat)&&s.learner===ukey(current));
return `<div class="note"><b>${pat.title}</b> ${gradeTagMulti(pat)} - Appear ${pat.appear} Due ${pat.due}<br>${pat.text||''}<br>${pat.docName?`<b>📄 ${pat.docName}</b> <button class="green" onclick="downloadDoc('pats',${DB.pats.indexOf(pat)})">⬇ Download PAT</button>`:''}<br><br><div class="dropbox"><b>📥 PAT DROP BOX - Submit Your PAT Here</b><br>${mySub?`<p>✅ Already Submitted: ${mySub.docName} on ${mySub.date}</p>`:`<input id="patSub_${DB.pats.indexOf(pat)}" type="file"><button class="green" onclick="submitPat(${DB.pats.indexOf(pat)})">Submit PAT</button>`}</div></div>`}).join('')||'<p>No PAT for your grade</p>'}</div>`;
}
}
}
let quizQ=null,quizIdx=0,quizAnswers=[];
function shuffleArray(arr){let a=arr.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));let t=a[i];a[i]=a[j];a[j]=t;}return a;}
let quizTimer=null,quizTimeLeft=0;
function startQuiz(idx){if(DB.results.find(r=>r.quizId===idx&&r.learner===ukey(current)))return alert('Already Completed');quizQ=idx;quizIdx=0;quizAnswers=[];window.matchShuffledByQ={};clearInterval(quizTimer);quizTimeLeft=(Number(DB.quizzes[idx].time)||0)*60;if(quizTimeLeft>0){quizTimer=setInterval(()=>{quizTimeLeft--;let el=document.getElementById('quizTimer');if(el)el.textContent='Time Left: '+String(Math.floor(quizTimeLeft/60)).padStart(2,'0')+':'+String(quizTimeLeft%60).padStart(2,'0');if(quizTimeLeft<=0){clearInterval(quizTimer);alert('Time is up! Submitting your answers.');submitQuizFinal(true);}},1000);}renderQuizQ()}
function renderQuizQ(){
let q=DB.quizzes[quizQ];let qq=q.questions[quizIdx];let a=document.getElementById('contentArea');let isLast=quizIdx===q.questions.length-1;
let matchHtml='';
if(qq.type==='Matching'){let pairs=qq.pairs||[];let bShuffled=shuffleArray(pairs.map(p=>p.b));if(!window.matchShuffledByQ) window.matchShuffledByQ={};window.matchShuffledByQ[quizIdx]=bShuffled;matchHtml=`<table style="width:100%;border-collapse:collapse"><tr><th style="border:1px solid #999;padding:8px">Column A</th><th style="border:1px solid #999;padding:8px">Column B</th><th style="border:1px solid #999;padding:8px">Answer</th></tr>${pairs.map((p,i)=>`<tr><td style="border:1px solid #999;padding:8px">${i+1}. ${p.a}</td><td style="border:1px solid #999;padding:8px">${String.fromCharCode(65+i)}. ${bShuffled[i]||''}</td><td style="border:1px solid #999;padding:8px"><input class="ma" maxlength="1" placeholder="Letter" style="width:70px;text-transform:uppercase" oninput="document.getElementById('qa').value=[...document.querySelectorAll('.ma')].map((e,j)=>(j+1)+'-'+e.value.trim().toUpperCase()).filter(x=>x.length>2).join(',')"></td></tr>`).join('')}</table><p>Write only the letter in the Answer column, e.g. A</p><input id="qa" type="hidden">`;}
a.innerHTML=`<div class="card"><h2>${q.title} - Question ${quizIdx+1} / ${q.questions.length}</h2>${quizTimeLeft>0?`<p id="quizTimer" style="font-weight:bold;color:red">Time Left: ${String(Math.floor(quizTimeLeft/60)).padStart(2,'0')}:${String(quizTimeLeft%60).padStart(2,'0')}</p>`:''}<p><b>Type:</b> ${qq.type}</p>${qq.pic?`<img class="qimg" src="${qq.pic}">`:''}<p><b>${qq.question}</b></p>
${qq.type==='True/False'?`<select id="qa"><option value="">Choose answer</option><option>True</option><option>False</option></select>`:qq.type==='MCQ'?`<select id="qa"><option value="">Choose answer</option><option>A</option><option>B</option><option>C</option><option>D</option></select><p>A: ${qq.a}<br>B: ${qq.b}<br>C: ${qq.c}<br>D: ${qq.d}</p>`:qq.type==='Matching'?matchHtml:`<input id="qa" placeholder="Your answer">`}
${isLast?`<button onclick="submitQuizFinal()">Submit</button>`:`<button onclick="nextQuizQ()">Next</button>`}<p>No Correct / Wrong shown while answering.</p></div>`;
}
function nextQuizQ(){let v=document.getElementById('qa').value.trim();let qq=DB.quizzes[quizQ].questions[quizIdx];if(!v){alert('Please answer this question first. All questions are compulsory.');return;}if(qq.type==='Matching'&&qq.pairs&&v.split(',').filter(Boolean).length<qq.pairs.length){alert('Please fill in all answers in the table. All questions are compulsory.');return;}quizAnswers.push(v);quizIdx++;renderQuizQ()}
function submitQuizFinal(force){
let v=document.getElementById('qa')?document.getElementById('qa').value.trim():'';let qq0=DB.quizzes[quizQ].questions[quizIdx];if(!force&&!v){alert('Please answer this question first. All questions are compulsory.');return;}if(!force&&qq0.type==='Matching'&&qq0.pairs&&v.split(',').filter(Boolean).length<qq0.pairs.length){alert('Please fill in all answers in the table. All questions are compulsory.');return;}
clearInterval(quizTimer);
quizAnswers.push(v);let q=DB.quizzes[quizQ];let score=0,total=0;
q.questions.forEach((qq,i)=>{let m=Number(qq.marks||1);total+=m;let ans=(quizAnswers[i]||'').trim().toLowerCase();if(qq.type==='Matching'&&qq.pairs){let shuffled=(window.matchShuffledByQ||{})[i]||qq.pairs.map(p=>p.b);let map={};ans.split(',').forEach(part=>{let mm=part.trim().match(/^(\d+)\s*-\s*([a-z])/i);if(mm) map[mm[1]]=mm[2].toUpperCase();});let ok=0;qq.pairs.forEach((p,pi)=>{let want=String.fromCharCode(65+shuffled.indexOf(p.b));if(map[String(pi+1)]===want) ok++;});score+=m*ok/qq.pairs.length;}else{let cor=(qq.correct||'').trim().toLowerCase();if(ans===cor)score+=m;}});
if(q.resent)q.resent=q.resent.filter(k=>k!==ukey(current));DB.results.push({quizId:quizQ,learner:ukey(current),score:score,total:total});save();alert('Submitted! Your Marks: '+score+' / '+total);openPage('quiz');}
function updateQForm(){
let t=document.getElementById('qType').value;
document.getElementById('mcqBox').classList.toggle('hidden',t!=='MCQ');
document.getElementById('tfBox').classList.toggle('hidden',t!=='True/False');
document.getElementById('shortBox').classList.toggle('hidden',!(t==='One Word'||t==='Short Question'));
document.getElementById('picBox').classList.toggle('hidden',t!=='Picture');
let m=document.getElementById('matchBox');if(m) m.classList.toggle('hidden',t!=='Matching');
}
function addMatchRow(btn){let b=btn.parentElement.querySelector('tbody');let n=b.rows.length+1;let letters=['A','B','C','D','E','F','G','H','I','J'];let tr=document.createElement('tr');let td1=document.createElement('td');let td2=document.createElement('td');let i1=document.createElement('input');i1.className='mA';i1.placeholder='Column A - '+n+' e.g. CPU';i1.style.width='95%';let i2=document.createElement('input');i2.className='mB';i2.placeholder='Column B - '+letters[n-1]+' e.g. Brain';i2.style.width='95%';td1.appendChild(i1);td2.appendChild(i2);tr.appendChild(td1);tr.appendChild(td2);b.appendChild(tr);}
function previewQPic(input){readPic(input,(small)=>{let img=document.getElementById('qPicPreview');img.src=small;img.style.display='block';img.dataset.data=small;});}
function renderTempQs(){let box=document.getElementById('tempQs');if(!box)return;if(!window.tempQuestions||!window.tempQuestions.length){box.innerHTML='<p>No questions yet</p>';return;}box.innerHTML='<h3>Added Questions ('+window.tempQuestions.length+') - Click Edit on any question</h3>'+window.tempQuestions.map((qq,i)=>`<div class="note"><b>Q${i+1} [${qq.type}] (${qq.marks||1} marks)</b><br>${qq.question||''}${qq.pic?`<br><img src="${qq.pic}" style="width:100%;max-height:150px;object-fit:cover">`:''}<br>${qq.type==='MCQ'?`A:${qq.a} | B:${qq.b} | C:${qq.c} | D:${qq.d} | Correct:${qq.correct}`:qq.type==='True/False'?`Correct:${qq.correct}`:qq.type==='Matching'?`Pairs: ${(qq.pairs||[]).map((p,j)=>(j+1)+'. '+p.a+' -> '+p.b).join(' | ')}`:`Answer:${qq.correct}`}<br><button class="blue" onclick="editTempQ(${i})">✏️ Edit This Question</button> <button class="red" onclick="delTempQ(${i})">🗑️ Remove</button></div>`).join('');}
function delTempQ(i){if(!confirm('Remove Q'+(i+1)+'?'))return;window.tempQuestions.splice(i,1);renderTempQs();}
function editTempQ(i){let qq=window.tempQuestions[i];if(!qq)return;window.tempQuestions.splice(i,1);document.getElementById('qType').value=qq.type;document.getElementById('qQ').value=qq.question||'';document.getElementById('qMarks').value=qq.marks||1;if(qq.type==='MCQ'){document.getElementById('qA').value=qq.a||'';document.getElementById('qB').value=qq.b||'';document.getElementById('qC').value=qq.c||'';document.getElementById('qD').value=qq.d||'';document.getElementById('qCorrect').value=qq.correct||'A';}if(qq.type==='True/False'){document.getElementById('qCorrectTF').value=qq.correct||'True';}if(qq.type==='One Word'||qq.type==='Short Question'){document.getElementById('qCorrectShort').value=qq.correct||'';}if(qq.type==='Picture'){let img=document.getElementById('qPicPreview');if(img&&qq.pic){img.src=qq.pic;img.style.display='block';img.dataset.data=qq.pic;}let pq=document.getElementById('qPicQ');if(pq) pq.value=qq.question||'';}if(qq.type==='Matching'){let box=document.getElementById('matchBox');let tb=box.querySelector('tbody');tb.innerHTML='';(qq.pairs||[]).forEach(p=>{let tr=document.createElement('tr');let td1=document.createElement('td');let td2=document.createElement('td');let i1=document.createElement('input');i1.className='mA';i1.value=p.a;i1.style.width='95%';let i2=document.createElement('input');i2.className='mB';i2.value=p.b;i2.style.width='95%';td1.appendChild(i1);td2.appendChild(i2);tr.appendChild(td1);tr.appendChild(td2);tb.appendChild(tr);});}if(typeof updateQForm==='function') updateQForm();renderTempQs();window.scrollTo(0,0);alert('Now edit Q'+(i+1)+' at the top - then click Add Question to Quiz to put it back');}
function addQuestionToTemp(){let t=document.getElementById('qType').value;let qQ=document.getElementById('qQ').value.trim();let m=document.getElementById('qMarks').value||1;if(t==='Picture'){let picEl=document.getElementById('qPicPreview');let pic=picEl?picEl.dataset.data||'':'';let pq=document.getElementById('qPicQ').value.trim();if(!pq&&!qQ) return alert('Type the Question first');if(!window.tempQuestions) window.tempQuestions=[];window.tempQuestions.push({type:t,question:pq||qQ,pic:pic,correct:document.getElementById('qCorrect').value||'',marks:m});document.getElementById('qQ').value='';if(document.getElementById('qPicQ')) document.getElementById('qPicQ').value='';if(picEl){picEl.style.display='none';picEl.dataset.data='';}if(typeof renderTempQs==='function') renderTempQs();alert('Question Added - Total: '+window.tempQuestions.length);return;}if(!qQ) return alert('Type the Question first');if(!window.tempQuestions) window.tempQuestions=[];if(t==='MCQ'){let a=document.getElementById('qA').value.trim();let b=document.getElementById('qB').value.trim();let c=document.getElementById('qC').value.trim();let d=document.getElementById('qD').value.trim();let cor=document.getElementById('qCorrect').value;if(!a||!b||!c||!d) return alert('Fill Option A, B, C, D');window.tempQuestions.push({type:t,question:qQ,a:a,b:b,c:c,d:d,correct:cor,marks:m});}else if(t==='True/False'){let cor=document.getElementById('qCorrectTF').value;window.tempQuestions.push({type:t,question:qQ,correct:cor,marks:m});}else if(t==='One Word'||t==='Short Question'){let cor=document.getElementById('qCorrectShort').value.trim();if(!cor) return alert('Type Correct Answer');window.tempQuestions.push({type:t,question:qQ,correct:cor,marks:m});}else if(t==='Matching'){let vis=null;let boxes=document.querySelectorAll('[id="matchBox"]');for(let i=0;i<boxes.length;i++){if(!boxes[i].classList.contains('hidden')){vis=boxes[i];}}if(!vis) return alert('Open Matching first');let pairs=[];let rows=vis.querySelectorAll('tbody tr');for(let i=0;i<rows.length;i++){let av=rows[i].querySelector('.mA').value.trim();let bv=rows[i].querySelector('.mB').value.trim();if(av&&bv) pairs.push({a:av,b:bv});}if(!pairs.length) return alert('Click + Add Row and fill Column A + Column B');window.tempQuestions.push({type:t,question:qQ,correct:'',pairs:pairs,marks:m});}else{window.tempQuestions.push({type:t,question:qQ,correct:'',marks:m});}document.getElementById('qQ').value='';let qa=document.getElementById('qA');if(qa) qa.value='';let qb=document.getElementById('qB');if(qb) qb.value='';let qc=document.getElementById('qC');if(qc) qc.value='';let qd=document.getElementById('qD');if(qd) qd.value='';let qs=document.getElementById('qCorrectShort');if(qs) qs.value='';let tbs=document.querySelectorAll('[id="matchBox"] tbody');for(let i=0;i<tbs.length;i++){tbs[i].innerHTML='';}if(typeof renderTempQs==='function') renderTempQs();if(typeof updateQForm==='function') updateQForm();alert('Question Added - Total: '+window.tempQuestions.length);}
function saveQuiz(){if(!window.tempQuestions||!window.tempQuestions.length)return alert('Add at least 1 question');if(window.editingQuiz!==null&&window.editingQuiz!==undefined&&window.editingQuiz!==''){let old=DB.quizzes[window.editingQuiz];DB.quizzes[window.editingQuiz]={...old,title:qTitle.value,grades:getSelectedGrades('q'),grade:getSelectedGrades('q')[0],qs:window.tempQuestions,questions:window.tempQuestions,appear:qAppear.value||old.appear||today(),due:qDue.value||old.due||today(),time:Number(document.getElementById('qTime').value)||old.time||0,school:old.school||current.school,by:old.by||ukey(current)};window.editingQuiz=null;window.tempQuestions=[];save();alert('Quiz Updated!');openPage('quiz');return;}DB.quizzes.push({title:qTitle.value,grades:getSelectedGrades('q'),grade:getSelectedGrades('q')[0],qs:window.tempQuestions,questions:window.tempQuestions,appear:qAppear.value||today(),due:qDue.value||today(),time:Number(document.getElementById('qTime').value)||0,resent:[],school:current.school,by:ukey(current)});window.tempQuestions=[];save();alert('Quiz Saved!');openPage('quiz');}function listMyMaterial(){let html='';['contents','quizzes','assignments','announcements','notes','pats'].forEach(k=>{DB[k].filter(x=>sameSchool(x.school,current.school)&&x.by===ukey(current)).forEach(item=>{let label=item.title||item.text||'Item';html+=`<div class="note">${k}: <b>${label}</b> ${gradeTagMulti(item)} <button class="red" onclick="delItem('${k}',${DB[k].indexOf(item)})">Delete This Task</button></div>`})});return html||'<p>Not posted yet</p>'}
function delItem(key,idx){if(!confirm('Delete this task?'))return;DB[key].splice(idx,1);if(key==='quizzes'){DB.results=DB.results.filter(r=>r.quizId!==idx);DB.results.forEach(r=>{if(r.quizId>idx)r.quizId--});}save();alert('Deleted');backToDash()}
function editQuiz(i){try{let q=DB.quizzes[i];if(!q){alert('Quiz not found');return;}window.editingQuiz=i;window.tempQuestions=JSON.parse(JSON.stringify(q.qs||q.questions||[]));let t=document.getElementById('qTitle');if(t) t.value=q.title||'';let ap=document.getElementById('qAppear');if(ap&&q.appear) ap.value=q.appear;let du=document.getElementById('qDue');if(du&&q.due) du.value=q.due;let tm=document.getElementById('qTime');if(tm) tm.value=q.time||'';if(typeof renderTempQs==='function') renderTempQs();window.scrollTo(0,0);alert('Editing: '+(q.title||'Quiz')+' - Questions loaded: '+window.tempQuestions.length);}catch(e){alert('Edit error: '+e.message);}}
function saveAdminProfile(){try{
if(!adminCell.value.trim()&&!current.cell)return alert('Admin Cell is COMPULSORY - Enter 10 digits');
if(!adminEmail.value.trim())return alert('Admin Email is COMPULSORY - Enter Email');
if(!isValidEmail(adminEmail.value.trim()))return alert('Enter a valid Admin Email');
let cell=adminCell.value.trim()?formatCell(adminCell.value.trim()):current.cell;
current.title=document.getElementById('adminTitle').value;
current.surname=sentenceCase(adminSurname.value);current.name=sentenceCase(adminName.value);
let ag=getSelectedGrades('admin');current.grades=ag;current.grade=ag[0]==='All Grades'?'':ag[0];
current.cell=cell;current.email=adminEmail.value;current.subject=adminSubject.value;current.school=adminSchool.value.trim();
let u=findUser(ukey(current));if(u) Object.assign(u,current);
if(adminNewPass.value){if(u){u.pass=adminNewPass.value;u.password=adminNewPass.value;} current.pass=adminNewPass.value;current.password=adminNewPass.value;}
let picInput=document.getElementById('adminPic');
if(picInput.files[0]){readPic(picInput,p=>{if(u) u.pic=p;current.pic=p;save();updateGreeting();alert('Admin Profile Saved - Top now shows: '+getGreeting(current));renderDash();openPage('adminSettings')});return}
save();updateGreeting();alert('Admin Profile Saved - Top now shows: '+getGreeting(current));renderDash();openPage('adminSettings');
}catch(e){alert(e.message)}
}
function updateProfile(){try{if((document.getElementById('newGrade')?document.getElementById('newGrade').value:current.grade)){if(current.role!=='learner'){current.grade=(document.getElementById('newGrade')?document.getElementById('newGrade').value:current.grade);}let u=findUser(ukey(current));if(u) u.grade=current.grade}if(newCell.value){let np=formatCell(newCell.value.trim());current.cell=np;let u=findUser(ukey(current));if(u) u.cell=np}if(cpNew.value){current.pass=cpNew.value;current.password=cpNew.value;let u=findUser(ukey(current));if(u){u.pass=cpNew.value;u.password=cpNew.value;}}let picInput=document.getElementById('newPic');if(picInput.files[0]){readPic(picInput,p=>{current.pic=p;let u=findUser(ukey(current));if(u) u.pic=p;save();updateGreeting();alert('Profile Updated');openPage('profile')});return}save();updateGreeting();alert('Profile Updated');openPage('profile')}catch(e){alert(e.message)}}
function addTeacher(){if(!requireMain())return;try{
if(!tUser.value.trim())return alert('Username is COMPULSORY for Teacher');
if(findUser(tUser.value.trim()))return alert('Username exists - choose another one');
let tSchool=document.getElementById('tSchool')?document.getElementById('tSchool').value.trim():'';
if(!tSchool) tSchool=current.school||'';
if(!tSchool) return alert('Enter Name of School for Teacher');
let cell=tCell.value?formatCell(tCell.value):'';let tg=getSelectedGrades('t');
readPic(document.getElementById('tPic'),function(pic){
DB.users.push({name:sentenceCase(tName.value),surname:sentenceCase(tSurname.value),title:document.getElementById('tTitle').value,cell:cell,email:tEmail.value,subject:tSubject.value,school:tSchool,grades:tg,user:tUser.value.trim(),pass:tPass.value,role:'admin',isMain:false,pic:pic,status:'Approved',approved:true});
save();alert('Teacher added at '+tSchool);openPage('adminSettings');
});
}catch(e){alert(e.message)}}
function changeAdminPass(user,i){if(!requireMain())return;let np=document.getElementById('tp'+i).value;if(!np)return alert('Enter new password');let u=findUser(user);if(!u)return;if(isMainUser(u))return alert('You cannot change Main Admin password!');u.pass=np;u.password=np;save();alert('Admin Password Changed')}

function updateTeacherGrades(user){if(!requireMain())return;let g=getSelectedGrades('tg_'+user);let u=findUser(user);if(!u)return;u.grades=g;u.grade=g[0]==='All Grades'?'':g[0];save();alert('Teacher Grades Updated to '+g.join(', '));openPage('adminSettings')}

function updateLearnerGrade(user){let g=document.getElementById('lg_'+user).value;let u=findUser(user);if(u){u.grade=g;u.grades=[g];} save();alert('Learner Grade Updated to '+g);if(window.viewLearner && uname(window.viewLearner)===user){ openPage('learnerProfile'); return; } openPage('adminSettings')}
function approveLearner(user){let u=findUser(user);if(u){u.status='Approved';u.approved=true;} save();alert('Approved ✅ '+(u?u.surname+' '+u.name:'')+' can now login');if(window.viewLearner && uname(window.viewLearner)===user){ openPage('learnerProfile'); return; } openPage('adminSettings')}
function rejectLearner(user){if(!confirm('Reject '+user+'? They will NOT be able to login.'))return;let u=findUser(user);if(!u){u.status='Rejected';u.approved=false;} save();alert('Rejected ❌ '+user);if(window.viewLearner && uname(window.viewLearner)===user){ openPage('learnerProfile'); return; } openPage('adminSettings')}
function setTempPass(user){let np=document.getElementById('lp_'+user).value;if(!np) return alert('Type New Password first');let u=findUser(user);if(u){u.pass=np;u.password=np;} save();alert('Learner Password Changed to: '+np);if(window.viewLearner && uname(window.viewLearner)===user){ openPage('learnerProfile'); return; } openPage('adminSettings')}
function togglePass(id){
  let el=document.getElementById(id);
  if(!el) return;
  el.type = (el.type==='password' ? 'text' : 'password');
}
function resetLearnerUsername(oldName){
  let inp=document.getElementById('ru_'+oldName);
  if(!inp) return;
  let newName=inp.value.trim();
  if(!newName) return alert('Type New Username first');
    if(findUser(newName)) return alert('Username '+newName+' already exists - choose another one');
  if(!confirm('Change username '+oldName+' → '+newName+' ? Learner must login with NEW username.')) return;
  let u=findUser(oldName);
  if(!u) return alert('Learner not found');
  DB.results.forEach(r=>{ if(r.learner===oldName) r.learner=newName; });
  DB.attendance.forEach(r=>{ if(r.learner===oldName) r.learner=newName; });
  DB.patSubs.forEach(r=>{ if(r.learner===oldName) r.learner=newName; });
  DB.assignSubs.forEach(r=>{ if(r.learner===oldName) r.learner=newName; });
  DB.questions.forEach(r=>{ if(r.from===oldName) r.from=newName; });
  DB.chats.forEach(r=>{ if(r.from===oldName) r.from=newName; });
  DB.resets.forEach(r=>{ if(r.user===oldName) r.user=newName; });
  u.user=newName; u.username=newName;
  if(current && ukey(current)===oldName){
    current.user=newName; current.username=newName;
    try{ sessionStorage.setItem('portalSession', newName); }catch(e){}
  }
  if(window.viewLearner && uname(window.viewLearner)===oldName){ window.viewLearner = u; }
  save();
  alert('Username Reset ✅\nOld: '+oldName+'\nNew: '+newName+'\nTell learner to login with NEW username.');
  if(window.viewLearner && uname(window.viewLearner)===newName){ openPage('learnerProfile'); return; }
  openPage('adminSettings');
}
function unlockUser(user){if(!requireMain())return;let u=findUser(user);if(!u)return;u.locked=false;u.failed=0;save();alert('Unlocked '+user);openPage('adminSettings')}

function deleteUser(user){let _t=findUser(user);if(isMainUser(_t))return alert('You cannot delete the Main Admin!');if(!requireMain())return;if(!confirm('Delete '+user+'?'))return;DB.users=DB.users.filter(x=>(x.user||x.username)!==user);save();openPage('adminSettings');}

function addNote(){
let f=document.getElementById('nFile');let grades=getSelectedGrades('n');
if(f&&f.files[0]){let r=new FileReader();r.onload=e=>{DB.notes.push({title:nTitle.value,text:nText.value,grades:grades,grade:grades[0],docName:f.files[0].name,docData:e.target.result,school:current.school,by:ukey(current)});save();openPage('notes')};r.readAsDataURL(f.files[0]);}
else{DB.notes.push({title:nTitle.value,text:nText.value,grades:grades,grade:grades[0],docName:'',docData:'',school:current.school,by:ukey(current)});save();openPage('notes')}
}
function addContent(){
let f=document.getElementById('cFile');let grades=getSelectedGrades('c');
if(f&&f.files[0]){let r=new FileReader();r.onload=e=>{DB.contents.push({title:cTitle.value,text:cText.value,grades:grades,grade:grades[0],docName:f.files[0].name,docData:e.target.result,school:current.school,by:ukey(current),appear:cAppear.value||today()});save();openPage('content')};r.readAsDataURL(f.files[0]);}
else{DB.contents.push({title:cTitle.value,text:cText.value,grades:grades,grade:grades[0],docName:'',docData:'',school:current.school,by:ukey(current),appear:cAppear.value||today()});save();openPage('content')}
}
function addAssign(){
let f=document.getElementById('aFile');let grades=getSelectedGrades('a');
if(f&&f.files[0]){let r=new FileReader();r.onload=e=>{DB.assignments.push({title:aTitle.value,text:aText.value,grades:grades,grade:grades[0],docName:f.files[0].name,docData:e.target.result,appear:aAppear.value||today(),due:aDue.value||today(),totalMarks:Number(aTotal.value||0),school:current.school,by:ukey(current)});save();openPage('assignment')};r.readAsDataURL(f.files[0]);}
else{DB.assignments.push({title:aTitle.value,text:aText.value,grades:grades,grade:grades[0],docName:'',docData:'',appear:aAppear.value||today(),due:aDue.value||today(),totalMarks:Number(aTotal.value||0),school:current.school,by:ukey(current)});save();openPage('assignment')}
}
function addPat(){
let f=document.getElementById('patFile');let grades=getSelectedGrades('pat');
if(f&&f.files[0]){let r=new FileReader();r.onload=e=>{DB.pats.push({title:patTitle.value,text:patText.value,grades:grades,grade:grades[0],docName:f.files[0].name,docData:e.target.result,appear:patAppear.value||today(),due:patDue.value||today(),totalMarks:Number(patTotal.value||0),school:current.school,by:ukey(current)});save();openPage('pat')};r.readAsDataURL(f.files[0]);}
else{DB.pats.push({title:patTitle.value,text:patText.value,grades:grades,grade:grades[0],docName:'',docData:'',appear:patAppear.value||today(),due:patDue.value||today(),totalMarks:Number(patTotal.value||0),school:current.school,by:ukey(current)});save();openPage('pat')}
}
function submitAssign(assignIdx){
let inp=document.getElementById('assignSub_'+assignIdx);if(!inp||!inp.files[0])return alert('Choose your Assignment file first - Drop Box');
let f=inp.files[0];let r=new FileReader();r.onload=e=>{DB.assignSubs.push({assignIdx:assignIdx,learner:ukey(current),school:current.school,docName:f.name,docData:e.target.result,date:today()});save();alert('Assignment Submitted: '+f.name);openPage('assignment')};r.readAsDataURL(f);
}
function submitPat(patIdx){
let inp=document.getElementById('patSub_'+patIdx);if(!inp||!inp.files[0])return alert('Choose your PAT file first - Drop Box');
let f=inp.files[0];let r=new FileReader();r.onload=e=>{DB.patSubs.push({patIdx:patIdx,learner:ukey(current),school:current.school,docName:f.name,docData:e.target.result,date:today()});save();alert('PAT Submitted: '+f.name);openPage('pat')};r.readAsDataURL(f);
}
function addAnnounce(){let grades=getSelectedGrades('an');DB.announcements.push({text:anText.value,grades:grades,grade:grades[0],school:current.school,by:ukey(current)});save();openPage('announce')}
function askQ(){DB.questions.push({from:ukey(current),text:qq.value,school:current.school});save();openPage('questions')}
function sendChat(){let rt=window.replyToText||'';DB.chats.push({from:ukey(current),text:chatText.value,school:current.school,approved:true,replyTo:rt});window.replyToText='';save();alert('Sent');openPage('chat')}
function delChat(idx){if(!confirm('Delete this message?'))return;DB.chats.splice(idx,1);save();openPage('chat')}
function replyChat(idx){let c=DB.chats[idx];if(!c)return;window.replyToText=c.from+': '+c.text;openPage('chat');setTimeout(function(){let t=document.getElementById('chatText');if(t)t.focus();},100);}
function cancelReply(){window.replyToText='';openPage('chat')}
function approveChat(idx){DB.chats[idx].approved=true;save();openPage('chat')}
function approveReset(idx){let r=DB.resets[idx];let u=findUser(r.user);if(u){u.pass=r.newPass;u.password=r.newPass;} r.status='Approved';save();alert('Approved');openPage('reset')}
function saveAttendance(date){myLearners().forEach((l,i)=>{DB.attendance.push({learner:uname(l),school:current.school,grade:l.grade,date:date,status:document.getElementById('att'+i).value})});save();alert('Attendance Saved')}
function saveAttendanceFiltered(date){
let filterGrade=window.attFilterGrade||'All Grades';
let learners=myLearners().filter(l=>filterGrade==='All Grades'||l.grade===filterGrade);
learners.forEach((l,i)=>{DB.attendance.push({learner:uname(l),school:current.school,grade:l.grade,date:date,status:document.getElementById('att'+i).value})});save();alert('Attendance Saved for '+filterGrade);
}
function getMarksheetTasks(){
  let list=[];
  (DB.quizzes||[]).forEach((q,i)=>{ if(sameSchool(q.school,current.school)) list.push({kind:'quiz',idx:i,title:q.title||'Quiz',appear:q.appear||'',createdAt:q.createdAt||0,passPct:Number(q.passPct||40),total:(q.questions||[]).reduce((a,qq)=>a+Number(qq.marks||1),0)}); });
  (DB.assignments||[]).forEach((q,i)=>{ if(sameSchool(q.school,current.school)) list.push({kind:'assignment',idx:i,title:q.title||'Assignment',appear:q.appear||'',createdAt:q.createdAt||0,passPct:Number(q.passPct||40),total:Number(q.totalMarks||0)}); });
  (DB.pats||[]).forEach((q,i)=>{ if(sameSchool(q.school,current.school)) list.push({kind:'pat',idx:i,title:q.title||'PAT',appear:q.appear||'',createdAt:q.createdAt||0,passPct:Number(q.passPct||40),total:Number(q.totalMarks||0)}); });
      list.sort((a,b)=>{
    let ca=a.createdAt||0, cb=b.createdAt||0;
    if(ca&&cb&&ca!==cb) return ca-cb;
    if(a.appear!==b.appear) return (a.appear||'').localeCompare(b.appear||'');
    return a.idx-b.idx;
  });
  return list;
}
function getTaskMark(t,learnerKey){
  if(t.kind==='quiz'){
    let r=(DB.results||[]).find(x=>x.quizId===t.idx&&x.learner===learnerKey);
    if(!r) return null;
    return {score:Number(r.score||0),total:Number(t.total||r.total||0)};
    }
  if(!DB.manualMarks) DB.manualMarks=[];
  let m=DB.manualMarks.find(x=>x.kind===t.kind&&x.taskIdx===t.idx&&x.learner===learnerKey);
  if(!m) return null;
  return {score:Number(m.score||0),total:Number(t.total||m.total||0)};
}
function passFail(score,total){
  let pct=window.PASS_PCT||40;
  if(!total) return '-';
  return (score/total*100)>=pct?'Pass':'Fail';
}
function saveManualMark(kind,taskIdx,learnerKey,ti,li){
  let s=document.getElementById('mmS_'+ti+'_'+li);
  let t=getMarksheetTasks()[ti]; let total=Number(t?t.total:0);
  if(!total) return alert('Set Total once at top of '+t.title+' first, then click Set');
  if(!s||s.value==='') return alert('Type Mark first');
  let score=Number(s.value);
  if(score>total) return alert('Mark cannot be more than total '+total);
  if(!DB.manualMarks) DB.manualMarks=[];
  let old=DB.manualMarks.find(x=>x.kind===kind&&x.taskIdx===taskIdx&&x.learner===learnerKey);
  if(old){ old.score=score; old.total=total; } else { DB.manualMarks.push({kind:kind,taskIdx:taskIdx,learner:learnerKey,score:score,total:total,school:current.school}); }
  save(); alert('Saved: '+score+' / '+total); openPage('marksheet');
}
function setTaskTotal(ti){
  let t=getMarksheetTasks()[ti];
  let v=Number(document.getElementById('taskTotal_'+ti).value);
  if(!v||v<1) return alert('Type total first, e.g. 20');
  let arr=t.kind==='assignment'?DB.assignments:DB.pats;
  arr[t.idx].totalMarks=v;
  (DB.manualMarks||[]).forEach(m=>{ if(m.kind===t.kind&&m.taskIdx===t.idx) m.total=v; });
  save(); alert(t.title+' total set to '+v+' for all learners'); openPage('marksheet');
}
function buildMarksheetData(){
  let tasks=getMarksheetTasks();
  let learners=current.role!=='learner'?myLearners():[current];
  let rows=learners.map(l=>{
    let cells=tasks.map(t=>getTaskMark(t,ukey(l)));
    let ts=cells.reduce((a,c)=>a+(c?c.score:0),0);
    let tt=cells.reduce((a,c)=>a+(c?c.total:0),0);
    return {name:l.surname+' '+l.name,cells:cells,ts:ts,tt:tt};
  });
  return {tasks:tasks,rows:rows};
}
function downloadMarksheet(type){
  let d=buildMarksheetData(); let tasks=d.tasks, rows=d.rows;
  let head=`<tr><th>Surname and Name</th>${tasks.map(t=>`<th>${t.title}</th><th>Result</th>`).join('')}<th>Total Marks</th></tr>`;
  let body=rows.map(r=>{
    let tds=r.cells.map(c=>{
      if(!c) return `<td>-</td><td>-</td>`;
      return `<td>${c.score} / ${c.total}</td><td>${passFail(c.score,c.total)}</td>`;
    }).join('');
    return `<tr><td>${r.name}</td>${tds}<td>${r.ts} / ${r.tt}</td></tr>`;
  }).join('');
  let table=`<table border="1" style="border-collapse:collapse;width:100%;font-family:Arial"><tr>${head}</tr>${body}</table>`;
  if(type==='print'||type==='pdf'){
    let html=`<html><head><title>Marksheet - ${current.school}</title><style>body{font-family:Arial}table{width:100%;border-collapse:collapse}td,th{border:1px solid #000;padding:8px}</style></head><body><h2>Marksheet - ${current.school}</h2>${table}<p>${type==='pdf'?'Print this page and choose Save as PDF':''}</p></body></html>`;
    let w=window.open('','','width=900,height=650'); w.document.write(html); w.document.close(); setTimeout(()=>{w.print()},500); return;
  }
  if(type==='excel'){
    let xls=`<html><head><meta charset="utf-8"></head><body><h2>Marksheet - ${current.school}</h2>${table}</body></html>`;
    let blob=new Blob([xls],{type:'application/vnd.ms-excel'});
    let a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='marksheet.xls'; a.click(); return;
  }
}
function tryAutoLogin(){
  if(!DB) return;
  let savedUser = null;
  try{ savedUser = sessionStorage.getItem('portalSession'); }catch(e){}
  if(!savedUser) return;
  let u = findUser(savedUser);
  if(!u) return;
  if(u.role==='learner' && u.status==='Rejected') return;
  if(u.role==='learner' && u.status==='Pending') return;
  current = u;
  authPage.classList.add('hidden');
  dashPage.classList.remove('hidden');
  contentPage.classList.add('hidden');
  updateGreeting();
  renderDash();
  var lf2=document.getElementById('logoutFooter');if(lf2)lf2.style.display='block';
}
function delAttendance(idx){
  if(!confirm('Delete this attendance record?'))return;
  DB.attendance.splice(idx,1);
  save();
  openPage('attendance');
}
function clearAttendance(){
  if(!confirm('Delete ALL attendance history for '+current.school+'?'))return;
  DB.attendance=DB.attendance.filter(x=>!sameSchool(x.school,current.school));
  save();
  openPage('attendance');
}

function getTT(){
  let saved = JSON.parse(localStorage.getItem('myTimetable_' + ttGrade) || 'null');
  if(saved) return saved;
  return [
    {period:"01", time1:"07:00 - 08:00", mon:"", tue:"", wed:"", thu:"", time2:"07:30 - 08:30", fri:""},
    {period:"02", time1:"08:00 - 09:00", mon:"", tue:"", wed:"", thu:"", time2:"08:30 - 09:30", fri:""},
    {period:"Break", time1:"09:00 - 09:30", mon:"BREAK", tue:"BREAK", wed:"BREAK", thu:"BREAK", time2:"09:30 - 10:00", fri:"BREAK"},
    {period:"03", time1:"09:30 - 10:30", mon:"", tue:"", wed:"", thu:"", time2:"10:00 - 11:00", fri:""},
    {period:"04", time1:"10:30 - 11:30", mon:"", tue:"", wed:"", thu:"", time2:"11:00 - 12:00", fri:""},
  ];
}

function openTimetable(){
  document.getElementById('dashPage').classList.add('hidden');
  document.getElementById('contentPage').classList.remove('hidden');
  document.getElementById('logoutFooter').style.display = 'none';
  renderTimetable();
}

function renderTimetable(){
  let data = getTT();
  let isAdmin = current && current.role === 'admin';
  let html = `<div class="tt-wrap">
    <h2>📚 Timetable - ${ttGrade}</h2>
    <p style="color:#64748b;margin-bottom:10px">${isAdmin ? 'Type subjects in the boxes, then press SAVE.' : 'Your timetable for this week.'}<br>Period | Time | Monday | Tuesday | Wednesday | Thursday | Time | Friday</p>
    <label>Choose Grade:</label>
    <select onchange="ttGrade=this.value; renderTimetable()" style="padding:10px;border-radius:8px;font-weight:bold;margin-bottom:15px">
      <option ${ttGrade==="Grade 10"?"selected":""}>Grade 10</option>
      <option ${ttGrade==="Grade 11"?"selected":""}>Grade 11</option>
      <option ${ttGrade==="Grade 12"?"selected":""}>Grade 12</option>
    </select>
    <div class="tt-day-btns">
      <button class="active" onclick="ttFilter('all',this)">Show All</button>
      <button onclick="ttFilter('mon',this)">Monday</button>
      <button onclick="ttFilter('tue',this)">Tuesday</button>
      <button onclick="ttFilter('wed',this)">Wednesday</button>
      <button onclick="ttFilter('thu',this)">Thursday</button>
      <button onclick="ttFilter('fri',this)">Friday</button>
    </div>
    <table id="ttTable">
      <thead><tr>
        <th data-col="period">Period</th>
        <th data-col="time1">Time</th>
        <th data-col="mon">Monday</th>
        <th data-col="tue">Tuesday</th>
        <th data-col="wed">Wednesday</th>
        <th data-col="thu">Thursday</th>
        <th data-col="time2">Time</th>
        <th data-col="fri">Friday</th>
      </tr></thead><tbody>`;

  data.forEach((r, i)=>{
    if(isAdmin){
      html += `<tr>
        <td data-col="period"><input data-field="period" data-i="${i}" value="${r.period}"></td>
        <td data-col="time1"><input class="time-input" data-field="time1" data-i="${i}" value="${r.time1}"></td>
        <td data-col="mon"><input data-field="mon" data-i="${i}" value="${r.mon}" placeholder="Subject"></td>
        <td data-col="tue"><input data-field="tue" data-i="${i}" value="${r.tue}" placeholder="Subject"></td>
        <td data-col="wed"><input data-field="wed" data-i="${i}" value="${r.wed}" placeholder="Subject"></td>
        <td data-col="thu"><input data-field="thu" data-i="${i}" value="${r.thu}" placeholder="Subject"></td>
        <td data-col="time2"><input class="time-input" data-field="time2" data-i="${i}" value="${r.time2}"></td>
        <td data-col="fri"><input data-field="fri" data-i="${i}" value="${r.fri}" placeholder="Subject"></td>
      </tr>`;
    } else {
      html += `<tr>
        <td data-col="period">${r.period}</td>
        <td data-col="time1">${r.time1}</td>
        <td data-col="mon">${r.mon}</td>
        <td data-col="tue">${r.tue}</td>
        <td data-col="wed">${r.wed}</td>
        <td data-col="thu">${r.thu}</td>
        <td data-col="time2">${r.time2}</td>
        <td data-col="fri">${r.fri}</td>
      </tr>`;
    }
  });

  html += `</tbody></table>`;
  if(isAdmin) html += `<button class="tt-save" onclick="saveTimetable()">💾 SAVE TIMETABLE</button><p style="text-align:center;color:#22c55e;font-weight:bold;margin-top:10px" id="ttMsg"></p>`;
  html += `</div>`;
  document.getElementById('contentArea').innerHTML = html;
}

function saveTimetable(){
  let data = getTT();
  document.querySelectorAll('#ttTable input').forEach(inp=>{
    let i = parseInt(inp.getAttribute('data-i'));
    let f = inp.getAttribute('data-field');
    data[i][f] = inp.value;
  });
  localStorage.setItem('myTimetable_' + ttGrade, JSON.stringify(data));
  document.getElementById('ttMsg').innerText = "✅ Saved! " + ttGrade + " timetable saved.";
}

function ttFilter(day, btn){
  document.querySelectorAll('.tt-day-btns button').forEach(b=>b.classList.remove('active'));
  if(btn) btn.classList.add('active');
  document.querySelectorAll('#ttTable [data-col]').forEach(cell=>{
    let col = cell.getAttribute('data-col');
    if(day === 'all') cell.style.display = '';
    else if(col === 'period') cell.style.display = '';
    else if(col === day) cell.style.display = '';
    else if((day==='mon'||day==='tue'||day==='wed'||day==='thu') && col==='time1') cell.style.display = '';
    else if(day==='fri' && col==='time2') cell.style.display = '';
    else cell.style.display = 'none';
  });
}