/* Figures for Unit 10: the artist's canvas.
   Space: X ahead of the eye E, Y to the right, Z down. The canvas is the plane X = 1 and the floor is the plane Z = 1.
   Floor point (x, y) is (x, y, 1). Canvas point (v, u) is (1, v, u). Same line through E: u = 1/x, v = y/x. */
{
  const {Board, D, clamp} = Plane, {frame, out, note, slider, buttons, press, row, vr, h} = UI;
  const lerp = (a, b, t) => a+(b-a)*t, mix3 = (p, q, t) => p.map((c, i) => lerp(c, q[i], t)), W = 2.2, TOP = -.45;
  const EYE = {az: 180, el: 0, d: 1, x: 1, y: 0, z: 0, k: 1.3, oy: .5}, SIDE = {az: 225, el: 26, d: 7.4, x: 2.2, y: 0, z: .55, k: 7.6, oy: 0}, ABOVE = {az: 180, el: 89.9, d: 9, x: 3, y: 0, z: 1, k: 5.6, oy: 0};
  const frac = n => n === 1 ? '1' : '1/' + n;

  /* camera C looks at (x, y, z) from distance d. Returns a projection to board coordinates, with near clipping. */
  function camera(C) {
    const a = C.az*D, e = C.el*D, n = [Math.cos(e)*Math.cos(a), -Math.cos(e)*Math.sin(a), -Math.sin(e)], r = [-Math.sin(a), -Math.cos(a), 0], u = [-Math.sin(e)*Math.cos(a), Math.sin(e)*Math.sin(a), -Math.cos(e)];
    const at = [C.x+C.d*n[0], C.y+C.d*n[1], C.z+C.d*n[2]], dot = (p, q) => p[0]*q[0]+p[1]*q[1]+p[2]*q[2], rel = p => [p[0]-at[0], p[1]-at[1], p[2]-at[2]], depth = p => -dot(rel(p), n);
    const pt = p => { const q = rel(p), z = -dot(q, n); return [C.k*dot(q, r)/z, C.oy+C.k*dot(q, u)/z]; };
    const clip = (P, closed) => { const o = [], N = .08; P.forEach((p, i) => { const a = depth(p)-N; if (a >= 0) o.push(p); if (!closed && i === P.length-1) return; const q = P[(i+1)%P.length], b = depth(q)-N; if (a*b < 0) o.push(mix3(p, q, a/(a-b))); }); return o; };
    return {at, depth, pt, poly(b, P, cls) { const q = clip(P, true); if (q.length > 2) b.poly(q.map(pt), cls); }, line(b, P, cls) { const q = clip(P, false); if (q.length > 1) b.path(q.map(pt), cls); }, text(b, p, ...t) { if (depth(p) > .1) b.text(pt(p), ...t); }, dot(b, p, ...t) { if (depth(p) > .1) b.dot(pt(p), ...t); }};
  }
  const sheet = [[1, -W, TOP], [1, W, TOP], [1, W, 1], [1, -W, 1]];

  /* Eye, canvas and tiled floor in space */
  Fig.canvas3d = el => {
    const {stage, side} = frame(el); let C = {...SIDE}, n = 5, sel = [2, 2], t = 1, far = false, hits = [], run = 0;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const paint = b => {
      const K = camera(C), front = K.at[0] < 1, inEye = Math.hypot(...K.at) < .3, corner = (x, y, s) => { const m = lerp(1, 1/x, s); return [m*x, m*y, m]; }; hits = [];
      const tiles = (s, soft) => { for (let i = n-1; i >= 0; i--) for (let j = 0; j < 4; j++) { const x = 1+i, y = j-2, on = i === sel[0] && j === sel[1], P = [[x, y], [x, y+1], [x+1, y+1], [x+1, y]].map(p => corner(...p, s)); K.poly(b, P, (on ? 'f-r' : (i+j)%2 ? 'f-b' : 'f-y')+(soft ? ' a5' : '')); if (P.every(p => K.depth(p) > .08)) hits.push([P.map(K.pt), [i, j]]); } };
      const R = [[0, 0], [0, 1], [1, 1], [1, 0]].map(([p, q]) => [1+sel[0]+p, sel[1]-2+q]);
      const floor = () => { if (far) for (let y = -2; y <= 2; y++) K.line(b, [[1, y, 1], [400, y, 1]], 'soft'); tiles(0, true); };
      const beyond = () => { if (t > 0 && t < 1) tiles(t); if (!inEye) R.forEach(([x, y]) => K.line(b, [[1, y/x, 1/x], [x, y, 1]], 'orange w2')); };
      const canvas = () => { K.poly(b, sheet, 'f-w a5'); K.poly(b, sheet, 'ink'); if (far) for (let y = -2; y <= 2; y++) K.line(b, [[1, y, 1], [1, 0, 0]], 'soft'); if (t === 1) tiles(1); K.line(b, [[1, -W, 0], [1, W, 0]], 'purple'); if (far) K.dot(b, [1, 0, 0], 'dk', 6); };
      const near = () => { if (inEye) return; R.forEach(([x, y]) => K.line(b, [[0, 0, 0], [1, y/x, 1/x]], 'orange w2')); K.line(b, [[0, 0, 0], [0, 0, 1]], 'soft dsh'); K.dot(b, [0, 0, 0], 'dk', 7); };
      if (front) { floor(); beyond(); canvas(); near(); } else { near(); canvas(); floor(); beyond(); }
      if (C.el < 75) { K.text(b, [1, inEye ? -1.7 : W, 0], 'horizon', inEye ? 0 : 34, inEye ? -13 : 0); if (far) K.text(b, [1, 0, 0], 'V', 0, -18); } K.text(b, C.el > 75 ? [1, -W, 0] : [1, -W, TOP], 'canvas', C.el > 75 ? 0 : 26, C.el > 75 ? 18 : -13);
      if (!inEye) { K.text(b, [0, 0, 0], 'E', -16, -10); K.text(b, [1+n, 0, 1], 'floor', 0, C.el > 75 ? -14 : 20); }
    };
    const b = new Board(stage, {view: [-3.6, -2.3, 3.6, 2.3], label: 'Picture in space: an eye, a canvas standing in front of it, and a tiled floor behind the canvas. Lines of sight carry one tile to the canvas. Arrow keys turn the picture.', paint}), s = b.svg;
    // turning and choosing a tile
    s.tabIndex = 0; s.style.cursor = 'grab'; s.style.touchAction = 'pan-y'; let last = null, moved = 0;
    const loose = () => { cancelAnimationFrame(run); if (C.d < 3 || C.el > 80) { go(SIDE, -1); return false; } press(vs, -1); return true; };
    const turn = (x, y) => { C.az -= x; C.el = clamp(C.el+y, 4, 80); b.update(); };
    s.addEventListener('pointerdown', e => { last = [e.clientX, e.clientY]; moved = 0; s.setPointerCapture(e.pointerId); });
    s.addEventListener('pointermove', e => { if (!last) return; const x = e.clientX-last[0], y = e.clientY-last[1]; moved += Math.abs(x)+Math.abs(y); if (moved < 5) return; last = [e.clientX, e.clientY]; if (loose()) turn(x*.35, y*.35); else last = null; });
    s.addEventListener('pointerup', e => { if (last && moved < 5) { const p = b.pick(e), k = hits.findLast(([Q]) => Q.reduce((c, a, i) => { const q = Q[(i+3)%4]; return (a[1] > p[1]) !== (q[1] > p[1]) && p[0] < (q[0]-a[0])*(p[1]-a[1])/(q[1]-a[1])+a[0] ? !c : c; }, false)); if (k) { sel = k[1]; ri.value = sel[0]+1; show(); b.update(); } } last = null; });
    s.addEventListener('pointercancel', () => last = null);
    s.addEventListener('keydown', e => { const m = {ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, 5], ArrowDown: [0, -5]}[e.key]; if (m) { e.preventDefault(); if (loose()) turn(...m); } });
    const go = (to, i) => { cancelAnimationFrame(run); press(vs, i); const from = {...C}, az = to.az+360*Math.round((from.az-to.az)/360); from.k /= from.d; const T = {...to, az, k: to.k/to.d}, t0 = performance.now(), f = now => { const q = calm ? 1 : clamp((now-t0)/1300, 0, 1), e = q*q*(3-2*q); for (const k in T) C[k] = lerp(from[k], T[k], e); C.k *= C.d; if (q === 1) Object.assign(C, to); b.update(); if (q < 1 && !b.dead) run = requestAnimationFrame(f); }; f(t0); };
    const vs = buttons(side, [['3D view', () => go(SIDE, 0)], ['From the painter’s eye', () => go(EYE, 1)], ['From above', () => go(ABOVE, 2)]]); press(vs, 0);
    let play = 0; const stop = () => { cancelAnimationFrame(play); play = 0; pb.textContent = 'Play'; };
    const ti = slider(side, 'Slide the tiles along the lines of sight, from floor to canvas', 0, 1, t, .005, v => { stop(); t = v; b.update(); });
    const [pb, xb] = buttons(side, [['Play', () => { if (play) return stop(); if (calm) { t = t < 1 ? 1 : 0; ti.value = t; return b.update(); } pb.textContent = 'Stop'; const t0 = performance.now(), a = t >= 1 ? 0 : t, f = now => { t = Math.min(1, a+Math.max(0, now-t0)/3500); ti.value = t; b.update(); if (t < 1 && !b.dead) play = requestAnimationFrame(f); else stop(); }; play = requestAnimationFrame(f); }], ['Extend the lines', x => { far = !far; x.setAttribute('aria-pressed', far); b.update(); }]]); xb.setAttribute('aria-pressed', false);
    slider(side, 'Length of the floor', 2, 16, n, 1, v => { n = v; ri.max = n; sel[0] = Math.min(sel[0], n-1); ri.value = sel[0]+1; show(); b.update(); });
    const ri = slider(side, 'Row of the orange tile', 1, n, sel[0]+1, 1, v => { sel[0] = v-1; show(); b.update(); });
    const o = out(side), show = () => { const x = sel[0]+1; o.innerHTML = row('Edges on the floor', `${vr('x')} = ${x} and ${x+1}`) + row('Their pictures', `${vr('u')} = ${frac(x)} and ${frac(x+1)}`, 'orange') + row('Painted lengths', `${frac(x)} and ${frac(x+1)}`, 'orange'); }; show();
    note(side, 'Drag the picture to turn it. Click a tile to follow it.');
    const d = b.destroy.bind(b); return {destroy() { cancelAnimationFrame(run); cancelAnimationFrame(play); d(); }};
  };

  /* Dürer's woodcut with the geometry drawn on top */
  Fig.durer = el => {
    el.classList.add('print');
    const box = h(`<div class="print-pic"><img src="media/art/durer-lute.jpg" width="998" height="710" alt="Old woodcut. A lute lies on a table. One man holds the end of a string on the lute. The string runs through an upright wooden frame to a hook on the wall. A second man sits at the frame. A dotted drawing of the lute hangs on a door of the frame."><svg viewBox="0 0 998 710" aria-hidden="true"><path class="p-frame" d="M692 180L738 174V452L692 414Z"/><path class="p-line" d="M127 372L982 213"/><circle class="p-dot" cx="127" cy="372" r="9"/><circle class="p-dot" cx="715" cy="263" r="9"/><circle class="p-eye" cx="982" cy="213" r="11"/><g><text x="990" y="180" class="end">the “eye”</text><text x="700" y="156">canvas</text><text x="400" y="292">line of sight</text><text x="190" y="428">point of the lute</text></g></svg></div>`);
    const btn = h('<button type="button" class="btn" aria-pressed="true">Show the geometry</button>'), wrap = h('<div class="btns"></div>'); wrap.append(btn); btn.addEventListener('click', () => btn.setAttribute('aria-pressed', !box.classList.toggle('plain')));
    el.prepend(box, wrap); return {destroy() {}};
  };

  /* Why u = 1/x and v = y/x */
  const still = {...SIDE, k: 6.1, oy: 0};
  const scene = f => b => { const K = camera(still); K.poly(b, [[1, -2, 1], [6, -2, 1], [6, 2, 1], [1, 2, 1]], 'f-y a3'); f(b, K); K.line(b, [[1, -W, 0], [1, W, 0]], 'purple'); K.dot(b, [0, 0, 0], 'dk', 6); K.text(b, [0, 0, 0], 'E', -16, -8); K.text(b, [1, W, 0], 'horizon', 34, 0); };
  Object.assign(window.PROOFS ||= {}, {
    canvas: {view: [-3, -1.9, 3, 1.9], steps: [
      ['<strong>Lines stay straight.</strong> Take a straight line on the floor (green). Together with the eye {E}, it lies in one plane (orange). This plane cuts the canvas in a straight line. That is the picture of the green line.', scene((b, K) => { const A = [1.7, 1.5, 1], B = [5.4, -1.2, 1], c = p => [1, p[1]/p[0], 1/p[0]]; K.line(b, [A, B], 'yel'); K.poly(b, [c(A), c(B), B, A], 'f-r a3'); K.poly(b, sheet, 'f-w a5'); K.poly(b, sheet, 'ink'); K.poly(b, [[0, 0, 0], c(A), c(B)], 'f-r a5'); K.line(b, [[0, 0, 0], A], 'soft'); K.line(b, [[0, 0, 0], B], 'soft'); K.line(b, [c(A), c(B)], 'orange'); [A, B].forEach(p => K.dot(b, p, 'dy')); [A, B].forEach(p => K.dot(b, c(p), 'dr')); })],
      ['<strong>How far below the horizon?</strong> Look from the side. The eye is 1 above the floor, and the canvas is 1 in front of the eye. The point {P} is at distance {x}. The small and the large right triangle are similar. So {u} ÷ 1 = 1 ÷ {x}, and <strong>{u} = 1/{x}</strong>.', b => { const E = [-2.3, 1], F = [-.8, 1], G = [-.8, -.5], P = [2.2, -.5], T = [2.2, 1], Q = [-.8, .5]; b.poly([E, T, P], 'f-b a3'); b.poly([E, F, Q], 'f-r'); b.line([-2.3, -.5], [2.7, -.5], 'yel'); b.line(E, T, 'thin dsh'); b.line(T, P, 'thin dsh'); b.line(E, P); b.line(F, G); b.line(F, Q, 'orange'); b.dot(E); b.dot(P, 'dy'); b.dot(Q, 'dr'); b.text(E, 'E', -16, -6); b.text(P, 'P', 4, 22); b.text(Q, 'u', 18, -19); b.text([2.2, .25], '1', 16, 0); b.text([0, 1.42], 'x', 0, -13); b.line([-2.3, 1.42], [2.2, 1.42], 'soft'); b.text([-1.55, 1], '1', 0, -13); b.text(G, 'canvas', 0, 20); }],
      ['<strong>How far to the side?</strong> Now look from above. The point {P} is at distance {x}, and it is {y} to the right of the middle. Again two right triangles are similar. So {v} ÷ 1 = {y} ÷ {x}, and <strong>{v} = {y}/{x}</strong>.', b => { const E = [-2.3, .9], P = [2.2, -.9], T = [2.2, .9], F = [-.8, .9], Q = [-.8, .3]; b.poly([E, T, P], 'f-b a3'); b.poly([E, F, Q], 'f-r'); b.line(E, T, 'thin dsh'); b.line([-.8, 1.15], [-.8, -1.4]); b.line(E, P); b.line(T, P, 'purple'); b.line(F, Q, 'orange'); b.dot(E); b.dot(P, 'dy'); b.dot(Q, 'dr'); b.text(E, 'E', -16, -6); b.text(P, 'P', 4, 22); b.text([-.8, .6], 'v', 16, 4); b.text(mixp(T, P), 'y', 16, 0); b.line([-2.3, 1.32], [2.2, 1.32], 'soft'); b.text([.4, 1.32], 'x', 0, -13); b.text([-1.55, .9], '1', 0, -14); b.text([-.8, -1.4], 'canvas', 0, 18); }],
      ['<strong>Which lines meet?</strong> This is the canvas. A floor line that runs straight ahead has a fixed {y}. On the canvas, {v} = {y} · {u}. When {u} gets close to 0, so does {v}. So all these lines run to the same point {V} on the horizon. A cross line has a fixed {x}. On the canvas it is at the fixed height {u} = 1/{x}. So the cross lines stay parallel.', b => { const p = (v, u) => [v*1.25, 1.1-u*2.5]; for (const y of [-2, -1, 0, 1, 2]) b.line(p(y, 1), p(0, 0), 'yel'); [1, 2, 3, 4, 5].forEach(x => { b.line(p(-2/x, 1/x), p(2/x, 1/x), 'orange'); if (x < 4) b.text(p(2/x, 1/x), x === 1 ? 'u = 1' : 'u = 1/' + x, x === 1 ? -26 : 34, x === 1 ? 18 : 2); }); b.line(p(-2.3, 0), p(2.3, 0), 'purple'); b.dot(p(0, 0), 'dk', 6); b.text(p(0, 0), 'V', 0, -18); b.text(p(-1.7, 0), 'horizon', 0, -14); }]
    ]}
  });
  function mixp(a, b) { return [(a[0]+b[0])/2, (a[1]+b[1])/2]; }
}
