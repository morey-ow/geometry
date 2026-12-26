/* Figures for Unit 5, Trigonometry and pi */
{
  const P2 = Plane, {Board, D, add, mul, sub, mix, mid, at, dist, ang, unit, perp, fat, foot, dir, crs, area, circum} = P2, {h, frame, out, note, slider, buttons, press, row, vr, num, steps} = UI, deg = r => r/D, PI = Math.PI;
  const cen = P => mul(add(add(P.A, P.B), P.C), 1/3);
  const names = (b, P, k = 22) => { const c = cen(P); for (const n of 'ABC') b.name(P[n], n, c, k); };
  const ngon = (c, r, n, t = 90) => Array.from({length: n}, (_, i) => at(c, r, (t+360*i/n)*D));

  /* Ratios in a right triangle do not depend on its size */
  Fig.ratio = el => {
    const {stage, side} = frame(el); let a = 35, s = .55;
    const b = new Board(stage, {view: [-.8, -1, 9, 7], label: 'A right triangle inside a larger one with the same angle', paint: b => { const T = k => [[0, 0], [k*8*Math.cos(a*D), 0], [k*8*Math.cos(a*D), k*8*Math.sin(a*D)]], big = T(1), t = T(s); b.poly(big, 'soft dsh'); b.poly(t, 'f-w'); b.angle(t[1], t[0], t[2], 'f-y', 40); b.angle(t[0], t[1], t[2], 'thin', 16); b.line(t[0], t[1], 'purple'); b.line(t[1], t[2], 'orange'); b.line(t[0], t[2], 'bold'); b.text(t[0], 'A', -14, 12); b.text(mid(t[1], t[2]), 'opposite', 36, 0); b.text(mid(t[0], t[1]), 'adjacent', 0, 18); b.text(mid(t[0], t[2]), 'hypotenuse', -44, -10); }});
    slider(side, 'Size', .3, 1, s, .01, v => { s = v; show(); b.update(); }); slider(side, 'Angle ' + vr('A'), 15, 58, a, 1, v => { a = v; show(); b.update(); });
    const o = out(side), show = () => { const H = 8*s, O = H*Math.sin(a*D), A = H*Math.cos(a*D); o.innerHTML = row('Opposite side', num(O), 'orange') + row('Adjacent side', num(A), 'purple') + row('Hypotenuse', num(H)) + row(`sin ${a}° = opposite ÷ hypotenuse`, num(O/H, 3)) + row(`cos ${a}° = adjacent ÷ hypotenuse`, num(A/H, 3)) + row(`tan ${a}° = opposite ÷ adjacent`, num(O/A, 3)); }; show(); return b;
  };

  /* Unit circle and the sine curve */
  Fig.unitcircle = el => {
    const {stage, side} = frame(el); let t = 50, stop = () => {}; const c = [0, 0], X = d => 1.5+d/360*4.2;
    const b = new Board(stage, {view: [-1.35, -1.6, 6, 1.6], label: 'The unit circle and the graph of the sine', paint: b => { const P = at(c, 1, t*D), G = [X(t), P[1]]; b.circle(c, 1, 'f-w'); b.circle(c, 1, 'ink'); b.line([-1.3, 0], [1.3, 0], 'soft'); b.line([0, -1.3], [0, 1.3], 'soft'); b.poly([c, ...Array.from({length: 61}, (_, i) => at(c, .28, t*D*i/60))], 'f-y'); b.line(c, P, 'bold'); b.line(c, [P[0], 0], 'purple'); b.line([P[0], 0], P, 'orange'); b.line(P, G, 'soft dsh');
      b.line([X(0), 0], [X(380), 0], 'soft'); b.path(Array.from({length: 121}, (_, i) => [X(i*3), Math.sin(i*3*D)]), 'soft'); b.path(Array.from({length: 121}, (_, i) => [X(t*i/120), Math.sin(t*i/120*D)]), 'orange'); b.line([X(t), 0], G, 'orange'); b.dot(G, 'dr', 6); for (const d of [90, 180, 270, 360]) b.text([X(d), 0], d + '°', 0, d === 270 ? -16 : 18, 'lt'); }});
    b.handle({name: 'P', color: 'ink', get: () => at(c, 1, t*D), set: p => { stop(); t = Math.round((deg(dir(p))+360)%360); show(); }});
    buttons(side, [['Go once around', () => { stop(); stop = Geo.tween(5000, v => { t = Math.round(360*v); show(); b.update(); }); }]]); const o = out(side);
    const show = () => { o.innerHTML = row('Angle', t + '°', 'green') + row('sin', num(Math.sin(t*D), 3), 'orange') + row('cos', num(Math.cos(t*D), 3), 'purple') + '<p>The radius is 1, so the height of the point is the sine and its distance to the right is the cosine.</p>'; }; show(); return {destroy() { stop(); b.destroy(); }};
  };

  /* Law of sines */
  Fig.sines = el => {
    const {stage, side} = frame(el), R = 2.9, T = {A: 100, B: 205, C: 330}, X = n => at([0, 0], R, T[n]*D); let k = 0;
    const b = new Board(stage, {view: [-4.2, -3.9, 4.2, 3.9], label: 'A triangle in its circumcircle', moved: () => show(), paint: b => { const A = X('A'), B = X('B'), C = X('C'), O = [0, 0], E = mul(B, -1); b.circle(O, R, 'f-w'); b.circle(O, R, 'soft'); b.poly([A, B, C], 'f-y a5'); b.angle(B, A, C, 'f-r', 36); if (k) { b.line(B, E, 'thin'); b.line(E, C, 'thin'); if (dist(E, C) > .2) { b.angle(B, E, C, 'f-r', 36); b.angle(B, C, E, 'thin', 18); } b.dot(O); b.dot(E); b.name(E, 'D', O, 20); b.text(O, 'O', 10, 16); } b.path([A, B, C, A], 'ink'); b.line(B, C, 'orange'); for (const n of 'ABC') b.name(X(n), n, O, 22); b.name(mid(B, C), 'a', [0, 0], 16); }});
    for (const n of 'ABC') b.handle({name: n, color: 'ink', get: () => X(n), set: p => { const o = T[n]; T[n] = deg(dir(p)); const q = 'ABC'.split('').map(X); if (Math.min(dist(q[0], q[1]), dist(q[1], q[2]), dist(q[2], q[0])) < 1) T[n] = o; }});
    steps(side, ['Measure', 'Draw the diameter from B'], i => { k = i; b.update(); }); const o = out(side);
    const show = () => { const A = X('A'), B = X('B'), C = X('C'), f = (s, x, n) => row(`${vr(n.toLowerCase())} ÷ sin ${vr(n)}`, `${num(s)} ÷ ${num(Math.sin(x), 3)} = ${num(s/Math.sin(x))}`); o.innerHTML = f(dist(B, C), ang(B, A, C), 'A') + f(dist(C, A), ang(A, B, C), 'B') + f(dist(A, B), ang(A, C, B), 'C') + row('Diameter of the circle', num(2*R), 'big'); }; show(); return b;
  };

  /* Law of cosines */
  Fig.cosines = el => {
    const {stage, side} = frame(el); let g = 60; const a = 3, c0 = 2.4;
    const b = new Board(stage, {view: [-4, -4, 7.6, 6.6], label: 'A triangle with squares on its three sides', paint: b => { const C = [0, 0], B = [a, 0], A = at(C, c0, g*D), sq = (p, q, c) => { const n = mul(perp(unit(sub(q, p))), -dist(p, q)); b.poly([p, q, add(q, n), add(p, n)], c + ' wedge'); }; sq(C, B, 'f-b a8'); sq(A, C, 'f-y'); sq(B, A, 'f-r a8'); b.poly([A, B, C], 'f-w edge'); b.angle(B, C, A, 'f-k', 18); b.text([a/2, -a/2], 'a²', 0, 0, 'dark'); const m = add(mid(A, C), mul(perp(unit(sub(C, A))), -c0/2)); b.text(m, 'b²', 0, 0, 'dark'); b.text(add(mid(A, B), mul(perp(unit(sub(A, B))), -dist(A, B)/2)), 'c²', 0, 0, 'dark'); }});
    slider(side, 'Angle ' + vr('C'), 20, 160, g, 1, v => { g = v; show(); b.update(); }); const r = h('<div class="bars"></div>'); side.append(r); const n = note(side);
    const show = () => { const s = a*a+c0*c0, k = 2*a*c0*Math.cos(g*D), M = s+2*a*c0, bar = (t, v, c) => `<div class="bar ${c}"><span>${t}</span><i style="width:${v/M*100}%"></i><b>${num(v)}</b></div>`; r.innerHTML = bar('<var>a</var>² + <var>b</var>²', s, 'ink') + bar('<var>c</var>²', s-k, 'orange'); n.innerHTML = g === 90 ? '<strong>A right angle.</strong> The bars are equal. This is Pythagoras.' : g < 90 ? `Less than 90°: <var>c</var>² is smaller than <var>a</var>² + <var>b</var>² by 2<var>ab</var> cos <var>C</var> = ${num(k)}.` : `More than 90°: cos <var>C</var> is negative, and <var>c</var>² is larger than <var>a</var>² + <var>b</var>² by ${num(-k)}.`; }; show(); return b;
  };

  /* Why C/d does not depend on the circle */
  Fig.twocircles = el => {
    const {stage, side} = frame(el); let n = 6, r = 2.6; const s = 1.3;
    const b = new Board(stage, {view: [-6, -3.6, 6, 3.6], label: 'Two circles with regular polygons inside', paint: b => { for (const [c, R] of [[[-3.1, 0], s], [[2.6, 0], r]]) { const p = ngon(c, R, n); b.circle(c, R, 'f-w'); b.circle(c, R, 'soft'); b.poly(p, 'f-y a5'); b.poly(p, 'ink'); b.poly([c, p[0], p[1]], 'f-r'); b.dot(c); } }});
    slider(side, 'Number of sides ' + vr('n'), 3, 60, n, 1, v => { n = v; show(); b.update(); }); slider(side, 'Radius of the second circle', .5, 3.3, r, .1, v => { r = v; show(); b.update(); }); const o = out(side);
    const show = () => { const p = R => 2*n*R*Math.sin(PI/n); o.innerHTML = row('Left: perimeter ÷ diameter', `${num(p(s))} ÷ ${num(2*s)} = ${num(p(s)/2/s, 4)}`) + row('Right: perimeter ÷ diameter', `${num(p(r))} ÷ ${num(2*r)} = ${num(p(r)/2/r, 4)}`) + '<p>The orange triangles have the same angles, so they are similar. For every <var>n</var> the two ratios agree.</p>'; }; show(); return b;
  };

  /* Archimedes */
  Fig.archimedes = el => {
    const {stage, side} = frame(el); let k = 0;
    const b = new Board(stage, {view: [-1.35, -1.3, 1.35, 1.3], label: 'A circle between two regular polygons', paint: b => { const n = 6*2**k, c = [0, 0]; b.poly(ngon(c, 1/Math.cos(PI/n), n, 90+180/n), 'f-r a5'); b.circle(c, 1, 'f-bg'); b.circle(c, 1, 'f-y a5'); b.poly(ngon(c, 1, n), 'f-b a8'); b.circle(c, 1, 'ink'); }});
    slider(side, 'Double the number of sides', 0, 4, 0, 1, v => { k = v; show(); b.update(); }); const g = h('<div class="trap"></div>'), o = out(side); side.append(g);
    const show = () => { const n = 6*2**k, lo = n*Math.sin(PI/n), hi = n*Math.tan(PI/n), X = v => (v-2.95)/(3.5-2.95)*100; o.innerHTML = row('Sides', n) + row('Outside polygon ÷ diameter', num(Math.ceil(hi*1e4-1e-6)/1e4, 4), 'orange') + row('Inside polygon ÷ diameter', num(Math.floor(lo*1e4+1e-6)/1e4, 4), 'purple'); g.innerHTML = `<i style="left:${X(lo)}%;width:${X(hi)-X(lo)}%"></i><u style="left:${X(PI)}%"></u><span style="left:${X(3)}%">3</span><span style="left:${X(PI)}%">π</span><span style="left:${X(3.4)}%">3.4</span>`; }; show(); return b;
  };

  /* Area of a disk */
  Fig.disk = el => {
    const {stage, side} = frame(el); let n = 12, s = 0, stop = () => {};
    const b = new Board(stage, {view: [-1.3, -1.35, 3.75, 1.35], label: 'A disk cut into sectors that are lined up in a strip', paint: b => { const a = 2*PI/n, wd = 2*Math.sin(a/2), e = s*s*(3-2*s); for (let i = 0; i < n; i++) { const up = i % 2, t0 = PI/2+a*(i+.5), x = .35+wd/2*(i+1)-.1, tip = up ? [x, .5*Math.cos(a/2)] : [x, -.5*Math.cos(a/2)], t1 = up ? -PI/2 : PI/2, dt = ((t1-t0+3*PI)%(2*PI)+2*PI)%(2*PI)-PI, c = mix([0, 0], tip, e), t = t0+dt*e; b.poly([c, ...Array.from({length: 9}, (_, j) => at(c, 1, t-a/2+a*j/8))], (up ? 'f-r' : 'f-y') + ' edge0'); }
      if (s === 1) { const L = .35+wd/2-.1, R = L+wd/2*(n-1); b.text([(L+R)/2, -.5], 'about π r', 0, 26); b.text([L, 0], 'r', -20, 0); } }});
    slider(side, 'Number of slices', 4, 60, n, 2, v => { n = v; b.update(); }); buttons(side, [['Unroll the disk', () => { stop(); const f = s > .5 ? 1 : 0; stop = Geo.tween(1700, v => { s = v === 1 ? 1-f : f+(1-2*f)*v; b.update(); }); }]]); note(side, 'With more slices the strip looks more and more like a rectangle. Its height is <var>r</var>. Its length is half of the circumference, π<var>r</var>.'); return {destroy() { stop(); b.destroy(); }};
  };
}
