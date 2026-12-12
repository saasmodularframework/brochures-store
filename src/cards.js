(function () {
  var BS = window.BS, pad = BS.pad;
  var TAG = '<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M4 4h11l13 13-11 11L4 15z"/><circle cx="10" cy="10" r="2" fill="currentColor"/></svg>';
  var ICON = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M2 7l9-3v21l-9 3z" fill="#fff" stroke="#1b1b1b" stroke-width="2" stroke-linejoin="round"/><path d="M11 4l10 3v21l-10-3z" fill="#f2e8cf" stroke="#1b1b1b" stroke-width="2" stroke-linejoin="round"/><path d="M21 7l9-3v21l-9 3z" fill="#fff" stroke="#1b1b1b" stroke-width="2" stroke-linejoin="round"/></svg>';
  var MARK = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 3h16v26l-8-7-8 7z"/></svg>';

  var t = function (k, a) { return I18N.t(k, a); };
  BS.cardHTML = function (s) {
    var on = BS.bookmarks.has(s.id), title = s.title;
    return '<article class="card" data-id="' + s.id + '" style="--s1:' + s.colors[0] + ';--s2:' + s.colors[1] + '">' +
      '<div class="tbar"><span class="btns">' +
      '<button class="wb close" data-act="close" title="' + t('close') + '" aria-label="' + t('close') + '">&#10005;</button>' +
      '<button class="wb" data-act="min" title="' + t('minRestore') + '" aria-label="' + t('minAria') + '">&#8211;</button>' +
      '<button class="wb" data-act="max" title="' + t('fullscreen') + '" aria-label="' + t('fullscreenAria') + '">&#9633;</button>' +
      '</span><span class="tt">brochure-' + pad(s.id) + '.exe</span>' +
      '<button class="wb bm" data-act="bm" aria-pressed="' + on + '" title="' + t(on ? 'bmRemove' : 'bmAdd') + '" aria-label="' + t('bmAria', { b: title }) + '">' + MARK + '</button></div>' +
      '<div class="win"><span class="icon">' + ICON + '</span>' +
      '<div class="body"><img src="example.gif" alt="' + t('alt') + '" width="240" height="180" draggable="false"></div></div>' +
      '<div class="foot"><a class="redir" href="' + s.href + '">' + title + '</a>' +
      '<a class="rel" href="' + BS.releaseUrl(s.id) + '" title="' + t('nav_releases') + '" aria-label="' + t('relOf', { b: title }) + '">' + TAG + '</a></div></article>';
  };

  function themeName() { return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }
  function setMedia(card, on) {
    var body = card.querySelector('.body'); if (!body) return;
    var v = body.querySelector('video');
    if (!on) {
      if (v) { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); }
      body.classList.remove('has-video'); card.classList.remove('vid');
      return;
    }
    if (!v) {
      v = document.createElement('video');
      v.muted = true; v.defaultMuted = true; v.loop = true; v.autoplay = true; v.playsInline = true; v.controls = false;
      v.setAttribute('muted', ''); v.setAttribute('autoplay', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-label', t('preview'));
      v.addEventListener('error', function () { body.classList.remove('has-video'); card.classList.remove('vid'); v.remove(); }); // missing file: keep the gif
      v.addEventListener('loadeddata', function () { var q = v.play(); if (q && q.catch) q.catch(function () {}); });
      body.appendChild(v);
    }
    v.src = themeName() + '.mp4';
    body.classList.add('has-video'); card.classList.add('vid');
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  }
  document.addEventListener('themechange', function () {
    var full = document.fullscreenElement;
    if (full && full.classList && full.classList.contains('card')) setMedia(full, true);
  });
  document.addEventListener('fullscreenchange', function () {
    [].forEach.call(document.querySelectorAll('.card'), function (c) { setMedia(c, c === document.fullscreenElement); });
    [].forEach.call(document.querySelectorAll('[data-act="max"]'), function (b) {
      var full = b.closest('.card') === document.fullscreenElement;
      b.innerHTML = full ? '&#10064;' : '&#9633;';
      b.title = t(full ? 'restore' : 'fullscreen');
    });
  });

  document.addEventListener('bookmarkschange', function () {
    [].forEach.call(document.querySelectorAll('.card'), function (c) {
      var b = c.querySelector('[data-act="bm"]'); if (!b) return;
      var on = BS.bookmarks.has(c.dataset.id);
      b.setAttribute('aria-pressed', on); b.title = t(on ? 'bmRemove' : 'bmAdd');
    });
  });

  document.addEventListener('langchange', function () {
    [].forEach.call(document.querySelectorAll('.card'), function (c) {
      var id = +c.dataset.id, s = BS.sites[id - 1], title = s.title, on = BS.bookmarks.has(id), full = c === document.fullscreenElement;
      function set(sel, fn) { var el = c.querySelector(sel); if (el) fn(el); }
      set('[data-act="close"]', function (e) { e.title = t('close'); e.setAttribute('aria-label', t('close')); });
      set('[data-act="min"]', function (e) { e.title = t('minRestore'); e.setAttribute('aria-label', t('minAria')); });
      set('[data-act="max"]', function (e) { e.title = t(full ? 'restore' : 'fullscreen'); e.setAttribute('aria-label', t('fullscreenAria')); });
      set('[data-act="bm"]', function (e) { e.title = t(on ? 'bmRemove' : 'bmAdd'); e.setAttribute('aria-label', t('bmAria', { b: title })); });
      set('.redir', function (e) { e.textContent = title; });
      set('.rel', function (e) { e.title = t('nav_releases'); e.setAttribute('aria-label', t('relOf', { b: title })); });
      set('.body img', function (e) { e.alt = t('alt'); });
      set('.body video', function (e) { e.setAttribute('aria-label', t('preview')); });
    });
  });

  BS.bindCards = function (root, opts) {
    opts = opts || {};
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'); if (!b) return;
      var card = b.closest('.card'), id = +card.dataset.id, act = b.dataset.act;
      if (act === 'bm') BS.bookmarks.toggle(id);
      if (act === 'close' && opts.onClose) opts.onClose(id);
      if (act === 'min') {
        var on = !card.classList.contains('min');
        root.querySelectorAll('.card[data-id="' + id + '"]').forEach(function (c) { c.classList.toggle('min', on); });
      }
      if (act === 'max') {
        if (document.fullscreenElement) document.exitFullscreen();
        else { card.classList.remove('min'); if (card.requestFullscreen) card.requestFullscreen(); }
      }
    });
  };
})();
