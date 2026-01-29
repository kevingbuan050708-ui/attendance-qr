/* ================= AUTH ================= */
let currentUser = null;

const accounts = [
  // TEACHERS
  { firstname:"Jillian", lastname:"Bacani", email:"jillian.bacani@email.com", password:"jillian143", role:"teacher" },
  { firstname:"Vanessa", lastname:"Torres", email:"vanessa.torres@email.com", password:"vanessa123", role:"teacher" },

  // STUDENTS
  { firstname:"Kevin", lastname:"Buan", email:"kevin.buan@email.com", password:"buan143", role:"student" }
];

function toggleForms(){
  document.getElementById("register-form").classList.toggle("hidden");
  document.getElementById("signin-form").classList.toggle("hidden");
}

function register(e){
  e.preventDefault();
  const firstname = document.getElementById("firstname").value;
  const lastname = document.getElementById("lastname").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const confirmPassword = document.getElementById("confirm-password").value;

  if(password !== confirmPassword){
    alert("Passwords do not match");
    return;
  }

  accounts.push({ firstname, lastname, email, password });
  alert("Registered!");
  toggleForms();
}

function signin(e){
  e.preventDefault();

  const emailInput = document.getElementById("signin-email");
  const passwordInput = document.getElementById("signin-password");
  const authContainer = document.getElementById("auth-container");
  const attendanceContainer = document.getElementById("attendance-container");
  const userDisplay = document.getElementById("user-display");

  const user = accounts.find(u =>
    u.email === emailInput.value &&
    u.password === passwordInput.value
  );

  if(!user){
    alert("Invalid email or password");
    return;
  }

  currentUser = user;
  authContainer.classList.add("hidden");
  attendanceContainer.classList.remove("hidden");
  userDisplay.innerText = `${user.firstname}:`;

  // After login, check for QR auto-present
  checkQRPresent();
}

function logout(){
  currentUser = null;
  document.getElementById("attendance-container").classList.add("hidden");
  document.getElementById("auth-container").classList.remove("hidden");
}

/* ================= PASSWORD TOGGLE ================= */
document.addEventListener("click", e => {
  if(e.target.classList.contains("toggle-eye")){
    const input = e.target.previousElementSibling;
    if(!input) return;
    input.type = input.type === "password" ? "text" : "password";
  }
});

/* ================= CALENDAR ================= */
(function(){
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const date = today.getDate();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  let html = `<table class="calendar-table">
      <tr>
        <th>Sun</th><th>Mon</th><th>Tue</th>
        <th>Wed</th><th>Thu</th><th>Fri</th><th>Sat</th>
      </tr>
      <tr>`;

  for(let i = 0; i < firstDay; i++) html += "<td></td>";

  for(let d = 1; d <= daysInMonth; d++){
    if((firstDay + d - 1) % 7 === 0 && d !== 1) html += "</tr><tr>";
    html += d === date ? `<td class="calendar-today">${d}</td>` : `<td>${d}</td>`;
  }

  html += "</tr></table>";
  document.getElementById("current-calendar").innerHTML = html;
})();

/* ================= ATTENDANCE TABLE ================= */
let studentsJobs = ["Alcabasa Benedict","Anacleto,Jesther Ken","Bastol,Christopher E.","Bea, Mc Guiver","Bondoc, Stevin Michael","Buan,Kevin","Carbo,John Mclein","Celeste Edwin N.","Concepcion,Cyrus","Gambalan, Raphael E.","Guilleno, Marjun D.","Guinto, Eon Cyrus P.","Israel,Ashley Shan D.","Lazaro, Calvin Kane V.","Lazatin, John Christian","Madayag, Nicolas","Oro, Justin F.","Pangilinan, Lance S.","Pecjo, John Michael M.","Pesquera, Axcel Rose A.","Riva, Kevin","Rivera, Jamaico Fhrinz D.","Salonga, Rinoy A.","Tayag, Prince J.","Gonzales, Eathan Matthew S.","Lagaras, Alvhin"];
let studentsJobsFemale = ["Canlas, Zhyesha M.","Garcia, Aalexis Christine R.","Narciso, Clowie S.","Pamindanan, Andrea S.","Pidal, Sarah Jean E.","Placides, Althea Faith G.","Regala, Jenalyn U.","Salazar, Nathalie B.","Yambao, Jheyrene L."];
let sections = ["jobs","beck","babbage","procter","bezos","adria","musk"];
let teachers = { jobs:"Jillian Mae Bacani", beck:"Vanessa Torres", babbage:"KC Carlos", procter:"Jaymar Virador", bezos:"Melhanie Castro", adria:"Shiela Reyes", musk:"Unknown" };
let data = {}, history = {};
sections.forEach(sec => { data[sec] = createEmptyData(sec); history[sec] = []; });

