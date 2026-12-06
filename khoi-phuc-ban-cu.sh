#!/usr/bin/env bash
# Chay tren may chu khi can tra web ve ban sao luu gan nhat (hoac ban chi dinh).
# Cach dung: bash khoi-phuc-ban-cu.sh /duong/dan/thu-muc-web [ten-file.tgz]
set -euo pipefail
WEB="${1:?Can duong dan thu muc web}"
FILE="${2:-$(ls -1t ~/sbody-sao-luu/*.tgz | head -n1)}"
echo "Khoi phuc tu: $FILE"
tar -xzf "$FILE" -C "$WEB"
echo "Xong. Nho xoa bo nho dem Cloudflare neu trang chua doi."
