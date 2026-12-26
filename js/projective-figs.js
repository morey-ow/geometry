/* Figures for Unit 10, Projective geometry */
{
  const P2 = Plane, {Board, D, add, sub, mul, mix, mid, meet, clamp, dist, param} = P2, {frame, out, note, slider, buttons, press, row, vr, num, steps} = UI;

  /* Railroad tracks in perspective */
  Fig.ptracks = el => {
    const {stage, side} = frame(el); let eye = 1.1, turn = 0, two = false; const F = 2.2, HZ = .75, N = .5, FAR = 4000;
    // camera at height `eye`; a ground point (x, z) after turning the head
    const cam = (x, z) => { const a = turn*D; return [x*Math.cos(a)-z*Math.sin(a), x*Math.sin(a)+z*Math.cos(a)]; }, scr = c => [F*c[0]/c[1], HZ-F*eye/c[1]];
    const strip = (p, q) => { let a = cam(...p), b = cam(...q); if (a[1] < N && b[1] < N) return null; if (a[1] < N) a = mix(a, b, (N-a[1])/(b[1]-a[1])); if (b[1] < N) b = mix(b, a, (N-b[1])/(a[1]-b[1])); return [scr(a), scr(b)]; };
    const track = (b, ang, off, cls) => { const d = [Math.sin(ang*D), Math.cos(ang*D)], n = [d[1], -d[0]], pt = (u, t) => [off+n[0]*u+d[0]*t, n[1]*u+d[1]*t]; for (let t = -12; t < 70; t += .8) { const s = strip(pt(-.75, t), pt(.75, t)); if (s) b.line(...s, 'wht soft'); } for (const u of [-.5, .5]) { const s = strip(pt(u, -12), pt(u, FAR)); if (s) b.line(...s, cls); } };
    const van = a => F*Math.tan((a-turn)*D);
    const b = new Board(stage, {view: [-3, -2, 3, 1.9], label: 'Railroad tracks in perspective, meeting on the horizon', paint: b => { b.poly([[-9, HZ], [9, HZ], [9, -9], [-9, -9]], 'f-sea'); if (two) track(b, 38, 1.2, 'yel'); track(b, 0, 0, 'orange'); b.line([-9, HZ], [9, HZ], 'ink'); for (const [a, c] of two ? [[0, 'dr'], [38, 'dy']] : [[0, 'dr']]) b.dot([van(a), HZ], c, 6); b.text([-2.4, HZ], 'horizon', 0, -14); }});
    slider(side, 'Height of your eyes', .4, 2.5, eye, .05, v => { eye = v; b.update(); }); slider(side, 'Turn your head', -20, 45, turn, 1, v => { turn = v; b.update(); }); buttons(side, [['Add a second track', x => { two = !two; x.setAttribute('aria-pressed', two); show(); b.update(); }]]); const n = note(side), show = () => n.innerHTML = two ? 'Each direction has its own meeting point. All meeting points lie on the horizon.' : 'On the ground the rails never meet. In the picture they meet on the horizon.'; show(); return b;
  };

  /* Drawing a tiled floor */
  Fig.pfloor = el => {
    const {stage, side} = frame(el); let st = 0, V = [.4, 2], W = [4.2, 2]; const n = 6, x0 = -3, w = 1, y0 = -2.2, HZ = 2, M = Array.from({length: n+1}, (_, i) => [x0+i*w, y0]);
    const b = new Board(stage, {view: [-4.8, -2.8, 4.8, 2.9], label: 'Drawing a tiled floor in perspective', paint: b => {
      const cr = M.map(m => meet(m, V, M[0], W)), rowAt = y => [meet(M[0], V, [0, y], [1, y]), meet(M[n], V, [0, y], [1, y])], ys = cr.map(p => p[1]);
      if (st >= 3) { const X = (i, y) => meet(M[i], V, [0, y], [1, y]); for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) b.poly([X(c, ys[r]), X(c+1, ys[r]), X(c+1, ys[r+1]), X(c, ys[r+1])], (r+c)%2 ? 'f-b' : 'f-y'); for (const y of ys) b.line(...rowAt(y), 'ink thin'); }
      b.line([-9, HZ], [9, HZ], 'ink'); b.text([-4, HZ], 'horizon', 0, -14); if (st >= 1) M.forEach(m => b.line(m, st >= 3 ? meet(m, V, [0, ys[n]], [1, ys[n]]) : V, 'ink thin'));
      if (st === 2 || st === 3) { b.line(M[0], W, 'orange'); cr.forEach(p => b.dot(p, 'dr')); } if (st === 4) for (let i = 0; i < n; i++) { const a = M[i], y = ys[n-i], e = meet(M[n], V, [0, y], [1, y]); b.line(a, W, 'orange dsh'); b.line(a, e, 'orange'); }
      b.line(M[0], M[n], 'ink bold'); M.forEach(m => b.dot(m)); if (st >= 1) b.text(V, 'V', 0, -20); if (st >= 2) b.text(W, 'W', 0, -20); }});
    b.handle({name: 'V', color: 'ink', show: () => st >= 1, get: () => V, set: p => { V = [clamp(p[0], -4.4, W[0]-1.2), HZ]; }}); b.handle({name: 'W', color: 'orange', show: () => st >= 2, get: () => W, set: p => { W = [clamp(p[0], V[0]+1.2, 4.6), HZ]; }});
    const T = ['Draw the horizon and the front edge of the floor. Mark equal steps on the front edge.', 'Join every mark to one point <var>V</var> on the horizon. These are the lines that run away from us.', 'Where do the cross lines go? Draw one diagonal of the floor. It goes to its own point <var>W</var> on the horizon.', 'The diagonal passes through a corner of one tile after another. Draw a cross line at each of these corners.', 'Check: the diagonals of all tiles are parallel on the real floor. In the picture they all go to <var>W</var>. Drag <var>V</var> and <var>W</var>.'];
    steps(side, ['1', '2', '3', '4', '5'], i => { st = i; no.innerHTML = T[i]; b.update(); }); const no = note(side, T[0]); return b;
  };

  /* A meeting point that runs to infinity */
  Fig.pmeet = el => {
    const {stage, side} = frame(el); let t = -30; const P = [0, 1.6], y = -1.4;
    const b = new Board(stage, {view: [-7, -3, 7, 3.6], label: 'A line turning through P and its meeting point with another line', paint: b => { b.line([-90, y], [90, y], 'purple bold'); const q = P2.at(P, 1, t*D); b.full(P, q, 'orange bold'); const X = Math.abs(t) < .01 ? null : [P[0]+(y-P[1])/Math.tan(t*D), y]; b.dot(P); b.text(P, 'P', 0, -20); b.text([-6.2, y], 'ℓ', 0, 20); if (X && Math.abs(X[0]) < 6.7) { b.dot(X, 'dy', 8); b.text(X, 'X', 0, 24); } else if (X) { const s = Math.sign(X[0]); b.poly([[s*6.7, y+.55], [s*6.1, y+.9], [s*6.1, y+.2]], 'f-y edge'); } }});
    const i = slider(side, 'Turn the orange line', -60, 60, t, .5, v => { t = v; stop(); show(); b.update(); }); let stop = () => {}; buttons(side, [['Play', () => { stop(); stop = Geo.tween(6000, u => { t = -40+80*u; i.value = t; show(); b.update(); }); }]]); const o = out(side);
    const show = () => { const x = Math.abs(t) < .01 ? null : (y-P[1])/Math.tan(t*D); o.innerHTML = row('Position of ' + vr('X'), x === null ? 'at infinity' : num(Math.abs(x), 1) + (x > 0 ? ' to the right' : ' to the left'), 'green') + `<p>${x === null ? 'The lines are parallel. In the ordinary plane, <var>X</var> is missing at this one moment.' : '<var>X</var> runs off on one side and comes back on the other.'}</p>`; }; show(); const d = b.destroy.bind(b); return {destroy() { stop(); d(); }};
  };

  /* Plane and sphere: every point of the plane becomes a direction from O */
  Fig.psphere = el => {
    const {stage, side} = frame(el); let th = 35, yaw = 28; const pit = 20*D, S = 2.3, X0 = .7;
    const pr = ([x, y, z]) => { const a = yaw*D, u = x*Math.cos(a)-y*Math.sin(a), v = x*Math.sin(a)+y*Math.cos(a); return [u*1.0, z*Math.cos(pit)+v*Math.sin(pit)]; }, un = p => { const k = Math.hypot(...p); return p.map(c => c/k); }, ln = (f, a, c, n = 60) => Array.from({length: n+1}, (_, i) => pr(f(a+(c-a)*i/n)));
    const b = new Board(stage, {view: [-2.7, -2.15, 2.7, 1.2], label: 'A plane under a sphere. Two parallel lines become two half circles that meet on the equator.', paint: b => {
      b.poly([[-S, -S, -1], [S, -S, -1], [S, S, -1], [-S, S, -1]].map(pr), 'f-sea'); for (const x of [-X0, X0]) b.line(pr([x, -S, -1]), pr([x, S, -1]), x < 0 ? 'orange' : 'yel');
      b.circle([0, 0], 1, 'f-w a8'); b.circle([0, 0], 1, 'ink'); b.poly(ln(u => [Math.cos(u), Math.sin(u), 0], 0, 2*Math.PI), 'f-k a3'); b.path(ln(u => [Math.cos(u), Math.sin(u), 0], 0, 2*Math.PI), 'ink thin');
      const y = Math.tan(Math.min(th, 89.99)*D); for (const x of [-X0, X0]) { const c = x < 0 ? 'orange' : 'yel', d = x < 0 ? 'dr' : 'dy', L = Math.hypot(x, 1); b.path(ln(u => [x/L*Math.cos(u), Math.sin(u), -Math.cos(u)/L], -Math.PI/2, Math.PI/2), c); const p = [x, y, -1], k = Math.min(1, S/y); b.line(pr([0, 0, 0]), pr(p.map(q => q*k)), 'ink thin'); if (k === 1) b.dot(pr(p), d, 6); b.dot(pr(un(p)), d, 6); }
      b.dot(pr([0, 1, 0]), 'dk', 5); b.dot(pr([0, 0, 0]), 'dk', 4); b.text(pr([0, 0, 0]), 'O', -14, -8); }});
    slider(side, 'Walk along the two parallel lines', 0, 90, th, 1, v => { th = v; show(); b.update(); }); slider(side, 'Turn the picture', -10, 70, yaw, 1, v => { yaw = v; b.update(); }); const o = out(side), show = () => { const y = Math.tan(th*D); o.innerHTML = row('Distance walked in the plane', th > 89.9 ? 'infinite' : num(y, 1)) + row('Height of the images below the equator', num(Math.asin(1/Math.hypot(X0, th > 89.9 ? 1e9 : y, 1))/D, 1) + '°') + `<p>${th > 89.9 ? 'The two images have met, on the equator. The equator is the horizon.' : 'The two walkers stay equally far apart in the plane. Their images on the sphere come together.'}</p>`; }; show(); return b;
  };

  /* Desargues */
  Fig.pdesargues = el => {
    const {stage, side} = frame(el), P0 = {O: [-5.8, 1.68], A: [-2.54, 2.61], B: [-1.58, -.24], C: [0, 1.17]}, k0 = {A: 2.3, B: 1.34, C: 1.66}; let P = structuredClone(P0), k = {...k0}, q; const im = n => add(P.O, mul(sub(P[n], P.O), k[n]));
    const b = new Board(stage, {view: [-7, -4.6, 7, 4.6], label: 'Two triangles in perspective from O, and three meeting points on one line', moved: () => show(), paint: b => {
      const T = ['A', 'B', 'C'], I = T.map(im), S = [['A', 'B'], ['B', 'C'], ['C', 'A']], X = S.map(([a, c]) => meet(P[a], P[c], im(a), im(c)));
      T.forEach(n => b.ray(P.O, P[n], 'ink soft')); b.poly(T.map(n => P[n]), 'f-r a8'); b.poly(I, 'f-b a8'); S.forEach(([a, c], i) => { if (X[i]) { b.line(mid(P[a], P[c]), X[i], 'orange thin dsh'); b.line(mid(im(a), im(c)), X[i], 'purple thin dsh'); } });
      const Y = X.filter(Boolean); if (Y.length > 1) b.full(Y[0], Y.length > 2 && dist(Y[0], Y[1]) < dist(Y[0], Y[2]) ? Y[2] : Y[1], 'yel bold'); X.forEach(x => x && b.dot(x, 'dy', 7)); b.text(P.O, 'O', 0, -20); T.forEach(n => { b.name(P[n], n, P.O, 20); b.name(im(n), n + '′', P.O, 24); }); }});
    b.points(P, ['O', 'A', 'B', 'C'], {ok: Q => P2.fat(Q, .3) && ['A', 'B', 'C'].every(n => dist(Q.O, Q[n]) > .5)}); for (const n of ['A', 'B', 'C']) b.handle({name: n + '′', color: 'purple', get: () => im(n), set: p => k[n] = clamp(param(p, P.O, P[n]), 1.12, 3.4)});
    buttons(side, [['Start again', () => { P.O = P0.O; P.A = P0.A; P.B = P0.B; P.C = P0.C; Object.assign(k, k0); show(); b.update(); }], ['Equal scaling', () => { k.A = k.B = k.C = 1.7; show(); b.update(); }]]); const o = note(side), show = () => { const par = [['A', 'B'], ['B', 'C'], ['C', 'A']].filter(([a, c]) => Math.abs(k[a]-k[c]) < 1e-6).length; o.innerHTML = par === 3 ? 'All three pairs of sides are parallel. The three meeting points are at infinity, and they still lie on one line: the line at infinity.' : 'Matching sides meet in the three green points. Drag any vertex. The green points stay on one line. Some of them may be off the page.'; }; show(); return b;
  };

  /* Ceva meets Menelaus */
  Fig.pharmonic = el => {
    const {stage, side} = frame(el), A = [-.6, 3], B = [-3, -1.4], C = [1.8, -1.4]; let P = [.12, .36];
    const parts = () => ({D: meet(A, P, B, C), E: meet(B, P, C, A), F: meet(C, P, A, B)}), inside = p => { const s = (a, b) => P2.crs(sub(b, a), sub(p, a)); return s(B, C) > .5 && s(C, A) > .5 && s(A, B) > .5; };
    const b = new Board(stage, {view: [-5.6, -2.7, 5.8, 4], label: 'Triangle with three lines through P, and the line YZ meeting line AB at D', moved: () => show(), paint: b => { const {D: d, E, F} = parts(), X = meet(E, F, B, C); b.poly([A, B, C], 'f-y'); b.full(B, C, 'ink thin'); b.line(A, d, 'orange'); b.line(B, E, 'orange'); b.line(C, F, 'orange'); b.full(E, F, 'purple bold'); b.poly([A, B, C], 'ink'); [d, E, F].forEach(p => b.dot(p)); if (X && X[0] > -5.5 && X[0] < 5.7) { b.dot(X, 'db', 7); b.text(X, 'D', 0, 24); } const c = [-.6, .1]; b.name(A, 'X', c); b.text(B, 'A', 0, 22); b.text(C, 'B', 0, 22); b.text(d, 'C', 0, 22); b.name(E, 'Y', c); b.name(F, 'Z', c); }});
    b.handle({name: 'P', color: 'orange', get: () => P, set: p => { const o = P; P = p; if (!inside(P)) P = o; else { const d = meet(A, P, B, C); if (Math.abs(d[0]+.6) < .06) P = add(P, mul(sub([-.6, -1.4], d), (P[1]-3)/(d[1]-3))); } }}); buttons(side, [['Move C to the midpoint', () => { P = [-.6, .2]; show(); b.update(); }]]); const o = out(side);
    const show = () => { const {D: d, E, F} = parts(), X = meet(E, F, B, C), r = (d[0]-B[0])/(C[0]-d[0]), inf = !X || Math.abs(X[0]) > 1e4; o.innerHTML = row(vr('AC') + ' ÷ ' + vr('CB'), num(r, 3), 'orange') + row(vr('AD') + ' ÷ ' + vr('DB'), inf ? '−1 (at infinity)' : num((X[0]-B[0])/(C[0]-X[0]), 3), 'purple') + `<p>${inf ? 'Now line <var>YZ</var> is parallel to <var>AB</var>. The point <var>D</var> is at infinity.' : 'The two ratios are always opposite numbers.'}</p>`; }; show(); return b;
  };
}
