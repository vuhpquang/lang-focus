// Reddit (new design). Comments: CSS plus a button per post. Home feed: posts from communities the
// user has not joined carry a Join button; they shrink to one line.
(() => {
  const { page } = LANG;
  if (!page) return;
  const COMMENTS = 'comment-body-header, shreddit-comment-tree-stats, [id^="comment-tree-content-anchor"], shreddit-comment-tree';
  const shown = new Set(); // post IDs the user opened
  let button, postId;

  function comments() {
    const id = location.pathname.match(/\/comments\/([^/]+)/)?.[1] ?? null;
    // Reddit changes page without reloading: the next post starts hidden again.
    if (id !== postId) {
      postId = id;
      page.unreveal("comments");
    }
    const first = id && page.has("comments") && document.querySelector(COMMENTS);
    if (!first) return button?.remove();
    button ??= page.showCommentsButton(() => page.reveal("comments"));
    if (button.nextElementSibling !== first) first.before(button);
  }

  function joinState(article) {
    const b = article.querySelector("shreddit-join-button");
    if (!b) return null;
    const joined =
      (b.hasAttribute("subscribed") && b.getAttribute("subscribed") !== "false") ||
      /^(joined|leave|đã tham gia|rời)/i.test((b.shadowRoot?.textContent || b.textContent).trim());
    return joined ? "joined" : "join";
  }

  function expand(article) {
    delete article.dataset.langCollapsed;
    article.querySelector(":scope > .lang-bar")?.remove();
  }

  function feed() {
    const app = document.querySelector("shreddit-app");
    const loggedIn = app?.getAttribute("user-logged-in");
    const home = LANG.isRedditHome({
      path: location.pathname,
      pagetype: app?.getAttribute("pagetype"),
      loggedInAttr: loggedIn != null && loggedIn !== "false",
    });
    const on = page.has("notFollowing") && home;
    for (const article of document.querySelectorAll("shreddit-feed article[data-post-id]")) {
      const id = article.dataset.postId;
      const hide = on && !shown.has(id) && LANG.redditUnjoined({ home, join: joinState(article) });
      if (!hide) {
        if ("langCollapsed" in article.dataset) expand(article);
      } else if (!article.querySelector(":scope > .lang-bar")) {
        article.dataset.langCollapsed = "";
        article.prepend(page.postBar(() => (shown.add(id), expand(article))));
      }
    }
  }

  page.watch(comments);
  page.watch(feed);
})();
