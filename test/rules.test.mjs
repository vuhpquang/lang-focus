import test from "node:test";
import assert from "node:assert/strict";
import "../src/rules.js";
const L = globalThis.LANG;
const name = { type: "name" }, message = { type: "message" }, action = { type: "action" };
const text = (t) => ({ type: "text", text: t });

test("Facebook: header says the author is not followed", () => {
  for (const t of ["Follow", "Theo dõi", "Join", "Tham gia", " · Follow ", "Suggested for you", "Gợi ý cho bạn"])
    assert.equal(L.facebookUnfollowed([name, text(t), message, action]), true, t);
  assert.equal(L.facebookUnfollowed([text("Suggested for you"), name, message]), true);
  assert.equal(L.facebookUnfollowed([name, text("Theo do\u0303i"), message]), true, "decomposed accents");
});
test("Facebook: followed posts stay", () => {
  assert.equal(L.facebookUnfollowed([name, message, action]), false);
  assert.equal(L.facebookUnfollowed([name, text("Following"), message]), false);
  assert.equal(L.facebookUnfollowed([name, text("Follow the money"), message]), false);
  assert.equal(L.facebookUnfollowed([name, message, text("Follow")]), false, "in the text");
  assert.equal(L.facebookUnfollowed([name, name, text("Follow"), message]), false, "shared post");
  assert.equal(L.facebookUnfollowed([name, action, text("Follow")]), false, "after the action bar");
});
test("Facebook: no author means no answer", () => {
  assert.equal(L.facebookUnfollowed([]), null);
  assert.equal(L.facebookUnfollowed([text("Follow")]), null);
});
test("Reddit", () => {
  assert.equal(L.redditUnjoined({ home: true, join: "join" }), true);
  assert.equal(L.redditUnjoined({ home: true, join: "joined" }), false);
  assert.equal(L.redditUnjoined({ home: true, join: null }), false);
  assert.equal(L.redditUnjoined({ home: false, join: "join" }), false);
});
test("Reddit home for a signed-in user only", () => {
  assert.equal(L.isRedditHome({ path: "/", pagetype: "home", loggedInAttr: false }), true);
  assert.equal(L.isRedditHome({ path: "/best/", pagetype: "x", loggedInAttr: true }), true);
  assert.equal(L.isRedditHome({ path: "/", pagetype: "popular", loggedInAttr: false }), false);
  for (const path of ["/r/popular/", "/r/all/", "/r/firefox/", "/user/me/", "/search/"])
    assert.equal(L.isRedditHome({ path, pagetype: "home", loggedInAttr: true }), false, path);
});
test("Facebook pages and labels", () => {
  for (const p of ["/", "/home.php"]) assert.equal(L.isFacebookHome(p), true);
  for (const p of ["/groups/feed/", "/firefox", "/watch/", "/reel/1"]) assert.equal(L.isFacebookHome(p), false);
  for (const s of ["Comment by A a day ago", "Reply by A to B's comment", "Bình luận dưới tên A vào 1 ngày trước", "Phản hồi bình luận của A dưới tên B"])
    assert.equal(L.isCommentLabel(s), true, s);
  for (const s of ["", null, "Post by A", "Comments are off"]) assert.equal(L.isCommentLabel(s), false);
});
test("Facebook: another post, another key", () => {
  const k = L.facebookPostKey;
  assert.notEqual(k("/photo/", "?fbid=1&set=a"), k("/photo/", "?fbid=2&set=a"));
  assert.notEqual(k("/permalink.php", "?story_fbid=1&id=9"), k("/permalink.php", "?story_fbid=2&id=9"));
  assert.equal(k("/a/posts/1", "?comment_id=5"), k("/a/posts/1", ""));
});
