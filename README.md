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
