/* Search over the whole book. build/search.js calls collect() on all chapters and writes the result to ch/search.js,
   which is loaded the first time someone uses the search bar. Nothing is sent anywhere.
   The solutions of the practice problems are left out, so that a search gives nothing away.
   To help readers who use another word than the text does, add it to ALSO. */
window.Search = (() => {
  const ALSO = {pythagorean: ['pythagoras'], cartesian: ['descartes', 'coordinate'], spherical: ['sphere'], noneuclidean: ['hyperbolic'], 'non-euclidean': ['hyperbolic'], euclidean: ['euclid'], exercise: ['practice'], homework: ['practice'], trig: ['trigonometry', 'sine', 'cosine'], sin: ['sine'], cos: ['cosine'], tan: ['tangent'], girard: ['girard', 'harriot'], congruent: ['congruen'], congruence: ['congruen'], perpendicular: ['perpendicular', 'right angle'], vanishing: ['vanishing', 'horizon'], donut: ['torus', 'doughnut'], orthocenter: ['orthocenter', 'altitude'], geodesic: ['geodesic', 'great circle', 'shortest'], quadrilateral: ['quadrilateral', 'four-sided'], bibliography: ['references'], rule: ['rule', 'law'], sas: ['sas', 'side-angle-side'], sss: ['sss', 'side-side-side'], asa: ['asa', 'angle-side-angle']};
  const SKIP = new Set('a an and are as at be by can do does for from how i in is it of on or that the there this to what when where which why with you'.split(' '));
  // one spelling for both the text and the question: a² and a^2, π and pi, Poincaré and Poincare
  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’′‘]/g, "'").replace(/π/g, ' pi ').replace(/²/g, '2').replace(/³/g, '3').replace(/\^/g, '').replace(/[−–]/g, '-').replace(/\s*([+=·])\s*/g, '$1').replace(/\s+/g, ' ').trim();
  const esc = s => s.replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
  const BOX = '.thm,.def,.ex,.note,.warn,.teach,details.proof,figure,table,.vid,.practice>li,li';
  // the searchable pieces of a chapter, in order. The same list comes out of the plain text and of the finished page.
  const pieces = root => [...root.querySelectorAll('h2,h3,.vid,.thm,.def,.ex,.note,.warn,.teach,details.proof,figure,table,p,li')].filter(e => !e.parentElement?.closest(BOX) && !e.closest('header,.tools,.pager,.vid *'));
  // a formula as plain text: \frac{a}{R} becomes a/R
  const frac = t => { for (let k = 0; k < 4; k++) t = t.replace(/\\frac\s*(?:\{([^{}]*)\}|([^\s{}\\]))\s*(?:\{([^{}]*)\}|([^\s{}\\]))/g, (_, a, b, c, d) => (a ?? b) + '/' + (c ?? d)); return t; };
  const plain = t => frac(t.replace(/\\[dt]frac/g, '\\frac').replace(/\\(?:text|mathrm|operatorname)\{([^{}]*)\}/g, '$1')).replace(/\\overset\{\\frown\}|\\(overline|overrightarrow|mathbf|operatorname|text|bigl?|Bigl?|bigr|Bigr|left|right|displaystyle|tfrac|dfrac|vec|seg|ray|arc)(?![a-z])/g, m => /frac/.test(m) ? '\\frac' : '').replace(/\^\\circ\s*|\^\{\\circ\}/g, '°').replace(/\\sqrt/g, '√').replace(/\s*\\(cdot|times)\s*/g, ' · ').replace(/\\(qquad|quad)|\\[,;:! ]/g, ' ').replace(/\\approx/g, '≈').replace(/\\le(?![a-z])/g, '≤').replace(/\\ge(?![a-z])/g, '≥').replace(/\\ne(?![a-z])/g, '≠').replace(/\\(rho|varphi|phi|pi|Pi|alpha|beta|gamma|delta|varepsilon|theta|lambda|mu|nu|chi|omega|zeta|ell|infty|angle|triangle|perp|cap)(?![a-z])\s*/g, (_, k) => ({rho: 'ρ', varphi: 'φ', phi: 'φ', pi: 'π', Pi: 'Π', alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', varepsilon: 'ε', theta: 'θ', lambda: 'λ', mu: 'μ', nu: 'ν', chi: 'χ', omega: 'ω', zeta: 'ζ', ell: 'ℓ', infty: '∞', angle: '∠', triangle: '△', perp: '⊥', cap: '∩'})[k]).replace(/\\m(?![a-z])\s*/g, 'm∠').replace(/\\(sinh|cosh|tanh|sin|cos|tan|ln|log)(?![a-z])\s*/g, '$1 ').replace(/\\[lcdv]?dots(?![a-z])/g, '…').replace(/\\binom\s*(\{[^{}]*\}|\w)\s*(\{[^{}]*\}|\w)/g, 'C($1,$2)').replace(/\\(?:sim)(?![a-z])/g, '~').replace(/\\cong(?![a-z])/g, '≅').replace(/\\(?:to|mapsto|longrightarrow)(?![a-z])/g, '→').replace(/\\parallel(?![a-z])/g, '∥').replace(/\\pm(?![a-z])/g, '±').replace(/\\([a-z]+)/gi, '$1').replace(/[{}\\&]/g, '');
  const clean = (e, drop = '') => { const c = e.cloneNode(true); c.querySelectorAll('svg,.labs,summary,.practice details' + (e.matches('.practice>li') ? ',details' : '') + drop).forEach(x => x.remove()); c.querySelectorAll('.katex').forEach(x => x.replaceWith(plain(x.querySelector('annotation').textContent))); c.querySelectorAll('p,li,h4,td,th,small,figcaption,br').forEach(x => x.after(' ')); return c.textContent.replace(/\s+/g, ' ').replace(/ ([.,;:?!)])/g, '$1').trim(); };

  let index;
  function collect() {
    const list = [], add = o => list.push(o);
    for (const c of CHAPTERS) {
      const label = /^\d/.test(c.n) ? `Chapter ${c.n}` : c.n === 'V' ? 'Videos' : c.n === 'S' ? 'Introduction' : `Appendix ${c.n}`, B = BOOK[c.n];
      add({hash: `ch${c.n}`, where: label, sec: '', kind: 'Chapter', title: `${/[SV]/.test(c.n) ? '' : c.n+'. '}${c.title.replace(/\$([^$]*)\$/g, (_, t) => plain(t))}`, w: 100});
      if (!B || c.n === 'V') continue;
      const t = document.createElement('template'); t.innerHTML = B.html; let sec = '', hash = `ch${c.n}`;
      pieces(t.content).forEach((e, i) => {
        const at = {hash, n: c.n, where: label, sec, i}, is = s => e.matches(s), h4 = e.querySelector('h4'), head = h4 ? clean(h4) : '';
        if (is('h2')) { sec = clean(e); hash = e.id; return add({...at, hash, sec: '', kind: 'Section', title: sec, w: 90}); }
        if (is('h3')) return add({...at, kind: 'Section', title: clean(e), w: 75});
        if (is('.vid')) return add({...at, kind: 'Video', title: e.querySelector('strong').textContent, text: 'Video lecture. ' + e.querySelector('p').textContent, w: 74});
        const text = clean(e, h4 ? ',h4' : ''); if (!text) return;
        const no = head.match(/^(\w+) [\d.]+\d/);
        if (is('details.proof')) return add({...at, kind: 'Proof', title: '', text, w: 24});
        add({...at, title: head, text, ...(is('.thm') ? {kind: no[1], w: 80} : is('.def') ? {kind: no[1], w: 78} : is('.ex') ? {kind: 'Example', w: 58} : is('.practice>li') ? {kind: 'Practice', w: 20} : is('.face') ? {kind: 'Picture', w: 22} : is('figure') ? {kind: is('.play') ? 'Try it' : 'Figure', w: 22} : {kind: is('.teach') ? 'Teaching' : 'Text', w: 40})});
      });
    }
    return list;
  }
  function build() {
    const list = FOUND.map(o => ({...o, nt: norm(o.title || ''), nx: norm(o.text || '')}));
    const names = {}; list.forEach(e => names[e.where] ??= e.nt); list.forEach(e => e.nc = norm(e.sec) + ' ' + names[e.where]);
    const words = new Map(); list.forEach(e => (e.nt + ' ' + e.nx).match(/[a-z]{4,}/g)?.forEach(w => words.set(w, (words.get(w) || 0)+1)));
    return {list, words};
  }

  // position of w in s at the start of a word, or -1
  const find = (s, w) => { for (let i = s.indexOf(w); i >= 0; i = s.indexOf(w, i+1)) if (!i || !/[a-z0-9]/.test(s[i-1]) || !/[a-z0-9]/.test(w[0])) return i; return -1; };
  const first = (s, alts) => { let b = -1; for (const w of alts) { const i = find(s, w); if (i >= 0 && (b < 0 || i < b)) b = i; } return b; };
  const whole = (s, w) => { for (let i = find(s, w); i >= 0; i = s.indexOf(w, i+1)) if (/^s?([^a-z0-9]|$)/.test(s.slice(i+w.length)) && (!i || !/[a-z0-9]/.test(s[i-1]))) return true; return false; };
  // number of slips between two words: a letter added, lost, changed, or two letters swapped
  const slips = (a, b) => { const d = Array.from({length: a.length+1}, (_, i) => [i]); for (let j = 0; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i-1][j]+1, d[i][j-1]+1, d[i-1][j-1]+(a[i-1] !== b[j-1])); if (i > 1 && j > 1 && a[i-1] === b[j-2] && a[i-2] === b[j-1]) d[i][j] = Math.min(d[i][j], d[i-2][j-2]+1); } return d[a.length][b.length]; };
  const terms = q => { const all = norm(q).replace(/["?!,;()]/g, ' ').split(' ').map(w => w.replace(/^[.:']+|[.:']+$/g, '')).filter(Boolean), some = all.filter(w => !SKIP.has(w)); return some.length ? some : all; };
  const forms = w => { const s = w.replace(/'s$/, '').replace(/^(theorem|example|figure|section)$/, '$1'), one = s.length > 4 && /[^s]s$/.test(s) ? s.slice(0, -1) : s; return ALSO[s] || ALSO[one] || [one]; };

  function run(alts, phrase) {
    const out = [];
    for (const e of index.list) {
      let own = 0, inTitle = 0, near = [], ok = true;
      for (const a of alts) { const t = first(e.nt, a), x = first(e.nx, a); if (t >= 0) inTitle++; if (x >= 0) near.push(x); if (t >= 0 || x >= 0) own++; else if (first(e.nc, a) < 0) { ok = false; break; } }
      if (!ok || !own) continue;
      let s = inTitle === alts.length ? e.w*2+30-Math.min(25, e.nt.length/4) : inTitle ? e.w : Math.min(e.w, 45);
      s -= (alts.length-own)*15; for (const a of alts) if (a.some(w => whole(e.nt, w))) s += 12; else if (a.some(w => whole(e.nx, w))) s += 6; if (phrase.length > 3 && find(e.nt + ' | ' + e.nx, phrase) >= 0) s += 30;
      if (near.length > 1) s += Math.max(0, 15-(Math.max(...near)-Math.min(...near))/12); if (e.where === 'Appendix E') s -= 25;
      out.push([s, e]);
    }
    return out.sort((a, b) => b[0]-a[0]).map(x => x[1]);
  }
  function query(q) {
    index ||= build(); const T = terms(q); if (!T.length) return null;
    let alts = T.map(forms), hits = run(alts, T.join(' ')), fixed = null;
    if (!hits.length) {
      const better = T.map((w, i) => { if (w.length < 4 || index.list.some(e => first(e.nt, alts[i]) >= 0 || first(e.nx, alts[i]) >= 0)) return w; let b = null; for (const [v, n] of index.words) { if (Math.abs(v.length-w.length) > 2) continue; const k = slips(w, v); if (k <= (w.length > 6 ? 2 : 1) && (!b || k < b[1] || k === b[1] && n > b[2])) b = [v, k, n]; } return b ? b[0] : w; });
      if (better.some((w, i) => w !== T[i])) { alts = better.map(forms); hits = run(alts, better.join(' ')); if (hits.length) fixed = better.join(' '); }
    }
    // still nothing: leave out one word, and keep the version with the best chance
    if (!hits.length && alts.length > 1) { const tries = alts.map((_, i) => { const a = alts.filter((_, k) => k !== i); return [a, run(a, '')]; }).filter(t => t[1].length).sort((a, b) => a[1].length-b[1].length)[0]; if (tries) { fixed = tries[0].map(a => a[0]).join(' '); [alts, hits] = tries; } }
    // at most two plain passages from one section at the top, so that the list shows different places
    const seen = {}, top = [], rest = []; hits.forEach(e => { const k = e.hash, plain = !['Chapter', 'Section', 'Theorem', 'Definition'].includes(e.kind); (plain && (seen[k] = (seen[k] || 0)+1) > 2 ? rest : top).push(e); });
    return {hits: [...top, ...rest], alts, fixed};
  }

  // mark the found words in the original spelling
  function mark(text, alts) {
    const W = alts.flat().filter(w => /[a-z0-9]/.test(w)); let out = '', last = 0;
    for (const m of text.matchAll(/[\p{L}\p{M}\p{N}²³]+(?:['’][\p{L}]+)?/gu)) { const n = norm(m[0]); if (W.some(w => w.split(/[ +=·]/).some(p => p && (p.length > 1 ? n.startsWith(p) : n === p)))) { out += esc(text.slice(last, m.index)) + `<mark>${esc(m[0])}</mark>`; last = m.index+m[0].length; } }
    return out + esc(text.slice(last));
  }
  function snippet(e, alts) {
    const t = e.text || '', len = 150; if (t.length <= len) return mark(t, alts);
    const words = [...t.matchAll(/\S+/g)], hit = words.find(m => { const n = norm(m[0]).replace(/^[^a-z0-9]+/, ''); return alts.some(a => a.some(w => n.startsWith(w.split(' ')[0]))); }); let i = hit ? Math.max(0, hit.index-50) : 0;
    if (i) i = t.indexOf(' ', i)+1; let j = Math.min(t.length, i+len); if (j < t.length) j = t.lastIndexOf(' ', j);
    return (i ? '… ' : '') + mark(t.slice(i, j), alts) + (j < t.length ? ' …' : '');
  }

  // the place on the finished page
  const locate = (root, e) => e.kind === 'Chapter' ? null : pieces(root)[e.i];

  function start(go, load) {
    const box = document.querySelector('#find'), input = box.querySelector('input'), pane = box.querySelector('.results'), say = box.querySelector('[role=status]'), x = box.querySelector('.clear'), lens = document.querySelector('#lens');
    let found = null, max = 12, on = -1, timer;
    const rows = () => [...pane.querySelectorAll('[role=option]')];
    const pick = k => { const R = rows(); on = R.length ? (k+R.length)%R.length : -1; R.forEach((r, i) => r.setAttribute('aria-selected', i === on)); if (R[on]) { input.setAttribute('aria-activedescendant', R[on].id); R[on].scrollIntoView({block: 'nearest', behavior: 'instant'}); } else input.removeAttribute('aria-activedescendant'); };
    const close = () => { pane.hidden = true; input.setAttribute('aria-expanded', false); pick(-1); on = -1; };
    const shut = () => { close(); box.classList.remove('open'); lens.setAttribute('aria-expanded', false); };
    async function draw() {
      await load(); const q = input.value.trim(); x.hidden = !q; found = q ? query(q) : null; on = -1; input.removeAttribute('aria-activedescendant'); if (!found) { say.textContent = ''; return close(); }
      const {hits, alts, fixed} = found, n = hits.length;
      pane.innerHTML = n ? `${fixed ? `<p class="hint">Nothing found for “${esc(q)}”. Showing results for <strong>${esc(fixed)}</strong>.</p>` : ''}<ul role="listbox" id="found" aria-label="Search results">${hits.slice(0, max).map((e, i) => `<li role="option" id="hit-${i}" aria-selected="false" data-i="${i}"><small><b>${e.kind}</b> ${[e.where, e.sec].filter(Boolean).map(esc).join(' · ')}</small>${e.title ? `<strong>${mark(e.title, alts)}</strong>` : ''}${e.text ? `<span>${snippet(e, alts)}</span>` : ''}</li>`).join('')}</ul>${n > max ? `<button type="button" class="btn more">Show more (${n-max} left)</button>` : ''}` : `<p class="hint">Nothing found for “${esc(q)}”. Try one word, such as <em>lune</em>, <em>Ptolemy</em> or <em>area</em>.</p>`;
      pane.hidden = false; input.setAttribute('aria-expanded', true); say.textContent = n ? `${n} result${n === 1 ? '' : 's'}` : 'No results';
    }
    const choose = i => { const e = found?.hits[i]; if (!e) return; shut(); input.blur(); go(e.hash, root => locate(root, e)); };
    input.addEventListener('input', () => { clearTimeout(timer); max = 12; timer = setTimeout(() => { draw(); pane.scrollTop = 0; }, 90); });
    input.addEventListener('focus', async () => { await load(); if (input.value.trim() && pane.hidden) draw(); });
    input.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (pane.hidden) draw(); pick(e.key === 'ArrowDown' ? on+1 : on < 0 ? -1 : on-1); }
      else if (e.key === 'Enter') { e.preventDefault(); clearTimeout(timer); const k = Math.max(0, on); draw(); choose(k); }
      else if (e.key === 'Escape') { e.preventDefault(); if (!pane.hidden) close(); else { shut(); input.blur(); } }
    });
    pane.addEventListener('click', e => { if (e.target.closest('.more')) { const y = pane.scrollTop; max += 20; draw(); pane.scrollTop = y; input.focus({preventScroll: true}); return; } const r = e.target.closest('[role=option]'); if (r) choose(+r.dataset.i); });
    x.addEventListener('click', () => { input.value = ''; draw(); input.focus(); });
    lens.addEventListener('click', () => { if (box.classList.contains('open')) return shut(); box.classList.add('open'); lens.setAttribute('aria-expanded', true); input.focus(); });
    document.addEventListener('pointerdown', e => { if (!e.target.closest('#find,#lens')) shut(); });
    box.addEventListener('focusout', e => { if (e.relatedTarget && !box.contains(e.relatedTarget)) close(); });
    addEventListener('keydown', e => { if (box.inert || e.target.closest?.('input,textarea') || e.altKey) return; if (e.key === '/' && !e.ctrlKey && !e.metaKey || e.key === 'k' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); if (getComputedStyle(lens).display !== 'none' && lens.offsetParent) { box.classList.add('open'); lens.setAttribute('aria-expanded', true); } input.focus(); input.select(); } });
    return {shut};
  }
  return {start, query, locate, collect};
})();
