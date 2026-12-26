/* Figures for Unit 3, Neutral geometry */
{
  const P2 = Plane, {Board, D, add, mul, sub, mix, mid, at, dist, meet, ang, unit, perp, rot, fat, foot, dir, crs} = P2, {frame, out, note, slider, buttons, press, row, vr, num, steps} = UI, deg = r => r/D;
  const START = {A: [-.8, 2.6], B: [-3.4, -2], C: [3.2, -2]}, cen = P => mul(add(add(P.A, P.B), P.C), 1/3);

  /* The ruler axiom */
  Fig.ruler = el => {
    const {stage, side} = frame(el); let a = -2, c = 3, shift = 0, flip = 1; const u = unit([1, .28]), pt = t => mul(u, t);
    const b = new Board(stage, {view: [-6, -3, 6, 3], label: 'A line with a ruler and two points', paint: b => {
      b.full(pt(0), pt(1), 'ink'); for (let i = -6; i <= 6; i++) { const p = pt(i), n = mul(perp(u), .14); b.line(add(p, n), sub(p, n), 'thin'); b.text(p, String(flip*(i-shift)).replace('-', '−'), 6, 22, 'lt'); }
      b.line(pt(a), pt(c), 'orange'); b.text(pt(a), 'A', -4, -24); b.text(pt(c), 'B', -4, -24); }, moved: () => show()});
    const on = p => P2.clamp(P2.dot(p, u), -5.5, 5.5); b.handle({name: 'A', get: () => pt(a), set: p => a = on(p)}); b.handle({name: 'B', get: () => pt(c), set: p => c = on(p), color: 'purple'});
    slider(side, 'Slide the ruler', -4, 4, 0, 1, v => { shift = v; show(); b.update(); }); buttons(side, [['Turn the ruler around', () => { flip *= -1; show(); b.update(); }]]);
    const o = out(side), show = () => { const x = flip*(a-shift), y = flip*(c-shift); o.innerHTML = row(`${vr('A')} is at`, num(x, 1)) + row(`${vr('B')} is at`, num(y, 1)) + row(`${vr('AB')} = |${num(x, 1)} − ${y < 0 ? '('+num(y, 1)+')' : num(y, 1)}|`, num(Math.abs(x-y), 1), 'orange'); }; show(); return b;
  };

  /* Vertical angles */
  Fig.vertical = el => {
    const {stage, side} = frame(el), P = {A: [3.6, 1.6], B: [3.4, -1.9]};
    const b = new Board(stage, {view: [-5, -4, 5, 4], label: 'Two crossing lines', moved: () => show(), paint: b => {
      const O = [0, 0], a = P.A, c = P.B, a1 = mul(a, -1), c1 = mul(c, -1); b.angle(a, O, c, 'f-r', 46); b.angle(a1, O, c1, 'f-r', 46); b.angle(a, O, c1, 'f-y', 34); b.angle(a1, O, c, 'f-y', 34); b.full(O, a); b.full(O, c);
      const t = (x, y, s, k) => b.text(O, s, ...(d => [d[0]*k, -d[1]*k])(unit(add(unit(x), unit(y))))); t(a, c, 'α', 64); t(a1, c1, 'γ', 64); t(a, c1, 'β', 54); }});
    b.points(P, ['A', 'B'], {ok: P => { const t = ang(P.A, [0, 0], P.B); return Math.hypot(...P.A) > 1.5 && Math.hypot(...P.B) > 1.5 && t > .25 && t < Math.PI-.25; }});
    const o = out(side), show = () => { const t = deg(ang(P.A, [0, 0], P.B)); o.innerHTML = row(`${vr('α')} (orange)`, num(t, 1) + '°', 'orange') + row(`${vr('β')} (green)`, num(180-t, 1) + '°', 'green') + row(`${vr('γ')} (orange)`, num(t, 1) + '°', 'orange') + `<p>${vr('α')} + ${vr('β')} = 180° and ${vr('β')} + ${vr('γ')} = 180°, because each pair fills a straight line.</p>`; }; show(); return b;
  };

  /* Which three measurements are enough? */
  Fig.match = el => {
    const {stage, side} = frame(el), P = {A: [-4.6, -1.6], B: [-.6, -1.6], C: [-3.2, 1.9]}; let k = 0, w = 0;
    const T = [['SAS', 'AB, angle A, AC', [1, 0, 1], [1, 0, 0]], ['SSS', 'AB, BC, CA', [1, 1, 1], [0, 0, 0]], ['ASA', 'angle A, AB, angle B', [1, 0, 0], [1, 1, 0]], ['AAS', 'angle A, angle B, BC', [0, 1, 0], [1, 1, 0]], ['SSA', 'AB, BC, angle A', [1, 1, 0], [1, 0, 0]], ['AAA', 'the three angles', [0, 0, 0], [1, 1, 1]]];
    const parts = (b, Q, S, A) => { const e = [['A', 'B'], ['B', 'C'], ['C', 'A']]; b.poly([Q.A, Q.B, Q.C], 'f-w'); ['A', 'B', 'C'].forEach((n, i) => A[i] && b.angle(Q['BCA'[i]], Q[n], Q['CAB'[i]], ['f-r', 'f-y', 'f-b'][i], 26)); e.forEach(([x, y], i) => b.line(Q[x], Q[y], S[i] ? 'bold' : 'soft')); const c = cen(Q); for (const n of 'ABC') b.name(Q[n], n, c, 20); };
    const b = new Board(stage, {view: [-5.6, -3.2, 6.6, 3.2], label: 'A triangle and a second triangle that shares three measurements with it', moved: () => show(), paint: b => {
      const [, , S, A] = T[k]; parts(b, P, S, A); const mv = p => [p[0]+6.1, p[1]]; let Q = {A: mv(P.A), B: mv(P.B), C: mv(P.C)};
      if (k === 5) { const s = 1-.55*w; Q = Object.fromEntries('ABC'.split('').map(n => [n, add(Q.A, mul(sub(Q[n], Q.A), s))])); }
      if (k === 4 && w > .5) { const f = foot(Q.B, Q.A, Q.C), c2 = sub(mul(f, 2), Q.C); if (P2.dot(sub(c2, Q.A), sub(Q.C, Q.A)) > .05) Q.C = c2; }
      b.line([.55, -3], [.55, 3], 'soft dsh'); parts(b, Q, S, A); }});
    b.points(P, ['A', 'B', 'C'], {ok: P => fat(P) && Math.max(P.A[0], P.B[0], P.C[0]) < 0});
    const n0 = steps(side, T.map(t => t[0]), i => { k = i; w = 0; sl.value = 0; if (i === 4) Object.assign(P, {A: [-4.6, -1.6], B: [-2, 1.7], C: [-.4, -1.6]}); show(); b.update(); });
    const o = note(side), sl = slider(side, 'Look for a different second triangle', 0, 1, 0, .01, v => { w = v; show(); b.update(); }), r = note(side);
    const show = () => { o.innerHTML = `Both triangles share <strong>${T[k][1]}</strong>. These parts are drawn bold or colored.`; let two = false; if (k === 4) { const f = foot(P.B, P.A, P.C), c2 = sub(mul(f, 2), P.C); two = P2.dot(sub(c2, P.A), sub(P.C, P.A)) > .05 && dist(c2, P.C) > .1; }
      r.innerHTML = k < 4 ? 'The slider changes nothing. These three parts fix the triangle, so the triangles are congruent.' : k === 4 ? (two ? 'Move the slider all the way. Side <var>BC</var> can swing to a second place. The two triangles share the three parts but are <strong>not congruent</strong>.' : 'For this shape there is only one triangle. Drag <var>C</var> farther along the line until a second one appears.') : 'On this flat page the angles do not fix the size. Neutral geometry alone cannot decide this one. Wait for Units 4 and 9.'; };
    show(); return b;
  };

  /* Isosceles triangle, turned over */
  Fig.isosceles = el => {
    const {stage, side} = frame(el); let h = 4.4, w = 2.2, t = 0, stop = () => {};
    const b = new Board(stage, {view: [-4.4, -3.4, 4.4, 3.6], label: 'An isosceles triangle turned over onto itself', moved: () => {}, paint: b => {
      const A = [0, h/2], B = [-w, -h/2], C = [w, -h/2], k = Math.cos(Math.PI*t), f = p => [p[0]*k, p[1]]; b.poly([A, B, C], 'f-w'); b.path([B, A, C, B], 'soft dsh');
      const [b1, c1] = [f(B), f(C)]; if (Math.abs(k) > .02) { b.poly([A, b1, c1], 'f-y a5'); b.angle(A, b1, c1, 'f-r', 30); b.angle(A, c1, b1, 'f-b', 30); } b.line(A, b1, 'orange'); b.line(A, c1, 'purple'); b.line(b1, c1, 'ink');
      b.text(A, 'A', 0, -20); b.name(b1, 'B', A, 22); b.name(c1, 'C', A, 22); if (t > .5) { b.text(B, '(B)', -24, -8, 'lt'); b.text(C, '(C)', 24, -8, 'lt'); } }});
    b.handle({name: 'A', get: () => [0, h/2], set: p => { h = P2.clamp(p[1]*2, 1.6, 6); }});
    const sl = slider(side, 'Turn the triangle over', 0, 1, 0, .01, v => { stop(); t = v; b.update(); });
    buttons(side, [['Turn it over', () => { stop(); const a = t > .5 ? 1 : 0; stop = Geo.tween(1500, v => { t = a+(1-2*a)*v; sl.value = t; b.update(); }); }]]);
    note(side, 'Compare triangle <var>ABC</var> with triangle <var>ACB</var>. Since <var>AB</var> = <var>AC</var>, the turned-over triangle fits exactly on the original. So angle <var>B</var> lands on angle <var>C</var>.'); return {destroy() { stop(); b.destroy(); }};
  };

  /* Exterior angle inequality */
  Fig.exterior = el => {
    const {stage, side} = frame(el), P = {A: [-1.6, 2.4], B: [-3.8, -1.6], C: [.6, -1.6]}; let k = 0;
    const b = new Board(stage, {view: [-5, -3.2, 5.4, 4], label: 'A triangle with an exterior angle at C', moved: () => show(), paint: b => {
      const {A, B, C} = P, X = add(C, mul(unit(sub(C, B)), 3.6)), M = mid(A, C), F = sub(mul(M, 2), B); b.poly([A, B, C], 'f-w'); b.angle(A, C, X, 'f-y', 44); b.angle(B, A, C, 'f-r', 30);
      if (k > 1) { b.poly([C, F, M], 'f-b a3'); b.poly([A, B, M], 'f-b a3'); b.angle(A, C, F, 'f-r', 30); } b.path([A, B, C, A], 'ink'); b.line(C, X); if (k > 0) { b.line(B, F, 'thin'); b.dot(M); b.dot(F); b.text(M, 'M', 4, -22); b.text(F, 'F', 14, -12); b.ticks(A, M, 1); b.ticks(M, C, 1); b.ticks(B, M, 2); b.ticks(M, F, 2); } if (k > 1) b.line(C, F, 'thin');
      b.text(A, 'A', -4, -22); b.text(B, 'B', -18, 8); b.text(C, 'C', 0, 24); b.text(X, 'X', 0, 24); }});
    b.points(P, ['A', 'B', 'C'], {ok: P => fat(P) && dist(P.B, P.C) > .8 && P.C[0] < 2.6 && crs(sub(P.C, P.B), sub(P.A, P.B)) > 0});
    const T = ['The exterior angle at <var>C</var> is green. Claim: it is larger than the orange angle at <var>A</var>.', 'Let <var>M</var> be the midpoint of <var>AC</var>. Extend <var>BM</var> by its own length to <var>F</var>.', 'The two purple triangles have two equal sides and equal vertical angles at <var>M</var>. By SAS they are congruent. So the orange angle at <var>A</var> equals the orange angle at <var>C</var>, and that one is only part of the green angle.'];
    steps(side, ['The claim', 'Extend', 'Compare'], i => { k = i; n.innerHTML = T[i]; b.update(); }); const n = note(side, T[0]), o = out(side), show = () => { const {A, B, C} = P; o.innerHTML = row(`Exterior angle at ${vr('C')}`, num(180-deg(ang(A, C, B)), 1) + '°', 'green') + row(`Angle ${vr('A')}`, num(deg(ang(B, A, C)), 1) + '°', 'orange') + row(`Angle ${vr('B')}`, num(deg(ang(A, B, C)), 1) + '°'); }; show(); return b;
  };

  /* Larger side, larger angle; and the shortest way to a line */
  Fig.sides = el => {
    const {stage, side} = frame(el), P = {A: [-1.6, 2.4], B: [-3.6, -2], C: [3.4, -2]};
    const b = new Board(stage, {view: [-5, -3.4, 5, 3.8], label: 'A triangle with sides and angles colored by size', moved: () => show(), paint: b => { const {A, B, C} = P; b.poly([A, B, C], 'f-w'); b.angle(B, A, C, 'f-r', 34); b.angle(A, B, C, 'f-y', 34); b.angle(A, C, B, 'f-b', 34); b.line(B, C, 'orange'); b.line(C, A, 'yel'); b.line(A, B, 'purple'); const c = cen(P); for (const n of 'ABC') b.name(P[n], n, c, 22); }});
    b.points(P, ['A', 'B', 'C'], {ok: fat, color: 'ink'}); const o = out(side);
    const show = () => { const {A, B, C} = P, L = [['BC', dist(B, C), ang(B, A, C), 'A', 'orange'], ['CA', dist(C, A), ang(A, B, C), 'B', 'green'], ['AB', dist(A, B), ang(A, C, B), 'C', 'purple']].sort((x, y) => y[1]-x[1]); o.innerHTML = '<p><strong>Sides, largest first</strong></p>' + L.map(x => row(`Side ${vr(x[0])}`, num(x[1], 1), x[4])).join('') + '<p><strong>Angles across from them</strong></p>' + L.map(x => row(`Angle ${vr(x[3])}`, num(deg(x[2]), 1) + '°', x[4])).join(''); }; show(); return b;
  };

  /* Equal alternate angles force parallels */
  Fig.alternate = el => {
    const {stage, side} = frame(el); let t = 38; const s = 64, A = [.9, 1.5], B = [-.9, -1.5];
    const b = new Board(stage, {view: [-9, -4, 9, 4], label: 'Two lines cut by a third, with alternate angles marked', paint: b => {
      const base = dir(sub(B, A)), u = at(A, 1, base-s*D), v = at(B, 1, base+Math.PI-t*D), X = meet(A, u, B, v), far = X && Math.abs(X[0]) < 9; if (far) b.poly([A, B, X], 'f-w'); b.angle(B, A, u, 'f-r', 34); b.angle(A, B, v, 'f-y', 34); b.full(A, B, 'ink'); b.full(A, u, 'purple'); b.full(B, v, 'purple');
      if (far) { b.dot(X, 'dr', 7); b.text(X, 'C', 0, 24); } b.dot(A); b.dot(B); b.text(A, 'A', 12, -18); b.text(B, 'B', -12, 22); }});
    slider(side, 'Green angle at <var>B</var>', 34, 94, t, 1, v => { t = v; show(); b.update(); }); const o = out(side);
    const show = () => { o.innerHTML = row(`Angle at ${vr('A')}`, s + '°', 'orange') + row(`Angle at ${vr('B')}`, t + '°', 'green') + `<p>${t === s ? '<strong>Equal.</strong> If the lines met at a point <var>C</var>, one marked angle would be an exterior angle of triangle <var>ABC</var> and the other a remote interior angle. They could not be equal. So the lines never meet.' : `The lines meet at <var>C</var>${Math.abs(t-s) < 16 ? ', off the page' : ''}. One marked angle is an exterior angle of triangle <var>ABC</var>, so it is the larger one.`}</p>`; }; show(); return b;
  };

  /* Angle sum at most 180: a triangle with the same angle sum and a smaller angle */
  Fig.legendre = el => {
    const {stage, side} = frame(el); let k = 0, half = false;
    // start triangle and each step: midpoint M of the side opposite the working angle, double AM to E
    const S0 = [[-3.6, -1.7], [2.2, -1.7], [-.6, 2.2]]; // working corner first
    const next = ([A, B, C]) => { const M = mid(B, C), E = sub(mul(M, 2), A), x = ang(B, A, M), y = ang(M, A, C); return x <= y ? {M, E, T: [A, E, B], old: C} : {M, E, T: [A, E, C], old: B}; };
    const tri = () => { let T = S0; for (let i = 0; i < k; i++) T = next(T).T; return T; };
    const b = new Board(stage, {view: [-4.4, -3, 13, 6], label: 'A triangle changed into another triangle with the same angle sum', paint: b => {
      const T = tri(), c = mul(add(add(...T.slice(0, 2)), T[2]), 1/3); if (half) { const n = next(T); b.poly([T[0], T[1], n.M], 'f-y a5'); b.poly([T[0], T[2], n.M], 'f-b a3'); b.poly([n.E, n.T[2], n.M], n.T[2] === T[1] ? 'f-b a3' : 'f-y a5'); b.path([T[0], n.E, n.T[2]], 'thin'); b.dot(n.M); b.text(n.M, 'M', 12, -14); b.dot(n.E); b.text(n.E, 'E', 14, -8); } else b.poly(T, 'f-w');
      b.angle(T[1], T[0], T[2], 'f-r', 44); b.path([...T, T[0]], 'ink'); b.text(T[0], 'A', -14, 14); }});
    buttons(side, [['Next step', () => { if (k >= 3 && half) return; if (half) { k++; half = false; } else half = true; show(); b.update(); }], ['Start again', () => { k = 0; half = false; show(); b.update(); }]]);
    const n = note(side), o = out(side), show = () => { const T = tri(), a = [0, 1, 2].map(i => deg(ang(T[(i+1)%3], T[i], T[(i+2)%3]))), m = next(T); n.innerHTML = half ? '<var>M</var> is the midpoint of the side across from <var>A</var>. Double <var>AM</var> to <var>E</var>. The small triangle at the far end is a copy of one half (SAS), so we can trade one for the other. The angle sum does not change.' : k ? 'A new triangle with the same angle sum. We kept the smaller part of the angle at <var>A</var>, so that angle is at most half of what it was.' : 'Start with any triangle. We will change it without changing its angle sum.';
      o.innerHTML = row(`Angle ${vr('A')}`, num(a[0], 1) + '°', 'orange') + row('The other two angles together', num(a[1]+a[2], 1) + '°') + row('Angle sum', num(a[0]+a[1]+a[2], 1) + '°', 'big'); }; show(); return b;
  };
}
