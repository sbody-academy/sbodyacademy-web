// SBODY Academy – Khu đọc sách cho học viên có mã
// Sách hiển thị bằng ảnh từng trang, có dấu mờ tên + mã học viên. Không có nút tải, không có file PDF.

const DEMO = !!window.SACH_DEMO;
const EN = document.documentElement.lang === 'en';
const ROOT = EN ? '../../' : '../';      // thư mục gốc website (ảnh bìa)
const HERE = EN ? '../' : '';            // thư mục doc-sach/
// Chữ giao diện: tiếng Việt / tiếng Anh
const L = EN ? {
  net: 'Could not connect. Please check your internet and try again.', sys: 'System error, please try again.',
  needBoth: 'Please enter the phone number you registered with SBODY.', needAgree: 'Please tick the box to agree not to share the book content.',
  checking: 'Checking…', open: 'Open book', openFail: 'Could not open. Please try again.', you: 'there', code: 'Learner code',
  soon: 'Coming soon to the library', notOwn: 'Not included in your package', pagesW: 'pages', readOn: 'Continue on page', read: 'Read book',
  cover: 'Book cover', excerpt: ' (20-page excerpt)', copyOf: 'Reading copy of', codeW: 'Code', phoneW: 'Phone', opening: 'Opening book…',
  cantOpen: 'Could not open the book.', expired: 'Your reading session has ended, please enter your phone number again.', reload: 'Please reload the page.',
  reopen: 'Reopened page {n} where you left off', pageFail: 'Could not load page', privateOf: 'Private copy of', page: 'Page',
  noToc: 'This book has no digital contents yet.', noSave: 'This book can only be read online. Saving or printing is not available.',
  ended: 'The programme for this number ended on 30/11/2026, so the library and cooking clips are now closed. Renew your programme or join a maintenance plan to keep reading. Hotline +84 938 223 770.',
  badCode: 'This phone number is not on the reading list yet.', badPhone: 'The phone number does not match this learner code.',
  demoName: 'Sample learner Thu Ha',
} : {
  net: 'Không kết nối được. Vui lòng kiểm tra mạng và thử lại.', sys: 'Lỗi hệ thống, vui lòng thử lại.',
  needBoth: 'Vui lòng nhập số điện thoại đã đăng ký với SBODY.', needAgree: 'Vui lòng đánh dấu đồng ý không chia sẻ nội dung sách.',
  checking: 'Đang kiểm tra…', open: 'Mở sách', openFail: 'Không mở được. Vui lòng thử lại.', you: 'bạn', code: 'Mã học viên',
  soon: 'Sắp có trên thư viện', notOwn: 'Chưa có trong gói của bạn', pagesW: 'trang', readOn: 'Đọc tiếp trang', read: 'Đọc sách',
  cover: 'Bìa sách', excerpt: ' (trích 20 trang)', copyOf: 'Bản đọc của', codeW: 'Mã', phoneW: 'Số điện thoại', opening: 'Đang mở sách…',
  cantOpen: 'Không mở được sách.', expired: 'Phiên đọc đã hết, vui lòng nhập lại số điện thoại.', reload: 'Vui lòng tải lại trang.',
  reopen: 'Mở lại trang {n} bạn đọc lần trước', pageFail: 'Không tải được trang', privateOf: 'Bản đọc riêng của', page: 'Trang',
  noToc: 'Sách chưa có mục lục điện tử.', noSave: 'Sách chỉ đọc trực tuyến, không lưu hay in được.',
  ended: 'Khoá học của số này đã kết thúc ngày 30/11/2026 nên kho sách và clip đã đóng. Chị gia hạn khoá học hoặc đăng ký gói duy trì để đọc tiếp. Hotline 0938 223 770.',
  badCode: 'Chưa tìm thấy số điện thoại này trong danh sách đọc sách.', badPhone: 'Số điện thoại không khớp với mã học viên.',
  demoName: 'Học viên mẫu Thu Hà',
};
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const nb = (s) => esc(s).replace(/ (\S+)$/, '&nbsp;$1');

