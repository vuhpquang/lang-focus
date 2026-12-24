# Nội dung cho trang store: Lặng – Focus Mode

Chỉ gồm phần riêng của extension này. Các bước upload nằm trong hub (`docs/PUBLISHING.md`).

## Tài nguyên

- Icon: `icons/icon-128.png`
- Screenshot 1280×800: `docs/store/screenshot-en.png`, `docs/store/screenshot-vi.png`
- Small promo tile 440×280 (Chrome): `docs/store/promo-440x280.png`

## Store listing

Tên: **Lặng – Focus Mode**. Category: *Social & Communication* (Firefox), *Well-being* (Chrome).

Mô tả tiếng Anh:

> Read the news and check your feeds without being pulled in. Lặng ("quiet" in Vietnamese) hides:
>
> - Comments and related/most-read blocks on VnExpress, Tuổi Trẻ, Thanh Niên and Dân Trí
> - Comments, posts you don't follow and the Reels strip on Facebook
> - Comments and home posts from communities you haven't joined on Reddit
>
> Every site and every item has its own switch. Turn everything off with one click or Alt+Shift+L, or pause for
> 5 minutes. Hidden comments and posts can be opened in place. No data is collected and no network requests are made.
>
> Lặng is not an ad blocker. Not affiliated with any of these sites.

Mô tả tiếng Việt:

> Đọc báo và xem mạng xã hội mà không bị cuốn đi. Lặng ẩn bình luận và tin liên quan trên VnExpress, Tuổi Trẻ,
> Thanh Niên, Dân Trí; ẩn bình luận, bài không follow và dải Reels trên Facebook; ẩn bình luận và bài từ cộng đồng
> chưa tham gia trên Reddit. Mỗi trang, mỗi mục có công tắc riêng. Bật/tắt nhanh bằng một cú bấm hoặc Alt+Shift+L,
> hoặc tạm tắt 5 phút. Không thu thập dữ liệu, không gọi mạng. Lặng không phải trình chặn quảng cáo và không liên
> kết với các trang trên.

## Firefox: Release Notes (1.0.0)

> First release. Hides comments, related news, posts you don't follow and Reels on VnExpress, Tuổi Trẻ, Thanh Niên,
> Dân Trí, Facebook and Reddit. Per-site and per-item switches, a 5-minute pause and an Alt+Shift+L shortcut.

## Firefox: Notes to Reviewer

> The package is the source as is: no build step, no minification, no dependencies, no remote code. The add-on makes no
> network requests and collects nothing.
>
> Permissions: "storage" keeps the switches; "alarms" clears the toolbar badge when a 5-minute pause ends; host access
> is limited to the six supported sites, where content scripts hide page elements with CSS and add "Show" buttons.
>
> How to test without an account: open any article on vnexpress.net and scroll to the end. The comments are replaced by
> a "Show comments" button and the related/most-read blocks are gone. Any post on www.reddit.com hides its comments the
> same way. Use the toolbar button to switch items, or Alt+Shift+L to turn everything off. Filtering posts you don't
> follow needs a signed-in Facebook or Reddit account with an English or Vietnamese interface.

ID cố định trên AMO: `lang-focus@quangvu`. **Không được đổi.** Bỏ chọn *Firefox for Android* khi upload: bản này chưa
hỗ trợ trang mobile. Khóa `gecko_android` có trong manifest chỉ để lint không cảnh báo.

## Chrome: tab Privacy

- **Single purpose**: "Hides distracting parts (comments, suggested posts, related items) of six supported news and social sites."
- **storage**: "Saves which sites and items the user wants hidden."
- **alarms**: "Updates the toolbar badge when a 5-minute pause ends."
- **Host permissions**: "Content scripts hide elements on these six sites only. Page content is never stored or sent."
- **Remote code**: No. **Data usage**: không tick loại dữ liệu nào, tick cả 3 ô cam kết.
