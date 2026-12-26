// HostelFix - script.js
// Saari complaints browser ke localStorage mein save hoti hain, koi backend nahi hai.

var STORAGE_KEY = "hostelfix_complaints";

var staffList = [
  { name: "Ramesh Yadav", role: "Electrician" },
  { name: "Sunil Sharma", role: "Plumber" },
  { name: "Geeta Devi", role: "Housekeeping" },
  { name: "Imran Khan", role: "Carpenter" },
  { name: "Vikas Jain", role: "Network technician" }
];
var categories = ["Electrical", "Plumbing", "Cleaning", "Furniture", "Internet/Wi-Fi", "Other"];
var pages = ["home", "report", "track", "warden", "staff"];
var HOUR = 60 * 60 * 1000;
var DAY = 24 * HOUR;

var complaints = [];
var currentStaff = staffList[0].name;
var photoData = "";

function $(id) {
  return document.getElementById(id);
}

// ---- small helper functions ----
function escapeHtml(text) {
  return String(text == null ? "" : text)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function formatDate(time) {
  return new Date(time).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}

function badge(status) {
  var cls = status.replace(" ", "").toLowerCase();
  return '<span class="badge s-' + cls + '">' + status + "</span>";
}

function priorityText(p) {
  return '<span class="p-' + p.toLowerCase() + '">' + p + "</span>";
}

function lastUpdate(c) {
  return c.updates[c.updates.length - 1];
}

function findComplaint(id) {
  for (var i = 0; i < complaints.length; i++) {
    if (complaints[i].id === id) return complaints[i];
  }
  return null;
}

function countStatus(status) {
  var n = 0;
  for (var i = 0; i < complaints.length; i++) {
    if (complaints[i].status === status) n++;
  }
  return n;
}

function showToast(msg) {
  var t = $("toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(function () { t.hidden = true; }, 2600);
}

// ---- complaint data ----
// ID format: HF-YYMMDD-1234 (last 4 digits random, check karte hain ki repeat na ho)
function makeId(date) {
  var id;
  do {
    var mm = ("0" + (date.getMonth() + 1)).slice(-2);
    var dd = ("0" + date.getDate()).slice(-2);
    var rand = Math.floor(1000 + Math.random() * 9000);
    id = "HF-" + String(date.getFullYear()).slice(2) + mm + dd + "-" + rand;
  } while (findComplaint(id));
  return id;
}

function sampleData() {
  var rows = [
    ["Aarav Sharma", "Block A (Boys)", "204", "Electrical", "Urgent", "Ceiling fan stopped and there are sparks near the switch board.", "In Progress", "Ramesh Yadav", 1],
    ["Priya Verma", "Block C (Girls)", "112", "Plumbing", "High", "Bathroom tap leaks continuously and water collects on the floor.", "Pending", "", 0],
    ["Rohan Meena", "Block B (Boys)", "310", "Internet/Wi-Fi", "Normal", "Third floor Wi-Fi router has not connected since yesterday evening.", "Resolved", "Vikas Jain", 4],
    ["Ananya Singh", "Block C (Girls)", "205", "Cleaning", "Normal", "Corridor dustbins have not been emptied for two days.", "Resolved", "Geeta Devi", 6],
    ["Kabir Joshi", "Block A (Boys)", "118", "Furniture", "Normal", "Study table drawer is broken and the handle is missing.", "In Progress", "Imran Khan", 2],
    ["Sneha Gupta", "Block D (Girls)", "301", "Electrical", "High", "Tube light flickers and buzzes through the night.", "Pending", "", 1],
    ["Mohit Rathore", "Block B (Boys)", "107", "Plumbing", "Urgent", "Washroom flush is not filling and water is overflowing.", "In Progress", "Sunil Sharma", 0],
    ["Isha Choudhary", "Block D (Girls)", "214", "Other", "Normal", "Window latch is loose and the window does not lock.", "Pending", "", 3],
    ["Devansh Mehta", "Block A (Boys)", "322", "Internet/Wi-Fi", "High", "Internet is very slow every evening on the third floor.", "Resolved", "Vikas Jain", 8],
    ["Riya Agarwal", "Block C (Girls)", "009", "Furniture", "Normal", "Mattress is torn and needs replacement.", "Resolved", "Imran Khan", 10]
  ];
  complaints = [];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    var t = Date.now() - r[8] * DAY - 8 * HOUR;
    var c = {
      id: makeId(new Date(t)), name: r[0], hostel: r[1], room: r[2],
      category: r[3], priority: r[4], desc: r[5], image: "",
      status: r[6], staff: r[7], created: t,
      updates: [{ t: t, s: "Pending", m: "Complaint submitted by student." }]
    };
    if (r[7] !== "") {
      t += HOUR;
      c.updates.push({ t: t, s: "Pending", m: "Assigned to " + r[7] + "." });
    }
    if (r[6] !== "Pending") {
      t += HOUR;
      c.updates.push({ t: t, s: "In Progress", m: "Work started on site." });
    }
    if (r[6] === "Resolved") {
      t += 3 * HOUR;
      c.updates.push({ t: t, s: "Resolved", m: "Work completed. Complaint resolved." });
    }
    complaints.push(c);
  }
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
    return true;
  } catch (err) {
    showToast("Browser storage is full. Remove the photo or reset data.");
    return false;
  }
}

