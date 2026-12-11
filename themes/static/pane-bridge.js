// Both live documents point local page links at the single, visible browser URL.
(() => {
  if (window.parent === window) return;
  const mode = document.documentElement.dataset.wdView;
  if (mode !== 'day' && mode !== 'night') return;
  document.documentElement.dataset.wdPane = mode;
  function stage() { try { return window.parent.wdStage; } catch { return null; } }

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element && event.target.closest('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && !['_self','_top','_parent'].includes(link.target))) return;
    const url = new URL(link.href, location.href);
    if (!['http:', 'https:'].includes(url.protocol)) return;
    const controller = stage();
    if (!controller) return;
    if (url.origin !== location.origin || /\.[a-z0-9]+$/i.test(url.pathname) && !/\.html$/i.test(url.pathname)) {
      link.target = '_top';
      return;
    }
    // Leave the page's own button, form and disclosure handlers alone.
    event.preventDefault();
    controller.navigate(window, url.href);
  }, true);

  const ready = () => stage()?.paneReady(window);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready, {once:true});
  else ready();
})();
