function siteBlock(id, settings, access) {
  const box = (key, className) =>
    el("input", { type: "checkbox", className, id: `${id}-${key}`, checked: settings[key], onchange: (e) => store.setSite(id, { [key]: e.target.checked }) });
  return el("fieldset", {},
    el("label", { className: "row" },
      el("h2", {}, SITES[id].name, el("span", { className: "access muted", textContent: t(access ? "accessOk" : "accessNo") })),
      box("on", "switch")),
    ...SITES[id].items.map((item) =>
      el("label", { className: "item" + (settings.on ? "" : " off") }, box(item, ""),
        el("span", {}, t(`item_${item}`), el("small", { className: "muted", textContent: t(`hint_${item}`) })))));
}

async function draw(current) {
  const ids = Object.keys(SITES);
  const [local, access, commands, ...raw] = await Promise.all([store.local(), renderAccess(), api.commands.getAll(), ...ids.map((id) => store.site(id))]);
  if (!current()) return;
  $("enabled").checked = LANG.isActive(local, Date.now());
  $("shortcut").textContent = commands.find((c) => c.name === "toggle")?.shortcut || t("shortcutNone");
  const focused = document.activeElement?.id;
  $("sites").replaceChildren(...ids.map((id, i) => siteBlock(id, LANG.siteSettings(raw[i], id), access[id])));
  if (focused) $(focused)?.focus();
}

$("enabled").addEventListener("change", (e) => store.setEnabled(e.target.checked));
// A pause ends without a storage change, so refresh when the page is looked at again.
document.addEventListener("visibilitychange", () => document.hidden || render());
render();
