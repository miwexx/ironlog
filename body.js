// Enhanced anatomical illustration & hotspot data matching Video 1
const GC = {
  chest: '#ffd600', shoulder: '#ffd600', bi: '#ffd600', tri: '#ffd600',
  back: '#ffd600', core: '#ffd600', quad: '#ffd600', post: '#ffd600', calf: '#ffd600'
};

const HOTSPOTS = {
  front: [
    { g: 'shoulder', label: 'Shoulders', x: 28, y: 22 },
    { g: 'shoulder', label: 'Shoulders', x: 72, y: 22 },
    { g: 'chest', label: 'Chest', x: 38, y: 28 },
    { g: 'bi', label: 'Biceps', x: 78, y: 31 },
    { g: 'core', label: 'Abs', x: 50, y: 37 },
    { g: 'core', label: 'Obliques', x: 34, y: 44 },
    { g: 'quad', label: 'Quads', x: 42, y: 64 },
    { g: 'quad', label: 'Adductors', x: 54, y: 68 }
  ],
  back: [
    { g: 'back', label: 'Traps / Upper Back', x: 50, y: 22 },
    { g: 'shoulder', label: 'Rear Delts', x: 26, y: 24 },
    { g: 'shoulder', label: 'Rear Delts', x: 74, y: 24 },
    { g: 'tri', label: 'Triceps', x: 20, y: 34 },
    { g: 'tri', label: 'Triceps', x: 80, y: 34 },
    { g: 'back', label: 'Lats', x: 38, y: 34 },
    { g: 'post', label: 'Glutes', x: 50, y: 52 },
    { g: 'post', label: 'Hamstrings', x: 42, y: 66 },
    { g: 'calf', label: 'Calves', x: 40, y: 84 },
    { g: 'calf', label: 'Calves', x: 60, y: 84 }
  ]
};

const BODY = {
  front: [
    ['shoulder', 'M63 66 C50 66 40 75 38 91 C37 100 41 106 47 105 C53 97 59 88 67 81 C68 74 67 69 63 66 Z'],
    ['chest', 'M69 78 C78 72 91 73 99 79 L99 109 C90 115 77 113 69 105 C64 96 64 86 69 78 Z'],
    ['bi', 'M39 109 C34 121 34 133 38 144 C42 148 50 148 54 144 C58 133 58 120 54 108 C49 111 44 111 39 109 Z'],
    ['core', 'M72 114 C82 119 92 119 99 117 L99 178 C90 184 80 184 74 178 C70 158 70 134 72 114 Z'],
    ['quad', 'M68 202 C63 228 62 254 66 281 C72 289 86 289 94 281 C98 256 100 228 99 208 C88 210 76 208 68 202 Z'],
    ['calf', 'M69 295 C66 318 67 341 71 363 C77 369 86 369 90 363 C94 341 94 318 92 295 C86 299 75 299 69 295 Z']
  ],
  back: [
    ['back', 'M80 58 C88 62 96 64 99 64 L99 98 C90 94 80 86 72 78 C73 70 76 63 80 58 Z'],
    ['shoulder', 'M63 66 C50 66 40 75 38 91 C37 100 41 106 47 105 C53 97 59 88 67 81 C68 74 67 69 63 66 Z'],
    ['back', 'M67 84 C77 92 90 100 99 102 L99 152 C88 154 76 148 70 138 C64 120 62 100 67 84 Z'],
    ['back', 'M72 142 C82 152 92 154 99 152 L99 176 C90 180 80 178 74 172 Z'],
    ['tri', 'M39 109 C34 121 34 133 38 144 C42 148 50 148 54 144 C58 133 58 120 54 108 C49 111 44 111 39 109 Z'],
    ['post', 'M68 180 C78 186 92 186 99 182 L99 214 C88 222 74 220 66 208 C62 196 64 186 68 180 Z'],
    ['post', 'M66 218 C62 242 62 264 66 283 C74 291 86 291 94 283 C98 262 98 240 99 226 C88 228 76 226 66 218 Z'],
    ['calf', 'M69 295 C65 316 67 338 72 361 C78 368 88 368 92 361 C96 338 96 316 92 295 C86 301 75 301 69 295 Z']
  ]
};

const BST = [
  ['ellipse', 'cx="100" cy="30" rx="15" ry="18"'],
  ['path', 'd="M92 46 L108 46 L110 60 C104 64 96 64 90 60 Z"'],
  ['path', 'd="M38 148 C35 164 34 180 35 196 L45 198 C50 182 54 164 54 148 C49 151 43 151 38 148 Z"'],
  ['path', 'd="M70 182 C80 188 92 188 99 184 L99 204 C88 210 76 208 68 200 Z"'],
  ['ellipse', 'cx="37" cy="206" rx="8" ry="10"'],
  ['ellipse', 'cx="80" cy="378" rx="11" ry="6"']
];

function bodyMap(view, fill, fn) {
  const mir = 'transform="translate(200 0) scale(-1 1)"';
  const st = BST.map(([t, a]) => `<${t} class="mg" ${a}/><${t} class="mg" ${mir} ${a}/>`).join('');
  const m = BODY[view].map(([g, d]) =>
    [0, 1].map(i => `<path class="mz" d="${d}" ${i ? mir : ''} style="fill:${typeof fill === 'function' ? fill(g) : fill}" onclick="${fn}('${g}')"/>`).join('')
  ).join('');
  return `<div class="bm-wrap"><svg viewBox="0 0 200 390">${st}${m}</svg></div>`;
}

function anatomicalView(view, onSelectFn) {
  const spots = HOTSPOTS[view] || [];
  const spotsHtml = spots.map(s => `
    <div class="spot" style="left:${s.x}%;top:${s.y}%;" onclick="${onSelectFn}('${s.g}')">
      <span class="spot-dot"></span>
      <span class="spot-lbl">${s.label}</span>
    </div>
  `).join('');

  return `
    <div class="anatomy-stage">
      ${bodyMap(view, g => 'var(--card2)', onSelectFn)}
      <div class="hotspots-layer">${spotsHtml}</div>
    </div>
  `;
}