// Danh mục sách (bìa lấy từ website)
const BOOK_VI = { id: 'khoe-dep-tu-goc', title: 'Khỏe đẹp từ gốc', sub: EN ? 'Vietnamese edition' : 'Bí mật giảm cân và làm chậm quá trình lão hoá thuận tự nhiên', cover: 'sach-kdtg.webp', pages: 558, demo: 'demo/' };
const BOOK_EN = { id: 'healthy-beautiful-from-the-root-en', title: 'Healthy & Beautiful from the Root', sub: EN ? 'The secrets of weight loss and slowing down aging the natural way' : 'Bản tiếng Anh (English edition)', cover: 'sach-en-kdtg.webp', pages: 411, demo: 'demo/en/' };
const VI_ATM = [
  { id: 'an-thong-minh-tap-1', title: 'Ăn thông minh – Sống dài lâu · Tập 1', sub: EN ? 'Vietnamese edition · Understand your body, understand your food' : 'Hiểu cơ thể, hiểu thức ăn', cover: 'sach-atm-tap1.webp', pages: 249 },
  { id: 'an-thong-minh-tap-2', title: 'Ăn thông minh – Sống dài lâu · Tập 2', sub: EN ? 'Vietnamese edition · Eat for health' : 'Ăn để khoẻ – Phòng bệnh từ mâm cơm', cover: 'sach-atm-tap2.webp', pages: 254 },
  { id: 'an-thong-minh-tap-3', title: 'Ăn thông minh – Sống dài lâu · Tập 3', sub: EN ? 'Vietnamese edition · Everyday practice' : 'Thực hành mỗi ngày – Từ căn bếp đến thói quen bền vững', cover: 'sach-atm-tap3.webp', pages: 200 },
  { id: 'an-thong-minh-tap-4', title: 'Ăn thông minh – Sống dài lâu · Tập 4', sub: EN ? 'Vietnamese edition · Eat for beauty, stay young' : 'Ăn để đẹp, trẻ lâu – Bí mật trường thọ', cover: 'sach-atm-tap4.webp', pages: 265 },
];
const EN_ATM = [
  { id: 'eat-smart-live-long-vol-1', title: 'Eat Smart – Live Long · Volume 1', sub: EN ? 'Understand your body, understand your food' : 'Bản tiếng Anh · Hiểu cơ thể, hiểu thức ăn', cover: 'bia/eat-smart-vol-1.webp', pages: 256 },
  { id: 'eat-smart-live-long-vol-2', title: 'Eat Smart – Live Long · Volume 2', sub: EN ? 'Eat for health – Prevention starts at the family table' : 'Bản tiếng Anh · Ăn để khoẻ – Phòng bệnh từ mâm cơm', cover: 'bia/eat-smart-vol-2.webp', pages: 267 },
  { id: 'eat-smart-live-long-vol-3', title: 'Eat Smart – Live Long · Volume 3', sub: EN ? 'Everyday practice – From the kitchen to lasting habits' : 'Bản tiếng Anh · Thực hành mỗi ngày', cover: 'bia/eat-smart-vol-3.webp', pages: 204 },
  { id: 'eat-smart-live-long-vol-4', title: 'Eat Smart – Live Long · Volume 4', sub: EN ? 'Eat for beauty, stay young – The secrets of longevity' : 'Bản tiếng Anh · Ăn để đẹp, trẻ lâu – Bí mật trường thọ', cover: 'bia/eat-smart-vol-4.webp', pages: 267 },
];
for (const b of VI_ATM.concat(EN_ATM)) if (!b.soon) b.demo = 'demo/' + b.id + '/';
// Sách nấu ăn 101 món (thêm 01/12/2026)
const VI_101 = { id: '101-mon-an-tre-hoa-khang-viem', title: '101 món ăn trẻ hoá – kháng viêm cùng SBODY', sub: EN ? 'Vietnamese edition · 101 healthy recipes' : 'Công thức dinh dưỡng kháng viêm, trẻ hoá, giảm cân', cover: 'bia/101-mon-an.webp', pages: 247 };
const EN_101 = { id: '101-youthful-anti-inflammatory-recipes-en', title: '101 Youthful & Anti-Inflammatory Recipes with SBODY', sub: EN ? 'Nutrition for anti-inflammation, youthfulness and weight loss' : 'Bản tiếng Anh · 101 công thức healthy', cover: 'bia/101-recipes-en.webp', pages: 247 };
// Bộ sách nhỏ SBODY 10 cuốn (thêm 02/12/2026) – mỗi cuốn 10 món, có bìa
const VI_MINI = [
  { id: 'sach-nho-01-vi', title: 'Cuốn 01 · 10 công thức salad healthy', sub: EN ? 'Vietnamese mini cookbook · 10 healthy salads' : 'Bộ sách nhỏ SBODY · 10 món, chữ lớn, có ảnh', cover: 'bia/sach-nho-01.webp', pages: 26 },
  { id: 'sach-nho-02-vi', title: 'Cuốn 02 · 10 công thức bánh healthy', sub: EN ? 'Vietnamese mini cookbook · 10 healthy bakes' : 'Bộ sách nhỏ SBODY · 10 món, chữ lớn, có ảnh', cover: 'bia/sach-nho-02.webp', pages: 26 },
  { id: 'sach-nho-03-vi', title: 'Cuốn 03 · 10 món healthy từ đạm thực vật', sub: EN ? 'Vietnamese mini cookbook · 10 healthy plant-protein dishes' : 'Bộ sách nhỏ SBODY · 10 món, chữ lớn, có ảnh', cover: 'bia/sach-nho-03.webp', pages: 26 },
  { id: 'sach-nho-04-vi', title: 'Cuốn 04 · 10 món gà healthy', sub: EN ? 'Vietnamese mini cookbook · 10 healthy chicken dishes' : 'Bộ sách nhỏ SBODY · 10 món, chữ lớn, có ảnh', cover: 'bia/sach-nho-04.webp', pages: 26 },
  { id: 'sach-nho-05-vi', title: 'Cuốn 05 · 10 món trứng healthy', sub: EN ? 'Vietnamese mini cookbook · 10 healthy egg dishes' : 'Bộ sách nhỏ SBODY · 10 món, chữ lớn, có ảnh', cover: 'bia/sach-nho-05.webp', pages: 26 },
  { id: 'sach-nho-06-vi', title: 'Cuốn 06 · 10 món bò healthy', sub: EN ? 'Vietnamese mini cookbook · 10 healthy beef dishes' : 'Bộ sách nhỏ SBODY · 10 món, chữ lớn, có ảnh', cover: 'bia/sach-nho-06.webp', pages: 26 },
  { id: 'sach-nho-07-vi', title: 'Cuốn 07 · 10 món heo healthy', sub: EN ? 'Vietnamese mini cookbook · 10 healthy pork dishes' : 'Bộ sách nhỏ SBODY · 10 món, chữ lớn, có ảnh', cover: 'bia/sach-nho-07.webp', pages: 26 },
  { id: 'sach-nho-08-vi', title: 'Cuốn 08 · 10 món cá healthy', sub: EN ? 'Vietnamese mini cookbook · 10 healthy fish dishes' : 'Bộ sách nhỏ SBODY · 10 món, chữ lớn, có ảnh', cover: 'bia/sach-nho-08.webp', pages: 26 },
  { id: 'sach-nho-09-vi', title: 'Cuốn 09 · 10 món hải sản healthy', sub: EN ? 'Vietnamese mini cookbook · 10 healthy seafood dishes' : 'Bộ sách nhỏ SBODY · 10 món, chữ lớn, có ảnh', cover: 'bia/sach-nho-09.webp', pages: 26 },
  { id: 'sach-nho-10-vi', title: 'Cuốn 10 · 10 món rau healthy', sub: EN ? 'Vietnamese mini cookbook · 10 healthy vegetable dishes' : 'Bộ sách nhỏ SBODY · 10 món, chữ lớn, có ảnh', cover: 'bia/sach-nho-10.webp', pages: 26 }
];
const EN_MINI = [
  { id: 'mini-cookbook-01-en', title: 'Book 01 · 10 healthy salads', sub: EN ? 'SBODY mini cookbook · 10 recipes, large type, illustrated' : 'Bản tiếng Anh · 10 công thức salad healthy', cover: 'bia/mini-01-en.webp', pages: 26 },
  { id: 'mini-cookbook-02-en', title: 'Book 02 · 10 healthy bakes', sub: EN ? 'SBODY mini cookbook · 10 recipes, large type, illustrated' : 'Bản tiếng Anh · 10 công thức bánh healthy', cover: 'bia/mini-02-en.webp', pages: 26 },
  { id: 'mini-cookbook-03-en', title: 'Book 03 · 10 healthy plant-protein dishes', sub: EN ? 'SBODY mini cookbook · 10 recipes, large type, illustrated' : 'Bản tiếng Anh · 10 món healthy từ đạm thực vật', cover: 'bia/mini-03-en.webp', pages: 26 },
  { id: 'mini-cookbook-04-en', title: 'Book 04 · 10 healthy chicken dishes', sub: EN ? 'SBODY mini cookbook · 10 recipes, large type, illustrated' : 'Bản tiếng Anh · 10 món gà healthy', cover: 'bia/mini-04-en.webp', pages: 26 },
  { id: 'mini-cookbook-05-en', title: 'Book 05 · 10 healthy egg dishes', sub: EN ? 'SBODY mini cookbook · 10 recipes, large type, illustrated' : 'Bản tiếng Anh · 10 món trứng healthy', cover: 'bia/mini-05-en.webp', pages: 26 },
  { id: 'mini-cookbook-06-en', title: 'Book 06 · 10 healthy beef dishes', sub: EN ? 'SBODY mini cookbook · 10 recipes, large type, illustrated' : 'Bản tiếng Anh · 10 món bò healthy', cover: 'bia/mini-06-en.webp', pages: 26 },
  { id: 'mini-cookbook-07-en', title: 'Book 07 · 10 healthy pork dishes', sub: EN ? 'SBODY mini cookbook · 10 recipes, large type, illustrated' : 'Bản tiếng Anh · 10 món heo healthy', cover: 'bia/mini-07-en.webp', pages: 26 },
  { id: 'mini-cookbook-08-en', title: 'Book 08 · 10 healthy fish dishes', sub: EN ? 'SBODY mini cookbook · 10 recipes, large type, illustrated' : 'Bản tiếng Anh · 10 món cá healthy', cover: 'bia/mini-08-en.webp', pages: 26 },
  { id: 'mini-cookbook-09-en', title: 'Book 09 · 10 healthy seafood dishes', sub: EN ? 'SBODY mini cookbook · 10 recipes, large type, illustrated' : 'Bản tiếng Anh · 10 món hải sản healthy', cover: 'bia/mini-09-en.webp', pages: 26 },
  { id: 'mini-cookbook-10-en', title: 'Book 10 · 10 healthy vegetable dishes', sub: EN ? 'SBODY mini cookbook · 10 recipes, large type, illustrated' : 'Bản tiếng Anh · 10 món rau healthy', cover: 'bia/mini-10-en.webp', pages: 26 }
];
const G_MVI = EN ? 'SBODY mini cookbooks (Vietnamese)' : 'Bộ sách nhỏ SBODY 10 cuốn – tiếng Việt', G_MEN = EN ? 'SBODY mini cookbooks (English)' : 'Bộ sách nhỏ SBODY 10 cuốn – tiếng Anh';
const G_VI = EN ? 'Vietnamese books' : 'Sách tiếng Việt', G_EN = EN ? 'English books' : 'Sách tiếng Anh';
const _VI = [BOOK_VI, ...VI_ATM, VI_101].map((b) => ({ ...b, grp: G_VI })), _EN = [BOOK_EN, ...EN_ATM, EN_101].map((b) => ({ ...b, grp: G_EN }));
const _MVI = VI_MINI.map((b) => ({ ...b, grp: G_MVI })), _MEN = EN_MINI.map((b) => ({ ...b, grp: G_MEN }));
const CATALOG = EN ? [..._EN, ..._MEN, ..._VI, ..._MVI] : [..._VI, ..._MVI, ..._EN, ..._MEN];
for (const b of CATALOG) b.cover = b.cover.startsWith('bia/') ? HERE + b.cover : ROOT + 'assets/img/' + b.cover;

