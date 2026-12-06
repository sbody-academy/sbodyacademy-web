/* SBODY – Quản trị kế hoạch kỳ kinh (SBODY Care, Coach thể lực, Quản lý tổng) */
(function () {
  'use strict';
  var API = window.SB_SHEET_URL || '';
  var KEY = 'sb_admkey';
  var app = document.getElementById('app');
  var BUA = ['Sáng', 'Phụ sáng', 'Trưa', 'Xế', 'Tối'];
  var key = '', ds = null, cur = null;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function post(o) {
    if (!API) return Promise.reject(new Error('Website chưa nối Google Sheet.'));
    o.key = key;
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(o) })
      .then(function (r) { return r.json(); })
      .then(function (r) { if (!r || r.ok === false || r.error) throw new Error((r && r.error) || 'Có lỗi, vui lòng thử lại.'); return r; });
  }
  function bind(id, f) { var el = document.getElementById(id); if (el) el.onclick = f; }
  function luongPill(l) { return '<span class="kk-pill ' + esc(l || 'x') + '">' + esc(l || '–') + '</span>'; }
  function stPill(s) { var c = /Đã duyệt|Đã gửi|đã gọi/.test(s) ? 'Xanh' : /Đỏ/.test(s) ? 'Đỏ' : /Chờ/.test(s) ? 'Vàng' : 'x'; return '<span class="kk-pill ' + c + '">' + esc(s || '–') + '</span>'; }

  function vLogin(msg) {
    app.innerHTML = '<h1>Quản trị kỳ kinh</h1><p class="kk-muted">Dành cho SBODY Care, Coach thể lực và Quản lý&nbsp;tổng.</p>' +
      '<div class="kk-card"><label class="kk-l" for="k">Mã đăng nhập nhân viên</label><input id="k" type="password" autocomplete="off">' +
      (msg ? '<p class="kk-err">' + esc(msg) + '</p>' : '') + '<button class="kk-btn full" id="go">Đăng nhập</button></div>';
    bind('go', function () { key = document.getElementById('k').value.trim(); if (!key) return vLogin('Vui lòng nhập mã.'); try { sessionStorage.setItem(KEY, key); } catch (e) {} load(); });
  }
  function load(note) {
    app.innerHTML = '<p class="kk-muted kk-center">Đang tải…</p>';
    post({ type: 'kkds' }).then(function (r) { ds = r; vList(note); }).catch(function (e) { try { sessionStorage.removeItem(KEY); } catch (x) {} vLogin(e.message); });
  }

  function vaiTro(t) { return t.tong ? 'Quản lý tổng' : t.coach ? 'Coach thể lực' : t.duyetTD ? 'SBODY Care (được duyệt thực đơn)' : 'SBODY Care'; }

  function vList(note) {
    var t = ds.toi, h = '<h1>Quản trị kỳ kinh</h1><p class="kk-muted">' + esc(t.ten) + ' · ' + vaiTro(t) + ' · <a href="#" id="out">Thoát</a></p>';
    if (note) h += '<div class="kk-card g"><p class="kk-ok" style="margin:0">' + esc(note) + '</p></div>';
    var nhom = { do: [], cho: [], gui: [], xong: [] };
    ds.keHoach.forEach(function (k) {
      if (/^Đỏ – SBODY Care gọi/.test(k.trangThai)) nhom.do.push(k);
      else if (k.trangThai === 'Đã duyệt đủ – chờ gửi') nhom.gui.push(k);
      else if (k.trangThai === 'Chờ duyệt') nhom.cho.push(k);
      else nhom.xong.push(k);
    });
    h += '<div class="kk-card"><div class="kk-row"><span>Đỏ – cần gọi</span><b>' + nhom.do.length + '</b></div><div class="kk-row"><span>Chờ duyệt</span><b>' + nhom.cho.length + '</b></div><div class="kk-row"><span>Duyệt đủ – chờ gửi</span><b>' + nhom.gui.length + '</b></div><div class="kk-row"><span>Chưa trả lời phiếu</span><b>' + ds.chuaTraLoi.length + '</b></div></div>';
    function the(k) {
      return '<div class="kk-card ' + (k.luong === 'Đỏ' ? 'r' : k.cach === 'Đầy đủ' ? 'y' : '') + '" data-ma="' + esc(k.ma) + '" style="cursor:pointer">' +
        '<div class="kk-row" style="border:0;padding:0"><b style="font-size:21px">' + esc(k.ten) + '</b>' + luongPill(k.luong) + '</div>' +
        '<p class="kk-small kk-muted" style="margin:6px 0">Kỳ bắt đầu ' + esc(k.D) + (k.phone ? ' · ' + esc(k.phone) : '') + (k.bo ? ' · Bộ ' + esc(k.bo) : '') + (k.care ? ' · ' + esc(k.care) : '') + '</p>' +
        '<p style="margin:6px 0">' + stPill(k.trangThai) + (k.luong !== 'Đỏ' ? ' <span class="kk-small">Thực đơn: <b>' + esc(k.td) + '</b> · Vận động: <b>' + esc(k.vd) + '</b></span>' : '') + '</p>' +
        (k.cach === 'Đầy đủ' ? '<p class="kk-small" style="margin:4px 0"><b>Duyệt đầy đủ:</b> ' + esc(k.lyDo || '') + '</p>' : '') +
        (k.co ? '<p class="kk-small" style="margin:4px 0"><b>Cờ:</b> ' + esc(k.co) + '</p>' : '') + '<button class="kk-btn o">Mở chi tiết</button></div>';
    }
    if (nhom.do.length) h += '<h2>Đỏ – SBODY Care gọi trong 24&nbsp;giờ</h2>' + nhom.do.map(the).join('');
    if (nhom.cho.length) h += '<h2>Chờ duyệt</h2>' + nhom.cho.map(the).join('');
    if (nhom.gui.length) h += '<h2>Duyệt đủ – chờ gửi</h2>' + nhom.gui.map(the).join('');
    if (nhom.xong.length) h += '<h2>Đã xử lý</h2>' + nhom.xong.map(the).join('');
    if (!ds.keHoach.length) h += '<div class="kk-card"><p style="margin:0">Chưa có kế hoạch nào trong 14 ngày&nbsp;tới.</p></div>';
    if (ds.chuaTraLoi.length) {
      h += '<h2>Sắp tới kỳ – chưa trả lời&nbsp;phiếu</h2><div class="kk-card"><table class="kk-tbl"><tr><th>Học viên</th><th>Dự kiến</th><th>Còn</th></tr>' +
        ds.chuaTraLoi.map(function (c) { return '<tr><td>' + esc(c.ten) + (c.phone ? '<br><span class="kk-small kk-muted">' + esc(c.phone) + '</span>' : '') + '</td><td>' + esc(c.D) + '</td><td>' + (c.con < 0 ? 'đã qua ' + (-c.con) : c.con) + ' ngày</td></tr>'; }).join('') +
        '</table><p class="kk-small kk-muted" style="margin:10px 0 0">Hệ thống đã nhắc qua email. SBODY Care có thể nhắn Zalo nhắc thêm.</p></div>';
    }
    h += '<button class="kk-btn o full" id="tai">Tải lại</button>';
    app.innerHTML = h; window.scrollTo(0, 0);
    bind('tai', function () { load(); });
    bind('out', function (e) { e.preventDefault(); try { sessionStorage.removeItem(KEY); } catch (x) {} key = ''; vLogin(); });
    app.querySelectorAll('[data-ma]').forEach(function (c) { c.onclick = function () { xem(c.getAttribute('data-ma')); }; });
  }

  function xem(ma) {
    app.innerHTML = '<p class="kk-muted kk-center">Đang mở…</p>';
    post({ type: 'kkxem', ma: ma }).then(function (r) { cur = r; vChiTiet(); }).catch(function (e) { alert(e.message); vList(); });
  }

  function vChiTiet(msg) {
    var r = cur, k = r.kh, c = r.chiTiet || {}, t = ds.toi, guiRoi = k.trangThai === 'Đã gửi', laDo = k.luong === 'Đỏ';
    var h = '<p><a href="#" id="back">← Danh sách</a></p><h1 style="margin-bottom:4px">' + esc(k.ten) + '</h1>' +
      '<p class="kk-muted">Kỳ bắt đầu ' + esc(k.D) + (k.phone ? ' · ' + esc(k.phone) : '') + '</p><p>' + luongPill(k.luong) + ' ' + stPill(k.trangThai) + '</p>';
    if (msg) h += '<p class="kk-ok">' + esc(msg) + '</p>';
    h += '<div class="kk-card ' + (laDo ? 'r' : k.cach === 'Đầy đủ' ? 'y' : '') + '"><h2>Phân luồng</h2>' +
      '<div class="kk-row"><span>Cách duyệt</span><b>' + esc(k.cach) + '</b></div>' + (k.bo ? '<div class="kk-row"><span>Bộ thực đơn</span><b>' + (String(k.bo).indexOf(k.luong) === 0 ? esc(k.bo) : esc(k.luong) + ' ' + esc(k.bo)) + '</b></div>' : '') +
      (k.lyDo ? '<p class="kk-small"><b>Lý do:</b> ' + esc(k.lyDo) + '</p>' : '') + (k.co ? '<p class="kk-small"><b>Cờ cho người duyệt:</b> ' + esc(k.co) + '</p>' : '') + '</div>';
    var tl = r.traLoi || {};
    if (Object.keys(tl).length) h += '<details class="kk-day"><summary>Câu trả lời của học viên<span>' + Object.keys(tl).length + ' mục</span></summary><div class="kk-bua"><table class="kk-tbl">' +
      Object.keys(tl).map(function (q) { return '<tr><td style="width:42%"><b>' + esc(q) + '</b></td><td>' + esc(tl[q]) + '</td></tr>'; }).join('') + '</table></div></details>';
    if (r.lichSu && r.lichSu.length > 1) h += '<details class="kk-day"><summary>Các kỳ trước<span>' + r.lichSu.length + ' kỳ</span></summary><div class="kk-bua"><table class="kk-tbl">' +
      r.lichSu.map(function (x) { return '<tr><td>' + esc(x.D) + '</td><td>' + esc(x.luong) + '</td><td>' + esc(x.trangThai) + '</td></tr>'; }).join('') + '</table></div></details>';

    if (laDo) {
      h += '<div class="kk-card r"><h2>Luồng Đỏ – không gửi thực đơn tự động</h2><p>Gọi học viên trong 24 giờ, hỏi thăm và khuyên đi khám. Ghi ngắn nội dung đã trao&nbsp;đổi.</p>' +
        (/đã gọi/.test(k.trangThai) ? '<p class="kk-ok">Đã gọi. ' + esc(k.ghiChu || '') + '</p>' :
        '<label class="kk-l" for="dogc">Nội dung đã trao đổi</label><textarea id="dogc" rows="4" placeholder="Ví dụ: Đã gọi 10:15, học viên hẹn khám phụ khoa thứ 7"></textarea><button class="kk-btn red full" id="dagoi">Đã gọi học viên</button>') + '</div>';
    } else {
      var td = c.thucDon, sua = !guiRoi && t.duyetTD && k.td === 'Chờ duyệt';
      if (td && td.ngay) {
        h += '<div class="kk-card"><h2>Thực đơn 7 ngày ' + stPill(k.td) + '</h2><p class="kk-small kk-muted">Khoảng ' + esc(td.kcalMucTieu) + ' kcal/ngày · thêm 15 g hạt chia mỗi ngày' + (sua ? ' · có thể sửa chữ từng món, gram giữ nguyên' : '') + '.</p>';
        td.ngay.forEach(function (d, i) {
          h += '<details class="kk-day"' + (i === 0 ? ' open' : '') + '><summary>Ngày ' + (i + 1) + ' · ' + esc(d.ten) + '<span>' + esc(d.kcal) + ' kcal · sắt ' + esc(d.fe) + ' mg</span></summary><div class="kk-bua">';
          d.bua.forEach(function (b, j) {
            h += '<b>' + BUA[j] + '</b>' + b.map(function (it, m) {
              var v = it.note !== undefined ? it.note : it.t; if (v == null) return '';
              return sua ? '<textarea class="td-i" rows="1" data-i="' + i + '" data-j="' + j + '" data-m="' + m + '" style="margin:4px 0;field-sizing:content;min-height:0;resize:vertical">' + esc(v) + '</textarea>' : '<div style="padding:3px 0">• ' + esc(v) + '</div>';
            }).join('');
          });
          h += '</div></details>';
        });
        if (sua) h += '<button class="kk-btn full" id="duyettd">Duyệt thực đơn</button>';
        else if (k.td === 'Chờ duyệt') h += '<p class="kk-small kk-muted">Bạn chưa được giao duyệt thực đơn. Quản lý thêm tên vào Cài đặt "Kỳ kinh – SBODY Care được duyệt thực&nbsp;đơn".</p>';
        h += '</div>';
      } else if (t.coach && !t.tong) h += '<div class="kk-card"><p class="kk-muted" style="margin:0">Thực đơn do SBODY Care duyệt. Thực đơn: <b>' + esc(k.td) + '</b>.</p></div>';

      var vd = c.vanDong || [], suaVD = !guiRoi && t.duyetVD && k.vd === 'Chờ duyệt';
      if (vd.length) {
        h += '<div class="kk-card"><h2>Vận động 7 ngày ' + stPill(k.vd) + '</h2>';
        if (suaVD) h += vd.map(function (v) { return '<div class="kk-q" style="border-bottom:1px solid #e3e8e1;padding-bottom:10px"><label class="kk-l">Ngày ' + esc(v.ngay) + (v.date ? ' · ' + esc(v.date) : '') + '</label>' +
          '<textarea class="vd-b" rows="1" style="field-sizing:content;min-height:0" data-n="' + esc(v.ngay) + '">' + esc(v.bai) + '</textarea><div style="display:flex;gap:10px;align-items:center;margin-top:6px"><input class="vd-p" data-n="' + esc(v.ngay) + '" type="number" min="5" max="90" value="' + esc(v.phut) + '" style="width:110px"><span class="kk-small kk-muted">phút</span></div><textarea class="vd-g" rows="1" data-n="' + esc(v.ngay) + '" placeholder="Ghi chú của Coach thể lực" style="margin-top:6px;field-sizing:content;min-height:0">' + esc(v.ghiChu || '') + '</textarea></div>'; }).join('') + '<button class="kk-btn full" id="duyetvd">Duyệt vận động</button>';
        else h += '<table class="kk-tbl"><tr><th>Ngày</th><th>Bài</th><th>Phút</th></tr>' + vd.map(function (v) { return '<tr><td>' + esc(v.ngay) + '</td><td>' + esc(v.bai) + (v.ghiChu ? '<br><span class="kk-small kk-muted">' + esc(v.ghiChu) + '</span>' : '') + '</td><td>' + esc(v.phut) + '</td></tr>'; }).join('') + '</table>' +
          (k.vd === 'Chờ duyệt' ? '<p class="kk-small kk-muted">Vận động do Coach thể lực hoặc Quản lý tổng&nbsp;duyệt.</p>' : '');
        h += '</div>';
      }
      if (!guiRoi && (sua || suaVD)) {
        h += '<div class="kk-card ' + (k.cach === 'Đầy đủ' ? 'y' : '') + '">' + (k.cach === 'Đầy đủ' ? '<div class="kk-opt"><label><input type="checkbox" id="daxem"> Tôi đã xem cờ, câu trả lời và toàn bộ kế&nbsp;hoạch</label></div>' : '') +
          '<label class="kk-l" for="gc">Lời nhắn cho học viên <span class="kk-muted kk-small">không bắt buộc</span></label><textarea id="gc" rows="3">' + esc(k.ghiChu || '') + '</textarea></div>';
      }
      if (!guiRoi) {
        var du = k.td === 'Đã duyệt' && k.vd === 'Đã duyệt', duocGui = !(t.coach && !t.tong);
        h += '<div class="kk-card ' + (du ? 'g' : '') + '"><h2>Gửi cho học viên</h2><p class="kk-small">' + (du ? 'Đã đủ 2 phần duyệt. Bấm gửi để học viên nhận email và xem trên&nbsp;web.' : 'Cần thực đơn và vận động cùng "Đã duyệt" mới gửi&nbsp;được.') + '</p>' +
          (duocGui ? '<button class="kk-btn gold full" id="gui"' + (du ? '' : ' disabled') + '>Gửi kế hoạch</button>' : '<p class="kk-small kk-muted">SBODY Care phụ trách hoặc Quản lý sẽ&nbsp;gửi.</p>') + '</div>';
      } else h += '<div class="kk-card g"><p class="kk-ok" style="margin:0">Kế hoạch đã gửi cho học viên.</p></div>';
    }
    app.innerHTML = h; window.scrollTo(0, 0);
    bind('back', function (e) { e.preventDefault(); vList(); });
    function daXem() { var x = document.getElementById('daxem'); return x ? x.checked : true; }
    function gc() { var x = document.getElementById('gc'); return x ? x.value.trim() : ''; }
    function chay(btn, o, ok) {
      if (k.cach === 'Đầy đủ' && o.type !== 'kkgui' && o.type !== 'kkdo' && !daXem()) { alert('Kế hoạch cần duyệt đầy đủ: tích "Tôi đã xem" trước.'); return; }
      btn.disabled = true; var t0 = btn.textContent; btn.textContent = 'Đang lưu…';
      post(o).then(function (r) { return post({ type: 'kkxem', ma: k.ma }).then(function (x) { cur = x; vChiTiet(ok(r)); }); })
        .catch(function (e) { btn.disabled = false; btn.textContent = t0; alert(e.message); });
    }
    bind('duyettd', function () {
      var s = { ngay: [] };
      app.querySelectorAll('.td-i').forEach(function (i) { var a = +i.dataset.i, b = +i.dataset.j, m = +i.dataset.m; s.ngay[a] = s.ngay[a] || []; s.ngay[a][b] = s.ngay[a][b] || []; s.ngay[a][b][m] = i.value; });
      chay(this, { type: 'kkduyettd', ma: k.ma, daXem: daXem(), sua: s, ghiChu: gc() }, function () { return 'Đã duyệt thực đơn.'; });
    });
    bind('duyetvd', function () {
      var s = []; app.querySelectorAll('.vd-b').forEach(function (b) { var n = b.dataset.n; s.push({ ngay: +n, bai: b.value, phut: +app.querySelector('.vd-p[data-n="' + n + '"]').value, ghiChu: app.querySelector('.vd-g[data-n="' + n + '"]').value }); });
      chay(this, { type: 'kkduyetvd', ma: k.ma, daXem: daXem(), sua: s }, function () { return 'Đã duyệt vận động.'; });
    });
    bind('gui', function () { if (!confirm('Gửi kế hoạch cho ' + k.ten + '?')) return; chay(this, { type: 'kkgui', ma: k.ma }, function (r) { return r.email ? 'Đã gửi kế hoạch và email cho học viên.' : 'Đã gửi. Học viên chưa có email – nhắn Zalo link /ky-kinh/.'; }); });
    bind('dagoi', function () { var v = document.getElementById('dogc').value.trim(); if (!v) { alert('Ghi ngắn nội dung đã trao đổi.'); return; } chay(this, { type: 'kkdo', ma: k.ma, ghiChu: v }, function () { return 'Đã ghi nhận cuộc gọi.'; }); });
  }

  try { key = sessionStorage.getItem(KEY) || ''; } catch (e) {}
  if (key) load(); else vLogin();
})();
