(function () {
  function render() {
    var html = '';
    BS.sites.forEach(function (s) {
      html += '<li class="map-item"><a href="' + s.href + '">' + s.title + '</a></li>';
    });
    document.getElementById('map').innerHTML = html;
  }
  document.addEventListener('langchange', render);
  render();
})();