/*LS*/
const store = {
  _m: {}, get(k, d) { return k in this._m ? this._m[k] : d; },
  set(k, v) { this._m[k] = v; },
};
/*/LS*/

function deviceId() {
  let d = store.get('dev', '');
  if (!d) { d = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()); store.set('dev', d); }
  return d;
}

// ---------- API ----------
const DEMO_HV = { code: 'SB21-DEMO', phone: '0900•••000', name: L.demoName, books: CATALOG.map((b) => b.id) };
let demoSession = null;
async function api(path, body) {
  if (DEMO) {
    await new Promise((r) => setTimeout(r, 350));
    if (path === 'dang-nhap') {
      const phone = String(body.phone || '').replace(/\D/g, '');
      if (phone.slice(-9) === '900000111') return { ok: false, err: L.ended }; // v24: số mẫu đã hết khoá học
      if (phone.slice(-9) !== '900000000') return { ok: false, err: L.badCode };
      demoSession = { ok: true, ...DEMO_HV };
      return demoSession;
    }
    if (path === 'toi') return demoSession || { ok: false };
    if (path === 'dang-xuat') { demoSession = null; return { ok: true }; }
  }
  const r = await fetch('/api/sach/' + path, {
    method: body ? 'POST' : 'GET',
    headers: Object.assign(body ? { 'Content-Type': 'application/json' } : {}, EN ? { 'X-Lang': 'en' } : {}),
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'same-origin',
  }).catch(() => null);
  if (!r) return { ok: false, err: L.net };
  return r.json().catch(() => ({ ok: false, err: L.sys }));
}
const demoDir = (id) => HERE + (CATALOG.find((b) => b.id === id) || BOOK_VI).demo;
const infoUrl = (id) => DEMO ? demoDir(id) + 'info.json' : `/api/sach/info/${id}`;
const pageUrl = (id, n) => DEMO ? demoDir(id) + `trang/p${n}.webp` : `/api/sach/trang/${id}/${n}`;
const H = EN ? { 'X-Lang': 'en' } : {};

