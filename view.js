// Draws the lists, matches, dropdown and results from the shared data in S.
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const byId = id => S.people.find(p => p.id == id) || {name:"(removed)"};

function draw() {
  $("people").innerHTML = S.people.length ? "<tr><th>Name</th><th>Role</th><th>Prefers</th><th>Days</th><th></th></tr>" +
    S.people.map(p => `<tr><td>${esc(p.name)}</td><td>${esc(p.role)}</td><td>${esc(p.mode)}</td><td>${esc(p.days.join(", "))}</td><td><button class="alt" data-remove="${esc(p.id)}">Remove</button></td></tr>`).join("") : "";
  const un = S.people.filter(p => p.role == "Senior" && !S.pairs.some(q => q.senior == p.id));
  $("pairs").innerHTML = (S.pairs.length ? "<tr><th>Senior</th><th>Student</th><th>Shared days</th></tr>" +
    S.pairs.map(p => `<tr><td>${esc(byId(p.senior).name)}</td><td>${esc(byId(p.student).name)}</td><td>${esc(p.days.join(", "))}</td></tr>`).join("") : "") +
    (un.length ? `<tr><td colspan="3" class="note">Not matched yet: ${un.map(p => esc(p.name)).join(", ")}</td></tr>` : "");
  const keep = $("cs").value;
  $("cs").innerHTML = S.pairs.length
    ? S.pairs.map(p => `<option value="${esc(p.senior)}">${esc(byId(p.senior).name)} (with ${esc(byId(p.student).name)})</option>`).join("")
    : `<option value="">Sign up and match a senior first</option>`;
  if (keep && S.pairs.some(p => p.senior == keep)) $("cs").value = keep;
  const seniors = [...new Set(S.checks.map(c => c.senior))];
  $("res").innerHTML = seniors.length ? seniors.map(s => {
    const cs = S.checks.filter(c => c.senior == s).sort((a, b) => a.week - b.week);
    const ch = cs[cs.length - 1].rating - cs[0].rating;
    return `<p><strong>${esc(byId(s).name)}</strong> ${cs.length > 1 ? `<span class="${ch > 0 ? "up" : ch < 0 ? "down" : ""}">${ch > 0 ? "+" : ""}${ch} since week ${cs[0].week}</span>` : ""}</p><table>` +
      cs.map(c => `<tr><td style="width:70px">Week ${c.week}</td><td style="width:160px"><span class="bar" style="width:${c.rating * 28}px"></span> ${c.rating}/5</td><td>${esc(c.note)}</td></tr>`).join("") + "</table>";
  }).join("") : '<p class="note">No check-ins yet.</p>';
}