function loadData() {
  try {
    var saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && saved.length) {
      complaints = saved;
      return;
    }
  } catch (err) {}
  sampleData();
  saveData();
}

function addLog(c, message) {
  c.updates.push({ t: Date.now(), s: c.status, m: message });
}

// ---- page switching (hash se) ----
function showPage() {
  var name = location.hash.slice(1) || "home";
  if (pages.indexOf(name) === -1) name = "home";

  var views = document.querySelectorAll(".view");
  for (var i = 0; i < views.length; i++) views[i].hidden = views[i].id !== name;
  var links = document.querySelectorAll(".nav-links a");
  for (var j = 0; j < links.length; j++) {
    links[j].classList.toggle("on", links[j].getAttribute("href") === "#" + name);
  }
  $("navLinks").classList.remove("open");

  if (name === "home") renderHome();
  if (name === "track") renderTracking();
  if (name === "warden") {
    renderWarden();
    countUp("wStats");
  }
  if (name === "staff") renderStaff();
  window.scrollTo(0, 0);
}

// ---- numbers ko 0 se count karke dikhate hain ----
function animateNumber(el) {
  var target = parseInt(el.textContent, 10);
  var step = 0;
  var timer = setInterval(function () {
    step++;
    el.textContent = Math.round(target * step / 15);
    if (step >= 15) clearInterval(timer);
  }, 35);
}

function countUp(boxId) {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var nums = $(boxId).querySelectorAll("b");
  for (var i = 0; i < nums.length; i++) animateNumber(nums[i]);
}

// ---- home ----
function statsHtml() {
  return '<div class="stat"><b>' + complaints.length + "</b><span>Total complaints</span></div>" +
    '<div class="stat pend"><b>' + countStatus("Pending") + "</b><span>Pending</span></div>" +
    '<div class="stat prog"><b>' + countStatus("In Progress") + "</b><span>In progress</span></div>" +
    '<div class="stat res"><b>' + countStatus("Resolved") + "</b><span>Resolved</span></div>";
}

function renderHome() {
  // hero ticket mein ek in-progress complaint dikhate hain
  var c = complaints[0];
  for (var i = 0; i < complaints.length; i++) {
    if (complaints[i].status === "In Progress") { c = complaints[i]; break; }
  }
  if (c) {
    var width = 10;
    if (c.staff) width = 30;
    if (c.status === "In Progress") width = 60;
    if (c.status === "Resolved") width = 100;
    $("heroTicket").innerHTML =
      "<small>Example complaint</small>" +
      "<h3>" + escapeHtml(c.category) + " issue, Room " + escapeHtml(c.room) + "</h3>" +
      '<div class="row-between"><span class="muted">' + escapeHtml(c.id) + "</span>" + badge(c.status) + "</div>" +
      '<div class="bar"><i style="--w:' + width + '%"></i></div>' +
      '<p class="muted" style="font-size:.85rem">' + (c.staff ? "Assigned to " + escapeHtml(c.staff) : "Waiting for assignment") + "</p>" +
      '<div class="latest"><b>Latest update:</b> ' + escapeHtml(lastUpdate(c).m) + "</div>";
  }

  $("stats").innerHTML = statsHtml();
  countUp("stats");

  var counts = [], biggest = 1;
  for (var k = 0; k < categories.length; k++) {
    var n = 0;
    for (var m = 0; m < complaints.length; m++) {
      if (complaints[m].category === categories[k]) n++;
    }
    counts.push(n);
    if (n > biggest) biggest = n;
  }
  var html = "<b>Complaints by category</b>";
  for (var x = 0; x < categories.length; x++) {
    html += '<div class="cat"><span>' + categories[x] + '</span><div><i style="width:' + (counts[x] / biggest * 100) + '%"></i></div><span>' + counts[x] + "</span></div>";
  }
  $("catBars").innerHTML = html;
}

