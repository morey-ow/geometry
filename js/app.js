/* Pages and navigation. A chapter is loaded from ch/NN.js when the reader opens it. */
{
  const $ = s => document.querySelector(s), main = $('#main'), nav = $('#nav'), menu = $('#menu'), NAME = 'Geometry for future teachers';
  let live = [], page = null, spy, near, want = null;
  const clear = () => { live.forEach(f => f?.destroy?.()); live = []; spy?.disconnect(); near?.disconnect(); };
  const got = {}, script = src => got[src] ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete got[src]; s.remove(); no(new Error(src)); }; document.head.append(s); });
  // the scripts with the figures to play with, in the order in which they need each other
  const PLAY = {1: 'geometry', 3: 'neutral', 4: 'parallels area coordinate motion', 5: 'trig', 6: 'coordinate motion', 7: 'ceva', 8: 'parallels circle', 9: 'inversion', 10: 'hyperbolic coordinate motion', 11: 'projective cross canvas', 12: 'hyperbolic three surface'};
  const load = async c => { await Promise.all([script(`ch/${c.file}.js`), (async () => { for (const f of (PLAY[c.n] || '').split(' ').filter(Boolean)) await script(`js/${f}-figs.js`); })()]); };
  const isCh = c => /^\d/.test(c.n), isApp = c => /^[A-E]$/.test(c.n), name = c => isCh(c) ? `Chapter ${c.n}` : isApp(c) ? `Appendix ${c.n}` : '';

  const home = () => `<section class="hero"><div class="words"><h1>${NAME}</h1><p class="ask">In school we learn that the angles of a triangle add up to 180°. Why? And is it always true?</p><p>Look at the huge triangle on this globe. Start at the North Pole, walk down to the equator, a quarter of the way around it, and back up to the pole. All three angles are right angles:</p><p class="total">90° + 90° + 90° = 270°</p><p>So what does the 180° rule depend on? This course is about questions like that.</p><p class="tools"><a class="go" href="#ch1">Start with Chapter 1</a> <a class="btn" href="#chS">How to use this book</a> <a class="btn" href="#chV">Watch the videos</a> <a class="btn" href="geometry-reference-book.pdf">Read the book (PDF)</a></p></div><div class="ball" id="hero"></div></section>
    <section class="units"><h2>Twelve chapters</h2><p class="sub">Every theorem has a full proof, and nearly everything has a picture. Proofs, worked examples and solutions open with a click. There are 98 short video lectures, each beside the section that it teaches. Chapters 1 and 2 show that there is more than one geometry. If they feel strange, start with Chapter 3.</p><ol class="toc">${CHAPTERS.filter(isCh).map(c => `<li><h3><a href="#ch${c.n}">${c.n}. ${tex(c.title)}</a></h3><p>${c.sections.filter(s => !/^(More worked|Practice)/.test(s)).map(tex).join(' · ')}</p></li>`).join('')}</ol><h2>To look things up</h2><ol class="toc">${CHAPTERS.filter(isApp).map(c => `<li><h3><a href="#ch${c.n}">${c.n}. ${tex(c.title)}</a></h3></li>`).join('')}</ol></section>`;
  const tex = s => s.replace(/\$([^$]+)\$/g, (_, t) => `<var>${t.replace(/\\pi/g, 'π').replace(/\\/g, '')}</var>`);
  const chapter = (c, B) => `<article class="page" id="ch${c.n}"><header>${name(c) ? `<p class="kick">${name(c)}</p>` : ''}<h1>${B.title}</h1></header>${tools(B)}${B.html}${pager(c)}</article>`;
  const tools = B => { const p = B.toc.find(t => /Practice/.test(t[2])), d = B.html.includes('<details'); return p || d ? `<p class="tools">${d ? '<button type="button" class="btn" id="all" aria-pressed="false">Open everything</button>' : ''}${p ? `<a class="btn" href="#${p[0]}">Go to practice</a>` : ''}</p>` : ''; };
  const pager = c => { const L = CHAPTERS.filter(d => d.n !== 'V'), i = L.indexOf(c); if (i < 0) return ''; const to = (d, w) => d ? `<a href="#ch${d.n}"><small>${w}</small><span>${isCh(d) || isApp(d) ? d.n+'. ' : ''}${tex(d.title)}</span></a>` : '<span></span>'; return `<nav class="pager" aria-label="Previous and next">${to(L[i-1], 'Previous')}${to(L[i+1], 'Next')}</nav>`; };
  function navigation(n) {
    nav.innerHTML = `<a href="#home" class="brand">${NAME}</a>${Mode.button()}<ol>${CHAPTERS.map(c => `${c.n === 'A' ? '<li class="sep">To look things up</li>' : ''}<li><a href="#ch${c.n}" ${c.n === n ? 'aria-current="page"' : ''}><i>${/[SV]/.test(c.n) ? '' : c.n}</i><span>${tex(c.title)}</span></a>${c.n === n ? `<ul>${BOOK[n].toc.map(([i, k, t]) => `<li><a href="#${i}"><span>${k} ${t}</span></a></li>`).join('')}</ul>` : ''}</li>`).join('')}<li class="sep">To print or read offline</li><li><a href="geometry-reference-book.pdf"><i></i><span>The book as a PDF</span></a></li></ol>`;
  }
  function build(el, name, opts) { try { const f = Fig[name](el, opts); live.push(f); el.fig = f; } catch (e) { console.error(name, e); el.textContent = 'This figure could not be drawn.'; } }

  function render(n) {
    clear(); page = n; const c = CHAPTERS.find(c => c.n === n), B = BOOK[n]; main.className = c ? '' : 'home'; main.innerHTML = c ? chapter(c, B) : home(); navigation(n);
    document.title = c ? `${c.title.replace(/\$[^$]*\$/g, m => tex(m).replace(/<[^>]+>/g, ''))} · ${NAME}` : NAME; if (!c) return build($('#hero'), 'hero');
    // figures are started a little before they come into view
    near = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const el = e.target; near.unobserve(el); if (el.dataset.turn) el.turn = Turn(el, B.figs[+el.dataset.turn]); else build(el.firstElementChild, el.dataset.fig, el.dataset.opts ? JSON.parse(el.dataset.opts) : undefined); }), {rootMargin: '900px 0px'});
    main.querySelectorAll('[data-live]').forEach(d => build(d, d.dataset.live));
    main.querySelectorAll('.play').forEach(f => { const d = document.createElement('div'); d.className = 'hold'; f.prepend(d); }); main.querySelectorAll('.play,[data-turn]').forEach(f => near.observe(f));
    const heads = [...main.querySelectorAll('h2[id]')], links = [...nav.querySelectorAll('ul a')]; let wait = false;
    const mark = () => { wait = false; const at = heads.filter(h => h.getBoundingClientRect().top < 160).at(-1)?.id; links.forEach(a => a.classList.toggle('on', a.hash === '#' + at)); };
    const later = () => { if (!wait) { wait = true; requestAnimationFrame(mark); } }; addEventListener('scroll', later, {passive: true}); spy = {disconnect: () => removeEventListener('scroll', later)}; mark();
    // on a narrow screen a wide picture can be moved sideways: say so
    main.querySelectorAll('figure.bk').forEach(f => { const w = f.querySelector('.pic:not([data-turn])'); if (w && innerWidth <= 600 && parseFloat(w.style.width)*.72 > main.clientWidth-40) f.classList.add('swipe'); });
    const first = [...main.querySelectorAll('details')].map(d => [d, d.open]), all = $('#all');
    all?.addEventListener('click', () => { const on = all.getAttribute('aria-pressed') !== 'true'; all.setAttribute('aria-pressed', on); all.textContent = on ? 'Fold them again' : 'Open everything'; first.forEach(([d, o]) => d.open = on || o); });
  }
  const OLD = {'what-is-geometry': 1, sphere: 2, neutral: 3, parallels: 4, 'trig-pi': 5, coordinates: 6, 'ceva-menelaus': 7, circles: 8, inversion: 9, hyperbolic: 10, projective: 11, 'three-geometries': 12, references: 'E'};
  let turn = 0;
  async function route() {
    const h = location.hash.slice(1); if (h === 'main-text') return main.focus();
    // links to the older site, such as #sphere or #sphere-shortest, open the chapter on the same topic
    const old = !document.getElementById(h) && Object.keys(OLD).find(k => h === k || h.startsWith(k + '-')); if (old) return location.replace('#ch' + OLD[old]);
    const m = h.match(/^ch(\d+|[A-ESV])$/) || h.match(/^(?:sec|sub|thm|ex|fig|proof|note|play|problem|video)-(\d+|[A-ESV])-/), c = m && CHAPTERS.find(c => c.n === m[1]), n = c ? c.n : 0, fresh = page !== n;
    const mine = ++turn; if (c) try { if (fresh) main.classList.add('wait'); await load(c); if (mine !== turn) return; } catch { if (mine !== turn) return; main.classList.remove('wait'); page = null; main.textContent = 'This chapter could not be loaded. Please reload the page.'; return; }
    if (fresh) render(n); nav.classList.remove('open'); menu.setAttribute('aria-expanded', false);
    const hit = want?.(main), t = hit || (h && !/^ch\w+$/.test(h) && document.getElementById(h)); want = null;
    if (!t) { if (fresh || c) scrollTo({top: 0, behavior: 'instant'}); return; }
    for (let d = t.closest('details') || (t.matches('details') ? t : null); d; d = d.parentElement.closest('details')) d.open = true;
    if (!t.matches('h2')) { t.classList.remove('hit'); void t.offsetWidth; t.classList.add('hit'); }
    // while figures above are being started, their height can change: go there again
    t.scrollIntoView({behavior: 'instant'}); for (const ms of [120, 500, 1000]) setTimeout(() => { if (t.isConnected && Math.abs(t.getBoundingClientRect().top-90) < 1200 && !touched) t.scrollIntoView({behavior: 'instant'}); }, ms); touched = false;
  }
  let touched = false; for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(e, () => touched = true, {passive: true});
  menu.addEventListener('click', () => menu.setAttribute('aria-expanded', nav.classList.toggle('open')));
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.hash === location.hash) { e.preventDefault(); route(); } });
  const go = (hash, find) => { want = find; if (location.hash === '#' + hash) route(); else location.hash = hash; };
  // the search has its own file, made by build/search.js; it is loaded when the reader first uses the search bar
  Search.start(go, () => window.FOUND ? Promise.resolve() : script('ch/search.js'));
  addEventListener('hashchange', route); route();
}
