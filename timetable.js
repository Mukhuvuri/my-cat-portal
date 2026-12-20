// ===== TIMETABLE - FULL FILE - WEEKLY + ASSESSMENT =====
let ttGrade = "Grade 10";
let ttMode = "weekly";
let TT_GROUPS = {
  "Grade 10": ["10A","10B"],
  "Grade 11": ["11A","11B"],
  "Grade 12": ["12A","12B","12C"]
};

// ===== WEEKLY - PER CLASS =====
function getTTForClass(cls){
  if(typeof DB !== 'undefined' && DB && DB.timetables && DB.timetables[cls]) return DB.timetables[cls];
  return [
    {period:"01", time1:"07:00 - 08:00", mon:"", tue:"", wed:"", thu:"", time2:"07:30 - 08:30", fri:""},
    {period:"02", time1:"08:00 - 09:00", mon:"", tue:"", wed:"", thu:"", time2:"08:30 - 09:30", fri:""},
    {period:"Break", time1:"09:00 - 09:30", mon:"BREAK", tue:"BREAK", wed:"BREAK", thu:"BREAK", time2:"09:30 - 10:00", fri:"BREAK"},
    {period:"03", time1:"09:30 - 10:30", mon:"", tue:"", wed:"", thu:"", time2:"10:00 - 11:00", fri:""},
    {period:"04", time1:"10:30 - 11:30", mon:"", tue:"", wed:"", thu:"", time2:"11:00 - 12:00", fri:""},
    {period:"Break", time1:"11:30 - 12:00", mon:"BREAK", tue:"BREAK", wed:"BREAK", thu:"BREAK", time2:"12:00 - 12:30", fri:"BREAK"},
    {period:"05", time1:"12:00 - 13:00", mon:"", tue:"", wed:"", thu:"", time2:"12:30 - 13:30", fri:""},
    {period:"06", time1:"13:00 - 14:00", mon:"", tue:"", wed:"", thu:"", time2:"13:30 - 14:30", fri:""},
  ];
}

function openTimetable(){
  if(typeof current !== 'undefined' && current && current.role==='learner' && current.grade){
    if(["Grade 10","Grade 11","Grade 12"].includes(current.grade)) ttGrade = current.grade;
  }
  document.getElementById('dashPage').classList.add('hidden');
  document.getElementById('contentPage').classList.remove('hidden');
  var lf=document.getElementById('logoutFooter'); if(lf) lf.style.display='none';
  renderTimetable();
}

