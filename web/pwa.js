/* SBODY Academy – cài web thành app (PWA)
   - Đăng ký service worker (/sw.js)
   - Hiện thanh gợi ý "Cài app SBODY" trên điện thoại (ẩn 14 ngày khi khách bấm ×)
   - Android/Chrome: bấm "Cài ngay" là hiện hộp cài đặt của điện thoại
   - iPhone: mở trang hướng dẫn /cai-app/
   - Mọi nút/link có thuộc tính data-cai-app đều gọi chức năng cài app
*/
(function () {
  'use strict';
  var EN = /^\/en(\/|$)/.test(location.pathname) || document.documentElement.lang === 'en';
  var T = EN ? {
    t: 'Install the SBODY app', s: 'Open the survey and student area in one\u00a0tap.',
    go: 'Install', how: 'How to', x: 'Close',
    inapp: 'You are inside Zalo/Facebook. Open this page in Safari or Chrome to install the\u00a0app.'
  } : {
    t: 'Cài app SBODY lên điện thoại', s: 'Mở nhanh khảo sát, Khu học viên chỉ với 1\u00a0chạm.',
    go: 'Cài ngay', how: 'Xem cách', x: 'Đóng',
    inapp: 'Bạn đang mở trong Zalo/Facebook. Hãy mở bằng Safari hoặc Chrome để cài\u00a0app.'
  };
  var GUIDE = (EN ? '/en' : '') + '/cai-app/';

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(function () {});
    });
  }

  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  if (standalone) { document.documentElement.classList.add('is-app'); return; }

  var ua = navigator.userAgent || '';
  var ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var android = /android/i.test(ua);
  var inapp = /FBAN|FBAV|FB_IAB|FBIOS|Instagram|Zalo|Line\/|TikTok|musical_ly|Messenger/i.test(ua);
  var deferred = null, bar = null;

  function store(k, v) { try { v === undefined ? __memS.removeItem(k) : __memS.setItem(k, v); } catch (e) {} }
  function read(k) { try { return __memS.getItem(k); } catch (e) { return null; } }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferred = e;
    document.documentElement.classList.add('can-install');
    window.dispatchEvent(new Event('sb:caiapp'));
  });
  window.addEventListener('appinstalled', function () { hide(); store('sb_app_ok', '1'); });

  window.sbodyCanInstall = function () { return !!deferred; };
  window.sbodyCaiApp = function () {
    if (deferred) {
      var d = deferred; deferred = null;
      d.prompt();
      (d.userChoice || Promise.resolve()).then(function () { hide(); });
      return;
    }
    location.href = GUIDE + (ios ? '#iphone' : android ? '#android' : '');
  };
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest && e.target.closest('[data-cai-app]');
    if (t) { e.preventDefault(); window.sbodyCaiApp(); }
  });

  function quiet() {
    if (!(ios || android)) return true;
    // 25/11: không hiện thanh cài app khi mở link từ Messenger/Zalo/Facebook... (khách chỉ cần làm khảo sát)
    if (inapp) return true;
    if (read('sb_app_ok')) return true;
    var last = +read('sb_app_an') || 0;
    if (Date.now() - last < 14 * 864e5) return true;
    var p = location.pathname + location.hash;
    return /quan-tri|cai-app|nhat-ky|coach|chia-se|khao-sat|ket-qua|diem|dat-lich|dang-ky|thanh-toan/.test(p);
  }
  function hide() { if (bar) { bar.remove(); bar = null; } }

  function show() {
    if (bar || quiet()) return;
    var css = document.createElement('style');
    css.textContent =
      '.sb-app{position:fixed;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:99990;' +
      'background:#2C4A3E;color:#fff;border-radius:18px;box-shadow:0 10px 30px rgba(0,0,0,.28);padding:14px 14px 14px 12px;' +
      'display:flex;gap:12px;align-items:center;font-family:Montserrat,system-ui,-apple-system,sans-serif;max-width:560px;margin:0 auto;animation:sbUp .35s ease}' +
      '@keyframes sbUp{from{transform:translateY(120%)}to{transform:none}}' +
      '.sb-app img{width:52px;height:52px;border-radius:12px;flex:none;border:2px solid #E9CF8A}' +
      '.sb-app .tx{flex:1;min-width:0}.sb-app b{display:block;font-size:17px;line-height:1.25;color:#F3DFA2}' +
      '.sb-app span{display:block;font-size:14px;line-height:1.35;margin-top:3px;color:#E8F0EA}' +
      '.sb-app .go{flex:none;background:#E9CF8A;color:#1F3B2D;font-weight:800;font-size:16px;border:0;border-radius:12px;padding:12px 14px;cursor:pointer;white-space:nowrap}' +
      '.sb-app .x{position:absolute;top:-12px;right:4px;width:32px;height:32px;border-radius:50%;border:2px solid #fff;background:#1F3B2D;color:#fff;font-size:18px;line-height:26px;cursor:pointer;padding:0}';
    document.head.appendChild(css);
    bar = document.createElement('div');
    bar.className = 'sb-app'; bar.setAttribute('role', 'dialog'); bar.setAttribute('aria-label', T.t);
    bar.innerHTML = '<img src="/assets/app/icon-192.png" alt="">' +
      '<div class="tx"><b>' + T.t + '</b><span>' + (inapp ? T.inapp : T.s) + '</span></div>' +
      '<button type="button" class="go">' + (inapp || (!deferred && ios) ? T.how : T.go) + '</button>' +
      '<button type="button" class="x" aria-label="' + T.x + '">×</button>';
    bar.querySelector('.go').addEventListener('click', function () { window.sbodyCaiApp(); });
    bar.querySelector('.x').addEventListener('click', function () { store('sb_app_an', String(Date.now())); hide(); });
    document.body.appendChild(bar);
  }

  // Hiện sau 8 giây, để khách xem nội dung trước
  window.addEventListener('load', function () { setTimeout(show, 8000); });
})();
