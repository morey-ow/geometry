/* A flat drawing board (SVG) with draggable points, for figures in the plane.
   Math coordinates: x to the right, y up. Text keeps its size on every screen. */
window.Plane = (() => {
  const add = (a, b) => [a[0]+b[0], a[1]+b[1]], sub = (a, b) => [a[0]-b[0], a[1]-b[1]], mul = (a, s) => [a[0]*s, a[1]*s];
  const dot = (a, b) => a[0]*b[0]+a[1]*b[1], crs = (a, b) => a[0]*b[1]-a[1]*b[0], len = a => Math.hypot(a[0], a[1]);
  const dist = (a, b) => len(sub(a, b)), unit = a => mul(a, 1/(len(a) || 1)), perp = a => [-a[1], a[0]];
  const mix = (a, b, t) => [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t], mid = (a, b) => mix(a, b, .5);
  const at = (c, r, t) => [c[0]+r*Math.cos(t), c[1]+r*Math.sin(t)], dir = a => Math.atan2(a[1], a[0]);
  const rot = (p, c, t) => { const d = sub(p, c), k = Math.cos(t), s = Math.sin(t); return [c[0]+d[0]*k-d[1]*s, c[1]+d[0]*s+d[1]*k]; };
  // meeting point of lines ab and cd, or null when parallel
  const meet = (a, b, c, d) => { const u = sub(b, a), v = sub(d, c), k = crs(u, v); return Math.abs(k) < 1e-9 ? null : add(a, mul(u, crs(sub(c, a), v)/k)); };
  const param = (p, a, b) => dot(sub(p, a), sub(b, a))/dot(sub(b, a), sub(b, a)), foot = (p, a, b) => mix(a, b, param(p, a, b));
  const ang = (a, v, b) => { const x = sub(a, v), y = sub(b, v); return Math.atan2(Math.abs(crs(x, y)), dot(x, y)); };
  const area = (...p) => Math.abs(p.reduce((s, a, i) => s+crs(a, p[(i+1)%p.length]), 0))/2;
  const circum = (a, b, c) => { const d = 2*crs(sub(b, a), sub(c, a)), u = sub(b, a), v = sub(c, a), U = dot(u, u), W = dot(v, v); return add(a, [(v[1]*U-u[1]*W)/d, (u[0]*W-v[0]*U)/d]); };
  const D = Math.PI/180, clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  class Board {
    constructor(host, o) {
      Object.assign(this, {view: [-5, -4, 5, 4]}, o); this.host = host; host.classList.add('board'); this.handles = [];
      const [a, b, c, d] = this.view; host.style.aspectRatio = `${c-a} / ${d-b}`;
      this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); this.svg.setAttribute('role', 'img'); this.svg.setAttribute('aria-label', o.label || ''); host.append(this.svg);
      this.ro = new ResizeObserver(() => this.draw()); this.ro.observe(host); this.update();
    }
    destroy() { this.dead = true; this.ro.disconnect(); }
    update() { if (this.q || this.dead) return; this.q = true; requestAnimationFrame(() => { this.q = false; this.draw(); }); }
    draw() {
      const w = this.host.clientWidth, h = this.host.clientHeight, [a, b, c, d] = this.view; if (!w || !h || this.dead) return;
      this.s = Math.min(w/(c-a), h/(d-b)); this.ox = w/2-(a+c)/2*this.s; this.oy = h/2+(b+d)/2*this.s;
      this.svg.setAttribute('viewBox', `0 0 ${w} ${h}`); this.t = []; this.paint(this); this.svg.innerHTML = this.t.join('');
      for (const k of this.handles) { const v = k.show(); k.b.hidden = !v; if (v) { const s = this.px(k.get()); k.b.style.transform = `translate(${s[0]}px,${s[1]}px)`; } }
    }
    px(p) { return [this.ox+p[0]*this.s, this.oy-p[1]*this.s]; }
    f(p) { return this.px(p).map(x => clamp(x, -1e5, 1e5).toFixed(1)).join(' '); }
    raw(s) { this.t.push(s); }
    path(ps, cls = 'ink', close) { this.t.push(`<path d="M${ps.map(p => this.f(p)).join('L')}${close ? 'Z' : ''}" class="${cls}"/>`); }
    poly(ps, cls) { this.path(ps, cls, true); }
    line(a, b, cls = 'ink') { this.path([a, b], cls); }
    // the whole line through a and b
    full(a, b, cls = 'ink') { const u = unit(sub(b, a)); this.path([add(a, mul(u, -80)), add(a, mul(u, 80))], cls); }
    ray(a, b, cls = 'ink') { this.path([a, add(a, mul(unit(sub(b, a)), 80))], cls); }
    circle(c, r, cls = 'ink') { const [x, y] = this.px(c); this.t.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r*this.s).toFixed(1)}" class="${cls}"/>`); }
    arc(c, r, t0, t1, cls = 'ink') { this.path(Array.from({length: 61}, (_, i) => at(c, r, t0+(t1-t0)*i/60)), cls); }
    dot(p, cls = 'dk', r = 4.5) { const [x, y] = this.px(p); this.t.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" class="${cls}"/>`); }
    // filled angle at v between rays to a and b; a right angle gets a square
    angle(a, v, b, cls = 'f-r', r = 24) {
      const R = r/this.s, u = unit(sub(a, v)), w = unit(sub(b, v)); if (len(sub(a, v)) < 1e-6 || len(sub(b, v)) < 1e-6) return;
      if (Math.abs(ang(a, v, b)-Math.PI/2) < .004) return this.poly([v, add(v, mul(u, R*.72)), add(v, mul(add(u, w), R*.72)), add(v, mul(w, R*.72))], cls);
      const t0 = dir(u); let dt = Math.atan2(crs(u, w), dot(u, w)); this.poly([v, ...Array.from({length: 25}, (_, i) => at(v, R, t0+dt*i/24))], cls);
    }
    ticks(a, b, n = 1) { const m = this.px(mid(a, b)), A = this.px(a), B = this.px(b), u = unit(sub(B, A)), v = perp(u); for (let i = 0; i < n; i++) { const c = add(m, mul(u, (i-(n-1)/2)*6)); this.t.push(`<path d="M${add(c, mul(v, 7)).join(' ')}L${add(c, mul(v, -7)).join(' ')}" class="ink"/>`); } }
    text(p, t, dx = 0, dy = -18, cls = '') { const [x, y] = this.px(p); this.t.push(`<text x="${(x+dx).toFixed(1)}" y="${(y+dy+5).toFixed(1)}" text-anchor="middle" class="${/^[A-Za-zα-ωℓ][′*]?$/.test(t) ? 'v' : ''} ${cls}">${t}</text>`); }
    // label pushed away from the point c
    name(p, t, c, k = 19, cls) { const d = unit(sub(this.px(p), this.px(c))); this.text(p, t, d[0]*k, d[1]*k, cls); }
    pick(e) { const r = this.svg.getBoundingClientRect(), [a, b, c, d] = this.view; return [clamp((e.clientX-r.left-this.ox)/this.s, a, c), clamp((this.oy-e.clientY+r.top)/this.s, b, d)]; }
    handle({name, get, set, color = 'orange', show = () => true}) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pt ' + color; b.setAttribute('aria-label', `Point ${name}. Drag, or use the arrow keys.`); this.host.append(b); let on = false;
      const move = p => { set(p); this.moved?.(); this.update(); };
      b.addEventListener('pointerdown', e => { e.preventDefault(); b.focus({preventScroll: true}); on = true; b.setPointerCapture(e.pointerId); });
      b.addEventListener('pointermove', e => on && move(this.pick(e))); const end = () => on = false; b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
      b.addEventListener('keydown', e => { const m = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1]}[e.key]; if (m) { e.preventDefault(); const [x0, , x1] = this.view, k = (x1-x0)/80; move(add(get(), mul(m, k))); } });
      this.handles.push({b, get, show}); return b;
    }
    // draggable points stored in the object P; ok(P) may refuse a move
    points(P, names, {ok = () => true, color = 'orange', show} = {}) { for (const n of names) this.handle({name: n, color, show, get: () => P[n], set: p => { const old = P[n]; P[n] = p; if (!ok(P)) P[n] = old; }}); }
  }
  const fat = (P, m = .8) => area(P.A, P.B, P.C) > m && Math.min(ang(P.B, P.A, P.C), ang(P.A, P.B, P.C), ang(P.A, P.C, P.B)) > .12;
  return {D, clamp, add, sub, mul, dot, crs, len, dist, unit, perp, mix, mid, at, dir, rot, meet, param, foot, ang, area, circum, Board, fat};
})();
