(function () {
  var el = document.getElementById('tree'), T = window.TREE;
  if (!T) {
    var miss = function () { el.innerHTML = '<li>' + I18N.t('refMissing') + '</li>'; };
    miss(); document.addEventListener('langchange', miss); return;
  }
  var FILE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2h8l6 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="currentColor"/><path d="M14 2v6h6z" fill="rgba(255,255,255,.5)"/></svg>';
  var DIR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5a2 2 0 0 1 2-2h5l2 2.5h9a2 2 0 0 1 2 2V19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z" fill="currentColor"/></svg>';
  var OPEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6a2 2 0 0 1 2-2h5l2 2h8a2 2 0 0 1 2 2v1H6.5a2 2 0 0 0-1.9 1.4L2 17z" fill="currentColor"/><path d="M4.6 10.4A2 2 0 0 1 6.5 9H22l-2.7 9.4a2 2 0 0 1-1.9 1.4H4a2 2 0 0 1-2-2z" fill="currentColor"/></svg>';
  var KIND = { html: 'html', htm: 'html', css: 'css', js: 'js', gif: 'media', png: 'media', jpg: 'media', svg: 'media', mp4: 'media', webm: 'media' };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function node(n) {
    if (n.children) {
      return '<li><details open><summary><span class="ico dir closed">' + DIR + '</span><span class="ico dir open">' + OPEN +
        '</span>' + esc(n.name) + '/</summary><ul>' + n.children.map(node).join('') + '</ul></details></li>';
    }
    var k = KIND[n.name.split('.').pop().toLowerCase()] || 'doc';
    return '<li><a href="' + esc(n.href) + '"><span class="ico k-' + k + '">' + FILE + '</span>' + esc(n.name) + '</a></li>';
  }
  el.innerHTML = node(T);
})();
