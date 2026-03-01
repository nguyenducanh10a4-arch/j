let barChart, radarChart;
let globalResults=[];

function showPage(id){
document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));
document.getElementById(id).classList.add("active");
}

function classify(score){
if(score>=85) return "Excellent";
if(score>=75) return "Good";
if(score>=65) return "Average";
if(score>=50) return "Weak";
return "Reject";
}

async function analyze(){

const jd=document.getElementById("jd").value.toLowerCase();
const files=document.getElementById("files").files;

let keywords=jd.split(/\s+/);
let results=[];

for(let file of files){

let text=await file.text();
text=text.toLowerCase();

let match=keywords.filter(k=>text.includes(k)).length;

let experience=match/keywords.length*40;
let skills=Math.min(match/keywords.length*20,20);
let education=text.includes("university")?8:4;
let format=text.length>300?10:5;
let objective=text.includes("goal")?10:5;
let project=text.includes("project")?10:5;

let total=experience+skills+education+format+objective+project;

results.push({
name:file.name,
experience,
skills,
education,
format,
objective,
project,
total
});
}

results.sort((a,b)=>b.total-a.total);
globalResults=results;

renderDashboard(results);
renderTable(results);
renderRadar(results[0]);

showPage("ranking");
}

function renderDashboard(results){

document.getElementById("totalCV").innerText=results.length;
let avg=results.reduce((a,b)=>a+b.total,0)/results.length;
document.getElementById("avgScore").innerText=avg.toFixed(1)+"%";

const ctx=document.getElementById("barChart");

if(barChart) barChart.destroy();

barChart=new Chart(ctx,{
type:'bar',
data:{
labels:results.map(r=>r.name),
datasets:[{data:results.map(r=>r.total)}]
},
options:{scales:{y:{beginAtZero:true,max:100}}}
});
}

function renderTable(results){

let table=document.getElementById("table");
table.innerHTML=`<tr>
<th>#</th>
<th>Name</th>
<th>Total</th>
<th>Classification</th>
<th>Detail</th>
</tr>`;

results.forEach((r,i)=>{

let row=table.insertRow();
row.insertCell(0).innerText=i+1;
row.insertCell(1).innerText=r.name;
row.insertCell(2).innerText=r.total.toFixed(1);
row.insertCell(3).innerText=classify(r.total);

row.insertCell(4).innerHTML=
`Exp:${r.experience.toFixed(1)} |
Skill:${r.skills.toFixed(1)} |
Edu:${r.education} |
Proj:${r.project}`;

row.onclick=()=>renderRadar(r);

});
}

function renderRadar(candidate){

const ctx=document.getElementById("radarChart");

if(radarChart) radarChart.destroy();

radarChart=new Chart(ctx,{
type:'radar',
data:{
labels:["Experience","Skills","Education","Format","Objective","Project"],
datasets:[{
label:candidate.name,
data:[
candidate.experience,
candidate.skills,
candidate.education,
candidate.format,
candidate.objective,
candidate.project
]
}]
},
options:{scales:{r:{beginAtZero:true,max:40}}}
});
}

function exportCSV(){

let csv="Name,Total,Experience,Skills,Education,Format,Objective,Project\n";

globalResults.forEach(r=>{
csv+=`${r.name},${r.total.toFixed(1)},${r.experience.toFixed(1)},${r.skills.toFixed(1)},${r.education},${r.format},${r.objective},${r.project}\n`;
});

let blob=new Blob([csv],{type:"text/csv"});
let link=document.createElement("a");
link.href=URL.createObjectURL(blob);
link.download="cv_results.csv";
link.click();
}