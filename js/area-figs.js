/* Unit 4, section "What is area?": counting squares, and the first area formulas */
{
  const P2 = Plane, {Board, mix, mid, area} = P2, {frame, out, slider, buttons, press, row, num} = UI;

  /* Squeeze a convex figure between the squares inside it and the squares that touch it */
  // the figure's left and right end at height y, or null
  const polyChord = P => y => { const x = []; P.forEach((p, i) => { const q = P[(i+1)%P.length]; if ((p[1]-y)*(q[1]-y) <= 0) { if (p[1] === q[1]) x.push(p[0], q[0]); else x.push(p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1])); } }); return x.length ? [Math.min(...x), Math.max(...x)] : null; };
  const diskChord = (c, r) => y => { const d = r*r-(y-c[1])**2; return d < 0 ? null : [c[0]-Math.sqrt(d), c[0]+Math.sqrt(d)]; };
  // for each row of squares with side h: the run of squares inside, and the run of squares that touch
  const rows = (chord, tips, h) => { const e = 1e-7, R = []; let inside = 0, touch = 0;
    for (let j = 0; j < 6/h; j++) { const y = j*h, a = chord(y), b = chord(y+h), t = [a, b, ...tips.filter(p => p[1] > y+e && p[1] < y+h-e).map(p => [p[0], p[0]])].filter(Boolean); if (!t.length) continue;
      const l = Math.min(...t.map(c => c[0])), r = Math.max(...t.map(c => c[1])), T = r-l > e && !(t.length === 1) ? [Math.floor(l/h+e), Math.ceil(r/h-e)] : null, I = a && b ? [Math.ceil(Math.max(a[0], b[0])/h-e), Math.floor(Math.min(a[1], b[1])/h+e)] : null;
      if (T) touch += T[1]-T[0]; const ok = I && I[1] > I[0]; if (ok) inside += I[1]-I[0]; R.push([y, T, ok ? I : null]); }
    return {R, inside, touch}; };
  window.SQUARES = {rows, polyChord, diskChord};
  Fig.squares = el => {
    const {stage, side} = frame(el), S = [1, .5, .25, .125], names = ['1', '1/2', '1/4', '1/8'], c = [4, 3], r = 2.4; let k = 0, disk = false, T = [[.8, .6], [7.3, 1.4], [3.1, 5.6]];
    const count = () => { const h = S[k], q = disk ? rows(diskChord(c, r), [[c[0]-r, c[1]], [c[0]+r, c[1]], [c[0], c[1]-r], [c[0], c[1]+r]], h) : rows(polyChord(T), T, h); return {...q, h}; };
    const b = new Board(stage, {view: [-.3, -.3, 8.3, 6.3], label: 'A figure on squared paper, with the squares inside it and the squares that touch it', moved: () => show(), paint: b => {
      const {R, h} = count(), box = (y, [i, j], cls) => b.poly([[i*h, y], [j*h, y], [j*h, y+h], [i*h, y+h]], cls);
      for (const [y, t] of R) if (t) box(y, t, 'f-r a5'); for (const [y, , i] of R) if (i) box(y, i, 'f-y');
      for (let x = 0; x <= 8+1e-9; x += h) b.line([x, 0], [x, 6], 'grid'); for (let y = 0; y <= 6+1e-9; y += h) b.line([0, y], [8, y], 'grid');
      if (disk) b.circle(c, r, 'ink'); else b.poly(T, 'ink');
    }});
    T.forEach((_, i) => b.handle({name: 'corner ' + 'ABC'[i], color: 'ink', show: () => !disk, get: () => T[i], set: p => { const Q = T.map((q, j) => j === i ? [P2.clamp(p[0], 0, 8), P2.clamp(p[1], 0, 6)] : q); if (Math.abs(area(...Q)) > 1.5) T = Q; }}));
    const bs = buttons(side, [['Triangle', () => set(false)], ['Disk', () => set(true)]]);
    const hs = buttons(side, names.map((n, i) => ['Side ' + n, () => { k = i; press(hs, i); show(); b.update(); }])), o = out(side);
    const show = () => { const {inside, touch, h} = count(), a = inside*h*h, z = touch*h*h; o.innerHTML = row('Squares inside', `${inside} · ${num(h*h, h < .5 ? 4 : 2)} = ${num(a)}`, 'green') + row('All colored squares', `${touch} · ${num(h*h, h < .5 ? 4 : 2)} = ${num(z)}`, 'orange') + row('The area is between', `${num(a)} and ${num(z)}`, 'big') + (k === 3 ? `<p>Formula: ${disk ? 'π · 2.4² ≈ ' + num(Math.PI*r*r) : '½ · base · height ≈ ' + num(Math.abs(area(...T)))}</p>` : '<p>Take smaller squares. The two numbers come closer together.</p>'); };
    const set = d => { disk = d; press(bs, +d); show(); b.update(); };
    press(hs, 0); set(false); return b;
  };

  /* Rectangle, parallelogram, triangle */
  const N = (b, p, t, x, y) => b.text(p, t, x, y);
}
