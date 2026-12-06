/* SBODY Academy – mục Tin tức, bản v4 (29/11/2026): bài tự hiện từ Google Sheet.
   - Một file dùng chung cho tiếng Việt (/tin-tuc/) và tiếng Anh (/en/tin-tuc/).
   - Mỗi bài có link riêng: /tin-tuc/<mã bài>/ và /en/tin-tuc/<mã bài bỏ đuôi -en>/.
     Máy chủ chuyển link này về bai.php (xem .htaccess). Thư mục tĩnh cùng tên (bài thiết kế riêng cũ) vẫn được ưu tiên.
   - Bài chỉ hiện khi Sheet "Tin tức" đã tick "TS duyệt" + "Hiển thị trên website" và đã tới "Ngày đăng" (Apps Script lọc).
   - Không cần sửa file này khi thêm bài mới. */
(function () {
  'use strict';
  var EN = /^\/en\//.test(location.pathname) || document.documentElement.lang === 'en';
  var BASE = EN ? '/en/tin-tuc/' : '/tin-tuc/';
  var CM = EN ? ['Healthy from the root', 'Learner stories', 'SBODY Trust recommends'] : ['Kiến thức khoẻ đẹp từ gốc', 'Câu chuyện học viên', 'SBODY Trust giới thiệu'];
  var CM_VI = ['Kiến thức khoẻ đẹp từ gốc', 'Câu chuyện học viên', 'SBODY Trust giới thiệu'];
  var SURVEY = EN ? 'https://sbodyacademy.com/en/?ref=SBMF6RGEM' : 'https://sbodyacademy.com/?ref=SBMF6RGEM';
  var T = EN ? {
    all: 'All', more: 'Read more →', prod: 'View product →', back: '← All articles', none: 'This article is no longer available or has not been published yet.',
    empty: 'No articles in this section yet. SBODY will update soon.', loadErr: 'Articles could not be loaded. Please reload the page in a few minutes.',
    eyebrow: 'SBODY Academy News', h1: 'Healthy from the&nbsp;root', lead: 'Referenced knowledge, real learner stories and products vetted by SBODY&nbsp;Trust.',
    title: 'SBODY Academy News – Healthy from the root', pub: 'Published: ', by: 'Research article by ', founder: ', founder of SBODY&nbsp;Academy',
    ed: 'Editor: ', rev: ' · Expert review: Dr.&nbsp;Helen&nbsp;Nguyen', poster: 'Before and after&nbsp;poster', clip: '▶ Watch the story&nbsp;video',
    trustBtn: 'View the product on SBODY Trust', src: 'References', noteTrust: 'Product information is supplied by the partner and vetted by SBODY Trust. Products do not replace medical&nbsp;treatment.',
    note: 'This article provides general information and does not replace medical diagnosis or&nbsp;advice.',
    ctaQ: 'Do you know your BMI&nbsp;yet?', scan: 'Scan the QR code or tap the link&nbsp;below', ctaBtn: 'Take the free lifestyle&nbsp;survey',
    ctaEnd: 'Take the free lifestyle scoring survey now to find out your BMI and receive a gift from&nbsp;SBODY.',
    share: 'Share:', copy: 'Copy link', copied: 'Copied', copyP: 'Copy link:', rel: 'More articles', lang: 'Tiếng Việt', draft: 'Draft – awaiting approval',
    MO: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  } : {
    all: 'Tất cả', more: 'Đọc tiếp →', prod: 'Xem sản phẩm →', back: '← Tất cả bài viết', none: 'Bài viết không còn hoặc chưa được đăng.',
    empty: 'Chuyên mục này chưa có bài. SBODY sẽ cập nhật sớm.', loadErr: 'Chưa tải được bài viết. Anh/chị vui lòng tải lại trang sau ít&nbsp;phút.',
    eyebrow: 'Tin tức SBODY Academy', h1: 'Khoẻ đẹp từ&nbsp;gốc', lead: 'Kiến thức có nguồn tham khảo, câu chuyện thật từ học viên và sản phẩm được SBODY Trust thẩm&nbsp;định.',
    title: 'Tin tức SBODY Academy – Kiến thức khoẻ đẹp từ gốc', pub: 'Ngày đăng: ', by: 'Bài nghiên cứu của ', founder: ', nhà sáng lập SBODY&nbsp;Academy',
    ed: 'Biên tập: ', rev: ' · Duyệt chuyên môn: TS.&nbsp;Nguyễn Thu&nbsp;Hương', poster: 'Poster kết quả trước –&nbsp;sau', clip: '▶ Xem clip câu&nbsp;chuyện',
    trustBtn: 'Xem sản phẩm trên SBODY Trust', src: 'Nguồn tham khảo', noteTrust: 'Thông tin sản phẩm do đối tác cung cấp và đã qua thẩm định SBODY Trust. Sản phẩm không có tác dụng thay thế thuốc chữa&nbsp;bệnh.',
    note: 'Bài viết cung cấp kiến thức chung, không thay thế chẩn đoán và tư vấn y&nbsp;khoa.',
    ctaQ: 'Bạn đã biết chỉ số BMI của mình là bao nhiêu&nbsp;chưa?', scan: 'Hãy scan mã QR hoặc bấm link bên&nbsp;dưới', ctaBtn: 'Làm khảo sát lối sống miễn&nbsp;phí',
    ctaEnd: 'Làm ngay bản khảo sát chấm điểm lối sống miễn phí để biết chỉ số BMI của bạn và nhận quà tặng từ&nbsp;SBODY.',
    share: 'Chia sẻ bài:', copy: 'Sao chép link', copied: 'Đã sao chép', copyP: 'Sao chép link:', rel: 'Bài viết khác', lang: 'English', draft: 'Bản nháp – chờ TS duyệt'
  };
  var API = String(window.SB_SHEET_URL || '').trim();
  var MAU = !API;
  var root = document.getElementById('tt');
  var cache = null;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // không để 1 chữ rơi xuống dòng dưới: nối 2 chữ cuối bằng khoảng trắng không ngắt
  function nb(html) { return String(html).replace(/\s+(\S+)\s*$/, '&nbsp;$1'); }
  // chữ đậm **...** và link [chữ](https://...)
  function inl(s) {
    return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)/g, function (m, a, u) {
      return '<a href="' + u + '"' + (/^https?:/.test(u) && u.indexOf('sbodyacademy.com') < 0 ? ' target="_blank" rel="noopener"' : '') + '>' + a + '</a>';
    });
  }
  function t(s) { return nb(inl(s)); }
  function ngay(v) {
    var m = String(v || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return esc(v);
    return EN ? (+m[3]) + ' ' + T.MO[+m[2] - 1] + ' ' + m[1] : m[3] + '/' + m[2] + '/' + m[1];
  }
  function anh(v) {
    v = String(v || '').trim();
    if (!v) return '/assets/img/logo-gold-sq.png';
    if (/^kq-[\w-]+$/.test(v)) return '/assets/img/' + v + '.webp';
    var d = v.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{20,})/);
    if (d) return 'https://lh3.googleusercontent.com/d/' + d[1];
    return v;
  }
  function laLogo(v) { return /logo|trust-logo|\.svg$/.test(String(v || '')); }
  function laEN(ma) { return /-en$/.test(ma); }
  // link bài: tự sinh từ mã bài, không cần bảng TRANG_RIENG nữa
  function link(ma) { return laEN(ma) ? '/en/tin-tuc/' + ma.replace(/-en$/, '') + '/' : '/tin-tuc/' + ma + '/'; }
  function qs(k) { var m = location.search.match(new RegExp('[?&]' + k + '=([^&#]*)')); return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : ''; }
  function maTuDuongDan() {
    var m = location.pathname.match(/^\/(?:en\/)?tin-tuc\/([a-z0-9-]+)\/?$/);
    if (!m) return '';
    return EN && !laEN(m[1]) ? m[1] + '-en' : m[1];
  }
  function cmHien(c) { var i = CM_VI.indexOf(c); return EN && i >= 0 ? CM[i] : c; }

  function layDS() {
    if (cache) return Promise.resolve(cache);
    var p = MAU ? Promise.resolve(window.TT_MAU || []) :
      fetch(API + (API.indexOf('?') < 0 ? '?' : '&') + 'action=tintuc').then(function (r) { return r.json(); }).then(function (d) {
        if (!d || d.ok === false) throw new Error('loi'); return d.bai || [];
      });
    return p.then(function (ds) {
      cache = ds.filter(function (b) { return laEN(b.ma) === EN; }).sort(function (a, b) { return a.ngay < b.ngay ? 1 : -1; });
      return cache;
    });
  }
  function layBai(ma) {
    if (MAU) return Promise.resolve((window.TT_MAU || []).filter(function (b) { return b.ma === ma; })[0] || null);
    return fetch(API + (API.indexOf('?') < 0 ? '?' : '&') + 'action=tintuc&bai=' + encodeURIComponent(ma)).then(function (r) { return r.json(); }).then(function (d) { return d && d.ok !== false ? d.bai : null; });
  }

  // tiêu đề 2 màu (giống bản tin): phần trước ":" hoặc "?" màu vàng
  function haiMau(x) {
    var m = String(x || '').match(/^(.{8,}?[:?])\s+(.{6,})$/);
    return m ? '<span class="tt-vang">' + esc(m[1]) + '</span> ' + nb(esc(m[2])) : nb(esc(x));
  }
  // thẻ bài: băng tiêu đề màu xanh đậm NẰM TRÊN ảnh, chữ không đè lên ảnh
  function the(b) {
    return '<a class="tt-card tt-card-bang" href="' + link(b.ma) + '">' +
      '<div class="tt-bang"><div class="tt-cm">' + esc(cmHien(b.cm)) + '</div><h2>' + haiMau(b.tieuDe) + '</h2></div>' +
      '<div class="tt-card-img' + (laLogo(b.anh) ? ' contain' : '') + '"><img src="' + esc(anh(b.anh)) + '" alt="' + esc(b.tieuDe) + '" loading="lazy"></div>' +
      '<div class="tt-card-b">' + (b.hook ? '<p class="tt-hook">' + t(b.hook) + '</p>' : '<p>' + t(b.tomTat) + '</p>') +
      '<span class="tt-more">' + (b.cm === CM_VI[2] ? T.prod : T.more) + '</span></div></a>';
  }

  function dsView() {
    document.title = T.title;
    var chon = qs('muc');
    layDS().then(function (ds) {
      var chips = [T.all].concat(CM).map(function (c) {
        var on = (c === T.all && !chon) || c === chon;
        return '<button class="tt-chip' + (on ? ' on' : '') + '" data-c="' + esc(c) + '">' + esc(c) + '</button>';
      }).join('');
      var loc = chon ? ds.filter(function (b) { return cmHien(b.cm) === chon; }) : ds;
      root.innerHTML = '<section class="tt-head"><p class="tt-eyebrow">' + T.eyebrow + '</p><h1>' + T.h1 + '</h1><p>' + T.lead + '</p>' +
        (MAU ? '<span class="tt-mau">' + T.draft + '</span>' : '') + '</section>' +
        '<div class="tt-chips">' + chips + '</div>' +
        (loc.length ? '<div class="tt-grid">' + loc.map(the).join('') + '</div>' : '<p class="tt-empty">' + T.empty + '</p>');
      [].forEach.call(root.querySelectorAll('.tt-chip'), function (b) {
        b.onclick = function () {
          var c = b.getAttribute('data-c');
          history.pushState(null, '', c === T.all ? BASE : BASE + '?muc=' + encodeURIComponent(c));
          dsView();
        };
      });
    }).catch(loi);
  }

  /* Cú pháp ô "Nội dung bài" (mỗi dòng một khối):
     ## Tiêu đề mục            ### Tiêu đề nhỏ
     - gạch đầu dòng            1. danh sách đánh số
     > trích dẫn | Tên người nói
     HỘP: Tiêu đề | nội dung    (EN: BOX:)
     ẢNH: link ảnh | chú thích  (EN: IMAGE:)
     VIDEO: link YouTube hoặc .mp4 | chú thích | ảnh bìa
     NÚT: chữ trên nút | link   (EN: BUTTON:)
     CÂU HỎI CUỐI: câu hỏi cho hộp khảo sát cuối bài (EN: CTA:)
     **chữ đậm**, [chữ](link) dùng được trong mọi dòng. */
  var cauHoiCuoi = '';
  function noiDung(s) {
    var out = [], ul = [], ol = [];
    cauHoiCuoi = '';
    function dong() { if (ul.length) { out.push('<ul>' + ul.join('') + '</ul>'); ul = []; } if (ol.length) { out.push('<ol>' + ol.join('') + '</ol>'); ol = []; } }
    function tach(d, re) { return d.replace(re, '').split('|').map(function (x) { return x.trim(); }); }
    String(s || '').split(/\r?\n/).forEach(function (d) {
      d = d.trim();
      if (!d) { dong(); return; }
      var v;
      if (/^(ẢNH|IMAGE):\s*/i.test(d)) { dong(); v = tach(d, /^(ẢNH|IMAGE):\s*/i);
        out.push('<figure class="tt-fig"><img src="' + esc(anh(v[0])) + '" alt="' + esc(v[1] || '') + '" loading="lazy">' + (v[1] ? '<figcaption class="tt-cap">' + t(v.slice(1).join(' | ')) + '</figcaption>' : '') + '</figure>'); }
      else if (/^VIDEO:\s*/i.test(d)) { dong(); v = tach(d, /^VIDEO:\s*/i); var yt = v[0].match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
        var md = yt ? '<iframe src="https://www.youtube-nocookie.com/embed/' + yt[1] + '" title="' + esc(v[1] || 'Video') + '" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>'
          : '<video controls preload="none" playsinline' + (v[2] ? ' poster="' + esc(anh(v[2])) + '"' : '') + ' src="' + esc(anh(v[0])) + '"></video>';
        out.push('<figure class="tt-fig tt-video"><div class="tt-vbox">' + md + '</div>' + (v[1] ? '<figcaption class="tt-cap">' + t(v[1]) + '</figcaption>' : '') + '</figure>'); }
      else if (/^(HỘP|BOX):\s*/i.test(d)) { dong(); v = tach(d, /^(HỘP|BOX):\s*/i);
        out.push('<div class="tt-box tt-hop">' + (v.length > 1 ? '<h3>' + t(v[0]) + '</h3><p>' + t(v.slice(1).join(' | ')) + '</p>' : '<p>' + t(v[0]) + '</p>') + '</div>'); }
      else if (/^(NÚT|BUTTON):\s*/i.test(d)) { dong(); v = tach(d, /^(NÚT|BUTTON):\s*/i);
        out.push('<p class="tt-nut"><a class="tt-btn" href="' + esc(v[1] || SURVEY) + '">' + t(v[0]) + '</a></p>'); }
      else if (/^(CÂU HỎI CUỐI|CTA):\s*/i.test(d)) { dong(); cauHoiCuoi = d.replace(/^(CÂU HỎI CUỐI|CTA):\s*/i, ''); }
      else if (/^>\s*/.test(d)) { dong(); v = tach(d, /^>\s*/);
        out.push('<blockquote class="tt-quote"><p>' + t(v[0]) + '</p>' + (v[1] ? '<cite>— ' + t(v[1]) + '</cite>' : '') + '</blockquote>'); }
      else if (/^###\s+/.test(d)) { dong(); out.push('<h3>' + t(d.replace(/^###\s+/, '')) + '</h3>'); }
      else if (/^##\s+/.test(d)) { dong(); out.push('<h2>' + t(d.replace(/^##\s+/, '')) + '</h2>'); }
      else if (/^[-•]\s+/.test(d)) { if (ol.length) dong(); ul.push('<li>' + t(d.replace(/^[-•]\s+/, '')) + '</li>'); }
      else if (/^\d+[.)]\s+/.test(d)) { if (ul.length) dong(); ol.push('<li>' + t(d.replace(/^\d+[.)]\s+/, '')) + '</li>'); }
      else { dong(); out.push('<p>' + t(d) + '</p>'); }
    });
    dong();
    return out.join('');
  }
  function nguon(arr) {
    if (!arr || !arr.length) return '';
    return '<div class="tt-box tt-src"><h3>' + T.src + '</h3><ol>' + arr.map(function (n) {
      var ten = n[0] || n[1], url = n[1] || '';
      return '<li>' + (url ? '<a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(ten) + '</a>' : esc(ten)) + '</li>';
    }).join('') + '</ol></div>';
  }
  // hộp khảo sát cuối bài theo chuẩn TS chốt: câu hỏi → dòng scan → QR + link → nút → câu mời cuối
  function hopKhaoSat() {
    return '<div class="tt-cta"><h3>' + (cauHoiCuoi ? t(cauHoiCuoi) : T.ctaQ) + '</h3><p>' + T.scan + '</p>' +
      '<a href="' + SURVEY + '"><img class="tt-qr" src="/tin-tuc/anh/qr-khao-sat-' + (EN ? 'en' : 'vi') + '.png" alt="QR"></a>' +
      '<p><a class="tt-link" href="' + SURVEY + '">' + SURVEY.replace('https://', '') + '</a></p>' +
      '<a class="tt-btn" href="' + SURVEY + '">' + T.ctaBtn + '</a><p class="tt-cta-end">' + T.ctaEnd + '</p></div>';
  }

  function baiView(ma) {
    layBai(ma).then(function (b) {
      if (!b) { root.innerHTML = '<div class="tt-art"><a class="tt-back" href="' + BASE + '">' + T.back + '</a><p class="tt-empty">' + T.none + '</p></div>'; return; }
      document.title = b.tieuDe + ' | SBODY Academy';
      var md = document.querySelector('meta[name=description]'); if (md) md.setAttribute('content', b.tomTat || '');
      var url = location.origin + link(b.ma);
      var trust = b.cm === CM_VI[2], story = b.cm === CM_VI[1];
      var ten = String(b.btv || '');
      var than = noiDung(b.noiDung);
      var h = '<article class="tt-art"><a class="tt-back" href="' + BASE + '">' + T.back + '</a>' +
        (MAU ? '<div><span class="tt-mau">' + T.draft + '</span></div>' : '') +
        '<div class="tt-cm">' + esc(cmHien(b.cm)) + '</div><h1>' + nb(esc(b.tieuDe)) + '</h1>' +
        '<p class="tt-meta">' + T.pub + ngay(b.ngay) + (/^(TS|Dr)\.?/.test(ten) ? '<br>' + T.by + nb(esc(EN && /^TS/.test(ten) ? 'Dr. Helen Nguyen' : ten)) + T.founder + '</p>' : '<br>' + T.ed + esc(ten || 'Trang') + T.rev + '</p>') +
        '<figure style="margin:0"><div class="tt-cover' + (laLogo(b.anh) ? ' contain' : '') + '"><img src="' + esc(anh(b.anh)) + '" alt="' + esc(b.tieuDe) + '"></div>' +
        (b.chuThich ? '<figcaption class="tt-cap">' + t(b.chuThich) + '</figcaption>' : '') + '</figure>' +
        (b.hook ? '<p class="tt-hook">' + t(b.hook) + '</p>' : '') +
        '<p class="tt-sum">' + t(b.tomTat) + '</p>';
      if (story && b.ketQua && b.ketQua.length) h += '<div class="tt-kq">' + b.ketQua.map(function (x) {
        var m = String(x).match(/^([^:]{2,30}):\s*(.+)$/);
        return '<div>' + (m ? '<span>' + esc(m[1]) + '</span><b>' + t(m[2]) + '</b>' : '<b>' + t(x) + '</b>') + '</div>';
      }).join('') + '</div>';
      if (story && b.loiHv) h += '<blockquote class="tt-quote"><p>' + t(b.loiHv) + '</p>' + (b.tenHv ? '<cite>— ' + t(b.tenHv) + '</cite>' : '') + '</blockquote>';
      h += '<div class="tt-body">' + than + '</div>';
      if (story && b.poster) h += '<figure class="tt-poster"><figcaption>' + T.poster + '</figcaption><img src="' + esc(anh(b.poster)) + '" alt="Poster ' + esc(b.tenHv || '') + '"></figure>';
      if (story && b.clip) h += '<div class="tt-clip">' + (b.anhClip ? '<a href="' + esc(b.clip) + '" target="_blank" rel="noopener"><img src="' + esc(anh(b.anhClip)) + '" alt="Clip"></a>' : '') +
        '<p><a class="tt-btn ghost" href="' + esc(b.clip) + '" target="_blank" rel="noopener">' + T.clip + '</a></p></div>';
      if (trust && b.linkSp) h += '<p><a class="tt-btn" href="' + esc(b.linkSp) + '">' + T.trustBtn + '</a></p>';
      h += hopKhaoSat() + nguon(b.nguon) +
        '<p class="tt-note">' + (trust ? T.noteTrust : T.note) + '</p>' +
        '<div class="tt-share"><b>' + T.share + '</b>' +
        '<a href="https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url) + '" target="_blank" rel="noopener">Facebook</a>' +
        '<a href="https://zalo.me/share?url=' + encodeURIComponent(url) + '" target="_blank" rel="noopener">Zalo</a>' +
        '<button type="button" id="ttCopy">' + T.copy + '</button></div>' +
        '<div class="tt-rel" id="ttRel"></div></article>';
      root.innerHTML = h;
      // nút đổi ngôn ngữ trỏ đúng bài bên kia
      var lg = document.querySelector('.tt-lang'); if (lg) lg.href = EN ? link(b.ma.replace(/-en$/, '')) : link(b.ma + '-en');
      window.scrollTo(0, 0);
      var cp = document.getElementById('ttCopy');
      cp.onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { cp.textContent = T.copied; }, function () { prompt(T.copyP, url); }); };
      layDS().then(function (ds) {
        var lq = ds.filter(function (x) { return x.ma !== b.ma; }).sort(function (x, y) { return (x.cm === b.cm ? 0 : 1) - (y.cm === b.cm ? 0 : 1); }).slice(0, 3);
        if (lq.length) document.getElementById('ttRel').innerHTML = '<h3>' + T.rel + '</h3><div class="tt-grid">' + lq.map(the).join('') + '</div>';
      }).catch(function () {});
    }).catch(loi);
  }

  function loi() { root.innerHTML = '<p class="tt-empty">' + T.loadErr + '</p>'; }
  function chay() {
    var cu = qs('bai');
    // link cũ dạng /tin-tuc/?bai=ma → đổi sang link mới /tin-tuc/ma/
    if (cu) { location.replace(link(EN && !laEN(cu) ? cu + '-en' : cu)); return; }
    var ma = maTuDuongDan();
    if (ma) baiView(ma); else dsView();
  }
  window.addEventListener('popstate', chay);
  chay();
})();
