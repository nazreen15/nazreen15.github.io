/* Loads the JSON data, then starts the app. */
jQuery(function ($) {
  $.when($.getJSON('data/config.json'), $.getJSON('data/sample-wardrobe.json'))
    .done(function (config, sample) {
      window.CLOSETIQ_CONFIG = config[0];
      window.CLOSETIQ_SAMPLE = JSON.stringify(sample[0]);
    })
    .always(function () {
      ['js/app.js', 'js/enhance.js'].forEach(function (src) {
        const s = document.createElement('script'); s.src = src; s.async = false; document.body.appendChild(s);
      });
    });
});
