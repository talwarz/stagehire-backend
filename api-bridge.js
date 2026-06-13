<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>StageHire Admin Panel</title>
<style>
*{box-sizing:border-box}body{margin:0;font-family:Arial,Helvetica,sans-serif;background:#101010;color:#fff}
header{background:linear-gradient(180deg,#ff7300,#ff8a00);padding:24px;text-align:center}
h1{margin:0}.wrap{max-width:1200px;margin:auto;padding:18px}.card{background:#1b1b1b;border:1px solid #333;border-radius:14px;padding:16px;margin-bottom:14px}
input,select,button{padding:11px;border-radius:8px;border:1px solid #444;background:#111;color:#fff;margin:5px}
button{cursor:pointer;border:0;background:#ff6a00}.green{background:#07872e}.gray{background:#444}.danger{background:#b00020}
table{width:100%;border-collapse:collapse;margin-top:12px}th,td{border-bottom:1px solid #333;padding:10px;text-align:left;font-size:14px;vertical-align:top}
.badge{background:#07872e;color:#fff;padding:3px 8px;border-radius:20px;font-size:12px}.row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
a{color:#ffb366}.hide{display:none}@media(max-width:700px){table{font-size:12px}.wrap{padding:10px}input,select,button{width:100%;margin:4px 0}}
</style>
</head>
<body>
<header><h1>StageHire.in Admin Panel</h1><p>Candidate Data • Jobs • Excel Export</p></header>
<div class="wrap">
<div id="loginCard" class="card">
<h2>Admin Login</h2>
<p>Default demo password: <b>admin123</b>. Render par ADMIN_PASSWORD environment variable set karna.</p>
<input id="adminPass" type="password" placeholder="Admin password">
<button onclick="adminLogin()">Login</button>
<p id="loginMsg"></p>
</div>

<div id="adminArea" class="hide">
<div class="card">
<h2>Dashboard</h2>
<div class="row">
<select id="categoryFilter" onchange="loadCandidates()">
<option value="">All Categories</option>
</select>
<select id="cityFilter" onchange="loadCandidates()">
<option value="">All Cities</option>
</select>
<button onclick="downloadExcel()">Download Excel</button>
<button class="green" onclick="downloadExcelByCategory()">Download Category Wise Excel</button>
<button class="gray" onclick="loadCandidates()">Refresh</button>
<button class="danger" onclick="logout()">Logout</button>
</div>
<p id="stats"></p>
</div>

<div class="card">
<h2>Candidates</h2>
<div style="overflow:auto">
<table>
<thead><tr><th>Name</th><th>Mobile</th><th>City</th><th>Category</th><th>Experience</th><th>Charges</th><th>Skills</th><th>Portfolio</th><th>Action</th></tr></thead>
<tbody id="candidateRows"></tbody>
</table>
</div>
</div>

<div class="card">
<h2>Jobs</h2>
<button onclick="loadJobs()">Refresh Jobs</button>
<div style="overflow:auto">
<table>
<thead><tr><th>Company</th><th>Requirement</th><th>City</th><th>Budget</th><th>Action</th></tr></thead>
<tbody id="jobRows"></tbody>
</table>
</div>
</div>
</div>
</div>

<script>
let token=localStorage.getItem("adminToken")||"";
const cats=["Light Designer","Sound Engineer","Helper","Rigger","LED Technician","Laser Operator","DJ","Singer"];
const cities=["New Delhi","Noida","Gurugram","Faridabad","Ghaziabad","Mumbai","Jaipur","Chandigarh","Bengaluru","Hyderabad"];
function initFilters(){
 categoryFilter.innerHTML='<option value="">All Categories</option>'+cats.map(c=>`<option>${c}</option>`).join("");
 cityFilter.innerHTML='<option value="">All Cities</option>'+cities.map(c=>`<option>${c}</option>`).join("");
}
async function api(path,opts={}){
 opts.headers=opts.headers||{};
 opts.headers.Authorization="Bearer "+token;
 if(opts.body && !opts.headers["Content-Type"]) opts.headers["Content-Type"]="application/json";
 const res=await fetch(path,opts);
 if(res.status===401){logout();throw new Error("Unauthorized");}
 return res;
}
async function adminLogin(){
 const password=document.getElementById("adminPass").value;
 const res=await fetch("/api/admin/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({password})});
 const data=await res.json();
 if(data.token){token=data.token;localStorage.setItem("adminToken",token);showAdmin();}else loginMsg.innerText=data.error||"Login failed";
}
function showAdmin(){loginCard.classList.add("hide");adminArea.classList.remove("hide");initFilters();loadCandidates();loadJobs();}
function logout(){localStorage.removeItem("adminToken");token="";adminArea.classList.add("hide");loginCard.classList.remove("hide");}
async function loadCandidates(){
 const category=categoryFilter.value, city=cityFilter.value;
 const q=new URLSearchParams({category,city});
 const res=await api("/api/admin/candidates?"+q.toString());
 const data=await res.json();
 stats.innerText=`Total candidates: ${data.length}`;
 candidateRows.innerHTML=data.map(c=>`<tr>
 <td>${c.name||""}</td><td>${c.mobile||""}</td><td>${c.city||""}</td><td><span class="badge">${c.category||""}</span></td>
 <td>${c.experience||""}</td><td>${c.charge_range||""} ${c.charge_type||""}</td><td>${c.skills||""}</td>
 <td>${c.portfolio?`<a href="${c.portfolio}" target="_blank">Open</a>`:""}</td>
 <td><button class="danger" onclick="deleteCandidate('${c.id}')">Delete</button></td></tr>`).join("");
}
async function deleteCandidate(id){if(!confirm("Delete candidate?"))return;await api("/api/admin/candidates/"+id,{method:"DELETE"});loadCandidates();}
async function loadJobs(){
 const res=await api("/api/admin/jobs");
 const data=await res.json();
 jobRows.innerHTML=data.map(j=>`<tr><td>${j.company||""}</td><td>${j.category||""}</td><td>${j.city||""}</td><td>${j.budget||""}</td><td><button class="danger" onclick="deleteJob('${j.id}')">Delete</button></td></tr>`).join("");
}
async function deleteJob(id){if(!confirm("Delete job?"))return;await api("/api/admin/jobs/"+id,{method:"DELETE"});loadJobs();}
function downloadExcel(){
 const category=categoryFilter.value, city=cityFilter.value;
 const q=new URLSearchParams({category,city,token});
 window.open("/api/admin/export/candidates.xlsx?"+q.toString(),"_blank");
}
function downloadExcelByCategory(){
 window.open("/api/admin/export/candidates-by-category.xlsx?token="+encodeURIComponent(token),"_blank");
}
if(token) showAdmin(); else initFilters();
</script>
</body>
</html>