function createEmptyData(section){
  let len = section === "jobs" ? studentsJobs.length + studentsJobsFemale.length : 0;
  return { present:Array(len).fill(""), late:Array(len).fill(""), absent:Array(len).fill(""), lateCount:Array(len).fill(0), deleted:Array(len).fill(false), autoRemoved:Array(len).fill(false) };
}

function saveAction(section,index,type,previousValue){
  history[section].push({index,type,previousValue});
}

function undoGlobal(section){
  if(history[section].length===0){ alert("Nothing to undo!"); return; }
  const last = history[section].pop(); const idx = last.index;
  if(last.type==="present") data[section].present[idx] = last.previousValue;
  if(last.type==="late"){ data[section].late[idx] = last.previousValue; data[section].lateCount[idx] = countL(last.previousValue); }
  if(last.type==="absent") data[section].absent[idx] = last.previousValue;
  if(last.type==="delete") data[section].deleted[idx] = last.previousValue;
  refreshSection(section);
}

function countL(str){ return (str.match(/L/g)||[]).length; }

function showSection(section){
  sections.forEach(sec=>{
    let secDiv = document.getElementById(sec+"-section");
    if(secDiv) secDiv.style.display="none";
  });
  if(!document.getElementById(section+"-section")){
    document.getElementById("tablesWrapper").innerHTML += generateTable(section);
  }
  document.getElementById(section+"-section").style.display="block";
}

function refreshSection(section){
  let len = data[section].present.length;
  for(let i=0;i<len;i++){
    let row=document.getElementById(`${section}-row-${i}`);
    if(!row) continue;
    if(data[section].deleted[i]){ row.style.display="none"; continue; }
    row.style.display="";
    document.getElementById(`${section}-present-${i}`).innerText = data[section].present[i]||"";
    document.getElementById(`${section}-late-${i}`).innerText = data[section].late[i]||"";
    document.getElementById(`${section}-absent-${i}`).innerText = data[section].absent[i]||"";
  }
}

function generateTable(sectionName){
  let teacherName = teachers[sectionName];
  let studentList = sectionName === "jobs" ? [...studentsJobs, ...studentsJobsFemale] : [];
  let html = `<div id="${sectionName}-section" class="section">
      <button class="btn-undo undo-global-btn" onclick="undoGlobal('${sectionName}')">Undo Last Action</button>
      <h3>Section: ${sectionName.toUpperCase()} — Teacher: ${teacherName}</h3>
      <table>
      <tr>
        <th>Name</th><th>Present (P)</th><th>Late (L)</th><th>Absent (A)</th><th>Actions</th>
      </tr>`;
  for(let i=0;i<studentList.length;i++){
    html += `<tr id="${sectionName}-row-${i}">
      <td>${studentList[i]}</td>
      <td id="${sectionName}-present-${i}">${data[sectionName].present[i]||""}</td>
      <td id="${sectionName}-late-${i}">${data[sectionName].late[i]||""}</td>
      <td id="${sectionName}-absent-${i}">${data[sectionName].absent[i]||""}</td>
      <td>
        <div style="display:flex; flex-direction:column; gap:5px; margin-bottom:5px;">
          <button class="btn-present" onclick="addPresent('${sectionName}',${i})">P</button>
          <button class="btn-late" onclick="addLate('${sectionName}',${i})">L</button>
          <button class="btn-absent" onclick="addAbsent('${sectionName}',${i})">A</button>
        </div>
        <button class="btn-delete" onclick="deleteRow('${sectionName}',${i})">Delete</button>
      </td>
    </tr>`;
  }
  html += "</table></div>";
  return html;
}

