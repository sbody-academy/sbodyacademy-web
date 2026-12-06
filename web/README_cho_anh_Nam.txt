SBODY – GÓI TỔNG 26/11 (UBUNTU) – TẢI LÊN 1 LẦN
=================================================
Gói này gộp TẤT CẢ các bản cập nhật từ 21/11 đến 26/11. Anh không cần cài lại từng gói nhỏ.
Gói KHÔNG có: config.js, en/config.js, thư mục p/, thư mục api/, khoá AI, mật khẩu.
Những thứ đó anh giữ nguyên như đang chạy trên máy chủ.

ĐÃ GỘP TRONG GÓI
- Website nền 23/11 + Nhật ký 21 ngày trong Khu học viên
- Gắn người dưới mã 99 ngày (22/11), phân quyền nhân viên, link nhân viên, giao khách
- Khảo sát mới 24/11 + sửa 3 lỗi 25/11 + sửa dịch tiếng Anh (câu Sex/Male)
- Đổi tên trụ B "Thói quen dinh dưỡng điều độ", gọi khách đủ họ tên
- Nhật ký hằng ngày 25/11 (bản app.js dành cho site đã có nhật ký)
- Admin xem đủ phiếu, số đo; mốc thời gian, người điền, ngày điền (26/11)
- Email báo cáo nhóm quản trị; chốt khách qua email; email mời Đại sứ
- Lịch TS. Thu Hương (nhắc 6h sáng); TS. NTH không nhận khách; Mr Hoàng vào vòng chia khách
- Hotline thứ 5: 0985 851 885 (chân trang VI + EN)
- Trang Tin tức /tin-tuc/ + Bản tin tự động, sitemap.xml mới
- Kỳ kinh gói dài: /ky-kinh/ (học viên) + /quan-tri-ky-kinh/ (quản trị) – đã sửa lỗi hiện "Vàng Vàng A"
- Đọc sách bản điện thoại /doc-sach/ (phần api/sach trên máy chủ giữ nguyên)
- PWA: cài app trên iPhone/Android (sw.js, manifest, /cai-app/, offline.html, icon)
- Coach AI bản mới nhất: SBODY Care, AI Coach thể lực, phân nhóm bài tập, nối Google Sheet

CẤU TRÚC
  cai-dat-ubuntu.sh            script cài website (có sao lưu, không xoá file)
  1-website/public_html/       toàn bộ website (đã có .htaccess)
  2-apps-script/               Code.gs + KyKinh.gs + KyKinh_ThucDon.gs
  3-coach-ai/                  Coach AI + script cài dịch vụ + mẫu .env + cấu hình Apache

BƯỚC 1 – WEBSITE (khoảng 5 phút)
  1. Đưa file ZIP lên máy chủ rồi giải nén:
       sudo apt install -y unzip && unzip SBODY_Goi_Tong_26-11_Ubuntu.zip && cd SBODY_Goi_Tong_26-11_Ubuntu
  2. Chạy (thay đường dẫn public_html thật):
       sudo bash cai-dat-ubuntu.sh /var/www/sbodyacademy.com/public_html
     Script tự sao lưu toàn bộ public_html cũ vào /root/sbody_sao_luu_<ngày giờ>.tar.gz,
     chép bản mới đè lên, giữ nguyên config.js, en/config.js, p/, api/.
  3. Cloudflare: Caching > Configuration > Purge Everything.

