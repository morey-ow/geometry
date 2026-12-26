/* Figures and proofs for the last part of Unit 11: glued surfaces, the Euler number and the shape of the universe */
{
  const P2 = Plane, {Board, D, add, sub, mul, unit, dist, mid, mix, at, perp, len} = P2, {h, frame, out, slider, buttons, press, row, vr, num, note} = UI, O = [0, 0], wrap = x => ((x%1)+1)%1;
  // arrow heads at the middle of an edge that will be glued
  const head = (b, p, q, cls, k = 1) => { const u = unit(sub(q, p)), n = perp(u), s = 9/b.s; for (let i = 0; i < k; i++) { const m = add(mid(p, q), mul(u, (i-(k-1)/2)*s*1.1)); b.poly([add(m, mul(u, s*.8)), add(add(m, mul(u, -s*.6)), mul(n, s*.75)), add(add(m, mul(u, -s*.6)), mul(n, -s*.75))], cls); } };
  const SQ = [[0, 0], [1, 0], [1, 1], [0, 1]], frameSq = (b, d = O, c = 1) => { const q = SQ.map(p => add(p, d)); if (c) { b.line(q[0], q[1], 'orange'); b.line(q[3], q[2], 'orange'); b.line(q[0], q[3], 'purple'); b.line(q[1], q[2], 'purple'); head(b, q[0], q[1], 'f-r edge0'); head(b, q[3], q[2], 'f-r edge0'); head(b, q[0], q[3], 'f-b edge0', 2); head(b, q[1], q[2], 'f-b edge0', 2); } else b.poly(q, 'grid'); };

  /* Fly straight ahead in the glued square */
  Fig.tflight = el => {
    const {stage, side} = frame(el), DIR = [['Up 1, right 2', [2, 1]], ['Up 3, right 2', [2, 3]], ['Slope √2', [1, Math.SQRT2]]], P0 = [.15, .2]; let k = 0, s = 0, id = 0, last = 0, on = false, dead = false;
    const T = () => k === 2 ? 14*Math.sqrt(3) : len(DIR[k][1]);
    const b = new Board(stage, {view: [-.09, -.09, 1.09, 1.09], label: 'A ship flies straight ahead in a square with glued sides', paint: b => {
      b.poly(SQ, 'f-w'); const v = unit(DIR[k][1]); let p = P0, left = s;
      for (let i = 0; i < 90 && left > 1e-9; i++) { const tx = (1-p[0])/v[0], ty = (1-p[1])/v[1], t = Math.min(tx, ty, left), q = add(p, mul(v, t)); b.line(p, q, 'yel'); left -= t; p = [q[0] > 1-1e-9 ? 0 : q[0], q[1] > 1-1e-9 ? 0 : q[1]]; }
      frameSq(b); const n = perp(v), z = 13/b.s; b.dot(P0, 'dk', 4); b.poly([add(p, mul(v, z)), add(add(p, mul(v, -z*.7)), mul(n, z*.65)), add(add(p, mul(v, -z*.7)), mul(n, -z*.65))], 'f-k');
    }});
    const step = t => { if (!on || dead) return; s = Math.min(T(), s+Math.min(50, t-last)*(k === 2 ? .0014 : .00055)); last = t; if (s >= T()) on = false; show(); b.update(); if (on) id = requestAnimationFrame(step); };
    const go = () => { cancelAnimationFrame(id); if (Geo.calm()) { s = T(); show(); b.update(); return; } if (s >= T()) s = 0; on = !on; last = performance.now(); if (on) id = requestAnimationFrame(step); show(); };
    const bs = buttons(side, DIR.map((d, i) => [d[0], () => { k = i; s = 0; on = false; press(bs, i); go(); }])); press(bs, 0); const [pl] = buttons(side, [['Fly', go]]); pl.classList.add('main'); const o = out(side);
    const show = () => { pl.textContent = on ? 'Stop' : 'Fly'; o.innerHTML = row('Distance flown', num(s), 'green') + `<p>${s < T() ? 'The ship never turns. When it leaves through one side, it comes in through the opposite one.' : k === 2 ? 'This path never closes. If the ship flies on forever, it comes as close as you like to every point.' : 'The ship is back where it started, and it flies in the same direction as before.'}</p>`; }; show();
    return {destroy() { dead = true; cancelAnimationFrame(id); b.destroy(); }};
  };

  /* Shortest way between two points of the flat torus */
  Fig.tdist = el => {
    const {stage, side} = frame(el); let A = [.15, .25], B = [.85, .8], all = false;
    const best = () => { let m = [9]; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) { const q = add(B, [i, j]), d = dist(A, q); if (d < m[0]-1e-9) m = [d, q]; } return m; };
    const b = new Board(stage, {view: [-.62, -.62, 1.62, 1.62], label: 'Two points in a square with glued sides and the shortest path between them', moved: () => show(), paint: b => {
      const [, q] = best(); b.poly(SQ, 'f-w'); if (all) for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) if (i || j) { frameSq(b, [i, j], 0); b.dot(add(A, [i, j]), 'dw', 4); b.dot(add(B, [i, j]), 'dy', 4); }
      b.line(A, B, 'orange dsh'); if (all) b.line(A, q, 'yel');
      else { const cut = [0, 1]; for (const c of [0, 1]) for (const e of [0, 1]) { const t = (e-A[c])/((q[c]-A[c]) || 1e-12); if (t > 0 && t < 1) cut.push(t); } cut.sort((x, y) => x-y); for (let i = 1; i < cut.length; i++) { const p = mix(A, q, cut[i-1]), r = mix(A, q, cut[i]), m = mid(p, r), f = [Math.floor(m[0]), Math.floor(m[1])]; if (cut[i]-cut[i-1] > 1e-6) b.line(sub(p, f), sub(r, f), 'yel'); } }
      frameSq(b); b.text(A, 'A', -16, -10); b.text(B, 'B', 16, -10);
    }});
    const set = f => p => f(p.map(x => P2.clamp(x, .02, .98))); b.handle({name: 'A', color: 'ink', get: () => A, set: set(p => { if (dist(p, B) > .05) A = p; })}); b.handle({name: 'B', color: 'green', get: () => B, set: set(p => { if (dist(p, A) > .05) B = p; })});
    buttons(side, [['Show the copies', x => { all = !all; x.setAttribute('aria-pressed', all); show(); b.update(); }]])[0].setAttribute('aria-pressed', false); const o = out(side);
    const show = () => { const [d] = best(); o.innerHTML = row('Shortest path', num(d, 3), 'green') + row('Path inside the square', num(dist(A, B), 3), 'orange') + `<p>${all ? 'Every square is a copy of the same world. The shortest path goes to the nearest copy of <var>B</var>.' : d < dist(A, B)-1e-6 ? 'It is shorter to leave through a side.' : 'Here it is best to stay inside.'}</p>`; }; show(); return b;
  };

  /* Polygons with glued sides: corners are matched by the computer */
  const W = {Torus: ['abAB', 'flat', 'A torus, the surface of a ring'], Sphere: ['aAbB', 'round, like the sphere', 'A sphere: the square closes up like a purse'], 'Klein bottle': ['abAb', 'flat', 'A Klein bottle. It has no inside and no outside'], 'Projective plane': ['abab', 'round, like the sphere', 'The projective plane: opposite points of the edge are the same point'], 'Two holes': ['abABcdCD', 'hyperbolic', 'A surface with two holes, like a pretzel with two loops']};
  const glue = w => { // corner i is the start of side i; a capital letter runs backward
    const n = w.length, f = [...Array(n).keys()], find = i => f[i] === i ? i : find(f[i]), join = (i, j) => f[find(i)] = find(j), ends = i => w[i] === w[i].toLowerCase() ? [i, (i+1)%n] : [(i+1)%n, i];
    for (let i = 0; i < n; i++) for (let j = i+1; j < n; j++) if (w[i].toLowerCase() === w[j].toLowerCase()) { const p = ends(i), q = ends(j); join(p[0], q[0]); join(p[1], q[1]); }
    const c = [...Array(n).keys()].map(find), u = [...new Set(c)]; return {n, cls: c.map(x => u.indexOf(x)), V: u.length, E: n/2, chi: u.length-n/2+1};
  };
  window.GLUE = {W, glue};
  const SC = {a: ['orange', 'f-r'], b: ['purple', 'f-b'], c: ['yel', 'f-y'], d: ['ink', 'f-k']}, sides = (b, w, P, path) => [...w].forEach((ch, i) => { const k = ch.toLowerCase(), p = P[i], q = P[(i+1)%P.length], back = ch !== k, pt = path ? path(p, q) : [p, q], m = pt.length >> 1; b.path(pt, SC[k][0]); const x = pt.length > 2 ? [pt[m-1], pt[m+1]] : pt; head(b, back ? x[1] : x[0], back ? x[0] : x[1], SC[k][1] + ' edge0', 'abcd'.indexOf(k) % 2+1); });
  Fig.gluings = (el, o = {}) => {
    const {stage, side} = frame(el), names = Object.keys(W); let k = o.k || 0;
    const b = new Board(stage, {view: [-1.25, -1.2, 1.25, 1.2], label: 'A polygon whose sides are glued in pairs', paint: b => { const w = W[names[k]][0], g = glue(w), P = Array.from({length: g.n}, (_, i) => at(O, 1, (-90-180/g.n+360*i/g.n)*D)); b.poly(P, 'f-w'); P.forEach((p, i) => b.angle(P[(i+1)%g.n], p, P[(i+g.n-1)%g.n], ['f-r', 'f-y', 'f-b'][g.cls[i]], 34)); sides(b, w, P); P.forEach((p, i) => b.dot(p, ['dr', 'dy', 'db'][g.cls[i]], 6)); }});
    const bs = buttons(side, names.map((t, i) => [t, () => go(i)])), r = out(side), go = i => { k = i; press(bs, i); const [w, geo, txt] = W[names[i]], g = glue(w); r.innerHTML = `<p>${txt}.</p>` + row('Corners after gluing, ' + vr('V'), g.V) + row('Sides after gluing, ' + vr('E'), g.E) + row('Pieces, ' + vr('F'), 1) + row(`${vr('V')} − ${vr('E')} + ${vr('F')}`, num(g.chi, 0), 'big') + row('Its even geometry', geo); b.update(); }; go(k); return b;
  };

  /* Regular octagon in the hyperbolic plane */
  Fig.octagon = el => {
    const {stage, side} = frame(el), H = Hyp, best = Math.sqrt(Math.cos(Math.PI/4)); let r = .4; const P = () => Array.from({length: 8}, (_, i) => at(O, r, (22.5+45*i)*D)), ang = () => { const p = P(); return H.angle(p[1], p[0], p[7]); };
    const b = new Board(stage, {view: [-1.1, -1.08, 1.1, 1.08], label: 'A regular octagon in the Poincare disk', paint: b => { const p = P(); b.circle(O, 1, 'f-sea'); b.poly(p.flatMap((x, i) => H.seg(x, p[(i+1)%8], 24)), 'f-w'); sides(b, 'abABcdCD', p, (x, y) => H.seg(x, y, 24)); b.circle(O, 1, 'ink'); }});
    let stop = () => {}; const i = slider(side, 'Size of the octagon', .1, .95, r, .005, v => { stop(); r = v; show(); b.update(); }); buttons(side, [['Make the corners fit', () => { stop(); const a = r; stop = Geo.tween(900, u => { r = a+(best-a)*u; i.value = r; show(); b.update(); }); }]]); const o = out(side);
    const show = () => { const a = ang()/D, S = 8*a; o.innerHTML = row('Each corner', num(a, 1) + '°') + row('All eight corners together', num(S, 1) + '°', 'big') + row('Area', num((1080-S)*D)) + `<p>${Math.abs(S-360) < 1.5 ? 'The eight corners fit around one point. The octagon can be glued without a crease.' : S > 360 ? 'Too much for one point. Make the octagon larger.' : 'Not enough for one point. Make it smaller.'}</p>`; }; show(); return b;
  };

  /* Looking around in a small flat world */
  Fig.sky = el => {
    const {stage, side} = frame(el); let R = .35;
    const b = new Board(stage, {view: [-1.6, -1.6, 1.6, 1.6], label: 'Copies of a square world with a circle of sight around each copy of the Earth', paint: b => {
      const L = [-2, -1, 0, 1, 2]; b.poly([[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]], 'f-w'); for (const x of L) for (const y of L) b.poly([[x-.5, y-.5], [x+.5, y-.5], [x+.5, y+.5], [x-.5, y+.5]], 'grid');
      b.circle(O, R, 'f-y a5'); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) b.circle([x, y], R, 'purple'); b.circle(O, R, 'yel');
      for (const x of L) for (const y of L) b.dot([x, y], x || y ? 'dw' : 'dr', x || y ? 4 : 6);
      if (R > .5 && R < 1.6) { const z = Math.sqrt(R*R-.25); if (z < 1.55) { for (const s of [1, -1]) { b.dot([.5, s*z], 'dr', 6); b.dot([-.5, s*z], 'dr', 6); } b.text([.5, z], '1', 14, -8); b.text([-.5, z], '1', -14, -8); b.text([.5, -z], '2', 14, 10); b.text([-.5, -z], '2', -14, 10); } }
    }});
    slider(side, 'How far we can see', .1, 1.2, R, .01, v => { R = v; show(); b.update(); }); const o = out(side);
    const show = () => { o.innerHTML = row('Width of the world', '1.00') + row('How far we can see', num(R), 'green') + `<p>${R <= .5 ? 'Our circle of sight does not meet its copies. We cannot notice that the world is finite.' : R < 1 ? 'The circle overlaps its copies. The points marked 1 are <strong>the same place</strong>, seen in two opposite directions. So are the points marked 2.' : 'Now we can even see ourselves, as we were long ago.'}</p>`; }; show(); return b;
  };

}
