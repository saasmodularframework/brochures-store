(function () {
  var grid = document.getElementById('bmGrid'), empty = document.getElementById('bmEmpty');
  var info = document.getElementById('bmInfo'), clear = document.getElementById('bmClear');
  var byId = {}; BS.sites.forEach(function (s) { byId[s.id] = s; });

  function render() {
    var ids = BS.bookmarks.list().filter(function (id) { return byId[id]; });
    grid.innerHTML = ids.map(function (id) { return BS.cardHTML(byId[id]); }).join('');
    empty.hidden = ids.length > 0; clear.hidden = !ids.length;
    showInfo(ids.length);
  }
  function showInfo(n) { info.textContent = n ? I18N.t(n === 1 ? 'bmOne' : 'bmMany', { n: n }) : ''; }
  BS.bindCards(grid, { onClose: function (id) { BS.bookmarks.remove(id); } });
  clear.onclick = function () { if (confirm(I18N.t('bmConfirm'))) BS.bookmarks.clear(); };
  document.addEventListener('bookmarkschange', render);
  document.addEventListener('langchange', function () { showInfo(BS.bookmarks.list().length); }); 
  render();
})();
