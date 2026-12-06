var sbMem=window.sbMem||(window.sbMem=(function(){var m={};return{getItem:function(k){return k in m?m[k]:null},setItem:function(k,v){m[k]=String(v)},removeItem:function(k){delete m[k]}}})());
/* SBODY Academy – mục "Nấu ăn cùng SBODY", 2 ngôn ngữ.
   /nau-an/     : tiếng Việt – SB_SHEET_URL?action=nauan
   /en/nau-an/  : tiếng Anh  – SB_SHEET_URL?action=nauan&lang=en
   01/12 (2): CHỈ HỌC VIÊN ĐÃ ĐĂNG NHẬP mới xem được. Đăng nhập = số điện thoại + mã thành viên (giống Khu học viên),
   lưu ở sb_hv_auth (sbMem nếu "Ghi nhớ", sbMem nếu không). Mọi lần lấy công thức gửi POST {type:'nauan', phone, code}
   để Apps Script kiểm tra lại – không đăng nhập thì Sheet không trả công thức.
   01/12 (3): CHỈ HỌC VIÊN ĐÃ ĐÓNG HỌC PHÍ. Sheet trả {khoa:true} nếu chưa có đơn "Đã nhận tiền"/"Quà tặng đối tác"
   (hoặc gói ghi trong Hồ sơ học viên) → hiện màn hình khoá, không hiện công thức, kể cả công thức mẫu.
   Chưa nối Sheet (SB_SHEET_URL trống) hoặc Sheet chưa có món: hiện công thức MẪU (mon-mau.js, chỉ tải sau khi đăng nhập). */
