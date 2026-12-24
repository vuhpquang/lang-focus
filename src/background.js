// The keyboard shortcut, and the "OFF" badge while everything is off or paused.
// Firefox event page and Chrome service worker, both as a module (the hub's build.sh converts it).
import "./config.js";
import "./store.js";

const { api, store, PAUSE_MS } = globalThis.LANG;
const ALARM = "pause-end";

async function refresh() {
  const local = await store.local();
  const active = LANG.isActive(local, Date.now());
  await api.action.setBadgeText({ text: active ? "" : "OFF" });
  await api.action.setBadgeBackgroundColor({ color: "#6b7280" });
  const left = LANG.pauseLeft(local, Date.now());
  if (left) await api.alarms.create(ALARM, { when: Date.now() + Math.min(left, PAUSE_MS) + 200 });
  else await api.alarms.clear(ALARM);
}

api.runtime.onInstalled.addListener(async ({ reason }) => {
  await refresh();
  // Firefox lets people withhold site access at install: the options page has the Allow button.
  const all = Object.keys(LANG.SITES).flatMap(LANG.origins);
  if (reason === "install" && !(await api.permissions.contains({ origins: all }))) await api.runtime.openOptionsPage();
});
api.runtime.onStartup.addListener(refresh);
api.alarms.onAlarm.addListener(refresh);
api.storage.onChanged.addListener((_, area) => area === "local" && refresh());
api.commands.onCommand.addListener(async (command) => {
  if (command === "toggle") await store.setEnabled(!LANG.isActive(await store.local(), Date.now()));
});
