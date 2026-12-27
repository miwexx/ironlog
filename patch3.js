(function () {
  var st = document.createElement('style');
  st.textContent = '.il-logall{display:flex!important;align-items:center;justify-content:center;gap:8px;width:100%;margin:4px 0 18px;padding:15px 16px;border-radius:9999px;border:1px solid #2b3145;background:var(--card2);color:var(--tx);font-size:15px;font-weight:800;cursor:pointer;box-shadow:none;transition:transform .15s ease}' +
    '.il-logall:active{transform:scale(.97)}' +
    '.il-logall::before{content:"\\2713";color:var(--yellow);font-weight:900}' +
    '.il-logall-wrap{display:block!important;margin-top:4px}';
  document.head.appendChild(st);

  function clickable(el) {
    return el.closest('button,[onclick],a') || el;
  }
  function tidy() {
    var app = document.getElementById('app');
    if (!app) return;
    var all = app.querySelectorAll('button,a,div,span');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.children.length > 0 && el.tagName !== 'BUTTON') continue;
      var t = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (t === 'Exercise Instructions & Guide') {
        clickable(el).remove();
      } else if (t === 'Log All Sets') {
        var b = clickable(el);
        if (!b.classList.contains('il-logall')) {
          b.className = 'il-logall';
          b.removeAttribute('style');
          if (b.parentElement && b.parentElement !== app) b.parentElement.classList.add('il-logall-wrap');
        }
      }
    }
  }

  var pending = false;
  function sched() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () { pending = false; tidy(); });
  }
  var app = document.getElementById('app');
  if (app) new MutationObserver(sched).observe(app, { childList: true, subtree: true });
  tidy();
})();
