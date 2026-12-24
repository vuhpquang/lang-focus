// Facebook (www, new design). Class names are random, so this relies on roles, aria-labels,
// data-ad-rendering-role and the text of a few buttons (English and Vietnamese, see rules.js).
// Nodes belong to React: only add attributes and append our own elements, never move or remove its nodes.
(() => {
  const { page } = LANG;
  if (!page) return;
  const NAME = '[data-ad-rendering-role="profile_name"]';
  const MESSAGE = '[data-ad-rendering-role="story_message"]';
  const ACTION = '[data-ad-rendering-role="like_button"], [data-ad-rendering-role="comment_button"], [data-ad-rendering-role="share_button"]';
  const COMMENT = '[role="article"][aria-label]';
  const UNIT = '[data-pagelet^="FeedUnit_"], [aria-posinset], [role="article"]:not([aria-label]), [data-virtualized]';

  const isComment = (el) => el.matches(COMMENT) && LANG.isCommentLabel(el.getAttribute("aria-label"));
  // Inside a comment or a reply box, "Like" and "Comment" are not the post's own buttons.
  const inComments = (el) => {
    const c = el.closest(`${COMMENT}, form, [data-commentid]`);
    return !!c && (!c.matches(COMMENT) || isComment(c));
  };
  const isAction = (el) =>
    el.matches(ACTION) || (el.getAttribute("role") === "button" && (LANG.isActionLabel(el.getAttribute("aria-label")) || (el.textContent.length < 20 && LANG.isActionLabel(el.textContent))));

  // --- comments ---

  const holdsPost = (el) => {
    for (const x of el.querySelectorAll(`${NAME}, ${MESSAGE}, ${ACTION}, [role="button"]`))
      if ((x.matches(`${NAME}, ${MESSAGE}`) || isAction(x)) && !inComments(x)) return true;
    return false;
  };
  // The post a comment belongs to: the pop-up, the post in the feed, or the page
  // (the photo viewer has no main area).
  function postOf(el) {
    const dialog = el.closest('[role="dialog"]');
    if (dialog) return dialog;
    const unit = unitOf(el.parentElement);
    return unit && holdsPost(unit) ? unit : (el.closest('[role="main"]') ?? document.body);
  }

  const isComposer = (el) => LANG.isComposerLabel(el.getAttribute("aria-label")) || LANG.isComposerLabel(el.getAttribute("aria-placeholder"));
  const COMPOSER = '[contenteditable="true"]:is([aria-label], [aria-placeholder])';

  function comments() {
    if (!page.has("comments")) {
      document.querySelectorAll("button.lang-button.lang-comments").forEach((b) => b.remove());
      return;
    }
    const found = [...document.querySelectorAll(COMMENT)].filter(isComment);
    found.push(...[...document.querySelectorAll(COMPOSER)].filter(isComposer));

    // React fills and reuses nodes: a block that now holds the post, or no comment, is not a block any more.
    for (const block of document.querySelectorAll("[data-lang-comments]"))
      if (holdsPost(block) || !found.some((el) => block.contains(el))) delete block.dataset.langComments;
    for (const b of document.querySelectorAll("button.lang-comments"))
      if (!b.previousElementSibling?.matches("[data-lang-comments]:not([data-lang-shown] *)")) b.remove();

    for (const el of found) {
      if (el.closest("[data-lang-comments], [data-lang-shown]")) continue;
      const post = postOf(el);
      // The block is the biggest ancestor without the post itself. If the post can't be
      // recognised, hide the comment alone rather than risk hiding the post.
      let block = el;
      if (holdsPost(post)) while (block.parentElement !== post && !holdsPost(block.parentElement)) block = block.parentElement;
      else if (!isComment(el)) continue;
      block.dataset.langComments = "";
    }
    // One button per post, also when it has several blocks.
    const seen = new Set();
    for (const block of document.querySelectorAll("[data-lang-comments]")) {
      const post = postOf(block);
      if (seen.has(post) || block.closest("[data-lang-shown]")) continue;
      seen.add(post);
      if ([...post.querySelectorAll("button.lang-comments")].some((b) => postOf(b) === post)) continue;
      const b = page.showCommentsButton(() => {
        post.dataset.langShown = "";
        post.querySelectorAll("button.lang-comments").forEach((x) => x.remove());
      });
      b.classList.add("lang-comments");
      b.style.marginInline = "16px";
      block.after(b);
    }
  }

  // --- home feed ---

  function unitOf(el) {
    let unit = null;
    for (let a = el; a && !a.matches('[role="main"], [role="feed"], [role="dialog"]'); a = a.parentElement) if (a.matches(UNIT)) unit = a;
    return unit && unit.querySelectorAll("[aria-posinset]").length <= 1 ? unit : null;
  }

  function headerTokens(unit) {
    const tokens = [];
    const walker = document.createTreeWalker(unit, NodeFilter.SHOW_ELEMENT, (el) =>
      el.classList.contains("lang-ui") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT);
    let names = 0;
    for (let el = walker.nextNode(), n = 0; el && n < 600; el = walker.nextNode(), n++) {
      if (el.matches(MESSAGE)) return [...tokens, { type: "message" }];
      if (isAction(el)) return [...tokens, { type: "action" }];
      if (el.matches(NAME)) {
        tokens.push({ type: "name" });
        if (++names === 2) break;
      }
      if (!el.childElementCount && el.textContent && el.textContent.length < 40) tokens.push({ type: "text", text: el.textContent });
    }
    return tokens;
  }

  const shown = new WeakMap(); // unit → author, for posts the user opened
  const author = (unit) => unit.querySelector(NAME)?.textContent ?? "";

  function expand(unit) {
    delete unit.dataset.langCollapsed;
    unit.querySelector(":scope > .lang-bar")?.remove();
  }

  function posts() {
    if (!page.has("notFollowing")) {
      document.querySelectorAll("[data-lang-collapsed]").forEach(expand);
      return;
    }
    // Opening a post changes the address while the feed stays behind it: leave the feed as it is.
    if (!LANG.isFacebookHome(location.pathname)) return;
    const units = new Set();
    for (const name of document.querySelectorAll(`[role="main"] :is(${NAME})`)) {
      const unit = unitOf(name);
      if (unit) units.add(unit);
    }
    for (const unit of units) {
      const unfollowed = LANG.facebookUnfollowed(headerTokens(unit));
      if (unfollowed === null) continue; // Facebook empties posts that are far away: keep the last answer
      if (!unfollowed || shown.get(unit) === author(unit)) {
        if ("langCollapsed" in unit.dataset) expand(unit);
      } else {
        unit.dataset.langCollapsed = "";
        if (!unit.querySelector(":scope > .lang-bar")) unit.append(page.postBar(() => (shown.set(unit, author(unit)), expand(unit))));
      }
    }
  }

  // The strip of several Reels. A single Reel from someone is a normal post (it has an author).
  function reels() {
    if (!page.has("reels") || !LANG.isFacebookHome(location.pathname)) return;
    const units = new Map();
    for (const a of document.querySelectorAll('[role="main"] a[href*="/reel/"]')) {
      const id = a.getAttribute("href").match(/\/reel\/(\d+)/)?.[1];
      const unit = id && unitOf(a);
      if (unit) units.set(unit, (units.get(unit) ?? new Set()).add(id));
    }
    for (const unit of document.querySelectorAll("[data-lang-reels]")) if (unit.querySelector(`${NAME}, ${MESSAGE}`)) delete unit.dataset.langReels;
    for (const [unit, ids] of units) if (ids.size > 1 && !unit.querySelector(`${NAME}, ${MESSAGE}`)) unit.dataset.langReels = "";
  }

  const postKey = () => LANG.facebookPostKey(location.pathname, location.search);
  let key = postKey();
  page.watch(() => {
    if (key === postKey()) return;
    key = postKey();
    // Facebook reuses nodes for the next post, which starts hidden again.
    document.querySelectorAll("[data-lang-shown]").forEach((el) => delete el.dataset.langShown);
  });
  page.watch(comments);
  page.watch(posts);
  page.watch(reels);
})();