function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(el._h); el._h = setTimeout(() => el.classList.remove('show'), 3200); }
function show(id) { for (const v of document.querySelectorAll('.view')) v.hidden = v.id !== id; scrollTo(0, 0); }

let ME = null;

// ---------- 1. Nhập mã ----------
function viewGate() {
  show('vGate');
  $('#demoNote').hidden = !DEMO;
  const gs = $('#giftStrip'); if (gs) gs.innerHTML = `<img src="${GIFT.cover}" alt=""><span>${nb(GL.strip)} <a href="${GIFT.page}" target="_blank" rel="noopener">${GL.stripA}&nbsp;→</a></span>`;
}
$('#gateForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const phone = $('#fPhone').value.trim();
  $('#fPhone').classList.toggle('bad', phone.replace(/\D/g, '').length < 9);
  const err = $('#gateErr');
  if (phone.replace(/\D/g, '').length < 9) { err.textContent = L.needBoth; err.hidden = false; return; }
  if (!$('#fAgree').checked) { err.textContent = L.needAgree; err.hidden = false; return; }
  err.hidden = true;
  const btn = $('#gateBtn'); btn.disabled = true; btn.textContent = L.checking;
  const r = await api('dang-nhap', { phone, device: deviceId() });
  btn.disabled = false; btn.innerHTML = L.open + '&nbsp;<span aria-hidden="true">→</span>';
  if (!r.ok) { err.textContent = r.err || L.openFail; err.hidden = false; return; }
  ME = r; viewLib();
});


