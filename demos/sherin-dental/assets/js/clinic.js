/* Sherin Dental Care – forms, appointments and admin (browser storage demo) */
(function () {
  "use strict";
  var WA = "", all = [];
  var $j = window.jQuery;
  var $ = function (s) { return document.querySelector(s); };
  /* Browser-only data store (localStorage), seeded from JSON */
  var KEY = "sdc_appointments";
  var read = function () { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  var write = function (rows) { localStorage.setItem(KEY, JSON.stringify(rows)); };
  var ready = localStorage.getItem(KEY) ? $j.Deferred().resolve() :
    $j.getJSON("data/sample-appointments.json").done(function (rows) { if (!localStorage.getItem(KEY)) write(rows); });
  var api = function (method, url, data) {
    var result = $j.Deferred();
    ready.always(function () {
      var rows = read(), id = url.split("/")[4];
      if (url === "/api/appointments") {
        var last = rows.reduce(function (m, a) { return Math.max(m, +String(a.id).replace(/\D/g, "") || 0); }, 0);
        var rec = $j.extend({}, data, { id: "SDC" + String(last + 1).padStart(5, "0"), status: "Pending" });
        write(rows.concat(rec)); return result.resolve(rec);
      }
      if (url === "/api/contact") return result.resolve();
      if (url === "/api/admin/login") {
        if (data.password !== "demo123") return result.reject({});
        sessionStorage.setItem("sdc_admin", "1"); return result.resolve();
      }
      if (url === "/api/admin/logout") { sessionStorage.removeItem("sdc_admin"); return result.resolve(); }
      if (!sessionStorage.getItem("sdc_admin")) return result.reject({});
      if (method === "PATCH") rows.forEach(function (a) { if (a.id === id) a.status = data.status; });
      if (method === "DELETE") rows = rows.filter(function (a) { return a.id !== id; });
      if (method !== "GET") write(rows);
      result.resolve(rows);
    });
    return result.promise();
  };
  var why = function (x) { return (x.responseJSON && x.responseJSON.error) || "Server error. Please try again."; };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var wa = function (t) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(t); };

  /* Contact form -> WhatsApp message */
  var cf = $("#contactForm");
  if (cf) cf.addEventListener("submit", function (e) {
    e.preventDefault();
    var d = new FormData(cf);
    var t = "Hello Sherin Dental Care,\nName: " + d.get("name") + "\nEmail: " + d.get("email") + "\nSubject: " + d.get("subject") + "\nMessage: " + d.get("message");
    window.open(wa(t), "_blank", "noopener");
    api("POST", "/api/contact", Object.fromEntries(d)).fail(function (x) { alert(why(x)); });
    cf.querySelector(".sent-message").style.display = "block";
    cf.reset();
  });

  /* Appointment form */
  var af = $("#apptForm");
  if (af) {
    var dt = $("#apptDate"), today = new Date();
    var dobInput = $("#dob"), ageInput = $("#age");
    var dobDisplay = $("#dobDisplay"), dobCalendarBtn = $("#openDobCalendar");
    var dateDisplay = $("#apptDateDisplay"), calendarBtn = $("#openApptCalendar");
    function calculateAge(value) {
      if (!value) return "";
      var birth = new Date(value + "T00:00:00"), now = new Date();
      var years = now.getFullYear() - birth.getFullYear();
      var monthDiff = now.getMonth() - birth.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) years--;
      return years >= 0 ? String(years) : "";
    }
    if (dobInput && ageInput) {
      dobInput.max = new Date().toISOString().slice(0, 10);
      dobInput.addEventListener("change", function () {
        if (dobInput.value) ageInput.value = calculateAge(dobInput.value);
        if (dobDisplay) dobDisplay.value = formatPreferredDate(dobInput.value);
      });
    }
    function formatPreferredDate(value) {
      if (!value) return "";
      var parts = value.split("-");
      return parts.length === 3 ? parts[2] + "-" + parts[1] + "-" + parts[0] : value;
    }
    if (dt && dateDisplay) {
      dt.addEventListener("change", function () { dateDisplay.value = formatPreferredDate(dt.value); });
    }
    if (dobCalendarBtn && dobInput) {
      dobCalendarBtn.addEventListener("click", function () {
        if (typeof dobInput.showPicker === "function") dobInput.showPicker();
        else { dobInput.focus(); dobInput.click(); }
      });
      if (dobDisplay) dobDisplay.addEventListener("click", function () { dobCalendarBtn.click(); });
    }
    if (calendarBtn && dt) {
      calendarBtn.addEventListener("click", function () {
        if (typeof dt.showPicker === "function") dt.showPicker();
        else { dt.focus(); dt.click(); }
      });
    }
    today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    dt.min = today.toISOString().slice(0, 10);
    af.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = new FormData(af), msg = $("#apptError"), ok = $("#apptSuccess");
      msg.style.display = "none"; ok.style.display = "none";
      var phone = String(d.get("phone")).replace(/[\s+-]/g, "").replace(/^91(?=\d{10}$)/, "");
      var err = "";
      if (!dobInput.value && !String(d.get("age") || "").trim()) err = "Please enter either your Date of Birth or your Age.";
      if (!err && !/^[6-9]\d{9}$/.test(phone)) err = "Please enter a valid 10-digit mobile number.";
      var selectedTime = d.get("time");
      if (selectedTime && (selectedTime < "09:30" || selectedTime > "20:00")) err = "Please choose a time between 9:30 AM and 8:00 PM.";
      
      if (err) { msg.textContent = err; msg.style.display = "block"; return; }
      var rec = { name: d.get("name"), phone: phone, dob: d.get("dob") || "", age: d.get("age") || "", treatment: d.get("treatment"), date: d.get("date"), time: d.get("time"), notes: d.get("notes") || "" };
      api("POST", "/api/appointments", rec).fail(function (x) { msg.textContent = why(x); msg.style.display = "block"; }).done(function (res) {
      rec.id = res.id;
      var t = "Hello Sherin Dental Care, I would like to book an appointment.\nRef: " + rec.id + "\nName: " + rec.name + "\nPhone: " + rec.phone + "\nDate of Birth: " + rec.dob + "\nAge: " + rec.age + "\nTreatment: " + rec.treatment + "\nDate: " + rec.date + "\nTime: " + rec.time + (rec.notes ? "\nNotes: " + rec.notes : "");
      ok.innerHTML = "<strong>Thank you, " + esc(rec.name) + "!</strong> Your request (Ref <b>" + rec.id + "</b>) is received for " + esc(rec.date) + " at " + esc(rec.time) + ". Please tap below to confirm it with the clinic on WhatsApp.<br><a class='sdc-btn green mt-3' target='_blank' rel='noopener' href='" + wa(t) + "'><i class='bi bi-whatsapp'></i> Confirm on WhatsApp</a>";
      ok.style.display = "block"; af.reset();
      });
    });
  }

  /* Admin dashboard */
  var panel = $("#adminPanel");
  if (panel) {
    var login = $("#adminLogin"), tbody = $("#tbody"), filter = $("#filter");
    var refresh = function () { return api("GET", "/api/admin/appointments").done(function (rows) { all = rows; login.style.display = "none"; panel.style.display = "block"; render(); }); };
    var render = function () {
      var f = filter.value, q = ($("#search").value || "").toLowerCase();
      $("#cTotal").textContent = all.length;
      $("#cPending").textContent = all.filter(function (a) { return a.status === "Pending"; }).length;
      $("#cConfirmed").textContent = all.filter(function (a) { return a.status === "Confirmed"; }).length;
      var rows = all.filter(function (a) { return (f === "All" || a.status === f) && (a.name + a.phone + a.treatment).toLowerCase().indexOf(q) > -1; }).sort(function (a, b) { return (a.date + a.time) < (b.date + b.time) ? -1 : 1; });
      tbody.innerHTML = rows.length ? rows.map(function (a) {
        var opts = ["Pending", "Confirmed", "Completed", "Cancelled"].map(function (s) { return "<option" + (s === a.status ? " selected" : "") + ">" + s + "</option>"; }).join("");
        return "<tr><td>" + esc(a.id) + "</td><td>" + esc(a.name) + "<br><small>DOB: " + esc(a.dob || "") + " · Age: " + esc(a.age || "") + "</small></td><td><a href='tel:" + esc(a.phone) + "'>" + esc(a.phone) + "</a></td><td>" + esc(a.treatment) + "</td><td>" + esc(a.date) + "<br>" + esc(a.time) + "</td><td>" + esc(a.notes) + "</td><td><select class='form-select form-select-sm' data-s='" + esc(a.id) + "'>" + opts + "</select></td><td><button class='btn btn-sm btn-outline-danger' data-d='" + esc(a.id) + "'>Delete</button></td></tr>";
      }).join("") : "<tr><td colspan='8' class='text-center py-4'>No appointments found.</td></tr>";
    };
    $("#adminForm").addEventListener("submit", function (e) {
      e.preventDefault();
      api("POST", "/api/admin/login", { password: $("#adminPw").value }).done(refresh).fail(function () { $("#loginErr").style.display = "block"; });
    });
    refresh();
    filter.addEventListener("change", render); $("#search").addEventListener("input", render);
    tbody.addEventListener("change", function (e) { var id = e.target.getAttribute("data-s"); if (id) api("PATCH", "/api/admin/appointments/" + id, { status: e.target.value }).done(refresh).fail(function (x) { alert(why(x)); }); });
    tbody.addEventListener("click", function (e) { var id = e.target.getAttribute("data-d"); if (id && confirm("Delete this appointment?")) api("DELETE", "/api/admin/appointments/" + id).done(refresh).fail(function (x) { alert(why(x)); }); });
    $("#logout").addEventListener("click", function () { api("POST", "/api/admin/logout").done(function () { location.reload(); }); });
    $("#csv").addEventListener("click", function () {
      var rows = [["ID", "Name", "Phone", "Date of Birth", "Age", "Treatment", "Date", "Time", "Notes", "Status"]].concat(all.map(function (a) { return [a.id, a.name, a.phone, a.dob, a.age, a.treatment, a.date, a.time, a.notes, a.status]; }));
      var csv = rows.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(","); }).join("\n");
      var l = document.createElement("a"); l.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); l.download = "appointments.csv"; l.click();
    });
  }
})();
