(function () {
  var st = document.createElement('style');
  st.textContent = '.il-di{display:inline-flex;flex-direction:column;width:22px;height:23px;border-radius:5px;overflow:hidden;background:#fff;color:#111;line-height:1;vertical-align:middle}' +
    '.il-di i{font-style:normal;background:#e5484d;color:#fff;font-size:6px;font-weight:800;text-align:center;height:8px;line-height:8px;letter-spacing:.3px}' +
    '.il-di b{font-size:12px;font-weight:800;text-align:center;flex:1;line-height:15px}' +
    '.il-di.big{width:88px;height:92px;border-radius:14px;box-shadow:0 4px 18px rgba(0,0,0,.4)}' +
    '.il-di.big i{font-size:15px;height:30px;line-height:30px;letter-spacing:1px}' +
    '.il-di.big b{font-size:46px;line-height:60px}';
  document.head.appendChild(st);

  function mon(d) { return d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(); }
  function icon(d, big) {
    return '<span class="il-di' + (big ? ' big' : '') + '" data-k="' + mon(d) + d.getDate() + '"><i>' + mon(d) + '</i><b>' + d.getDate() + '</b></span>';
  }
  function start() {
    if (typeof S === 'undefined' || !S.startDate) return null;
    var q = S.startDate.split('-');
    return new Date(+q[0], +q[1] - 1, +q[2]);
  }

  function tidy() {
    var app = document.getElementById('app');
    if (!app) return;
    var now = new Date();
    var b = app.querySelector('button[title="Plan Overview"]');
    if (b) {
      var cur = b.querySelector('.il-di'), key = mon(now) + now.getDate();
      if (!cur || cur.getAttribute('data-k') !== key) b.innerHTML = icon(now, false);
    }
    var s = start();
    var ri = app.querySelector('.rest-hero .rest-icon');
    if (ri && s && (ri.textContent.trim() === '\ud83d\udcc5' || ri.querySelector('.il-di'))) {
      var k = mon(s) + s.getDate(), c2 = ri.querySelector('.il-di');
      if (!c2 || c2.getAttribute('data-k') !== k) ri.innerHTML = icon(s, true);
      var h = ri.parentNode.querySelector('h1');
      if (h && /^Routine starts/.test(h.textContent)) h.textContent = 'Not started yet';
    }
  }

  var pend = false;
  var app = document.getElementById('app');
  if (app) new MutationObserver(function () {
    if (pend) return;
    pend = true;
    requestAnimationFrame(function () { pend = false; tidy(); });
  }).observe(app, { childList: true, subtree: true });
  tidy();
})();
