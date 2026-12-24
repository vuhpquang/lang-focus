// Common part of every page: turns the settings into <html data-lang-hide="comments related …">,
// which the site's CSS reacts to, and gives the site scripts their helpers (LANG.page).
// Runs at document_start with the defaults first, so comments never flash before storage answers.
(() => {
  const { api, store } = LANG;
  const site = LANG.siteForHost(location.hostname);
  const root = document.documentElement;
  if (!site || !root) return;

  let raw, local = {}, timer;
  let hidden = new Set();
  const revealed = new Set(); // items shown for the current page only
  const scanners = [];

  // The add-on was reloaded: drop what the previous copy left behind.
  document.querySelectorAll(".lang-ui").forEach((el) => el.remove());

  function apply() {
    const now = Date.now();
    const article = LANG.isArticle(site, location.pathname);
    const items = LANG.hiddenItems(site, raw, local, now).filter((i) => !revealed.has(i) && (i !== "related" || article));
    hidden = new Set(items);
    root.dataset.langSite = site;
    root.dataset.langHide = items.join(" ");
    clearTimeout(timer);
    const left = LANG.pauseLeft(local, now);
    if (left) timer = setTimeout(apply, left + 50);
    schedule();
  }

  let queued = false, last = 0;
  // At most one scan per 150 ms, right before a paint so posts don't flash.
  function schedule() {
    if (queued || !scanners.length) return;
    queued = true;
    const run = () =>
      requestAnimationFrame(() => {
        queued = false;
        last = performance.now();
        for (const scan of scanners)
          try {
            scan();
          } catch (e) {
            console.warn("[Lặng]", e);
          }
      });
    const wait = 150 - (performance.now() - last);
    if (wait > 0) setTimeout(run, wait);
    else run();
  }

  function button(label, onClick) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "lang-ui lang-button";
    b.textContent = label;
    b.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      onClick();
      schedule();
    });
    return b;
  }

  LANG.page = {
    site,
    msg: (name) => api.i18n.getMessage(name),
    has: (item) => hidden.has(item),
    reveal(item) {
      revealed.add(item);
      apply();
    },
    unreveal(item) {
      if (revealed.delete(item)) apply();
    },
    showCommentsButton: (onClick) => button(api.i18n.getMessage("showComments"), onClick),
    // "Hidden: post you don't follow · Show"
    postBar(onShow) {
      const bar = document.createElement("div");
      bar.className = "lang-ui lang-bar";
      bar.append(api.i18n.getMessage("postHidden"), " · ", button(api.i18n.getMessage("show"), onShow));
      return bar;
    },
    // Runs scan on every page change (throttled) and settings change.
    watch(scan) {
      scanners.push(scan);
      if (scanners.length === 1) new MutationObserver(schedule).observe(root, { childList: true, subtree: true });
      schedule();
    },
  };

  apply();
  let version = 0; // counts storage events, so an older read can't undo a newer change
  const load = async () => {
    const before = version;
    try {
      const [nextRaw, nextLocal] = await Promise.all([store.site(site), store.local()]);
      if (version !== before) return load();
      [raw, local] = [nextRaw, nextLocal];
    } catch (e) {
      console.warn("[Lặng] using the default settings:", e); // keep what we have
    }
    apply();
  };
  load();
  api.storage.onChanged.addListener((changes, area) => {
    if (area === "sync" && changes[store.key(site)]) raw = changes[store.key(site)].newValue;
    else if (area === "local") local = Object.fromEntries(["enabled", "pausedUntil"].map((k) => [k, changes[k] ? changes[k].newValue : local[k]]));
    else return;
    version++;
    apply();
  });
  // Timers stop while the computer sleeps, and pages kept for the Back button miss storage events:
  // read everything again when the page is back.
  document.addEventListener("visibilitychange", () => document.hidden || load());
  window.addEventListener("pageshow", (e) => e.persisted && load());
})();
