(() => {
  if (parent === window) return;
  const host = 'https://teng-teng.org';
  const publish = () => parent.postMessage({
    type: 'id3-route', path: location.pathname + location.search + location.hash,
    title: document.title
  }, host);
  for (const event of ['pageshow','hashchange','popstate','DOMContentLoaded'])
    addEventListener(event, publish);
  for (const key of ['replaceState','pushState']) {
    const change = history[key].bind(history);
    history[key] = (...args) => { change(...args); publish(); };
  }
  // New tabs should open the public page, not the asset host.
  function publicTab(event) {
    const a = event.target.closest?.('a[href]');
    if (!a || a.origin !== location.origin || !a.pathname.startsWith('/teaching/id3/')) return;
    if (!/\/$|\.html$/.test(a.pathname)) return;
    if (a.target === '_blank' || event.ctrlKey || event.metaKey || event.shiftKey || event.button === 1) {
      const original = a.href;
      a.href = host + a.pathname + a.search + a.hash;
      setTimeout(() => { a.href = original; }, 0);
    }
  }
  document.addEventListener('click', publicTab, true);
  document.addEventListener('auxclick', publicTab, true);
  addEventListener('message', event => {
    if (event.origin !== host || event.source !== parent || event.data?.type !== 'id3-hash') return;
    location.hash = event.data.hash;
  });
})();