(function () {
  var STOP = { a: 1, an: 1, the: 1, with: 1, of: 1, on: 1, and: 1 };
  function norm(s) { return String(s).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function stem(w) { return (w.length > 3 && /s$/.test(w) && !/ss$/.test(w)) ? w.slice(0, -1) : w; }
  function toks(s) { return norm(s).split(' ').filter(function (w) { return w && !STOP[w]; }).map(stem); }

  var idx = null, idxFor = null, cache = {};
  function build() {
    if (idx && idxFor === DB) return;
    idxFor = DB; cache = {};
    idx = DB.map(function (x) {
      return { x: x, n: norm(x.name), t: toks(x.name), eq: x.equipment || '' };
    });
  }
  var EQW = { cable: 'cable', machine: 'machine', dumbbell: 'dumbbell', barbell: 'barbell', kettlebell: 'kettlebells', band: 'bands' };

  function look(q) {
    var n = norm(q), Q = toks(q);
    if (!Q.length) return null;
    var best = null, bs = 0;
    for (var i = 0; i < idx.length; i++) {
      var c = idx[i];
      if (c.n === n) return c.x;
      var set = {}, inter = 0;
      c.t.forEach(function (w) { set[w] = 1; });
      Q.forEach(function (w) { if (set[w]) inter++; });
      if (!inter) continue;
      var uni = Q.length + c.t.length - inter, s = inter / uni;
      Q.forEach(function (w) { if (EQW[w] && c.eq === EQW[w]) s += 0.05; });
      if (c.x.images && c.x.images.length) s += 0.02;
      if (s > bs || (s === bs && best && c.n.length < best.n.length)) { bs = s; best = c; }
    }
    return bs >= 0.5 ? best.x : null;
  }

  window.find = function (q) {
    if (typeof DB === 'undefined' || !DB) return null;
    build();
    var k = String(q).toLowerCase();
    if (typeof DBI !== 'undefined' && DBI[k]) return DBI[k];
    if (k in cache) return cache[k];
    return (cache[k] = look(q));
  };
})();
