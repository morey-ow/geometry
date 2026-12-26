/* Figures for Unit 4, Parallels and Pythagoras */
{
  const P2 = Plane, {Board, D, add, mul, sub, mix, mid, at, dist, meet, ang, unit, perp, rot, fat, foot, dir, crs, area, circum} = P2, {frame, out, note, slider, buttons, press, row, vr, num, steps} = UI, deg = r => r/D;
  const cen = P => mul(add(add(P.A, P.B), P.C), 1/3), ease = v => v*v*(3-2*v);
  // corner name pushed away from the middle of the triangle
  const names = (b, P, k = 22) => { const c = cen(P); for (const n of 'ABC') b.name(P[n], n, c, k); };

  /* One parallel, or more? */
  Fig.oneparallel = el => {
    const {stage, side} = frame(el); let t = 9; const P = [-1, 1.6], y = -1.8;
    const b = new Board(stage, {view: [-9, -4, 9, 4], label: 'A line and a second line through the point P', paint: b => { const u = at(P, 1, t*D), X = meet(P, u, [0, y], [1, y]); b.full([0, y], [1, y], 'ink'); if (t) b.full(P, add(P, [1, 0]), 'soft dsh'); b.full(P, u, t ? 'orange' : 'purple'); if (X && Math.abs(X[0]) < 9) b.dot(X, 'dr', 7); b.dot(P, 'dy', 8); b.text(P, 'P', 0, -24); b.text([-7.6, y], 'ℓ', 0, 20); }});
    slider(side, 'Turn the line through <var>P</var>', -45, 45, t, 1, v => { t = v; show(); b.update(); }); const o = out(side), show = () => { const X = t ? Math.abs(3.4/Math.tan(t*D)) : 0; o.innerHTML = row('Angle with the dashed line', t + '°') + row('Meets ' + vr('ℓ'), t ? num(X, 1) + ' units away' : 'never', t ? 'orange' : 'purple') + `<p>${t ? 'Tilted by even a tiny angle, this line meets <var>ℓ</var> somewhere. That is what the parallel axiom promises.' : 'The one and only parallel through <var>P</var>.'}</p>`; }; show(); return b;
  };

  /* Angle sum */
  Fig.sum180 = el => {
    const {stage, side} = frame(el), P = {A: [-.9, 1.7], B: [-3.6, -1.9], C: [2.9, -1.9]}; let s = 0, stop = () => {};
    const b = new Board(stage, {view: [-5.4, -3.2, 5.4, 3.4], label: 'A triangle with a line through A parallel to BC', moved: () => show(), paint: b => {
      const {A, B, C} = P, d = sub(C, B); b.poly([A, B, C], 'f-w'); b.full(A, add(A, d), 'soft dsh');
      const turn = (p, q, r, v, M, c) => { const t = Math.PI*ease(s)*(c === 'f-y' ? 1 : -1), R = x => rot(x, M, t); if (s > 0) b.poly([R(A), R(B), R(C)], 'thin a3'); b.angle(R(p), R(v), R(r), c, 38); };
      b.angle(B, A, C, 'f-r', 38); b.angle(A, B, C, 'f-y', 38); b.angle(A, C, B, 'f-b', 38); if (s > 0) { turn(A, B, C, B, mid(A, B), 'f-y'); turn(A, C, B, C, mid(A, C), 'f-b'); } b.path([A, B, C, A], 'ink'); names(b, P); if (s > 0) { b.dot(mid(A, B)); b.dot(mid(A, C)); } }});
    b.points(P, ['A', 'B', 'C'], {ok: P => fat(P) && P.C[0]-P.B[0] > 1 && P.A[1] < 2.4 && Math.min(P.B[1], P.C[1]) > -2.4 && crs(sub(P.C, P.B), sub(P.A, P.B)) > 0, color: 'ink'});
    const sl = slider(side, 'Turn copies of the triangle', 0, 1, 0, .01, v => { stop(); s = v; b.update(); }); buttons(side, [['Bring the angles together', () => { stop(); stop = Geo.tween(1800, v => { s = v; sl.value = v; b.update(); }); }]]);
    const o = out(side), show = () => { const {A, B, C} = P; o.innerHTML = row(`Angle ${vr('B')}`, num(deg(ang(A, B, C)), 1) + '°', 'green') + row(`Angle ${vr('A')}`, num(deg(ang(B, A, C)), 1) + '°', 'orange') + row(`Angle ${vr('C')}`, num(deg(ang(A, C, B)), 1) + '°', 'purple') + row('Sum', '180.0°', 'big'); }; show(); return {destroy() { stop(); b.destroy(); }};
  };

  /* Polygons */
  Fig.polygon = el => {
    const {stage, side} = frame(el); let n = 6; const cs = ['f-r', 'f-y', 'f-b'];
    const b = new Board(stage, {view: [-4, -3.8, 4, 3.8], label: 'A regular polygon cut into triangles from one vertex', paint: b => { const p = Array.from({length: n}, (_, i) => at([0, 0], 3.3, (90+360*i/n)*D)); for (let i = 1; i < n-1; i++) b.poly([p[0], p[i], p[i+1]], cs[(i-1)%3] + ' wedge'); b.poly(p, 'ink'); b.dot(p[0]); }});
    slider(side, 'Number of sides', 3, 14, n, 1, v => { n = v; show(); b.update(); }); const o = out(side), show = () => { o.innerHTML = row('Sides, ' + vr('n'), n) + row('Triangles, ' + vr('n') + ' − 2', n-2) + row('Angle sum', (n-2)*180 + '°', 'big') + row('Each angle, if regular', num((n-2)*180/n, 1) + '°'); }; show(); return b;
  };

  /* Midsegment */
  Fig.midsegment = el => {
    const {stage, side} = frame(el), P = {A: [-1, 2.5], B: [-3.8, -2], C: [2.6, -2]}; let s = 0;
    const b = new Board(stage, {view: [-5, -3.2, 5, 3.8], label: 'A triangle with the segment joining two midpoints', moved: () => show(), paint: b => { const {A, B, C} = P, M = mid(A, B), N = mid(A, C), R = x => rot(x, N, Math.PI*s), F = sub(mul(N, 2), M); b.poly([M, B, C, N], 'f-w'); if (s === 1) b.poly([M, B, C, F], 'f-y a5'); b.poly([A, M, N], 'f-r a3'); if (s > 0) b.poly([R(A), R(M), R(N)], 'f-r a5 edge'); b.path([A, B, C, A], 'ink'); b.line(M, N, 'orange'); b.line(B, C, 'purple'); b.dot(M); b.dot(N); b.name(M, 'M', cen(P), 20); b.name(N, 'N', M, 20); if (s === 1) { b.dot(F); b.name(F, 'F', N, 20); } names(b, P); }});
    b.points(P, ['A', 'B', 'C'], {ok: fat, color: 'ink'}); slider(side, 'Turn the small triangle around <var>N</var>', 0, 1, 0, .01, v => { s = v; b.update(); });
    const o = out(side), show = () => { const x = dist(P.B, P.C); o.innerHTML = row(vr('MN'), num(x/2), 'orange') + row(vr('BC'), num(x), 'purple') + '<p>After a half turn, the small triangle completes a parallelogram.</p>'; }; show(); return b;
  };

  /* Parallel to one side: equal ratios, by area */
  Fig.splitter = el => {
    const {stage, side} = frame(el), P = {A: [-.8, 2.7], B: [-3.8, -2.2], C: [3.4, -2.2]}; let t = .6, k = 0;
    const b = new Board(stage, {view: [-5, -3.4, 5, 3.9], label: 'A triangle cut by a line parallel to its base', moved: () => show(), paint: b => { const {A, B, C} = P, E = mix(A, B, t), F = mix(A, C, t); b.poly([A, B, C], 'f-w'); b.poly([A, E, F], 'f-r a5'); if (k === 1) b.poly([E, F, B], 'f-y a5'); if (k === 2) b.poly([E, F, C], 'f-b a5'); b.path([A, B, C, A], 'ink'); b.line(E, F, 'orange'); names(b, P); b.name(E, 'D', cen(P), 22); b.name(F, 'E', cen(P), 22); }});
    b.points(P, ['A', 'B', 'C'], {ok: fat, color: 'ink'}); b.handle({name: 'D', get: () => mix(P.A, P.B, t), set: p => t = P2.clamp(P2.param(p, P.A, P.B), .1, .92)});
    steps(side, ['Ratios', 'Triangle DEB', 'Triangle DEC'], i => { k = i; b.update(); }); const o = out(side), show = () => { const {A, B, C} = P, E = mix(A, B, t), F = mix(A, C, t); o.innerHTML = row(vr('AD') + ' ÷ ' + vr('DB'), num(dist(A, E)/dist(E, B), 3)) + row(vr('AE') + ' ÷ ' + vr('EC'), num(dist(A, F)/dist(F, C), 3)) + row('Area ' + vr('DEB'), num(area(E, F, B)), 'green') + row('Area ' + vr('DEC'), num(area(E, F, C)), 'purple') + row(vr('DE') + ' ÷ ' + vr('BC'), num(t, 3), 'orange'); }; show(); return b;
  };

  /* Pythagoras by moving four triangles */
  Fig.pythmove = el => {
    const {stage, side} = frame(el); let a = 3, s = 0, stop = () => {}; const S = 7;
    const b = new Board(stage, {view: [-1, -1, 8, 8], label: 'Four equal right triangles in a square', paint: b => { const c = S-a, sq = [[0, 0], [S, 0], [S, S], [0, S]]; b.poly(sq, 'f-w');
      // start: triangles in the corners, legs a and c; end: two rectangles
      if (s === 0) b.poly([[a, 0], [S, a], [c, S], [0, c]], 'f-r'); if (s === 1) { b.poly([[0, 0], [a, 0], [a, a], [0, a]], 'f-b'); b.poly([[a, a], [S, a], [S, S], [a, S]], 'f-b'); }
      // each triangle and the shift that brings it to its new place
      const T = [[[[0, 0], [a, 0], [0, c]], [0, a]], [[[S, 0], [S, a], [a, 0]], [0, 0]], [[[S, S], [c, S], [S, a]], [-c, 0]], [[[0, S], [0, c], [c, S]], [a, -c]]];
      for (const [t, d] of T) b.poly(t.map(p => add(p, mul(d, ease(s)))), 'f-y edge');
      b.poly(sq, 'ink'); if (s === 0) { b.text([S/2, S/2], 'c²', 0, 0, 'dark'); } if (s === 1) { b.text([a/2, a/2], 'a²', 0, 0, 'dark'); b.text([a+c/2, a+c/2], 'b²', 0, 0, 'dark'); } }});
    slider(side, 'Change the triangle', 1.2, 5.8, a, .1, v => { a = v; show(); b.update(); });
    const bs = buttons(side, [['Slide the triangles', () => { stop(); const f = s > .5 ? 1 : 0; stop = Geo.tween(1500, v => { s = v === 1 ? 1-f : f+(1-2*f)*v; show(); b.update(); }); }]]); const n = note(side), o = out(side);
    const show = () => { const c = S-a; n.innerHTML = s === 1 ? 'The same four triangles in the same big square. What is left over is now two squares, <var>a</var>² and <var>b</var>².' : 'Four copies of the triangle leave a tilted square of side <var>c</var> uncovered.'; o.innerHTML = row('<var>a</var>² + <var>b</var>²', num(a*a) + ' + ' + num(c*c) + ' = ' + num(a*a+c*c), 'purple') + row('<var>c</var>²', num(a*a+c*c), 'orange'); }; show(); return {destroy() { stop(); b.destroy(); }};
  };

  /* Euclid's proof: slide, turn, slide */
  Fig.euclid47 = el => {
    const {stage, side} = frame(el), c = 4; let t = 62, s = 0, stop = () => {};
    const b = new Board(stage, {view: [-4.6, -4.6, 8.6, 6.4], label: 'A right triangle with squares on its sides. The small squares turn into parts of the large square', paint: b => {
      const A = [0, 0], B = [c, 0], C = at([c/2, 0], c/2, (180-t)*D), H = [C[0], 0]; b.poly([A, B, [c, -c], [0, -c]], 'f-w edge');
      const move = (O, X, sg, col, e) => { const L = dist(O, C), n = mul(unit(perp(sub(C, O))), L*sg), sq = [O, add(O, n), add(C, n), C]; b.poly(sq, 'soft dsh'); let q; const k = s >= 3 ? 3 : Math.floor(s), f = s-k;
        if (k === 0) q = [O, add(O, n), add(mix(C, X, f), n), mix(C, X, f)]; else if (k === 1) q = [O, add(O, n), add(X, n), X].map(p => rot(p, O, -sg*90*f*D)); else { const g = k === 3 ? 1 : f, w = mix(C, H, g); q = [O, w, add(w, [0, -c]), add(O, [0, -c])]; } b.poly(q, col + ' wedge'); };
      move(A, B, 1, 'f-r a8'); move(B, A, -1, 'f-b a8'); b.poly([A, B, C], 'f-y edge'); if (s >= 2) b.line(H, [H[0], -c], 'thin dsh'); b.name(C, 'C', [c/2, 0], 20); b.text(A, 'A', -16, 4); b.text(B, 'B', 16, 4); }});
    const T = ['Squares on the two short sides.', '<strong>Slide.</strong> Each square leans over. Base and height stay the same, so the area does too.', '<strong>Turn.</strong> A quarter turn around the corner. The slanted side is now a side of the big square.', '<strong>Slide again.</strong> Same base, same height. The two pieces fill the big square exactly.'];
    const bs = steps(side, ['Squares', 'Slide', 'Turn', 'Slide again'], i => { stop(); const a = s; n.innerHTML = T[i]; stop = Geo.tween(700+600*Math.abs(i-a), v => { s = v === 1 ? i : a+(i-a)*v; sl.value = s; b.update(); }); }); const n = note(side, T[0]);
    const sl = slider(side, 'Move by hand', 0, 3, 0, .01, v => { stop(); s = v; const i = Math.ceil(v-1e-9); press(bs, i); n.innerHTML = T[i]; b.update(); }); slider(side, 'Change the triangle', 30, 150, t, 1, v => { t = v; b.update(); }); return {destroy() { stop(); b.destroy(); }};
  };

  /* Inscribed angles */
  Fig.inscribed = el => {
    const {stage, side} = frame(el); let a = 205, c = 335, p = 100; const R = 3, X = t => at([0, 0], R, t*D);
    const b = new Board(stage, {view: [-4.2, -4, 4.2, 4], label: 'A circle with an inscribed angle and the angle at the center', moved: () => show(), paint: b => { const A = X(a), B = X(c), P = X(p), O = [0, 0]; b.circle(O, R, 'f-w'); b.arc(O, R, a*D, (a+((c-a)%360+360)%360)*D, 'yel'); b.circle(O, R, 'thin'); const w = arcOf(); if (w < 180) b.angle(A, O, B, 'f-y', 32); else if (w === 180) b.poly(Array.from({length: 31}, (_, i) => at(O, 32/b.s, (a+w*i/30)*D)), 'f-y'); else b.poly([O, ...Array.from({length: 31}, (_, i) => at(O, 32/b.s, (a+w*i/30)*D))], 'f-y'); b.angle(A, P, B, 'f-r', 38); b.path([A, P, B], 'ink'); b.path([A, O, B], 'thin'); b.dot(O); b.text(O, 'O', 0, -20); b.name(A, 'A', O, 22); b.name(B, 'B', O, 22); b.name(P, 'P', O, 22); }});
    const arcOf = () => ((c-a)%360+360)%360, on = q => Math.round(deg(dir(q))), H = (n, g, s, color) => b.handle({name: n, color, get: () => X(g()), set: q => { const old = [a, c, p]; s(on(q)); const w = arcOf(), z = ((p-a)%360+360)%360; if (w < 20 || w > 300 || z < w+8 || z > 352) [a, c, p] = old; }});
    H('A', () => a, v => a = v, 'ink'); H('B', () => c, v => c = v, 'ink'); H('P', () => p, v => p = v);
    buttons(side, [['Make AB a diameter', () => { a = 180; c = 360; p = 65; show(); b.update(); }], ['Start again', () => { a = 205; c = 335; p = 100; show(); b.update(); }]]);
    const o = out(side), show = () => { const w = arcOf(); o.innerHTML = row('Angle at the center', w + '°', 'green') + row(`Angle at ${vr('P')}`, num(deg(ang(X(a), X(p), X(c))), 1) + '°', 'orange') + `<p>${w === 180 ? '<strong><var>AB</var> is a diameter.</strong> The angle at <var>P</var> is a right angle, wherever <var>P</var> is.' : 'Drag <var>P</var>. Its angle does not change, and it is half the angle at the center.'}</p>`; }; show(); return b;
  };

  /* Circumcircle */
  Fig.circumcircle = el => {
    const {stage, side} = frame(el), P = {A: [-1.2, 2.3], B: [-2.7, -1.6], C: [2.6, -1.3]};
    const b = new Board(stage, {view: [-5, -4, 5, 4], label: 'A triangle with perpendicular bisectors and its circumcircle', moved: () => show(), paint: b => { const {A, B, C} = P, O = circum(A, B, C); b.circle(O, dist(O, A), 'orange'); b.poly([A, B, C], 'f-y a5'); for (const [p, q, n] of [[A, B, 1], [B, C, 2], [C, A, 3]]) { const m = mid(p, q); b.full(m, add(m, perp(sub(p, q))), 'soft dsh'); b.ticks(mix(p, q, 0), m, n); b.ticks(m, q, n); } b.path([A, B, C, A], 'ink'); for (const p of [A, B, C]) b.line(O, p, 'purple'); b.dot(O); b.text(O, 'O', 14, 16); names(b, P); }});
    b.points(P, ['A', 'B', 'C'], {ok: P => fat(P) && Math.min(ang(P.B, P.A, P.C), ang(P.A, P.B, P.C), ang(P.A, P.C, P.B)) > .3, color: 'ink'}); const o = out(side), show = () => { const {A, B, C} = P, O = circum(A, B, C), m = Math.max(ang(B, A, C), ang(A, B, C), ang(A, C, B)); o.innerHTML = row(vr('OA') + ' = ' + vr('OB') + ' = ' + vr('OC'), num(dist(O, A)), 'purple') + `<p>${m > 1.58 ? 'The triangle has an angle above 90°, so <var>O</var> lies outside it.' : m < 1.56 ? 'All angles are below 90°, so <var>O</var> lies inside.' : 'A right angle: <var>O</var> is the midpoint of the longest side.'}</p>`; }; show(); return b;
  };
}
