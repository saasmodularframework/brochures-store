(function () {
  var R = window.RELEASES || {};
  function render() {
    var html = '';
    BS.sites.forEach(function (s) {
      var r = R[s.id] || {};
      html += '<li class="map-item" style="--s1:' + s.colors[0] + ';--s2:' + s.colors[1] + '">' +
        '<span class="chip"></span><div><a href="' + BS.releaseUrl(s.id) + '">' + s.title + '</a>' +
        '<small class="raw">' + (r.version ? r.version + ', ' + r.date : '') + '</small></div></li>';
    });
    document.getElementById('map').innerHTML = html;
  }
  document.addEventListener('langchange', render);
  render();
})();
