/* Light and dark mode. The reader's choice is kept in the browser; without one, the page follows the device. */
const Mode = (() => {
  const root = document.documentElement, system = matchMedia('(prefers-color-scheme: dark)'), KEY = 'geometry-mode';
  let choice = null;
  try { choice = localStorage.getItem(KEY); } catch {}
  const dark = () => (choice || root.dataset.theme || (system.matches ? 'dark' : 'light')) === 'dark';
  const refresh = () => {
    if (choice) root.dataset.mode = choice;
    document.querySelectorAll('.mode').forEach(b => b.setAttribute('aria-checked', dark()));
  };
  const button = () => `<button type="button" class="mode" role="switch" aria-checked="${dark()}"><span>Dark mode</span><i></i></button>`;
  document.addEventListener('click', e => {
    if (!e.target.closest('.mode')) return;
    choice = dark() ? 'light' : 'dark';
    try { localStorage.setItem(KEY, choice); } catch {}
    refresh();
  });
  document.addEventListener('DOMContentLoaded', refresh);
  system.addEventListener('change', refresh);
  new MutationObserver(refresh).observe(root, {attributes: true, attributeFilter: ['data-theme']});
  refresh();
  return {button};
})();