// ---------- Quà tặng miễn phí: Phụ bản SBODY song ngữ (tải PDF, chia sẻ tự do) ----------
const GIFT = {
  pdf: ROOT + 'assets/qua-tang/Khoe-dep-tu-goc_Phu-ban-SBODY_Song-ngu.pdf', file: 'Khoe-dep-tu-goc_Phu-ban-SBODY_Song-ngu.pdf',
  cover: ROOT + 'assets/img/phu-ban-bia.webp',
  page: DEMO ? ROOT + (EN ? 'en.html' : 'index.html') + '#/qua-tang' : ROOT + (EN ? 'en/' : '') + 'qua-tang/',
};
const GL = EN ? { h: 'Free gift', t: 'Healthy & Beautiful from the Root – SBODY Companion', s: 'Bilingual Vietnamese – English · 127 pages · free PDF you can download and share', dl: 'Download PDF', sh: 'Share the book', cv: 'Book cover', strip: 'Free gift for everyone: the bilingual SBODY Companion book (PDF).', stripA: 'Download and share' }
  : { h: 'Quà tặng miễn phí', t: 'Khoẻ đẹp từ gốc – Phụ bản SBODY', s: 'Song ngữ Việt – Anh · 127 trang · file PDF tải về và chia sẻ tự do', dl: 'Tải PDF', sh: 'Chia sẻ sách', cv: 'Bìa sách', strip: 'Quà tặng cho mọi người: sách Phụ bản SBODY song ngữ (PDF).', stripA: 'Tải và chia sẻ' };
