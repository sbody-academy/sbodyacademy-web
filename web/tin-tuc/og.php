<?php
/* SBODY 03/12 - Anh bia khi chia se link bai Tin tuc (Zalo, Facebook, Messenger).
   Doc ma bai tu ?bai=..., hoi Apps Script (link doc tu /config.js), roi chen the og:* vao index.html.
   Khong luu link Apps Script trong file nay. Loi bat ky -> tra index.html nhu cu. */
if (!isset($EN)) $EN = false;
if (!isset($TPL)) $TPL = __DIR__ . '/index.html';
header('Content-Type: text/html; charset=utf-8');
$html = @file_get_contents($TPL);
if ($html === false) { http_response_code(500); exit('Thieu index.html'); }
$SITE = 'https://sbodyacademy.com';
$ROOT = rtrim($_SERVER['DOCUMENT_ROOT'] ?? dirname(__DIR__), '/');
$LOGO = $SITE . '/assets/img/logo-gold-sq.png';
$base = $SITE . ($EN ? '/en/tin-tuc/' : '/tin-tuc/');
function sb_e($s) { return htmlspecialchars((string)$s, ENT_QUOTES | ENT_HTML5, 'UTF-8'); }
function sb_cat($s, $n) { $s = trim(preg_replace('/\s+/u', ' ', strip_tags((string)$s))); return mb_strlen($s, 'UTF-8') > $n ? rtrim(mb_substr($s, 0, $n - 1, 'UTF-8')) . '…' : $s; }
function sb_api_url($ROOT) {
  $c = @file_get_contents($ROOT . '/config.js'); if (!$c) return '';
  return preg_match('/SB_SHEET_URL\s*=\s*["\']([^"\']+)["\']/', $c, $m) ? $m[1] : '';
}
function sb_lay($url) {
  if (function_exists('curl_init')) {
    $ch = curl_init($url);
    curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 5, CURLOPT_CONNECTTIMEOUT => 3, CURLOPT_TIMEOUT => 4, CURLOPT_USERAGENT => 'SBODY-og']);
    $r = curl_exec($ch); curl_close($ch); return $r === false ? '' : $r;
  }
  $ctx = stream_context_create(['http' => ['timeout' => 4, 'follow_location' => 1]]);
  return (string)@file_get_contents($url, false, $ctx);
}
function sb_bai($ma, $EN, $ROOT) {
  $dir = __DIR__ . '/du-lieu-og';
  if (!is_dir($dir) || !is_writable($dir)) $dir = sys_get_temp_dir();
  $f = $dir . '/og-' . ($EN ? 'en-' : 'vi-') . md5($ma) . '.json';
  if (is_file($f) && time() - filemtime($f) < 600) { $j = json_decode(@file_get_contents($f), true); if (is_array($j)) return $j; }
  $api = sb_api_url($ROOT); if (!$api) return null;
  $raw = sb_lay($api . (strpos($api, '?') === false ? '?' : '&') . 'action=tintuc&bai=' . rawurlencode($ma) . ($EN ? '&lang=en' : ''));
  $j = json_decode($raw, true);
  if (!is_array($j) || empty($j['ok']) || empty($j['bai'])) return null;
  $b = $j['bai']; $out = ['ma' => (string)($b['ma'] ?? $ma), 'tieuDe' => (string)($b['tieuDe'] ?? ''), 'tomTat' => (string)($b['tomTat'] ?? ''), 'anh' => (string)($b['anh'] ?? '')];
  @file_put_contents($f, json_encode($out, JSON_UNESCAPED_UNICODE));
  return $out;
}
function sb_anh($b, $ma, $EN, $SITE, $ROOT, $LOGO) {
  $goc = preg_replace('/-en$/', '', $ma);
  foreach ([$EN ? 'og-en.jpg' : 'og-vi.jpg', 'og-vi.jpg'] as $t) {
    if (is_file($ROOT . '/tin-tuc/' . $goc . '/anh/' . $t)) return $SITE . '/tin-tuc/' . $goc . '/anh/' . $t;
  }
  $a = trim($b['anh'] ?? '');
  if ($a === '') return $LOGO;
  if (preg_match('#^https?://#i', $a)) return $a;
  if ($a[0] === '/') return $SITE . $a;
  if (preg_match('/^kq-[a-z0-9-]+$/i', $a)) return $SITE . '/assets/img/' . $a . '.webp';
  return $SITE . '/' . ltrim($a, '/');
}
$ma = isset($_GET['bai']) ? strtolower(trim((string)$_GET['bai'])) : '';
$b = null;
if ($ma !== '' && preg_match('/^[a-z0-9-]{2,90}$/', $ma)) { try { $b = sb_bai($ma, $EN, $ROOT); } catch (Throwable $e) { $b = null; } }
if ($b && $b['tieuDe'] !== '') {
  $tieu = sb_cat($b['tieuDe'], 120);
  $mo = sb_cat($b['tomTat'] !== '' ? $b['tomTat'] : $tieu, 200);
  $img = sb_anh($b, $ma, $EN, $SITE, $ROOT, $LOGO);
  $url = $base . '?bai=' . rawurlencode($ma);
  $type = 'article';
} else {
  $tieu = $EN ? 'SBODY Academy News – Healthy & Beautiful from the Root' : 'Tin tức SBODY Academy – Kiến thức khoẻ đẹp từ gốc';
  $mo = $EN ? 'Healthy-from-the-root knowledge, SBODY learner stories and products recommended by SBODY Trust.' : 'Kiến thức khoẻ đẹp từ gốc, câu chuyện học viên SBODY và sản phẩm SBODY Trust giới thiệu.';
  $img = $LOGO; $url = $base; $type = 'website';
}
$html = preg_replace(['#<title>.*?</title>#is', '#<meta\s+(?:name|property)=["\'](?:description|og:[a-z:_]+|twitter:[a-z:_]+)["\'][^>]*>\s*#i', '#<link\s+rel=["\']canonical["\'][^>]*>\s*#i'], '', $html);
$the = "<title>" . sb_e($tieu) . " | SBODY Academy</title>\n"
  . '<meta name="description" content="' . sb_e($mo) . "\">\n"
  . '<meta property="og:site_name" content="SBODY Academy">' . "\n"
  . '<meta property="og:type" content="' . $type . "\">\n"
  . '<meta property="og:locale" content="' . ($EN ? 'en_US' : 'vi_VN') . "\">\n"
  . '<meta property="og:title" content="' . sb_e($tieu) . "\">\n"
  . '<meta property="og:description" content="' . sb_e($mo) . "\">\n"
  . '<meta property="og:url" content="' . sb_e($url) . "\">\n"
  . '<meta property="og:image" content="' . sb_e($img) . "\">\n"
  . '<meta property="og:image:secure_url" content="' . sb_e($img) . "\">\n"
  . '<meta property="og:image:alt" content="' . sb_e($tieu) . "\">\n"
  . '<meta name="twitter:card" content="summary_large_image">' . "\n"
  . '<meta name="twitter:title" content="' . sb_e($tieu) . "\">\n"
  . '<meta name="twitter:description" content="' . sb_e($mo) . "\">\n"
  . '<meta name="twitter:image" content="' . sb_e($img) . "\">\n"
  . '<link rel="canonical" href="' . sb_e($url) . "\">\n";
$html = preg_replace('#<head([^>]*)>#i', '<head$1>' . "\n" . str_replace(['\\', '$'], ['\\\\', '\\$'], $the), $html, 1);
header('Cache-Control: public, max-age=300');
echo $html;
