/* Pictures of a ball that the reader can turn. The picture in the page is drawn by build/webgeo.py. When it is turned,
   it is drawn again from its points in space. m: {cam: [[longitude, latitude, x, y, scale, is a ball]], it: lines and points, lab: names} */
function Turn(el, m) {
  const D = Math.PI/180, svg = el.querySelector('svg'), first = svg.innerHTML, names = [...el.querySelectorAll('.labs>span')], pos0 = names.map(n => [n.style.left, n.style.top]);
  const [, , W, H] = svg.getAttribute('viewBox').split(' ').map(Number); let yaw = 0, pitch = 0, last = null, queued = false;
  const reset = document.createElement('button'); reset.type = 'button'; reset.className = 'back'; reset.textContent = 'Turn back'; reset.hidden = true;
  const sign = document.createElement('i'); sign.className = 'sign'; sign.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12c0-2.2 3.6-4 8-4s8 1.8 8 4-3.6 4-8 4"/><path d="M14.5 13l-3 3 3 3"/></svg>'; sign.title = 'Drag to turn';
  el.append(sign, reset); el.tabIndex = 0; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'A picture that you can turn. Drag it, or use the arrow keys.');
  const f1 = x => Math.round(x*10)/10;
  function draw() {
    queued = false;
    const C = m.cam.map(([lon, lat, x, y, k, ball]) => { const a = (lon-yaw)*D, b = Math.min(90, Math.max(-90, lat+pitch))*D, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b); return {x, y, k, ball, n: [cb*ca, cb*sa, sb], e: [-sa, ca, 0], u: [-ca*sb, -sa*sb, cb]}; });
    const dot = (a, v) => a[0]*v[0]+a[1]*v[1]+a[2]*v[2], P = (c, v) => [c.x+c.k*dot(c.e, v), c.y-c.k*dot(c.u, v), dot(c.n, v)], xy = p => f1(p[0]) + ' ' + f1(p[1]);
    const edge = (p, q) => { const t = p[2]/(p[2]-q[2]); return [p[0]+(q[0]-p[0])*t, p[1]+(q[1]-p[1])*t, 0]; };
    let out = '';
    for (const q of m.it) {
      if (q.t === 'o') { out += `<circle cx="${q.p[0]}" cy="${q.p[1]}" r="${q.r}" style="${q.s}"/>`; continue; }
      if (q.t === 'f') { out += `<path d="${q.d}" style="${q.s}"/>`; continue; }
      const c = C[q.b];
      if (q.t === 'd') { const p = P(c, q.v), far = p[2] < -.01 && c.ball && Math.hypot(...q.v) > .99; out += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${q.r}" style="fill:${far ? 'var(--bg)' : q.c};stroke:${q.c};stroke-width:1.7"/>`; continue; }
      const S = []; for (let i = 0; i < q.v.length; i += 3) S.push(P(c, [q.v[i], q.v[i+1], q.v[i+2]]));
      if (q.t === 's') {
        out += `<path d="M${S.map(xy).join('L')}${q.z ? 'Z' : ''}" style="${q.s}"/>`;
        if (q.a) { const a = S.at(-2), b = S.at(-1), l = Math.hypot(b[0]-a[0], b[1]-a[1]); if (l > 6) { const u = [(b[0]-a[0])/l, (b[1]-a[1])/l]; out += `<path d="M${xy(b)}L${xy([b[0]-11*u[0]+4.4*u[1], b[1]-11*u[1]-4.4*u[0]])}L${xy([b[0]-11*u[0]-4.4*u[1], b[1]-11*u[1]+4.4*u[0]])}Z" style="fill:${q.a}"/>`; } }
        continue;
      }
      if (q.z) { out += area(q, c, S); continue; }
      // a curve on the ball: the far side is thin and dashed
      const near = [], far = []; let run = [S[0]];
      const push = () => { if (run.length > 1) { const k = run[run.length >> 1]; (k[2] >= 0 ? near : far).push('M' + run.map(xy).join('L')); } };
      for (let i = 1; i < S.length; i++) { const a = S[i-1], b = S[i]; if (a[2] < 0 !== b[2] < 0) { const e = edge(a, b); run.push(e); push(); run = [e]; } run.push(b); } push();
      if (far.length && q.k !== 0) out += `<path d="${far.join('')}" style="${q.s};stroke-dasharray:5 5;opacity:.75;stroke-width:${Math.max(1, .55*(+(/stroke-width:([\d.]+)/.exec(q.s)?.[1] || 1.5)))}"/>`;
      if (near.length) out += `<path d="${near.join('')}" style="${q.s}"/>`;
    }
    svg.innerHTML = out;
    m.lab.forEach((l, i) => { if (l.b === undefined) return; const c = C[l.b], p = P(c, l.v), n = names[l.n]; n.style.left = (p[0]+l.s[0])/W*100 + '%'; n.style.top = (p[1]+l.s[1])/H*100 + '%'; n.style.opacity = c.ball && p[2] < -.05 && Math.hypot(...l.v) > .9 ? .45 : ''; });
  }
  // the visible part of a region on the ball: follow its border, and where it goes behind the ball, follow the rim counterclockwise
  function area(q, c, S) {
    let V = []; for (let i = 0; i < q.v.length; i += 3) V.push([q.v[i], q.v[i+1], q.v[i+2]]);
    const mid = V.reduce((s, v) => [s[0]+v[0], s[1]+v[1], s[2]+v[2]], [0, 0, 0]); let turn = 0;
    V.forEach((a, i) => { const b = V[(i+1)%V.length]; turn += (a[1]*b[2]-a[2]*b[1])*mid[0]+(a[2]*b[0]-a[0]*b[2])*mid[1]+(a[0]*b[1]-a[1]*b[0])*mid[2]; });
    const L = turn < 0 ? [...S].reverse() : S, n = L.length;
    if (L.every(p => p[2] >= 0)) return `<path d="M${L.map(xy2).join('L')}Z" style="${q.s}"/>`;
    const start = L.findIndex((p, i) => p[2] >= 0 && L[(i+n-1)%n][2] < 0); if (start < 0) return '';
    const runs = []; let run = null;
    for (let i = 0; i < n; i++) { const p = L[(start+i)%n], b = L[(start+i+n-1)%n]; if (p[2] >= 0) { if (!run) runs.push(run = [rim(edge(b, p))]); run.push(p); } else if (run) { run.push(rim(edge(b, p))); run = null; } }
    if (run) run.push(rim(edge(L[(start+n-1)%n], L[start])));
    function rim(p) { const x = p[0]-c.x, y = p[1]-c.y, l = Math.hypot(x, y) || 1; return [c.x+x/l*c.k, c.y+y/l*c.k, 0]; }
    const ang = p => Math.atan2(c.y-p[1], p[0]-c.x), up = (a, b) => ((b-a)%(2*Math.PI)+2*Math.PI)%(2*Math.PI), left = new Set(runs); let d = '';
    while (left.size) {
      const one = [...left][0]; let r = one, path = [];
      do { left.delete(r); path.push(...r); const a = ang(r.at(-1)), next = runs.reduce((b, s) => up(a, ang(s[0])) < up(a, ang(b[0])) ? s : b), t = up(a, ang(next[0])), k = Math.ceil(t/.1); for (let i = 1; i < k; i++) path.push([c.x+c.k*Math.cos(a+t*i/k), c.y-c.k*Math.sin(a+t*i/k), 0]); r = next; } while (r !== one && left.has(r));
      d += 'M' + path.map(xy2).join('L') + 'Z';
    }
    return `<path d="${d}" style="${q.s}"/>`;
  }
  const xy2 = p => f1(p[0]) + ' ' + f1(p[1]), edge = (p, q) => { const t = p[2]/(p[2]-q[2]); return [p[0]+(q[0]-p[0])*t, p[1]+(q[1]-p[1])*t, 0]; };
  const move = (a, b) => { yaw += a; const L = m.cam.map(c => c[1]), lo = -90-Math.max(...L), hi = 90-Math.min(...L); pitch = Math.max(lo, Math.min(hi, pitch+b)); reset.hidden = false; if (!queued) { queued = true; requestAnimationFrame(draw); } };
  el.addEventListener('pointerdown', e => { if (e.target === reset) return; last = [e.clientX, e.clientY]; el.setPointerCapture(e.pointerId); el.classList.add('held'); });
  el.addEventListener('pointermove', e => { if (!last) return; const r = m.cam[0][4]*el.clientWidth/W*(m.cam[0][5] ? 1 : 4); move((e.clientX-last[0])/r/D, (e.clientY-last[1])/r/D); last = [e.clientX, e.clientY]; });
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => { last = null; el.classList.remove('held'); });
  el.addEventListener('keydown', e => { const k = {ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, -6], ArrowDown: [0, 6]}[e.key]; if (k && e.target === el) { e.preventDefault(); move(...k); } });
  reset.addEventListener('click', () => { yaw = pitch = 0; svg.innerHTML = first; names.forEach((n, i) => { [n.style.left, n.style.top] = pos0[i]; n.style.opacity = ''; }); reset.hidden = true; el.focus({preventScroll: true}); });
  return {move, draw};
}
