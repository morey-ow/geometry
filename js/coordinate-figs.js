/* Figures and proofs for Unit 5b, Descartes and coordinates */
{
  const P2 = Plane, {Board, D, add, sub, mul, mix, mid, at, dist, len, unit, perp, dot, crs, dir, foot, clamp} = P2, {frame, out, note, slider, buttons, press, row, vr, num, steps} = UI;
  const O = [0, 0], half = x => Math.round(x*2)/2, snap = p => [Math.round(p[0]), Math.round(p[1])], n1 = x => num(x, Number.isInteger(x) ? 0 : Number.isInteger(x*2) ? 1 : 2);
  const pt = p => `(${n1(p[0])}, ${n1(p[1])})`, sg = (x, first) => (x < 0 ? '−' : first ? '' : '+') + (first ? '' : ' ') + n1(Math.abs(x)).replace('−', '');
  const grid = (b, k = 1) => { const [x0, y0, x1, y1] = b.view; for (let x = Math.ceil(x0/k)*k; x <= x1; x += k) b.line([x, y0], [x, y1], 'grid'); for (let y = Math.ceil(y0/k)*k; y <= y1; y += k) b.line([x0, y], [x1, y], 'grid'); b.line([x0, 0], [x1, 0], 'thin'); b.line([0, y0], [0, y1], 'thin'); b.text([x1, 0], 'x', -10, 14); b.text([0, y1], 'y', 12, 12); };
  const arrow = (b, p, q, cls, fill) => { const u = unit(sub(q, p)), k = 14/b.s, m = sub(q, mul(u, k)), w = mul(perp(u), k*.42); b.line(p, sub(q, mul(u, k*.7)), cls); b.poly([q, add(m, w), sub(m, w)], fill); };
  window.GRID = {grid, arrow, pt, n1, snap};

  /* Distance, midpoint and slope of two points */
  Fig.cdist = el => {
    const {stage, side} = frame(el), P = {A: [-3, -2], B: [3, 2]};
    const b = new Board(stage, {view: [-5.5, -4.5, 5.5, 4.5], label: 'Two points on a grid with the right triangle between them', moved: () => show(), paint: b => { grid(b); const {A, B} = P, C = [B[0], A[1]]; if (A[0] !== B[0] && A[1] !== B[1]) { b.poly([A, C, B], 'f-y a5'); b.angle(A, C, B, 'f-w', 14); } b.line(A, C, 'purple'); b.line(C, B, 'orange'); b.line(A, B, 'bold'); b.dot(mid(A, B), 'dy', 6); b.text(mid(A, C), n1(Math.abs(B[0]-A[0])), 0, A[1] <= B[1] ? 18 : -16); b.text(mid(C, B), n1(Math.abs(B[1]-A[1])), B[0] >= A[0] ? 14 : -14, 0); b.name(A, 'A', B); b.name(B, 'B', A); b.text(mid(A, B), 'M', -10, -14); }});
    for (const k of 'AB') b.handle({name: k, color: 'ink', get: () => P[k], set: p => { const q = snap([clamp(p[0], -5, 5), clamp(p[1], -4, 4)]); if (dist(q, P[k === 'A' ? 'B' : 'A']) > .5) P[k] = q; }});
    const o = out(side), show = () => { const {A, B} = P, x = B[0]-A[0], y = B[1]-A[1], s = x*x+y*y, r = Math.sqrt(s); o.innerHTML = row(vr('A'), pt(A)) + row(vr('B'), pt(B)) + row('Distance', `√(${Math.abs(x)}² + ${Math.abs(y)}²) = ${Number.isInteger(r) ? r : `√${s} ≈ ${num(r)}`}`) + row('Midpoint ' + vr('M'), pt(mid(A, B)), 'green') + row('Slope of ' + vr('AB'), x ? (y % x ? `${y*x < 0 ? '−' : ''}${Math.abs(y)}/${Math.abs(x)}` : n1(y/x)) : 'none (vertical)'); }; show(); return b;
  };

  /* Perpendicular lines and their slopes */
  Fig.cperp = el => {
    const {stage, side} = frame(el); let P = [3, 1.5];
    const b = new Board(stage, {view: [-4.6, -3.2, 4.6, 4.6], label: 'A line through the origin and the perpendicular line, each with its slope triangle', moved: () => show(), paint: b => { grid(b); const Q = perp(P), F = [P[0], 0], G = [0, Q[1]]; b.poly([O, F, P], 'f-r a5'); b.poly([O, G, Q], 'f-b a5'); b.full(O, P, 'orange'); b.full(O, Q, 'purple'); b.angle(P, O, Q, 'f-y', 22); b.dot(P, 'dr'); b.dot(Q, 'db', 6); b.text(P, 'P', 12, -12); b.text(Q, 'Q', -12, -12); }});
    b.handle({name: 'P', get: () => P, set: p => { const q = [half(p[0]), half(p[1])]; if (q[0] >= .5 && q[0] <= 4 && Math.abs(q[1]) <= 3) P = q; }});
    const o = out(side), show = () => { const [a, c] = P; o.innerHTML = row('Orange triangle', `right ${n1(a)}, ${c < 0 ? 'down' : 'up'} ${n1(Math.abs(c))}`, 'orange') + row('Orange slope', c ? `${n1(c)} ÷ ${n1(a)} = ${num(c/a, 3)}` : '0', 'orange') + row('Purple slope', c ? `${n1(a)} ÷ ${n1(-c)} = ${num(-a/c, 3)}` : 'none (vertical)', 'purple') + row('Product', c ? '−1' : '–', 'green') + `<p>${c ? 'The purple triangle is the orange one after a quarter turn. “Right” and “up” have traded places, and one of them has changed its sign.' : 'One line is horizontal and the other is vertical. The vertical line has no slope, so there is no product.'}</p>`; }; show(); return b;
  };

  /* A circle and its equation */
  Fig.ccircle = el => {
    const {stage, side} = frame(el); let C = [1, 1], r = 2.5, X = [2.5, 3];
    const fix = () => X = add(C, mul(unit(sub(X, C)), r)), b = new Board(stage, {view: [-5.5, -4.5, 5.5, 4.5], label: 'A circle on a grid with a point on it', moved: () => show(), paint: b => { grid(b); const F = [X[0], C[1]]; b.circle(C, r, 'f-y a3'); b.poly([C, F, X], 'f-r a5'); b.line(C, F, 'purple'); b.line(F, X, 'orange'); b.line(C, X, 'ink'); b.circle(C, r, 'bold'); b.text(C, 'C', -12, 14); b.name(X, 'X', C); b.text(mid(C, X), 'r', -10, -10); }});
    b.handle({name: 'C', color: 'ink', get: () => C, set: p => { const q = snap([clamp(p[0], -3, 3), clamp(p[1], -2, 2)]); X = add(X, sub(q, C)); C = q; }}); b.handle({name: 'X', get: () => X, set: p => { if (dist(p, C) > .3) { X = p; fix(); } }});
    slider(side, 'Radius ' + vr('r'), 1, 3, r, .5, v => { r = v; fix(); show(); b.update(); });
    const t = (v, c) => c ? `(${vr(v)} ${c > 0 ? '−' : '+'} ${Math.abs(c)})²` : `${vr(v)}²`, o = out(side), show = () => { const x = X[0]-C[0], y = X[1]-C[1]; o.innerHTML = row('Equation', `${t('x', C[0])} + ${t('y', C[1])} = ${n1(r*r)}`) + row(vr('X'), `(${num(X[0])}, ${num(X[1])})`) + row('Across, squared', num(x*x), 'purple') + row('Up, squared', num(y*y), 'orange') + row('Sum', num(x*x+y*y), 'green') + '<p>Drag <var>X</var> around. The two squares change, but their sum does not.</p>'; }; show(); return b;
  };

  /* Dot product and cross product of two vectors */
  Fig.cvec = (el, o = {}) => {
    const {stage, side} = frame(el), cross = o.mode === 'cross', P = cross ? {u: [4, 1], v: [1, 3]} : {u: [4, 1], v: [2, 3]};
    const b = new Board(stage, {view: [-5.5, -4.5, 5.5, 4.5], label: cross ? 'Two vectors and their parallelogram' : 'Two vectors, the angle between them and a shadow', moved: () => show(), paint: b => { grid(b); const {u, v} = P, k = crs(u, v); if (cross) { b.poly([O, u, add(u, v), v], k > 0 ? 'f-y a5' : 'f-k a3'); b.line(u, add(u, v), 'soft'); b.line(v, add(u, v), 'soft'); } else { const f = foot(v, O, u); b.angle(u, O, v, 'f-y', 30); b.line(O, u, 'soft'); b.full(O, u, 'soft dsh'); if (dist(v, f) > .05) { b.line(v, f, 'thin dsh'); b.angle(v, f, O, 'f-w', 12); } if (len(f) > .05) b.line(O, f, 'yel w8'); } arrow(b, O, u, 'orange', 'f-r'); arrow(b, O, v, 'purple', 'f-b'); b.name(u, 'u', O, 24); b.name(v, 'v', O, 24); }});
    for (const k of 'uv') b.handle({name: k, color: k === 'u' ? 'orange' : 'purple', get: () => P[k], set: p => { const q = snap([clamp(p[0], -5, 5), clamp(p[1], -4, 4)]); if (len(q) > .5) P[k] = q; }});
    const q = out(side), show = () => { const {u, v} = P, d = dot(u, v), c = crs(u, v), m = x => x < 0 ? `(${n1(x)})` : n1(x), t = P2.ang(u, O, v)/D;
      q.innerHTML = row(vr('u'), pt(u), 'orange') + row(vr('v'), pt(v), 'purple') + (cross ? row(`${vr('u')} × ${vr('v')}`, `${m(u[0])}·${m(v[1])} − ${m(u[1])}·${m(v[0])} = ${n1(c)}`, 'green') + row('Area of the parallelogram', n1(Math.abs(c))) + `<p>${c > 0 ? 'The turn from <var>u</var> to <var>v</var> goes to the left, so the sign is plus.' : c < 0 ? 'The turn from <var>u</var> to <var>v</var> goes to the right, so the sign is minus.' : '<strong>Zero.</strong> The two vectors lie on one line, and the parallelogram is flat.'}</p>`
        : row(`${vr('u')} · ${vr('v')}`, `${m(u[0])}·${m(v[0])} + ${m(u[1])}·${m(v[1])} = ${n1(d)}`, 'green') + row('Angle', num(t, 1) + '°') + row('Shadow × length of ' + vr('u'), `${num(d/len(u))} · ${num(len(u))} = ${n1(d)}`) + `<p>${d > 0 ? 'The dot product is positive: the angle is less than 90°.' : d < 0 ? 'The dot product is negative: the angle is more than 90°, and the shadow points backward.' : '<strong>Zero.</strong> The vectors are perpendicular, and the shadow is a single point.'}</p>`); };
    buttons(side, cross ? [['Trade u and v', () => { [P.u, P.v] = [P.v, P.u]; show(); b.update(); }]] : [['Make them perpendicular', () => { const u = P.u, q = perp(u); P.v = Math.abs(q[0]) <= 5 && Math.abs(q[1]) <= 4 ? q : [Math.sign(q[0])*2, 0]; if (dot(P.u, P.v)) { P.u = [3, 1]; P.v = [-1, 3]; } show(); b.update(); }]]); show(); return b;
  };

  /* Proofs */
  Object.assign(window.PROOFS ||= {}, {
    cdistance: {view: [-1, -1, 7.4, 5.6], P: {A: [1, 1], B: [6, 4.4], C: [6, 1], X: [1, 0], Y: [6, 0], V: [0, 1], W: [0, 4.4], O: [0, 0], x: [7.2, 0], y: [0, 5.4]}, steps: [
      ['Go from {A} to {B} along the grid: first across, then up. This gives a right triangle. The purple side is the difference of the two {x}-coordinates, and the orange side is the difference of the two {y}-coordinates.', 't ACB f-y a5; a ACB f-w 14; s Ox thin; s Oy thin; s AX thin dsh; s CY thin dsh; s AV thin dsh; s BW thin dsh; s AC purple; s CB orange; s AB; d AB; m A -14 -10; m B 0 -16; w Xx -200 0 _; w OX 26 16 x₁; w OY 88 16 x₂'],
      ['Now use Pythagoras: {AB}² = (purple)² + (orange)². Signs do not matter, because we square. So {AB} = √(({x}₂ − {x}₁)² + ({y}₂ − {y}₁)²).', 't ACB f-y a5; a ACB f-w 14; s AC purple; s CB orange; s AB bold; d AB; m A -14 -10; m B 0 -16; w AC 0 18 x₂_−_x₁; w CB 26 0 y₂_−_y₁']]},
    cslope: {view: [-3.2, -1, 4.6, 4.2], P: {O: [0, 0], P: [3.6, 1.6], F: [3.6, 0], Q: [-1.6, 3.6], G: [0, 3.6], X: [4.4, 0], Y: [0, 4.1], Z: [-3, 0]}, steps: [
      ['Move both lines so that they cross at {O}. This does not change their slopes. Take a point {P} on the orange line. Go {a} to the right and {b} up. The slope of the orange line is {b} ÷ {a}.', 't OFP f-r a5; s ZX thin; s OY thin; s OP orange; a OFP f-w 13; d P; m P 0 -16; m O -6 16; w OF 0 18 a; w FP 12 0 b'],
      ['Turn the whole triangle by 90° around {O}. The orange line turns into the perpendicular line (purple). The side {a}, which pointed to the right, now points up. The side {b}, which pointed up, now points to the left.', 't OFP f-r a3; t OGQ f-b a5; a POQ f-y 20; s ZX thin; s OY thin; s OP orange; s OQ purple; a OGQ f-w 13; d PQ; m P 0 -16; m Q -14 -8; m O -6 16; w OG 12 -14 a; w GQ 0 -14 b'],
      ['So on the purple line we go {b} to the <em>left</em> and {a} up. Its slope is {a} ÷ (−{b}). Multiply: ({b} ÷ {a}) · (−{a} ÷ {b}) = −1.', 't OFP f-r a5; t OGQ f-b a5; a POQ f-y 20; s ZX thin; s OY thin; s OP orange; s OQ purple; w OF 0 18 a; w FP 12 0 b; w OG 12 -14 a; w GQ 0 -14 −b'],
      ['<strong>The other direction.</strong> Suppose the slopes multiply to −1. The line perpendicular to the orange one has the slope −{a} ÷ {b}, as we just saw. The purple line has the same slope and passes through the same point {O}. So it <em>is</em> the perpendicular line.', 's ZX thin; s OY thin; s OP orange; s OQ purple; a POQ f-y 24; m O -6 16']]},
    cdot: {view: [-.9, -.8, 6.6, 4.6], P: {O: [0, 0], U: [5.4, .9], V: [2, 3.8]}, names: {U: 'u', V: 'v'}, steps: [
      ['Draw {u} and {v} from the same point {O}. The third side of the triangle goes from {u} to {v}. It is the vector {v} − {u} = ({v}₁ − {u}₁, {v}₂ − {u}₂).', 't OUV f-w; s OU orange; s OV purple; s UV; a UOV f-y 30; m U 14 6; m V 0 -16; m O -8 14; w UV 26 -10 v_−_u'],
      ['<strong>Use the distance formula.</strong> The third side squared is ({v}₁ − {u}₁)² + ({v}₂ − {u}₂)². Multiply out: it is |{u}|² + |{v}|² − 2({u}₁{v}₁ + {u}₂{v}₂). So it is |{u}|² + |{v}|² − 2 {u} · {v}.', 't OUV f-w; s OU orange; s OV purple; s UV bold; m U 14 6; m V 0 -16; w UV 30 -10 squared'],
      ['<strong>Use the law of cosines.</strong> The third side squared is |{u}|² + |{v}|² − 2|{u}||{v}| cos {θ}. Compare the two results. Everything else is the same, so {u} · {v} = |{u}||{v}| cos {θ}.', 't OUV f-w; a UOV f-y 34; s OU orange; s OV purple; s UV; m U 14 6; m V 0 -16; w OV 40 34 θ']]},
    ccross: (() => { const a = 4, c = 1, d0 = 1.4, e = 3, P = {O: [0, 0], U: [a, c], V: [d0, e], W: [a+d0, c+e], X: [a+d0, 0], Y: [0, c+e], A: [a, 0], B: [a+d0, c], C: [d0, c+e], E: [0, e]}; return {view: [-.9, -.8, 6.4, 4.8], P, names: {U: 'u', V: 'v'}, steps: [
      ['Take {u} = ({u}₁, {u}₂) in orange and {v} = ({v}₁, {v}₂) in purple. Put a rectangle around their parallelogram. Its sides are {u}₁ + {v}₁ and {u}₂ + {v}₂.', 't OUWV f-y a5; s OXWYO thin; s OU orange; s OV purple; s UWV; w OA 0 18 u₁; w AX 0 18 v₁; w OE -18 0 v₂; w EY -18 0 u₂'],
      ['Outside the parallelogram there are two orange triangles, two purple triangles and two pale rectangles. An orange triangle is half of {u}₁ by {u}₂. A purple one is half of {v}₁ by {v}₂. A pale rectangle is {v}₁ by {u}₂.', 't OAU f-r a5; t WCV f-r a5; t OEV f-b a5; t WBU f-b a5; t AXBU f-w; t EYCV f-w; s OXWYO thin; s AUB thin; s EVC thin; s OUWVO; w OA 0 18 u₁; w AX 0 18 v₁; w OE -18 0 v₂; w EY -18 0 u₂'],
      ['Subtract everything from the rectangle: ({u}₁ + {v}₁)({u}₂ + {v}₂) − {u}₁{u}₂ − {v}₁{v}₂ − 2{v}₁{u}₂. Multiply out, and only two terms are left: {u}₁{v}₂ − {u}₂{v}₁.', 't OUWV f-y; s OU orange; s OV purple; s UWV; m U 10 14; m V -14 -4']]}; })()
  });

  // second proof that the slopes multiply to -1: compare the three sides of the triangle O, (1, m), (1, n)
  PROOFS.cslope2 = (() => {
    const draw = (m, n, right) => b => {
      const O = [0, 0], U = [1, 0], P = [1, m], Q = [1, n]; GRID.grid(b);
      b.poly([O, U, P], 'f-r a5'); b.poly([O, U, Q], 'f-b a5'); if (right) b.angle(P, O, Q, 'f-y', 20); else { b.angle(O, U, P, 'f-w', 12); b.angle(O, U, Q, 'f-w', 12); }
      b.full(O, P, 'soft'); b.full(O, Q, 'soft'); b.line(P, Q, 'yel'); b.line(O, U); b.line(O, P, 'orange'); b.line(O, Q, 'purple'); [O, P, Q].forEach(p => b.dot(p));
      b.text(P, '(1, m)', 32, -4); b.text(Q, '(1, n)', 32, 4); b.text(O, 'O', -14, 14);
      if (right) { b.text([.5, m/2], '√(1 + m²)', -40, -10); b.text([.5, n/2], '√(1 + n²)', -38, 14); b.text([1, (m+n)/2], 'm − n', 28, 0); }
      else { b.text([.5, 0], '1', 0, 14); b.text([1, m/2], 'm', 14, 0); b.text([1, n/2], '−n', 16, 0); }
    };
    return {view: [-1, -1.6, 2.3, 2], steps: [
      ['Take the points (1, {m}) and (1, {n}) on the two lines through {O}. In the picture, {m} is positive and {n} is negative. The orange and the purple right triangle both have a side of length 1 on the {x}-axis. By Pythagoras, the squared distances from {O} are 1 + {m}² and 1 + {n}². The two points lie one above the other, so their squared distance from each other is ({m} − {n})².', draw(1.5, -1.2, false)],
      ['Now look at the large triangle with the corners {O}, (1, {m}) and (1, {n}). By Pythagoras and its converse, the angle at {O} is 90° exactly when<br>(1 + {m}²) + (1 + {n}²) = ({m} − {n})².<br>The right side is {m}² − 2{mn} + {n}². Cancel {m}² and {n}² on both sides. This leaves 2 = −2{mn}, so <strong>{mn} = −1</strong>.', draw(1.5, -2/3, true)]
    ]};
  })();
}
