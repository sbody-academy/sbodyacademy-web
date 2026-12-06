/* SBODY – Đặt lịch tham vấn 1-1 (799.000đ) ngay trong phiếu khảo sát – 05/12 (bản 17)
   Khối tự gắn vào cuối màn Báo cáo lối sống sau khi khách làm xong phiếu (VI + EN).
   Gửi về Google Sheet: type "tv799" -> bảng "Đăng ký tham vấn 799k" (lọc khách Đã CK / Chưa CK / Chưa sẵn sàng).
   Không sửa app.js. Chỉ cần thêm 1 dòng <script src="/tham-van-799.js" defer></script> sau app.js. */
(function () {
  'use strict';
  var FEE = 799000;
  var BANK = { bin: '970441', acc: '789798789', name: 'CÔNG TY CỔ PHẦN WLIN GLOBAL HOLDINGS', nameAscii: 'CONG TY CO PHAN WLIN GLOBAL HOLDINGS' };
  var HOT = [['0972 724 626', '0972724626', true], ['0938 223 770', '0938223770', false]];
  var T0 = Date.now();
  var EN = /^\/en(\/|$)/.test(location.pathname) || (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;
  var L = EN ? {
    k: '1-on-1 consultation · 30 minutes on Zoom',
    h: '1-on-1 Zoom consultation with Dr. Helen Nguyen (Dr. Nguyen Thu Huong) – 30 minutes to build the right roadmap for&nbsp;you',
    fee: 'Consultation fee', feeNote: 'This fee is credited in full against your official SBODY programme when you&nbsp;enrol.',
    bank: 'Bank transfer details', acc: 'Account number', accName: 'Account name', bankName: 'Bank', bankV: 'VIB – Hoang Van Thai Branch, Ho Chi Minh&nbsp;City',
    ct: 'Transfer note', ctHint: 'Name + Phone + SBODY', amt: 'Amount', copy: 'Copy', copied: 'Copied',
    qr: 'Scan with any Vietnamese banking app (VietQR). Amount and note are filled&nbsp;in.',
    q: 'Have you made the transfer?',
    o1: 'Yes, I have transferred 799,000 VND', o1s: 'SBODY checks the transfer and confirms your time',
    o2: 'Not yet – I would like advice first', o2s: 'A consultant will call or message you within 24&nbsp;hours',
    o3: 'Not ready to book yet', o3s: 'SBODY keeps your report and stays in touch',
    name: 'Full name', phone: 'Phone / Zalo / WhatsApp', email: 'Email (to receive confirmation)', me: 'Booking under', meNote: 'taken from your survey', meEdit: 'Edit',
    date: 'Preferred date', slot: 'Preferred time', ckTime: 'Transfer time (optional)', note: 'Anything you want the expert to know (optional)',
    slots: ['08:00 – 10:00', '10:00 – 12:00', '14:00 – 16:00', '16:00 – 18:00', '19:00 – 21:00'],
    btn: 'Register', sending: 'Sending…',
    err: 'Please enter your name, a valid phone number, choose an option and a preferred date.',
    hot: 'Need help? Call or message SBODY', zalo: 'Message on Zalo',
    ok1h: 'Booking received – checking your&nbsp;transfer', ok1p: 'SBODY has received your booking and is checking the transfer. A consultant will confirm your Zoom time by phone or&nbsp;message.',
    ok2h: 'Thank you – SBODY will contact&nbsp;you', ok2p: 'A consultant will call or message you within 24 hours to answer your questions. When you are ready, transfer 799,000 VND using the details above and send us the&nbsp;receipt.',
    ok3h: 'Thank you for completing the&nbsp;survey', ok3p: 'Your lifestyle report is saved. Whenever you want a 1-on-1 consultation, call or message SBODY using the numbers&nbsp;below.',
    code: 'Registration code'
  } : {
    k: 'Tham vấn 1:1 · 30 phút qua Zoom',
    h: 'Chi phí tham vấn 1:1 qua Zoom online với Tiến sĩ Nguyễn Thu Hương trong 30 phút – đưa ra kế hoạch lộ trình phù&nbsp;hợp',
    fee: 'Phí tham vấn', feeNote: 'Phí tư vấn này sẽ được cấn trừ vào giá trị gói tập chính thức khi khách hàng đăng ký tham gia lộ trình&nbsp;SBody.',
    bank: 'Thông tin chuyển khoản', acc: 'Số tài khoản', accName: 'Tên tài khoản', bankName: 'Ngân hàng', bankV: 'VIB – Chi nhánh Hoàng Văn Thái, TP.&nbsp;HCM',
    ct: 'Nội dung chuyển khoản', ctHint: 'Tên + Số ĐT + SBODY', amt: 'Số tiền', copy: 'Sao chép', copied: 'Đã chép',
    qr: 'Quét bằng ứng dụng ngân hàng (VietQR), số tiền và nội dung đã điền&nbsp;sẵn.',
    q: 'Bạn đã chuyển khoản chưa?',
    o1: 'Đã chuyển khoản 799.000đ', o1s: 'SBODY đối chiếu chuyển khoản và xác nhận giờ hẹn',
    o2: 'Chưa chuyển khoản – cần tư vấn trước', o2s: 'Tư vấn viên gọi hoặc nhắn Zalo cho bạn trong 24&nbsp;giờ',
    o3: 'Chưa sẵn sàng đặt lịch', o3s: 'SBODY lưu báo cáo và giữ liên lạc với&nbsp;bạn',
    name: 'Họ và tên', phone: 'Số điện thoại / Zalo', email: 'Email (nhận xác nhận)', me: 'Đặt lịch cho', meNote: 'lấy từ phiếu khảo sát của&nbsp;bạn', meEdit: 'Sửa',
    date: 'Ngày mong muốn', slot: 'Khung giờ mong muốn', ckTime: 'Giờ chuyển khoản (nếu nhớ)', note: 'Điều bạn muốn chuyên gia biết trước (không bắt buộc)',
    slots: ['08:00 – 10:00', '10:00 – 12:00', '14:00 – 16:00', '16:00 – 18:00', '19:00 – 21:00'],
    btn: 'Đăng ký', sending: 'Đang gửi…',
    err: 'Bạn nhập họ tên, số điện thoại đúng, chọn một lựa chọn và ngày mong muốn&nbsp;nhé.',
    hot: 'Cần tư vấn? Gọi hoặc nhắn SBODY', zalo: 'Nhắn Zalo',
    ok1h: 'Đã nhận lịch – đang đối chiếu chuyển&nbsp;khoản', ok1p: 'SBODY đã nhận đăng ký và đang đối chiếu chuyển khoản. Tư vấn viên sẽ gọi hoặc nhắn Zalo để chốt giờ Zoom với&nbsp;bạn.',
    ok2h: 'Cảm ơn bạn – SBODY sẽ liên hệ&nbsp;ngay', ok2p: 'Tư vấn viên sẽ gọi hoặc nhắn Zalo trong 24 giờ để giải đáp. Khi sẵn sàng, bạn chuyển khoản 799.000đ theo thông tin trên và gửi ảnh biên lai cho&nbsp;SBODY.',
    ok3h: 'Cảm ơn bạn đã làm phiếu khảo&nbsp;sát', ok3p: 'Báo cáo lối sống của bạn đã được lưu. Khi muốn tham vấn 1-1, bạn gọi hoặc nhắn SBODY theo số&nbsp;dưới.',
    code: 'Mã đăng ký'
  };

  /* ---- VietQR (EMVCo) ---- */
  function crc(t) { var n = 65535; for (var e = 0; e < t.length; e++) { n ^= t.charCodeAt(e) << 8; for (var a = 0; a < 8; a++) n = n & 32768 ? (n << 1 ^ 4129) & 65535 : n << 1 & 65535; } return n.toString(16).toUpperCase(); }
  function f(id, v) { return id + String(v.length).padStart(2, '0') + v; }
  function ascii(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0111/g, 'd').replace(/\u0110/g, 'D').replace(/[^A-Za-z0-9 ]/g, '').replace(/\s+/g, ' ').trim().slice(0, 50); }
  function emv(amount, note) {
    var e = f('00', '01') + f('01', '12') + f('38', f('00', 'A000000727') + f('01', f('00', BANK.bin) + f('01', BANK.acc)) + f('02', 'QRIBFTTA')) + f('53', '704') + f('54', String(amount)) + f('58', 'VN');
    if (note) e += f('62', f('08', ascii(note)));
    e += '6304'; var c = crc(e); while (c.length < 4) c = '0' + c; return e + c;
  }
  function ckText() {
    var n = (val('tvName') || (EN ? 'Name' : 'Ten')), p = (val('tvPhone') || (EN ? 'Phone' : 'SDT')).replace(/\s/g, '');
    return ascii(n + ' ' + p + ' SBODY');
  }
  function drawQR() {
    var box = document.getElementById('tvQR'); if (!box) return;
    try { var q = qrcode(0, 'M'); q.addData(emv(FEE, ckText())); q.make(); box.innerHTML = q.createSvgTag({ cellSize: 5, margin: 2, scalable: true }); }
    catch (e) { box.innerHTML = '<p style="padding:30px 0;text-align:center">VietQR</p>'; }
    var c = document.getElementById('tvCK'); if (c) c.textContent = ckText();
  }

  function val(id) { var e = document.getElementById(id); return e ? String(e.value || '').trim() : ''; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function prefill() {
    var o = { name: '', phone: '', email: '' };
    try { var a = document.querySelectorAll('#app input'); a.forEach(function (i) { var n = (i.name || i.id || '').toLowerCase(); if (!o.name && /a1|name|ten/.test(n) && i.value) o.name = i.value; if (!o.phone && /a2|phone|sdt/.test(n) && i.value) o.phone = i.value; if (!o.email && /a3|email/.test(n) && i.value) o.email = i.value; }); } catch (e) {}
    try { var s = JSON.parse(sessionStorage.getItem('sb_tv799') || '{}'); o.name = o.name || s.name || ''; o.phone = o.phone || s.phone || ''; o.email = o.email || s.email || ''; } catch (e) {}
    try { var LS = (typeof __memLS !== 'undefined') ? __memLS : localStorage; ['sbody_sv_rec', 'sbody_sv_draft'].forEach(function (k) { var r = JSON.parse(LS.getItem(k) || 'null'); var a = r && ((r.rec && r.rec.a) || r.a); if (a) { o.name = o.name || a.A1 || ''; o.phone = o.phone || a.A2 || ''; o.email = o.email || (a.A3 && a.A3 !== 'chua' ? a.A3 : '') || ''; } }); } catch (e) {}
    if (o.name === 'chua') o.name = ''; if (o.phone === 'chua') o.phone = '';
    return o;
  }

  var CSS = '#tv799{margin:28px auto 8px;max-width:1180px;font-size:18px;line-height:1.55;color:var(--ink,#1B1A17)}' +
    '#tv799 .tv-card{background:#fff;border:2px solid var(--gold,#D4A855);border-radius:22px;padding:26px 22px;box-shadow:0 14px 40px -24px #7a5a1666}' +
    '#tv799 .tv-k{display:inline-block;background:var(--green,#1E4D3B);color:#fff;font-weight:700;font-size:14px;letter-spacing:.06em;text-transform:uppercase;border-radius:999px;padding:6px 14px}' +
    '#tv799 h2{font-family:var(--serif,Georgia,serif);font-size:30px;line-height:1.2;margin:14px 0 10px;color:var(--green-d,#143528)}' +
    '#tv799 .tv-fee{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 14px;background:var(--gold-ll,#FBF1DA);border-radius:16px;padding:14px 18px;margin:12px 0}' +
    '#tv799 .tv-fee b{font-size:30px;overflow-wrap:anywhere;max-width:100%;color:var(--gold-dd,#7A5A16)}#tv799 .tv-fee span{font-weight:700}' +
    '#tv799 .tv-note{font-size:17px;color:var(--ink-2,#4A463E);margin:0 0 6px}' +
    '#tv799 .tv-grid{display:grid;grid-template-columns:1fr;gap:18px;margin-top:16px}@media(min-width:820px){#tv799 .tv-grid{grid-template-columns:1.2fr .8fr}}' +
    '#tv799 dl{margin:0;display:grid;grid-template-columns:1fr;gap:2px}#tv799 dt{color:var(--muted,#6E685C);font-size:16px;margin-top:10px}#tv799 dd{margin:0;font-weight:700;font-size:19px;overflow-wrap:anywhere;padding-bottom:10px;border-bottom:1px solid var(--line,#E8DFCB)}@media(min-width:620px){#tv799 dl{grid-template-columns:auto 1fr;gap:0 16px;align-items:center}#tv799 dt{margin:0}}' +
    '#tv799 .tv-cp{margin-left:8px;border:1px solid var(--gold-d,#B8882A);background:#fff;color:var(--gold-dd,#7A5A16);border-radius:999px;padding:4px 12px;font-size:14px;font-weight:700;cursor:pointer}' +
    '#tv799 .tv-qr{background:var(--cream,#FBF8F1);border-radius:16px;padding:14px;text-align:center}#tv799 .tv-qr #tvQR{max-width:240px;margin:0 auto}#tv799 .tv-qr p{font-size:15px;color:var(--ink-2,#4A463E);margin:8px 0 0}' +
    '#tv799 h3{font-size:22px;margin:22px 0 10px}' +
    '#tv799 .tv-op{display:flex;gap:12px;align-items:flex-start;border:2px solid var(--line,#E8DFCB);border-radius:16px;padding:14px 16px;margin:10px 0;cursor:pointer;background:#fff}' +
    '#tv799 .tv-op input{width:24px;height:24px;margin-top:3px;accent-color:var(--green,#1E4D3B);flex:none}#tv799 .tv-op b{display:block;font-size:19px}#tv799 .tv-op small{font-size:16px;color:var(--ink-2,#4A463E)}' +
    '#tv799 .tv-op.on{border-color:var(--green,#1E4D3B);background:var(--green-l,#E7EFEA)}' +
    '#tv799 label.tv-f{display:block;margin:12px 0 0;font-weight:700;font-size:17px}#tv799 .tv-f input,#tv799 .tv-f select,#tv799 .tv-f textarea{display:block;width:100%;margin-top:6px;font:inherit;font-size:18px;padding:12px 14px;border:1.5px solid var(--line,#E8DFCB);border-radius:12px;background:#fff;color:inherit}' +
    '#tv799 .tv-me{margin:14px 0 0;background:var(--gold-ll,#FBF1DA);border-radius:14px;padding:12px 16px;font-size:18px}#tv799 .tv-me b{display:block;overflow-wrap:anywhere}#tv799 .tv-me small{display:block;color:var(--muted,#6E685C);font-size:15px}#tv799 .tv-me button{margin-top:8px;font:inherit;font-size:15px;background:none;border:1.5px solid var(--line,#E8DFCB);border-radius:999px;padding:4px 14px;cursor:pointer}' +
    '#tv799 .tv-row{display:grid;grid-template-columns:1fr;gap:0 14px}@media(min-width:620px){#tv799 .tv-row{grid-template-columns:1fr 1fr}}' +
    '#tv799 .tv-err{display:none;color:var(--red,#B4412F);font-weight:700;margin:12px 0 0}' +
    '#tv799 .tv-go{width:100%;min-height:60px;margin-top:18px;border:0;border-radius:999px;background:var(--gold,#D4A855);color:#1e1606;font:inherit;font-size:20px;font-weight:800;cursor:pointer;box-shadow:0 8px 24px -10px #b8882ab3}' +
    '#tv799 .tv-hot{margin-top:20px;border-top:1px dashed var(--line,#E8DFCB);padding-top:16px}#tv799 .tv-hot p{margin:0 0 10px;font-weight:700}' +
    '#tv799 .tv-hb{display:flex;flex-wrap:wrap;gap:10px}#tv799 .tv-hb a{flex:1 1 200px;display:flex;align-items:center;justify-content:center;min-height:54px;border-radius:999px;border:2px solid var(--green,#1E4D3B);color:var(--green,#1E4D3B);font-weight:800;font-size:18px;text-decoration:none;background:#fff}' +
    '#tv799 .tv-hb a.z{background:var(--green,#1E4D3B);color:#fff}' +
    '#tv799 .tv-ok{text-align:center;padding:10px 0}#tv799 .tv-ok .ic{width:64px;height:64px;border-radius:50%;background:var(--green,#1E4D3B);color:#fff;font-size:34px;line-height:64px;margin:0 auto 10px}#tv799 .tv-ok h2{margin-top:6px}' +
    '#tv799 .tv-code{display:inline-block;background:var(--gold-ll,#FBF1DA);border-radius:12px;padding:8px 16px;font-weight:800;margin-top:6px}';

  function hotHTML() {
    return '<div class="tv-hot"><p>' + L.hot + '</p><div class="tv-hb">' +
      HOT.map(function (h) { return '<a href="tel:' + h[1] + '">' + h[0] + '</a>'; }).join('') +
      '<a class="z" href="https://zalo.me/' + HOT[0][1] + '" target="_blank" rel="noopener">' + L.zalo + ' ' + HOT[0][0] + '</a></div></div>';
  }

  function formHTML() {
    var p = prefill(), d = new Date(); d.setDate(d.getDate() + 1);
    var has = p.name.trim().length >= 2 && /^(\+?\d{8,15}|0\d{9,10})$/.test(String(p.phone).replace(/[\s().-]/g, ''));
    var ops = [['da', L.o1, L.o1s], ['chua', L.o2, L.o2s], ['khong', L.o3, L.o3s]];
    return '<div class="tv-card"><span class="tv-k">' + L.k + '</span><h2>' + L.h + '</h2>' +
      '<div class="tv-fee"><span>' + L.fee + '</span><b>799.000&nbsp;VNĐ</b></div><p class="tv-note">' + L.feeNote + '</p>' +
      '<div class="tv-grid"><div><h3 style="margin-top:6px">' + L.bank + '</h3><dl>' +
      '<dt>' + L.acc + '</dt><dd>' + BANK.acc + ' <button type="button" class="tv-cp" data-tvcp="' + BANK.acc + '">' + L.copy + '</button></dd>' +
      '<dt>' + L.accName + '</dt><dd>' + BANK.name + '</dd>' +
      '<dt>' + L.bankName + '</dt><dd>' + L.bankV + '</dd>' +
      '<dt>' + L.amt + '</dt><dd>799.000 VNĐ <button type="button" class="tv-cp" data-tvcp="799000">' + L.copy + '</button></dd>' +
      '<dt>' + L.ct + '</dt><dd><span id="tvCK"></span> <button type="button" class="tv-cp" data-tvcp="#ck">' + L.copy + '</button><br><small style="font-weight:400;color:var(--muted,#6E685C)">' + L.ctHint + '</small></dd>' +
      '</dl></div><div class="tv-qr"><div id="tvQR" aria-label="VietQR"></div><p>' + L.qr + '</p></div></div>' +
      '<h3>' + L.q + '</h3>' +
      ops.map(function (o) { return '<label class="tv-op"><input type="radio" name="tvck" value="' + o[0] + '"><span><b>' + o[1] + '</b><small>' + o[2] + '</small></span></label>'; }).join('') +
      (has ? '<div class="tv-me" id="tvMe">' + L.me + ':<b>' + esc(p.name) + ' · ' + esc(p.phone) + (p.email ? ' · ' + esc(p.email) : '') + '</b><small>(' + L.meNote + ')</small><button type="button" id="tvMeEdit">' + L.meEdit + '</button></div>' : '') +
      '<div id="tvWho"' + (has ? ' style="display:none"' : '') + '><div class="tv-row"><label class="tv-f">' + L.name + '<input id="tvName" autocomplete="name" value="' + esc(p.name) + '"></label>' +
      '<label class="tv-f">' + L.phone + '<input id="tvPhone" inputmode="tel" autocomplete="tel" value="' + esc(p.phone) + '"></label></div>' +
      '<label class="tv-f">' + L.email + '<input id="tvEmail" type="email" autocomplete="email" value="' + esc(p.email) + '"></label></div>' +
      '<div class="tv-row" id="tvWhen"><label class="tv-f">' + L.date + '<input id="tvDate" type="date" min="' + ymd(d) + '"></label>' +
      '<label class="tv-f">' + L.slot + '<select id="tvSlot">' + L.slots.map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select></label></div>' +
      '<label class="tv-f" id="tvCkT" style="display:none">' + L.ckTime + '<input id="tvCkTime" placeholder="' + (EN ? 'e.g. 05/12 10:30' : 'VD: 05/12 10:30') + '"></label>' +
      '<label class="tv-f">' + L.note + '<textarea id="tvNote" rows="2"></textarea></label>' +
      '<input type="text" id="tvHp" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">' +
      '<p class="tv-err" id="tvErr">' + L.err + '</p><button type="button" class="tv-go" id="tvGo">' + L.btn + '</button>' + hotHTML() + '</div>';
  }

  function okHTML(ck, code) {
    var h = ck === 'da' ? L.ok1h : ck === 'chua' ? L.ok2h : L.ok3h, p = ck === 'da' ? L.ok1p : ck === 'chua' ? L.ok2p : L.ok3p;
    return '<div class="tv-card"><div class="tv-ok"><div class="ic">✓</div><h2>' + h + '</h2><p>' + p + '</p>' +
      (ck !== 'khong' ? '<div class="tv-code">' + L.code + ': ' + esc(code) + '</div>' : '') + '</div>' + hotHTML() + '</div>';
  }

  function send(ck) {
    var name = val('tvName'), phone = val('tvPhone').replace(/\s/g, ''), date = val('tvDate');
    var okPhone = /^(\+?\d{8,15}|0\d{9,10})$/.test(phone.replace(/[().-]/g, ''));
    var needDate = ck !== 'khong';
    var minD = (document.getElementById('tvDate') || {}).min || '';
    if (!ck || name.length < 2 || !okPhone || (needDate && (!date || date < minD))) { if (name.length < 2 || !okPhone) { var wh = document.getElementById('tvWho'); if (wh) wh.style.display = ''; } document.getElementById('tvErr').style.display = 'block'; return; }
    var btn = document.getElementById('tvGo'); btn.disabled = true; btn.textContent = L.sending;
    var code = 'TV' + String(Math.floor(100000 + Math.random() * 899999));
    var ref = ''; try { ref = new URLSearchParams(location.search).get('ref') || sessionStorage.getItem('sb_ref') || ''; } catch (e) {}
    var d = { type: 'tv799', code: code, ck: ck, name: name, phone: phone, email: val('tvEmail'),
      when: needDate ? date.split('-').reverse().join('/') + ' ' + val('tvSlot') : '', ckTime: ck === 'da' ? val('tvCkTime') : '',
      note: val('tvNote'), amt: FEE, ckText: ckText(), ref: ref, page: location.pathname + location.hash,
      t: new Date().toLocaleString('vi-VN'), _el: Date.now() - T0, _hp: val('tvHp'), _lang: EN ? 'en' : 'vi' };
    try { sessionStorage.setItem('sb_tv799', JSON.stringify({ name: name, phone: phone, email: d.email, sent: ck })); } catch (e) {}
    var url = window.SB_SHEET_URL || '';
    if (url && !window.SB_TV799_DEMO) { try { fetch(url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) }).catch(function () {}); } catch (e) {} }
    window.__tv799Last = d;
    var w = document.getElementById('tv799'); w.innerHTML = okHTML(ck, code); w.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function bind(w) {
    w.addEventListener('change', function (e) {
      if (e.target.name === 'tvck') {
        w.querySelectorAll('.tv-op').forEach(function (l) { l.classList.toggle('on', l.querySelector('input').checked); });
        var v = e.target.value; document.getElementById('tvWhen').style.display = v === 'khong' ? 'none' : '';
        document.getElementById('tvCkT').style.display = v === 'da' ? '' : 'none';
      }
    });
    w.addEventListener('input', function (e) { if (e.target.id === 'tvName' || e.target.id === 'tvPhone') drawQR(); });
    w.addEventListener('click', function (e) {
      var c = e.target.closest('[data-tvcp]');
      if (c) { var t = c.dataset.tvcp === '#ck' ? ckText() : c.dataset.tvcp; try { navigator.clipboard.writeText(t); } catch (x) {} c.textContent = L.copied; setTimeout(function () { c.textContent = L.copy; }, 1500); return; }
      if (e.target.id === 'tvMeEdit') { document.getElementById('tvWho').style.display = ''; var me = document.getElementById('tvMe'); if (me) me.style.display = 'none'; return; }
      if (e.target.id === 'tvGo') { var r = w.querySelector('input[name=tvck]:checked'); send(r ? r.value : ''); }
    });
  }

  function isSurveyResult(app) {
    var where = (location.pathname + ' ' + location.hash).toLowerCase();
    if (!/khao-sat|survey/.test(where)) return false;
    return !!app.querySelector('.sring, .result');
  }
  function mount() {
    var app = document.getElementById('app'); if (!app) return;
    if (document.getElementById('tv799')) { if (!isSurveyResult(app) && !document.getElementById('tv799').querySelector('.tv-ok')) document.getElementById('tv799').remove(); return; }
    if (!isSurveyResult(app)) return;
    if (!document.getElementById('tv799css')) { var s = document.createElement('style'); s.id = 'tv799css'; s.textContent = CSS; document.head.appendChild(s); }
    var w = document.createElement('section'); w.id = 'tv799'; w.innerHTML = formHTML();
    app.appendChild(w); bind(w); drawQR();
  }
  function start() {
    var app = document.getElementById('app'); if (!app) return;
    new MutationObserver(function () { clearTimeout(start._t); start._t = setTimeout(mount, 120); }).observe(app, { childList: true });
    window.addEventListener('hashchange', function () { setTimeout(mount, 200); });
    mount();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
