/* app.js — hash router, dashboard, list/form/detail views, reports, modals, toasts. */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money = v => "PKR " + Number(v || 0).toLocaleString("en-PK");
const listState = {};

function toast(msg, isErr){
  const t = document.createElement("div");
  t.className = "toast" + (isErr ? " err" : "");
  t.textContent = msg;
  $(".toasts").appendChild(t);
  setTimeout(() => t.remove(), 3200);
}

function openModal(html){
  $("#modal-body").innerHTML = html;
  $("#overlay").classList.add("open");
  const f = $("#modal-body input, #modal-body textarea, #modal-body button");
  if(f) f.focus();
}
function closeModal(){ $("#overlay").classList.remove("open"); }

/* Resolve a reference field (e.g. carId) to a readable label */
function refLabel(field, value){
  const rec = DB.get(field.ref, value);
  if(!rec) return "—";
  if(field.ref === "cars") return rec.plate + " " + rec.make + " " + rec.model;
  return rec.name || rec.number || rec.key || ("#" + rec.id);
}

function cellText(mod, k, rec){
  const f = mod.fields.find(x => x.k === k);
  let v = rec[k];
  if(f && f.t === "ref") return esc(refLabel(f, v));
  if(f && f.t === "number" && /amount|Rate|cost|Fee|premium|price|tax|total|Pkr/i.test(k)) return esc(money(v));
  if(k === "status"){
    const cls = /cancel|revers|expire|suspend|forfeit|unpaid/.test(String(v)) ? "bad" : /book|sched|new|hold/.test(String(v)) ? "warn" : "";
    return '<span class="badge ' + cls + '">' + esc(v || "—") + "</span>";
  }
  return esc(v === true ? "Yes" : v === false ? "No" : (v || "—"));
}

