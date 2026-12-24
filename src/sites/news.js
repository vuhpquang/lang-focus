// News sites: CSS does the hiding; this only puts the "Show comments" button in place of the block.
(() => {
  const { page } = LANG;
  if (!page) return;
  const BLOCK = {
    vnexpress: "#box_comment_vne, .box_comment_vne",
    tuoitre: "#detail_comment",
    thanhnien: "#detail_comment, .detail__comment:not(#popupFormComment *)",
    dantri: "section#comment",
  }[page.site];
  let button;
  page.watch(() => {
    const block = page.has("comments") && document.querySelector(BLOCK);
    if (!block) return button?.remove();
    button ??= page.showCommentsButton(() => page.reveal("comments"));
    if (button.nextElementSibling !== block) block.before(button);
  });
})();
