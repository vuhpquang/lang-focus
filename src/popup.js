let site = null;
let local = {};

function siteRows(settings) {
  const dim = LANG.isActive(local, Date.now()) ? "" : " off";
  const sw = (key) => el("input", { type: "checkbox", className: "switch", id: `s-${key}`, checked: settings[key], onchange: (e) => store.setSite(site, { [key]: e.target.checked }) });
  return [
    el("label", { className: "row site" + dim }, SITES[site].name, sw("on")),
    ...SITES[site].items.map((item) =>
      el("label", { className: "row item" + (dim || (settings.on ? "" : " off")) }, t(`item_${item}`),
        el("span", { className: "end" }, el("span", { className: "state muted", textContent: t(settings[item] ? "stateHidden" : "stateShown") }), sw(item)))),
  ];
}

function tick() {
  const left = LANG.pauseLeft(local, Date.now());
  const s = Math.ceil(left / 1000);
  $("paused").hidden = !left;
  $("paused").textContent = left ? t("pauseLeft", `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`) : "";
  $("pause").textContent = t(left ? "resume" : "pause");
  $("pause").hidden = local.enabled === false;
  $("enabled").checked = LANG.isActive(local, Date.now());
}

// The address is only readable for sites we have access to; elsewhere the page is "unsupported".
async function currentSite() {
  try {
    const [tab] = await api.tabs.query({ active: true, currentWindow: true });
    return LANG.siteForHost(new URL(tab.url).hostname);
  } catch {
    return null;
  }
}

async function draw(current) {
  site = await currentSite(); // again on every draw: access may have just been granted
  const [nextLocal, raw] = await Promise.all([store.local(), site && store.site(site), renderAccess()]);
  if (!current()) return;
  local = nextLocal;
  const focused = document.activeElement?.id;
  $("site").replaceChildren(...(site ? siteRows(LANG.siteSettings(raw, site)) : [el("div", { className: "muted", textContent: t("unsupported") })]));
  if (focused) $(focused)?.focus();
  tick();
}

$("enabled").addEventListener("change", (e) => store.setEnabled(e.target.checked));
$("pause").addEventListener("click", () => store.setPause(!LANG.pauseLeft(local, Date.now())));
$("settings").addEventListener("click", async () => {
  await api.runtime.openOptionsPage();
  window.close();
});

let wasPaused = false;
setInterval(() => {
  const paused = LANG.pauseLeft(local, Date.now()) > 0;
  if (paused || wasPaused) tick();
  if (wasPaused && !paused) render(); // un-dim the rows
  wasPaused = paused;
}, 500);

render();
