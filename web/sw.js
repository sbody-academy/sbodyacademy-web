/* SBODY Academy – service worker (PWA)
   Chỉ làm 1 việc: khi mất mạng, hiện trang offline.html thay vì trang lỗi.
   KHÔNG lưu đệm (cache) trang web, dữ liệu học viên hay API: web luôn lấy bản mới nhất từ máy chủ. */
const VER = 'sbody-pwa-v1';
const KEEP = ['/offline.html', '/assets/app/icon-192.png', '/assets/app/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VER).then(c => c.addAll(KEEP)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('sbody-pwa-') && k !== VER).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || r.mode !== 'navigate') return;          // chỉ xử lý mở trang
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  if (/^\/(api|p|quan-tri|en\/quan-tri)(\/|$)/.test(u.pathname)) return; // không đụng tới API, quản trị
  e.respondWith(fetch(r).catch(() => caches.match('/offline.html')));
});
