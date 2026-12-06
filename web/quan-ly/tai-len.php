<?php
/* SBODY – cổng tải nội dung lên website (v4, 29/11/2026).
   Dùng để trợ lý của TS. Hương tự đưa ảnh, clip, trang bài và trang bản tin đã được TS duyệt lên máy chủ.
   An toàn:
   - Bắt buộc có khoá bí mật (header X-SBODY-Key). Khoá nằm trong file sbody-khoa-tai-len.txt đặt NGOÀI thư mục web
     (thư mục cha của thư mục gốc website). Không có file khoá thì cổng tự khoá.
   - Chỉ ghi vào: tin-tuc/, en/tin-tuc/, ban-tin/, en/ban-tin/, assets/img/.
   - Chỉ nhận ảnh, clip, phụ đề, pdf, font, html, css. Không nhận .php, .js, .htaccess, .svg hay file chạy được.
   - Không ghi đè được tin-tuc.js, bai.php, .htaccess, index.html gốc của mục Tin tức.
   - File cũ bị ghi đè được lưu bản sao ngoài thư mục web (sbody-luu-cu/), mọi lần tải đều ghi nhật ký (sbody-tai-len.log). */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');
function tra($ok, $x = []) { echo json_encode(array_merge(['ok' => $ok], $x), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit; }

$GOC = rtrim(realpath(isset($_SERVER['DOCUMENT_ROOT']) && $_SERVER['DOCUMENT_ROOT'] ? $_SERVER['DOCUMENT_ROOT'] : dirname(__DIR__)), '/');
$NGOAI = dirname($GOC);
$fileKhoa = $NGOAI . '/sbody-khoa-tai-len.txt';
$khoa = is_file($fileKhoa) ? trim(file_get_contents($fileKhoa)) : trim((string)getenv('SBODY_UPLOAD_KEY'));
if (strlen($khoa) < 32) { http_response_code(503); tra(false, ['loi' => 'Cổng đang khoá: chưa có file khoá (ít nhất 32 ký tự).']); }
$gui = isset($_SERVER['HTTP_X_SBODY_KEY']) ? trim($_SERVER['HTTP_X_SBODY_KEY']) : '';
if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !hash_equals($khoa, $gui)) { sleep(2); http_response_code(403); tra(false, ['loi' => 'Không có quyền.']); }

$THU_MUC = ['tin-tuc/', 'en/tin-tuc/', 'ban-tin/', 'en/ban-tin/', 'assets/img/'];
$DUOI = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif', 'mp4', 'webm', 'vtt', 'srt', 'pdf', 'woff', 'woff2', 'html', 'css', 'txt'];
$CAM = ['tin-tuc/tin-tuc.js', 'tin-tuc/bai.php', 'tin-tuc/index.html', 'en/tin-tuc/index.html', 'tin-tuc/tin-tuc.css'];
$TOI_DA = 400 * 1024 * 1024; // 400 MB mỗi file

function kiemDuongDan($p, $THU_MUC, $DUOI, $CAM, $choThuMuc = false) {
  $p = ltrim(str_replace('\\', '/', (string)$p), '/');
  if ($p === '' || strpos($p, '..') !== false || preg_match('#//|[^a-zA-Z0-9._/-]#', $p)) return null;
  $hop = false; foreach ($THU_MUC as $t) if (strpos($p, $t) === 0) $hop = true;
  if (!$hop) return null;
  if ($choThuMuc) return rtrim($p, '/') . '/';
  $ten = basename($p);
  if ($ten[0] === '.' || in_array($p, $CAM, true)) return null;
  $duoi = strtolower(pathinfo($ten, PATHINFO_EXTENSION));
  if (!in_array($duoi, $DUOI, true)) return null;
  if (preg_match('/\.(php\d?|phtml|phar|cgi|pl|py|sh|js|htaccess|svg)(\.|$)/i', $ten)) return null;
  // trang .html chỉ đặt trong thư mục con của bài / bản tin, không đặt ngay ở gốc mục
  if (in_array($duoi, ['html'], true) && substr_count($p, '/') < (strpos($p, 'en/') === 0 ? 3 : 2)) return null;
  return $p;
}
function ghiLog($NGOAI, $s) { @file_put_contents($NGOAI . '/sbody-tai-len.log', date('c') . ' ' . $_SERVER['REMOTE_ADDR'] . ' ' . $s . "\n", FILE_APPEND); }

if (empty($_POST) && isset($_SERVER['CONTENT_LENGTH']) && (int)$_SERVER['CONTENT_LENGTH'] > 0) tra(false, ['loi' => 'Phần tải lên vượt post_max_size của máy chủ.']);
$viec = isset($_POST['viec']) ? $_POST['viec'] : '';

