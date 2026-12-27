(function () {
  var st = document.createElement('style');
  st.textContent = '.il-pw{position:relative}.il-pw input{padding-right:76px}' +
    '.il-pw button{position:absolute;right:6px;top:6px;height:38px;padding:0 12px;border:0;background:none;color:#ffd600;font-weight:800;font-size:14px;cursor:pointer}';
  document.head.appendChild(st);

  function addToggle() {
    var p = document.getElementById('ila-p');
    if (!p || p.parentNode.classList.contains('il-pw')) return;
    var w = document.createElement('div');
    w.className = 'il-pw';
    p.parentNode.insertBefore(w, p);
    w.appendChild(p);
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = 'Show';
    b.onclick = function () {
      var show = p.type === 'password';
      p.type = show ? 'text' : 'password';
      b.textContent = show ? 'Hide' : 'Show';
    };
    w.appendChild(b);
  }

  function addLogout() {
    if (typeof UI === 'undefined' || UI.tab !== 'settings') return;
    var app = document.getElementById('app');
    if (!app || app.querySelector('#il-logout')) return;
    var b = document.createElement('button');
    b.id = 'il-logout'; b.className = 'btn alt'; b.textContent = 'Log out';
    b.onclick = function () {
      if (confirm('Log out of IronLog on this device?') && window.ILPC) ILPC.signOut();
    };
    var tabs = app.querySelector('.tabs');
    if (tabs) app.insertBefore(b, tabs); else app.appendChild(b);
  }

  var pend = false;
  function run() { addToggle(); addLogout(); }
  new MutationObserver(function () {
    if (pend) return;
    pend = true;
    requestAnimationFrame(function () { pend = false; run(); });
  }).observe(document.body, { childList: true, subtree: true });
  run();
})();
