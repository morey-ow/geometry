/* Hyperbolic geometry in the Poincare disk, and the figures for Unit 9 */
window.Hyp = (() => {
  // points of the disk are pairs [x, y] with x*x + y*y < 1, used as complex numbers
  const mulc = (a, b) => [a[0]*b[0]-a[1]*b[1], a[0]*b[1]+a[1]*b[0]], conj = a => [a[0], -a[1]], divc = (a, b) => { const n = b[0]*b[0]+b[1]*b[1]; return [(a[0]*b[0]+a[1]*b[1])/n, (a[1]*b[0]-a[0]*b[1])/n]; };
  // move the point a to the center, and back again
  const to0 = (a, z) => divc([z[0]-a[0], z[1]-a[1]], (p => [1-p[0], -p[1]])(mulc(conj(a), z))), from0 = (a, z) => to0([-a[0], -a[1]], z);
  const abs = z => Math.hypot(z[0], z[1]), dist = (a, b) => 2*Math.atanh(Math.min(abs(to0(a, b)), 1-1e-15));
  const seg = (a, b, n = 60) => { const w = to0(a, b); return Array.from({length: n+1}, (_, i) => { const r = Math.tanh(i/n*Math.atanh(Math.min(abs(w), .999999))), k = r/(abs(w) || 1); return from0(a, [w[0]*k, w[1]*k]); }); };
  // ends on the edge of the whole line through a in the direction of b
  const ends = (a, b) => { const w = to0(a, b), k = 1/abs(w); return [from0(a, [-w[0]*k, -w[1]*k]), from0(a, [w[0]*k, w[1]*k])]; };
  const line = (a, b, n = 90) => { const w = to0(a, b), t = Math.atan2(w[1], w[0]); return Array.from({length: n+1}, (_, i) => { const r = Math.sin(((i/n)*2-1)*Math.PI/2); return from0(a, [r*Math.cos(t), r*Math.sin(t)]); }); };
  const angle = (a, v, b) => { const x = to0(v, a), y = to0(v, b); return Math.atan2(Math.abs(x[0]*y[1]-x[1]*y[0]), x[0]*y[0]+x[1]*y[1]); };
  // two lines given by their ends cross exactly when the ends alternate around the edge
  const cross = (e, f) => { const A = p => Math.atan2(p[1], p[0]), s = A(e[0]), n = x => ((x-s)%(2*Math.PI)+2*Math.PI)%(2*Math.PI), m = n(A(e[1])); return (n(A(f[0])) < m) !== (n(A(f[1])) < m); };
  const circle = (c, R, n = 72) => { const r = Math.tanh(R/2); return Array.from({length: n+1}, (_, i) => from0(c, [r*Math.cos(2*Math.PI*i/n), r*Math.sin(2*Math.PI*i/n)])); };
  const keep = (p, m = .97) => { const r = abs(p); return r > m ? [p[0]*m/r, p[1]*m/r] : p; };
  return {to0, from0, abs, dist, seg, ends, line, angle, cross, circle, keep};
})();
{
  const H = Hyp, P2 = Plane, {Board, D, at} = P2, {h, frame, out, note, slider, buttons, press, row, vr, num, steps} = UI, deg = r => r/D, V = [-1.14, -1.1, 1.14, 1.1];
  const disk = b => { b.circle([0, 0], 1, 'f-sea'); }, mark = (b, a, v, c, cls, r = 22) => { const x = H.to0(v, a), y = H.to0(v, c), t0 = Math.atan2(x[1], x[0]), dt = Math.atan2(x[0]*y[1]-x[1]*y[0], x[0]*y[0]+x[1]*y[1]), k = Math.min(.5, r/b.s/(1-H.abs(v)**2)); b.poly([v, ...Array.from({length: 17}, (_, i) => H.from0(v, [k*Math.cos(t0+dt*i/16), k*Math.sin(t0+dt*i/16)]))], cls); };

  /* Many parallels through one point */
  Fig.hparallels = el => {
    const {stage, side} = frame(el), L = [[-.62, -.42], [.62, -.42]]; let P = [0, .28], t = 12, fan = false;
    const b = new Board(stage, {view: V, label: 'The Poincare disk with a line and many lines through a point', moved: () => show(), paint: b => { disk(b); const e = H.ends(...L), q = a => H.from0(P, [.3*Math.cos(a), .3*Math.sin(a)]); if (fan) for (let i = 0; i < 36; i++) { const a = i*5*D, c = H.cross(e, H.ends(P, q(a))); b.path(H.line(P, q(a)), c ? 'wht w3' : 'yel w2'); } b.path(H.line(...L), 'wht'); if (!fan) { const c = H.cross(e, H.ends(P, q(t*D))); b.path(H.line(P, q(t*D)), c ? 'orange' : 'yel'); } b.circle([0, 0], 1, 'ink'); b.text(H.line(...L)[72], 'ℓ', 0, 20, 'on'); b.text(P, 'P', 0, -22, 'on'); }});
    b.handle({name: 'P', color: 'ink', get: () => P, set: p => { const o = P; P = H.keep(p, .9); if (Math.abs(sideOf(P)) < .06) P = o; }}); const sideOf = p => { const w = H.to0(L[0], L[1]), z = H.to0(L[0], p); return w[0]*z[1]-w[1]*z[0]; };
    slider(side, 'Turn the line through <var>P</var>', -90, 90, t, 1, v => { t = v; fan = false; fb.setAttribute('aria-pressed', false); show(); b.update(); }); const [fb] = buttons(side, [['Show many lines at once', x => { fan = !fan; x.setAttribute('aria-pressed', fan); show(); b.update(); }]]); const o = out(side);
    const show = () => { const e = H.ends(...L); let c = 0; for (let i = 0; i < 1800; i++) if (!H.cross(e, H.ends(P, H.from0(P, [.3*Math.cos(i*.1*D), .3*Math.sin(i*.1*D)])))) c++; const m = H.cross(e, H.ends(P, H.from0(P, [.3*Math.cos(t*D), .3*Math.sin(t*D)]))); o.innerHTML = row('Directions through ' + vr('P') + ' that miss ' + vr('ℓ') + ' (of 180°)', num(c/10, 0) + '°', 'green') + `<p>${fan ? 'Green lines are all parallel to <var>ℓ</var>. White lines meet it. Move <var>P</var> closer to <var>ℓ</var> and farther away.' : m ? 'This line meets <var>ℓ</var>.' : 'This line is <strong>parallel</strong> to <var>ℓ</var>. Keep turning: so are many others.'}</p>`; }; show(); return b;
  };

  /* Two points: line and distance */
  Fig.hline = el => {
    const {stage, side} = frame(el); let A = [-.86, .05], B = [.4, .78];
    const b = new Board(stage, {view: V, label: 'Two points in the Poincare disk and the line through them', moved: () => show(), paint: b => { disk(b); b.path(H.line(A, B), 'wht dsh'); b.line(A, B, 'orange dsh'); b.path(H.seg(A, B), 'yel'); b.circle([0, 0], 1, 'ink'); for (const [p, t] of [[A, 'A'], [B, 'B']]) b.name(p, t, [p[0]*1.4+.001, p[1]*1.4-.01], 22, 'on'); }}), set = f => p => f(H.keep(p));
    b.handle({name: 'A', color: 'green', get: () => A, set: set(p => { if (H.dist(p, B) > .1) A = p; })}); b.handle({name: 'B', color: 'green', get: () => B, set: set(p => { if (H.dist(p, A) > .1) B = p; })});
    buttons(side, [['Put A at the center', () => { A = [0, 0]; show(); b.update(); }]]); const o = out(side), show = () => { const flat = (() => { let x = 0; for (let i = 1; i <= 400; i++) { const p = P2.mix(A, B, (i-1)/400), q = P2.mix(A, B, i/400), m = P2.mid(p, q); x += 2*P2.dist(p, q)/(1-m[0]**2-m[1]**2); } return x; })(), d = H.dist(A, B); o.innerHTML = row('Green path (hyperbolic line)', num(d, 3), 'green') + row('Orange path (looks straight)', num(flat, 3), 'orange') + `<p>${flat-d < .0015 ? 'The line passes through the center, or very near it. Then it is a diameter and looks straight.' : 'Green looks longer to us. Measured inside the disk, it is shorter.'}</p>`; }; show(); return b;
  };

  /* Triangle */
  const TR = {Medium: [[-.05, .62], [-.6, -.4], [.6, -.35]], Small: [[0, .12], [-.12, -.08], [.12, -.08]], 'Very large': [[0, .97], [-.84, -.485], [.84, -.485]]};
  Fig.htriangle = (el, o = {}) => {
    const {stage, side} = frame(el); let P = TR[o.start || 'Medium'].map(p => [...p]);
    const b = new Board(stage, {view: V, label: 'A triangle in the Poincare disk', moved: () => show(), paint: b => { disk(b); const s = [0, 1, 2].map(i => H.seg(P[i], P[(i+1)%3])); b.poly(s.flat(), 'f-r'); [0, 1, 2].forEach(i => mark(b, P[(i+1)%3], P[i], P[(i+2)%3], 'f-y')); s.forEach(x => b.path(x, 'wht')); b.circle([0, 0], 1, 'ink'); const c = [0, 1].map(k => (P[0][k]+P[1][k]+P[2][k])/3); P.forEach((p, i) => b.name(p, 'ABC'[i], c, 20, 'on')); }});
    P.forEach((_, i) => b.handle({name: 'ABC'[i], color: 'green', get: () => P[i], set: p => { const old = P[i]; P[i] = H.keep(p, .975); if (Math.min(...[0, 1, 2].map(j => H.angle(P[(j+1)%3], P[j], P[(j+2)%3]))) < 1e-4 || Math.min(H.dist(P[0], P[1]), H.dist(P[1], P[2]), H.dist(P[2], P[0])) < .08) P[i] = old; }}));
    buttons(side, Object.keys(TR).map(k => [k, () => { P = TR[k].map(p => [...p]); show(); b.update(); }])); const r = out(side);
    const show = () => { const a = [0, 1, 2].map(i => deg(H.angle(P[(i+1)%3], P[i], P[(i+2)%3]))), S = a[0]+a[1]+a[2]; r.innerHTML = a.map((x, i) => row('Angle ' + vr('ABC'[i]), num(x, 1) + '°')).join('') + row('Angle sum', num(S, 1) + '°', 'big') + `<div class="sum" role="img" aria-label="Angle sum on a scale from 0 to 270 degrees">${a.map((x, i) => `<i class="s${i}" style="width:${x/2.7}%"></i>`).join('')}<u style="left:66.667%"><span>180°</span></u></div>` + row('Defect (180° − sum)', num(180-S, 1) + '°') + row('Area = defect in radians', num((180-S)*D, 3), 'orange'); }; show(); return b;
  };

  /* Equal steps toward the edge */
  Fig.hwalk = el => {
    const {stage, side} = frame(el); let n = 4; const st = .7;
    const b = new Board(stage, {view: V, label: 'Equal steps from the center toward the edge of the disk', paint: b => { disk(b); b.line([-1, 0], [1, 0], 'wht w3'); for (let i = 0; i <= n; i++) b.poly(H.circle([Math.tanh(i*st/2), 0], .3, 40), i === n ? 'f-r' : 'f-y'); b.circle([0, 0], 1, 'ink'); }});
    slider(side, 'Number of steps', 0, 12, n, 1, v => { n = v; show(); b.update(); }); const o = out(side), show = () => { const r = Math.tanh(n*st/2); o.innerHTML = row('Distance walked', num(n*st, 1), 'green') + row('Position in the disk, ' + vr('r'), num(r, 5), 'orange') + row('Gap to the edge, as we see it', num(1-r, 5)) + '<p>All the circles have the same hyperbolic size, and all the steps have the same hyperbolic length.</p>'; }; show(); return b;
  };

  /* Tiling, colored pixel by pixel */
  Fig.htiling = (el, o = {}) => {
    const {stage, side} = frame(el); stage.classList.add('globe'); const cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'The Poincare disk covered with equal tiles. Drag to move.'); cv.tabIndex = 0; cv.style.cursor = 'grab'; cv.style.objectFit = 'contain'; stage.append(cv);
    let p = 7, q = 3, c0 = [0, 0], tw = [1, 0], N = 420, dead = false, queued = false, settle; // the view sends 0 to c0 after a turn tw
    const col = [Geo.COL.sea, Geo.COL.white, Geo.COL.green, Geo.COL.orange];
    const draw = () => { queued = false; if (dead) return; cv.width = cv.height = N; const im = c.createImageData(N, N), d = im.data, A = Math.PI/p, cp = Math.cos(A), sp = Math.sin(A), cq = Math.cos(Math.PI/q), k = Math.sqrt(cq*cq-sp*sp), cx = cq/k, r2 = (sp/k)**2, inner = Math.tanh(.1);
      for (let j = 0, i = 0; j < N; j++) for (let l = 0; l < N; l++, i += 4) { let x = ((l+.5)/N*2-1)*1.03, y = (1-(j+.5)/N*2)*1.03; const R = x*x+y*y; if (R > 1.0) { continue; }
        // undo the motion: z -> tw * (z - c0) / (1 - conj(c0) z)
        const nx = x-c0[0], ny = y-c0[1], dx = 1-(c0[0]*x+c0[1]*y), dy = -(c0[0]*y-c0[1]*x), m = dx*dx+dy*dy, u = (nx*dx+ny*dy)/m, v = (ny*dx-nx*dy)/m; x = u*tw[0]-v*tw[1]; y = u*tw[1]+v*tw[0];
        let f = 0, it = 0; for (; it < 60; it++) { let ch = false; if (y < 0) { y = -y; f ^= 1; ch = true; } const s = -x*sp+y*cp; if (s > 0) { x += 2*s*sp; y -= 2*s*cp; f ^= 1; ch = true; } const ex = x-cx, e = ex*ex+y*y; if (e < r2) { const g = r2/e; x = cx+ex*g; y *= g; f ^= 1; ch = true; } if (!ch) break; }
        const z = Math.hypot(x, y), K = z < inner ? col[3] : col[f]; const edge = Math.min(1, (1-Math.sqrt(R))*N*.5); d[i] = K[0]; d[i+1] = K[1]; d[i+2] = K[2]; d[i+3] = 255*edge; }
      c.putImageData(im, 0, 0); }; const upd = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } clearTimeout(settle); if (N < 700) settle = setTimeout(() => { N = 700; draw(); }, 200); };
    // move so that the point a goes to b
    const move = (a, b) => { // new inverse = old inverse after the translation taking b to a
      const T = z => H.from0(a, H.to0(b, z)), inv = z => { const w = H.to0(c0, z); return [w[0]*tw[0]-w[1]*tw[1], w[0]*tw[1]+w[1]*tw[0]]; }, F = z => inv(T(z)); // F(z) = tw' (z - c') / (1 - conj(c') z)
      const back = H.from0(b, H.to0(a, c0)), c1 = back, e = F([(c1[0]+.01), c1[1]]), g = H.to0(c1, [c1[0]+.01, c1[1]]); const n = Math.hypot(...g)*Math.hypot(...e); c0 = c1; tw = [(e[0]*g[0]+e[1]*g[1])/n, (e[1]*g[0]-e[0]*g[1])/n]; if (H.abs(c0) > .9999) c0 = H.keep(c0, .9999); N = 340; upd(); };
    const pos = e => { const r = cv.getBoundingClientRect(), k = 2.06/Math.min(r.width, r.height); return H.keep([(e.clientX-r.left-r.width/2)*k, (r.top+r.height/2-e.clientY)*k], .93); }; let last = null;
    cv.addEventListener('pointerdown', e => { last = pos(e); cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', e => { if (!last) return; const n = pos(e); move(last, n); last = n; }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => last = null);
    cv.addEventListener('keydown', e => { const m = {ArrowLeft: [.12, 0], ArrowRight: [-.12, 0], ArrowUp: [0, -.12], ArrowDown: [0, .12]}[e.key]; if (m) { e.preventDefault(); move([0, 0], m); } });
    const K = [[7, 3], [5, 4], [4, 6]]; steps(side, ['7-sided tiles', '5-sided tiles', '4-sided tiles'], i => { [p, q] = K[i]; show(); upd(); }); let stop = () => {}; buttons(side, [['Take a walk', () => { stop(); let u = 0; stop = Geo.tween(4000, v => { move([0, 0], [-(v-u)*1.6, (v-u)*.5]); u = v; }); }]]); const o2 = out(side);
    const show = () => { o2.innerHTML = row('Sides of each tile', p) + row('Tiles at each vertex', q) + row('Angle of each tile', num(360/q, 0) + '°') + row('In the flat plane that angle would be', num(180-360/p, 1) + '°') + '<p>All tiles have the same size, and so do all the orange dots. Drag the disk to bring any tile to the middle.</p>'; }; show(); draw(); return {destroy() { dead = true; stop(); clearTimeout(settle); }};
  };

  /* Circumference over diameter in the three geometries */
  window.ratioCurves = (r, max = 3) => { const W = 340, Hh = 220, X = x => 30+x/max*(W-60), Y = v => 10+(9-Math.min(v, 9))/9*(Hh-42), f = {s: x => Math.PI*Math.sin(x)/x, e: () => Math.PI, h: x => Math.PI*Math.sinh(x)/x}, pts = g => 'M' + Array.from({length: 91}, (_, i) => Math.max(.001, i/90*max)).filter(x => f[g](x) <= 9.05).map(x => X(x).toFixed(1) + ' ' + Y(f[g](x)).toFixed(1)).join('L'); return `<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Circumference over diameter as the radius grows, in three geometries"><path d="M30 10V${Hh-32}H${W-14}" class="ax"/><path d="${pts('s')}" class="cv c-y"/><path d="${pts('e')}" class="cv c-k"/><path d="${pts('h')}" class="cv c-r"/><path d="M${X(r)} 10V${Hh-32}" class="ax dash"/>${['s', 'e', 'h'].map(g => f[g](r) <= 9 ? `<circle cx="${X(r)}" cy="${Y(f[g](r))}" r="5" class="dt2"/>` : '').join('')}<text x="24" y="${Y(Math.PI)+5}" text-anchor="end">π</text><text x="24" y="${Y(0)+4}" text-anchor="end">0</text>${[1, 2, 3].map(d => `<text x="${X(d)}" y="${Hh-14}" text-anchor="middle">${d}</text>`).join('')}<text x="${X(1.72)}" y="${Y(7)}" text-anchor="end">hyperbolic</text><text x="${X(.12)}" y="${Y(Math.PI)-8}">flat</text><text x="${X(1.6)}" y="${Y(1)}" text-anchor="end">sphere</text></svg>`; };
  Fig.hcircle = el => {
    const {stage, side} = frame(el); let R = 1.5, c = [0, 0];
    const b = new Board(stage, {view: V, label: 'A circle in the Poincare disk', moved: () => b.update(), paint: b => { disk(b); b.poly(H.circle(c, R), 'f-y'); b.path(H.circle(c, R), 'orange'); const e = H.from0(c, [Math.tanh(R/2)*Math.cos(.6), Math.tanh(R/2)*Math.sin(.6)]); b.path(H.seg(c, e), 'ink'); b.text(H.seg(c, e)[30], 'R', -8, -12, 'dark'); b.circle([0, 0], 1, 'ink'); }});
    b.handle({name: 'the center', color: 'ink', get: () => c, set: p => c = H.keep(p, .9)}); slider(side, 'Radius ' + vr('R'), .05, 3, R, .05, v => { R = v; show(); b.update(); }); const g = h('<div class="curve"></div>'), o = out(side); side.insertBefore(g, o);
    const show = () => { g.innerHTML = ratioCurves(R); o.innerHTML = row('Circumference', num(2*Math.PI*Math.sinh(R)), 'orange') + row(vr('C') + ' ÷ 2' + vr('R'), num(Math.PI*Math.sinh(R)/R, 3), 'big'); }; show(); return b;
  };
}
