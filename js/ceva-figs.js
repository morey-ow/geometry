/* Figures for Unit 6, Ceva, Menelaus and the nine-point circle */
{
  const P2 = Plane, {Board, D, add, mul, sub, mix, mid, at, dist, meet, ang, unit, perp, fat, foot, param, crs, dot, area, circum, clamp} = P2, {frame, out, note, slider, buttons, press, row, vr, num, steps} = UI, deg = r => r/D;
  const cen = P => mul(add(add(P.A, P.B), P.C), 1/3), names = (b, P, k = 22) => { const c = cen(P); for (const n of 'ABC') b.name(P[n], n, c, k); };
  const ratio = t => t/(1-t); // signed ratio XT : TY for T = X + t(Y - X)
  const sg = x => !isFinite(x) || Math.abs(x) > 1e4 ? 'very large' : num(x);

  /* Signed ratio on a line */
  Fig.signed = el => {
    const {stage, side} = frame(el); let d = 2; const Bx = 0, Cx = 6;
    const b = new Board(stage, {view: [-7, -4.2, 13, 4], label: 'A number line with B at 0, C at 6 and a movable point D', moved: () => show(), paint: b => { b.full([0, 0], [1, 0], 'ink'); for (let i = -7; i <= 13; i++) { b.line([i, -.12], [i, .12], 'thin'); if (i % 2 === 0) b.text([i, 0], String(i).replace('-', '−'), 0, 22, 'lt'); } b.line([Bx, .28], [d, .28], 'orange'); b.line([d, .5], [Cx, .5], 'purple'); b.dot([0, 0]); b.dot([6, 0]); b.text([0, 0], 'B', 0, -44); b.text([6, 0], 'C', 0, -44); b.text([d, 0], 'D', 0, 46); }});
    b.handle({name: 'D', color: 'green', get: () => [d, 0], set: p => d = clamp(Math.round(p[0]*4)/4, -6.5, 12.5)}); const o = out(side);
    const show = () => { const x = d-Bx, y = Cx-d; o.innerHTML = row(vr('BD') + ' = ' + vr('D') + ' − ' + vr('B'), num(x), 'orange') + row(vr('DC') + ' = ' + vr('C') + ' − ' + vr('D'), num(y), 'purple') + row(vr('BD') + ' ÷ ' + vr('DC'), y ? num(x/y) : 'not defined', 'big') + `<p>${!y ? '<var>D</var> may not be at <var>C</var>.' : x*y > 0 ? '<var>D</var> is between <var>B</var> and <var>C</var>: positive.' : !x ? '<var>D</var> is at <var>B</var>.' : '<var>D</var> is outside the segment: negative.'}</p>`; }; show(); return b;
  };

  /* Ceva */
  Fig.ceva = (el, o = {}) => {
    const {stage, side} = frame(el), P = {A: [-.6, 3], B: [-3.8, -2.4], C: [3.8, -2.4]}, t = {D: .42, E: .5, F: .3}, S = {D: 'BC', E: 'CA', F: 'AB'}; let k = o.areas ? 1 : 0;
    const X = n => mix(P[S[n][0]], P[S[n][1]], t[n]), lock = () => { const r = 1/(ratio(t.D)*ratio(t.E)); t.F = r/(1+r); }; if (o.areas) lock();
    const b = new Board(stage, {view: [-5, -3.6, 5, 4.2], label: 'A triangle with lines from each vertex to the opposite side', moved: () => show(), paint: b => { const {A, B, C} = P, [d, e, f] = ['D', 'E', 'F'].map(X), Q = meet(A, d, B, e); b.poly([A, B, C], 'f-w'); if (k) { b.poly([A, B, Q], 'f-r a5'); b.poly([A, C, Q], 'f-b a5'); } else { const q = [meet(A, d, B, e), meet(B, e, C, f), meet(C, f, A, d)]; if (area(...q) > 1e-4) b.poly(q, 'f-y edge'); } b.path([A, B, C, A], 'ink'); b.line(A, d, 'orange'); b.line(B, e, 'purple'); b.line(C, f, 'thin'); if (k || Math.abs(prod()-1) < .004) { b.dot(Q, 'dy', 7); b.text(Q, 'P', 16, -14); } names(b, P); for (const n of 'DEF') b.name(X(n), n, cen(P), 24); }});
    const prod = () => ratio(t.D)*ratio(t.E)*ratio(t.F); b.points(P, ['A', 'B', 'C'], {ok: fat, color: 'ink'});
    for (const n of 'DEF') b.handle({name: n, show: () => !(k && n === 'F'), get: () => X(n), set: p => { t[n] = clamp(param(p, P[S[n][0]], P[S[n][1]]), .08, .92); if (k) lock(); }});
    if (!o.areas) buttons(side, [['Move F so that they meet', () => { lock(); show(); b.update(); }]]); const r = out(side);
    const show = () => { if (k) { const Q = meet(P.A, X('D'), P.B, X('E')), x = area(P.A, P.B, Q), y = area(P.A, P.C, Q); r.innerHTML = row(vr('BD') + ' ÷ ' + vr('DC'), num(ratio(t.D))) + row('Area ' + vr('ABP'), num(x), 'orange') + row('Area ' + vr('ACP'), num(y), 'purple') + row('Orange area ÷ purple area', num(x/y)) + '<p>Drag <var>D</var> and <var>E</var>.</p>'; return; }
      const p = prod(); r.innerHTML = row(vr('AF') + ' ÷ ' + vr('FB'), num(ratio(t.F))) + row(vr('BD') + ' ÷ ' + vr('DC'), num(ratio(t.D))) + row(vr('CE') + ' ÷ ' + vr('EA'), num(ratio(t.E))) + row('Product', num(p, 3), 'big') + `<p>${Math.abs(p-1) < .004 ? '<strong>The product is 1, and the three lines meet in one point.</strong>' : 'The lines miss one another and leave a small green triangle.'}</p>`; }; show(); return b;
  };

  /* Stewart's theorem: both sides of the formula while everything moves */
  Fig.stewart = el => {
    const {stage, side} = frame(el), P = {A: [-.8, 3], B: [-3.8, -2.2], C: [3.8, -2.2]}; let t = .35; const X = () => mix(P.B, P.C, t);
    const b = new Board(stage, {view: [-5, -3.6, 5, 4.2], label: 'A triangle with a line from A to a point D on the side BC', moved: () => show(), paint: b => { const {A, B, C} = P, d = X(), g = cen(P), by = (p, q, s, k = 16) => { const m = mid(p, q), u = unit(sub(m, g)); b.text(m, s, u[0]*k, -u[1]*k); }; b.poly([A, B, d], 'f-y a5'); b.poly([A, d, C], 'f-b a3'); b.path([A, B, C, A], 'ink'); b.line(B, d, 'yel'); b.line(d, C, 'purple'); b.line(A, d, 'orange'); names(b, P); b.name(d, 'D', A, 24); by(A, B, 'c'); by(A, C, 'b'); by(B, d, 'm'); by(d, C, 'n'); b.text(mid(A, d), 'd', 13, -4); }});
    b.points(P, ['A', 'B', 'C'], {ok: fat, color: 'ink'}); b.handle({name: 'D', get: X, set: p => t = clamp(param(p, P.B, P.C), .06, .94)});
    buttons(side, [['Midpoint', () => { t = .5; show(); b.update(); }], ['Angle bisector', () => { const c = dist(P.A, P.B); t = c/(c+dist(P.A, P.C)); show(); b.update(); }]]); const r = out(side);
    const show = () => { const D0 = X(), c = dist(P.A, P.B), q = dist(P.A, P.C), m = dist(P.B, D0), n = dist(D0, P.C), d = dist(P.A, D0); r.innerHTML = row(`${vr('b')}, ${vr('c')}`, `${num(q)}, ${num(c)}`) + row(vr('m'), num(m), 'green') + row(vr('n'), num(n), 'purple') + row(vr('d'), num(d), 'orange') + row(`${vr('b')}²${vr('m')} + ${vr('c')}²${vr('n')}`, num(q*q*m+c*c*n), 'big') + row(`${vr('a')}(${vr('d')}² + ${vr('mn')})`, num((m+n)*(d*d+m*n)), 'big'); }; show(); return b;
  };

  /* Medians, bisectors, altitudes */
  Fig.centers = el => {
    const {stage, side} = frame(el), P = {A: [-1.2, 2.5], B: [-3.4, -1.8], C: [3.2, -1.8]}; let k = 0; const all = [['A', 'B', 'C'], ['B', 'C', 'A'], ['C', 'A', 'B']];
    const hit = ([v, x, y]) => { const V = P[v], a = P[x], c = P[y]; return k === 0 ? mid(a, c) : k === 1 ? mix(a, c, dist(V, a)/(dist(V, a)+dist(V, c))) : foot(V, a, c); };
    const b = new Board(stage, {view: [-5, -4, 5, 4], label: 'A triangle with three special lines', moved: () => show(), paint: b => { const {A, B, C} = P, h = all.map(hit), Q = meet(A, h[0], B, h[1]); b.poly([A, B, C], 'f-w'); if (k === 2) for (const [v, x, y] of all) b.full(P[x], P[y], 'soft dsh'); if (k === 1) { const f = foot(Q, B, C); b.circle(Q, dist(Q, f), 'f-y a5'); } b.path([A, B, C, A], 'ink'); all.forEach((q, i) => { const c = ['orange', 'purple', 'ink'][i]; b.full(P[q[0]], h[i], 'soft dsh'); b.line(P[q[0]], h[i], c); if (k === 2) b.angle(P[q[0]], h[i], dist(P[q[1]], h[i]) > dist(P[q[2]], h[i]) ? P[q[1]] : P[q[2]], 'thin', 16); if (k === 0) { b.ticks(P[q[1]], h[i], i+1); b.ticks(h[i], P[q[2]], i+1); } b.dot(h[i]); }); b.dot(Q, 'dy', 8); names(b, P); }});
    b.points(P, ['A', 'B', 'C'], {ok: fat, color: 'ink'}); steps(side, ['Medians', 'Angle bisectors', 'Altitudes'], i => { k = i; show(); b.update(); }); const o = out(side);
    const show = () => { const w = all.map((q, i) => { const H = hit(q); return ratio(param(H, P[q[1]], P[q[2]])); }); o.innerHTML = row(vr('AF') + ' ÷ ' + vr('FB'), sg(w[2])) + row(vr('BD') + ' ÷ ' + vr('DC'), sg(w[0])) + row(vr('CE') + ' ÷ ' + vr('EA'), sg(w[1])) + row('Product', w.every(x => Math.abs(x) < 1e4 && Math.abs(x) > 1e-4) ? num(w[0]*w[1]*w[2]) : '1.00', 'big') + `<p>${['The medians meet at the <strong>centroid</strong>, the balance point.', 'The angle bisectors meet at the <strong>incenter</strong>, the center of the circle that touches all three sides.', 'The altitudes meet at the <strong>orthocenter</strong>. Make an angle larger than 90° and it moves outside the triangle.'][k]}</p>`; }; show(); return b;
  };

  /* Menelaus */
  Fig.menelaus = (el, o = {}) => {
    const {stage, side} = frame(el), P = {A: [-.8, 2.7], B: [-3.4, -1.6], C: [1.8, -1.6]}, L = {U: [-4, 1.35], V: [4.2, -1.95]}; let k = o.k || 0;
    const X = (p, q) => meet(P[p], P[q], L.U, L.V);
    const b = new Board(stage, {view: [-5.4, -3.6, 6.2, 4], label: 'A triangle and a line that crosses its three side lines', moved: () => show(), paint: b => { const {A, B, C} = P; b.poly([A, B, C], 'f-w'); for (const [p, q] of ['BC', 'CA', 'AB']) b.full(P[p], P[q], 'soft dsh'); b.path([A, B, C, A], 'ink'); b.full(L.U, L.V, 'orange');
      if (k) for (const n of 'ABC') { const f = foot(P[n], L.U, L.V); b.line(P[n], f, 'purple'); b.angle(P[n], f, sub(f, sub(L.V, L.U)), 'thin', 13); b.text(mid(P[n], f), n.toLowerCase(), 14, 0); } for (const [n, p, q] of [['D', 'B', 'C'], ['E', 'C', 'A'], ['F', 'A', 'B']]) { const x = X(p, q); if (x) { b.dot(x, 'dy', 8); b.text(x, n, 0, -20); } } names(b, P); }});
    const ok = () => ['BC', 'CA', 'AB'].every(([p, q]) => Math.abs(crs(sub(P[q], P[p]), sub(L.V, L.U))) > .4) && 'ABC'.split('').every(n => dist(P[n], foot(P[n], L.U, L.V)) > .12) && dist(L.U, L.V) > 2; b.points(P, ['A', 'B', 'C'], {ok: P => fat(P) && ok(), color: 'ink'}); b.points(L, ['U', 'V'], {ok});
    if (!o.k) steps(side, ['Ratios', 'Why?'], i => { k = i; show(); b.update(); }); const r = out(side);
    const show = () => { const f = (p, q) => ratio(param(X(p, q), P[p], P[q])), a = f('A', 'B'), d = f('B', 'C'), c = f('C', 'A'), h = n => crs(sub(L.V, L.U), sub(P[n], L.U))/dist(L.U, L.V), g = (u, v) => `${num(h(u))} ÷ ${h(v) < 0 ? '(' + num(h(v)) + ')' : num(h(v))}`;
      r.innerHTML = k ? row('Heights ' + ['a', 'b', 'c'].map(vr).join(', '), ['A', 'B', 'C'].map(n => num(h(n))).join(', '), 'purple') + row(vr('AF') + ' ÷ ' + vr('FB') + ' = −' + vr('a') + ' ÷ ' + vr('b'), num(a)) + row(vr('BD') + ' ÷ ' + vr('DC') + ' = −' + vr('b') + ' ÷ ' + vr('c'), num(d)) + row(vr('CE') + ' ÷ ' + vr('EA') + ' = −' + vr('c') + ' ÷ ' + vr('a'), num(c)) + row('Product', num(a*d*c, 3), 'big') + '<p>Heights are positive on one side of the orange line and negative on the other.</p>'
        : row(vr('AF') + ' ÷ ' + vr('FB'), num(a)) + row(vr('BD') + ' ÷ ' + vr('DC'), num(d)) + row(vr('CE') + ' ÷ ' + vr('EA'), num(c)) + row('Product', num(a*d*c, 3), 'big') + '<p>Drag the orange points to move the line, or drag the vertices.</p>'; }; show(); return b;
  };

  /* Nine-point circle */
  Fig.nine = (el, o = {}) => {
    const {stage, side} = frame(el), P = {A: [-1, 3.2], B: [-3.7, -2.3], C: [3.5, -2.3]}; let k = o.k ?? 0, euler = false;
    const b = new Board(stage, {view: [-5.2, -4, 5.2, 4.4], label: 'A triangle with nine special points on one circle', moved: () => show(), paint: b => { const {A, B, C} = P, O = circum(A, B, C), H = sub(add(add(A, B), C), mul(O, 2)), N = mid(O, H), M = [mid(B, C), mid(C, A), mid(A, B)], F = [foot(A, B, C), foot(B, C, A), foot(C, A, B)], K = [mid(H, A), mid(H, B), mid(H, C)], R = dist(N, M[0]); b.poly([A, B, C], 'f-w'); if (k === 4 || k === 0) b.circle(N, R, 'f-y a5');
      if (k === 1) b.poly([M[2], M[1], K[2], K[1]], 'f-r a5 edge'); if (k === 2) { b.poly([M[2], M[1], K[2], K[1]], 'f-r a3'); b.poly([M[0], M[1], K[0], K[1]], 'f-b a5 edge'); b.line(M[1], K[1], 'bold'); } if (k === 3) { b.line(M[0], K[0], 'bold'); b.line(M[0], F[0], 'orange'); b.line(F[0], K[0], 'orange'); b.angle(M[0], F[0], K[0], 'f-r', 24); }
      b.path([A, B, C, A], 'ink'); [A, B, C].forEach((p, i) => b.line(p, dist(p, F[i]) > dist(p, H) ? F[i] : H, 'soft')); if (k > 1 || k === 0) b.circle(N, R, k === 0 || k === 4 ? 'orange' : 'soft'); if (euler) { b.circle(O, dist(O, A), 'soft dsh'); b.full(O, H, 'purple'); const G = cen(P); b.dot(G, 'db', 6); b.text(G, 'G', 14, -14); b.dot(O, 'db', 6); b.text(O, 'O', 14, 14); b.dot(N, 'db', 6); }
      b.dot(H, 'dk', 5); b.text(H, 'H', 15, -13); M.forEach(p => b.dot(p, 'dr', 7)); K.forEach(p => b.dot(p, 'db', 7)); if (k === 0 || k > 2) F.forEach(p => b.dot(p, 'dy', 7)); names(b, P, 24); }});
    b.points(P, ['A', 'B', 'C'], {ok: P => fat(P) && 'ABC'.split('').every((n, i) => Math.abs(ang(P['BCA'[i]], P[n], P['CAB'[i]])-Math.PI/2) > .05), color: 'ink'});
    const T = ['Orange: midpoints of the sides. Green: feet of the altitudes. Purple: midpoints between <var>H</var> and the vertices. Drag the vertices.', 'Two orange midpoints and two purple points form a rectangle. Its sides are parallel to <var>BC</var> and to the altitude from <var>A</var>.', 'A second rectangle shares a diagonal (bold) with the first. So both lie on the circle with this diagonal as diameter.', 'The bold line is also a diameter. The foot of the altitude sees it at a right angle, so it is on the circle too.', 'All nine points are on one circle.'];
    steps(side, ['Nine points', 'Rectangle 1', 'Rectangle 2', 'Feet', 'Circle'], i => { k = i; n.innerHTML = T[i]; b.update(); }, k); const n = note(side, T[k]);
    buttons(side, [['Show the Euler line', x => { euler = !euler; x.setAttribute('aria-pressed', euler); show(); b.update(); }]]); const r = out(side), show = () => { const {A, B, C} = P, O = circum(A, B, C); r.innerHTML = row('Radius of the nine-point circle', num(dist(O, A)/2), 'orange') + row('Radius of the circumcircle', num(dist(O, A))) + (euler ? '<p>Purple line: <var>O</var> (circumcenter), <var>G</var> (centroid), <var>H</var> (orthocenter) and the center of the nine-point circle are all on it.</p>' : ''); }; show(); return b;
  };
}
