(function () {
  var panels = [].slice.call(document.querySelectorAll('.panel'));
  var dots = [].slice.call(document.querySelectorAll('.dots a'));
  var hdr = document.querySelector('.top'), root = document.documentElement;

  function setHeader() { root.style.setProperty('--hh', hdr.offsetHeight + 'px'); }
  setHeader(); addEventListener('resize', setHeader);

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var i = panels.indexOf(e.target);
      e.target.classList.toggle('in', e.isIntersecting);
      if (e.isIntersecting) dots.forEach(function (d, k) { if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    });
  }, { threshold: 0.55 });
  panels.forEach(function (p) { io.observe(p); });

  function progress() {
    var max = root.scrollHeight - innerHeight;
    root.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(3) : 0);
  }
  addEventListener('scroll', progress, { passive: true }); progress();

  var want = null;
  try { want = sessionStorage.getItem('next'); sessionStorage.removeItem('next'); } catch (e) {}
  var m = /^[\w-]+\.html(\?page=\d+)?$/.exec(want || '');
  if (m) [].forEach.call(document.querySelectorAll('.enter, .skip'), function (a) { a.href = m[0]; });
  if (location.search) history.replaceState(null, '', location.pathname); 
})();
