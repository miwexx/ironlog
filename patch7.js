(function () {
  var b = document.body;
  b.classList.add('il-boot');
  if (localStorage.getItem('ironlog_uid')) b.classList.add('il-hint');

  var st = document.createElement('style');
  st.textContent = 'body.il-boot #app{opacity:0}#app{transition:opacity .18s ease}' +
    'body.il-hint #ilauth input,body.il-hint #ilauth button,body.il-hint #ilauth p,body.il-hint #ilauth .il-msg{display:none!important}';
  document.head.appendChild(st);

  var t = null, obs = null, done = false;
  function reveal() {
    if (done) return;
    done = true;
    b.classList.remove('il-boot'); b.classList.remove('il-hint');
    if (obs) obs.disconnect();
  }
  function bump() {
    clearTimeout(t);
    t = setTimeout(function () {
      var a = document.getElementById('ilauth');
      if (a && a.querySelector('p')) { bump(); return; }
      reveal();
    }, 600);
  }
  obs = new MutationObserver(function () {
    var a = document.getElementById('ilauth');
    if (a && !a.querySelector('p')) b.classList.remove('il-hint');
    bump();
  });
  obs.observe(b, { childList: true, subtree: true });
  bump();
  setTimeout(reveal, 4000);

  function mon(d) { return d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(); }
  function icon(d, big) {
    return '<span class="il-di' + (big ? ' big' : '') + '" data-k="' + mon(d) + d.getDate() + '"><i>' + mon(d) + '</i><b>' + d.getDate() + '</b></span>';
  }
  function fix(s) {
    s = s.replace(/(title="Plan Overview">)[^<]*(<\/button>)/, '$1' + icon(new Date(), false) + '$2');
    if (typeof S !== 'undefined' && S.startDate) {
      var q = S.startDate.split('-'), sd = new Date(+q[0], +q[1] - 1, +q[2]);
      s = s.replace('<div class="rest-icon">\ud83d\udcc5</div>', '<div class="rest-icon">' + icon(sd, true) + '</div>');
      s = s.replace(/<h1>Routine starts [^<]*<\/h1>/, '<h1>Not started yet</h1>');
    }
    return s;
  }
  var h0 = window.home;
  window.home = function () {
    var s = h0.apply(this, arguments);
    return typeof s === 'string' ? fix(s) : s;
  };
})();