const giftCard = () => `<h2 class="shelf-h">${GL.h}</h2><article class="bk gift"><img src="${GIFT.cover}" alt="${GL.cv} ${esc(GL.t)}"><div class="gift-b"><h3>${nb(GL.t)}</h3><p>${nb(GL.s)}</p>
  <div class="acts"><a class="btn btn-gold" href="${GIFT.pdf}" download="${GIFT.file}">${GL.dl}&nbsp;<span aria-hidden="true">↓</span></a><a class="btn btn-line" href="${GIFT.page}" target="_blank" rel="noopener">${GL.sh}</a></div></div></article>`;
// ---------- 2. Thư viện ----------
function viewLib() {
  show('vLib');
  $('#libName').textContent = (ME.name || L.you).split(' ').pop();
  $('#libCode').textContent = `${L.phoneW} ${ME.phone || ''}`;
  $('#shelf').innerHTML = giftCard() + CATALOG.map((b, i) => (i === 0 || CATALOG[i - 1].grp !== b.grp ? `<h2 class="shelf-h">${esc(b.grp)}</h2>` : '') + card(b)).join('');
}
function card(b) {
  {
    const own = (ME.books || []).includes(b.id);
    const last = store.get('last_' + b.id, 0);
    if (b.soon || !own) {
      return `<article class="bk off"><img src="${b.cover}" alt="${L.cover} ${esc(b.title)}"><h3>${nb(b.title)}</h3><p>${nb(b.sub)}</p><span class="tag">${b.soon ? L.soon : L.notOwn}</span></article>`;
    }
    return `<article class="bk"><img src="${b.cover}" alt="${L.cover} ${esc(b.title)}"><h3>${nb(b.title)}</h3><p>${nb(b.sub)}${b.pages ? ` · ${b.pages}&nbsp;${L.pagesW}` : ''}</p>
      <div class="acts"><button class="btn btn-gold" data-read="${b.id}">${last > 1 ? `${L.readOn} ${last}` : L.read}&nbsp;<span aria-hidden="true">→</span></button></div></article>`;
  }
}
$('#shelf').addEventListener('click', (e) => {
  const r = e.target.closest('[data-read]'); if (r) return openBook(r.dataset.read);
});
$('#logout').addEventListener('click', async () => { await api('dang-xuat', {}); ME = null; closeBook(); viewGate(); });

// ---------- 3. Đọc sách ----------
let DOC = null, BOOK = null, zoom = store.get('zoom', 1), io = null, ioPage = null, cur = 1;
const rendered = new Map();

async function openBook(id) {
  BOOK = CATALOG.find((b) => b.id === id);
  show('vRead');
  $('#rTitle').textContent = BOOK.title ;
  $('#rOwner').textContent = `${L.copyOf} ${ME.name || ''} · ${L.codeW} ${ME.code}`;
  $('#pages').innerHTML = `<p class="loading">${L.opening}</p>`;
  if (DEMO) { $('#rTotal').textContent = BOOK.pages || ''; $('#pages').innerHTML = `<div class="demo-open"><img src="${BOOK.cover}" alt="${L.cover} ${esc(BOOK.title)}"><p>${EN ? 'Preview: this book is OPEN for the learner. On sbodyacademy.com the learner reads all' : 'Bản xem thử: cuốn này đã MỞ cho học viên. Trên sbodyacademy.com học viên đọc đủ'} ${BOOK.pages}&nbsp;${L.pagesW}.</p></div>`; return; }
  const r = await fetch(infoUrl(id), { credentials: 'same-origin', cache: 'no-store', headers: H }).catch(() => null);
  const j = r ? await r.json().catch(() => null) : null;
  if (!r || !r.ok || !j) {
    const exp = r && r.status === 401;
    $('#pages').innerHTML = `<p class="loading">${L.cantOpen} ${exp ? L.expired : esc((j && j.err) || L.reload)}</p>`;
    if (exp) setTimeout(viewGate, 1500);
    return;
  }
  DOC = j;
  $('#rTotal').textContent = DOC.pages;
  await layout();
  buildToc();
  const last = Math.min(store.get('last_' + id, 1), DOC.pages);
  if (last > 1) { goTo(last, false); toast(L.reopen.replace('{n}', last)); }
}
function closeBook() { if (io) io.disconnect(); if (ioPage) ioPage.disconnect(); rendered.clear(); for (const v of imgCache.values()) v.bmp.close?.(); imgCache.clear(); DOC = null; $('#tocPanel').hidden = true; }

