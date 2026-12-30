/* Sherin Dental Care – frontend interactions for new patient features */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); };

  // Patient dashboard: reads only the existing local appointment demo data.
  var lookup = $("#patientLookupForm");
  if (lookup) {
    lookup.addEventListener("submit", function (e) {
      e.preventDefault();
      var phone = ($("#patientPhone").value || "").replace(/\D/g, "");
      var error = $("#patientLookupError"), output = $("#patientAppointments");
      error.hidden = true;
      if (!/^[6-9]\d{9}$/.test(phone)) {
        error.textContent = "Please enter a valid 10-digit mobile number.";
        error.hidden = false; return;
      }
      var all = [];
      try { all = JSON.parse(localStorage.getItem("sdc_appointments") || "[]"); } catch (x) {}
      var matches = all.filter(function (a) { return String(a.phone || "").replace(/\D/g, "") === phone; });
      if (!matches.length) {
        output.innerHTML = '<div class="empty-state"><i class="bi bi-calendar-x"></i><p>No appointment records were found for this number in this browser.</p><a class="sdc-btn mt-2" href="appointment.html">Book an Appointment</a></div>';
        return;
      }
      output.innerHTML = matches.map(function (a) {
        return '<div class="patient-appointment-item"><div class="d-flex justify-content-between flex-wrap gap-2"><strong>Reference: ' + esc(a.id) + '</strong><span class="appointment-status">' + esc(a.status || "Pending") + '</span></div><hr><p><strong>Patient:</strong> ' + esc(a.name) + '</p><p><strong>Treatment:</strong> ' + esc(a.treatment) + '</p><p><strong>Date:</strong> ' + esc(a.date) + '</p><p><strong>Time:</strong> ' + esc(a.time) + '</p>' + (a.notes ? '<p><strong>Notes:</strong> ' + esc(a.notes) + '</p>' : '') + '</div>';
      }).join("");
    });
  }

  // Cost estimator: indicative display ranges only, not clinic-approved quotations.
  var estimator = $("#costEstimatorForm");
  if (estimator) {
    var ranges = {
      cleaning: [800, 1000],
      filling: [500, 1000],
      rootcanal: [2500, 3000],
      "crown-metal": [1800, 2000],
      "crown-pfm": [2500, 3500],
      "crown-zirconia": [4500, 7000],
      "post-core": [2000, 3000],
      braces: [35000, 60000],
      extraction: [500, 800],
      impaction: [3000, 5000],
      whitening: [7000, 25000]
    };
    estimator.addEventListener("submit", function (e) {
      e.preventDefault();
      var key = $("#estimateTreatment").value;
      var result = $("#estimateResult");
      if (!ranges[key]) { result.innerHTML = '<p>Please select a dental treatment.</p>'; return; }
      var low = ranges[key][0], high = ranges[key][1];
      var monthlyNote = key === "braces" ? '<small>Monthly payment option available. Ask the clinic for payment details.</small>' : '';
      result.innerHTML = '<span class="estimate-currency">₹</span><strong>₹' + low.toLocaleString("en-IN") + ' – ₹' + high.toLocaleString("en-IN") + '</strong><small>Indicative range only</small>' + monthlyNote;
    });
  }

  // Interactive Know Your Teeth chart: each FDI-numbered tooth opens educational details.
  var toothChart = document.querySelector('.dental-chart');
  if (toothChart) {
    var toothNames = {1:'Central incisor',2:'Lateral incisor',3:'Canine',4:'First premolar',5:'Second premolar',6:'First molar',7:'Second molar',8:'Third molar (wisdom tooth)'};
    var toothFunctions = {1:'Bites and cuts food; helps with clear speech and your smile.',2:'Helps cut food and supports the shape of your smile.',3:'Tears food and helps guide the bite.',4:'Helps crush and tear food during chewing.',5:'Helps crush and grind food.',6:'Mainly grinds food during chewing.',7:'Grinds food and supports efficient chewing.',8:'A wisdom tooth at the very back. Its role varies, and some people do not develop all four.'};
    var selectedButtons = toothChart.querySelectorAll('[data-tooth]');
    selectedButtons.forEach(function(btn){
      btn.addEventListener('click', function(){
        var n = Number(btn.getAttribute('data-tooth'));
        var quadrant = Math.floor(n / 10);
        var position = n % 10;
        var jaw = (quadrant === 1 || quadrant === 2) ? 'Upper jaw' : 'Lower jaw';
        var side = (quadrant === 1 || quadrant === 4) ? "patient's right side" : "patient's left side";
        var type = toothNames[position] || 'Permanent tooth';
        selectedButtons.forEach(function(b){ b.classList.toggle('selected', b === btn); b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
        var set = function(id, value){ var el=document.getElementById(id); if(el) el.textContent=value; };
        set('toothDetailTitle', type + ' — Tooth ' + n);
        set('toothDetailLocation', jaw + ', ' + side + '. Tooth number ' + n + ' (FDI numbering).');
        set('toothDetailFunction', toothFunctions[position] || 'Helps with biting and chewing.');
        set('toothDetailConcerns', position === 8 ? 'Wisdom teeth can become impacted or difficult to clean; not everyone needs them removed.' : 'Tooth decay, plaque build-up, sensitivity, cracks or gum problems may occur.');
        set('toothDetailCare', position >= 6 ? 'Brush carefully around the back teeth where food and plaque can collect. Clean between teeth daily.' : 'Brush twice a day for two minutes with fluoride toothpaste and clean between teeth daily.');
        var panel=document.getElementById('toothDetailPanel');
        if(panel) {
          panel.classList.add('has-selection');
          window.setTimeout(function(){
            panel.scrollIntoView({behavior:'smooth', block:'start'});
          }, 80);
        }
      });
    });
  }
})()