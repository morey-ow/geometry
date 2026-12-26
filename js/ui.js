/* Small helpers shared by all figures: layout, sliders, buttons, read-outs. */
window.Fig = window.Fig || {};
window.UI = (() => {
  let uid = 0;
  const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const num = (x, d = 2) => (Math.abs(x) < .5*10**-d ? 0 : x).toFixed(d).replace('-', '−');
  const big = x => Math.round(x).toLocaleString('en-US');
  // two-part layout: picture and side panel
  function frame(el, ratio) {
    el.classList.add('fig-body'); el.replaceChildren();
    const stage = h('<div class="stage"></div>'), side = h('<div class="side"></div>');
    if (ratio) stage.style.aspectRatio = ratio;
    el.append(stage, side); return {stage, side};
  }
  const out = side => { const o = h('<div class="read"></div>'); side.append(o); return o; };
  const note = (side, t = '') => { const o = h('<p class="note"></p>'); o.innerHTML = t; side.append(o); return o; };
  function slider(side, label, min, max, val, step, f) {
    const id = 'r' + (++uid), n = h(`<div class="ctl"><label for="${id}">${label}</label><input type="range" id="${id}" min="${min}" max="${max}" value="${val}" step="${step}"></div>`);
    const i = n.querySelector('input'); i.addEventListener('input', () => f(+i.value)); side.append(n); return i;
  }
  function buttons(side, list) {
    const n = h('<div class="btns"></div>');
    const bs = list.map(([t, f]) => { const b = h('<button type="button" class="btn"></button>'); b.textContent = t; b.addEventListener('click', () => f(b)); n.append(b); return b; });
    side.append(n); return bs;
  }
  const press = (bs, k) => bs.forEach((b, i) => b.setAttribute('aria-pressed', i === k));
  const row = (k, v, c = '') => `<div class="row ${c}"><span>${k}</span><b>${v}</b></div>`;
  const vr = s => `<var>${s}</var>`;
  // a row of buttons that steps through states 0, 1, 2...
  function steps(side, names, go, k = 0) { const bs = buttons(side, names.map((t, i) => [t, () => { press(bs, i); go(i); }])); press(bs, k); return bs; }
  return {h, num, big, frame, out, note, slider, buttons, press, row, vr, steps};
})();
