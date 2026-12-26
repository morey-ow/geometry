/* Figures for Unit 1, What is geometry? */
{
  const P2 = Plane, {Board, D, add, mul, sub, mix, mid, at, dist, meet, area, unit} = P2, {frame, out, note, slider, buttons, press, row, vr, num, steps} = UI;

  /* The temple rule for the area of a field */
  Fig.field = el => {
    const {stage, side} = frame(el), START = {A: [-3.6, -2.6], B: [3.4, -2.9], C: [2.4, 1.9], D: [-2.2, 2.7]}, P = {...START}, N = 'ABCD';
    const Q = () => [...N].map(k => P[k]), convex = () => { const q = Q(); return q.every((p, i) => P2.crs(sub(q[(i+1)%4], p), sub(q[(i+2)%4], q[(i+1)%4])) > .8); };
    const b = new Board(stage, {view: [-5, -4, 5, 4], label: 'A four-sided field with draggable vertices', moved: () => show(), paint: b => {
      b.poly(Q(), 'f-y edge'); [...N].forEach((k, i) => { const p = P[k], q = P[N[(i+1)%4]], m = mid(p, q), n = unit(P2.perp(sub(p, q))); b.text(m, num(dist(p, q), 1), n[0]*20, -n[1]*20); }); }});
    b.points(P, [...N], {ok: convex});
    buttons(side, [['Rectangle', () => { Object.assign(P, {A: [-3, -2], B: [3, -2], C: [3, 2], D: [-3, 2]}); show(); b.update(); }], ['Lean it over', () => { Object.assign(P, {A: [-4.2, -1.3], B: [1.8, -1.3], C: [4.6, 1.4], D: [-1.4, 1.4]}); show(); b.update(); }], ['Start again', () => { Object.assign(P, START); show(); b.update(); }]]);
    const o = out(side), show = () => { const [a, c, d, e] = [...N].map((k, i) => dist(P[k], P[N[(i+1)%4]])), rule = (a+d)/2*(c+e)/2, t = area(...Q());
      o.innerHTML = row('Temple rule', num(rule, 1), 'orange') + row('True area', num(t, 1), 'green') + row('The rule is too large by', num((rule/t-1)*100, 0) + '%') + '<p>Rule: average the two pairs of opposite sides, then multiply the averages.</p>'; };
    show(); return b;
  };

  /* 64 = 65? */
  Fig.missing = el => {
    const {stage, side} = frame(el); let s = 0, zoom = false, stop = () => {};
    // each piece in the 13 by 5 rectangle, and the turn and shift that bring it to the 8 by 8 square
    const PC = [{p: [[0, 0], [8, 0], [8, 3]], r: 0, d: [0, 0], c: 'f-r'}, {p: [[13, 5], [5, 5], [5, 2]], r: 0, d: [-5, -2], c: 'f-b'},
      {p: [[8, 0], [13, 0], [13, 5], [8, 3]], r: 90, d: [8, -5], c: 'f-y'}, {p: [[5, 5], [0, 5], [0, 0], [5, 2]], r: 90, d: [5, 3], c: 'f-k a5'}];
    const b = new Board(stage, {view: [-1, -1.4, 14, 9], label: 'Four pieces that form a square of 64 unit squares, then a rectangle that seems to have 65', paint: b => {
      const X = 1-s, off = [2.5*X, 0];
      for (const q of PC) { const c0 = mul(q.p.reduce(add), 1/q.p.length), end = add(P2.rot(c0, [0, 0], q.r*D), q.d), c = mix(c0, end, X); b.poly(q.p.map(p => add(add(P2.rot(sub(p, c0), [0, 0], q.r*D*X), c), off)), q.c + ' wedge'); }
      if (s === 0) { for (let i = 0; i <= 8; i++) { b.line([2.5+i, 0], [2.5+i, 8], 'soft'); b.line([2.5, i], [10.5, i], 'soft'); } b.text([6.5, 0], '8 × 8 = 64', 0, 24); }
      if (s === 1) { for (let i = 0; i <= 13; i++) b.line([i, 0], [i, 5], 'soft'); for (let i = 0; i <= 5; i++) b.line([0, i], [13, i], 'soft'); if (zoom) { b.poly([[0, 0], [8, 3], [13, 5], [5, 2]], 'f-bg'); b.path([[0, 0], [8, 3], [13, 5], [5, 2], [0, 0]], 'orange'); } b.text([6.5, 0], '13 × 5 = 65', 0, 24); }
    }});
    const T = ['Count the unit squares: 8 × 8 = 64.', 'The same four pieces. Count again: 13 × 5 = 65. Where did the extra square come from?', 'The pieces do not quite meet along the diagonal. The white sliver has area exactly 1.'];
    const go = k => { stop(); zoom = k === 2; n.innerHTML = T[k]; const a = s, to = k ? 1 : 0; stop = Geo.tween(a === to ? 1 : 1600, v => { s = a+(to-a)*v*v*(3-2*v); if (v === 1) s = to; b.update(); }); };
    steps(side, ['Square', 'Rearrange', 'Look closely'], go); const n = note(side, T[0]);
    return {destroy() { stop(); b.destroy(); }};
  };

  /* Euclid's first proposition */
  Fig.euclid1 = el => {
    const {stage, side} = frame(el), P = {A: [-1.5, -.8], B: [1.5, -.8]}; let k = 3;
    const b = new Board(stage, {view: [-5, -4.6, 5, 4.2], label: 'Construction of an equilateral triangle on AB', paint: b => {
      const {A, B} = P, r = dist(A, B), C = P2.rot(B, A, 60*D);
      if (k > 0) b.circle(A, r, 'f-b a3'); if (k > 1) b.circle(B, r, 'f-y a5'); if (k > 0) b.circle(A, r, 'purple'); if (k > 1) b.circle(B, r, 'yel');
      if (k > 2) b.poly([A, B, C], 'f-r edge'); b.line(A, B, 'bold'); if (k > 1) { b.dot(C); b.text(C, 'C'); }
      b.text(A, 'A', -18, 12); b.text(B, 'B', 18, 12); }});
    b.points(P, ['A', 'B'], {ok: P => dist(P.A, P.B) > .8 && dist(P.A, P.B) < 3.6 && Math.max(Math.abs(P.A[0]), Math.abs(P.B[0])) < 2.6 && Math.abs(P.A[1]) < 2.4 && Math.abs(P.B[1]) < 2.4});
    const T = ['Start with any segment <var>AB</var>.', 'Draw the circle with center <var>A</var> through <var>B</var>.', 'Draw the circle with center <var>B</var> through <var>A</var>. Let <var>C</var> be a point where the circles meet.', '<var>AC</var> = <var>AB</var>, because both are radii of the purple circle. <var>BC</var> = <var>AB</var>, because both are radii of the green circle. So all three sides are equal.'];
    steps(side, ['Segment', 'Circle at A', 'Circle at B', 'Triangle'], i => { k = i; n.innerHTML = T[i]; b.update(); }, 3); const n = note(side, T[3]); return b;
  };

  /* Tiny geometries */
  Fig.tiny = (el, o = {}) => {
    const {stage, side} = frame(el), poly = (n, r = 3, t = 90) => Array.from({length: n}, (_, i) => at([0, 0], r, (t+360*i/n)*D)), pairs = n => { const L = []; for (let i = 0; i < n; i++) for (let j = i+1; j < n; j++) L.push([i, j]); return L; };
    const tri = poly(3, 3.4), F = [...tri.map(p => add(p, [0, -.7])), ...[[0, 1], [1, 2], [2, 0]].map(([i, j]) => add(mid(tri[i], tri[j]), [0, -.7])), [0, -.7]];
    const M = [{n: '3 points', p: poly(3), l: pairs(3)}, {n: '4 points', p: poly(4, 3, 45), l: pairs(4)}, {n: '5 points', p: poly(5), l: pairs(5)}, {n: '7 points', p: F, l: [[0, 3, 1], [1, 4, 2], [2, 5, 0], [0, 6, 4], [1, 6, 5], [2, 6, 3], [3, 4, 5]], ring: 6}];
    let m = M[o.k ?? 1], L = 0, p = 2;
    const b = new Board(stage, {view: [-4.4, -4, 4.4, 4], label: 'A geometry with only a few points', paint: b => {
      const l = m.l[L], par = i => m.l[i].includes(p) && !m.l[i].some(x => l.includes(x));
      const draw = (i, c) => m.ring === i ? b.circle(m.p[6], dist(m.p[3], m.p[6]), c) : b.line(m.p[m.l[i][0]], m.p[m.l[i].at(-1)], c);
      m.l.forEach((_, i) => i !== L && !par(i) && draw(i, 'soft')); m.l.forEach((_, i) => par(i) && draw(i, 'purple')); draw(L, 'orange');
      const c = mul(m.p.reduce(add), 1/m.p.length); m.p.forEach((q, i) => { b.dot(q, i === p ? 'dy' : 'dk', i === p ? 11 : 8); if (i < 6 || !m.ring) b.name(q, 'ABCDEFG'[i], c, 24); else b.text(q, 'G', 16, -14); }); }});
    const bs = buttons(side, M.map((x, i) => [x.n, () => { m = x; L = 0; p = 2; press(bs, i); show(); b.update(); }])); press(bs, o.k ?? 1);
    buttons(side, [['Next line ℓ', () => { L = (L+1)%m.l.length; while (m.l[L].includes(p)) p = (p+1)%m.p.length; show(); b.update(); }], ['Next point P', () => { do p = (p+1)%m.p.length; while (m.l[L].includes(p)); show(); b.update(); }]]);
    const r = out(side), show = () => { const l = m.l[L], c = m.l.filter(x => x.includes(p) && !x.some(y => l.includes(y))).length, nm = x => '{' + x.map(i => 'ABCDEFG'[i]).join(', ') + '}';
      r.innerHTML = row('Points', m.p.length) + row('Lines', m.l.length) + row(`Line ${vr('ℓ')}`, nm(l), 'orange') + row(`Point ${vr('P')}`, 'ABCDEFG'[p], 'green') + row(`Lines through ${vr('P')} parallel to ${vr('ℓ')}`, c, 'big'); };
    show(); return b;
  };

  /* Euclid's fifth postulate */
  Fig.fifth = el => {
    const {stage, side} = frame(el); let x = 78, y = 84;
    const b = new Board(stage, {view: [-3, -4, 9, 4.5], label: 'Two lines cut by a third line, with the two inside angles on the right marked', paint: b => {
      const A = [0, 1.5], B = [0, -1.5], u = at(A, 1, (-90+x)*D), v = at(B, 1, (90-y)*D), s = x+y, X = meet(A, u, B, v);
      b.full(A, B, 'ink'); b.full(A, u, 'purple'); b.full(B, v, 'purple'); b.angle(B, A, u, 'f-r', 38); b.angle(A, B, v, 'f-y', 38); b.text(A, 'α', 22, 24, 'dark'); b.text(B, 'β', 22, -22, 'dark'); if (X && Math.abs(X[0]) < 9) b.dot(X, 'dr', 7); }});
    slider(side, `Upper angle ${vr('α')}`, 50, 110, x, 1, v => { x = v; show(); b.update(); }); slider(side, `Lower angle ${vr('β')}`, 50, 110, y, 1, v => { y = v; show(); b.update(); });
    const o = out(side), show = () => { const s = x+y, X = s === 180 ? null : meet([0, 1.5], at([0, 1.5], 1, (-90+x)*D), [0, -1.5], at([0, -1.5], 1, (90-y)*D));
      o.innerHTML = row(`${vr('α')} + ${vr('β')}`, s + '°', 'big') + (X ? row('The lines meet', `${num(Math.abs(X[0])/3, 1)} × the gap to the ${X[0] > 0 ? 'right' : 'left'}`) : row('The lines meet', 'never')) + `<p>${s < 180 ? 'The sum is less than 180°, so the postulate says that the lines meet on this side.' : s > 180 ? 'The angles on the other side add to less than 180°, so the lines meet over there.' : 'Exactly 180°. In Euclid’s geometry these lines are parallel.'}</p>`; };
    show(); return b;
  };
}
