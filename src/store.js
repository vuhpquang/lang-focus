// Storage. sync: one key per site ("site:<id>"), so two quick changes to different sites can't
// overwrite each other. local: the global switch and the end of the pause (this device only).
(() => {
  const LANG = (globalThis.LANG ??= {});
  const api = globalThis.browser ?? globalThis.chrome;
  const key = (id) => `site:${id}`;

  let queue = Promise.resolve(); // one write at a time: each one reads the stored value first

  LANG.api = api;
  LANG.store = {
    key,
    async site(id) {
      return (await api.storage.sync.get(key(id)))[key(id)];
    },
    setSite(id, change) {
      const write = async () => {
        const next = { ...LANG.siteSettings(await this.site(id), id), ...change };
        await api.storage.sync.set({ [key(id)]: next });
      };
      return (queue = queue.then(write, write));
    },
    local: () => api.storage.local.get({ enabled: true, pausedUntil: 0 }),
    setEnabled: (enabled) => api.storage.local.set({ enabled, pausedUntil: 0 }),
    setPause: (on) => api.storage.local.set({ enabled: true, pausedUntil: on ? Date.now() + LANG.PAUSE_MS : 0 }),
  };
})();
