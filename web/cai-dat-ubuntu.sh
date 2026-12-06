#!/usr/bin/env bash
# SBODY – Gói tổng 26/11 – cài website lên Ubuntu (Apache/PHP)
# Cách chạy:  sudo bash cai-dat-ubuntu.sh /duong/dan/public_html
# Script: (1) sao lưu public_html hiện tại, (2) chép bản mới đè lên,
# GIỮ NGUYÊN config.js, en/config.js, p/, api/ trên máy chủ, KHÔNG xoá file nào.
set -euo pipefail
WEB="${1:-}"
[ -z "$WEB" ] && { echo "Cần đường dẫn public_html. Ví dụ: sudo bash $0 /var/www/sbodyacademy.com/public_html"; exit 1; }
[ -d "$WEB" ] || { echo "Không thấy thư mục $WEB"; exit 1; }
HERE="$(cd "$(dirname "$0")" && pwd)"
SRC="$HERE/1-website/public_html"
command -v rsync >/dev/null || apt-get install -y rsync
TS=$(date +%Y%m%d_%H%M%S); BK="/root/sbody_sao_luu_$TS.tar.gz"
echo "1) Sao lưu $WEB -> $BK"; tar -czf "$BK" -C "$(dirname "$WEB")" "$(basename "$WEB")"
echo "2) Chép bản mới (giữ config.js, en/config.js, p/, api/)"
rsync -a --exclude 'config.js' --exclude 'en/config.js' --exclude '/p/' --exclude '/api/' "$SRC/" "$WEB/"
OWNER=$(stat -c '%U:%G' "$WEB"); chown -R "$OWNER" "$WEB"
find "$WEB" -type d -exec chmod 755 {} \; ; find "$WEB" -type f -exec chmod 644 {} \;
echo "3) Bật module Apache cần cho .htaccess"
if command -v a2enmod >/dev/null; then a2enmod -q rewrite headers expires mime >/dev/null || true; systemctl reload apache2 || true; fi
echo "4) Kiểm tra nhanh"
for f in index.html app.js en/app.js sw.js manifest.webmanifest tin-tuc/index.html ky-kinh/index.html quan-tri-ky-kinh/index.html doc-sach/index.html; do
  [ -f "$WEB/$f" ] && echo "  OK  $f" || echo "  THIẾU $f"; done
[ -f "$WEB/config.js" ] && echo "  OK  config.js vẫn giữ nguyên" || echo "  CHÚ Ý: chưa có config.js trên máy chủ"
grep -q '0985 851 885' "$WEB/app.js" && echo "  OK  hotline 0985 851 885"
echo "XONG. Bản sao lưu: $BK  – Nhớ Purge Everything trên Cloudflare."
echo "Muốn quay lại bản cũ: tar -xzf $BK -C $(dirname "$WEB")"
