// Shared by the popup and the options page.
const { api, store, SITES } = LANG;
const $ = (id) => document.getElementById(id);
const t = (name, ...args) => api.i18n.getMessage(name, args);

document.documentElement.lang = api.i18n.getUILanguage();
for (const el of document.querySelectorAll("[data-i18n]")) el.textContent = t(el.dataset.i18n);

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

const hasAccess = (id) => api.permissions.contains({ origins: LANG.origins(id) }).catch(() => false);

// Firefox only shows the prompt when request() is called straight from the click, before any await.
$("allow").addEventListener("click", () => {
  api.permissions.request({ origins: Object.keys(SITES).flatMap(LANG.origins) }).then(render, console.warn);
});

async function renderAccess() {
  const access = await Promise.all(Object.keys(SITES).map(async (id) => [id, await hasAccess(id)]));
  $("access").hidden = access.every(([, ok]) => ok);
  return Object.fromEntries(access);
}

// Renders can overlap (storage events come fast): only the newest one may touch the page.
let renderId = 0;
async function render() {
  const mine = ++renderId;
  await draw(() => mine === renderId);
}
api.storage.onChanged.addListener(render);
api.permissions.onAdded.addListener(render);
api.permissions.onRemoved.addListener(render);
