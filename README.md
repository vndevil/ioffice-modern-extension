# iOffice CNTH Themes

Extension nay inject CSS/JS vao `https://ioffice.div.gov.vn/*` de doi giao dien iOffice ma khong sua truc tiep file goc.

## Theme co san

- `CNTH-LIGHT`: theme sang co ban.
- `CNTH-DARK`: theme toi co ban.
- `CNTH-TAILWIND-LIGHT`: theme sang theo phong cach Tailwind.
- `CNTH-TAILWIND-DARK`: theme toi theo phong cach Tailwind.
- `VNPT Default`: tra ve giao dien goc cua VNPT, chi giu lai dropdown chon theme.

Khi chon mot trong cac theme CNTH, footer `#divFooterSystemEof` se bi an. Lua chon theme duoc luu bang `localStorage`.

## Cai tren Chrome hoac Edge

1. Mo `chrome://extensions` hoac `edge://extensions`.
2. Bat `Developer mode`.
3. Chon `Load unpacked`.
4. Chon thu muc vua tai ve (thu muc chua tep `manifest.json`).
5. Tai lai trang `https://ioffice.div.gov.vn/`.

## Sua giao dien

- Logic chon theme nam trong `content.js`.
- CSS chinh nam trong `styles/ioffice-modern.css`.
- Dropdown theme duoc tu dong gan vao `div#header-top`.

## Giay phep

Ma nguon phat hanh theo giay phep ISC, xem tep `LICENSE`.

## Changelog

### 1.2.0 (2026-07-07) — Toi uu hieu nang cho may cau hinh thap

- Sua vong lap MutationObserver: truoc day script go/gan lai class tren tung o cua bang cong viec moi frame (~60 lan/giay), chiem CPU lien tuc. Nay style bang duoc chuyen sang CSS thuan (`nth-child`, `[is_read]`, `:has()`), JS chi gan 1 class danh dau moi bang.
- Observer chi nghe `childList` va bo qua mutation do chinh extension tao ra (dong ho, switcher).
- Refresh duoc gop va chay luc trinh duyet ranh (`requestIdleCallback`) thay vi moi frame.
- Dong ho tren header tu dung khi tab an (`visibilitychange`) — tab iOffice chay nen khong ton CPU.
- Bo `backdrop-filter: blur` (nang GPU, repaint moi giay canh dong ho), bo `transition` tren moi `td`, bo `text-rendering: optimizeLegibility`.
- Gop ~300 dong CSS trung lap giua 2 theme dark.
- UI: header bang dinh khi cuon (sticky), theme sang co style bang cong viec ngang theme toi (pill vai tro, chip trang thai, danh dau dong chua doc), outline `:focus-visible`, ho tro `prefers-reduced-motion`, mui ten dropdown theme ve lai bang SVG.
