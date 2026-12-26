/* Video lectures: a card with a picture becomes a player when the reader clicks it.
   The videos are on YouTube: js/youtube-ids.js has their ids. The files are too large for this site.
   In the preview on the Mac, a video without a YouTube id plays from its file. */
{
  // the captions of all videos are in one file, loaded with the first video
  let got; const load = () => got ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'ch/captions.js'; s.onload = ok; s.onerror = () => { got = null; no(); }; document.head.append(s); });
  async function captions(v, id) {
    try {
      await load(); const list = v.addTextTrack('captions', 'English', 'en'); list.mode = 'hidden'; for (const c of CAPTIONS[id]) list.addCue(new VTTCue(...c));
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn cc'; b.setAttribute('aria-pressed', false); b.textContent = 'Show captions';
      const say = () => { const on = list.mode === 'showing'; b.setAttribute('aria-pressed', on); b.textContent = on ? 'Hide captions' : 'Show captions'; };
      b.addEventListener('click', () => { list.mode = list.mode === 'showing' ? 'hidden' : 'showing'; say(); }); v.textTracks.addEventListener?.('change', say); v.closest('.vid').lastElementChild.append(b);
    } catch { /* the video plays without captions */ }
  }
  // a video on YouTube plays in YouTube's own player, which has its own captions button
  const pause = f => f.contentWindow?.postMessage('{"event":"command","func":"pauseVideo","args":[]}', 'https://www.youtube-nocookie.com');
  const pauseOthers = me => { document.querySelectorAll('.vid video').forEach(o => o !== me && o.pause()); document.querySelectorAll('.vid iframe').forEach(o => o !== me && pause(o)); };
  function youtube(b, box, yt) {
    const f = document.createElement('iframe');
    Object.assign(f, {src: `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0&playsinline=1&enablejsapi=1`, title: box.querySelector('strong').textContent, allow: 'autoplay; encrypted-media; fullscreen; picture-in-picture', allowFullscreen: true, referrerPolicy: 'strict-origin-when-cross-origin'});
    pauseOthers(f); box.classList.add('on'); b.replaceWith(f); f.focus();
  }
  // until a video is on YouTube, the reader gets a link to the earlier copy of the page, where it plays
  function moving(box) {
    if (box.querySelector('.fail')) return;
    const at = box.id ? '#' + box.id : box.querySelector('a[href^="#video-"]')?.getAttribute('href') ?? '';
    const p = document.createElement('p'), a = document.createElement('a'); p.className = 'fail'; p.setAttribute('role', 'status');
    a.href = `https://claude.ai/artifact/8r1SgtC67aRTmg1kVKuFBP${at}`; a.textContent = 'Watch it on the earlier page'; p.append('This video is on its way to YouTube. ', a, '.'); box.lastElementChild.append(p);
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('.vid>button'); if (!b) return; const box = b.parentElement, id = box.dataset.video, v = document.createElement('video');
    const yt = window.YOUTUBE_IDS?.[id]; if (yt) return youtube(b, box, yt);
    if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return moving(box);
    Object.assign(v, {controls: true, playsInline: true, src: window.VIDEO_FILES?.[id] ? `/_blob/${VIDEO_FILES[id]}` : `video/${id}.mp4`, poster: b.querySelector('img').getAttribute('src')}); v.setAttribute('aria-label', box.querySelector('strong').textContent);
    v.addEventListener('error', () => { if (box.querySelector('.fail')) return; const p = document.createElement('p'); p.className = 'fail'; p.textContent = 'This video could not be loaded. Please reload the page.'; box.lastElementChild.append(p); });
    v.addEventListener('play', () => pauseOthers(v));
    box.classList.add('on'); b.replaceWith(v); v.play()?.catch(() => {}); v.focus(); captions(v, id);
  });
}