/* ---- Router ---- */
function route(){
  const h = location.hash.replace(/^#\/?/, "") || "dashboard";
  const p = h.split("/");
  renderSidebar(p.join("/"));
  if(p[0] === "m" && MOD[p[1]]){
    const mod = MOD[p[1]];
    if(p[2] === "new") return renderForm(mod, null);
    if(p[2] === "edit") return renderForm(mod, p[3]);
    if(p[2] === "view") return renderDetail(mod, p[3]);
    return renderList(mod);
  }
  if(p[0] === "reports") return renderReports();
  renderDashboard();
}

function renderSidebar(active){
  $("#sidebar").innerHTML = '<a class="brand" href="#/dashboard">Raza Rent-a-Car</a>' +
    GROUPS.map(g => {
      const items = REGISTRY.filter(m => m.group === g);
      return '<nav class="nav-group" aria-label="' + g + '"><h3>' + g + "</h3>" +
        items.map(m => '<a href="#/m/' + m.key + '" class="' + (active === "m/" + m.key ? "active" : "") + '">' + m.title + "</a>").join("") + "</nav>";
    }).join("") +
    '<nav class="nav-group"><h3>More</h3>' +
    '<a href="#/reports" class="' + (active === "reports" ? "active" : "") + '">Reports & Data</a>' +
    '<a href="dynamic.html">Make it Dynamic</a>' +
    '<a href="index.html">Public website</a>' +
    '<a href="admin.html">Super Admin (demo)</a></nav>';
}

/* ---- Dashboard ---- */
function renderDashboard(){
  const cars = DB.list("cars"), bookings = DB.list("bookings");
  const active = bookings.filter(b => ["booked","confirmed"].includes(b.status));
  const revenue = DB.list("payments").filter(p => p.status === "captured").reduce((s,p) => s + Number(p.amount||0), 0);
  const exp = DB.list("expenses").filter(e => e.status === "posted").reduce((s,e) => s + Number(e.amount||0), 0);
  const held = DB.list("deposits").filter(d => d.status === "held").reduce((s,d) => s + Number(d.amount||0), 0);
  $("#main-title").textContent = "Dashboard";
  $("#view").innerHTML =
    '<div class="banner"><span><strong>Do you want to make this DYNAMIC?</strong> Right now all data lives only in this browser. See how to upgrade.</span><a class="btn btn-ghost btn-sm" href="dynamic.html">Learn more</a></div>' +
    '<div class="kpis">' +
      [["Cars in fleet", cars.length], ["Available cars", cars.filter(c => c.status === "available").length],
       ["Active bookings", active.length], ["Revenue (captured)", money(revenue)],
       ["Expenses (posted)", money(exp)], ["Deposits held", money(held)]]
      .map(x => '<div class="kpi"><div class="n">' + esc(x[1]) + '</div><div class="l">' + esc(x[0]) + "</div></div>").join("") +
    "</div>" +
    '<div class="card"><h2 style="font-family:var(--font-head);font-size:1.15rem;margin-bottom:.7rem">Latest bookings</h2>' +
    (active.length ? tableHTML(MOD.bookings, active.slice(0, 5), true) : '<div class="empty">No active bookings yet. Create one in Bookings.</div>') + "</div>";
}

/* ---- List view: search, filter, sort, pagination ---- */
function renderList(mod){
  const st = listState[mod.key] = listState[mod.key] || { q:"", page:1, sort:mod.cols[0], dir:1, filter:{} };
  let rows = DB.list(mod.key);
  if(mod.key === "auditLog") rows = rows; /* read-only, newest first already */
  if(st.q){
    const q = st.q.toLowerCase();
    rows = rows.filter(r => mod.fields.some(f => String(r[f.k] || "").toLowerCase().includes(q)));
  }
  mod.fields.filter(f => f.t === "select").forEach(f => {
    if(st.filter[f.k]) rows = rows.filter(r => String(r[f.k]) === st.filter[f.k]);
  });
  rows.sort((a,b) => {
    let x = a[st.sort], y = b[st.sort];
    if(mod.fields.find(f => f.k === st.sort)?.t === "ref"){ x = refLabel({ref:mod.fields.find(f=>f.k===st.sort).ref}, x); y = refLabel({ref:mod.fields.find(f=>f.k===st.sort).ref}, y); }
    return (String(x ?? "").localeCompare(String(y ?? ""), undefined, {numeric:true})) * st.dir;
  });
  const per = 8, pages = Math.max(1, Math.ceil(rows.length / per));
  st.page = Math.min(st.page, pages);
  const pageRows = rows.slice((st.page - 1) * per, st.page * per);

  const filters = mod.fields.filter(f => f.t === "select").map(f =>
    '<select data-filter="' + f.k + '" aria-label="Filter by ' + esc(f.l) + '"><option value="">All ' + esc(f.l) + "</option>" +
    [...new Set(DB.list(mod.key).map(r => r[f.k]).filter(v => v !== "" && v != null))].map(o => '<option ' + (st.filter[f.k] === String(o) ? "selected" : "") + ">" + esc(o) + "</option>").join("") + "</select>").join("");

  $("#main-title").textContent = mod.title;
  $("#view").innerHTML =
    '<div class="page-head"><span class="spacer">' +
    (mod.readOnly ? '<span class="badge warn">Read-only — written automatically</span>' :
      '<button class="btn" id="add-btn">+ New ' + esc(mod.title.replace(/s$/,"")) + "</button>") + "</span></div>" +
    '<div class="toolbar"><input id="search" type="search" placeholder="Search…" value="' + esc(st.q) + '" aria-label="Search ' + esc(mod.title) + '">' + filters + "</div>" +
    (rows.length ? '<div class="table-wrap">' + tableHTML(mod, pageRows) + "</div>" +
      '<div class="pager"><button data-pg="prev" aria-label="Previous page">‹</button><span>Page ' + st.page + " of " + pages + " (" + rows.length + ' records)</span><button data-pg="next" aria-label="Next page">›</button></div>'
      : '<div class="card empty"><p>Nothing here yet.</p>' + (mod.readOnly ? "" : '<p style="margin-top:.6rem"><button class="btn" id="add-btn2">Create the first record</button></p>') + "</div>");

  $("#search").addEventListener("input", e => { st.q = e.target.value; st.page = 1; renderList(mod); });
  document.querySelectorAll("[data-filter]").forEach(s => s.addEventListener("change", e => { st.filter[e.target.dataset.filter] = e.target.value; st.page = 1; renderList(mod); }));
  document.querySelectorAll("th.sortable").forEach(th => th.addEventListener("click", () => {
    if(st.sort === th.dataset.k) st.dir *= -1; else { st.sort = th.dataset.k; st.dir = 1; }
    renderList(mod);
  }));
  document.querySelectorAll("[data-pg]").forEach(b => b.addEventListener("click", () => {
    st.page = b.dataset.pg === "prev" ? Math.max(1, st.page - 1) : Math.min(pages, st.page + 1);
    renderList(mod);
  }));
  const add = () => location.hash = "#/m/" + mod.key + "/new";
  const a1 = $("#add-btn"); if(a1) a1.onclick = add;
  const a2 = $("#add-btn2"); if(a2) a2.onclick = add;
  document.querySelectorAll("[data-view]").forEach(b => b.onclick = () => location.hash = "#/m/" + mod.key + "/view/" + b.dataset.view);
  document.querySelectorAll("[data-edit]").forEach(b => b.onclick = () => location.hash = "#/m/" + mod.key + "/edit/" + b.dataset.edit);
  document.querySelectorAll("[data-del]").forEach(b => b.onclick = () => confirmDelete(mod, b.dataset.del));
  document.querySelectorAll("[data-cancel]").forEach(b => b.onclick = () => cancelFlow(mod, b.dataset.cancel));
}

function tableHTML(mod, rows, mini){
  const cols = mini ? mod.cols.slice(0, 4) : mod.cols;
  return "<table><thead><tr>" +
    cols.map(k => { const f = mod.fields.find(x => x.k === k); return mini ? "<th>" + esc(f ? f.l : k) + "</th>" :
      '<th class="sortable" data-k="' + k + '" aria-label="Sort by ' + esc(f ? f.l : k) + '">' + esc(f ? f.l : k) + "</th>"; }).join("") +
    (mini ? "" : "<th>Actions</th>") + "</tr></thead><tbody>" +
    (rows.length ? rows.map(r => "<tr>" + cols.map(k => "<td>" + cellText(mod, k, r) + "</td>").join("") +
      (mini ? "" : "<td>" + (mod.readOnly ? "" :
        '<button class="btn btn-sm btn-ghost" data-view="' + r.id + '">View</button> ' +
        '<button class="btn btn-sm btn-ghost" data-edit="' + r.id + '">Edit</button> ' +
        (mod.deletable ? '<button class="btn btn-sm btn-danger" data-del="' + r.id + '">Delete</button>'
                       : '<button class="btn btn-sm btn-danger" data-cancel="' + r.id + '">' + (mod.verb || "Cancel") + "</button>")) + "</td>") + "</tr>").join("")
      : '<tr><td colspan="9" class="empty">No records match.</td></tr>') + "</tbody></table>";
}

/* ---- Delete / cancel flows ---- */
function confirmDelete(mod, id){
  const rec = DB.get(mod.key, id);
  openModal('<h2>Delete this record?</h2><p>This will permanently remove "' + esc(rec ? (rec.name || rec.plate || rec.number || rec.key || "#" + id) : "#" + id) + '" from ' + esc(mod.title) + '. This cannot be undone.</p>' +
    '<div class="form-actions"><button class="btn btn-danger" id="ok">Yes, delete</button><button class="btn btn-ghost" id="no">Keep it</button></div>');
  $("#no").onclick = closeModal;
  $("#ok").onclick = () => { DB.remove(mod.key, id); closeModal(); toast("Deleted successfully"); renderList(mod); };
}

function cancelFlow(mod, id){
  openModal('<h2>' + esc(mod.verb || "Cancel") + ' this record?</h2><p>Protected records are never erased. They stay in the list with a cancelled/reversed status and a reason.</p>' +
    '<div class="field"><label for="reason">Reason (required)</label><textarea id="reason"></textarea><div class="err" id="r-err"></div></div>' +
    '<div class="form-actions"><button class="btn btn-danger" id="ok">' + esc(mod.verb || "Cancel") + '</button><button class="btn btn-ghost" id="no">Go back</button></div>');
  $("#no").onclick = closeModal;
  $("#ok").onclick = () => {
    const reason = $("#reason").value.trim();
    if(!reason){ $("#r-err").textContent = "Please give a reason."; return; }
    DB.cancel(mod.key, id, mod.closedStatus, reason);
    closeModal(); toast(mod.verb + "ed successfully");
    renderList(mod);
  };
}

/* ---- Form (create / edit) with validation ---- */
function renderForm(mod, id){
  const rec = id ? DB.get(mod.key, id) : {};
  if(mod.readOnly){ location.hash = "#/m/" + mod.key; return; }
  $("#main-title").textContent = (id ? "Edit " : "New ") + mod.title.replace(/s$/, "");
  $("#view").innerHTML = '<form class="card" id="f" novalidate><div class="form-grid">' +
    mod.fields.filter(f => !f.auto).map(f => {
      const v = rec[f.k] ?? "";
      let input;
      if(f.t === "select") input = '<select name="' + f.k + '">' + f.opts.map(o => '<option ' + (String(v) === o ? "selected" : "") + ">" + o + "</option>").join("") + "</select>";
      else if(f.t === "ref"){
        const opts = DB.list(f.ref);
        input = '<select name="' + f.k + '"><option value="">— choose —</option>' + opts.map(o => '<option value="' + o.id + '" ' + (String(v) === String(o.id) ? "selected" : "") + ">" + esc(refLabel(f, o.id)) + "</option>").join("") + "</select>";
      }
      else if(f.t === "textarea") input = '<textarea name="' + f.k + '">' + esc(v) + "</textarea>";
      else input = '<input type="' + f.t + '" name="' + f.k + '" value="' + esc(v) + '">';
      return '<div class="field"><label for="f-' + f.k + '">' + esc(f.l) + (f.req ? " *" : "") + '</label>' + input + '<div class="err" data-err="' + f.k + '"></div></div>';
    }).join("") +
    '</div><div class="form-actions"><button class="btn" type="submit">' + (id ? "Save changes" : "Create") + '</button><a class="btn btn-ghost" href="#/m/' + mod.key + '">Back to list</a></div></form>';

  $("#f").addEventListener("submit", e => {
    e.preventDefault();
    const values = {}, errs = [];
    mod.fields.filter(f => !f.auto).forEach(f => {
      const el = $("#f-" + f.k) || $("#f [name=" + f.k + "]");
      let v = el.value.trim();
      const err = $("#f [data-err=" + f.k + "]");
      err.textContent = "";
      if(f.req && !v){ err.textContent = f.l + " is required."; errs.push(f.k); }
      if(v && f.t === "email" && !/^\S+@\S+\.\S+$/.test(v)){ err.textContent = "Enter a valid email."; errs.push(f.k); }
      if(v && f.t === "number" && (isNaN(Number(v)) || Number(v) < 0)){ err.textContent = "Enter a valid number."; errs.push(f.k); }
      values[f.k] = f.t === "number" ? Number(v || 0) : v;
    });
    /* Date order + the one-car-one-customer overlap rule */
    if(mod.bookingRule && !errs.length){
      if(values.endDate < values.startDate){ $("#f [data-err=endDate]").textContent = "End date must be after start date."; errs.push("endDate"); }
      else if(bookingConflict(values.carId, values.startDate, values.endDate, id)){
        $("#f [data-err=carId]").textContent = "This car is already booked for those dates."; errs.push("carId");
      }
    }
    if(errs.length){ toast("Please fix the highlighted fields.", true); return; }
    if(id){ DB.update(mod.key, id, values); toast("Saved successfully"); }
    else { DB.create(mod.key, values); toast("Created successfully"); }
    location.hash = "#/m/" + mod.key;
  });
}

function bookingConflict(carId, start, end, excludeId){
  return DB.list("bookings").some(b =>
    String(b.carId) === String(carId) && b.status !== "cancelled" &&
    String(b.id) !== String(excludeId ?? "") &&
    !(end < b.startDate || start > b.endDate));
}

/* ---- Detail view ---- */
function renderDetail(mod, id){
  const r = DB.get(mod.key, id);
  if(!r){ location.hash = "#/m/" + mod.key; return; }
  $("#main-title").textContent = mod.title + " — detail";
  $("#view").innerHTML = '<div class="card"><h2 style="font-family:var(--font-head);margin-bottom:1rem">Record #' + esc(r.id) + "</h2>" +
    '<dl class="detail-list">' + mod.fields.map(f => "<div><dt>" + esc(f.l) + "</dt><dd>" + cellText(mod, f.k, r) + "</dd></div>").join("") + "</dl>" +
    '<div class="form-actions"><a class="btn btn-ghost" href="#/m/' + mod.key + '">Back to list</a>' +
    (mod.readOnly ? "" : '<a class="btn" href="#/m/' + mod.key + '/edit/' + r.id + '">Edit</a>') + "</div></div>";
}

/* ---- Reports + export/import ---- */
function renderReports(){
  const revenue = DB.list("payments").filter(p => p.status === "captured").reduce((s,p) => s + Number(p.amount||0), 0);
  const exp = DB.list("expenses").filter(e => e.status === "posted").reduce((s,e) => s + Number(e.amount||0), 0);
  $("#main-title").textContent = "Reports & Data";
  $("#view").innerHTML =
    '<div class="page-head"><span class="spacer"><button class="btn btn-ghost" onclick="window.print()">Print report</button>' +
    '<button class="btn btn-ghost" id="exp">Export JSON</button><button class="btn btn-ghost" id="imp">Import JSON</button>' +
    '<button class="btn btn-danger" id="rst">Reset demo data</button></span></div>' +
    '<div class="kpis"><div class="kpi"><div class="n">' + esc(money(revenue)) + '</div><div class="l">Total revenue</div></div>' +
    '<div class="kpi"><div class="n">' + esc(money(exp)) + '</div><div class="l">Total expenses</div></div>' +
    '<div class="kpi"><div class="n">' + esc(money(revenue - exp)) + '</div><div class="l">Net (revenue − expenses)</div></div></div>' +
    '<div class="card" style="margin-bottom:1rem"><h2 style="font-family:var(--font-head);font-size:1.1rem;margin-bottom:.6rem">Fleet report</h2>' + tableHTML(MOD.cars, DB.list("cars"), true) + "</div>" +
    '<div class="card" style="margin-bottom:1rem"><h2 style="font-family:var(--font-head);font-size:1.1rem;margin-bottom:.6rem">Bookings report</h2>' + tableHTML(MOD.bookings, DB.list("bookings"), true) + "</div>" +
    '<div class="card"><h2 style="font-family:var(--font-head);font-size:1.1rem;margin-bottom:.6rem">Income & expense entries</h2>' +
    tableHTML(MOD.payments, DB.list("payments"), true) + tableHTML(MOD.expenses, DB.list("expenses"), true) + "</div>";
  $("#exp").onclick = () => {
    const blob = new Blob([DB.exportJSON()], {type:"application/json"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "rental-data.json"; a.click();
    toast("Exported JSON file");
  };
  $("#imp").onclick = () => {
    const inp = document.createElement("input");
    inp.type = "file"; inp.accept = ".json";
    inp.onchange = () => { const fr = new FileReader(); fr.onload = () => {
      try { DB.importJSON(fr.result); toast("Import successful"); renderReports(); }
      catch(err){ toast("Import failed: " + err.message, true); } };
      fr.readAsText(inp.files[0]); };
    inp.click();
  };
  $("#rst").onclick = () => openModal('<h2>Reset demo data?</h2><p>All your changes will be replaced by the original sample data.</p>' +
    '<div class="form-actions"><button class="btn btn-danger" id="ok">Reset</button><button class="btn btn-ghost" id="no">Cancel</button></div>') ||
    ($("#no").onclick = closeModal, $("#ok").onclick = () => { DB.reset(); closeModal(); toast("Demo data restored"); renderReports(); });
}

/* ---- Boot ---- */
document.addEventListener("DOMContentLoaded", () => {
  $("#menu-btn").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
  $("#overlay").addEventListener("click", e => { if(e.target.id === "overlay") closeModal(); });
  document.addEventListener("keydown", e => { if(e.key === "Escape") closeModal(); });
  $("#role").textContent = localStorage.getItem("crs_role") || "Owner";
  window.addEventListener("hashchange", route);
  route();
});