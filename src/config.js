// Sites, items and the rules that decide what is hidden. No browser APIs here, so the content
// scripts, the background, the popup, the options page and the tests all share it.
(() => {
  const LANG = (globalThis.LANG ??= {});

  const NEWS = ["comments", "related"];
  const SITES = {
    vnexpress: { name: "VnExpress", hosts: ["vnexpress.net"], subdomains: true, items: NEWS, article: /-\d{6,}\.html$/ },
    tuoitre: { name: "Tuổi Trẻ", hosts: ["tuoitre.vn"], subdomains: true, items: NEWS, article: /-\d{10,}\.htm$/ },
    thanhnien: { name: "Thanh Niên", hosts: ["thanhnien.vn"], subdomains: true, items: NEWS, article: /-\d{10,}\.htm$/ },
    dantri: { name: "Dân Trí", hosts: ["dantri.com.vn"], subdomains: true, items: NEWS, article: /-\d{10,}\.htm$/ },
    facebook: { name: "Facebook", hosts: ["www.facebook.com"], items: ["comments", "notFollowing", "reels"] },
    reddit: { name: "Reddit", hosts: ["www.reddit.com"], items: ["comments", "notFollowing"] },
  };
  const PAUSE_MS = 5 * 60 * 1000;

  function siteForHost(host) {
    if (!host) return null;
    for (const [id, site] of Object.entries(SITES))
      for (const h of site.hosts) if (host === h || (site.subdomains && host.endsWith("." + h))) return id;
    return null;
  }

  const origins = (id) => SITES[id].hosts.map((h) => `https://${SITES[id].subdomains ? "*." : ""}${h}/*`);

  // Stored value of one site → complete settings. true = hidden. Anything that is not a boolean
  // falls back to the default (everything on).
  function siteSettings(raw, id) {
    const out = { on: true };
    for (const item of SITES[id].items) out[item] = true;
    if (raw && typeof raw === "object") for (const key of Object.keys(out)) if (typeof raw[key] === "boolean") out[key] = raw[key];
    return out;
  }

  // Milliseconds left in the pause. More than one pause length means the clock moved: ignore it.
  function pauseLeft(local, now) {
    const left = Number(local?.pausedUntil) - now;
    return left > 0 && left <= PAUSE_MS ? left : 0;
  }
  const isActive = (local, now) => local?.enabled !== false && !pauseLeft(local, now);

  function hiddenItems(id, raw, local, now) {
    const settings = siteSettings(raw, id);
    if (!isActive(local, now) || !settings.on) return [];
    return SITES[id].items.filter((item) => settings[item]);
  }

  const isArticle = (id, path) => SITES[id].article?.test(path) ?? false;

  Object.assign(LANG, { SITES, PAUSE_MS, siteForHost, origins, siteSettings, pauseLeft, isActive, hiddenItems, isArticle });
})();