if ($viec === 'thong-tin') {
  tra(true, ['php' => PHP_VERSION, 'upload_max_filesize' => ini_get('upload_max_filesize'), 'post_max_size' => ini_get('post_max_size'),
    'thu_muc' => $THU_MUC, 'ghi_duoc' => array_values(array_filter($THU_MUC, function ($t) use ($GOC) { $d = $GOC . '/' . $t; return is_dir($d) ? is_writable($d) : is_writable(dirname($d)); }))]);
}

if ($viec === 'danh-sach') {
  $p = kiemDuongDan(isset($_POST['duong_dan']) ? $_POST['duong_dan'] : '', $THU_MUC, $DUOI, $CAM, true);
  if (!$p) tra(false, ['loi' => 'Đường dẫn không hợp lệ.']);
  $d = $GOC . '/' . $p; $ds = [];
  if (is_dir($d)) foreach (scandir($d) as $f) { if ($f[0] === '.') continue; $ds[] = ['ten' => $f, 'thu_muc' => is_dir("$d/$f"), 'kb' => is_file("$d/$f") ? round(filesize("$d/$f") / 1024) : null, 'sua' => date('c', filemtime("$d/$f"))]; }
  tra(true, ['duong_dan' => $p, 'file' => $ds]);
}

if ($viec === 'tai-len') {
  $p = kiemDuongDan(isset($_POST['duong_dan']) ? $_POST['duong_dan'] : '', $THU_MUC, $DUOI, $CAM);
  if (!$p) tra(false, ['loi' => 'Đường dẫn hoặc loại file không được phép.']);
  if (empty($_FILES['phan']) || $_FILES['phan']['error'] !== UPLOAD_ERR_OK) tra(false, ['loi' => 'Không nhận được dữ liệu (mã lỗi ' . (isset($_FILES['phan']) ? $_FILES['phan']['error'] : '-') . ').']);
  $vt = isset($_POST['vi_tri']) ? (int)$_POST['vi_tri'] : 0;   // tải từng phần: vị trí byte bắt đầu
  $xong = !empty($_POST['xong']);
  $dich = $GOC . '/' . $p; $tam = $dich . '.dang-tai';
  if (!is_dir(dirname($dich)) && !@mkdir(dirname($dich), 0755, true)) tra(false, ['loi' => 'Không tạo được thư mục.']);
  if ($vt === 0) @unlink($tam);
  $daCo = is_file($tam) ? filesize($tam) : 0;
  if ($daCo !== $vt) tra(false, ['loi' => 'Sai vị trí phần.', 'da_co' => $daCo]);
  if ($daCo + $_FILES['phan']['size'] > $TOI_DA) { @unlink($tam); tra(false, ['loi' => 'File quá lớn.']); }
  $vao = fopen($_FILES['phan']['tmp_name'], 'rb'); $ra = fopen($tam, 'ab');
  stream_copy_to_stream($vao, $ra); fclose($vao); fclose($ra);
  if (!$xong) tra(true, ['da_co' => filesize($tam)]);
  if (isset($_POST['sha256']) && hash_file('sha256', $tam) !== strtolower($_POST['sha256'])) { @unlink($tam); tra(false, ['loi' => 'Sai mã kiểm tra, file bị lỗi khi tải.']); }
  if (is_file($dich)) { $bk = $NGOAI . '/sbody-luu-cu/' . date('Ymd-His') . '/' . $p; @mkdir(dirname($bk), 0700, true); @copy($dich, $bk); }
  rename($tam, $dich); @chmod($dich, 0644);
  ghiLog($NGOAI, 'TAI ' . $p . ' ' . filesize($dich));
  tra(true, ['duong_dan' => '/' . $p, 'kb' => round(filesize($dich) / 1024)]);
}

if ($viec === 'xoa') {
  $p = kiemDuongDan(isset($_POST['duong_dan']) ? $_POST['duong_dan'] : '', $THU_MUC, $DUOI, $CAM);
  if (!$p || !is_file($GOC . '/' . $p)) tra(false, ['loi' => 'Không có file này.']);
  $bk = $NGOAI . '/sbody-luu-cu/' . date('Ymd-His') . '/' . $p; @mkdir(dirname($bk), 0700, true); @copy($GOC . '/' . $p, $bk);
  unlink($GOC . '/' . $p); ghiLog($NGOAI, 'XOA ' . $p);
  tra(true, ['da_xoa' => '/' . $p]);
}

tra(false, ['loi' => 'Việc không hợp lệ.']);
