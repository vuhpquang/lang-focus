// Decides which posts and comments to hide, from plain data (see test/rules.test.mjs).
// When there is no clear sign, the answer is "keep it visible".
(() => {
  const LANG = (globalThis.LANG ??= {});

  const clean = (s) => (s ?? "").normalize("NFC").replace(/[\s·•]+/g, " ").trim().toLowerCase();
  const UNFOLLOWED = new Set(["follow", "theo dõi", "join", "tham gia", "join group", "tham gia nhóm", "suggested for you", "gợi ý cho bạn"]);

  // tokens: what the top of a post contains, in page order: {type: "name" | "text" | "message" | "action", text?}.
  // Only the header of the outer post counts, so stop at its text, its action bar or a second
  // author (a post shared by a friend). Returns null when there is no author yet.
  function facebookUnfollowed(tokens) {
    let names = 0, found = false;
    for (const t of tokens) {
      if (t.type === "message" || t.type === "action") break;
      if (t.type === "name" && ++names === 2) break;
      if (t.type === "text" && UNFOLLOWED.has(clean(t.text))) found = true;
    }
    return names ? found : null;
  }

  const ACTIONS = new Set(["like", "thích", "comment", "bình luận", "leave a comment", "viết bình luận", "share", "chia sẻ"]);
  const isActionLabel = (s) => ACTIONS.has(clean(s));
  const isCommentLabel = (s) => /^(comment by |reply by |bình luận dưới tên |bình luận của |phản hồi )/.test(clean(s) + " ");
  const isComposerLabel = (s) =>
    /^(write a (public )?comment|write a reply|comment as |reply (to|as) |viết bình luận|viết câu trả lời|viết phản hồi|bình luận dưới tên |phản hồi )/.test(clean(s) + " ");
  // Which post an address shows: moving to another one hides the comments again. Some pages keep the
  // same path and only change one of these parameters.
  const facebookPostKey = (path, search) => {
    const q = new URLSearchParams(search);
    return [path, ...["fbid", "story_fbid", "v"].map((k) => q.get(k) ?? "")].join("|");
  };
  const isFacebookHome = (path) => path === "/" || path === "/home.php";

  // Signed-out visitors get the "popular" feed at "/": they follow nothing, so nothing is hidden.
  const isRedditHome = ({ path, pagetype, loggedInAttr }) =>
    /^\/(best|hot|new|top|rising)?\/?$/.test(path) && (loggedInAttr || pagetype === "home");
  const redditUnjoined = ({ home, join }) => home && join === "join";

  Object.assign(LANG, { facebookUnfollowed, isActionLabel, isCommentLabel, isComposerLabel, facebookPostKey, isFacebookHome, isRedditHome, redditUnjoined });
})();
