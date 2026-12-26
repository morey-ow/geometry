/* Figures and proofs for the optional sections on motions: mirrors (Unit 4), complex numbers (Unit 5b) and the half-plane (Unit 9) */
{
  const P2 = Plane, {Board, D, add, sub, mul, unit, dist, mid, mix, at, dir, rot, foot, perp, len} = P2, {frame, out, slider, buttons, press, row, vr, num} = UI, {grid, arrow} = GRID, O = [0, 0];
  const refl = (p, a, b) => sub(mul(foot(p, a, b), 2), p), times = (z, w) => [z[0]*w[0]-z[1]*w[1], z[0]*w[1]+z[1]*w[0]];

  /* Two mirrors, one after the other */
  Fig.mirrors = (el, o = {}) => {
    const {stage, side} = frame(el), L = [[0, 0], [1.25, 0], [1.25, .4], [.45, .4], [.45, 1.7], [0, 1.7]].map(p => mul(p, .72)), Q0 = [.68, .72]; let par = !!o.parallel, t = 40, gap = 1.6, F = [3, -1.5], F2 = [-2.6, -.6];
    const lines = () => par ? [[[-1.2, -9], [-1.2, 9]], [[-1.2+gap, -9], [-1.2+gap, 9]]] : [[at(O, -9, 0), at(O, 9, 0)], [at(O, -9, t*D), at(O, 9, t*D)]];
    const b = new Board(stage, {view: [-5, -4, 5, 4], label: 'A figure reflected in two mirrors, one after the other', paint: b => {
      const [m, n] = lines(), A = L.map(p => add(p, par ? F2 : F)), B = A.map(p => refl(p, ...m)), C = B.map(p => refl(p, ...n));
      if (par) b.line(A[0], C[0], 'soft dsh'); else { const r = len(A[0]), a = dir(A[0]); b.arc(O, r, a, a+2*t*D, 'soft dsh'); }
      b.path(m, 'ink'); b.path(n, 'ink'); b.poly(A, 'f-y edge'); b.poly(B, 'f-w edge0'); b.poly(C, 'f-r edge');
      const q = add(Q0, par ? F2 : F), q2 = refl(q, ...m); b.text(q, '1', 0, 0); b.text(q2, '2', 0, 0); b.text(refl(q2, ...n), '3', 0, 0); if (!par) b.dot(O);
    }});
    b.handle({name: 'the figure', color: 'green', get: () => par ? F2 : F, set: p => { if (par) F2 = p; else if (len(p) > .3) F = p; }});
    const bs = buttons(side, [['Crossing mirrors', () => set(false)], ['Parallel mirrors', () => set(true)]]);
    const s1 = slider(side, 'Angle between the mirrors', 5, 90, t, 1, v => { t = v; show(); b.update(); }), s2 = slider(side, 'Gap between the mirrors', .2, 2.4, gap, .1, v => { gap = v; show(); b.update(); }), r = out(side);
    const show = () => { s1.parentElement.hidden = par; s2.parentElement.hidden = !par; r.innerHTML = par ? row('Gap between the mirrors', num(gap, 1)) + row('Slide from 1 to 3', num(2*gap, 1), 'big') : row('Angle between the mirrors', t + '°') + row('Turn from 1 to 3', 2*t + '°', 'big'); }, set = x => { par = x; press(bs, +x); show(); b.update(); };
    set(par); return b;
  };



  /* Multiplying complex numbers */
  Fig.cmul = (el, o = {}) => {
    const {stage, side} = frame(el); let z = o.z || [2, 1], w = o.w || [1, 1];
    const b = new Board(stage, {view: [-4.6, -3.4, 4.6, 4.4], label: 'Two complex numbers and their product', moved: () => show(), paint: b => { const p = times(z, w), a = dir(z), c = dir(w); grid(b); b.poly([O, [1, 0], w], 'f-b a5'); b.poly([O, z, p], 'f-y a5'); arrow(b, O, z, 'orange', 'f-r'); arrow(b, O, w, 'purple', 'f-b'); arrow(b, O, p, 'yel', 'f-y'); b.dot([1, 0], 'dk', 3.5); b.text([1, 0], '1', 4, 16); b.name(z, 'z', O, 20); b.name(w, 'w', O, 20); b.name(p, 'zw', O, 24); }});
    const lim = f => p => { p = p.map(x => Math.round(x*10)/10); if (len(p) > .3 && len(p) < 2.6) f(p); }; b.handle({name: 'z', get: () => z, set: lim(p => z = p)}); b.handle({name: 'w', color: 'purple', get: () => w, set: lim(p => w = p)});
    const cx = p => `${num(p[0], 1)} ${p[1] < 0 ? '−' : '+'} ${num(Math.abs(p[1]), 1)}<var>i</var>`, cy = p => { const x = Math.round(p[0]*100)/100, y = Math.round(p[1]*100)/100; return `${num(x)} ${y < 0 ? '−' : '+'} ${num(Math.abs(y))}<var>i</var>`; }, an = p => { const t = dir(p)/D; return num(t < -.05 ? t+360 : t, 1) + '°'; };
    buttons(side, [['w = i', () => { w = [0, 1]; show(); b.update(); }], ['w = 2', () => { w = [2, 0]; show(); b.update(); }], ['w = −1', () => { w = [-1, 0]; show(); b.update(); }]]); const r = out(side);
    const show = () => { const p = times(z, w); r.innerHTML = row(vr('z'), cx(z), 'orange') + row(vr('w'), cx(w), 'purple') + row(vr('zw'), cy(p), 'green') + row('Lengths', `${num(len(z))} · ${num(len(w))} = ${num(len(p))}`) + row('Angles', `${an(z)}, ${an(w)}, ${an(p)}`); }; show(); return b;
  };


  /* The upper half-plane */
  const geo = (A, B) => { if (Math.abs(A[0]-B[0]) < 1e-3) return {pts: [A, B], up: true}; const c = (dot2(B)-dot2(A))/(2*(B[0]-A[0])), r = Math.hypot(A[0]-c, A[1]), s = Math.atan2(A[1], A[0]-c), t = Math.atan2(B[1], B[0]-c); return {c, r, pts: Array.from({length: 61}, (_, i) => at([c, 0], r, s+(t-s)*i/60))}; }, dot2 = p => p[0]*p[0]+p[1]*p[1];
  const hd = (A, B) => Math.acosh(1+(dist(A, B)**2)/(2*A[1]*B[1])), flat = (A, B) => { const k = B[1]/A[1]; return Math.abs(k-1) < 1e-6 ? dist(A, B)/A[1] : dist(A, B)*Math.log(k)/(B[1]-A[1]); };
  Fig.halfplane = el => {
    const {stage, side} = frame(el); let A = [-3, 1.2], B = [2.4, 2], stop = () => {};
    const b = new Board(stage, {view: [-5, -.5, 5, 6], label: 'The upper half-plane with two points and the line through them', moved: () => { stop(); show(); }, paint: b => { b.poly([[-20, 0], [20, 0], [20, 20], [-20, 20]], 'f-sea'); const g = geo(A, B); if (g.up) b.line([A[0], 0], [A[0], 20], 'wht'); else b.arc([g.c, 0], g.r, 0, Math.PI, 'wht'); b.line(A, B, 'orange dsh'); b.path(g.pts, 'yel'); b.line([-20, 0], [20, 0], 'ink'); b.text(A, 'A', -18, -8, 'on'); b.text(B, 'B', 18, -8, 'on'); b.text([-4.2, 0], 'edge', 0, 12, 'lt'); }});
    const set = f => p => { const q = [p[0], Math.max(.12, p[1])]; f(q); }; b.handle({name: 'A', color: 'green', get: () => A, set: set(p => { if (dist(p, B) > .15) A = p; })}); b.handle({name: 'B', color: 'green', get: () => B, set: set(p => { if (dist(p, A) > .15) B = p; })});
    const zoom = k => { stop(); const a = A, c = B; stop = Geo.tween(900, u => { const f = k**u; A = mul(a, f); B = mul(c, f); show(); b.update(); }); };
    buttons(side, [['Shrink to half', () => { if (Math.min(A[1], B[1]) > .16) zoom(.5); }], ['Double', () => { if (Math.max(A[1], B[1]) < 2.9 && Math.max(Math.abs(A[0]), Math.abs(B[0])) < 2.45) zoom(2); }], ['One above the other', () => { stop(); A = [0, 1]; B = [0, 4]; show(); b.update(); }]]); const r = out(side);
    const show = () => { r.innerHTML = row('Heights', `${num(A[1])} and ${num(B[1])}`) + row('Green path (hyperbolic line)', num(hd(A, B), 3), 'green') + row('Orange path (looks straight)', num(flat(A, B), 3), 'orange') + '<p>Shrink or double the picture. The heights change, but the distance does not.</p>'; }; show(); return b;
  };

}
