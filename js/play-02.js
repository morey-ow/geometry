/* Figures to play with in Chapter 2, The sphere. Fig.name(el, opts) builds the figure inside el and returns {destroy}. */
{
  const G = Geo, {D, PI} = G;
  const {h, num, big, frame, out, slider, buttons, press, row, vr} = UI;

  /* 0. Turning globe with the three-right-angle triangle (home page picture) */
  Fig.hero = el => {
    const A = [0, 0, 1], B = G.polar(PI/2, 0), C = G.polar(PI/2, PI/2);
    const g = new G.Globe(el, {yaw: 38, pitch: 24, fit: .46, land: true, res: 460, label: 'A globe with a triangle that has three right angles: one corner at the North Pole and two on the equator.',
      regions: g => g.fill(G.region.triangle(A, B, C), 'orange', .93, .5),
      paint: g => { for (const [p, q, r] of [[A, B, C], [B, C, A], [C, A, B]]) { g.line(G.arc(p, q), {width: 3.5, back: .5}); g.cornerMark(p, q, r, .2); g.text(G.walk(p, G.toward(p, G.unit([1, 1, 1])), .36), '90°', {dx: 0, dy: 0, size: g.w < 420 ? 17 : 21, italic: false, back: .15}); } }});
    let id, last; const seen = new IntersectionObserver(e => { cancelAnimationFrame(id); last = 0; if (e[0].isIntersecting && !G.calm()) id = requestAnimationFrame(turn); });
    let hold = 0; el.addEventListener('pointerdown', () => hold = performance.now() + 6000);
    const turn = t => { if (last && t > hold) { g.yaw += Math.min(60, t-last)*.006; g.draw(); } last = t; id = requestAnimationFrame(turn); };
    seen.observe(el); return {destroy() { cancelAnimationFrame(id); seen.disconnect(); g.destroy(); }};
  };

  /* 1. Slice the sphere with a plane */
  Fig.slice = el => {
    const {stage, side} = frame(el); let d = .55;
    const square = () => [45, 135, 225, 315].map(a => [1.5*Math.cos(a*D), 1.5*Math.sin(a*D), d]);
    const pl = (g, pts, a) => { const c = g.ctx; c.beginPath(); for (const ring of pts) { ring.forEach((p, i) => { const s = g.project(p); c[i ? 'lineTo' : 'moveTo'](s[0], s[1]); }); c.closePath(); } c.fillStyle = G.css('green', a); c.fill('evenodd'); };
    const g = new G.Globe(stage, {yaw: 20, pitch: 22, fit: .33, label: 'A ball cut by a level plane. Drag to turn it.',
      under: g => pl(g, [square()], .55),
      paint: g => {
        const rho = Math.sqrt(1-d*d), ring = G.circle([0, 0, 1], Math.acos(d));
        const c = g.ctx; c.beginPath(); ring.forEach((p, i) => { const s = g.project(p); c[i ? 'lineTo' : 'moveTo'](s[0], s[1]); }); c.closePath(); c.fillStyle = G.css('green', .8); c.fill();
        // part of the plane in front of the ball
        const y = g.yaw*D, half = Array.from({length: 61}, (_, i) => { const t = y-PI/2+PI*i/60; return [rho*Math.cos(t), rho*Math.sin(t), d]; });
        // cut the square along the line through the axis, and keep the side facing the reader
        const f = p => p[0]*Math.cos(y)+p[1]*Math.sin(y), S = square(), front = [];
        S.forEach((a, i) => { const b = S[(i+1)%4], u = f(a), v = f(b); if (u >= 0) front.push(a); if (u*v < 0) front.push([a[0]+(b[0]-a[0])*u/(u-v), a[1]+(b[1]-a[1])*u/(u-v), d]); });
        pl(g, [front, half], .55);
        g.chord([0, 0, 0], [0, 0, d], {dash: [4, 4], alpha: .8});
        const e = [rho*Math.cos(y+1.1), rho*Math.sin(y+1.1), d]; g.chord([0, 0, d], e, {color: 'orange', width: 3}); g.chord([0, 0, 0], e, {alpha: .9});
        g.line(ring, {color: d === 0 ? 'orange' : 'white', width: d === 0 ? 5 : 3.5, back: .75});
        g.dot([0, 0, 0], {back: 1}); g.text([0, 0, 0], 'O', {dx: -14, dy: 10, back: 1});
      }});
    slider(side, 'Move the plane up or down', -.95, .95, d, .01, v => { d = Math.abs(v) < .035 ? 0 : v; show(); g.update(); });
    const o = out(side);
    const show = () => { const p = Math.sqrt(1-d*d); o.innerHTML = row('Distance from <var>O</var> to the plane', num(Math.abs(d)) + ' <var>R</var>') + row('Radius of the cut circle', num(p) + ' <var>R</var>', 'orange') + `<p>${d === 0 ? '<strong>A great circle.</strong> The plane passes through the center, so the circle is as large as it can be.' : 'A small circle. Its radius is less than <var>R</var>.'}</p>`; };
    show(); return g;
  };

  /* 2. Two routes on Earth */
  const TRIPS = [
    ['Chicago to Rome', 41.9, -87.6, 41.9, 12.5, 'Both cities have latitude 41.9° N. The short way climbs to about 54° N.'],
    ['Seoul to Washington', 37.57, 126.98, 38.90, -77.04, 'The short way passes over Alaska, close to the Arctic Ocean.'],
    ['Sydney to Santiago', -33.87, 151.21, -33.45, -70.67, 'South of the equator the short way bends toward the South Pole.'],
    ['Quito to Nairobi', -.18, -78.47, -1.29, 36.82, 'Both cities are almost on the equator, which is a great circle, so the two routes nearly agree.']
  ];
  Fig.flight = (el, o = {}) => {
    const {stage, side} = frame(el), KM = 6371; let k = 0, s = 1, stop = () => {}, A, B, best, flat, mid, hide = o.predict;
    const plane = (pts, s) => { const x = s*(pts.length-1), i = Math.min(pts.length-2, Math.floor(x)); return G.unit(G.add(G.mul(pts[i], 1-x+i), G.mul(pts[i+1], x-i))); };
    const g = new G.Globe(stage, {land: true, res: 560, fit: .45, label: 'Globe with two routes between two cities. Drag to turn it.',
      paint: g => {
        const L0 = G.pathLength(best), L1 = G.pathLength(flat);
        g.line(flat, {color: 'orange', width: 3, dash: [2, 7], alpha: 1}); g.line(best, {color: 'green', width: 3, dash: [2, 7]});
        const cut = (pts, L) => { const f = Math.min(1, s*L1/L); return pts.slice(0, Math.max(2, Math.round(f*(pts.length-1))+1)); };
        const a = cut(flat, L1), b = cut(best, L0); g.line(a, {color: 'orange', width: 5}); g.line(b, {color: 'green', width: 5});
        g.dot(A, {size: 6}); g.dot(B, {size: 6}); if (s < 1) { g.dot(a.at(-1), {color: 'orange', size: 7}); g.dot(b.at(-1), {color: 'green', size: 7}); }
        const [c1, c2] = TRIPS[k][0].split(' to '); g.text(A, c1, {dx: 0, dy: 22, size: 15, italic: false}); g.text(B, c2, {dx: 0, dy: 22, size: 15, italic: false});
      }});
    const map = h('<div class="map"><canvas role="img" aria-label="The same two routes on a flat map"></canvas></div>'), cv = map.firstChild;
    const drawMap = () => {
      const w = map.clientWidth, H = w*.46; if (!w) return; const r = Math.min(2.5, devicePixelRatio || 1); cv.width = w*r; cv.height = H*r; const c = cv.getContext('2d'); c.scale(r, r);
      c.fillStyle = G.css('sea'); c.fillRect(0, 0, w, H);
      const X = lon => (((lon-mid+540)%360+360)%360)/360*w, Y = lat => (80-lat)/160*H; c.fillStyle = G.css('land');
      for (const L of G.outlines()) for (const e of [-720, -360, 0, 360, 720]) { c.beginPath(); L.forEach((p, i) => c[i ? 'lineTo' : 'moveTo']((p[0]-mid+e+180)/360*w, Y(p[1]))); c.fill(); }
      for (const [pts, col] of [[flat, 'orange'], [best, 'green']]) { c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](X(G.lam(p)/D), Y(90-G.phi(p)/D))); c.strokeStyle = G.css(col); c.lineWidth = 3; c.stroke(); }
      for (const p of [A, B]) { c.beginPath(); c.arc(X(G.lam(p)/D), Y(90-G.phi(p)/D), 4, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = G.css('ink'); c.stroke(); }
    };
    const bs = buttons(side, TRIPS.map((t, i) => [t[0], () => pick(i)])); side.append(map); const r = out(side);
    buttons(side, [['Fly both routes', () => { stop(); hide = false; stop = G.tween(3200, v => { s = v; g.update(); }, tell); }]])[0].classList.add('main');
    function tell() {
      const x = KM*G.angle(A, B), y = KM*G.pathLength(flat), note = TRIPS[k][5];
      if (hide) { r.innerHTML = row('Straight line on the flat map', '?', 'orange') + row('Great circle', '?', 'green') + '<p>Make a prediction, then fly both routes.</p>'; return; }
      r.innerHTML = row('Straight line on the flat map', big(y) + ' km', 'orange') + row('Great circle', big(x) + ' km', 'green') + `<p>${y-x > 5 ? `The great circle saves about ${big(y-x)} km. ` : ''}${note}</p>`;
    }
    function pick(i) {
      stop(); s = 1; k = i; const [, a, b, c, d] = TRIPS[i]; const dl = ((d-b+540)%360+360)%360-180; mid = b+dl/2; A = G.ll(a, b); B = G.ll(c, d);
      best = G.arc(A, B, 200); flat = Array.from({length: 401}, (_, j) => G.ll(a+(c-a)*j/400, b+dl*j/400)); press(bs, i); drawMap();
      tell();
      g.face(best[100], (90-G.phi(best[100])/D)*.55);
    }
    pick(o.trip || 0); g.yaw = mid; g.pitch = 32; cancelAnimationFrame(g.anim); g.update();
    const ro = new ResizeObserver(drawMap); ro.observe(map); return {destroy() { stop(); ro.disconnect(); g.destroy(); }};
  };

  /* 3. Two points and their great circle */
  Fig.points = el => {
    const {stage, side} = frame(el); let A = G.ll(48, -10), B = G.ll(8, 62), spin = 0;
    const far = () => G.angle(A, B) > 178*D;
    const g = new G.Globe(stage, {yaw: 25, pitch: 22, label: 'Two points on a sphere and the great circle through them',
      paint: g => {
        const opp = far();
        if (opp) for (let i = 0; i < 12; i++) { const u = G.anyPerp(A), v = G.cross(A, u), t = i*PI/6+spin, w = G.add(G.mul(u, Math.cos(t)), G.mul(v, Math.sin(t))); g.line(Array.from({length: 61}, (_, j) => G.walk(A, w, PI*j/60)), {color: 'green', width: 3, back: .4}); }
        else { const n = G.unit(G.cross(A, B)); g.line(G.circle(n), {width: 2.2, dash: [7, 6], alpha: .85, back: .4}); g.line(G.arc(A, B), {color: 'green', width: 5.5, back: .5}); }
        g.text(A, 'A'); g.text(B, 'B');
      }});
    g.handle({name: 'A', get: () => A, set: p => { A = p; show(); }}); g.handle({name: 'B', get: () => B, set: p => { B = p; if (far()) B = G.neg(A); show(); }, color: 'orange'});
    let stop = () => {};
    buttons(side, [['Send B to the opposite point', () => { stop(); const s = B, u = G.angle(A, B) > 3.1 ? G.anyPerp(A) : G.toward(A, B), t0 = G.angle(A, B); stop = G.tween(1400, v => { B = v === 1 ? G.neg(A) : G.walk(A, u, t0+(PI-t0)*v); show(); g.update(); }, () => g.face(G.unit(G.add(G.anyPerp(A), G.mul(A, .15))))); }], ['Start again', () => { stop(); A = G.ll(48, -10); B = G.ll(8, 62); show(); g.face(G.ll(22, 25)); g.update(); }]]);
    const o = out(side);
    const show = () => { const t = G.angle(A, B); o.innerHTML = row(`Central angle ${vr('θ')} = ∠${vr('AOB')}`, num(t/D, 0) + '°') + row('Shorter arc', num(t) + ' <var>R</var>', 'green') + row('Longer arc', num(2*PI-t) + ' <var>R</var>') + `<p>${far() ? '<strong><var>A</var> and <var>B</var> are antipodal.</strong> Every half circle from <var>A</var> to <var>B</var> has length π<var>R</var>. There are infinitely many, and they all tie.' : 'One great circle passes through both points. They cut it into a shorter arc and a longer arc.'}</p>`; };
    show(); return {destroy() { stop(); g.destroy(); }};
  };

  /* 4a. One gap: the view from above, and the two right triangles */
  Fig.gap = el => {
    const {stage, side} = frame(el, 'auto'); stage.classList.add('two');
    let p = [-.28, .48], q = [.72, -.2], s = 0; const NS = 'http://www.w3.org/2000/svg';
    const mk = label => { const v = document.createElementNS(NS, 'svg'); v.setAttribute('viewBox', '0 0 300 300'); v.setAttribute('role', 'img'); v.setAttribute('aria-label', label); stage.append(v); return v; };
    const top = mk('The ball seen from above the point A, with P and Q'), tri = mk('Two right triangles with the same vertical side');
    const o = out(side);
    const T = (x, y, t, a = 'middle', c = '') => `<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${t}</text>`;
    const draw = () => {
      const rp = Math.hypot(...p), rq = Math.hypot(...q), hgt = Math.sqrt(1-rp*rp)+Math.sqrt(1-rq*rq), tp = Math.atan2(p[1], p[0]), tq = Math.atan2(q[1], q[0]);
      let dt = ((tp-tq+3*PI)%(2*PI))-PI; const tb = tq; // P swings toward the ray through Q
      const a = tb+dt*(1-s), P = [rp*Math.cos(a), rp*Math.sin(a)], S = v => [150+v[0]*120, 150-v[1]*120], [px, py] = S(P), [qx, qy] = S(q), [p0, p1] = S(p), B = S([.98*Math.cos(tb), .98*Math.sin(tb)]);
      const gap = Math.hypot(P[0]-q[0], P[1]-q[1]), min = Math.abs(rp-rq), arcPts = Array.from({length: 41}, (_, i) => S([rp*Math.cos(tb+dt*i/40), rp*Math.sin(tb+dt*i/40)]).map(v => v.toFixed(1)).join(' ')).join('L');
      top.innerHTML = `<circle cx="150" cy="150" r="120" class="ball"/><path d="M150 150L${B}" class="ray"/><path d="M${arcPts}" class="ray dash"/>` +
        `<path d="M150 150L${px} ${py}M150 150L${qx} ${qy}" class="rho"/><path d="M${px} ${py}L${qx} ${qy}" class="gapl"/>` + (s > .02 ? `<circle cx="${p0}" cy="${p1}" r="5" class="ghost"/>` : '') +
        `<circle cx="150" cy="150" r="4" class="w"/><circle cx="${px}" cy="${py}" r="9" class="p1"/><circle cx="${qx}" cy="${qy}" r="9" class="p1"/>` + T(px-15, py-13, s > .98 ? 'P*' : 'P', 'middle', 'v') + T(qx+17, qy+17, s > .98 ? 'Q*' : 'Q', 'middle', 'v') + T(150, 292, 'Seen from above A', 'middle', 'cap');
      const u = 90, x0 = 70, y0 = 246, H = hgt*u, X = v => x0+v*u;
      tri.innerHTML = `<path d="M${x0} ${y0-H}L${X(gap)} ${y0}L${x0} ${y0}Z" class="tri"/><path d="M${x0} ${y0-H}L${X(min)} ${y0}" class="low"/><path d="M${x0} ${y0-H}L${X(gap)} ${y0}" class="hyp"/><path d="M${x0} ${y0}L${X(gap)} ${y0}" class="gapl"/><path d="M${x0} ${y0-H}V${y0}" class="leg"/><path d="M${x0+10} ${y0}v-10h-10" class="leg thin"/>` +
        T(x0-9, y0-H/2+5, 'height', 'end') + T(X(gap/2), y0+20, 'horizontal gap g') + T(X(gap/2)+16, y0-H/2-8, s > .98 ? 'P*Q*' : 'gap', 'start', 'v') + T(150, 292, 'The straight gap is the hypotenuse', 'middle', 'cap');
      o.innerHTML = row(`Horizontal gap ${vr('g')}`, num(gap), 'orange') + row(`Least possible, |ρ<sub>P</sub> − ρ<sub>Q</sub>|`, num(min)) + row('Height difference', num(hgt)) + row('Straight gap', num(Math.hypot(gap, hgt)), 'green') + `<p>${s > .98 ? 'Both points now lie on one ray, so the horizontal gap is as small as it can be.' : 'Swinging changes only the horizontal leg of the triangle. It shrinks, so the hypotenuse shrinks too.'}</p>`;
    };
    const sl = slider(side, `Swing ${vr('P')} onto the ray through ${vr('Q')}`, 0, 1, 0, .01, v => { s = v; draw(); });
    side.append(o); draw();
    // drag P or Q in the view from above
    let on = null; const at = e => { const r = top.getBoundingClientRect(), k = 300/r.width; let x = ((e.clientX-r.left)*k-150)/120, y = (150-(e.clientY-r.top)*k)/120; const m = Math.hypot(x, y); if (m > .95) { x *= .95/m; y *= .95/m; } return [x, y]; };
    top.style.touchAction = 'pan-y';
    top.addEventListener('pointerdown', e => { const a = at(e), dp = Math.hypot(a[0]-p[0], a[1]-p[1]), dq = Math.hypot(a[0]-q[0], a[1]-q[1]); if (Math.min(dp, dq) > .25) return; on = dp < dq ? 'p' : 'q'; s = 0; sl.value = 0; top.setPointerCapture(e.pointerId); draw(); });
    top.addEventListener('pointermove', e => { if (!on) return; if (on === 'p') p = at(e); else q = at(e); draw(); });
    for (const n of ['pointerup', 'pointercancel']) top.addEventListener(n, () => on = null);
    return {destroy() {}};
  };

  /* 4b. The swing proof on the whole path */
  Fig.swing = (el, o = {}) => {
    const {stage, side} = frame(el), A = [0, 0, 1], N = 240; let s = 0, stop = () => {}, step = 0, path, pol;
    const START = {
      Winding: [[28, -30], [48, 38], [68, -22], [84, 30]],
      Detour: [[30, 60], [58, 78], [80, 62], [84, 0]],
      Overshoot: [[38, -28], [72, -42], [112, -24], [78, 14]]
    };
    let c; const set = k => { c = START[k].map(([f, l]) => G.polar(f*D, l*D)); };
    const make = () => {
      const P = [A, ...c], K = [P[0], ...P, P.at(-1)]; path = [];
      for (let i = 1; i < K.length-2; i++) for (let j = 0; j < N/(P.length-1); j++) { const t = j/(N/(P.length-1)), [a, b, d, e] = [K[i-1], K[i], K[i+1], K[i+2]]; path.push(G.unit([0, 1, 2].map(m => .5*(2*b[m]+(d[m]-a[m])*t+(2*a[m]-5*b[m]+4*d[m]-e[m])*t*t+(3*b[m]-a[m]-3*d[m]+e[m])*t*t*t)))); }
      path.push(P.at(-1)); let last = null; pol = path.map(p => { const f = G.phi(p); let l = G.lam(p); if (f < 1e-6) return [0, null]; if (last !== null) l += 2*PI*Math.round((last-l)/(2*PI)); last = l; return [f, l]; });
      const first = pol.find(q => q[1] !== null)[1]; pol.forEach(q => { if (q[1] === null) q[1] = first; });
    };
    const swung = s => { const e = pol.at(-1)[1]; return pol.map(([f, l]) => G.polar(f, e+(l-e)*(1-s))); };
    const g = new G.Globe(stage, {yaw: 8, pitch: 30, fit: .44, back: .4, label: 'A path from A at the top of the sphere to B. Drag the points to change the path.',
      paint: g => {
        const B = c.at(-1), cur = swung(s);
        g.line(G.arc(A, B), {color: 'white', width: 9, alpha: step === 2 ? .95 : .35, back: .2});
        if (s > 0) g.line(path, {color: 'orange', width: 2, dash: [3, 6], alpha: .7, back: .25});
        g.line(cur, {color: s === 1 ? 'green' : 'orange', width: 4.5, back: .5});
        const M = 12, k = N/M; for (let i = 1; i < M; i++) { const p = cur[i*k]; if (s > 0 && s < 1) { const [f, l] = pol[i*k], e = l+(pol.at(-1)[1]-l)*s; g.line(Array.from({length: 21}, (_, j) => G.polar(f, l+(e-l)*j/20)), {width: 1.2, alpha: .7}); } g.dot(p, {color: s === 1 ? 'green' : 'orange', size: 4}); }
        g.dot(A, {size: 6}); g.text(A, 'A', {dx: 0, dy: -20}); g.text(B, 'B', {dx: 20, dy: 8});
      }});
    set(o.path || 'Winding'); make();
    c.forEach((_, i) => g.handle({name: i === 3 ? 'B' : `${i+1} on the path`, color: i === 3 ? 'green' : 'orange small', get: () => c[i], set: p => { if (G.phi(p) > .12 && G.phi(p) < 3.0) { c[i] = p; make(); show(); } }, show: () => s === 0}));
    const TXT = [
      'Drag the orange points to make any path you like from <var>A</var> to <var>B</var>. Then press “Swing”.',
      'Every point stays at its own height and swings around to the meridian of <var>B</var>. The path gets shorter, or stays the same length, all the way.',
      'The swung path starts at <var>A</var>, ends at <var>B</var> and never leaves the meridian. It cannot skip any height, so it covers the whole white arc.'];
    const go = k => { stop(); step = k; press(bs, k); const from = s, to = k ? 1 : 0; if (from === to) { show(); return g.update(); } stop = G.tween(1800, v => { s = from+(to-from)*v*v*(3-2*v); if (v === 1) s = to; sl.value = s; show(); g.update(); }); };
    const bs = buttons(side, [['Draw', () => go(0)], ['Swing', () => go(1)], ['Compare', () => go(2)]]);
    const note = h('<p class="note"></p>'); side.append(note);
    const sl = slider(side, 'Swing by hand', 0, 1, 0, .01, v => { stop(); s = v; step = v === 0 ? 0 : 1; press(bs, step); show(); g.update(); });
    const r = h('<div class="bars"></div>'); side.append(r);
    buttons(side, Object.keys(START).map(k => [k + ' path', () => { stop(); set(k); s = 0; sl.value = 0; step = 0; press(bs, 0); make(); show(); g.update(); }]));
    const show = () => { const a = G.pathLength(path), b = G.pathLength(swung(s)), d = G.angle(A, c.at(-1)), m = Math.max(a, .1), bar = (t, v, k) => `<div class="bar ${k}"><span>${t}</span><i style="width:${v/m*100}%"></i><b>${num(v)} <var>R</var></b></div>`; note.innerHTML = TXT[step]; r.innerHTML = bar('Your path', a, 'orange') + bar(s === 1 ? 'Swung path' : s ? 'Swinging' : 'Swung path', s ? b : G.pathLength(swung(1)), 'green') + bar('Great-circle arc', d, 'ink'); };
    press(bs, 0); show(); return {destroy() { stop(); g.destroy(); }, test: {get: () => [G.pathLength(path), G.pathLength(swung(1)), G.angle(A, c.at(-1))]}};
  };

  /* 5. Two great circles, and the lune between them */
  Fig.lune = el => {
    const {stage, side} = frame(el); let a = 50*D; const X = G.unit([.25, -.1, .95]);
    const u = G.toward(X, [1, 0, 0]), w = G.cross(X, u), dir = t => G.add(G.mul(u, Math.cos(t)), G.mul(w, Math.sin(t)));
    const g = new G.Globe(stage, {yaw: 25, pitch: 14, grid: false, label: 'Two great circles crossing at two opposite points',
      regions: g => g.fill(G.region.lune(X, dir(0), dir(a)), 'orange', .92, .35),
      paint: g => { for (const t of [0, a]) g.line(G.circle(G.cross(X, dir(t))), {width: 3.5, back: .5}); g.line(Array.from({length: 31}, (_, i) => G.walk(X, dir(a*i/30), .24)), {color: 'green', width: 3}); g.dot(X, {size: 6}); g.dot(G.neg(X), {size: 6}); g.text(X, 'A', {dx: 0, dy: -20}); g.text(G.neg(X), 'A′', {dx: 0, dy: 20}); }});
    slider(side, 'Angle between the circles', 5, 175, 50, 1, v => { a = v*D; show(); g.update(); });
    const o = out(side), show = () => { const d = Math.round(a/D); o.innerHTML = row(`Angle ${vr('α')}`, d + '°', 'green') + row('Share of the whole sphere', `${d}/360 = ${num(d/3.6, 1)}%`, 'orange') + row(`Area, 2${vr('αR')}²`, num(2*a) + ' <var>R</var>²') + '<p>Turn the ball. However you choose two great circles, they cross at two opposite points.</p>'; };
    show(); return g;
  };

  /* 6. A triangle with draggable corners */
  const TRI = {'Three right angles': [[90, 0], [0, 0], [0, 90]], Small: [[40, 38], [31, 52], [28, 34]], Large: [[4, 0], [4, 120], [4, 240]], Medium: [[62, 40], [5, 5], [-8, 78]]};
  Fig.triangle = (el, o = {}) => {
    const {stage, side} = frame(el); let P; const load = k => P = TRI[k].map(v => G.ll(...v)); load(o.start || 'Medium');
    const L = 'ABC', at = i => [P[i], P[(i+1)%3], P[(i+2)%3]];
    const g = new G.Globe(stage, {yaw: 42, pitch: 22, back: .4, label: 'A triangle on the sphere with draggable corners',
      regions: g => g.fill(G.region.triangle(...P), 'orange', .9, .38),
      paint: g => { const m = Math.min(G.angle(P[0], P[1]), G.angle(P[1], P[2]), G.angle(P[2], P[0])); for (let i = 0; i < 3; i++) { const [a, b, c] = at(i); g.line(G.arc(a, b), {width: 4, back: .55}); g.cornerMark(a, b, c, Math.min(.2, m*.3)); } P.forEach((p, i) => g.text(p, L[i])); }});
    P.forEach((_, i) => g.handle({name: L[i], get: () => P[i], set: p => { const old = P[i]; P[i] = p; const [a, b, c] = P; if (Math.abs(G.dot(G.cross(a, b), c)) < .004 || Math.max(G.angle(a, b), G.angle(b, c), G.angle(c, a)) > 179*D) P[i] = old; show(); }}));
    const look = {'Three right angles': [40, 28], Small: [41, 30], Large: [30, 62], Medium: [42, 22]};
    buttons(side, Object.keys(TRI).filter(k => k !== 'Medium').map(k => [k, () => { load(k); show(); g.face(G.ll(look[k][1], look[k][0])); g.update(); }]));
    const o1 = out(side);
    const show = () => { const t = [0, 1, 2].map(i => G.corner(...at(i))/D), S = t[0]+t[1]+t[2], ex = S-180;
      o1.innerHTML = t.map((x, i) => row(`Angle ${vr(L[i])}`, num(x, 1) + '°')).join('') + row('Angle sum', num(S, 1) + '°', 'big') +
        `<div class="sum" role="img" aria-label="Angle sum ${num(S, 0)} degrees on a scale from 0 to 540">${t.map((x, i) => `<i class="s${i}" style="width:${x/5.4}%"></i>`).join('')}<u style="left:33.333%"><span>180°</span></u></div>` +
        row('Excess (sum − 180°)', num(ex, 1) + '°') + row('Share of the sphere covered', num(ex/7.2, ex < 7 ? 2 : 1) + '%', 'orange'); };
    show(); return Object.assign(g, {test: () => P});
  };

  /* 7. Girard's theorem, step by step */
  Fig.lunes3 = (el, o = {}) => {
    const {stage, side} = frame(el), P = [G.ll(56, 35), G.ll(4, 8), G.ll(12, 74)], C3 = ['orange', 'green', 'white']; let k = o.step || 0;
    const at = i => [P[i], P[(i+1)%3], P[(i+2)%3]];
    const g = new G.Globe(stage, {yaw: 40, pitch: 20, grid: false, back: .45, label: 'Three double lunes covering the sphere',
      regions: g => { const on = i => k === 4 || k === i+1; for (let i = 0; i < 3; i++) if (on(i)) g.fill(G.region.lune(...at(i), true), C3[i], .92, .3); if (k === 0 || k === 4) { const c = k ? 'ink' : 'orange'; g.fill(G.region.triangle(...P), c, .92, .3); g.fill(G.region.triangle(...P.map(G.neg)), c, k ? .92 : .5, .3); } },
      paint: g => { for (let i = 0; i < 3; i++) { const [a, b] = at(i); g.line(G.circle(G.unit(G.cross(a, b))), {width: 2.2, alpha: .9}); } for (let i = 0; i < 3; i++) { const [a, b, c] = at(i); g.line(G.arc(a, b), {width: 4.5}); if (k === i+1 || k === 0) g.cornerMark(a, b, c, .2, k ? 'ink' : 'white'); } P.forEach((p, i) => { g.dot(p); g.text(p, 'ABC'[i]); const q = G.neg(p); g.dot(q); g.text(q, 'ABC'[i] + '′'); }); }});
    const T = ['Extend the three sides to full great circles. They also cut out an equal triangle <var>A′B′C′</var> on the opposite side.',
      'The two circles through <var>A</var> make a pair of opposite lunes with angle <var>α</var>. Together they have area 4<var>αR</var>².',
      'The two circles through <var>B</var> make another pair, with area 4<var>βR</var>².', 'And the two circles through <var>C</var> make a third pair, with area 4<var>γR</var>².',
      'The three pairs cover the whole sphere. The dark triangle and its opposite are covered <strong>three times</strong>, everything else once.'];
    const bs = buttons(side, ['Triangle', 'Lunes at A', 'Lunes at B', 'Lunes at C', 'All together'].map((t, i) => [t, () => go(i)]));
    const n = h('<p class="note"></p>'); side.append(n); const eq = h('<div class="eq"></div>'); side.append(eq);
    const go = i => { k = i; press(bs, i); n.innerHTML = T[i]; eq.innerHTML = i === 4 ? '4<var>αR</var>² + 4<var>βR</var>² + 4<var>γR</var>² = 4π<var>R</var>² + 2<var>T</var> + 2<var>T</var><small>The triangle and its twin are each counted two extra times.</small>' : ''; eq.hidden = i !== 4; g.update(); };
    go(k); return g;
  };

  /* 8. Circles and the ratio C / 2r */
  Fig.pi = el => {
    const {stage, side} = frame(el); let f = 50*D;
    const g = new G.Globe(stage, {yaw: 15, pitch: 32, label: 'A circle on the sphere with center A',
      regions: g => g.fill(G.region.cap([0, 0, 1], f), 'white', .3, .12),
      paint: g => { const e = f, P = G.polar(e, .95), z = [0, 0, Math.cos(e)]; g.chord([0, 0, 1], [0, 0, -1], {width: 1.2, alpha: .6, dash: [4, 4]}); g.chord(z, P, {width: 2.5, dash: [6, 4]}); g.line(G.circle([0, 0, 1], f), {color: 'orange', width: 4.5, back: .6}); g.line(G.arc([0, 0, 1], P), {color: 'green', width: 5, back: .5});
        g.dot([0, 0, 1], {size: 5}); g.dot(P, {size: 5}); const m = G.polar(e/2, .95); g.text([0, 0, 1], 'A', {dx: 0, dy: -19}); g.text(m, 'r', {dx: 14, dy: -8}); g.text(G.mul(G.add(z, P), .5), 'ρ', {dx: 0, dy: 15, back: 1}); g.text(P, 'P', {dx: 17, dy: 9}); }});
    slider(side, `Angle from the top, ${vr('φ')}`, 1, 180, 50, 1, v => { f = v*D; show(); g.update(); });
    const ch = h('<div class="curve"></div>'), o = out(side); side.insertBefore(ch, o);
    const show = () => {
      const q = f > 3.1415 ? 0 : PI*Math.sin(f)/f, W = 320, H = 170, X = d => 34+d/180*(W-50), Y = v => 12+(3.4-v)/3.4*(H-42);
      const pts = Array.from({length: 91}, (_, i) => { const d = Math.max(.01, i*2)*D; return `${X(i*2).toFixed(1)} ${Y(PI*Math.sin(d)/d).toFixed(1)}`; }).join('L');
      ch.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Graph of circumference over diameter against the angle phi. It starts at pi and falls to zero."><path d="M34 12V${H-30}H${W-10}" class="ax"/><path d="M34 ${Y(PI)}H${W-16}" class="ax dash"/><path d="M${pts}" class="cv"/><path d="M${X(f/D)} ${H-30}V${Y(q)}" class="ax"/><circle cx="${X(f/D)}" cy="${Y(q)}" r="6" class="dt"/><text x="27" y="${Y(PI)+5}" text-anchor="end">π</text><text x="27" y="${Y(2)+5}" text-anchor="end">2</text><text x="27" y="${Y(0)+4}" text-anchor="end">0</text>${[0, 90, 180].map(d => `<text x="${X(d)}" y="${H-12}" text-anchor="middle">${d}°</text>`).join('')}<text x="${W-14}" y="${Y(PI)+18}" text-anchor="end">flat plane</text></svg>`;
      o.innerHTML = row(`Radius along the surface, ${vr('r')}`, num(f) + ' <var>R</var>', 'green') + row(`Circumference, ${vr('C')} = 2π${vr('ρ')}`, num(2*PI*Math.sin(f)) + ' <var>R</var>', 'orange') + row(`${vr('C')} ÷ 2${vr('r')}`, num(q, 3), 'big');
    };
    show(); return g;
  };

  /* 9. A zone between two parallel planes: only its height counts (Archimedes) */
  Fig.zone = el => {
    const {stage, side} = frame(el); let lo = -.2, t = .5;
    const g = new G.Globe(stage, {yaw: 15, pitch: 16, label: 'A zone of the sphere between two level planes',
      regions: g => g.fill(p => Math.min(p[2]-lo, lo+t-p[2]), 'orange', .92, .3),
      paint: g => { for (const z of [lo, lo+t]) if (Math.abs(z) < .999) g.line(G.circle([0, 0, 1], Math.acos(z)), {width: 3, back: .5}); }});
    slider(side, `Thickness ${vr('h')}`, .1, 2, t, .01, v => { t = v; lim(); }); const m = slider(side, 'Move the zone up or down', 0, 1, .53, .01, v => { at = v; lim(); }); let at = .53;
    const o = out(side), lim = () => { lo = -1+at*(2-t); show(); g.update(); };
    const show = () => { o.innerHTML = row(`Thickness ${vr('h')}`, num(t) + ' <var>R</var>') + row('Longest circle in the zone', num(2*PI*(lo <= 0 && lo+t >= 0 ? 1 : Math.sqrt(1-Math.min(Math.abs(lo), Math.abs(lo+t))**2))) + ' <var>R</var>') + row(`Area 2π${vr('Rh')}`, num(2*PI*t) + ' <var>R</var>²', 'orange') + '<p>Near the poles the circles are shorter, but the surface is more slanted. The two effects cancel, so the area does not change when the zone moves.</p>'; };
    lim(); return g;
  };

  /* 10. Pythagoras on the sphere */
  Fig.pyth = el => {
    const {stage, side} = frame(el); let a = .6, b = .8; const C = [1, 0, 0], A = () => G.walk(C, [0, 1, 0], b), B = () => G.walk(C, [0, 0, 1], a);
    const g = new G.Globe(stage, {yaw: 24, pitch: 20, label: 'A right triangle on the sphere',
      regions: g => g.fill(G.region.triangle(A(), B(), C), 'orange', .9, .35),
      paint: g => { const P = A(), Q = B(); g.line(G.arc(C, P), {color: 'white', width: 4}); g.line(G.arc(C, Q), {color: 'white', width: 4}); g.line(G.arc(P, Q), {color: 'green', width: 5}); g.cornerMark(C, P, Q, Math.min(.14, a*.4, b*.4)); g.dot(C); g.dot(P); g.dot(Q); g.text(C, 'C', {dx: -14, dy: 16}); g.text(P, 'A', {dx: 16, dy: 12}); g.text(Q, 'B', {dx: -8, dy: -18}); g.text(G.arc(C, Q)[45], 'a', {dx: -16, dy: 0}); g.text(G.arc(C, P)[45], 'b', {dx: 0, dy: 18}); g.text(G.arc(P, Q)[45], 'c', {dx: 14, dy: -14}); }});
    slider(side, `Leg ${vr('a')}, as a part of ${vr('R')}`, .02, 1.5, a, .01, v => { a = v; show(); g.update(); }); slider(side, `Leg ${vr('b')}, as a part of ${vr('R')}`, .02, 1.5, b, .01, v => { b = v; show(); g.update(); });
    const o = out(side), show = () => { const s = 2*Math.asin(Math.sqrt(Math.sin(a/2)**2+Math.sin(b/2)**2-2*Math.sin(a/2)**2*Math.sin(b/2)**2)), f = Math.hypot(a, b); o.innerHTML = row(`${vr('a')} and ${vr('b')}`, `${num(a)} <var>R</var>, ${num(b)} <var>R</var>`) + row(`Hypotenuse ${vr('c')} on the sphere`, num(s, 4) + ' <var>R</var>', 'green') + row(`√(${vr('a')}² + ${vr('b')}²) in the plane`, num(f, 4) + ' <var>R</var>') + row('The sphere is shorter by', num((1-s/f)*100, 2) + '%') + `<p>Make both legs short. The two numbers come closer and closer together.</p>`; };
    show(); return g;
  };

  /* 11. A triangle and its polar triangle */
  Fig.polar = el => {
    const {stage, side} = frame(el), L = 'ABC'; let P = [G.ll(65, 30), G.ll(12, -5), G.ll(18, 68)];
    const star = () => { const s = Math.sign(G.dot(G.cross(P[0], P[1]), P[2])) || 1; return [0, 1, 2].map(i => G.unit(G.mul(G.cross(P[(i+1)%3], P[(i+2)%3]), s))); };
    const g = new G.Globe(stage, {yaw: 35, pitch: 28, back: .4, label: 'A triangle with draggable vertices and its polar triangle',
      regions: g => g.fill(G.region.triangle(...P), 'orange', .75, .3),
      paint: g => { const Q = star(); for (let i = 0; i < 3; i++) { g.line(G.arc(Q[i], Q[(i+1)%3]), {color: 'white', width: 4}); g.line(G.arc(P[i], P[(i+1)%3]), {color: 'orange', width: 4}); } Q.forEach((q, i) => { g.dot(q, {size: 4.5}); g.text(q, L[i] + '*'); }); P.forEach((p, i) => g.text(p, L[i])); }});
    P.forEach((_, i) => g.handle({name: L[i], color: 'orange', get: () => P[i], set: p => { const old = P[i]; P[i] = p; if (Math.abs(G.dot(G.cross(P[0], P[1]), P[2])) < .02) P[i] = old; show(); }}));
    const o = out(side), show = () => { const Q = star(), d = x => num(x/D, 1) + '°', x = G.corner(P[0], P[1], P[2]), y = G.angle(Q[1], Q[2]), e = [0, 1, 2].reduce((s, i) => s+G.corner(P[i], P[(i+1)%3], P[(i+2)%3]), -PI), p = [0, 1, 2].reduce((s, i) => s+G.angle(Q[i], Q[(i+1)%3]), 0);
      o.innerHTML = row(`Angle ${vr('α')} at ${vr('A')}`, d(x), 'orange') + row(`Side ${vr('B*C*')} as central angle`, d(y)) + row('Together', d(x+y), 'big') + row(`Excess of ${vr('ABC')}`, d(e)) + row(`Perimeter of ${vr('A*B*C*')}`, d(p)) + '<p>Drag <var>A</var>, <var>B</var> and <var>C</var>. The angle and the opposite side of the polar triangle always add up to 180°. The excess and the perimeter add up to 360°.</p>'; };
    show(); return g;
  };

  /* 12. Your own two cities */
  const TOWNS = {Cairo: [30, 31.2], 'Cape Town': [-33.9, 18.4], Chicago: [41.9, -87.6], Denver: [39.7, -105], Honolulu: [21.3, -157.9], London: [51.5, -.1], 'Los Angeles': [34.1, -118.2], 'Mexico City': [19.4, -99.1], Mumbai: [19.1, 72.9], Nairobi: [-1.3, 36.8], 'New York': [40.7, -74], Oslo: [59.9, 10.8], Rome: [41.9, 12.5], Santiago: [-33.5, -70.7], Singapore: [1.35, 103.8], Sydney: [-33.9, 151.2], Tokyo: [35.7, 139.7]};
  Fig.cities = el => {
    const {stage, side} = frame(el); let a = 'New York', b = 'Tokyo'; const at = k => G.ll(...TOWNS[k]);
    const g = new G.Globe(stage, {land: true, res: 520, fit: .45, label: 'Globe with the shortest way between two cities',
      paint: g => { const A = at(a), B = at(b); g.line(G.arc(A, B, 160), {color: 'green', width: 4.5}); g.chord([0, 0, 0], A, {width: 1.5, alpha: .55, dash: [4, 5]}); g.chord([0, 0, 0], B, {width: 1.5, alpha: .55, dash: [4, 5]}); for (const [p, n] of [[A, a], [B, b]]) { g.dot(p, {size: 6}); g.text(p, n, {dx: 0, dy: 22, size: 15, italic: false}); } }});
    const pick = (t, v, f) => { const n = h(`<label class="pick">${t}<select>${Object.keys(TOWNS).map(k => `<option${k === v ? ' selected' : ''}>${k}</option>`).join('')}</select></label>`); n.querySelector('select').addEventListener('change', e => { f(e.target.value); show(true); }); side.append(n); };
    pick('From', a, v => a = v); pick('To', b, v => b = v); const o = out(side), deg = (x, p, n) => `${num(Math.abs(x), 1)}° ${x < 0 ? n : p}`;
    const show = turn => { const [p, q] = TOWNS[a], [u, w] = TOWNS[b], t = G.angle(at(a), at(b)); o.innerHTML = row(a, `${deg(p, 'N', 'S')}, ${deg(q, 'E', 'W')}`) + row(b, `${deg(u, 'N', 'S')}, ${deg(w, 'E', 'W')}`) + row(`cos ${vr('θ')}`, num(Math.cos(t), 4)) + row(`Central angle ${vr('θ')}`, `${num(t/D, 1)}° = ${num(t, 4)}`) + row(`Distance ${vr('Rθ')}`, big(6371*t) + ' km', 'green'); if (turn && a !== b) g.face(G.arc(at(a), at(b))[45]); g.update(); };
    show(); const m = G.arc(at(a), at(b))[45]; g.yaw = G.lam(m)/D; g.pitch = 58; return g;
  };
}
