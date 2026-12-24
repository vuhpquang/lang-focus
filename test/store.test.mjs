import test from "node:test";
import assert from "node:assert/strict";

test("two quick changes to one site are both kept", async () => {
  const data = {};
  const wait = () => new Promise((r) => setTimeout(r, 5));
  globalThis.chrome = { storage: { sync: {
    get: async (k) => (await wait(), { [k]: data[k] }),
    set: async (o) => (await wait(), void Object.assign(data, o)),
  } } };
  await import("../src/config.js");
  await import("../src/store.js");
  const { store } = globalThis.LANG;
  await Promise.all([store.setSite("facebook", { comments: false }), store.setSite("facebook", { reels: false })]);
  assert.deepEqual(data["site:facebook"], { on: true, comments: false, notFollowing: true, reels: false });
});
