/* Figures for Unit 11: one drawing recipe for all three geometries.
   K is the curvature: 1 for the unit sphere, 0 for the flat plane, -1 for the hyperbolic plane.
   The map shows a point at distance d from the center at tan(sqrt(K) d/2)/sqrt(K); for K = 0 this is d/2. */
window.Curved = (() => {
  const E = 1e-7, T = (K, x) => K > E ? Math.tan(Math.sqrt(K)*x)/Math.sqrt(K) : K < -E ? Math.tanh(Math.sqrt(-K)*x)/Math.sqrt(-K) : x, A = (K, y) => K > E ? Math.atan(Math.sqrt(K)*y)/Math.sqrt(K) : K < -E ? Math.atanh(Math.min(Math.sqrt(-K)*y, 1-1e-12))/Math.sqrt(-K) : y;
  // move a to the center, and back again
  const to0 = (K, a, z) => { const n = [z[0]-a[0], z[1]-a[1]], d = [1+K*(a[0]*z[0]+a[1]*z[1]), K*(a[0]*z[1]-a[1]*z[0])], m = d[0]*d[0]+d[1]*d[1]; return [(n[0]*d[0]+n[1]*d[1])/m, (n[1]*d[0]-n[0]*d[1])/m]; }, from0 = (K, a, z) => to0(K, [-a[0], -a[1]], z);
  const dist = (K, a, b) => 2*A(K, Math.hypot(...to0(K, a, b))), seg = (K, a, b, n = 48) => { const w = to0(K, a, b), r = Math.hypot(...w), t = A(K, r); return Array.from({length: n+1}, (_, i) => { const k = T(K, t*i/n)/(r || 1); return from0(K, a, [w[0]*k, w[1]*k]); }); };
  const angle = (K, a, v, b) => { const x = to0(K, v, a), y = to0(K, v, b); return Math.atan2(Math.abs(x[0]*y[1]-x[1]*y[0]), x[0]*y[0]+x[1]*y[1]); };
  const circ = (K, r) => 2*Math.PI*(K > E ? Math.sin(Math.sqrt(K)*r)/Math.sqrt(K) : K < -E ? Math.sinh(Math.sqrt(-K)*r)/Math.sqrt(-K) : r);
  // corners of the equilateral triangle with side s around the center
  const equi = (K, s) => { let lo = 0, hi = K > E ? Math.PI/Math.sqrt(K)/2 : 12; const pt = R => [90, 210, 330].map(t => { const r = T(K, R/2); return [r*Math.cos(t*Math.PI/180), r*Math.sin(t*Math.PI/180)]; }); for (let i = 0; i < 60; i++) { const m = (lo+hi)/2, p = pt(m); dist(K, p[0], p[1]) < s ? lo = m : hi = m; } return pt(lo); };
  return {T, A, to0, from0, dist, seg, angle, circ, equi};
})();
{
  const C = Curved, {Board, D} = Plane, {h, frame, out, slider, buttons, steps, row, vr, num, press} = UI, V = [-1.12, -1.04, 1.12, 1.04];
  const sheet = (b, K, c = [0, 0], m = 1) => { // background and a net of equal steps, shifted by c, scaled by m
    const q = p => [c[0]+p[0]*m, c[1]+p[1]*m], edge = K < -1e-6 ? 1/Math.sqrt(-K) : 1e3; if (edge < 9) { b.circle(c, edge*m, 'f-sea'); b.circle(c, edge*m, 'ink'); } else if (m === 1) b.poly([[-9, -9], [9, -9], [9, 9], [-9, 9]], 'f-sea'); return q; };
  const net = (b, K) => { for (let i = 1; i <= 12; i++) { if (K > 0 && i*.25*Math.sqrt(K) >= 3) break; const r = C.T(K, i*.125); if (r > 0 && r < 3) b.circle([0, 0], r, 'wht w3'); } for (let i = 0; i < 6; i++) { const t = i*30*D, r = K < -1e-6 ? 1/Math.sqrt(-K) : 9; b.line([-r*Math.cos(t), -r*Math.sin(t)], [r*Math.cos(t), r*Math.sin(t)], 'wht w3'); } };

  /* Bend the world: a triangle with fixed sides */
  Fig.tworld = el => {
    const {stage, side} = frame(el); let K = 0, s = 1.8, stop = () => {};
    const b = new Board(stage, {view: V, label: 'An equilateral triangle in a world of changing curvature', paint: b => { sheet(b, K); net(b, K); const P = C.equi(K, s), e = [0, 1, 2].map(i => C.seg(K, P[i], P[(i+1)%3])); b.poly(e.flat(), 'f-r'); [0, 1, 2].forEach(i => { const v = P[i], x = e[i][5], y = e[(i+2)%3][43], a = Math.atan2(x[1]-v[1], x[0]-v[0]), d = C.angle(K, P[(i+1)%3], v, P[(i+2)%3]); const u = Math.atan2(-v[1], -v[0]); b.poly([v, ...Array.from({length: 17}, (_, j) => Plane.at(v, 24/b.s, u-d/2+d*j/16))], 'f-y'); }); e.forEach(x => b.path(x, 'wht')); P.forEach(p => b.dot(p, 'dy', 5)); }});
    const go = k => { stop(); const a = K; stop = Geo.tween(1100, u => { K = a+(k-a)*u; if (Math.abs(K) < 1e-3) K = 0; i.value = K; show(); b.update(); }); }; buttons(side, [['Hyperbolic', () => go(-1)], ['Flat', () => go(0)], ['Sphere', () => go(1)]]);
    const i = slider(side, 'Curvature ' + vr('K'), -1, 1, K, .05, v => { stop(); K = Math.abs(v) < 1e-6 ? 0 : v; show(); b.update(); }); slider(side, 'Length of each side', .3, 2, s, .05, v => { s = v; show(); b.update(); }); const o = out(side);
    const show = () => { const P = C.equi(K, s), a = C.angle(K, P[1], P[0], P[2])/D, S = 3*a; o.innerHTML = row('Curvature', num(K, 2)) + row('Each angle', num(a, 1) + '°') + row('Angle sum', num(S, 1) + '°', 'big') + `<div class="sum" role="img" aria-label="Angle sum on a scale from 0 to 360 degrees">${[0, 1, 2].map(i => `<i class="s${i}" style="width:${a/3.6}%"></i>`).join('')}<u style="left:50%"><span>180°</span></u></div>` + row('Area', num(Math.abs(K) < .004 ? Math.sqrt(3)/4*s*s : (S-180)*D/K, 3), 'orange'); }; show(); const d = b.destroy.bind(b); return {destroy() { stop(); d(); }};
  };

  /* The same circle in the three worlds */
  Fig.tcircles = el => {
    const {stage, side} = frame(el); let r = 1; const W = [[1, -2.6, 'Sphere'], [0, 0, 'Flat'], [-1, 2.6, 'Hyperbolic']];
    const b = new Board(stage, {view: [-4, -1.75, 4, 1.35], label: 'Circles with the same radius, unrolled to compare their circumferences', paint: b => { for (const [K, x, n] of W) { const R = r/2*.95, f = C.circ(K, r)/(2*Math.PI*r); b.circle([x, 0], R, 'f-y'); b.circle([x, 0], R, 'ink thin'); // the sheet has too little or too much edge: shown as an arc with the true length, at the same radius
        const q = R+.09, full = Math.min(f, 1); b.arc([x, 0], q, Math.PI/2, Math.PI/2-2*Math.PI*full, 'orange bold'); let left = f-1, k = 1; while (left > 1e-6 && k < 4) { const g = q+.1*k; b.arc([x, 0], g, Math.PI/2, Math.PI/2-2*Math.PI*Math.min(left, 1), 'orange bold'); left--; k++; } b.line([x, 0], [x, R], 'ink'); if (R*b.s > 34) b.text([x, 0], 'r', 11, -R*b.s/2, 'dark'); b.dot([x, 0], 'dk', 3.5); b.text([x, -1.5], n, 0, 0); } }});
    slider(side, 'Radius ' + vr('r'), .05, 2, r, .05, v => { r = v; show(); b.update(); }); const g = h('<div class="curve"></div>'); side.append(g); const o = out(side), show = () => { g.innerHTML = ratioCurves(r); o.innerHTML = W.map(([K, , n]) => row(n + ': ' + vr('C') + ' ÷ 2' + vr('r'), num(C.circ(K, r)/2/r, 4))).join(''); }; show(); return b;
  };

  /* Comparison table: guess, then uncover */
  Fig.ttable = el => {
    el.classList.add('ttab'); const Q = [['Line through two points', 'One, but infinitely many for opposite points', 'Exactly one', 'Exactly one'], ['Longest possible line', 'Closed, length 2π', 'Infinite', 'Infinite'], ['Do two different lines always meet?', 'Yes, twice', 'No, if they are parallel', 'No, and often they do not'], ['Side–angle–side works', 'Yes', 'Yes', 'Yes'], ['Exterior angle is larger than each far angle', 'Not always', 'Yes', 'Yes'], ['Largest area of a triangle', 'Less than 2π', 'No limit', 'Less than π'], ['Same angles, so congruent', 'Yes', 'No, only similar', 'Yes'], ['<var>a</var>² + <var>b</var>² = <var>c</var>² for right triangles', 'No, <var>c</var> is shorter', 'Yes', 'No, <var>c</var> is longer']], H = ['Sphere', 'Flat', 'Hyperbolic'];
    el.innerHTML = `<div class="scroll"><table><thead><tr><th></th>${H.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${Q.map(q => `<tr><th>${q[0]}</th>${q.slice(1).map((a, i) => `<td><button type="button" class="cell" aria-label="Show the answer for ${H[i].toLowerCase()}">?</button><span hidden>${a}</span></td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    const cells = [...el.querySelectorAll('.cell')], set = (c, v) => { c.hidden = v; c.nextElementSibling.hidden = !v; }; cells.forEach(c => c.addEventListener('click', () => set(c, true))); buttons(el, [['Show all', () => cells.forEach(c => set(c, true))], ['Hide all', () => cells.forEach(c => set(c, false))]]); return {destroy() {}};
  };
}
