/* SBODY Academy – Kế hoạch kỳ kinh của học viên (gói 99 ngày, 24, 36, 52 tuần) */
(function () {
  'use strict';
  var API = window.SB_SHEET_URL || '';
  var KEY = 'sb_hv_auth';
  var app = document.getElementById('app');
  var BUA = ['Bữa sáng', 'Bữa phụ sáng', 'Bữa trưa', 'Bữa xế', 'Bữa tối'];
  var auth = null, data = null;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function nb(s) { s = esc(s); var i = s.lastIndexOf(' '); return i > 0 ? s.slice(0, i) + '&nbsp;' + s.slice(i + 1) : s; }
  function getAuth() { try { var a = JSON.parse(localStorage.getItem(KEY) || 'null'); return a && a.phone && a.code ? a : null; } catch (e) { return null; } }
  function setAuth(a, nho) { auth = a; if (nho) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} } }
  function post(o) {
    if (!API) return Promise.reject(new Error('Website chưa nối Google Sheet.'));
    o.phone = auth.phone; o.code = auth.code;
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(o) })
      .then(function (r) { return r.json(); })
      .then(function (r) { if (!r || r.ok === false || r.error) throw new Error((r && r.error) || 'Có lỗi, vui lòng thử lại.'); return r; });
  }
  function pill(l) { return '<span class="kk-pill ' + esc(l || 'x') + '">' + esc(l === 'Đỏ' ? 'Cần SBODY Care theo dõi' : l === 'Vàng' ? 'Bổ sắt tích cực' : l === 'Xanh' ? 'Duy trì' : (l || '')) + '</span>'; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  /* ---------- đăng nhập ---------- */
  function vLogin(msg) {
    app.innerHTML = '<h1>Kế hoạch kỳ kinh của tôi</h1><p class="kk-muted">Dành cho học viên nữ gói 99 ngày, 24, 36 và 52&nbsp;tuần.</p>' +
      '<div class="kk-card"><h2>Đăng nhập Khu học viên</h2>' +
      '<label class="kk-l" for="lp">Số điện thoại</label><input id="lp" type="tel" autocomplete="tel" placeholder="09xx xxx xxx">' +
      '<label class="kk-l" for="lc">Mã thành viên</label><input id="lc" type="text" autocomplete="off" placeholder="SBM…">' +
      '<div class="kk-opt" style="margin-top:12px"><label><input id="ln" type="checkbox" checked> Ghi nhớ trên máy này</label></div>' +
      (msg ? '<p class="kk-err">' + esc(msg) + '</p>' : '') +
      '<button class="kk-btn full" id="lgo">Vào xem kế hoạch</button></div>';
    document.getElementById('lgo').onclick = function () {
      var a = { phone: document.getElementById('lp').value.trim(), code: document.getElementById('lc').value.trim().toUpperCase() };
      if (!a.phone || !a.code) return vLogin('Vui lòng nhập số điện thoại và mã thành viên.');
      setAuth(a, document.getElementById('ln').checked); load();
    };
  }

  function load() {
    app.innerHTML = '<p class="kk-muted kk-center">Đang tải…</p>';
    post({ type: 'kkhv' }).then(function (r) { data = r; vHome(); }).catch(function (e) { vLogin(e.message); });
  }

  /* ---------- trang chính ---------- */
  function vHome(note) {
    var r = data, h = '<h1>Kế hoạch kỳ kinh của tôi</h1><p class="kk-muted">Chào ' + esc(r.ten || 'bạn') + '.</p>';
    if (note) h += '<div class="kk-card g"><p class="kk-ok" style="margin:0">' + note + '</p></div>';
    if (!r.hopLe || !r.hopLe.ok) {
      app.innerHTML = h + '<div class="kk-card"><p>' + esc((r.hopLe && r.hopLe.lyDo) || 'Tính năng chưa áp dụng cho tài khoản này.') + '</p><p class="kk-muted kk-small">Cần hỗ trợ, gọi Hotline 0938&nbsp;223&nbsp;770.</p></div>';
      return;
    }
    if (r.coDo) h += '<div class="kk-card r"><h2>SBODY Care sẽ gọi cho bạn</h2><p>Câu trả lời kỳ này cho thấy bạn nên được SBODY Care hỏi thăm trực tiếp và nên đi khám. SBODY chưa gửi thực đơn tự động cho kỳ&nbsp;này.</p><p class="kk-small">Nếu đang chóng mặt nhiều, ngất, đau ngực, khó thở hoặc ra máu nhiều: đến cơ sở y tế gần nhất ngay.</p></div>';
    var l = r.lich;
    h += '<div class="kk-card"><h2>Lịch kỳ kinh</h2>';
    if (l && l.duKien && l.D) h += '<p style="font-size:22px;margin:0 0 6px">Kỳ tới dự kiến: <b>' + esc(l.D) + '</b></p>';
    else h += '<p>Chưa dự kiến được ngày kỳ tới. Khi có kinh, bạn bấm nút bên&nbsp;dưới.</p>';
    if (l) h += '<p class="kk-muted kk-small">' + (l.ganNhat ? 'Kỳ gần nhất: ' + esc(l.ganNhat) + ' · ' : '') + (l.ck ? 'Chu kỳ ' + esc(l.ck) + ' ngày · ' : '') + esc(l.nguon || '') + '</p>';
    h += '<button class="kk-btn gold" id="cokinh">Hôm nay em có kinh</button></div>';
    if (r.phieu && r.phieu.mo) {
      h += '<div class="kk-card y"><h2>' + (r.phieu.loai === 'full' ? 'Phiếu kỳ kinh 15 câu' : 'Hỏi nhanh 5 câu') + '</h2><p>' + esc(r.phieu.lyDo) + '. Trả lời xong, SBODY lập thực đơn 7 ngày và lịch vận động nhẹ, có người duyệt trước khi&nbsp;gửi.</p>' +
        '<button class="kk-btn" id="lamphieu">Trả lời ngay</button>' + (r.phieu.loai !== 'full' && r.giong && r.giong.ok ? '<button class="kk-btn o" id="giong">Giống kỳ trước</button>' : '') + '</div>';
    }
    if (r.choDuyet) h += '<div class="kk-card g"><h2>Kế hoạch đang được duyệt</h2><p style="margin:0">SBODY Care và Coach thể lực đang xem kế hoạch kỳ này. Bạn sẽ nhận email khi kế hoạch&nbsp;sẵn sàng.</p></div>';
    if (r.soSanh) h += vSoSanh(r.soSanh);
    (r.keHoach || []).forEach(function (k, i) { h += vKeHoach(k, i === 0); });
    if (!(r.keHoach || []).length && !r.choDuyet && !(r.phieu && r.phieu.mo) && !r.coDo) h += '<div class="kk-card"><p style="margin:0">Chưa có kế hoạch kỳ kinh. Khoảng 3 ngày trước kỳ dự kiến, SBODY sẽ mở phiếu để bạn trả&nbsp;lời.</p></div>';
    h += '<p class="kk-muted kk-small kk-center">Thông tin dùng để tư vấn lối sống, không thay chẩn đoán của bác sĩ. <a href="#" id="out">Đăng xuất</a></p>';
    app.innerHTML = h;
    bind('cokinh', coKinh); bind('lamphieu', function () { r.phieu.loai === 'full' ? vFull() : vNhanh(false); }); bind('giong', function () { vNhanh(true); });
    bind('out', function (e) { e.preventDefault(); try { localStorage.removeItem(KEY); } catch (x) {} auth = null; vLogin(); });
    app.querySelectorAll('[data-in]').forEach(function (b) { b.onclick = function () { window.print(); }; });
  }
  function bind(id, f) { var el = document.getElementById(id); if (el) el.onclick = f; }

  function vSoSanh(s) {
    return '<div class="kk-card ' + (s.xuHuong === 'Tốt hơn' ? 'g' : s.xuHuong === 'Cần theo dõi' ? 'y' : '') + '"><h2>So với kỳ trước</h2>' +
      '<div class="kk-row"><span>Kỳ</span><b>' + esc(s.D) + '</b></div><div class="kk-row"><span>Lượng kinh</span><b>' + esc(s.luongKinh || '–') + '</b></div>' +
      '<div class="kk-row"><span>Mức đau</span><b>' + esc(s.dau || '–') + '</b></div><div class="kk-row"><span>Xu hướng</span><b>' + esc(s.xuHuong || '–') + '</b></div>' +
      (s.loiNhan ? '<p style="margin:10px 0 0">' + nb(s.loiNhan) + '</p>' : '') + '</div>';
  }

  function vKeHoach(k, mo) {
    var h = '<div class="kk-card"><span class="kk-muted kk-small">Kế hoạch kỳ bắt đầu ' + esc(k.D) + '</span><h2 style="margin-top:4px">Thực đơn 7 ngày và vận động</h2><p>' + pill(k.luong) + '</p>';
    if (k.ghiChu) h += '<p class="kk-small"><b>Lời nhắn SBODY:</b> ' + esc(k.ghiChu) + '</p>';
    h += '<div class="kk-card g" style="padding:14px 16px;margin:10px 0">Uống trà, cà phê cách bữa ăn ít nhất 1 giờ để cơ thể hấp thu sắt tốt hơn. Món ăn chỉ hấp hoặc&nbsp;luộc.</div>';
    var td = k.thucDon;
    if (td && td.ngay) {
      h += '<h3>Thực đơn ' + (td.kcalMucTieu ? '(khoảng ' + esc(td.kcalMucTieu) + ' kcal/ngày)' : '') + '</h3><p class="kk-small kk-muted">Mỗi ngày thêm 15 g hạt chia ngâm nước, chia trong&nbsp;ngày.</p>';
      td.ngay.forEach(function (d, i) {
        h += '<details class="kk-day"' + (mo && i === 0 ? ' open' : '') + '><summary>Ngày ' + (i + 1) + ' · ' + esc(d.ten) + '<span>' + esc(d.kcal) + ' kcal · sắt ' + esc(d.fe) + ' mg</span></summary><div class="kk-bua">';
        d.bua.forEach(function (b, j) {
          var li = b.map(function (it) { return it.note ? '<li><i>' + esc(it.note) + '</i></li>' : it.t ? '<li>' + esc(it.t) + '</li>' : ''; }).join('');
          h += '<b>' + BUA[j] + '</b><ul>' + li + '</ul>';
        });
        h += '</div></details>';
      });
    }
    if (k.diCho && k.diCho.length) {
      h += '<h3>Danh sách đi chợ</h3>';
      k.diCho.forEach(function (c) {
        h += '<details class="kk-day"><summary>Lần ' + esc(c.lan) + ' · ' + esc(c.ngay) + '<span>' + c.mon.length + ' món</span></summary><div class="kk-bua"><table class="kk-tbl">' +
          c.mon.map(function (m) { return '<tr><td>' + esc(m.ten) + '</td><td style="text-align:right;white-space:nowrap">' + esc(m.g) + ' g</td></tr>'; }).join('') + '</table></div></details>';
      });
    }
    if (k.vanDong && k.vanDong.length) {
      h += '<h3>Lịch vận động 7 ngày</h3><table class="kk-tbl"><tr><th>Ngày</th><th>Bài</th><th>Phút</th></tr>' +
        k.vanDong.map(function (v) { return '<tr><td style="white-space:nowrap">Ngày ' + esc(v.ngay) + (v.date ? '<br><span class="kk-muted kk-small">' + esc(v.date) + '</span>' : '') + '</td><td>' + esc(v.bai) + (v.ghiChu ? '<br><span class="kk-muted kk-small">' + esc(v.ghiChu) + '</span>' : '') + '</td><td>' + esc(v.phut) + '</td></tr>'; }).join('') + '</table>';
    }
    h += '<div class="kk-card r" style="padding:14px 16px;margin:14px 0 0"><b>Dừng tập khi:</b> ' + esc(String(k.dung || '').replace(/^Dừng tập và báo SBODY Care ngay nếu:\s*/, '')) + ' Báo SBODY Care&nbsp;ngay.</div>';
    return h + '</div>';
  }

  function coKinh() {
    if (!confirm('Xác nhận hôm nay là ngày đầu tiên có kinh?')) return;
    post({ type: 'kkcokinh' }).then(function (r) {
      if (r.needFull) { data.phieu = { mo: true, loai: 'full', lyDo: 'Lần đầu – phiếu 15 câu' }; return vFull(); }
      if (r.coKeHoach) { return reload('Đã ghi nhận. Kế hoạch kỳ này đang được duyệt gấp, bạn sẽ nhận email sớm.'); }
      post({ type: 'kkhv' }).then(function (d) { data = d; if (d.phieu && d.phieu.mo) { d.phieu.loai === 'full' ? vFull('Đã ghi nhận ngày có kinh hôm nay.') : vNhanh(false, 'Đã ghi nhận ngày có kinh hôm nay.'); } else vHome('Đã ghi nhận ngày có kinh hôm nay.'); });
    }).catch(function (e) { alert(e.message); });
  }
  function reload(note) { post({ type: 'kkhv' }).then(function (d) { data = d; vHome(note); window.scrollTo(0, 0); }); }

  /* ---------- câu hỏi ---------- */
  function q(n, tieuDe, name, opts, multi, chu) {
    return '<div class="kk-q"><label class="kk-l">' + (n ? n + '. ' : '') + nb(tieuDe) + (chu ? ' <span class="kk-muted kk-small">' + esc(chu) + '</span>' : '') + '</label><div class="kk-opt">' +
      opts.map(function (o) { var v = typeof o === 'string' ? o : o[0], t = typeof o === 'string' ? o : o[1]; return '<label><input type="' + (multi ? 'checkbox' : 'radio') + '" name="' + name + '" value="' + esc(v) + '"> ' + esc(t) + '</label>'; }).join('') + '</div></div>';
  }
  function val(name) { var e = app.querySelector('input[name="' + name + '"]:checked'); return e ? e.value : ''; }
  function vals(name) { return Array.prototype.map.call(app.querySelectorAll('input[name="' + name + '"]:checked'), function (e) { return e.value; }); }
  function setv(name, v) { [].concat(v || []).forEach(function (x) { var e = app.querySelector('input[name="' + name + '"][value="' + String(x).replace(/"/g, '') + '"]'); if (e) e.checked = true; }); }
  function noneExclusive(name) {
    app.querySelectorAll('input[name="' + name + '"]').forEach(function (e) { e.addEventListener('change', function () {
      if (!e.checked) return; var none = /^Không/.test(e.value);
      app.querySelectorAll('input[name="' + name + '"]').forEach(function (o) { if (o !== e && (none || /^Không (có|dùng)$/.test(o.value))) o.checked = false; });
    }); });
  }
  var TC = ['Chóng mặt', 'Mệt nhiều', 'Hụt hơi khi leo cầu thang', 'Đau đầu', 'Đầy bụng', 'Thèm ngọt', 'Khó ngủ', 'Dễ cáu, buồn', 'Không có'];
  var LUONG = ['Ít', 'Vừa', 'Nhiều', ['Rất nhiều', 'Rất nhiều (thấm đẫm băng chỉ sau 1–2 giờ)']];
  var TAP = ['Muốn nghỉ hẳn', 'Nhẹ (đi bộ, giãn cơ)', 'Tập như thường'];
  function dauHtml(n, v) { return '<div class="kk-q"><label class="kk-l" for="dau">' + (n ? n + '. ' : '') + 'Đau bụng kinh ở mức nào? <b id="dauv">' + (v || 0) + '</b>/10</label><input id="dau" type="range" min="0" max="10" step="1" value="' + (v || 0) + '"><p class="kk-muted kk-small" style="margin:0">0 = không đau · 10 = đau nhất</p></div>'; }
  function dauBind() { var d = document.getElementById('dau'); d.oninput = function () { document.getElementById('dauv').textContent = d.value; }; }

  function vFull(note) {
    var h = '<h1>Phiếu kỳ kinh 15 câu</h1><p class="kk-muted">Khoảng 3 phút. Cân nặng, calo và bệnh nền SBODY lấy từ hồ sơ, không hỏi&nbsp;lại.</p>' + (note ? '<p class="kk-ok">' + esc(note) + '</p>' : '') +
      '<div class="kk-card"><h2>Chu kỳ</h2>' +
      '<div class="kk-q"><label class="kk-l" for="c1">1. Ngày bắt đầu kỳ kinh gần nhất</label><input id="c1" type="date" max="' + today() + '"></div>' +
      q(2, 'Chu kỳ thường dài bao nhiêu ngày?', 'c2', ['Dưới 21 ngày', '21–35 ngày', 'Trên 35 ngày', 'Không đều']) +
      '<div class="kk-q"><label class="kk-l" for="c2so">Nếu nhớ, chu kỳ khoảng mấy ngày? <span class="kk-muted kk-small">không bắt buộc</span></label><input id="c2so" type="number" min="15" max="60" inputmode="numeric" placeholder="Ví dụ 28"></div>' +
      q(3, 'Mỗi kỳ kinh kéo dài mấy ngày?', 'c3', ['3 ngày trở xuống', '4–7 ngày', 'Trên 7 ngày']) +
      q(4, 'Hiện bạn có đang trong kỳ kinh không?', 'c4', ['Có', 'Không']) +
      q(5, 'Lượng kinh của bạn thường ở mức nào?', 'c5', LUONG) + '</div>' +
      '<div class="kk-card"><h2>Triệu chứng</h2>' + q(6, 'Trong kỳ kinh bạn hay gặp điều nào?', 'c6', TC, true, 'chọn nhiều') + dauHtml(7) +
      q(8, 'Bạn từng ngất, đau ngực hoặc khó thở trong kỳ kinh chưa?', 'c8', ['Có', 'Không']) + '</div>' +
      '<div class="kk-card"><h2>Sức khoẻ và an toàn</h2>' + q(9, '3 tháng gần đây bạn có xét nghiệm máu không?', 'c9', ['Có', 'Chưa']) +
      '<div id="c9x" style="display:none"><div class="kk-q"><label class="kk-l" for="hb">Hb (g/dL) <span class="kk-muted kk-small">nếu nhớ</span></label><input id="hb" type="number" step="0.1" inputmode="decimal"></div>' +
      '<div class="kk-q"><label class="kk-l" for="fe">Ferritin (ng/mL) <span class="kk-muted kk-small">nếu nhớ</span></label><input id="fe" type="number" step="1" inputmode="numeric"></div>' +
      q('', 'Bác sĩ có báo bạn thiếu máu hoặc thiếu sắt không?', 'bs', ['Có', 'Không', 'Không nhớ']) + '</div>' +
      q(10, 'Bạn đang dùng thuốc nào?', 'c10', ['Viên sắt, vitamin tổng hợp', 'Thuốc tránh thai, nội tiết, vòng tránh thai', 'Thuốc chống đông', 'Không dùng'], true, 'chọn nhiều') +
      q(11, 'Bạn có thể đang mang thai hoặc đang cho con bú không?', 'c11', ['Có', 'Không', 'Không chắc']) +
      q(12, 'Bạn có ra máu giữa 2 kỳ kinh, sau quan hệ, hoặc sau khi đã mãn kinh không?', 'c12', ['Có', 'Không']) + '</div>' +
      '<div class="kk-card"><h2>Ăn uống, đi chợ, vận động</h2>' +
      q(13, 'Chế độ ăn và món bạn không ăn', 'c13', ['Ăn mặn', 'Ăn chay', ['Không ăn: hàu, hải sản', 'Không ăn hàu, hải sản'], ['Không ăn: gan', 'Không ăn gan'], ['Không ăn: thịt bò', 'Không ăn thịt bò'], ['Không ăn: cá', 'Không ăn cá'], ['Không ăn: trứng', 'Không ăn trứng'], ['Không ăn: sữa, sữa chua', 'Không ăn sữa, sữa chua'], ['Không ăn: đậu nành', 'Không ăn đậu nành']], true, 'chọn nhiều') +
      q(14, 'Bạn đi chợ mấy lần mỗi tuần?', 'c14', ['1 lần', '2 lần', '3 lần trở lên']) +
      q(15, 'Những ngày có kinh, bạn tập được mức nào?', 'c15', TAP) + '</div>' +
      '<p id="err" class="kk-err"></p><button class="kk-btn full" id="gui">Gửi phiếu</button><button class="kk-btn o full" id="huy">Quay lại</button>';
    app.innerHTML = h; window.scrollTo(0, 0); dauBind(); noneExclusive('c6'); noneExclusive('c10');
    if (data.lich && data.lich.ganNhat) { var p = data.lich.ganNhat.split('/'); if (p.length === 3) document.getElementById('c1').value = p[2] + '-' + p[1] + '-' + p[0]; }
    app.querySelectorAll('input[name="c9"]').forEach(function (e) { e.onchange = function () { document.getElementById('c9x').style.display = val('c9') === 'Có' ? '' : 'none'; }; });
    bind('huy', function () { vHome(); });
    bind('gui', function () {
      var c1 = document.getElementById('c1').value, a = { c1: c1 ? c1.split('-').reverse().join('/') : '', c2: val('c2'), c2so: document.getElementById('c2so').value, c3: val('c3'), c4: val('c4'), c5: val('c5'), c6: vals('c6'),
        c7: Number(document.getElementById('dau').value), c8: val('c8'), hb: val('c9') === 'Có' ? document.getElementById('hb').value : '', ferritin: val('c9') === 'Có' ? document.getElementById('fe').value : '', bs: val('c9') === 'Có' ? val('bs') : '',
        c10: vals('c10'), c11: val('c11'), c12: val('c12'), c13: vals('c13'), c14: val('c14'), c15: val('c15') };
      var thieu = [];
      if (!a.c1) thieu.push(1); ['c2', 'c3', 'c4', 'c5'].forEach(function (k, i) { if (!a[k]) thieu.push(i + 2); }); if (!a.c6.length) thieu.push(6); if (!a.c8) thieu.push(8); if (!val('c9')) thieu.push(9);
      if (!a.c10.length) thieu.push(10); if (!a.c11) thieu.push(11); if (!a.c12) thieu.push(12); if (!a.c13.length) thieu.push(13); if (!a.c14) thieu.push(14); if (!a.c15) thieu.push(15);
      if (thieu.length) { document.getElementById('err').textContent = 'Còn câu chưa trả lời: ' + thieu.join(', ') + '.'; return; }
      var b = this; b.disabled = true; b.textContent = 'Đang gửi…';
      post({ type: 'kkphieu', a: a }).then(function (r) { ketQua(r.luong, r.coKeHoach, r.D, r.choBam); }).catch(function (e) { b.disabled = false; b.textContent = 'Gửi phiếu'; document.getElementById('err').textContent = e.message; });
    });
  }

  function vNhanh(giong, note) {
    var gt = (data.giong && data.giong.gt) || {};
    var h = '<h1>Hỏi nhanh 5 câu</h1><p class="kk-muted">' + (giong ? 'Đã điền sẵn như kỳ trước. Bạn xem lại, sửa nếu khác rồi&nbsp;gửi.' : 'Khoảng 1 phút.') + '</p>' + (note ? '<p class="kk-ok">' + esc(note) + '</p>' : '') +
      '<div class="kk-card"><div class="kk-q"><label class="kk-l" for="h1">1. Kỳ này bắt đầu ngày nào?</label><input id="h1" type="date" max="' + today() + '"><div class="kk-opt" style="margin-top:8px"><label><input id="h1n" type="checkbox"> Chưa có kinh</label></div></div>' +
      q(2, 'Lượng kinh kỳ này (hoặc kỳ gần nhất)?', 'h2', LUONG) + q(3, 'Bạn gặp điều nào?', 'h3', TC, true, 'chọn nhiều') + dauHtml('', gt.dau) +
      q(4, 'Gần đây bạn có điều nào sau đây không?', 'an', ['Ngất, đau ngực hoặc khó thở', 'Có thể đang mang thai hoặc cho con bú', 'Ra máu bất thường', 'Bác sĩ báo thiếu máu hoặc thiếu sắt', 'Không có'], true) +
      q(5, 'Những ngày có kinh, bạn tập được mức nào?', 'h5', TAP) + '</div>' +
      '<p id="err" class="kk-err"></p><button class="kk-btn full" id="gui">Gửi</button><button class="kk-btn o full" id="huy">Quay lại</button>';
    app.innerHTML = h; window.scrollTo(0, 0); dauBind(); noneExclusive('h3'); noneExclusive('an');
    var h1 = document.getElementById('h1'), h1n = document.getElementById('h1n');
    h1n.onchange = function () { h1.disabled = h1n.checked; if (h1n.checked) h1.value = ''; };
    if (data.lich && data.lich.ganNhat) { var p = data.lich.ganNhat.split('/'); var v = p[2] + '-' + p[1] + '-' + p[0]; var d0 = new Date(v); if ((new Date() - d0) / 864e5 <= 10) h1.value = v; }
    if (giong) { setv('h2', gt.luong); setv('h3', gt.trieuChung); setv('h5', gt.mucTap); }
    bind('huy', function () { vHome(); });
    bind('gui', function () {
      var a = { h1: h1n.checked ? '' : (h1.value ? h1.value.split('-').reverse().join('/') : ''), h2: val('h2'), h3: vals('h3'), h3dau: Number(document.getElementById('dau').value), anToan: vals('an'), h5: val('h5'), giong: !!giong };
      var thieu = []; if (!a.h1 && !h1n.checked) thieu.push(1); if (!a.h2) thieu.push(2); if (!a.h3.length) thieu.push(3); if (!a.anToan.length) thieu.push(4); if (!a.h5) thieu.push(5);
      if (thieu.length) { document.getElementById('err').textContent = 'Còn câu chưa trả lời: ' + thieu.join(', ') + '.'; return; }
      var b = this; b.disabled = true; b.textContent = 'Đang gửi…';
      post({ type: 'kknhanh', a: a }).then(function (r) {
        if (r.needFull) { data.phieu = { mo: true, loai: 'full', lyDo: r.lyDo }; return vFull('Kỳ này cần trả lời phiếu đầy đủ: ' + r.lyDo + '.'); }
        if (r.daGui) return reload('Đã ghi nhận. Kế hoạch kỳ này đã được gửi trước đó.');
        ketQua(r.luong, true, r.D);
      }).catch(function (e) { b.disabled = false; b.textContent = 'Gửi'; document.getElementById('err').textContent = e.message; });
    });
  }

  function ketQua(luong, coKH, D, choBam) {
    var t = luong === 'Đỏ' ? 'SBODY Care sẽ gọi cho bạn trong 24 giờ để hỏi thăm và hướng dẫn đi khám. Kỳ này SBODY chưa gửi thực đơn tự&nbsp;động.'
      : coKH ? 'SBODY đang lập thực đơn 7 ngày và lịch vận động cho kỳ bắt đầu ' + esc(D) + '. Kế hoạch được duyệt rồi mới gửi, bạn sẽ nhận&nbsp;email.'
      : choBam ? 'Đã lưu câu trả lời. Khi có kinh, bạn bấm "Hôm nay em có kinh" để SBODY lập kế&nbsp;hoạch.' : 'Đã lưu câu trả&nbsp;lời.';
    post({ type: 'kkhv' }).then(function (d) { data = d; vHome('Cảm ơn bạn đã trả lời. ' + t); window.scrollTo(0, 0); }).catch(function () { vHome('Cảm ơn bạn. ' + t); });
  }

  auth = getAuth();
  if (auth) load(); else vLogin();
})();
