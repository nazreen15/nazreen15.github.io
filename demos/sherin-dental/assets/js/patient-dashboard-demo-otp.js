/* Patient Dashboard demo OTP – front-end testing only; no SMS/backend/database. */
(function () {
  "use strict";
  var APPOINTMENTS_KEY = "sdc_appointments";
  var OTP_LIFETIME_MS = 5 * 60 * 1000;
  var MAX_ATTEMPTS = 3;
  var currentPhone = "";
  var currentOtp = "";
  var expiresAt = 0;
  var attempts = 0;
  var verified = false;

  function byId(id) { return document.getElementById(id); }
  function show(el, visible) { if (el) el.hidden = !visible; }
  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }
  function getAppointments() {
    try {
      var records = JSON.parse(localStorage.getItem(APPOINTMENTS_KEY) || "[]");
      return Array.isArray(records) ? records : [];
    } catch (error) { return []; }
  }
  function setError(message) {
    var box = byId("patientLookupError");
    if (!box) return;
    box.textContent = message;
    show(box, true);
  }
  function clearError() {
    var box = byId("patientLookupError");
    if (box) { box.textContent = ""; show(box, false); }
  }
  function resetResults(message) {
    var area = byId("patientAppointments");
    if (area) area.innerHTML = '<div class="empty-state"><i class="bi bi-calendar2-check"></i><p>' + escapeHtml(message) + '</p></div>';
  }
  var demoCode = "";
  function post(url, data) {
    var result = window.jQuery.Deferred();
    if (url === "/api/otp/request") {
      demoCode = String(Math.floor(100000 + Math.random() * 900000));
      return result.resolve({ demoOtp: demoCode }).promise();
    }
    if (++attempts > MAX_ATTEMPTS) return result.reject({ responseJSON: { error: "Too many attempts. Request a new demo OTP." } }).promise();
    if (data.otp !== demoCode) return result.reject({ responseJSON: { error: "Incorrect OTP." } }).promise();
    return result.resolve(getAppointments().filter(function (a) { return a.phone === data.phone; })).promise();
  }
  function why(x) { return (x.responseJSON && x.responseJSON.error) || "Server error. Please try again."; }
  function issueOtp() {
    post("/api/otp/request", { phone: currentPhone }).fail(function (x) { setError(why(x)); }).done(function (res) {
    currentOtp = res.demoOtp;
    expiresAt = Date.now() + OTP_LIFETIME_MS;
    attempts = 0;
    verified = false;
    var notice = byId("demoOtpNotice");
    notice.innerHTML = '<strong>Demo OTP (testing only): ' + currentOtp + '</strong><br>Use this code within 5 minutes. No SMS has been sent.';
    show(notice, true);
    show(byId("patientOtpForm"), true);
    byId("patientOtp").value = "";
    byId("patientOtp").focus();
    resetResults("Verify the demo OTP to view appointments for this mobile number.");
    });
  }
  function renderAppointments(matches) {
    var area = byId("patientAppointments");
    if (!matches.length) {
      area.innerHTML = '<div class="empty-state"><i class="bi bi-calendar2-check"></i><p>No appointments were found for this mobile number.</p></div>';
      return;
    }
    area.innerHTML = '<div class="table-responsive"><table class="table align-middle"><thead><tr><th>Reference</th><th>Patient</th><th>Treatment</th><th>Date</th><th>Time</th><th>Status</th></tr></thead><tbody>' + matches.map(function (record) {
      return '<tr><td>' + escapeHtml(record.id) + '</td><td>' + escapeHtml(record.name) + '</td><td>' + escapeHtml(record.treatment) + '</td><td>' + escapeHtml(record.date) + '</td><td>' + escapeHtml(record.time) + '</td><td>' + escapeHtml(record.status || "Pending") + '</td></tr>';
    }).join("") + '</tbody></table></div>';
  }

  var lookupForm = byId("patientLookupForm");
  var otpForm = byId("patientOtpForm");
  if (!lookupForm || !otpForm) return;

  lookupForm.addEventListener("submit", function (event) {
    event.preventDefault();
    clearError();
    var phone = String(byId("patientPhone").value || "").replace(/\D/g, "");
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    currentPhone = phone;
    issueOtp();
  });

  otpForm.addEventListener("submit", function (event) {
    event.preventDefault();
    clearError();
    if (!currentOtp || !currentPhone) {
      setError("Please request a new demo OTP first.");
      return;
    }
    if (Date.now() > expiresAt) {
      currentOtp = "";
      setError("OTP expired. Please request a new demo OTP.");
      return;
    }
    var entered = String(byId("patientOtp").value || "").trim();
    post("/api/otp/verify", { phone: currentPhone, otp: entered }).fail(function (x) { setError(why(x)); }).done(function (rows) {
    verified = true;
    currentOtp = "";
    show(otpForm, false);
    show(byId("demoOtpNotice"), false);
    var phoneInput = byId("patientPhone");
    phoneInput.readOnly = true;
    show(byId("sendPatientOtp"), false);
    renderAppointments(rows);
    });
  });

  byId("resendPatientOtp").addEventListener("click", function () {
    clearError();
    if (!currentPhone) {
      setError("Enter your registered mobile number first.");
      return;
    }
    issueOtp();
  });
})();