// ---- report form ----
// photo ko chhota karke save karte hain warna localStorage bhar jaata hai
function compressImage(file, done) {
  var reader = new FileReader();
  reader.onerror = function () { done(""); };
  reader.onload = function () {
    var img = new Image();
    img.onerror = function () { done(""); };
    img.onload = function () {
      var scale = Math.min(1, 640 / Math.max(img.width, img.height));
      var canvas = document.createElement("canvas");
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      done(canvas.toDataURL("image/jpeg", 0.7));
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

function clearPhoto() {
  photoData = "";
  $("img").value = "";
  $("preview").hidden = true;
}

$("img").addEventListener("change", function (e) {
  var file = e.target.files[0];
  if (!file) { clearPhoto(); return; }
  compressImage(file, function (data) {
    if (!data) { showToast("That file could not be read as an image."); clearPhoto(); return; }
    photoData = data;
    $("preview").querySelector("img").src = data;
    $("preview").hidden = false;
  });
});
$("rmImg").addEventListener("click", clearPhoto);

$("reportForm").addEventListener("submit", function (e) {
  e.preventDefault();
  var form = e.target;
  var data = new FormData(form);
  var now = Date.now();
  var c = {
    id: makeId(new Date(now)),
    name: data.get("name").trim(),
    hostel: data.get("hostel").trim(),
    room: data.get("room").trim(),
    category: data.get("category"),
    priority: data.get("priority"),
    desc: data.get("desc").trim(),
    image: photoData,
    status: "Pending",
    staff: "",
    created: now,
    updates: [{ t: now, s: "Pending", m: "Complaint submitted by student." }]
  };
  complaints.unshift(c);
  if (!saveData()) { complaints.shift(); return; }

  $("newId").textContent = c.id;
  form.hidden = true;
  $("reportDone").hidden = false;
  form.reset();
  clearPhoto();
});

$("copyId").addEventListener("click", function () {
  var id = $("newId").textContent;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(id).then(function () { showToast("ID copied"); }, function () { showToast("Copy the ID manually"); });
  } else {
    showToast("Copy the ID manually");
  }
});
$("goTrack").addEventListener("click", function () { $("trackId").value = $("newId").textContent; });
$("again").addEventListener("click", function () {
  $("reportDone").hidden = true;
  $("reportForm").hidden = false;
});

// ---- track complaint ----
function renderTracking() {
  var chips = "";
  for (var i = 0; i < complaints.length && i < 3; i++) {
    chips += '<button class="chip" type="button" data-id="' + escapeHtml(complaints[i].id) + '">' + escapeHtml(complaints[i].id) + "</button>";
  }
  $("chips").innerHTML = chips ? "<span>Try a sample ID:</span>" + chips : "";
  showTrack($("trackId").value);
}

function showTrack(text) {
  var box = $("trackResult");
  var id = (text || "").trim().toUpperCase();
  if (id === "") { box.innerHTML = ""; return; }

  var c = findComplaint(id);
  if (!c) {
    box.innerHTML = '<div class="card empty"><h3>No complaint found for ' + escapeHtml(id) + '</h3><p class="muted">Check the ID for typing mistakes. Complaint IDs look like HF-261210-4821.</p></div>';
    return;
  }

  var steps = [
    { label: "Submitted", done: true },
    { label: "Assigned to staff", done: c.staff !== "" },
    { label: "Work in progress", done: c.status !== "Pending" },
    { label: "Resolved", done: c.status === "Resolved" }
  ];
  var current = -1;
  var timeline = "";
  for (var i = 0; i < steps.length; i++) {
    if (!steps[i].done && current === -1) current = i;
    timeline += '<li class="' + (steps[i].done ? "done" : "") + (i === current ? " now" : "") + '">' + steps[i].label + "</li>";
  }

  var history = "";
  for (var j = c.updates.length - 1; j >= 0; j--) {
    history += "<li><b>" + formatDate(c.updates[j].t) + "</b> " + escapeHtml(c.updates[j].m) + "</li>";
  }
  var last = lastUpdate(c);

  box.innerHTML =
    '<div class="card"><div class="row-between"><h3>' + escapeHtml(c.id) + "</h3>" + badge(c.status) + "</div>" +
    '<div class="detail">' +
    "<div><span>Student</span>" + escapeHtml(c.name) + "</div>" +
    "<div><span>Location</span>" + escapeHtml(c.hostel) + ", Room " + escapeHtml(c.room) + "</div>" +
    "<div><span>Category</span>" + escapeHtml(c.category) + "</div>" +
    "<div><span>Priority</span>" + priorityText(c.priority) + "</div>" +
    "<div><span>Assigned to</span>" + (c.staff ? escapeHtml(c.staff) : "Not assigned yet") + "</div>" +
    "<div><span>Submitted</span>" + formatDate(c.created) + "</div>" +
    '<div style="grid-column:1/-1"><span>Description</span>' + escapeHtml(c.desc) +
    (c.image ? '<br><img src="' + c.image + '" alt="Photo attached to complaint">' : "") + "</div></div>" +
    '<ul class="tl">' + timeline + "</ul>" +
    '<div class="latest"><b>Latest update (' + formatDate(last.t) + "):</b> " + escapeHtml(last.m) + "</div>" +
    '<ul class="hist">' + history + "</ul></div>";
}

$("trackForm").addEventListener("submit", function (e) {
  e.preventDefault();
  showTrack($("trackId").value);
});
$("chips").addEventListener("click", function (e) {
  var chip = e.target.closest(".chip");
  if (!chip) return;
  $("trackId").value = chip.dataset.id;
  showTrack(chip.dataset.id);
});

// ---- warden dashboard ----
function options(list, selected) {
  var html = "";
  for (var i = 0; i < list.length; i++) {
    html += "<option" + (list[i] === selected ? " selected" : "") + ">" + escapeHtml(list[i]) + "</option>";
  }
  return html;
}

function renderWarden() {
  $("wStats").innerHTML = statsHtml();
  var filter = $("filter").value;
  var names = [];
  for (var s = 0; s < staffList.length; s++) names.push(staffList[s].name);

  var rows = "";
  for (var i = 0; i < complaints.length; i++) {
    var c = complaints[i];
    if (filter && c.status !== filter) continue;
    rows += "<tr><td><b>" + escapeHtml(c.id) + "</b></td>" +
      "<td>" + escapeHtml(c.name) + "<br><small>" + escapeHtml(c.hostel) + ", " + escapeHtml(c.room) + "</small></td>" +
      "<td>" + escapeHtml(c.category) + "</td><td>" + priorityText(c.priority) + "</td>" +
      '<td><select data-act="status" data-id="' + escapeHtml(c.id) + '" aria-label="Status">' + options(["Pending", "In Progress", "Resolved"], c.status) + "</select></td>" +
      '<td><select data-act="staff" data-id="' + escapeHtml(c.id) + '" aria-label="Assign staff"><option value="">Unassigned</option>' + options(names, c.staff) + "</select></td>" +
      "<td>" + formatDate(c.created) + "</td></tr>";
  }
  if (rows === "") rows = '<tr><td colspan="7" class="empty">No complaints match this filter.</td></tr>';

  $("wTable").innerHTML = "<thead><tr><th>ID</th><th>Student / room</th><th>Category</th><th>Priority</th><th>Status</th><th>Assigned staff</th><th>Raised</th></tr></thead><tbody>" + rows + "</tbody>";
}

$("filter").addEventListener("change", renderWarden);
$("wTable").addEventListener("change", function (e) {
  var sel = e.target.closest("select");
  if (!sel) return;
  var c = findComplaint(sel.dataset.id);
  if (!c) return;
  if (sel.dataset.act === "status") {
    c.status = sel.value;
    addLog(c, "Warden changed status to " + sel.value + ".");
  } else {
    c.staff = sel.value;
    addLog(c, sel.value ? "Assigned to " + sel.value + "." : "Staff assignment removed.");
  }
  saveData();
  renderWarden();
  showToast("Complaint " + c.id + " updated");
});

// ---- maintenance staff ----
function renderStaff() {
  var opts = "";
  for (var i = 0; i < staffList.length; i++) {
    var s = staffList[i];
    opts += '<option value="' + escapeHtml(s.name) + '"' + (s.name === currentStaff ? " selected" : "") + ">" + escapeHtml(s.name) + " (" + escapeHtml(s.role) + ")</option>";
  }
  $("staffSel").innerHTML = opts;

  var jobs = "", doneIds = [];
  for (var j = 0; j < complaints.length; j++) {
    var c = complaints[j];
    if (c.staff !== currentStaff) continue;
    if (c.status === "Resolved") { doneIds.push(escapeHtml(c.id)); continue; }
    jobs += '<div class="card job" data-id="' + escapeHtml(c.id) + '"><header><b>' + escapeHtml(c.id) + "</b>" + badge(c.status) + "</header>" +
      '<p style="margin:8px 0 0"><b>' + escapeHtml(c.category) + "</b> (" + priorityText(c.priority) + "): " + escapeHtml(c.desc) + "</p>" +
      '<p class="muted">' + escapeHtml(c.hostel) + ", Room " + escapeHtml(c.room) + ". Latest: " + escapeHtml(lastUpdate(c).m) + "</p>" +
      '<textarea rows="2" placeholder="Progress note, e.g. Spare part ordered" aria-label="Progress note"></textarea>' +
      '<div class="actions" style="margin-top:0"><button class="btn btn-ghost btn-sm" data-act="progress">Post progress update</button>' +
      '<button class="btn btn-teal btn-sm" data-act="complete">Mark completed</button></div></div>';
  }
  if (jobs === "") {
    jobs = '<div class="card empty"><h3>No open jobs</h3><p class="muted">Assign a complaint to this person from the Warden dashboard.</p></div>';
  }
  if (doneIds.length > 0) {
    jobs += '<p class="muted"><b>' + doneIds.length + "</b> completed: " + doneIds.join(", ") + "</p>";
  }
  $("staffList").innerHTML = jobs;
}

$("staffSel").addEventListener("change", function (e) {
  currentStaff = e.target.value;
  renderStaff();
});

$("staffList").addEventListener("click", function (e) {
  var btn = e.target.closest("button[data-act]");
  if (!btn) return;
  var card = btn.closest(".job");
  var c = findComplaint(card.dataset.id);
  var note = card.querySelector("textarea").value.trim();

  if (btn.dataset.act === "progress") {
    if (note === "" && c.status === "In Progress") { showToast("Write a short progress note first."); return; }
    c.status = "In Progress";
    addLog(c, note || "Work started on site.");
    showToast("Progress update posted");
  } else {
    c.status = "Resolved";
    addLog(c, note ? "Work completed. " + note : "Work completed. Complaint resolved.");
    showToast("Marked as completed");
  }
  saveData();
  renderStaff();
});

// ---- reset, menu, start ----
$("resetBtn").addEventListener("click", function () {
  if (!confirm("Reset all complaints back to the original sample data?")) return;
  sampleData();
  saveData();
  $("trackId").value = "";
  $("reportDone").hidden = true;
  $("reportForm").hidden = false;
  showPage();
  showToast("Data reset");
});

$("burger").addEventListener("click", function () {
  var open = $("navLinks").classList.toggle("open");
  $("burger").setAttribute("aria-expanded", open);
});

window.addEventListener("hashchange", showPage);
loadData();
showPage();
