/* Video lectures: a card with a picture becomes a player when the reader clicks it.
   The video files are assets of the artifact, because they are too large to be files of the page. js/video-files.js has their ids. */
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
  document.addEventListener('click', e => {
    const b = e.target.closest('.vid>button'); if (!b) return; const box = b.parentElement, id = box.dataset.video, v = document.createElement('video');
    Object.assign(v, {controls: true, playsInline: true, src: window.VIDEO_FILES?.[id] ? `/_blob/${VIDEO_FILES[id]}` : `video/${id}.mp4`, poster: b.querySelector('img').getAttribute('src')}); v.setAttribute('aria-label', box.querySelector('strong').textContent);
    v.addEventListener('error', () => { if (box.querySelector('.fail')) return; const p = document.createElement('p'); p.className = 'fail'; p.textContent = 'This video could not be loaded. Please reload the page.'; box.lastElementChild.append(p); });
    v.addEventListener('play', () => document.querySelectorAll('.vid video').forEach(o => o !== v && o.pause()));
    box.classList.add('on'); b.replaceWith(v); v.play()?.catch(() => {}); v.focus(); captions(v, id);
  });
}
