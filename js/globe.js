/* A small globe-drawing library for the course.
   World coordinates: z is up. A point is [x, y, z] with length 1.
   phi = angle down from the top, lam = longitude, both in radians. */
window.Geo = (() => {
  const D = Math.PI / 180, PI = Math.PI;
  const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
  const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const add = (a, b) => [a[0]+b[0], a[1]+b[1], a[2]+b[2]];
  const mul = (a, s) => [a[0]*s, a[1]*s, a[2]*s];
  const neg = a => mul(a, -1);
  const len = a => Math.hypot(...a);
  const unit = a => { const l = len(a) || 1; return mul(a, 1/l); };
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // atan2 form: accurate for tiny and for nearly opposite pairs
  const angle = (a, b) => Math.atan2(len(cross(a, b)), dot(a, b));
  const polar = (phi, lam) => [Math.sin(phi)*Math.cos(lam), Math.sin(phi)*Math.sin(lam), Math.cos(phi)];
  const ll = (lat, lon) => polar((90 - lat)*D, lon*D);
  const phi = p => Math.atan2(Math.hypot(p[0], p[1]), p[2]);
  const lam = p => Math.atan2(p[1], p[0]);
  // unit vector at a pointing along the great circle toward b
  const toward = (a, b) => unit(add(b, mul(a, -dot(a, b))));
  const anyPerp = a => unit(cross(a, Math.abs(a[2]) < .9 ? [0,0,1] : [1,0,0]));
  // start at a, walk angle t in unit direction u
  const walk = (a, u, t) => add(mul(a, Math.cos(t)), mul(u, Math.sin(t)));
  function arc(a, b, n = 90) {
    const t = angle(a, b), u = t > PI - 1e-6 || t < 1e-9 ? anyPerp(a) : toward(a, b);
    return Array.from({length: n+1}, (_, i) => walk(a, u, t*i/n));
  }
  // circle of angular radius r around unit vector c
  function circle(c, r = PI/2, n = 180, from = 0, to = 2*PI) {
    const u = anyPerp(c), v = cross(c, u);
    return Array.from({length: n+1}, (_, i) => {
      const t = from + (to-from)*i/n;
      return add(mul(c, Math.cos(r)), mul(add(mul(u, Math.cos(t)), mul(v, Math.sin(t))), Math.sin(r)));
    });
  }
  // interior angle at a of triangle abc, in radians
  const corner = (a, b, c) => angle(toward(a, b), toward(a, c));
  const pathLength = pts => pts.reduce((s, p, i) => i ? s + angle(pts[i-1], p) : 0, 0);

  // Regions: each returns a number, positive inside, roughly the distance to the edge
  const region = {
    triangle(a, b, c) {
      const s = Math.sign(dot(cross(a, b), c)) || 1;
      const n = [cross(a, b), cross(b, c), cross(c, a)].map(v => mul(unit(v), s));
      return p => Math.min(dot(n[0], p), dot(n[1], p), dot(n[2], p));
    },
    // lune with corners a and -a, between the half circles through b and c
    lune(a, b, c, both) {
      const s = Math.sign(dot(cross(a, b), c)) || 1;
      const m = mul(unit(cross(a, b)), s), n = mul(unit(cross(c, a)), s);
      return p => { const x = dot(m, p), y = dot(n, p); return both && x < 0 && y < 0 ? Math.min(-x, -y) : Math.min(x, y); };
    },
    cap(c, r) { return p => r - angle(c, p); }
  };

  const COL = { sea: [122, 107, 192], land: [226, 220, 245], orange: [248, 172, 126], green: [150, 219, 187], white: [255, 255, 255], ink: [43, 38, 64] };
  const css = (c, a = 1) => `rgba(${COL[c] || c},${a})`;

  // coastlines as [lon, lat] lists, unwrapped so that none jumps at the date line
  let coast;
  const outlines = () => coast ??= (window.LAND || []).map(r => {
    const o = []; let last = null;
    for (let i = 0; i < r.length; i += 2) { let x = r[i]/10; if (last !== null) x += 360*Math.round((last-x)/360); o.push([x, r[i+1]/10]); last = x; }
    if (Math.abs(o.at(-1)[0]-o[0][0]) > 180) o.push([last, -90], [o[0][0], -90]); // Antarctica goes all the way around the pole
    return o;
  });

  // land mask, drawn once on a flat canvas and then looked up per pixel
  let mask;
  function landMask() {
    if (mask || !window.LAND) return mask;
    const W = 1440, H = 720, c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d', {willReadFrequently: true}); x.fillStyle = '#fff';
    x.beginPath();
    for (const r of outlines()) for (const e of [-360, 0, 360]) { r.forEach((p, i) => x[i ? 'lineTo' : 'moveTo']((p[0]+e+180)/360*W, (90-p[1])/180*H)); x.closePath(); }
    x.fill('nonzero');
    const d = x.getImageData(0, 0, W, H).data, m = new Uint8Array(W*H);
    for (let i = 0; i < m.length; i++) m[i] = d[4*i+3];
    return mask = {m, W, H};
  }

  class Globe {
    /* host: an empty element. opts: yaw, pitch (degrees, the point facing you), land, fit,
       paint(g): called on every redraw */
    constructor(host, opts) {
      Object.assign(this, {yaw: 20, pitch: 20, fit: .42, res: 380, grid: true, back: .3, spin: true}, opts);
      this.host = host; host.classList.add('globe');
      this.cv = document.createElement('canvas'); this.cv.setAttribute('role', 'img');
      this.cv.setAttribute('aria-label', opts.label || 'A globe. Drag to turn it.');
      host.append(this.cv); this.ctx = this.cv.getContext('2d');
      this.off = document.createElement('canvas'); this.octx = this.off.getContext('2d');
      this.handles = [];
      if (this.spin) this.bindDrag();
      this.ro = new ResizeObserver(() => this.draw()); this.ro.observe(host);
      this.update();
    }
    destroy() { this.dead = true; this.ro.disconnect(); cancelAnimationFrame(this.anim); }
    update() { if (this.queued || this.dead) return; this.queued = true; requestAnimationFrame(() => { this.queued = false; this.draw(); }); }

    basis() {
      const y = this.yaw*D, p = this.pitch*D, cy = Math.cos(y), sy = Math.sin(y), cp = Math.cos(p), sp = Math.sin(p);
      this.R3 = [-sy, cy, 0]; this.U3 = [-cy*sp, -sy*sp, cp]; this.T3 = [cy*cp, sy*cp, sp];
    }
    // world -> [screen x, screen y, depth]; depth > 0 is the near side
    project(p) { return [this.cx + this.r*dot(p, this.R3), this.cy - this.r*dot(p, this.U3), dot(p, this.T3)]; }
    // screen -> nearest point on the near side of the globe
    pick(x, y) {
      let u = (x-this.cx)/this.r, v = (this.cy-y)/this.r; const h = Math.hypot(u, v);
      if (h > .999) { u *= .999/h; v *= .999/h; }
      const t = Math.sqrt(Math.max(0, 1-u*u-v*v));
      return unit(add(add(mul(this.R3, u), mul(this.U3, v)), mul(this.T3, t)));
    }
    bindDrag() {
      let last; const c = this.cv; c.tabIndex = 0; c.style.cursor = 'grab';
      c.addEventListener('pointerdown', e => { cancelAnimationFrame(this.anim); last = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); c.style.cursor = 'grabbing'; });
      c.addEventListener('pointermove', e => {
        if (!last) return;
        this.yaw -= (e.clientX-last[0])/this.r/D; this.pitch = clamp(this.pitch + (e.clientY-last[1])/this.r/D, -88, 88);
        last = [e.clientX, e.clientY]; this.update();
      });
      const end = () => { last = null; c.style.cursor = 'grab'; };
      c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
      c.addEventListener('keydown', e => {
        const m = {ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, 6], ArrowDown: [0, -6]}[e.key];
        if (m) { e.preventDefault(); this.yaw += m[0]; this.pitch = clamp(this.pitch+m[1], -88, 88); this.update(); }
      });
    }
    // turn smoothly until p faces the reader
    face(p, pitch = (90 - phi(p)/D)) {
      cancelAnimationFrame(this.anim);
      const y0 = this.yaw, p0 = this.pitch, dy = ((lam(p)/D - y0 + 540) % 360 + 360) % 360 - 180, dp = clamp(pitch, -80, 80) - p0;
      if (calm()) { this.yaw += dy; this.pitch += dp; return this.update(); }
      const t0 = performance.now(), f = t => {
        const s = clamp((t-t0)/600, 0, 1), k = s*s*(3-2*s); this.yaw = y0+dy*k; this.pitch = p0+dp*k; this.draw();
        if (s < 1 && !this.dead) this.anim = requestAnimationFrame(f);
      }; this.anim = requestAnimationFrame(f);
    }
    /* A draggable point. get() returns its position, set(p) receives the new one. */
    handle({name, get, set, color = 'green', show = () => true}) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pt ' + color;
      b.setAttribute('aria-label', `Point ${name}. Drag, or use the arrow keys.`);
      this.host.append(b); let on = false;
      b.addEventListener('pointerdown', e => {
        e.preventDefault(); b.focus({preventScroll: true});
        if (this.project(get())[2] < -.02) return this.face(get());
        on = true; b.setPointerCapture(e.pointerId);
      });
      b.addEventListener('pointermove', e => {
        if (!on) return; const q = this.cv.getBoundingClientRect(); set(this.pick(e.clientX-q.left, e.clientY-q.top)); this.update();
      });
      const end = () => on = false; b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
      b.addEventListener('keydown', e => {
        const m = {ArrowLeft: [this.R3, -1], ArrowRight: [this.R3, 1], ArrowUp: [this.U3, 1], ArrowDown: [this.U3, -1]}[e.key];
        if (m) { e.preventDefault(); const p = get(); set(unit(add(p, mul(m[0], m[1]*.05)))); this.update(); }
      });
      this.handles.push({b, get, show}); return b;
    }

    draw() {
      if (this.dead) return;
      const w = this.host.clientWidth, h = this.host.clientHeight; if (!w || !h) return;
      const dpr = Math.min(2.5, window.devicePixelRatio || 1);
      if (this.cv.width !== Math.round(w*dpr) || this.cv.height !== Math.round(h*dpr)) { this.cv.width = Math.round(w*dpr); this.cv.height = Math.round(h*dpr); }
      this.w = w; this.h = h; this.cx = w*(this.ox ?? .5); this.cy = h*(this.oy ?? .5); this.r = Math.min(w, h)*this.fit; this.basis();
      const c = this.ctx; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h); c.lineCap = c.lineJoin = 'round';
      this.under?.(this);
      // while things move on a slow device, color the ball more coarsely, then sharpen
      const now = performance.now(), busy = now-(this.last || 0) < 120; this.last = now; this.coarse = busy && this.cost > 12;
      clearTimeout(this.settle); if (this.coarse) this.settle = setTimeout(() => { this.last = 0; this.draw(); }, 160);
      this.fills = []; this.regions?.(this); this.shade(); if (!this.coarse) this.cost = performance.now()-now;
      if (this.grid) this.drawGrid();
      this.paint?.(this);
      for (const k of this.handles) {
        const vis = k.show(), s = vis && this.project(k.get()); k.b.hidden = !vis;
        if (vis) { k.b.style.transform = `translate(${s[0]}px,${s[1]}px)`; k.b.classList.toggle('far', s[2] < -.02); }
      }
    }
    fill(test, color, alpha = .9, backAlpha = .28) { this.fills.push({test, c: COL[color] || color, alpha, backAlpha}); }
    shade() {
      const N = this.coarse ? 200 : this.res, o = this.off, F = this.fills, mk = this.land && landMask();
      if (o.width !== N) { o.width = o.height = N; this.img = this.octx.createImageData(N, N); }
      const d = this.img.data, [R, U, T] = [this.R3, this.U3, this.T3], soft = N*.35, p = [0, 0, 0];
      for (let j = 0, i = 0; j < N; j++) for (let k = 0; k < N; k++, i += 4) {
        let u = (k+.5)/N*2-1, v = 1-(j+.5)/N*2; const q = u*u+v*v;
        if (q > 1.03) { d[i+3] = 0; continue; }
        const t = q < 1 ? Math.sqrt(1-q) : 0;
        const light = .80 + .30*clamp(-.45*u+.55*v+.70*t, -.4, 1);
        let r = COL.sea[0], g = COL.sea[1], b = COL.sea[2];
        for (let side = -1; side < 2; side += 2) {
          if (side < 0 && !F.length) continue;
          for (let a = 0; a < 3; a++) p[a] = R[a]*u + U[a]*v + T[a]*t*side;
          if (side > 0 && mk) {
            const X = Math.floor((Math.atan2(p[1], p[0])/(2*PI)+.5)*mk.W) % mk.W, Y = Math.min(mk.H-1, Math.floor(Math.acos(clamp(p[2], -1, 1))/PI*mk.H));
            const m = mk.m[Y*mk.W+X]/255; r += (COL.land[0]-r)*m; g += (COL.land[1]-g)*m; b += (COL.land[2]-b)*m;
          }
          for (const f of F) {
            const s = clamp(f.test(p)*soft+.5, 0, 1)*(side > 0 ? f.alpha : f.backAlpha);
            if (s) { r += (f.c[0]-r)*s; g += (f.c[1]-g)*s; b += (f.c[2]-b)*s; }
          }
        }
        d[i] = r*light; d[i+1] = g*light; d[i+2] = b*light; d[i+3] = 255;
      }
      this.octx.putImageData(this.img, 0, 0);
      const c = this.ctx; c.save(); c.beginPath(); c.arc(this.cx, this.cy, this.r, 0, 7); c.clip(); c.imageSmoothingQuality = 'high';
      c.drawImage(o, this.cx-this.r, this.cy-this.r, 2*this.r, 2*this.r); c.restore();
    }
    drawGrid() {
      for (let k = 0; k < 6; k++) this.line(circle(polar(PI/2, k*30*D)), {color: 'white', width: .8, alpha: .22, back: .06});
      for (let k = 1; k < 6; k++) this.line(circle([0, 0, 1], k*30*D), {color: 'white', width: .8, alpha: .22, back: .06});
    }
    // draw a list of world points as a curve; the far side is drawn faintly
    line(pts, {color = 'white', width = 3, alpha = 1, back = this.back, dash = [], farDash = dash} = {}) {
      const c = this.ctx, s = pts.map(p => this.project(p));
      for (const near of [false, true]) {
        c.beginPath(); let pen = false;
        for (let i = 1; i < s.length; i++) {
          let [a, b] = [s[i-1], s[i]]; const A = a[2] >= 0, B = b[2] >= 0;
          if (A !== near && B !== near) { pen = false; continue; }
          if (A !== B) { const t = a[2]/(a[2]-b[2]), m = [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, 0]; if (A === near) b = m; else { a = m; pen = false; } }
          if (!pen) c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); pen = true;
        }
        c.setLineDash(near ? dash : farDash); c.strokeStyle = css(color, near ? alpha : back); c.lineWidth = width; c.stroke();
      }
      c.setLineDash([]);
    }
    // a straight segment inside or outside the ball
    chord(p, q, {color = 'white', width = 2, alpha = 1, dash = []} = {}) {
      const c = this.ctx, a = this.project(p), b = this.project(q);
      c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.setLineDash(dash); c.strokeStyle = css(color, alpha); c.lineWidth = width; c.stroke(); c.setLineDash([]);
    }
    dot(p, {color = 'white', size = 4, back = .35} = {}) {
      const c = this.ctx, s = this.project(p); c.globalAlpha = s[2] >= -.01 ? 1 : back;
      c.beginPath(); c.arc(s[0], s[1], size, 0, 7); c.fillStyle = css(color); c.fill(); c.lineWidth = 1.5; c.strokeStyle = css('ink'); c.stroke(); c.globalAlpha = 1;
    }
    text(p, t, {dx, dy, size = 19, italic = true, back = .5} = {}) {
      const c = this.ctx, s = this.project(p);
      if (dx === undefined) { const x = s[0]-this.cx, y = s[1]-this.cy, h = Math.hypot(x, y); dx = h > 12 ? x/h*21 : 17; dy = h > 12 ? y/h*21 : -17; }
      c.globalAlpha = s[2] >= -.02 ? 1 : back; c.font = `${italic ? 'italic ' : ''}${size}px "Source Serif 4", Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 5; c.strokeStyle = css('ink', .9); c.strokeText(t, s[0]+dx, s[1]+dy); c.fillStyle = '#fff'; c.fillText(t, s[0]+dx, s[1]+dy); c.globalAlpha = 1;
    }
    // small arc, or a square when the angle is right, at corner a
    cornerMark(a, b, c, size = .16, color = 'white') {
      const u = toward(a, b), v = toward(a, c), t = angle(u, v);
      if (Math.abs(t-PI/2) < .006) { const k = size*.72; return this.line([walk(a, u, k), unit(add(a, mul(add(u, v), k))), walk(a, v, k)], {color, width: 2}); }
      const w = toward(u, v);
      this.line(Array.from({length: 25}, (_, i) => walk(a, add(mul(u, Math.cos(t*i/24)), mul(w, Math.sin(t*i/24))), size)), {color, width: 2});
    }
  }
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // run f(progress 0..1) over ms milliseconds; returns a stop function
  function tween(ms, f, done) {
    if (calm()) { f(1); done?.(); return () => {}; }
    let id, t0; const step = t => { t0 ??= t; const s = clamp((t-t0)/ms, 0, 1); f(s); if (s < 1) id = requestAnimationFrame(step); else done?.(); };
    id = requestAnimationFrame(step); return () => cancelAnimationFrame(id);
  }
  return {D, PI, dot, cross, add, mul, neg, len, unit, clamp, angle, polar, ll, phi, lam, toward, anyPerp, walk, arc, circle, corner, pathLength, region, COL, css, outlines, Globe, tween, calm};
})();
