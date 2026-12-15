// Web app link from the Google Sheet's Apps Script deployment.
const API = "https://script.google.com/macros/s/AKfycbxdHTPx0PPeFZJQ4msUQiZqNQCNojv0CaZbw1f43GIAfyclxCmoY66LBkN4zjLdxM_ztw/exec";

const D = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
let S = {people:[], pairs:[], checks:[]};
const $ = id => document.getElementById(id);
const status = msg => { $("status").textContent = msg; };

async function load() {
  try {
    status("Loading the shared list…");
    S = await (await fetch(API, {cache:"no-store"})).json();
    status("Up to date. Everyone using this page sees the same list.");
    draw();
  } catch (e) { status("Couldn't reach the shared list. Check your connection and refresh."); }
}

async function send(body) {
  status("Saving…");
  try {
    // text/plain keeps this a simple request that Google accepts from another site.
    const r = await (await fetch(API, {method:"POST", headers:{"Content-Type":"text/plain"}, body:JSON.stringify(body)})).json();
    if (r.error) throw new Error(r.error);
    S = r; draw(); status("Saved.");
    return true;
  } catch (e) { status("Couldn't save: " + e.message); return false; }
}

$("days").innerHTML = D.map(d => `<label><input type="checkbox" value="${d}"> ${d}</label>`).join("");

$("f").onsubmit = async e => {
  e.preventDefault();
  const days = [...$("days").querySelectorAll("input:checked")].map(i => i.value);
  if (!days.length) { alert("Pick at least one day."); return; }
  const ok = await send({action:"add", person:{
    role: document.querySelector("[name=role]:checked").value,
    name: $("name").value.trim(), contact: $("contact").value.trim(), mode: $("mode").value, days}});
  if (ok) e.target.reset();
};

const fits = (a, b) => a == "Either" || b == "Either" || a == b;
$("match").onclick = () => {
  const pairs = [], used = new Set();
  for (const sr of S.people.filter(p => p.role == "Senior")) {
    let best = null, score = 0;
    for (const st of S.people.filter(p => p.role == "Student" && !used.has(p.id))) {
      if (!fits(sr.mode, st.mode)) continue;
      const n = sr.days.filter(d => st.days.includes(d)).length;
      if (n > score) { score = n; best = st; }
    }
    if (best) { used.add(best.id); pairs.push({senior:sr.id, student:best.id, days:sr.days.filter(d => best.days.includes(d))}); }
  }
  send({action:"pairs", pairs});
};

$("c").onsubmit = e => {
  e.preventDefault();
  if (!$("cs").value) { alert("Sign up and match a senior first."); return; }
  send({action:"check", check:{senior:$("cs").value, week:+$("cw").value, rating:+$("cr").value, note:$("cn").value.trim()}})
    .then(ok => { if (ok) $("cn").value = ""; });
};

$("people").onclick = e => {
  const id = e.target.dataset.remove;
  if (id && confirm(`Remove ${byId(id).name} for everyone?`)) send({action:"remove", id});
};
$("refresh").onclick = load;

$("csv").onclick = () => {
  const rows = [["senior","student","week","rating","notes"]];
  for (const c of S.checks) {
    const p = S.pairs.find(p => p.senior == c.senior);
    rows.push([byId(c.senior).name, p ? byId(p.student).name : "", c.week, c.rating, c.note]);
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([rows.map(r => r.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(",")).join("\n")], {type:"text/csv"}));
  a.download = "check-ins.csv"; a.click();
};

draw();
load();
setInterval(() => { if (!document.hidden) load(); }, 30000);
