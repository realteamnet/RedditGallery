// Scrolls the real page (it stays rendered under the gallery) and waits for it to settle.
export function grow() {
  return new Promise<void>((resolve) => {
    let quiet;
    const done = () => { mo.disconnect(); clearTimeout(quiet); clearTimeout(cap); resolve(); };
    const mo = new MutationObserver(() => { clearTimeout(quiet); quiet = setTimeout(done, 500); });
    mo.observe(document.body, { childList: true, subtree: true });
    const cap = setTimeout(done, 4000);
    quiet = setTimeout(done, 1500);                // nothing moved: the page has no more to give
    scrollTo(0, (document.scrollingElement || document.documentElement).scrollHeight);
  });
}