function renderTimetable(){
  if(ttMode==='assessment'){ renderAssessment(); return; }
  let isAdmin = typeof current !== 'undefined' && current && current.role==='admin';
  let classes = TT_GROUPS[ttGrade] || ["10A","10B"];
  let html = `<div class="tt-wrap">
  <h2>📚 Timetable - ${ttGrade}</h2>
  <p style="color:#64748b">${isAdmin ? 'Type subjects in the boxes, then press SAVE at the bottom.' : 'Your timetables for this grade.'}</p>
  <label>Choose Grade:</label>
  <select onchange="ttGrade=this.value; renderTimetable()" style="padding:10px;border-radius:8px;font-weight:bold;margin-bottom:15px">
    <option ${ttGrade==="Grade 10"?"selected":""}>Grade 10</option>
    <option ${ttGrade==="Grade 11"?"selected":""}>Grade 11</option>
    <option ${ttGrade==="Grade 12"?"selected":""}>Grade 12</option>
  </select>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:15px">
    <div onclick="ttMode='weekly'; renderTimetable()" style="background:${ttMode==='weekly'?'#1e3a8a':'#e2e8f0'};color:${ttMode==='weekly'?'#fff':'#1e3a8a'};padding:18px;border-radius:15px;text-align:center;cursor:pointer;font-weight:bold">📚<br>Weekly<br>Timetable</div>
    <div onclick="ttMode='assessment'; renderTimetable()" style="background:${ttMode==='assessment'?'#dc2626':'#e2e8f0'};color:${ttMode==='assessment'?'#fff':'#1e3a8a'};padding:18px;border-radius:15px;text-align:center;cursor:pointer;font-weight:bold">📝<br>Assessment<br>Timetable</div>
  </div>
  <div class="tt-day-btns"><button class="active" onclick="ttFilter('all',this)">Show All</button><button onclick="ttFilter('mon',this)">Monday</button><button onclick="ttFilter('tue',this)">Tuesday</button><button onclick="ttFilter('wed',this)">Wednesday</button><button onclick="ttFilter('thu',this)">Thursday</button><button onclick="ttFilter('fri',this)">Friday</button></div>`;

  classes.forEach(cls=>{
    let data = getTTForClass(cls);
    html += `<h2 style="background:#1e3a8a;color:#fff;padding:12px;border-radius:10px;margin-top:25px">📚 ${cls}</h2>
    <table class="ttTable" data-class="${cls}"><thead><tr><th data-col="period">Period</th><th data-col="time1">Time</th><th data-col="mon">Monday</th><th data-col="tue">Tuesday</th><th data-col="wed">Wednesday</th><th data-col="thu">Thursday</th><th data-col="time2">Time</th><th data-col="fri">Friday</th></tr></thead><tbody>`;
    data.forEach((r,i)=>{
      if(isAdmin){
        html += `<tr><td data-col="period"><input data-class="${cls}" data-field="period" data-i="${i}" value="${r.period}"></td><td data-col="time1"><input class="time-input" data-class="${cls}" data-field="time1" data-i="${i}" value="${r.time1}"></td><td data-col="mon"><input data-class="${cls}" data-field="mon" data-i="${i}" value="${r.mon}" placeholder="Subject"></td><td data-col="tue"><input data-class="${cls}" data-field="tue" data-i="${i}" value="${r.tue}" placeholder="Subject"></td><td data-col="wed"><input data-class="${cls}" data-field="wed" data-i="${i}" value="${r.wed}" placeholder="Subject"></td><td data-col="thu"><input data-class="${cls}" data-field="thu" data-i="${i}" value="${r.thu}" placeholder="Subject"></td><td data-col="time2"><input class="time-input" data-class="${cls}" data-field="time2" data-i="${i}" value="${r.time2}"></td><td data-col="fri"><input data-class="${cls}" data-field="fri" data-i="${i}" value="${r.fri}" placeholder="Subject"></td></tr>`;
      } else {
        html += `<tr><td data-col="period">${r.period}</td><td data-col="time1">${r.time1}</td><td data-col="mon">${r.mon}</td><td data-col="tue">${r.tue}</td><td data-col="wed">${r.wed}</td><td data-col="thu">${r.thu}</td><td data-col="time2">${r.time2}</td><td data-col="fri">${r.fri}</td></tr>`;
      }
    });
    html += `</tbody></table>`;
  });

  if(isAdmin) html += `<button class="tt-save" onclick="saveTimetable()">💾 SAVE ALL TIMETABLES - ${ttGrade}</button><p style="text-align:center;color:#22c55e;font-weight:bold" id="ttMsg"></p>`;
  html += `</div>`;
  document.getElementById('contentArea').innerHTML = html;
}

function saveTimetable(){
  let classes = TT_GROUPS[ttGrade] || ["10A","10B"];
  if(!DB.timetables) DB.timetables = {};
  classes.forEach(cls=>{
    let data = getTTForClass(cls);
    document.querySelectorAll(`.ttTable[data-class="${cls}"] input`).forEach(inp=>{
      let i=parseInt(inp.getAttribute('data-i')); let f=inp.getAttribute('data-field'); data[i][f]=inp.value;
    });
    DB.timetables[cls] = data;
  });
  save();
  document.getElementById('ttMsg').innerText = "✅ Saved! All " + ttGrade + " timetables saved.";
}

function ttFilter(day, btn){
  document.querySelectorAll('.tt-day-btns button').forEach(b=>b.classList.remove('active'));
  if(btn) btn.classList.add('active');
  document.querySelectorAll('.ttTable [data-col]').forEach(cell=>{
    let col = cell.getAttribute('data-col');
    if(day === 'all') cell.style.display = '';
    else if(col === 'period') cell.style.display = '';
    else if(col === day) cell.style.display = '';
    else if((day==='mon'||day==='tue'||day==='wed'||day==='thu') && col==='time1') cell.style.display = '';
    else if(day==='fri' && col==='time2') cell.style.display = '';
    else cell.style.display = 'none';
  });
}

