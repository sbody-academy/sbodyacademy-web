/* Bản 28 (06/12): Kết thúc khoá → Tổng kết 2 ngày → Bản đánh giá & khuyến nghị sau khoá học.
   Cách chạy: file này bọc fetch. Khi máy chủ trả "nkdoc" có phase khác "dang_hoc", trang Nhật ký bị thay hẳn
   bằng màn Tổng kết (D+1, D+2) hoặc Bản đánh giá (từ D+3). Học viên không còn thấy bữa ăn, bài tập, cách tính calo.
   Nạp TRƯỚC live.js. Không cần sửa live.js. */
(function () {
  if (window.__tk28) return; window.__tk28 = 1;
  var URL0 = function () { return window.SB_SHEET_URL || ''; };
  var AUTH = null, DONE = false;
  var of = window.fetch;
  window.fetch = function (u, o) {
    var p = of.apply(this, arguments);
    try {
      if (!DONE && URL0() && String(u).indexOf(URL0()) === 0 && o && o.body) {
        var b = JSON.parse(o.body);
        if (b.type === 'nkdoc') p.then(function (r) { return r.clone().json(); }).then(function (j) {
          if (j && j.ok && j.phase && j.phase !== 'dang_hoc') { AUTH = { phone: b.phone, code: b.code }; batDau(); }
        }).catch(function () {});
        if (/^nk(luu|anh|hoi|cham|buahoi)$/.test(b.type)) p.then(function (r) { return r.clone().json(); }).then(function (j) {
          if (j && j.phase && j.phase !== 'dang_hoc') { AUTH = { phone: b.phone, code: b.code }; batDau(); }
        }).catch(function () {});
      }
    } catch (e) {}
    return p;
  };
  function api(t) {
    return of(URL0(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({}, AUTH, t)) }).then(function (r) { return r.json(); });
  }
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var nb = function (s) { s = esc(s); var i = s.lastIndexOf(' '); return i > 0 ? s.slice(0, i) + '&nbsp;' + s.slice(i + 1) : s; }; // không để 1 chữ đứng riêng dòng cuối
  var dmy = function (s) { return s ? String(s).split('-').reverse().join('/') : ''; };

  var CSS = '' +
    'html.tk-on body>*:not(#tk):not(#mockBar){display:none!important}' +
    '#tk{max-width:720px;margin:0 auto;padding:16px 14px 40px;font-size:19px;line-height:1.55;color:#1B1A17;background:#FBF8F1;min-height:100vh}' +
    '#tk h1{font-family:"Cormorant Garamond",Georgia,serif;font-size:34px;line-height:1.2;color:#1E4D3B;margin:6px 0 6px}' +
    '#tk h2{font-size:23px;color:#1E4D3B;margin:0 0 10px;line-height:1.3}' +
    '#tk .tk-top{background:#1E4D3B;color:#fff;border-radius:18px;padding:20px 18px;margin-bottom:16px}' +
    '#tk .tk-top h1{color:#fff}#tk .tk-top p{margin:6px 0;color:#F3EBDA}' +
    '#tk .tk-chip{display:inline-block;background:#D4A855;color:#1B1A17;font-weight:700;border-radius:999px;padding:4px 14px;font-size:16px}' +
    '#tk .tk-card{background:#fff;border:1px solid #E8DFCB;border-radius:18px;padding:18px 16px;margin:0 0 16px}' +
    '#tk table{width:100%;border-collapse:collapse;font-size:18px}#tk td,#tk th{padding:9px 6px;border-bottom:1px solid #EFE7D6;text-align:right}' +
    '#tk td:first-child,#tk th:first-child{text-align:left}#tk th{color:#6E685C;font-weight:600;font-size:16px}' +
    '#tk .up{color:#2F7A4F;font-weight:700}#tk .dn{color:#B4412F;font-weight:700}#tk .eq{color:#6E685C}' +
    '#tk .tk-ph{display:grid;grid-template-columns:auto 1fr 1fr 1fr;gap:8px;align-items:center}' +
    '#tk .tk-ph .lb{font-size:16px;color:#6E685C;font-weight:600}#tk .tk-ph .hd{font-size:16px;text-align:center;color:#6E685C}' +
    '#tk .tk-ph img,#tk .tk-ph .no{width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:12px;background:#F3EEE2;border:1px dashed #D9CFB8}' +
    '#tk .tk-ph .no{display:flex;align-items:center;justify-content:center;text-align:center;font-size:14px;color:#8A8270;padding:6px}' +
    '#tk .bar{height:14px;background:#EFE7D6;border-radius:999px;overflow:hidden;margin:6px 0 4px}#tk .bar i{display:block;height:100%;border-radius:999px}' +
    '#tk .sc{display:flex;justify-content:space-between;align-items:baseline;gap:10px;font-weight:700}#tk .sc b{font-size:26px;color:#1E4D3B;white-space:nowrap}' +
    '#tk .note{font-size:16px;color:#6E685C;margin:2px 0 14px}' +
    '#tk textarea{width:100%;min-height:120px;font-size:18px;padding:12px;border:1px solid #D9CFB8;border-radius:12px;font-family:inherit;box-sizing:border-box}' +
    '#tk .stars{display:flex;gap:4px;margin:4px 0 12px}#tk .stars button{font-size:34px;line-height:1;background:none;border:0;color:#D9CFB8;cursor:pointer;padding:2px 4px;min-width:44px;min-height:44px}' +
    '#tk .stars button.on{color:#D4A855}#tk .tk-btn{display:block;width:100%;background:#1E4D3B;color:#fff;border:0;border-radius:14px;padding:16px;font-size:20px;font-weight:700;cursor:pointer;text-align:center;text-decoration:none;box-sizing:border-box}' +
    '#tk .tk-btn.gold{background:#D4A855;color:#1B1A17}#tk .tk-btn+.tk-btn{margin-top:10px}' +
    '#tk .warn{background:#FBF1DA;border:1px solid #E9D3A0;border-radius:14px;padding:12px 14px;margin:8px 0 12px}' +
    '#tk ul,#tk ol{padding-left:22px;margin:6px 0}#tk li{margin:6px 0}' +
    '#tk .path{border:2px solid #E8DFCB;border-radius:14px;padding:12px 14px;margin:10px 0}#tk .path.hot{border-color:#D4A855;background:#FFFBF1}' +
    '#tk .path b{color:#1E4D3B}#tk .tag{display:inline-block;font-size:14px;background:#E7EFEA;color:#1E4D3B;border-radius:999px;padding:2px 10px;margin-left:6px;font-weight:700}' +
    '#tk .kq{display:grid;grid-template-columns:1fr 1fr;gap:10px}#tk .kq div{background:#F7F3EA;border-radius:12px;padding:10px 12px}' +
    '#tk .kq span{display:block;font-size:15px;color:#6E685C}#tk .kq strong{font-size:22px;color:#1E4D3B}' +
    '#tk .foot{text-align:center;color:#6E685C;font-size:15px;margin-top:22px;line-height:1.6}#tk .foot b{color:#1E4D3B;font-size:17px}' +
    '#tk .muted{color:#6E685C;font-size:16px}';

  var TEN4 = [
    ['dd', 'Dinh dưỡng kháng viêm', 'Điểm kháng viêm từng ngày, độ sát calo mục tiêu và số ly nước.'],
    ['tap', 'Tập luyện trẻ hoá ti thể', 'Số phút tập mỗi tuần so với 150 phút khuyến nghị và số ngày có tập.'],
    ['ngu', 'Giấc ngủ', 'Tỉ lệ đêm ngủ đủ 7–9 giờ và chất lượng giấc ngủ chị tự chấm.'],
    ['nhip', 'Nhịp độ sinh học', 'Báo cáo đều mỗi ngày, giờ ngủ và giờ thức đều đặn, ghi đủ các bữa.']
  ];
  var COACH = ['SBODY Coach dinh dưỡng (trợ lý tự động)', 'Coach thể lực (trợ lý tự động)', 'SBODY Care dinh dưỡng (trợ lý người thật)', 'Coach thể lực (trợ lý người thật)'];
  var KHOA = ['Dinh dưỡng, vận động, lối sống cho mẹ bầu', 'Tuổi teen từ 13–19 tuổi', 'Các bạn chuẩn bị đi du học, học đại học xa nhà',
    'Nâng cao sức khoẻ thể chất và tinh thần', 'Phục hồi sau phẫu thuật, chấn thương, hạn chế vận động', 'Người đang điều trị ung thư',
    'Người sau khi điều trị ung thư', 'Bệnh viêm mạn tính: mỡ máu, tiểu đường, gan nhiễm mỡ'];
  var XN = [['Albumin', 'đạm trong máu, phản ánh dinh dưỡng và chức năng gan'], ['Creatinine', 'chức năng thận'], ['Glucose lúc đói', 'đường huyết'],
    ['CRP siêu nhạy (hs-CRP)', 'mức viêm trong cơ thể'], ['Tỉ lệ bạch cầu lympho (%)', 'sức đề kháng'], ['MCV', 'kích thước hồng cầu'],
    ['RDW', 'độ đồng đều hồng cầu'], ['ALP (phosphatase kiềm)', 'gan, mật và xương'], ['Số lượng bạch cầu (WBC)', 'tình trạng viêm, miễn dịch']];

  var mau = function (x) { return x >= 80 ? '#2F7A4F' : x >= 60 ? '#D4A855' : '#B4412F'; };
  function the4(d) {
    return TEN4.map(function (t) { var x = d[t[0]] || 0;
      return '<div class="sc"><span>' + nb(t[1]) + '</span><b>' + x + '/100</b></div><div class="bar"><i style="width:' + x + '%;background:' + mau(x) + '"></i></div><p class="note">' + nb(t[2]) + '</p>';
    }).join('') + '<p class="muted">Số ngày có báo cáo: ' + d.soNgay + '/' + d.tongNgay + ' ngày · Tập trung bình ' + d.phutTuan + ' phút/tuần · Điểm kháng viêm trung bình ' + d.kvTB + '/10</p>';
  }
  var SO = [['Cân nặng (kg)', 'Cân nặng (kg)', -1], ['BMI', 'BMI', -1], ['Mỡ cơ thể (%)', 'Mỡ cơ thể (%)', -1], ['Cơ bắp (%)', 'Cơ bắp (%)', 1],
    ['Tuổi sinh học', 'Tuổi sinh học', -1], ['Vòng 1 (cm)', 'Vòng 1 (cm)', 0], ['Vòng 2 (cm)', 'Vòng 2 (cm)', -1], ['Vòng 3 (cm)', 'Vòng 3 (cm)', 0]];
  function bangSoDo(s) {
    var a = s.dau || {}, b = s.cuoi || {};
    var rows = SO.filter(function (k) { return a[k[0]] !== '' && a[k[0]] != null || b[k[0]] !== '' && b[k[0]] != null; }).map(function (k) {
      var x = parseFloat(a[k[0]]), y = parseFloat(b[k[0]]), c = '';
      if (!isNaN(x) && !isNaN(y)) { var d = Math.round((y - x) * 10) / 10, cls = d === 0 || k[2] === 0 ? 'eq' : (d * k[2] > 0 ? 'up' : 'dn'); c = '<span class="' + cls + '">' + (d > 0 ? '+' : '') + d + '</span>'; }
      return '<tr><td>' + k[1] + '</td><td>' + esc(a[k[0]] === '' || a[k[0]] == null ? '–' : a[k[0]]) + '</td><td>' + esc(b[k[0]] === '' || b[k[0]] == null ? '–' : b[k[0]]) + '</td><td>' + c + '</td></tr>';
    }).join('');
    var h = '<table><tr><th>Chỉ số</th><th>Ngày đầu<br>' + esc(a['Ngày đo'] || '') + '</th><th>Ngày cuối<br>' + esc(b['Ngày đo'] || '') + '</th><th>Thay đổi</th></tr>' + (rows || '<tr><td colspan="4">Chưa có số đo</td></tr>') + '</table>';
    h += '<p class="note">Màu xanh là thay đổi có lợi, màu đỏ là cần cải thiện thêm. Số đo lấy từ cân sinh học chị đã gửi.</p>';
    return h;
  }
  function anh3(s) {
    var o = function (x, k) { return x && x[k] ? '<img src="' + esc(x[k]) + '" alt="">' : '<div class="no">Chưa có ảnh</div>'; };
    var a = s.dau, b = s.cuoi;
    return '<div class="tk-ph"><span></span><span class="hd">Mặt trước</span><span class="hd">Nghiêng</span><span class="hd">Mặt sau</span>' +
      '<span class="lb">Ngày<br>đầu</span>' + o(a, 'Ảnh mặt trước') + o(a, 'Ảnh nghiêng') + o(a, 'Ảnh mặt sau') +
      '<span class="lb">Ngày<br>cuối</span>' + o(b, 'Ảnh mặt trước') + o(b, 'Ảnh nghiêng') + o(b, 'Ảnh mặt sau') + '</div>' +
      '<p class="note">Ảnh chỉ hiện cho riêng chị, SBODY không chia sẻ khi chưa có sự đồng ý của chị.</p>';
  }
  function khaoSat(k, phase) {
    var a = k.dau, b = k.sau, T = ['S', 'B', 'O', 'D', 'Y'];
    var h = '';
    if (a || b) {
      h += '<div class="kq"><div><span>Điểm sống khoẻ ngày bắt đầu' + (a ? ' (' + esc(a['Thời gian']) + ')' : '') + '</span><strong>' + (a ? esc(a['Điểm /100']) + '/100' : '–') + '</strong></div>' +
        '<div><span>Điểm sau khoá học' + (b ? ' (' + esc(b['Thời gian']) + ')' : '') + '</span><strong>' + (b ? esc(b['Điểm /100']) + '/100' : 'Chưa làm lại') + '</strong></div></div>';
      if (a && b) h += '<table style="margin-top:10px"><tr><th>Trụ</th><th>Đầu</th><th>Sau</th></tr>' + T.map(function (t) { return '<tr><td>' + t + '</td><td>' + esc(a[t]) + '</td><td>' + esc(b[t]) + '</td></tr>'; }).join('') + '</table>';
    }
    if (!b && phase === 'tong_ket') h += '<div class="warn">' + nb('Chị làm lại phiếu khảo sát điểm sống khoẻ để so sánh với ngày bắt đầu. Dùng đúng số điện thoại đã đăng ký.') + '</div>';
    if (phase === 'tong_ket') h += '<a class="tk-btn gold" href="/khao-sat" target="_blank" rel="noopener">Làm lại khảo sát điểm sống khoẻ</a>';
    return h;
  }
  function nhacSoDo(s) {
    if (s.cuoi && s.cuoi['Ảnh mặt trước']) return '';
    return '<div class="warn">' + nb('Chị chưa gửi số đo cân sinh học và 3 ảnh (mặt trước, nghiêng, mặt sau) ngày cuối. Chị vào Khu học viên, mục Số đo và ảnh của tôi để gửi trong 2 ngày tổng kết nhé.') + '</div>' +
      '<a class="tk-btn" href="/hoc-vien/">Gửi số đo và ảnh ngày cuối</a>';
  }
  function sao(i, v, ro) {
    var h = '<div class="stars" data-i="' + i + '">';
    for (var k = 1; k <= 5; k++) h += '<button type="button"' + (ro ? ' disabled' : '') + ' class="' + (k <= v ? 'on' : '') + '" data-v="' + k + '" aria-label="' + k + ' sao">★</button>';
    return h + '</div>';
  }
  function chan() {
    return '<div class="foot"><b>SBODY Academy</b><br>Đồng hành triệu gia đình khoẻ đẹp từ gốc<br>Hotline 0938 223 770 | 0972 724 626 (Zalo) | 0985 851 885<br>info@sbodyacademy.com · 98 Lâm Văn Bền, P. Tân Hưng, TP.HCM</div>';
  }

  function goiY(d) { // gợi ý lộ trình nổi bật theo số đo
    var a = d.sodo.dau || {}, b = d.sodo.cuoi || a, fat = parseFloat(b['Mỡ cơ thể (%)']), mus = parseFloat(b['Cơ bắp (%)']);
    if (!isNaN(fat) && fat >= 30) return 2;
    if (!isNaN(mus) && mus < 30) return 1;
    return 3;
  }
  function lotrinh(d) {
    var hot = goiY(d), P = [
      [1, 'Tăng cơ', 'Tập kháng lực tăng dần kết hợp đủ đạm theo cân nặng, giữ khối cơ để chuyển hoá khoẻ và chậm lão hoá.'],
      [2, 'Giảm mỡ', 'Giảm mỡ nội tạng và mỡ toàn thân bằng thực đơn kháng viêm, kiểm soát calo và tập ngắt quãng cường độ cao.'],
      [3, 'Điêu khắc body', 'Tập luyện và dinh dưỡng phục vụ mục tiêu hình thể cụ thể: vòng eo, vòng mông, bắp tay, tư thế.']];
    var h = P.map(function (p) { return '<div class="path' + (p[0] === hot ? ' hot' : '') + '"><b>' + p[0] + '. ' + p[1] + '</b>' + (p[0] === hot ? '<span class="tag">SBODY gợi ý cho chị</span>' : '') + '<br>' + nb(p[2]) + '</div>'; }).join('');
    h += '<div class="path"><b>4. Các khoá chuyên sâu</b> <span class="tag">Đang bổ sung</span><ul>' + KHOA.map(function (k) { return '<li>' + nb(k) + '</li>'; }).join('') + '</ul>' +
      '<span class="muted">' + nb('SBODY Academy có các khoá học chuyên sâu điều chỉnh lối sống mang tính cá nhân hoá. Chuyên gia sẽ tư vấn khoá phù hợp với tình trạng của chị.') + '</span></div>';
    return h;
  }
  function xetNghiem() {
    return '<p>' + nb('SBODY khuyến nghị chị làm xét nghiệm tổng quát trước khi bắt đầu khoá học và làm lại sau 3–6 tháng thay đổi lối sống, để so sánh tuổi sinh học. Bộ 9 chỉ số sau được dùng để tính tuổi sinh học (PhenoAge):') + '</p><ol>' +
      XN.map(function (x) { return '<li><b>' + x[0] + '</b>: ' + nb(x[1]) + '</li>'; }).join('') + '</ol>' +
      '<p class="note">' + nb('Cả 9 chỉ số nằm trong 3 xét nghiệm máu thường quy: sinh hoá máu (CMP), công thức máu có công thức bạch cầu (CBC) và CRP siêu nhạy. Chị nhịn ăn 8–12 giờ trước khi lấy máu và gửi kết quả cho SBODY Care.') + '</p>';
  }

  function veTongKet(d) {
    var h = '<div class="tk-top"><span class="tk-chip">Tổng kết khoá học</span><h1>' + nb('Chúc mừng chị ' + (d.name || '') + ' đã hoàn thành ' + (d.goi || 'khoá học')) + '</h1>' +
      '<p>Khoá học: ' + dmy(d.bd) + ' – ' + dmy(d.kt) + '</p><p>' + nb('Nhật ký đã đóng. Chị có đến hết ngày ' + dmy(d.han) + ' để hoàn thành tổng kết. Từ ngày ' + dmy(d.phatHanh) + ' chị sẽ nhận Bản đánh giá & khuyến nghị sau khoá học.') + '</p></div>';
    h += '<div class="tk-card"><h2>1. Chỉ số cân sinh học: ngày đầu và ngày cuối</h2>' + bangSoDo(d.sodo) + nhacSoDo(d.sodo) + '</div>';
    h += '<div class="tk-card"><h2>2. Ảnh 3 mặt: ngày đầu và ngày cuối</h2>' + anh3(d.sodo) + '</div>';
    h += '<div class="tk-card"><h2>3. Điểm 4 trụ trong khoá học</h2>' + the4(d.diem) + '</div>';
    h += '<div class="tk-card"><h2>4. Điểm sống khoẻ: làm lại khảo sát</h2>' + khaoSat(d.khaosat, 'tong_ket') + '</div>';
    h += '<div class="tk-card"><h2>5. Cảm nhận của chị sau khoá học</h2><p class="note">' + nb('Chị cảm nhận cơ thể, giấc ngủ, năng lượng, tinh thần và thói quen thay đổi thế nào?') + '</p><textarea id="tkNx" maxlength="3000">' + esc(d.hv.nhanxet) + '</textarea></div>';
    h += '<div class="tk-card"><h2>6. Đánh giá chất lượng Coach</h2><p class="note">' + nb('Chị chấm 1–5 sao cho từng trợ lý. Góp ý của chị giúp SBODY Academy nâng cấp dịch vụ coach trong tương lai.') + '</p>' +
      COACH.map(function (c, i) { return '<div><b>' + nb(c) + '</b>' + sao(i, d.hv.sao[i] || 0) + '</div>'; }).join('') +
      '<b>Góp ý cho SBODY</b><textarea id="tkGy" maxlength="3000" style="margin-top:6px">' + esc(d.hv.gopy) + '</textarea></div>';
    h += '<button class="tk-btn" id="tkSave">Lưu tổng kết</button><p class="muted" id="tkMsg" style="text-align:center;margin-top:8px">' + (d.hv.luc ? 'Đã lưu lúc ' + esc(d.hv.luc) + '. Chị vẫn sửa được đến hết ngày ' + dmy(d.han) + '.' : '') + '</p>';
    return h + chan();
  }
  function veDanhGia(d) {
    var g = d.dg || {}, dm = d.diem;
    var h = '<div class="tk-top"><span class="tk-chip">Đánh giá & khuyến nghị sau khoá học</span><h1>' + nb('Bản đánh giá của chị ' + (d.name || '')) + '</h1>' +
      '<p>' + esc(d.goi || '') + ' · ' + dmy(d.bd) + ' – ' + dmy(d.kt) + '</p><p style="font-size:24px;color:#fff"><b>Điểm tổng: ' + dm.tong + '/100</b></p></div>';
    h += '<div class="tk-card"><h2>1. Điểm 4 trụ</h2>' + the4(dm) + '</div>';
    h += '<div class="tk-card"><h2>2. Thay đổi chỉ số cân sinh học</h2>' + bangSoDo(d.sodo) + '</div>';
    h += '<div class="tk-card"><h2>3. Ảnh 3 mặt: ngày đầu và ngày cuối</h2>' + anh3(d.sodo) + '</div>';
    h += '<div class="tk-card"><h2>4. Điểm sống khoẻ trước và sau</h2>' + khaoSat(d.khaosat, 'da_danh_gia') + '</div>';
    h += '<div class="tk-card"><h2>5. Phân tích chuyên môn</h2>' +
      (g.tot ? '<p><b style="color:#2F7A4F">Điểm tiến bộ:</b> ' + nb(g.tot) + '</p>' : '') +
      (g.yeu ? '<p><b style="color:#B4412F">Điểm còn tồn tại:</b> ' + nb(g.yeu) + '</p>' : '') +
      (g.duyet && g.nx ? '<p>' + nb(g.nx).replace(/\n/g, '<br>') + '</p>' + (g.nguoi ? '<p class="muted">Chuyên gia nhận xét: ' + esc(g.nguoi) + '</p>' : '')
        : '<div class="warn">' + nb('Chuyên gia SBODY đang hoàn thiện nhận xét chuyên môn cho chị. Phần này sẽ tự hiện khi chuyên gia duyệt.') + '</div>') + '</div>';
    h += '<div class="tk-card"><h2>6. Lộ trình kế tiếp SBODY gợi ý</h2>' + (g.duyet && g.lotrinh ? '<div class="path hot"><b>Chuyên gia đề xuất riêng cho chị</b><br>' + nb(g.lotrinh).replace(/\n/g, '<br>') + '</div>' : '') + lotrinh(d) + '</div>';
    h += '<div class="tk-card"><h2>7. Xét nghiệm 9 chỉ số tuổi sinh học</h2>' + xetNghiem() + '</div>';
    if (d.hv.nhanxet || d.hv.sao.some(Boolean)) h += '<div class="tk-card"><h2>8. Cảm nhận và đánh giá của chị</h2>' + (d.hv.nhanxet ? '<p>' + nb(d.hv.nhanxet).replace(/\n/g, '<br>') + '</p>' : '') +
      COACH.map(function (c, i) { return d.hv.sao[i] ? '<div><b>' + nb(c) + '</b>' + sao(i, d.hv.sao[i], true) + '</div>' : ''; }).join('') + (d.hv.gopy ? '<p class="muted">Góp ý: ' + nb(d.hv.gopy) + '</p>' : '') + '</div>';
    h += '<a class="tk-btn gold" href="https://zalo.me/0972724626" target="_blank" rel="noopener">Đăng ký tham vấn lộ trình kế tiếp</a><a class="tk-btn" href="/hoc-vien/">Về Khu học viên</a>';
    return h + chan();
  }

  function gan(d) {
    var root = document.getElementById('tk');
    root.innerHTML = d.phase === 'tong_ket' ? veTongKet(d) : veDanhGia(d);
    window.scrollTo(0, 0);
    root.querySelectorAll('.stars:not([data-ro]) button:not([disabled])').forEach(function (b) {
      b.onclick = function () { var w = b.parentNode, v = +b.dataset.v; w.dataset.v = v; w.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', +x.dataset.v <= v); }); };
    });
    root.querySelectorAll('.stars').forEach(function (w) { w.dataset.v = w.querySelectorAll('button.on').length; });
    var s = document.getElementById('tkSave');
    if (s) s.onclick = function () {
      var m = document.getElementById('tkMsg'); s.disabled = true; m.textContent = 'Đang lưu…';
      var stars = [].map.call(root.querySelectorAll('.stars'), function (w) { return +w.dataset.v || 0; });
      api({ type: 'tkluu', nhanxet: document.getElementById('tkNx').value, gopy: document.getElementById('tkGy').value, sao: stars }).then(function (r) {
        s.disabled = false; m.textContent = r && r.ok ? 'Đã lưu lúc ' + r.at + '. Cảm ơn chị đã chia sẻ.' : (r && r.error) || 'Chưa lưu được, chị thử lại nhé.';
      }).catch(function () { s.disabled = false; m.textContent = 'Chưa lưu được, chị thử lại nhé.'; });
    };
  }
  function batDau() {
    if (DONE) return; DONE = true;
    if (!document.getElementById('tkCss')) { var st = document.createElement('style'); st.id = 'tkCss'; st.textContent = CSS; document.head.appendChild(st); }
    var root = document.createElement('div'); root.id = 'tk'; root.innerHTML = '<p style="text-align:center;padding:60px 0">Đang mở phần tổng kết khoá học…</p>';
    document.body.appendChild(root); document.documentElement.classList.add('tk-on');
    api({ type: 'tkdoc' }).then(function (d) {
      if (!d || !d.ok) { root.innerHTML = '<div class="tk-card">' + esc((d && d.error) || 'Chưa mở được phần tổng kết.') + '</div>'; return; }
      if (d.phase === 'dang_hoc') { DONE = false; root.remove(); document.documentElement.classList.remove('tk-on'); return; }
      gan(d);
    }).catch(function () { root.innerHTML = '<div class="tk-card">Mất kết nối, chị tải lại trang nhé.</div>'; });
  }
})();