/* ================= ATTENDANCE ACTIONS ================= */
function addPresent(section,index){
  saveAction(section,index,"present",data[section].present[index]);
  data[section].present[index] = (data[section].present[index]||"")+"P ";
  updateDisplay(section,index);
}

function addLate(section,index){
  saveAction(section,index,"late",data[section].late[index]);
  data[section].lateCount[index] = (data[section].lateCount[index]||0)+1;
  data[section].late[index] = (data[section].late[index]||"")+"L ";
  if(data[section].lateCount[index]===3){
    saveAction(section,index,"late",data[section].late[index]);
    data[section].late[index] = "";
    data[section].absent[index] = (data[section].absent[index]||"")+"A ";
    data[section].lateCount[index] = 0;
    saveAction(section,index,"absent",data[section].absent[index].slice(0,-2));
  }
  updateDisplay(section,index);
}

function addAbsent(section,index){
  saveAction(section,index,"absent",data[section].absent[index]);
  data[section].absent[index] = (data[section].absent[index]||"")+"A ";
  const absentCount = (data[section].absent[index].match(/A/g)||[]).length;
  if(absentCount >= 10) data[section].autoRemoved[index] = true;
  updateDisplay(section,index);
}

function deleteRow(section,index){
  saveAction(section,index,"delete",data[section].deleted[index]);
  data[section].deleted[index] = true;
  updateDisplay(section,index);
}

function updateDisplay(section,index){
  const row=document.getElementById(`${section}-row-${index}`);
  if(!row) return;
  row.style.display = data[section].deleted[index] ? "none" : "";
  document.getElementById(`${section}-present-${index}`).innerText = data[section].present[index]||"";
  document.getElementById(`${section}-late-${index}`).innerText = data[section].late[index]||"";
  document.getElementById(`${section}-absent-${index}`).innerText = data[section].absent[index]||"";
}

/* ================= STUDENT QR AUTO-PRESENT (TEACHER ONLY) ================= */
function checkQRPresent(){
  if(!currentUser) return;

  const params = new URLSearchParams(window.location.search);
  const studentName = params.get("student");
  if(!studentName) return;

  // Only teachers can mark present
  if(currentUser.role !== "teacher"){
    const msgDiv = document.createElement('div');
    msgDiv.innerText = `❌ Unauthorized access`;
    msgDiv.style.background = "#DC143C";
    msgDiv.style.color = "white";
    msgDiv.style.padding = "10px";
    msgDiv.style.margin = "10px 0";
    msgDiv.style.borderRadius = "5px";
    document.body.prepend(msgDiv);
    return;
  }

  // Normalize and search in jobs section
  const allStudents = [...studentsJobs, ...studentsJobsFemale];
  const normalize = name => name.replace(/,/g,"").replace(/\./g,"").trim().toLowerCase();
  const index = allStudents.findIndex(s => normalize(s) === normalize(studentName));

  if(index !== -1){
    addPresent("jobs", index);
    const msgDiv = document.createElement('div');
    msgDiv.innerText = `✅ PRESENT recorded for ${studentName}`;
    msgDiv.style.background = "#4CAF50";
    msgDiv.style.color = "white";
    msgDiv.style.padding = "10px";
    msgDiv.style.margin = "10px 0";
    msgDiv.style.borderRadius = "5px";
    document.body.prepend(msgDiv);
  } else {
    const msgDiv = document.createElement('div');
    msgDiv.innerText = `❌ Student not found: ${studentName}`;
    msgDiv.style.background = "#DC143C";
    msgDiv.style.color = "white";
    msgDiv.style.padding = "10px";
    msgDiv.style.margin = "10px 0";
    msgDiv.style.borderRadius = "5px";
    document.body.prepend(msgDiv);
  }
}
