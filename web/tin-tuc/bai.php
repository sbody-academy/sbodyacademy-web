<?php
/* SBODY – trang bài tự sinh từ Google Sheet (v4, 29/11/2026).
   .htaccess chuyển /tin-tuc/<ma>/ và /en/tin-tuc/<ma>/ về đây khi không có thư mục tĩnh cùng tên.
   File này chỉ thêm tiêu đề, mô tả và ảnh chia sẻ Facebook/Zalo (og:...) cho đúng bài,
   phần nội dung do tin-tuc.js vẽ. Không cần sửa file khi thêm bài mới. */
$lang = (isset($_GET['lang']) && $_GET['lang'] === 'en') ? 'en' : 'vi';
$slug = isset($_GET['ma']) ? strtolower($_GET['ma']) : '';
if (!preg_match('/^[a-z0-9-]{2,120}$/', $slug)) { http_response_code(404); $slug = ''; }
$ma = ($lang === 'en' && $slug !== '' && substr($slug, -3) !== '-en') ? $slug . '-en' : $slug;
$khung = __DIR__ . ($lang === 'en' ? '/../en/tin-tuc/index.html' : '/index.html');
$html = @file_get_contents($khung);
if ($html === false) { http_response_code(500); exit('Thiếu file index.html'); }

$API = 'https://script.google.com/macros/s/AKfycbz9vEetxlmO6kAsCz_HJ_MoV-kKUxlSJ0gN8VawODV-YT7mOEvnR6j8t_3qibkyF6hq/exec';
$bai = null;
if ($ma !== '') {
  $cacheFile = sys_get_temp_dir() . '/sbody-tt-' . md5($ma) . '.json';
  $raw = null;
  if (is_file($cacheFile) && time() - filemtime($cacheFile) < 300) $raw = @file_get_contents($cacheFile);
  if (!$raw) {
    $ctx = stream_context_create(['http' => ['timeout' => 6, 'follow_location' => 1], 'ssl' => ['verify_peer' => true]]);
    $raw = @file_get_contents($API . '?action=tintuc&bai=' . rawurlencode($ma), false, $ctx);
    if ($raw) @file_put_contents($cacheFile, $raw);
  }
  $d = $raw ? json_decode($raw, true) : null;
  if ($d && (!isset($d['ok']) || $d['ok'] !== false) && !empty($d['bai']['ma'])) $bai = $d['bai'];
}
function e($s) { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); }
if ($bai) {
  $site = 'https://sbodyacademy.com';
  $url = $site . ($lang === 'en' ? '/en/tin-tuc/' . preg_replace('/-en$/', '', $ma) . '/' : '/tin-tuc/' . $ma . '/');
  $img = isset($bai['anh']) ? trim($bai['anh']) : '';
  if (preg_match('#drive\.google\.com/(?:file/d/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{20,})#', $img, $m)) $img = 'https://lh3.googleusercontent.com/d/' . $m[1];
  elseif ($img !== '' && $img[0] === '/') $img = $site . $img;
  $tieuDe = e($bai['tieuDe'] . ' | SBODY Academy');
  $moTa = e(isset($bai['tomTat']) ? $bai['tomTat'] : '');
  $html = preg_replace('#<title>.*?</title>#s', '<title>' . $tieuDe . '</title>', $html, 1);
  $html = preg_replace('#<meta name="description" content="[^"]*">#', '<meta name="description" content="' . $moTa . '">', $html, 1);
  $html = preg_replace('#<meta property="og:title" content="[^"]*">#', '<meta property="og:title" content="' . e($bai['tieuDe']) . '">', $html, 1);
  $html = preg_replace('#<meta property="og:description" content="[^"]*">#', '<meta property="og:description" content="' . $moTa . '">', $html, 1);
  if ($img !== '') $html = preg_replace('#<meta property="og:image" content="[^"]*">#', '<meta property="og:image" content="' . e($img) . '">', $html, 1);
  $html = str_replace('<meta property="og:type" content="website">', '<meta property="og:type" content="article">', $html);
  $html = preg_replace('#<link rel="canonical" href="[^"]*">#', '<link rel="canonical" href="' . e($url) . '">', $html, 1);
} else {
  http_response_code(404);
  $html = str_replace('<head>', "<head>\n<meta name=\"robots\" content=\"noindex\">", $html);
}
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
echo $html;
