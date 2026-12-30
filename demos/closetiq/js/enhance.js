/* jQuery + Bootstrap + JSON enhancements */
jQuery(function ($) {
  const KEY = 'closetiq_data_v1';
  const read = () => {
    let d = {};
    try { d = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
    return $.extend({ items: [], outfits: [], plans: {}, trips: [], favs: [] }, d);
  };
  const write = d => {
    try { localStorage.setItem(KEY, JSON.stringify(d)); location.reload(); }
    catch (e) { alert('Browser storage is full. Delete a few photos and try again.'); }
  };

  const h = new Date().getHours();
  $('#dashboard h1').contents().first()[0].textContent =
    (h < 12 ? 'Good morning, ' : h < 17 ? 'Good afternoon, ' : 'Good evening, ');

  /* Dark mode */
  const theme = on => { $('body').toggleClass('dark', on); $('#theme').text(on ? '☀ Light' : '☾ Dark'); };
  $('.topbar > div').prepend('<button id="theme" class="btn btn-outline-secondary btn-sm rounded-pill me-2"></button>');
  theme(localStorage.getItem('closetiq_theme') === 'dark');
  $('#theme').on('click', () => {
    const on = !$('body').hasClass('dark');
    localStorage.setItem('closetiq_theme', on ? 'dark' : 'light'); theme(on);
  });

  /* All colour filters */
  ['Brown', 'Green', 'Pink', 'Red', 'Other'].forEach(c =>
    $('<button>').attr('data-colour', c).text(c).appendTo('#chips'));

  /* Sample wardrobe */
  const $sample = $('<button class="btn btn-outline-dark rounded-pill">Try sample wardrobe</button>')
    .on('click', () => {
      const d = read();
      JSON.parse(window.CLOSETIQ_SAMPLE).forEach((s, n) => {
        const id = 'sample' + n;
        if (d.items.some(i => i.id === id)) return;
        d.items.push({ id, name: s.name, category: s.category, colour: s.colour, occasion: s.occasion,
          season: 'All season', brand: '', price: 0, created: Date.now() + n,
          image: encodeURI('ClosetIQ Sample/' + s.file + '.jpeg') });
      });
      write(d);
    });
  if (!read().items.length) $('#dashboard .hero').append($sample);

  /* Import a backup */
  const $file = $('<input type="file" accept=".json" class="d-none">').appendTo('body');
  $('<button class="btn btn-outline-dark rounded-pill ms-1">Import data</button>')
    .on('click', () => $file.trigger('click')).insertAfter('#settingsExport');
  $file.on('change', function () {
    const r = new FileReader();
    r.onload = () => {
      try {
        const d = JSON.parse(r.result);
        const okId = v => /^[a-z0-9]+$/i.test(v);
        const okImg = v => !v || /^(data:image\/[a-z+]+;base64,[a-z0-9+\/=]+|ClosetIQ%20Sample\/[\w%]+\.jpeg)$/i.test(v);
        if (!Array.isArray(d.items) || !d.items.every(i => okId(i.id) && okImg(i.image)) ||
            !(d.outfits || []).every(o => okId(o.id) && o.items.every(okId))) throw 0;
        if (confirm('Replace your current wardrobe with this backup?')) write(d);
      } catch (e) { alert('This is not a valid ClosetIQ backup file.'); }
    };
    if (this.files[0]) r.readAsText(this.files[0]);
    this.value = '';
  });

  /* Calendar: Bootstrap modal instead of a typed number */
  $('body').append('<div class="modal fade" id="planModal" tabindex="-1"><div class="modal-dialog modal-dialog-centered"><div class="modal-content"><div class="modal-header"><h2 class="modal-title">Plan an outfit</h2><button class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div><div class="modal-body"><select id="planSelect" class="form-select"></select></div><div class="modal-footer"><button id="planSave" class="btn btn-dark rounded-pill">Save plan</button></div></div></div></div>');
  let day;
  document.getElementById('calendarGrid').addEventListener('click', e => {
    const cell = e.target.closest('[data-date]');
    if (!cell) return;
    e.stopPropagation();
    const d = read();
    day = cell.dataset.date;
    if (!d.outfits.length) return alert('Create an outfit first in Outfit studio.');
    $('#planSelect').empty().append(new Option('No outfit', ''));
    d.outfits.forEach(o => $('#planSelect').append(new Option(o.name, o.id)));
    $('#planSelect').val(d.plans[day] || '');
    bootstrap.Modal.getOrCreateInstance('#planModal').show();
  });
  $('#planSave').on('click', () => {
    const d = read(), v = $('#planSelect').val();
    if (v) d.plans[day] = v; else delete d.plans[day];
    write(d);
  });

  /* Packing progress bar */
  $('#tripTitle').after('<div class="progress my-3"><div id="packBar" class="progress-bar bg-success"></div></div>');
  const progress = () => {
    const $all = $('#packing [data-packed]'), done = $all.filter(':checked').length;
    const pc = $all.length ? Math.round(done / $all.length * 100) : 0;
    $('#packBar').css('width', pc + '%').text(pc ? pc + '% packed' : '');
  };
  $('#packing').on('change', progress);
  new MutationObserver(progress).observe(document.getElementById('packing'), { childList: true });
  progress();
});