BƯỚC 2 – GOOGLE APPS SCRIPT (khoảng 10 phút)
  Mở Google Sheet SBODY > Tiện ích mở rộng > Apps Script:
  1. Thay toàn bộ Code.gs bằng 2-apps-script/Code.gs (bản này đã gộp nhật ký hằng ngày,
     tin tức/bản tin, lịch TS, hotline 0985, mốc thời gian, chốt khách).
     Nếu Sheet CHƯA từng cài Nhật ký hằng ngày 25/11 thì dùng 2-apps-script/neu-Sheet-chua-cai-Nhat-ky/Code.gs.
  2. Thêm (hoặc thay) 2 tệp KyKinh.gs và KyKinh_ThucDon.gs.
  3. Lưu, rồi chạy lần lượt (chọn tên hàm ở thanh trên, bấm Chạy, cấp quyền nếu hỏi):
       caiNhatKyHangNgay  – nếu chưa chạy bao giờ
       Menu SBODY trên Sheet: "1. Cài đặt lần đầu" (tạo các tab còn thiếu, không xoá dữ liệu cũ)
       Menu SBODY: "Bản tin – Cài đặt trang Bản tin và lịch gửi"
       Menu SBODY: "Tin tức – Cài đặt trang Tin tức"
       Menu SBODY: "Lịch TS. Thu Hương – Đưa lịch tham vấn vào lịch"
       Menu "SBODY Kỳ kinh": "Cài đặt (tạo thẻ, dòng Cài đặt, lịch chạy)"
       suaSoDoHocVien    – sửa cột số đo cũ
  4. Triển khai > Quản lý bản triển khai > Sửa (bút chì) > Phiên bản mới > Triển khai.
     GIỮ NGUYÊN link /exec cũ (không tạo bản triển khai mới) để config.js không phải đổi.

BƯỚC 3 – COACH AI (khoảng 10 phút, nếu anh chạy Coach AI trên cùng máy Ubuntu)
  1. sudo bash 3-coach-ai/cai-coach-ai.sh
     Lần đầu script tạo /opt/sbody-coach-ai/.env từ mẫu: anh điền GEMINI_API_KEY, KHO_KY,
     COACHES_JSON, SHEET_URL (link /exec), COACH_KEY (giống tab Cài đặt trong Sheet).
     Rồi: sudo systemctl restart sbody-coach-ai
  2. Nếu Coach AI đang chạy rồi: script chỉ chép mã mới, giữ .env, kho/, kho_anh/.
  3. Tên miền coach.sbodyacademy.com: chép 3-coach-ai/apache-coach.sbodyacademy.com.conf
     vào /etc/apache2/sites-available/, rồi:
       sudo a2enmod proxy proxy_http headers && sudo a2ensite apache-coach.sbodyacademy.com && sudo systemctl reload apache2
  4. Kiểm tra: curl https://coach.sbodyacademy.com/api/ping
  Xem thêm: 3-coach-ai/Huong-dan-Coach-the-luc-tai-va-phan-nhom-bai.pdf

KIỂM TRA SAU KHI CÀI (trên điện thoại, cửa sổ ẩn danh)
  [ ] Trang chủ mở bình thường, chân trang có 5 số hotline (có 0985 851 885)
  [ ] Menu có mục "Tin tức", mở /tin-tuc/ thấy bài
  [ ] Làm thử 1 phiếu khảo sát, nhận email kết quả, Sheet có dòng mới
  [ ] /hoc-vien/ đăng nhập bằng số điện thoại + mã thành viên, thấy Nhật ký
  [ ] /quan-tri/ thấy đủ phiếu, số đo, mốc thời gian, người điền
  [ ] /ky-kinh/ mở phiếu 15 câu; /quan-tri-ky-kinh/ hiện "Vàng A" (không lặp chữ)
  [ ] /doc-sach/ mở sách bằng số điện thoại
  [ ] /cai-app/ hiện hướng dẫn cài app; Chrome Android có nút cài
  [ ] /en/ bản tiếng Anh hoạt động
  [ ] Coach AI: https://coach.sbodyacademy.com mở được, đăng nhập quản lý được

QUAY LẠI BẢN CŨ NẾU CẦN
  sudo tar -xzf /root/sbody_sao_luu_<ngày giờ>.tar.gz -C /var/www/sbodyacademy.com/
  Apps Script: Triển khai > Quản lý bản triển khai > chọn lại phiên bản trước.

Lưu ý: không xoá dữ liệu trong Google Sheet. Mọi thao tác cài đặt chỉ thêm tab/cột còn thiếu.