// ===== ASSESSMENT TIMETABLE - GRADE ONLY, NOT A/B =====
function getAssessForGrade(grade){
  if(typeof DB !== 'undefined' && DB && DB.assessments && DB.assessments[grade]) return DB.assessments[grade];
  return [
    {date:"", subject:"", time:"", venue:""},
    {date:"", subject:"", time:"", venue:""},
    {date:"", subject:"", time:"", venue:""},
    {date:"", subject:"", time:"", venue:""},
    {date:"", subject:"", time:"", venue:""},
  ];
}
function renderAssessment(){
  let isAdmin = typeof current !== 'undefined' && current && current.role==='admin';
  let grade = ttGrade;
  let data = getAssessForGrade(grade);
  let html = `<div class="tt-wrap">
  <h2>📝 Assessment Timetable - ${grade}</h2>
  <p style="color:#64748b">${isAdmin ? 'Type Date, Subject, Time, Venue, then press SAVE. Same test for A and B.' : 'Your tests / exams for this term.'}</p>
  <label>Choose Grade:</label>
  <select onchange="ttGrade=this.value; renderTimetable()" style="padding:10px;border-radius:8px;font-weight:bold;margin-bottom:15px">
    <option ${ttGrade==="Grade 10"?"selected":""}>Grade 10</option>
    <option ${ttGrade==="Grade 11"?"selected":""}>Grade 11</option>
    <option ${ttGrade==="Grade 12"?"selected":""}>Grade 12</option>
  </select>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:15px">
    <div onclick="ttMode='weekly'; renderTimetable()" style="background:#e2e8f0;color:#1e3a8a;padding:18px;border-radius:15px;text-align:center;cursor:pointer;font-weight:bold">📚<br>Weekly<br>Timetable</div>
    <div onclick="ttMode='assessment'; renderTimetable()" style="background:#dc2626;color:#fff;padding:18px;border-radius:15px;text-align:center;cursor:pointer;font-weight:bold">📝<br>Assessment<br>Timetable</div>
  </div>
  <h2 style="background:#dc2626;color:#fff;padding:12px;border-radius:10px;margin-top:10px">📝 ${grade} - Assessment</h2>
  <table class="assTable" data-class="${grade}"><thead><tr><th>Date</th><th>Subject</th><th>Time</th><th>Venue / Paper</th></tr></thead><tbody>`;
  data.forEach((r,i)=>{
    if(isAdmin){
      html += `<tr><td><input data-field="date" data-i="${i}" value="${r.date}" type="date" style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:6px;text-align:center"></td><td><input data-field="subject" data-i="${i}" value="${r.subject}" placeholder="e.g. Maths" style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:6px;text-align:center;font-weight:bold"></td><td><input data-field="time" data-i="${i}" value="${r.time}" placeholder="08:00 - 10:00" style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:6px;text-align:center"></td><td><input data-field="venue" data-i="${i}" value="${r.venue}" placeholder="Hall / Class" style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:6px;text-align:center"></td></tr>`;
    } else {
      html += `<tr><td>${r.date}</td><td><b>${r.subject}</b></td><td>${r.time}</td><td>${r.venue}</td></tr>`;
    }
  });
  html += `</tbody></table>`;
  if(isAdmin) html += `<button onclick="addAssRow()" style="background:#fff;color:#dc2626;border:2px dashed #dc2626;padding:10px;border-radius:10px;margin-top:8px;font-weight:bold">+ Add Row</button>`;
  if(isAdmin) html += `<button class="tt-save" style="background:#dc2626" onclick="saveAssessment()">💾 SAVE ASSESSMENT TIMETABLE - ${grade}</button><p style="text-align:center;color:#22c55e;font-weight:bold" id="ttMsg"></p>`;
  html += `</div>`;
  document.getElementById('contentArea').innerHTML = html;
}
function addAssRow(){
  let data = getAssessForGrade(ttGrade);
  data.push({date:"", subject:"", time:"", venue:""});
  if(!DB.assessments) DB.assessments = {};
  DB.assessments[ttGrade] = data;
  renderAssessment();
}
function saveAssessment(){
  let data = getAssessForGrade(ttGrade);
  document.querySelectorAll(`.assTable input`).forEach(inp=>{
    let i=parseInt(inp.getAttribute('data-i')); let f=inp.getAttribute('data-field'); data[i][f]=inp.value;
  });
  if(!DB.assessments) DB.assessments = {};
  DB.assessments[ttGrade] = data;
  save();
  document.getElementById('ttMsg').innerText = "✅ Saved! " + ttGrade + " Assessment Timetable saved.";
}