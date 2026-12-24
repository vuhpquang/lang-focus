import test from "node:test";
import assert from "node:assert/strict";
import "../src/config.js";
const L = globalThis.LANG;
const on = { enabled: true, pausedUntil: 0 };

test("everything is hidden by default", () => {
  assert.deepEqual(L.hiddenItems("facebook", undefined, {}, 1000), ["comments", "notFollowing", "reels"]);
  assert.deepEqual(L.hiddenItems("vnexpress", undefined, on, 1000), ["comments", "related"]);
});
test("global switch, pause and site switch win over items", () => {
  assert.deepEqual(L.hiddenItems("reddit", {}, { enabled: false }, 1000), []);
  assert.deepEqual(L.hiddenItems("reddit", {}, { enabled: true, pausedUntil: 1001 }, 1000), []);
  assert.deepEqual(L.hiddenItems("reddit", { on: false, comments: true }, on, 1000), []);
  assert.deepEqual(L.hiddenItems("reddit", { comments: false }, on, 1000), ["notFollowing"]);
});
test("a pause ends at its time, and one far in the future is ignored", () => {
  assert.equal(L.isActive({ pausedUntil: 1000 }, 1000), true);
  assert.equal(L.isActive({ pausedUntil: 1000 }, 999), false);
  // The clock was moved back: never stay paused for longer than one pause.
  assert.equal(L.isActive({ pausedUntil: 1000 + 10 * L.PAUSE_MS }, 1000), true);
});
test("bad stored values fall back to the defaults", () => {
  for (const raw of [null, "x", 5, [], { on: "no", comments: 0, nope: false }])
    assert.deepEqual(L.siteSettings(raw, "reddit"), { on: true, comments: true, notFollowing: true });
  assert.equal(L.isActive({ enabled: "false", pausedUntil: "zzz" }, 1), true);
  assert.equal(L.isActive(null, 1), true);
});
test("hosts", () => {
  assert.equal(L.siteForHost("vnexpress.net"), "vnexpress");
  assert.equal(L.siteForHost("cuoituan.tuoitre.vn"), "tuoitre");
  assert.equal(L.siteForHost("www.facebook.com"), "facebook");
  for (const h of ["evilvnexpress.net", "vnexpress.net.evil.com", "old.reddit.com", "m.facebook.com", "", undefined])
    assert.equal(L.siteForHost(h), null);
});
test("article pages, not section pages", () => {
  const yes = {
    vnexpress: "/chay-nha-4-tang-o-tp-hcm-bon-nguoi-nhap-vien-5159909.html",
    tuoitre: "/thuong-hieu-tinh-thanh-chon-the-manh-truoc-ve-logo-sau-100261215133939548.htm",
    thanhnien: "/giang-sinh-2026-bien-nguoi-do-ve-xom-dao-lon-nhat-tphcm-toi-2412-185261224190720965.htm",
    dantri: "/kinh-doanh/thu-tuong-chinh-sach-tien-te-uu-tien-hang-dau-la-on-dinh-vi-mo-20261224221516405.htm",
  };
  for (const [id, path] of Object.entries(yes)) assert.equal(L.isArticle(id, path), true, id);
  for (const id of Object.keys(yes))
    for (const path of ["/", "/thoi-su", "/kinh-doanh.htm", "/tin-tuc-24h", "/the-gioi/quan-su-p2"]) assert.equal(L.isArticle(id, path), false);
  assert.equal(L.isArticle("reddit", "/r/a-1234567.html"), false);
});
