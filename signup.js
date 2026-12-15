const D=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],K="bmis235-pairing";
let S=JSON.parse(localStorage.getItem(K)||'{"people":[],"pairs":[],"checks":[]}');
const save=()=>{localStorage.setItem(K,JSON.stringify(S));draw()};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const $=id=>document.getElementById(id);
$("days").innerHTML=D.map(d=>`<label><input type="checkbox" value="${d}"> ${d}</label>`).join("");
const byId=id=>S.people.find(p=>p.id==id)||{name:"(removed)"};
$("f").onsubmit=e=>{e.preventDefault();
 const days=[...$("days").querySelectorAll("input:checked")].map(i=>i.value);
 if(!days.length){alert("Pick at least one day.");return}
 S.people.push({id:Math.max(Date.now(),...S.people.map(p=>p.id+1)),role:document.querySelector("[name=role]:checked").value,name:$("name").value.trim(),contact:$("contact").value.trim(),mode:$("mode").value,days});
 e.target.reset();save()};
const fits=(a,b)=>a=="Either"||b=="Either"||a==b;
$("match").onclick=()=>{S.pairs=[];const used=new Set();
 for(const sr of S.people.filter(p=>p.role=="Senior")){let best=null,score=0;
  for(const st of S.people.filter(p=>p.role=="Student"&&!used.has(p.id))){
   if(!fits(sr.mode,st.mode))continue;const n=sr.days.filter(d=>st.days.includes(d)).length;
   if(n>score){score=n;best=st}}
  if(best){used.add(best.id);S.pairs.push({senior:sr.id,student:best.id,days:sr.days.filter(d=>best.days.includes(d))})}}
 save()};
$("c").onsubmit=e=>{e.preventDefault();if(!$("cs").value){alert("Add and match a senior first.");return}
 const w=+$("cw").value,s=+$("cs").value;S.checks=S.checks.filter(c=>!(c.senior==s&&c.week==w));
 S.checks.push({senior:s,week:w,rating:+$("cr").value,note:$("cn").value.trim()});$("cn").value="";save()};
window.del=id=>{S.people=S.people.filter(p=>p.id!=id);S.pairs=S.pairs.filter(p=>p.senior!=id&&p.student!=id);save()};
$("reset").onclick=()=>{if(confirm("Delete all sign-ups, matches and check-ins on this device?")){S={people:[],pairs:[],checks:[]};save()}};
$("csv").onclick=()=>{const rows=[["senior","student","week","rating","notes"]];
 for(const c of S.checks){const p=S.pairs.find(p=>p.senior==c.senior);rows.push([byId(c.senior).name,p?byId(p.student).name:"",c.week,c.rating,c.note])}
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(",")).join("\n")],{type:"text/csv"}));a.download="check-ins.csv";a.click()};
function draw(){
 $("people").innerHTML=S.people.length?"<tr><th>Name</th><th>Role</th><th>Prefers</th><th>Days</th><th></th></tr>"+S.people.map(p=>`<tr><td>${esc(p.name)}</td><td>${p.role}</td><td>${p.mode}</td><td>${p.days.join(", ")}</td><td><button class="alt" onclick="del(${p.id})">Remove</button></td></tr>`).join(""):"";
 const un=S.people.filter(p=>p.role=="Senior"&&!S.pairs.some(q=>q.senior==p.id));
 $("pairs").innerHTML=(S.pairs.length?"<tr><th>Senior</th><th>Student</th><th>Shared days</th></tr>"+S.pairs.map(p=>`<tr><td>${esc(byId(p.senior).name)}</td><td>${esc(byId(p.student).name)}</td><td>${p.days.join(", ")}</td></tr>`).join(""):"")+(un.length&&S.pairs.length?`<tr><td colspan="3" class="note">Not matched yet: ${un.map(p=>esc(p.name)).join(", ")}</td></tr>`:"");
 $("cs").innerHTML=S.pairs.map(p=>`<option value="${p.senior}">${esc(byId(p.senior).name)} (with ${esc(byId(p.student).name)})</option>`).join("");
 const seniors=[...new Set(S.checks.map(c=>c.senior))];
 $("res").innerHTML=seniors.length?seniors.map(s=>{const cs=S.checks.filter(c=>c.senior==s).sort((a,b)=>a.week-b.week);
  const ch=cs[cs.length-1].rating-cs[0].rating;
  return `<p><strong>${esc(byId(s).name)}</strong> ${cs.length>1?`<span class="${ch>0?"up":ch<0?"down":""}">${ch>0?"+":""}${ch} since week ${cs[0].week}</span>`:""}</p><table>`+cs.map(c=>`<tr><td style="width:70px">Week ${c.week}</td><td style="width:160px"><span class="bar" style="width:${c.rating*28}px"></span> ${c.rating}/5</td><td>${esc(c.note)}</td></tr>`).join("")+"</table>"}).join(""):'<p class="note">No check-ins yet.</p>'}
draw();