(function () {
  'use strict';
  var EN = (document.documentElement.lang || '').toLowerCase() === 'en';
  var NHOM = ['Bữa sáng', 'Bữa trưa', 'Bữa tối', 'Bữa phụ', 'Món chay', 'Đồ uống'];
  var NHOM_EN = { 'Bữa sáng': 'Breakfast', 'Bữa trưa': 'Lunch', 'Bữa tối': 'Dinner', 'Bữa phụ': 'Snacks', 'Món chay': 'Plant-based', 'Đồ uống': 'Drinks' };
  var L = EN ? {
    title: 'Cooking with SBODY – Healthy recipes from the root',
    eyebrow: 'Cooking with SBODY', h1: 'Cook well, eat&nbsp;well',
    intro: 'Simple home recipes portioned in grams on the SBODY plate. New dishes are added every week by SBODY Care and reviewed by Dr.&nbsp;Nguyen Thu Huong (Dr.&nbsp;Helen&nbsp;Nguyen).',
    ruleH: 'The SBODY kitchen&nbsp;rules',
    rules: ['<b>No</b> stock powder, MSG, bottled sauces, instant noodles or rice&nbsp;noodles', '<b>Season with</b> salt, pepper, garlic, ginger, lemongrass, lemon and fresh&nbsp;herbs', '<b>Cook by</b> steaming, boiling, light pan-searing or&nbsp;roasting', '<b>Weigh in grams</b> – the plate ratio is a guide, grams are the&nbsp;standard'],
    all: 'All', search: 'Search a dish or ingredient…', none: 'No recipe matches. Try another word or group.',
    mau: 'Preview – SAMPLE recipes, awaiting expert&nbsp;review', min: 'min', srv: 'serving', srvs: 'servings',
    kcal: 'kcal', prot: 'protein', fib: 'fibre', perSrv: 'per serving',
    back: '← All recipes', ing: 'Ingredients', forN: 'Amounts for', steps: 'Method', stepTip: 'Tap a step to tick it off.',
    tip: 'SBODY Care tip', note: 'Good to know', plate: 'SBODY plate ratio', plateSang: 'Breakfast / lunch on a 25\u00a0cm plate', plateToi: 'Starch-free dinner',
    veg: 'Vegetables', pro: 'Protein', carb: 'Good starch', fat: 'Good fats',
    clip: '▶ Watch the cooking&nbsp;clip', share: 'Share:', copy: 'Copy link', copied: 'Copied', rel: 'More recipes',
    est: 'Calories and nutrients are estimates based on <a href="https://fdc.nal.usda.gov/" target="_blank" rel="noopener">USDA FoodData Central</a> and may vary with ingredients.',
    author: 'Author: Dr.&nbsp;Nguyen Thu Huong (Dr.&nbsp;Helen&nbsp;Nguyen)', reviewWait: 'Sample recipe – awaiting review by Dr.&nbsp;Nguyen Thu&nbsp;Huong',
    ctaH: 'Want a meal plan that fits&nbsp;you?', ctaP: 'Take the free 8–10 minute lifestyle survey and get your report across the 5 S.B.O.D.Y.&nbsp;pillars.', ctaB: 'Take the free lifestyle&nbsp;survey', ctaUrl: (window.SB_ROOT||'/')+'en/khao-sat/index.html',
    gone: 'This recipe is not available yet.', err: 'Recipes could not be loaded. Please reload in a few&nbsp;minutes.', loading: 'Loading recipes…',
    gEyebrow: 'For SBODY learners', gH1: 'Recipes for SBODY&nbsp;learners', gP: 'Cooking with SBODY is part of your learning journey. Sign in with the phone number and member code you use in the Learner&nbsp;Area.',
    gPhone: 'Phone number', gPhonePh: 'e.g. 0938 223 770 or +1 408 555 0123', gCode: 'Member code', gCodePh: 'SBM + 6 characters', gKeep: 'Remember me on this&nbsp;device',
    gBtn: 'Sign in to see the&nbsp;recipes', gWait: 'Checking…', gForgot: 'Forgot your member code?', gForgotP: 'Enter your phone number above, then tap the button. SBODY will email your code to the address you used in the&nbsp;survey.', gForgotB: 'Email me my&nbsp;code',
    gBad: 'Please enter your phone number and a member code that starts with SBM followed by 6&nbsp;characters.', gNet: 'Connection lost. Please try&nbsp;again.',
    gNewH: 'Not a learner&nbsp;yet?', gNewP: 'Take the free lifestyle survey to receive your member code, then join a programme to cook along with&nbsp;SBODY.', gNewB: 'Take the free&nbsp;survey', gHv: 'Go to the Learner&nbsp;Area',
    gDemo: 'Preview: any phone number with SBMABC234 opens the SAMPLE recipes (enrolled learner). SBMCHUA22 shows the screen for a member who has not enrolled yet. SBMHET224 shows the screen after a programme has ended (sample end date 30/11/2026).',
    kEyebrow: 'For enrolled learners', kH1: 'Recipes open once you join an SBODY&nbsp;programme',
    kP: 'Cooking with SBODY is part of the 21-day, 99-day and weekly programmes. Your member code is valid, but we have not found a paid enrolment for this phone&nbsp;number.',
    kP2: 'Already transferred your fee? The recipes open as soon as SBODY confirms the payment. Message us on WhatsApp/Zalo +84&nbsp;972&nbsp;724&nbsp;626 or call +84&nbsp;938&nbsp;223&nbsp;770 if you need&nbsp;help.',
    hH1: 'Your programme has&nbsp;ended', hP: 'Your SBODY programme ended on {d}, so the cooking clips and recipes are now closed. You could use them right up to the last day of your&nbsp;programme.', hP2: 'Renew your programme or join a maintenance plan and everything opens again within 10&nbsp;minutes. Message us on WhatsApp/Zalo +84&nbsp;972&nbsp;724&nbsp;626 or call +84&nbsp;938&nbsp;223&nbsp;770.', hBtn: 'Renew / maintenance&nbsp;plan', hEyebrow: 'Programme&nbsp;ended',
    kBtn: 'See SBODY&nbsp;programmes', kUrl: (window.SB_ROOT||'/')+'en/21-ngay/', kZalo: 'Message SBODY', kHv: 'Go to the Learner&nbsp;Area', hi: 'Hello', hiNo: 'You are signed in', out: 'Sign out', hvUrl: (window.SB_ROOT||'/')+'en/hoc-vien',
    sw: 'Tiếng Việt', swUrl: (window.SB_ROOT||'/')+'nau-an/index.html'
  } : {
    title: 'Nấu ăn cùng SBODY – Công thức khoẻ đẹp từ gốc',
    eyebrow: 'Nấu ăn cùng SBODY', h1: 'Nấu đúng, ăn&nbsp;khoẻ',
    intro: 'Công thức món nhà đơn giản, định lượng bằng gram theo đĩa SBODY. SBODY Care cập nhật món mới mỗi tuần, TS.&nbsp;Nguyễn Thu Hương duyệt chuyên&nbsp;môn.',
    ruleH: 'Nguyên tắc bếp&nbsp;SBODY',
    rules: ['<b>Không dùng</b> hạt nêm, bột ngọt, nước sốt đóng chai, mì gói, bún, phở,&nbsp;miến', '<b>Nêm bằng</b> muối, tiêu, tỏi, gừng, sả, chanh và rau&nbsp;thơm', '<b>Chế biến</b> hấp, luộc, áp chảo ít dầu hoặc&nbsp;nướng', '<b>Cân bằng gram</b> – tỉ lệ đĩa để hình dung, gram là chuẩn&nbsp;chính'],
    all: 'Tất cả', search: 'Tìm món hoặc nguyên liệu…', none: 'Chưa có món phù hợp. Chị thử từ khác hoặc nhóm khác nhé.',
    mau: 'Bản xem thử – công thức MẪU, chờ TS&nbsp;duyệt', min: 'phút', srv: 'phần', srvs: 'phần',
    kcal: 'kcal', prot: 'đạm', fib: 'xơ', perSrv: 'mỗi phần',
    back: '← Tất cả công thức', ing: 'Nguyên liệu', forN: 'Định lượng cho', steps: 'Cách làm', stepTip: 'Chạm vào từng bước để đánh dấu đã làm.',
    tip: 'Mẹo SBODY Care', note: 'Lưu ý', plate: 'Tỉ lệ đĩa SBODY', plateSang: 'Bữa sáng / trưa, đĩa 25\u00a0cm', plateToi: 'Bữa tối không tinh\u00a0bột',
    veg: 'Rau', pro: 'Đạm', carb: 'Tinh bột tốt', fat: 'Béo tốt',
    clip: '▶ Xem clip hướng dẫn&nbsp;nấu', share: 'Chia sẻ:', copy: 'Sao chép link', copied: 'Đã sao chép', rel: 'Món khác',
    est: 'Calo và chất dinh dưỡng là ước tính theo <a href="https://fdc.nal.usda.gov/" target="_blank" rel="noopener">USDA FoodData Central</a>, có thể khác tuỳ nguyên&nbsp;liệu.',
    author: 'Tác giả: TS.&nbsp;Nguyễn Thu&nbsp;Hương', reviewWait: 'Công thức mẫu – chờ TS.&nbsp;Nguyễn Thu Hương&nbsp;duyệt',
    ctaH: 'Muốn thực đơn hợp với riêng&nbsp;mình?', ctaP: 'Làm khảo sát lối sống miễn phí 8–10 phút, nhận báo cáo theo 5 trụ&nbsp;S.B.O.D.Y.', ctaB: 'Làm khảo sát lối sống miễn&nbsp;phí', ctaUrl: (window.SB_ROOT||'/')+'khao-sat/index.html',
    gone: 'Công thức này chưa được đăng.', err: 'Chưa tải được công thức. Chị tải lại trang sau vài phút&nbsp;nhé.', loading: 'Đang tải công thức…',
    gEyebrow: 'Dành riêng cho học viên', gH1: 'Công thức dành cho học viên&nbsp;SBODY', gP: 'Nấu ăn cùng SBODY là một phần trong hành trình học của chị. Chị đăng nhập bằng số điện thoại và mã thành viên giống như ở Khu học&nbsp;viên.',
    gPhone: 'Số điện thoại', gPhonePh: 'Ví dụ 0938 223 770', gCode: 'Mã thành viên', gCodePh: 'SBM + 6 ký tự', gKeep: 'Ghi nhớ trên máy&nbsp;này',
    gBtn: 'Đăng nhập xem công&nbsp;thức', gWait: 'Đang kiểm tra…', gForgot: 'Quên mã thành viên?', gForgotP: 'Chị nhập số điện thoại ở trên rồi bấm nút. SBODY sẽ gửi mã về email chị dùng khi làm khảo&nbsp;sát.', gForgotB: 'Gửi mã về&nbsp;email',
    gBad: 'Chị nhập số điện thoại và mã thành viên gồm SBM và 6 ký tự&nbsp;nhé.', gNet: 'Mất kết nối. Chị thử lại giúp em&nbsp;nhé.',
    gNewH: 'Chưa là học&nbsp;viên?', gNewP: 'Làm khảo sát lối sống miễn phí để nhận mã thành viên, rồi tham gia chương trình để cùng nấu ăn với&nbsp;SBODY.', gNewB: 'Làm khảo sát miễn&nbsp;phí', gHv: 'Vào Khu học&nbsp;viên',
    gDemo: 'Bản xem thử: số điện thoại bất kỳ + mã SBMABC234 để xem công thức MẪU (học viên đã đóng học phí). Mã SBMCHUA22 để xem màn hình của thành viên chưa đăng ký khoá học. Mã SBMHET224 để xem màn hình khi khoá học đã kết thúc (ngày kết thúc mẫu 30/11/2026).',
    kEyebrow: 'Dành cho học viên đã đăng ký khoá học', kH1: 'Công thức mở khi chị tham gia khoá học&nbsp;SBODY',
    kP: 'Nấu ăn cùng SBODY là quyền lợi của học viên khoá 21 ngày, 99 ngày và các gói theo tuần. Mã thành viên của chị đúng, nhưng SBODY chưa thấy học phí khoá học của số điện thoại&nbsp;này.',
    kP2: 'Chị đã chuyển khoản rồi? Mục này sẽ mở ngay khi SBODY xác nhận đã nhận tiền. Cần hỗ trợ, chị nhắn Zalo 0972&nbsp;724&nbsp;626 hoặc gọi Hotline 0938&nbsp;223&nbsp;770&nbsp;nhé.',
    hH1: 'Khoá học của chị đã kết&nbsp;thúc', hP: 'Khoá học SBODY của chị đã kết thúc ngày {d} nên clip và công thức Nấu ăn đã đóng. Chị vẫn xem được trọn ngày cuối cùng của khoá&nbsp;học.', hP2: 'Chị gia hạn khoá học hoặc đăng ký gói duy trì, mục này sẽ mở lại trong vòng 10&nbsp;phút. Cần hỗ trợ, chị nhắn Zalo 0972&nbsp;724&nbsp;626 hoặc gọi Hotline 0938&nbsp;223&nbsp;770&nbsp;nhé.', hBtn: 'Gia hạn / gói duy&nbsp;trì', hEyebrow: 'Khoá học đã kết&nbsp;thúc',
    kBtn: 'Xem các khoá học&nbsp;SBODY', kUrl: '/21-ngay/', kZalo: 'Nhắn Zalo SBODY', kHv: 'Vào Khu học&nbsp;viên', hi: 'Chào', hiNo: 'Chị đã đăng nhập', out: 'Thoát', hvUrl: (window.SB_ROOT||'/')+'hoc-vien',
    sw: 'English', swUrl: (window.SB_ROOT||'/')+'en/nau-an/index.html'
  };

  var root = document.getElementById('na');
  var MAU = false;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function bo(s) { return String(s || '').toLowerCase().replace(/đ/g, 'd').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function nb(s) { s = esc(s).trim(); var i = s.lastIndexOf(' '); return i > 0 ? s.slice(0, i) + '&nbsp;' + s.slice(i + 1) : s; } // không để 1 chữ rơi xuống dòng
  function qs(k) { var m = location.search.match(new RegExp('[?&]' + k + '=([^&#]*)')); return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : ''; }
  function link(ma) { return '?mon=' + encodeURIComponent(ma); }
  function nhomTen(n) { return EN ? (NHOM_EN[n] || n) : n; }
  function so(x) { var r = Math.round(x * 10) / 10; return String(r).replace('.', EN ? '.' : ','); }

  /* Công thức mẫu → đúng ngôn ngữ */
  function mauDoi(m) {
    var o = {}; for (var k in m) if (k !== 'en') o[k] = m[k];
    if (EN && m.en) {
      o.ten = m.en.ten; o.gioiThieu = m.en.gioiThieu; o.chuThich = m.en.chuThich; o.buoc = m.en.buoc; o.meo = m.en.meo; o.luuY = m.en.luuY;
      o.nl = m.nl.map(function (r, i) { return [m.en.nl[i] || r[0], r[1], donViEn(r[2]), (m.en.ghiChu || [])[i] || '']; });
    }
    return o;
  }
  function donViEn(u) { return { 'quả': '', 'lát': 'slice', 'tép': 'clove', 'thìa canh': 'tbsp', 'thìa cà phê': 'tsp' }[u] !== undefined ? { 'quả': '', 'lát': 'slice', 'tép': 'clove', 'thìa canh': 'tbsp', 'thìa cà phê': 'tsp' }[u] : u; }

  /* ===== Đăng nhập học viên ===== */
  var KEY = 'sb_hv_auth', MA_RE = /^SBM[A-HJ-NP-Z2-9]{6}$/, TEN = '', HET = '';
  function docJ(st) { try { var v = st.getItem(KEY); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function auth() {
    var a = docJ(sbMem) || docJ(sbMem);
    return a && a.phone && MA_RE.test(String(a.code || '').toUpperCase()) ? { phone: String(a.phone), code: String(a.code).toUpperCase() } : null;
  }
  function luu(a, nho) {
    try { sbMem.setItem(KEY, JSON.stringify(a)); } catch (e) {}
    if (nho) try { sbMem.setItem(KEY, JSON.stringify(a)); } catch (e) {}
  }
  function thoat() { try { sbMem.removeItem(KEY); sbMem.removeItem(KEY); } catch (e) {} TEN = ''; }
  function sheetUrl() { return (window.SB_SHEET_URL || '').trim(); }
  function post(body) {
    return fetch(sheetUrl(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) }).then(function (r) { return r.json(); });
  }
  function LoiDN(msg) { this.login = true; this.msg = msg; }
  function LoiKhoa(msg) { this.khoa = true; this.msg = msg; } // đã đăng nhập nhưng chưa đóng học phí
  function demoKhoa() { var a = auth(); if (!sheetUrl() && a && a.code === 'SBMHET224') { HET = '30/11/2026'; return true; } HET = ''; return !sheetUrl() && a && a.code === 'SBMCHUA22'; }

  function api(params) {
    var a = auth(); if (!a) return Promise.reject(new LoiDN(''));
    if (!sheetUrl()) return demoKhoa() ? Promise.reject(new LoiKhoa('')) : Promise.resolve(null);
    var b = { type: 'nauan', phone: a.phone, code: a.code, lang: EN ? 'en' : 'vi' }; if (params.mon) b.mon = params.mon;
    return post(b).then(function (d) {
      if (d && d.login) { thoat(); throw new LoiDN(d.error || ''); }
      if (d && d.member && d.member.name) TEN = d.member.name;
      if (d && d.khoa) { HET = d.het || ''; throw new LoiKhoa(d.error || ''); }
      return d;
    });
  }
  var mauP = null;
  function taiMau() { // công thức mẫu chỉ tải sau khi đăng nhập
    if (window.SB_NAUAN_MAU) return Promise.resolve();
    return mauP || (mauP = new Promise(function (ok) { var sc = document.createElement('script'); sc.src = (window.SB_ROOT||'/')+'nau-an/mon-mau.js'; sc.onload = sc.onerror = function () { ok(); }; document.head.appendChild(sc); }));
  }
  function dsMau() { MAU = true; return (window.SB_NAUAN_MAU || []).map(mauDoi); }
  function layDs() {
    return api({}).then(function (d) { if (d && d.ok && d.mon && d.mon.length) return d.mon; return taiMau().then(dsMau); },
      function (e) { if (e && (e.login || e.khoa)) throw e; return taiMau().then(dsMau); });
  }
  function layMon(ma) {
    function mau() { return taiMau().then(function () { var m = (window.SB_NAUAN_MAU || []).filter(function (x) { return x.ma === ma; })[0]; if (m) { MAU = true; return mauDoi(m); } return null; }); }
    return api({ mon: ma }).then(function (d) {
      if (d && d.ok && d.mon) return d.mon;
      if (!d || !d.ok) return mau();
      return null;
    }, function (e) { if (e && (e.login || e.khoa)) throw e; return mau(); });
  }

  function langBtn(ma) {
    var nav = document.querySelector('.tt-nav'); if (!nav || nav.querySelector('.tt-lang')) return;
    var a = document.createElement('a'); a.className = 'tt-lang'; a.textContent = L.sw;
    a.href = L.swUrl + (ma ? '?mon=' + encodeURIComponent(ma) : ''); a.hreflang = EN ? 'vi' : 'en'; nav.appendChild(a);
  }
  function badge() { return MAU ? '<p class="tt-mau">' + L.mau + '</p>' : ''; }
  function stat(icon, val, lab) { return '<span class="na-st"><span class="na-ic" aria-hidden="true">' + icon + '</span><b>' + val + '</b> ' + lab + '</span>'; }
  var IC = { t: '⏱', k: '🔥', p: '🥚', x: '🌿', n: '🍽' };

  function card(m) {
    return '<a class="na-card" href="' + link(m.ma) + '">' +
      '<span class="na-card-img"><img src="' + esc(m.anh) + '" alt="' + esc(m.chuThich || m.ten) + '" loading="lazy"></span>' +
      '<span class="na-card-b"><span class="tt-cm">' + esc(nhomTen(m.nhom)) + '</span>' +
      '<span class="na-card-t">' + nb(m.ten) + '</span>' +
      '<span class="na-card-s">' + stat(IC.t, m.phut, L.min) + stat(IC.k, m.kcal, L.kcal) + stat(IC.p, m.dam + ' g', L.prot) + '</span></span></a>';
  }

  /* ===== Trang danh sách ===== */
  function trangDs() {
    document.title = L.title; langBtn('');
    root.innerHTML = '<p class="tt-loading">' + L.loading + '</p>';
    layDs().then(function (ds) {
      var co = NHOM.filter(function (n) { return ds.some(function (m) { return m.nhom === n; }); });
      var h = '<section class="na-hero"><div class="na-hero-t"><p class="tt-eyebrow">' + L.eyebrow + '</p><h1>' + L.h1 + '</h1><p class="na-intro">' + L.intro + '</p></div>' +
        '<figure class="na-hero-img"><img src="' + (window.SB_ROOT||'/') + 'nau-an/anh/ca-hoi.webp" alt="' + esc(EN ? 'Illustration – SBODY lunch plate' : 'Hình minh hoạ – đĩa ăn trưa SBODY') + '"><figcaption>' + (EN ? 'Illustration' : 'Hình minh hoạ') + '</figcaption></figure></section>' +
        hiBar() + badge() +
        '<section class="na-rule"><h2>' + L.ruleH + '</h2><ul>' + L.rules.map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ul></section>' +
        '<div class="na-tools"><label class="na-search"><span aria-hidden="true">⌕</span><input type="search" id="naQ" placeholder="' + esc(L.search) + '" aria-label="' + esc(L.search) + '"></label>' +
        '<div class="tt-chips" role="tablist"><button class="tt-chip on" data-n="">' + L.all + '</button>' + co.map(function (n) { return '<button class="tt-chip" data-n="' + esc(n) + '">' + esc(nhomTen(n)) + '</button>'; }).join('') + '</div></div>' +
        '<div class="na-grid" id="naG"></div>' + cta();
      root.innerHTML = h;
      var nhom = '', q = '';
      function ve() {
        var k = bo(q).trim();
        var l = ds.filter(function (m) {
          if (nhom && m.nhom !== nhom) return false;
          if (!k) return true;
          var txt = bo([m.ten, m.gioiThieu, nhomTen(m.nhom), (m.nl || []).map(function (r) { return r[0]; }).join(' ')].join(' '));
          return k.split(/\s+/).every(function (w) { return txt.indexOf(w) >= 0; });
        });
        document.getElementById('naG').innerHTML = l.length ? l.map(card).join('') : '<p class="na-none">' + L.none + '</p>';
      }
      root.querySelectorAll('.tt-chip').forEach(function (b) { b.onclick = function () { root.querySelectorAll('.tt-chip').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); nhom = b.getAttribute('data-n'); ve(); }; });
      document.getElementById('naQ').oninput = function (e) { q = e.target.value; ve(); };
      ve();
    }).catch(function (e) { if (e && e.login) return gate(e.msg); if (e && e.khoa) return khoa(); root.innerHTML = '<p class="tt-note">' + L.err + '</p>'; });
  }

  /* Đĩa SBODY: vòng tròn tỉ lệ, chú thích nằm ngoài hình */
  function dia(kieu) {
    if (kieu !== 'sang-trua' && kieu !== 'toi') return '';
    var p = kieu === 'toi' ? [[L.veg, 60, '#4F8A5B'], [L.pro, 30, '#D4A855'], [L.fat, 10, '#7A5A16']] : [[L.veg, 50, '#4F8A5B'], [L.pro, 20, '#D4A855'], [L.carb, 20, '#E9D3A1'], [L.fat, 10, '#7A5A16']];
    var r = 70, C = 2 * Math.PI * r, off = 0, seg = '';
    p.forEach(function (x) { var len = C * x[1] / 100; seg += '<circle r="' + r + '" cx="90" cy="90" fill="none" stroke="' + x[2] + '" stroke-width="34" stroke-dasharray="' + len + ' ' + (C - len) + '" stroke-dashoffset="' + (-off) + '" transform="rotate(-90 90 90)"/>'; off += len; });
    return '<section class="na-plate"><h2>' + L.plate + '</h2><p class="na-sub">' + nb(kieu === 'toi' ? L.plateToi : L.plateSang) + '</p><div class="na-plate-in">' +
      '<svg viewBox="0 0 180 180" width="180" height="180" role="img" aria-label="' + esc(L.plate) + '"><circle r="88" cx="90" cy="90" fill="#fff" stroke="#E8DFCB" stroke-width="2"/>' + seg + '</svg>' +
      '<ul>' + p.map(function (x) { return '<li><i style="background:' + x[2] + '"></i><b>' + x[1] + '%</b> ' + esc(x[0]) + '</li>'; }).join('') + '</ul></div></section>';
  }
  function cta() { return '<section class="tt-cta"><h2>' + L.ctaH + '</h2><p>' + L.ctaP + '</p><a class="tt-btn" href="' + L.ctaUrl + '">' + L.ctaB + '</a></section>'; }

  /* ===== Trang 1 món ===== */
  function trangMon(ma) {
    langBtn(ma);
    root.innerHTML = '<p class="tt-loading">' + L.loading + '</p>';
    Promise.all([layMon(ma), layDs()]).then(function (kq) {
      var m = kq[0], ds = kq[1];
      if (!m) { root.innerHTML = '<p><a class="tt-back" href="./">' + L.back + '</a></p><p class="tt-note">' + L.gone + '</p>'; return; }
      document.title = m.ten + ' – ' + L.eyebrow;
      var base = Number(m.phan) || 1;
      var url = location.href.split('#')[0];
      var h = '<article class="na-art"><p><a class="tt-back" href="./">' + L.back + '</a></p>' + badge() +
        '<p class="tt-cm">' + esc(nhomTen(m.nhom)) + '</p><h1>' + nb(m.ten) + '</h1>' +
        (m.gioiThieu ? '<p class="tt-sum">' + nb(m.gioiThieu) + '</p>' : '') +
        '<figure class="na-cover"><img src="' + esc(m.anh) + '" alt="' + esc(m.chuThich || m.ten) + '"><figcaption>' + esc(m.chuThich || (EN ? 'Illustration' : 'Hình minh hoạ')) + '</figcaption></figure>' +
        '<div class="na-stats">' +
          '<div><span>' + IC.t + '</span><b>' + esc(m.phut) + '</b><small>' + L.min + '</small></div>' +
          '<div><span>' + IC.n + '</span><b>' + base + '</b><small>' + (base > 1 ? L.srvs : L.srv) + '</small></div>' +
          '<div><span>' + IC.k + '</span><b>' + esc(m.kcal) + '</b><small>' + L.kcal + ' / ' + L.srv + '</small></div>' +
          '<div><span>' + IC.p + '</span><b>' + esc(m.dam) + '&nbsp;g</b><small>' + L.prot + '</small></div>' +
          '<div><span>' + IC.x + '</span><b>' + esc(m.xo) + '&nbsp;g</b><small>' + L.fib + '</small></div>' +
        '</div>' +
        '<p class="na-est">' + L.est + '</p>' +
        dia(m.dia) +
        '<section class="na-ing"><div class="na-ing-h"><h2>' + L.ing + '</h2><div class="na-scale" role="group" aria-label="' + esc(L.forN) + '"><span>' + L.forN + '</span>' +
          [1, 2, 4].map(function (n) { return '<button data-n="' + n + '"' + (n === 1 ? ' class="on"' : '') + '>' + n + '</button>'; }).join('') + '<span>' + L.srvs + '</span></div></div>' +
          '<ul id="naNL"></ul></section>' +
        '<section class="na-steps"><h2>' + L.steps + '</h2><p class="na-sub">' + nb(L.stepTip) + '</p><ol>' + (m.buoc || []).map(function (b, i) { return '<li tabindex="0"><span class="na-n">' + (i + 1) + '</span><span>' + nb(b) + '</span></li>'; }).join('') + '</ol></section>' +
        (m.meo ? '<section class="tt-box na-tip"><h3>' + L.tip + '</h3><p>' + nb(m.meo) + '</p></section>' : '') +
        (m.luuY ? '<section class="tt-box na-note"><h3>' + L.note + '</h3><p>' + nb(m.luuY) + '</p></section>' : '') +
        (m.clip ? '<p class="na-clip"><a class="tt-btn" href="' + esc(m.clip) + '" target="_blank" rel="noopener">' + L.clip + '</a></p>' : '') +
        '<p class="na-author">' + (MAU ? L.reviewWait : L.author) + '</p>' +
        '<div class="tt-share"><span>' + L.share + '</span><a href="https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url) + '" target="_blank" rel="noopener">Facebook</a>' +
        '<a href="https://zalo.me/share?url=' + encodeURIComponent(url) + '" target="_blank" rel="noopener">Zalo</a><button type="button" id="naCopy">' + L.copy + '</button></div>' +
        cta();
      var rel = ds.filter(function (x) { return x.ma !== m.ma; }).sort(function (a, b) { return (a.nhom === m.nhom ? 0 : 1) - (b.nhom === m.nhom ? 0 : 1); }).slice(0, 3);
      if (rel.length) h += '<section class="tt-rel"><h2>' + L.rel + '</h2><div class="na-grid">' + rel.map(card).join('') + '</div></section>';
      h += '</article>';
      root.innerHTML = h;
      function veNL(n) {
        document.getElementById('naNL').innerHTML = (m.nl || []).map(function (r) {
          var q = r[1] == null || r[1] === '' ? '' : so(Number(r[1]) * n / base);
          return '<li><span class="na-nl-t">' + esc(r[0]) + (r[3] ? ' <small>(' + esc(r[3]) + ')</small>' : '') + '</span><b>' + (q ? q + (r[2] ? '&nbsp;' + esc(r[2]) : '') : (EN ? 'to taste' : 'vừa đủ')) + '</b></li>';
        }).join('');
      }
      veNL(base);
      root.querySelectorAll('.na-scale button').forEach(function (b) { b.onclick = function () { root.querySelectorAll('.na-scale button').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); veNL(Number(b.getAttribute('data-n'))); }; });
      root.querySelectorAll('.na-steps li').forEach(function (li) { li.onclick = li.onkeydown = function (e) { if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault && e.type === 'keydown' && e.preventDefault(); li.classList.toggle('done'); }; });
      var cp = document.getElementById('naCopy');
      cp.onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { cp.textContent = L.copied; }).catch(function () { window.prompt(L.copy, url); }); };
      window.scrollTo(0, 0);
    }).catch(function (e) { if (e && e.login) return gate(e.msg); if (e && e.khoa) return khoa(); root.innerHTML = '<p class="tt-note">' + L.err + '</p>'; });
  }

  /* ===== Cổng đăng nhập: chưa đăng nhập thì không hiện công thức ===== */
  function hiBar() {
    return '<div class="na-hi"><span>' + (TEN ? L.hi + ' <b>' + esc(TEN) + '</b>' : L.hiNo) + '</span><button type="button" id="naOut">' + L.out + '</button></div>';
  }
  document.addEventListener('click', function (e) { if (e.target && e.target.id === 'naOut') { thoat(); gate(''); } });

  /* Đã đăng nhập nhưng chưa đóng học phí: không hiện công thức nào */
  function khoa() {
    var h = !!HET, t1 = h ? L.hH1 : L.kH1; // 05/12 (v24): khoá học đã kết thúc
    document.title = t1.replace(/&nbsp;/g, ' ') + ' – SBODY Academy'; langBtn('');
    root.innerHTML = hiBar() +
      '<section class="na-gate na-lock">' +
        '<div class="na-gate-t"><p class="tt-eyebrow">' + (h ? L.hEyebrow : L.kEyebrow) + '</p><h1>' + t1 + '</h1><p class="na-intro">' + (h ? L.hP.replace('{d}', '<b style="white-space:nowrap">' + esc(HET) + '</b>') : L.kP) + '</p><p class="na-intro">' + (h ? L.hP2 : L.kP2) + '</p></div>' +
        '<div class="na-login na-lock-b"><span class="na-lock-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="46" height="46" fill="none" stroke="#1E4D3B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/></svg></span>' +
          '<a class="tt-btn" href="' + (h ? 'https://zalo.me/0972724626' : L.kUrl) + '"' + (h ? ' target="_blank" rel="noopener"' : '') + '>' + (h ? L.hBtn : L.kBtn) + '</a>' +
          '<a class="tt-btn ghost" href="https://zalo.me/0972724626" target="_blank" rel="noopener">' + L.kZalo + '</a>' +
          '<a class="tt-btn ghost" href="' + L.hvUrl + '">' + L.kHv + '</a></div>' +
      '</section>';
    window.scrollTo(0, 0);
  }

  function gate(msg) {
    document.title = L.gH1.replace(/&nbsp;/g, ' ') + ' – SBODY Academy'; langBtn('');
    var demo = !sheetUrl();
    root.innerHTML =
      '<section class="na-gate">' +
        '<div class="na-gate-t"><p class="tt-eyebrow">' + L.gEyebrow + '</p><h1>' + L.gH1 + '</h1><p class="na-intro">' + L.gP + '</p></div>' +
        '<form class="na-login" id="naLogin" novalidate>' +
          '<label for="naPhone">' + L.gPhone + '</label><input id="naPhone" type="tel" inputmode="tel" autocomplete="tel" placeholder="' + esc(L.gPhonePh) + '">' +
          '<label for="naCode">' + L.gCode + '</label><input id="naCode" type="text" autocapitalize="characters" autocomplete="off" spellcheck="false" maxlength="9" placeholder="' + esc(L.gCodePh) + '">' +
          '<label class="na-keep"><input type="checkbox" id="naKeep" checked> ' + L.gKeep + '</label>' +
          '<p class="na-err" id="naErr" role="alert"' + (msg ? '' : ' hidden') + '>' + esc(msg || '') + '</p>' +
          '<button class="tt-btn na-go" type="submit" id="naGo">' + L.gBtn + '</button>' +
          (demo ? '<p class="na-demo">' + L.gDemo + '</p>' : '') +
          '<details class="na-forgot"><summary>' + L.gForgot + '</summary><p>' + L.gForgotP + '</p><button type="button" class="tt-btn ghost" id="naFg">' + L.gForgotB + '</button><p class="na-fgmsg" id="naFgMsg" hidden></p></details>' +
        '</form>' +
      '</section>' +
      '<section class="na-new"><h2>' + L.gNewH + '</h2><p>' + L.gNewP + '</p><div class="na-new-b"><a class="tt-btn" href="' + L.ctaUrl + '">' + L.gNewB + '</a><a class="tt-btn ghost" href="' + L.hvUrl + '">' + L.gHv + '</a></div></section>';
    var f = document.getElementById('naLogin'), er = document.getElementById('naErr'), go = document.getElementById('naGo');
    var codeEl = document.getElementById('naCode');
    codeEl.oninput = function () { var p = codeEl.selectionStart; codeEl.value = codeEl.value.toUpperCase().replace(/\s/g, ''); try { codeEl.setSelectionRange(p, p); } catch (x) {} };
    function nb(t) { return String(t || '').replace(/&nbsp;/g, '\u00a0'); }
    function bao(t) { er.textContent = nb(t); er.hidden = !t; }
    f.onsubmit = function (e) {
      e.preventDefault();
      var phone = document.getElementById('naPhone').value.trim(), code = codeEl.value.trim().toUpperCase(), nho = document.getElementById('naKeep').checked;
      if (phone.replace(/\D/g, '').length < 8 || !MA_RE.test(code)) return bao(L.gBad);
      bao(''); go.disabled = true; go.textContent = nb(L.gWait);
      luu({ phone: phone, code: code }, nho);
      if (demo) { TEN = ''; if (code === 'SBMHET224') { HET = '30/11/2026'; return khoa(); } if (code === 'SBMCHUA22') { HET = ''; return khoa(); } var m0 = qs('mon'); return m0 ? trangMon(m0) : trangDs(); }
      post({ type: 'nauan', phone: phone, code: code, lang: EN ? 'en' : 'vi' }).then(function (d) {
        if (d && d.login) { thoat(); go.disabled = false; go.innerHTML = L.gBtn; return bao(d.error || L.gBad); }
        if (d && d.member && d.member.name) TEN = d.member.name;
        if (d && d.khoa) { HET = d.het || ''; return khoa(); }
        var ma = qs('mon'); if (ma) trangMon(ma); else trangDs();
      }).catch(function () { thoat(); go.disabled = false; go.innerHTML = L.gBtn; bao(L.gNet); });
    };
    document.getElementById('naFg').onclick = function () {
      var phone = document.getElementById('naPhone').value.trim(), m = document.getElementById('naFgMsg');
      if (phone.replace(/\D/g, '').length < 8) { m.hidden = false; m.textContent = nb(L.gBad); return; }
      m.hidden = false; m.textContent = nb(L.gWait);
      if (demo) { m.textContent = EN ? 'Preview: on the live site SBODY emails the code to the learner.' : 'Bản xem thử: trên web thật, SBODY sẽ gửi mã về email học viên.'; return; }
      post({ type: 'hvquenma', phone: phone, lang: EN ? 'en' : 'vi' }).then(function (d) { m.textContent = nb((d && (d.msg || d.error)) || L.gNet); }).catch(function () { m.textContent = nb(L.gNet); });
    };
    window.scrollTo(0, 0);
  }

  var ma = qs('mon');
  if (!auth()) gate('');
  else if (ma) trangMon(ma); else trangDs();
})();
