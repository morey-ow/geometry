/* Video lectures: a card with a picture becomes a YouTube player when the reader clicks it. js/youtube-ids.js has the ids. */
{
  const HOST = 'https://www.youtube-nocookie.com';
  const pause = f => f.contentWindow?.postMessage('{"event":"command","func":"pauseVideo","args":[]}', HOST);
  document.addEventListener('click', e => {
    const b = e.target.closest('.vid>button'); if (!b) return; const box = b.parentElement, id = window.YOUTUBE_IDS?.[box.dataset.video];
    if (!id) { if (!box.querySelector('.fail')) { const p = document.createElement('p'); p.className = 'fail'; p.textContent = 'This video could not be loaded. Please reload the page.'; box.lastElementChild.append(p); } return; }
    const f = document.createElement('iframe');
    Object.assign(f, {src: `${HOST}/embed/${id}?autoplay=1&rel=0&playsinline=1&enablejsapi=1`, title: box.querySelector('strong').textContent, allow: 'autoplay; encrypted-media; fullscreen; picture-in-picture', allowFullscreen: true, referrerPolicy: 'strict-origin-when-cross-origin'});
    document.querySelectorAll('.vid iframe').forEach(pause);
    box.classList.add('on'); b.replaceWith(f); f.focus();
  });
}