async function layout() {
  const box = $('#pages');
  const avail = Math.min(box.clientWidth - 16, 760);
  const w = Math.round(avail * zoom);
  const h = Math.round(w * DOC.h / DOC.w + w * STRIP);
  rendered.clear();
  let html = '';
  for (let i = 1; i <= DOC.pages; i++) html += `<div class="pg" id="pg${i}" data-p="${i}" style="width:${w}px;height:${h}px"><span class="no">${i}</span></div>`;
  box.innerHTML = html;
  if (io) io.disconnect(); if (ioPage) ioPage.disconnect();
  io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) renderPage(+e.target.dataset.p); }), { rootMargin: '900px 0px' });
  ioPage = new IntersectionObserver((es) => {
    const vis = es.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (vis) { cur = +vis.target.dataset.p; $('#goPage').value = cur; store.set('last_' + BOOK.id, cur); }
  }, { threshold: [0.35, 0.6] });
  box.querySelectorAll('.pg').forEach((el) => { io.observe(el); ioPage.observe(el); });
}
const imgCache = new Map();   // khoá theo mã sách + số trang, để đổi sách không hiện nhầm trang của cuốn trước
async function getImg(n) {
  const id = BOOK.id, key = id + ':' + n;
  if (imgCache.has(key)) return imgCache.get(key).bmp;
  const r = await fetch(pageUrl(id, n), { credentials: 'same-origin', cache: 'no-store', headers: H });
  if (!r.ok) { const j = await r.json().catch(() => ({})); throw Object.assign(new Error(j.err || L.pageFail), { status: r.status }); }
  const bmp = await createImageBitmap(await r.blob());
  if (!BOOK || BOOK.id !== id) { bmp.close?.(); throw Object.assign(new Error(L.pageFail), { stale: true }); }
  imgCache.set(key, { bmp, n });
  if (imgCache.size > 16) for (const [k, v] of [...imgCache]) if (Math.abs(v.n - cur) > 8 && imgCache.size > 16) { v.bmp.close?.(); imgCache.delete(k); }
  return bmp;
}
// Dấu mờ in thẳng vào trang: tên, mã học viên, số điện thoại (che bớt số).
// Trang có ảnh: không in chữ lên trang, chỉ in dòng tên + mã ở dải trắng bên dưới trang.
const STRIP = 0.055;
function watermark(ctx, W, H, photo) {
  const t1 = `${ME.name || ''} · ${ME.code}`, t2 = `${ME.phone || ''} · sbodyacademy.com`;
  if (!photo) {
    const fs = Math.round(W / 26);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    ctx.fillStyle = 'rgba(120, 95, 40, 0.12)';
    ctx.font = `600 ${fs}px system-ui, -apple-system, Segoe UI, Roboto, sans-serif`;
    ctx.textAlign = 'center';
    ctx.translate(W / 2, H / 2); ctx.rotate(-Math.atan2(H, W) * 0.75);
    for (let y = -H * 0.6; y <= H * 0.6; y += fs * 7) { ctx.fillText(t1, 0, y); ctx.fillText(t2, 0, y + fs * 1.4); }
    ctx.restore();
  }
  const sh = Math.round(W * STRIP);
  ctx.save();
  ctx.fillStyle = '#FBF8F1'; ctx.fillRect(0, H, W, sh);
  ctx.fillStyle = 'rgba(80, 70, 50, 0.75)';
  ctx.font = `500 ${Math.round(W / 40)}px system-ui, -apple-system, Segoe UI, Roboto, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`${L.privateOf} ${t1} · ${ME.phone || ''}`, W / 2, H + sh / 2);
  ctx.restore();
}
async function renderPage(n) {
  if (!DOC || rendered.has(n)) return;
  rendered.set(n, true);
  const el = $('#pg' + n); if (!el) return;
  let bmp;
  try { bmp = await getImg(n); }
  catch (e) {
    rendered.delete(n);
    if (e.status === 401) { toast(L.expired); setTimeout(() => { closeBook(); viewGate(); }, 1500); }
    else if (e.status === 429) { toast(e.message); setTimeout(() => renderPage(n), 60000); }
    return;
  }
  if (!DOC || !el.isConnected) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const c = document.createElement('canvas');
  c.width = Math.min(bmp.width, Math.round(el.clientWidth * dpr)) || bmp.width;
  const ph = Math.round(c.width * bmp.height / bmp.width);
  c.height = ph + Math.round(c.width * STRIP);
  c.setAttribute('aria-label', `${L.page} ${n}`);
  const ctx = c.getContext('2d');
  ctx.drawImage(bmp, 0, 0, c.width, ph);
  watermark(ctx, c.width, ph, (DOC.ph || []).includes(n));
  el.querySelector('canvas')?.remove();
  el.prepend(c);
  // giải phóng trang ở xa để máy không bị nặng
  if (rendered.size > 14) {
    for (const k of [...rendered.keys()]) {
      if (Math.abs(k - cur) > 8 && Math.abs(k - n) > 8) { const old = $('#pg' + k); old && old.querySelector('canvas')?.remove(); rendered.delete(k); }
    }
  }
}
function goTo(n, smooth = true) {
  n = Math.max(1, Math.min(DOC.pages, n | 0));
  const el = $('#pg' + n); if (!el) return;
  const off = document.querySelector('.top').offsetHeight + document.querySelector('.rhead').offsetHeight + 8;
  scrollTo({ top: el.getBoundingClientRect().top + scrollY - off, behavior: smooth ? 'smooth' : 'auto' });
}
function buildToc() {
  const ol = $('#tocList');
  const items = (DOC.toc || []).map(([lvl, t, p]) => ({ lvl, t, p }));
  if (!items.length) { ol.innerHTML = `<li class="mini">${L.noToc}</li>`; return; }
  ol.innerHTML = items.map((i) => `<li class="l${i.lvl}"><button type="button" data-go="${i.p || ''}">${nb(i.t)}<span>${i.p || ''}</span></button></li>`).join('');
}
$('#tocClose').addEventListener('click', () => toggleToc(false));
$('#tocList').addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b && b.dataset.go) { toggleToc(false); goTo(+b.dataset.go); } });
function toggleToc(on) { const p = $('#tocPanel'); p.hidden = on === undefined ? !p.hidden : !on; $('#rToc').setAttribute('aria-expanded', String(!p.hidden)); }
$('#rToc').addEventListener('click', () => toggleToc());
$('#rBack').addEventListener('click', () => { closeBook(); viewLib(); });
$('#goForm').addEventListener('submit', (e) => { e.preventDefault(); goTo(+$('#goPage').value); });
async function setZoom(z) { const keep = cur; zoom = Math.max(0.6, Math.min(2.4, z)); store.set('zoom', zoom); await layout(); goTo(keep, false); }
$('#zIn').addEventListener('click', () => setZoom(zoom + 0.2));
$('#zOut').addEventListener('click', () => setZoom(zoom - 0.2));
let rT; addEventListener('resize', () => { if (!DOC) return; clearTimeout(rT); rT = setTimeout(() => setZoom(zoom), 300); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') toggleToc(false);
  // chặn Ctrl/Cmd + S, P (lưu, in trang)
  if ((e.ctrlKey || e.metaKey) && /^[sp]$/i.test(e.key) && !$('#vRead').hidden) { e.preventDefault(); toast(L.noSave); }
});
$('#pages').addEventListener('contextmenu', (e) => e.preventDefault());
$('#pages').addEventListener('dragstart', (e) => e.preventDefault());

const setHH = () => document.documentElement.style.setProperty('--hh', document.querySelector('.top').offsetHeight + 'px');
setHH(); addEventListener('resize', setHH);

// ---------- Khởi động ----------
(async () => {
  const r = await api('toi');
  if (r && r.ok) { ME = r; viewLib(); } else viewGate();
})();
