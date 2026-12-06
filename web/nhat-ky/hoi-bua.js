/* 05/12 (v13): Ô chat "Hỏi về bữa này" ngay dưới phần phân tích dinh dưỡng.
   - Học viên chọn Cả bữa hoặc từng đĩa, hỏi tăng/giảm/thay món.
   - SBODY Coach trả lời ngay (máy chủ: type "nkbuahoi", to "ai"; không có máy chủ thì tự tính theo số liệu đĩa).
   - "Nhờ SBODY Care": gửi câu hỏi kèm số liệu đĩa cho SBODY Care (type "nkbuahoi", to "care");
     Care trả lời trong thẻ "Tin nhắn Coach" của Google Sheet, câu trả lời hiện lại đúng trong ô chat của bữa đó.
   Cần bua-don-gian.js gọi window.__hbHtml(mid, c, dia, edit). */
(function () {
  "use strict";
  const TEN = {sang: "Bữa sáng", phusang: "Bữa phụ sáng", trua: "Bữa trưa", xe: "Bữa xế", toi: "Bữa tối"};
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  const fm = n => Math.round(n || 0).toLocaleString("vi-VN");
  const r5 = g => Math.max(5, Math.round(g / 5) * 5);
  const bo = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
  const homNay = () => new Date().toLocaleDateString("sv-SE", {timeZone: "Asia/Ho_Chi_Minh"});
  const gio = () => new Date().toLocaleTimeString("vi-VN", {timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit"});
  const demo = () => !window.__nkC;
  const toast = m => { try { window.toast(m); } catch (e) {} };

  // Bảng 100 kcal chuẩn SBODY (cân sống), dùng để gợi ý thêm / đổi món
  const THEM = {
    ddv: [["ức gà bỏ da", 70, 22], ["cá diêu hồng", 100, 20], ["1 trứng + 2 lòng trắng", 0, 13]],
    dtv: [["đậu hũ chắc", 80, 9], ["edamame", 80, 9], ["sữa đậu nành không đường", 300, 9]],
    xo: [["bông cải xanh", 300, 0], ["cải thìa + 120 g cà rốt", 300, 0], ["rau ngót + 100 g bí đỏ", 280, 0]],
    tb: [["khoai lang", 115, 0], ["cơm gạo lứt chín", 90, 0], ["yến mạch khô", 26, 0]]
  };
  const DOI = {
    tbx: "đổi sang 115 g khoai lang hoặc 90 g cơm gạo lứt (khoảng 100 kcal)",
    tb: "có thể đổi qua lại: 115 g khoai lang = 90 g cơm gạo lứt = 26 g yến mạch (đều khoảng 100 kcal)",
    ddv: "đổi qua lại: 70 g ức gà = 100 g cá diêu hồng = 65 g bò nạc (đều khoảng 100 kcal)",
    dtv: "đổi qua lại: 80 g đậu hũ chắc = 120 g đậu hũ non = 80 g edamame",
    xo: "đổi qua lại: 300 g bông cải xanh = 280 g rau ngót + 100 g bí đỏ",
    tc: "đổi qua lại: 160 g kiwi = 165 g thanh long = 150 g ổi (khoảng 100 kcal)",
    xau: "món này nên bỏ, thay bằng rau luộc hoặc 1 phần đạm nạc",
    beo: "giữ khoảng 1 thìa dầu ô liu hoặc 1/4 quả bơ là đủ"
  };
  // Món hay hỏi thêm: [từ khoá không dấu, tên, kcal 1 phần, mô tả phần, nhóm]
  const MON = [
    ["com gao (luc|lut|lt|lu|nut|den|tim)", "1 chén cơm gạo lứt", 170, "khoảng 150 g", "tb"], ["gao (luc|lut|lt|den|tim)", "1 chén cơm gạo lứt", 170, "khoảng 150 g", "tb"],
    ["(cu tu|khoai tu|cu mo|khoai mo|khoai so|cu mai|hoai son)", "1 phần củ từ, khoai mỡ", 100, "khoảng 100 g", "tb"], ["(yen mach|oat)", "1 phần yến mạch", 150, "40 g khô", "tb"],
    ["(khoai mon|khoai tay|khoai mi|cu mi|(^|\\s)san|cu san|(^|\\s)ngo|(^|\\s)bap)", "1 phần khoai, sắn, ngô", 100, "khoảng 100 đến 130 g", "tb"],
    ["(nguyen cam|nguyen hat|lua mach|kieu mach|gao mam|ngu coc|quinoa|diem mach)", "1 phần ngũ cốc nguyên cám", 100, "khoảng 40 g bánh mì nguyên cám hoặc 85 g hạt đã nấu", "tb"],
    ["chuoi", "1 quả chuối", 90, "1 quả vừa khoảng 100 g", "tc"], ["tao", "1 quả táo", 80, "1 quả vừa khoảng 150 g", "tc"],
    ["cam", "1 quả cam", 60, "1 quả vừa khoảng 130 g", "tc"], ["xoai", "1 phần xoài", 100, "khoảng 165 g", "tc"],
    ["oi", "1 quả ổi", 70, "khoảng 150 g", "tc"], ["thanh long", "1 phần thanh long", 100, "khoảng 165 g", "tc"],
    ["trung", "1 quả trứng", 75, "1 quả gà vừa", "ddv"], ["sua chua", "1 hộp sữa chua không đường", 60, "100 g", "ddv"],
    ["sua dau", "1 ly sữa đậu nành không đường", 100, "300 ml", "dtv"], ["sua", "1 ly sữa tươi không đường", 120, "200 ml", "ddv"],
    ["hat", "1 nắm hạt", 90, "khoảng 15 g", "beo"], ["khoai lang", "1 củ khoai lang", 100, "khoảng 115 g", "tb"],
    ["banh mi", "1 ổ bánh mì", 250, "1 ổ nhỏ khoảng 90 g", "tbx"], ["com", "1 chén cơm trắng", 200, "khoảng 150 g", "tbx"],
    ["bun", "1 tô bún", 300, "1 tô vừa", "tbx"], ["pho", "1 tô phở", 400, "1 tô vừa", "tbx"], ["mi goi", "1 gói mì", 350, "1 gói 75 g", "tbx"], ["xoi", "1 gói xôi", 350, "khoảng 150 g", "tbx"],
    ["che", "1 ly chè", 250, "1 ly vừa", "xau"], ["tra sua", "1 ly trà sữa", 350, "1 ly vừa", "xau"], ["banh ngot", "1 cái bánh ngọt", 300, "1 cái vừa", "xau"]
  ];
  function monHoi(q) { for (const m of MON) if (new RegExp("(^|\\s)" + m[0] + "(\\s|$|\\?|,|\\.)").test(q)) return m; return null; }
  const SUCKHOE = /(dau bung|dau da day|benh|thuoc|tieu duong|duong huyet|huyet ap|mang thai|bau|cho con bu|di ung|chong mat|met|kinh nguyet|ky kinh|tao bon|di long|gout|than|gan|tim mach|bac si)/;

  // ---------- SBODY Coach tự tính trả lời theo số liệu đĩa ----------
  function huongHv() { try { if (window.huongHv) return window.huongHv(); const p = window.plan && window.plan(); return (p && p.huong) || "giam"; } catch (e) { return "giam"; } }
  function toiTinhBot(huong, c) {
    const NAM = "Bữa tối chị ăn nhiều rau, chất xơ và đạm nạc (cá, đậu phụ, ức gà, trứng), thêm chút chất béo tốt từ hạt hoặc dầu ô liu nguyên chất. Tinh bột tốt (gạo lứt, khoai lang, các loại củ, ngũ cốc nguyên cám) chị dồn vào bữa sáng và bữa trưa nhé.";
    if (huong === "tang") {
      const x = THEM.tb[0], co = (c && c.tbg > 0) ? `Bữa này đang có khoảng ${fm(c.tbg)} g tinh bột, chị giữ nhé. ` : `Bữa này chưa có tinh bột, chị thêm khoảng ${x[1]} g ${x[0]} (khoảng 100 kcal). `;
      return "Dạ chị, chị đang cần tăng cân nên bữa tối vẫn ăn tinh bột tốt và ăn đủ 5 chất: chất xơ (rau), đạm thực vật (đậu phụ, các loại đậu), đạm động vật (cá, thịt nạc, trứng), tinh bột tốt (gạo lứt, khoai lang, các loại củ, ngũ cốc nguyên cám) và chất béo tốt từ hạt, quả bơ hoặc dầu ô liu nguyên chất. " + co + "Khoai, củ chị luộc, hấp hoặc nướng, không chiên rán vì chiên rán thêm calo dầu và bị trừ điểm.";
    }
    if (huong === "giu") return "Dạ chị, chị đang giữ cân nên bữa tối vẫn hạn chế tinh bột: buổi tối cơ thể không dùng nhiều năng lượng, tinh bột dư dễ tích thành mỡ. " + NAM;
    return "Dạ chị, chị đang giảm cân nên bữa tối hạn chế tinh bột. Buổi tối cơ thể không dùng nhiều năng lượng, nên cắt tinh bột bữa tối giúp cơ thể đốt mỡ, giảm cân theo mục tiêu đề ra. " + NAM;
  }

  function traLoi(mid, c, cau, dTen) {
    const q = bo(cau), kc = c.kc || 400, over = Math.round((c.kcal || 0) - kc);
    // 05/12 (v22): bữa tối theo mục tiêu. Giảm, giữ cân: tối cắt tinh bột. Tăng cân: tối vẫn đủ 5 chất.
    const huong = huongHv(), tang = huong === "tang", toi = mid === "toi" && !tang;
    const items = (c.items || []).filter(x => x.k > 0 && x.g > 0);
    const ve = dTen ? `Với ${dTen}` : "Với cả bữa này";
    const out = [];
    const bot = () => {
      if (over <= kc * 0.05) { out.push(`${ve}, calo đang vừa (${fm(c.kcal)} / ${fm(kc)} kcal), chị chưa cần bớt món nào.`); return; }
      const top = items.slice().sort((a, b) => b.k - a.k).slice(0, 2); let con = over; const g = [];
      top.forEach(x => { if (con <= 0) return; const kpg = x.k / x.g, cat = Math.min(x.g * 0.6, con / kpg); const gg = r5(cat); g.push(`bớt khoảng ${gg} g ${x.n} (còn ${r5(x.g - gg)} g, giảm khoảng ${fm(gg * kpg)} kcal)`); con -= gg * kpg; });
      out.push(`${ve} đang vượt khoảng ${fm(over)} kcal. Chị ${g.length ? g.join("; ") : "bớt khoảng 1/3 khẩu phần tinh bột và đồ chiên"}.`);
      if (items.some(x => x.nhom === "xo")) out.push("Rau giữ nguyên hoặc ăn thêm, không cần bớt.");
    };
    const them = () => {
      const con = Math.round(kc - (c.kcal || 0)), n = c.nhom || {}, g = [];
      if (n.ddv !== "du" && n.dtv !== "du") { const x = THEM.ddv[0]; g.push(`thêm ${x[1]} g ${x[0]} (khoảng 100 kcal, ${x[2]} g đạm)`); }
      if (n.xo !== "du") { const x = THEM.xo[0]; g.push(`thêm ${x[1]} g ${x[0]} (khoảng 100 kcal, nhiều chất xơ)`); }
      if (!toi && (n.tb === "khong") && con > 150) { const x = THEM.tb[0]; g.push(`thêm ${x[1]} g ${x[0]} (khoảng 100 kcal)`); }
      if (con <= kc * 0.1 && !g.length) { out.push(`${ve} đã đủ calo (${fm(c.kcal)} / ${fm(kc)} kcal) và đủ nhóm chất, chị không cần ăn thêm.`); return; }
      out.push(con > 0 ? `${ve} chị còn khoảng ${fm(con)} kcal.` : `${ve} đã đủ calo, chỉ nên thêm rau.`);
      if (con <= 0) { out.push(`Chị ${`thêm ${THEM.xo[0][1]} g ${THEM.xo[0][0]}`} nếu còn đói, rau gần như không làm vượt calo.`); return; }
      if (g.length) out.push("Gợi ý: " + g.slice(0, 2).join("; ") + ".");
      if (toi) out.push("Bữa tối chuẩn SBODY không thêm tinh bột.");
    };
    const doi = () => {
      const xs = items.slice().sort((a, b) => (b.nhom === "tbx" || b.nhom === "xau") - (a.nhom === "tbx" || a.nhom === "xau") || b.k - a.k).slice(0, 2);
      if (!xs.length) { out.push("Chị ghi thêm tên món cần đổi, em gợi ý món tương đương nhé."); return; }
      xs.forEach(x => out.push(`${x.n}: ${DOI[x.nhom] || "giữ khẩu phần như hiện tại"}.`));
    };
    const TBQ = /(tinh bot|\bcom\b|khoai|\bcu\b|banh mi|\bbun\b|\bpho\b|\bmi\b|\bgao\b|ngu coc|yen mach|carb)/;
    if (TBQ.test(q) && (mid === "toi" || /\b(toi|buoi toi|dem|ban dem)\b/.test(q)) && !/(sang|trua)/.test(q)) {
      out.push(toiTinhBot(huong, c));
      if (SUCKHOE.test(q)) out.push("Câu hỏi có liên quan sức khoẻ, chị bấm \u201cNhờ SBODY Care\u201d để người thật xem kỹ giúp chị.");
      return out.join(" ");
    }
    const mh = /(them|an|uong|duoc khong|co nen)/.test(q) && !/(bot|giam|doi|thay)/.test(q) ? monHoi(q) : null;
    if (mh) {
      const con = Math.round(kc - (c.kcal || 0)), k = mh[2];
      if (mh[4] === "xau") out.push(`${mh[1]} khoảng ${k} kcal, nhiều đường, SBODY khuyên chị không ăn thêm. Nếu thèm ngọt, chị ăn 1 phần trái cây ít ngọt như ổi hoặc thanh long.`);
      else if (mh[4] === "tbx" && !toi) out.push(`${mh[1]} khoảng ${k} kcal là tinh bột tinh chế, đường huyết tăng nhanh và dễ gây viêm, nên SBODY không tính là tinh bột tốt. Chị ${DOI.tbx}.`);
      else if (toi && (mh[4] === "tb" || mh[4] === "tbx" || mh[4] === "tc")) out.push(`Bữa tối chuẩn SBODY không thêm tinh bột và trái cây ngọt. ${mh[1]} chị để dành cho bữa xế ngày mai nhé.`);
      else if (k <= con + kc * 0.05) out.push(`${ve} chị còn khoảng ${fm(con)} kcal. ${mh[1]} (${mh[3]}) khoảng ${k} kcal, chị ăn được, vẫn trong mục tiêu.`);
      else if (con > k / 2) out.push(`${ve} chị còn khoảng ${fm(con)} kcal. ${mh[1]} khoảng ${k} kcal sẽ vượt khoảng ${fm(k - con)} kcal, chị ăn nửa phần là vừa.`);
      else out.push(`${ve} đã gần đủ calo (${fm(c.kcal)} / ${fm(kc)} kcal). ${mh[1]} khoảng ${k} kcal sẽ làm vượt mục tiêu, chị dời sang ${mid === "sang" ? "bữa phụ sáng" : mid === "trua" ? "bữa xế" : "bữa phụ hôm sau"} nhé.`);
    }
    else if (/(bot|giam|vuot|nhieu qua|an it|cat|bo bot)/.test(q.replace(/tinh bot/g, ""))) bot();
    else if (/(doi|thay)/.test(q)) doi();
    else if (/(dam|protein)/.test(q)) { out.push(`${ve} có khoảng ${fm(c.dam)} g đạm.`); (c.nhom && (c.nhom.ddv === "du" || c.nhom.dtv === "du")) ? out.push("Đạm đã đủ cho bữa này.") : out.push(`Chị thêm ${THEM.ddv[0][1]} g ${THEM.ddv[0][0]} (${THEM.ddv[0][2]} g đạm) hoặc ${THEM.dtv[0][1]} g ${THEM.dtv[0][0]}.`); }
    else if (/(rau|xo)/.test(q)) { out.push(`${ve} có khoảng ${fm(c.rau)} g rau, trái cây và ${String(c.xo || 0).replace(".", ",")} g chất xơ.`); out.push((c.nhom && c.nhom.xo === "du") ? "Rau đã đủ, giữ nhịp này nhé." : `Chị thêm ${THEM.xo[0][1]} g ${THEM.xo[0][0]} là đủ.`); }
    else if (/(tinh bot|com|khoai|banh mi|bun|pho|mi)/.test(q)) { out.push(toi ? "Bữa tối chuẩn SBODY không ăn tinh bột, chị thay bằng rau và đạm nạc." : `${ve} có khoảng ${fm(c.tbg)} g tinh bột.`); const laChien = n => /(chiên|rán|chien|ran)(\s|$)/i.test(n), tbAll = items.filter(x => x.nhom === "tb"), tot = tbAll.filter(x => !laChien(x.n)).map(x => x.n), tch = tbAll.filter(x => laChien(x.n)).map(x => x.n); if (tot.length && !toi) out.push(`${tot.join(", ").charAt(0).toUpperCase() + tot.join(", ").slice(1)} là tinh bột tốt (còn cám, nhiều chất xơ, đường huyết lên chậm), chị giữ được.`); if (tch.length && !toi) out.push(`${tch.join(", ").charAt(0).toUpperCase() + tch.join(", ").slice(1)} vẫn là tinh bột tốt nhưng chiên, rán ngấm dầu nên calo tăng (khoảng thêm 100 kcal mỗi 100 g) và bị trừ điểm kháng viêm. Lần sau chị luộc, hấp hoặc nướng nhé.`); else if (!toi) out.push(DOI.tb[0].toUpperCase() + DOI.tb.slice(1) + "."); const tc = items.filter(x => x.nhom === "tbx").map(x => x.n); if (tc.length) out.push(`${tc.join(", ")} là tinh bột tinh chế (đã xay xát, mất cám), làm đường huyết tăng nhanh và dễ gây viêm, nên SBODY không tính là tinh bột tốt. Chị ${DOI.tbx}.`); }
    else if (/(them|tang|doi bung|chua no|con doi|an them|du chua)/.test(q)) them();
    else if (/(cam on|thank)/.test(q)) out.push("Dạ không có gì ạ. Em luôn ở đây, chị cần tính lại món nào hay hỏi thêm gì cứ nhắn em nhé.");
    else if (/^(chao|hello|hi|alo)\b/.test(q)) out.push(`Dạ em chào chị. ${c.pt && c.pt.chot ? c.pt.chot + " " : ""}Chị muốn em gợi ý bớt, thêm hay đổi món nào cho bữa này ạ?`);
    else { out.push("em đang ở đây cùng chị."); if (c.pt && c.pt.chot) out.push("Nhắc lại chút: " + c.pt.chot.charAt(0).toLowerCase() + c.pt.chot.slice(1)); out.push("Chị muốn em xem giúp phần nào: bớt món cho vừa mục tiêu, thêm món cho đủ chất, hay đổi món tốt hơn? Nếu câu hỏi của chị nằm ngoài bữa ăn, em sẽ chuyển qua SBODY Care để được hỗ trợ ạ."); }
    if (SUCKHOE.test(q)) out.push("Câu hỏi có liên quan sức khoẻ, chị bấm \u201cNhờ SBODY Care\u201d để người thật xem kỹ giúp chị.");
    let txt = out.join(" ");
    if (txt && !/^D\u1ea1/.test(txt)) txt = "Dạ chị, " + txt.charAt(0).toLowerCase() + txt.slice(1);
    return txt;
  }

  // ---------- Lưu luồng chat ----------
  const LS = "sbody_hoibua_v1";
  let DB = {}; try { DB = JSON.parse(localStorage.getItem(LS) || "{}"); } catch (e) {}
  const luu = () => { try { localStorage.setItem(LS, JSON.stringify(DB)); } catch (e) {} };
  const khoa = mid => homNay() + "|" + mid;
  const the = (mid, i) => `#${homNay()}-${mid}-${i}`;
  const ui = {}; // {mid: {dia: 0|1..n, nhap: ""}}

  // Câu trả lời của SBODY Care từ Google Sheet (bản thật): tin có thẻ #ngày-bữa-đĩa
  function tuMayChu(mid) {
    const v = window.__nkMsgs, ms = (typeof v === "function" ? v() : v) || [], k = "#" + homNay() + "-" + mid + "-", r = [];
    ms.forEach(m => { const i = String(m.q || "").indexOf(k); if (i < 0 || !m.a || /SBODY Coach/i.test(m.coach || "")) return; const dia = +String(m.q).slice(i + k.length).split(/\D/)[0] || 0;
      r.push({who: "care", t: m.t || "", txt: m.a, dia, ten: m.coach || ""}); });
    return r;
  }

  function hop(mid) {
    const a = (DB[khoa(mid)] || []).slice();
    tuMayChu(mid).forEach(x => { if (!a.some(y => y.who === "care" && y.txt === x.txt)) a.push(x); });
    return a;
  }

  function nhan(d, i) { return d && (d.t || (d.cham && d.cham.mon && d.cham.mon[0]) || "") ? `Đĩa ${i}` : `Đĩa ${i}`; }
  function tenDia(d, i) { const c = d && d.cham; const n = c && (c.ten || (c.items || []).slice(0, 2).map(x => x.n).join(", ")); return `đĩa ${i}${n ? ": " + n : ""}`; }

  function hopHtml(mid, c, dia) {
    const u = ui[mid] || (ui[mid] = {dia: 0, nhap: ""});
    const list = (dia || []).filter(d => d && d.cham && d.cham.nguon !== "trong" && d.cham.nguon !== "cho" && d.cham.nguon !== "anh");
    const msgs = hop(mid);
    const chips = list.length > 1 ? `<div class="hb-ch">${[`<button class="hb-c${u.dia === 0 ? " on" : ""}" data-hbdia="0" data-hbm="${mid}">Cả bữa</button>`]
      .concat(dia.map((d, i) => d && d.cham && d.cham.nguon !== "trong" ? `<button class="hb-c${u.dia === i + 1 ? " on" : ""}" data-hbdia="${i + 1}" data-hbm="${mid}">${esc(nhan(d, i + 1))}</button>` : "")).join("")}</div>` : "";
    const tin = msgs.length ? `<div class="hb-th">${msgs.map(m => {
      const ai = m.who === "ai", care = m.who === "care";
      const lab = care ? "SBODY Care" + (m.mau ? " · trả lời mẫu" : "") : ai ? "SBODY Coach" : "Chị hỏi";
      return `<div class="hb-m ${m.who}"><div class="hb-l">${lab}${m.dia ? ` · đĩa ${m.dia}` : ""}<span>${esc(m.t || "")}</span></div><div class="hb-x">${esc(m.txt)}</div></div>`; }).join("")}</div>` : "";
    const cho = msgs.some(m => m.who === "hv" && m.care) && !msgs.some(m => m.who === "care") ? `<p class="hb-wait">Đã gửi SBODY Care. Care sẽ trả lời ngay trong khung này trong giờ làm việc.</p>` : "";
    return `<div class="card bd hb" id="hb-${mid}"><h3>Hỏi SBODY Coach về bữa này</h3>
<p class="bd-hint" style="margin:0 0 10px">Chị muốn bớt, thêm hay đổi món nào? SBODY Coach trả lời ngay theo đúng số liệu ${list.length > 1 ? "của từng đĩa" : "của đĩa"}. Cần người thật xem thì bấm <b>Nhờ SBODY&nbsp;Care</b>.</p>
${chips}${tin}${cho}
<div class="hb-q"><button data-hbq="Nên bớt món nào?" data-hbm="${mid}">Nên bớt món nào?</button><button data-hbq="Ăn thêm gì cho đủ chất?" data-hbm="${mid}">Ăn thêm gì cho đủ?</button><button data-hbq="Đổi món nào cho tốt hơn?" data-hbm="${mid}">Đổi món nào tốt hơn?</button></div>
<textarea class="bd-ta hb-ta" id="hbIn-${mid}" maxlength="500" placeholder="Ví dụ: em ăn thêm 1 quả chuối được không?">${esc(u.nhap)}</textarea>
<div class="hb-b"><button class="btn" data-hbsend="${mid}">Gửi SBODY Coach</button><button class="btn line" data-hbcare="${mid}">Nhờ SBODY&nbsp;Care</button></div></div>`;
  }

  const CTX = {}; // mid -> {c, dia}
  window.__hbHtml = function (mid, c, dia) {
    if (!c || c.nguon === "trong") return "";
    CTX[mid] = {c, dia: dia || []};
    css();
    return hopHtml(mid, c, dia);
  };

  function veLai(mid) {
    const el = document.getElementById("hb-" + mid), x = CTX[mid]; if (!el || !x) return;
    const tmp = document.createElement("div"); tmp.innerHTML = hopHtml(mid, x.c, x.dia); el.replaceWith(tmp.firstElementChild);
    const th = document.querySelector(`#hb-${mid} .hb-th`); if (th) th.scrollTop = th.scrollHeight;
  }

  function chon(mid) {
    const u = ui[mid] || {dia: 0}, x = CTX[mid]; if (!x) return null;
    const d = u.dia ? x.dia[u.dia - 1] : null;
    return d && d.cham ? {c: Object.assign({}, d.cham, {kc: x.c.kc, nhom: d.cham.nhom}), i: u.dia, ten: tenDia(d, u.dia)} : {c: x.c, i: 0, ten: ""};
  }

  function tomTat(mid, s) {
    const c = s.c, hg = huongHv(); return `Mục tiêu học viên: ${hg === "tang" ? "tăng cân" : hg === "giu" ? "giữ cân" : "giảm cân"}. ${TEN[mid] || "Bữa"}${s.i ? ", " + s.ten : ""}: ${fm(c.kcal)} / ${fm(c.kc)} kcal, đạm ${fm(c.dam)} g, xơ ${String(c.xo || 0).replace(".", ",")} g, rau ${fm(c.rau)} g, tinh bột ${fm(c.tbg)} g. Món: ` +
      (c.items || []).map(x => `${x.n} ${Math.round(x.g)} g ${x.k} kcal`).join("; ");
  }

  async function chuyenCare(mid, s, cau, list, tag) {
    list.push({who: "hv", t: gio(), txt: "(SBODY Coach chuyển SBODY Care) " + cau, dia: s.i, care: true}); luu(); veLai(mid);
    if (!demo()) { try { await window.__nkC({type: "nkbuahoi", to: "care", meal: mid, dia: s.i, tag, ctx: tomTat(mid, s), text: ("[Coach chuyển] " + cau).slice(0, 500)}); toast("Đã chuyển SBODY Care"); } catch (e) { toast("Mất kết nối, chị bấm Nhờ SBODY Care để gửi lại"); } }
    else setTimeout(() => { list.push({who: "care", mau: 1, t: gio(), dia: s.i, txt: "Chào chị, SBODY Care đã nhận câu hỏi SBODY Coach chuyển sang. Care đang xem lại từng món trong bữa và sẽ nhắn chị số liệu chính xác ngay trong khung này."}); luu(); veLai(mid); }, 2500);
  }

  async function gui(mid, care, cauSan) {
    const inp = document.getElementById("hbIn-" + mid), u = ui[mid] || (ui[mid] = {dia: 0, nhap: ""});
    const cau = String(cauSan || (inp && inp.value) || "").trim();
    if (!cau) { if (care) toast("Chị gõ câu muốn hỏi SBODY Care nhé"); else toast("Chị gõ câu hỏi hoặc bấm một gợi ý"); return; }
    const s = chon(mid); if (!s) return;
    const k = khoa(mid), list = DB[k] || (DB[k] = []);
    list.push({who: "hv", t: gio(), txt: cau, dia: s.i, care: !!care}); u.nhap = ""; luu(); veLai(mid);
    const tag = `[${TEN[mid] || "Bữa"} ${homNay().slice(8, 10)}/${homNay().slice(5, 7)}${s.i ? ", " + s.ten : ", cả bữa"} ${the(mid, s.i)}]`;
    if (care) {
      if (!demo()) { try { const r = await window.__nkC({type: "nkbuahoi", to: "care", meal: mid, dia: s.i, tag, ctx: tomTat(mid, s), text: cau.slice(0, 500)}); if (!r || !r.ok) toast((r && r.error) || "Chưa gửi được, chị thử lại"); else toast("Đã gửi SBODY Care"); } catch (e) { toast("Mất kết nối, chưa gửi được"); } }
      else { toast("Đã gửi SBODY Care (bản thử)"); setTimeout(() => { list.push({who: "care", mau: 1, t: gio(), dia: s.i, txt: "Chào chị, SBODY Care đã xem " + (s.i ? s.ten : "cả bữa") + ". " + (SUCKHOE.test(bo(cau)) ? "Câu hỏi có liên quan sức khoẻ nên Care sẽ nhắn riêng hỏi thêm tình trạng của chị trước khi điều chỉnh. Về số liệu: " : "") + traLoi(mid, s.c, cau, s.i ? s.ten : "").replace(/Câu hỏi có liên quan.*$/, "") + " Bữa sau chị cứ chụp từng đĩa, Care theo dõi cùng chị."}); luu(); veLai(mid); }, 2500); }
      return;
    }
    // v19: học viên nói Coach tính sai -> xin lỗi, kiểm tra lại, chấm lại; chưa chắc thì chuyển SBODY Care
    const qb = bo(cau);
    const sua = window.__bdSua ? window.__bdSua(mid, cau) : null;
    const keu = /(sai|nham|khong dung|xem lai|kiem tra lai|sao em lai|tai sao em|vi sao em|chua dung|tinh lai|cham lai)/.test(qb);
    if (sua || keu) {
      const txt = sua ? sua.txt : "Dạ em xin lỗi chị. Em đã kiểm tra lại nhưng chưa chắc em hiểu đúng chỗ chị thấy sai. Em sẽ chuyển câu hỏi của chị qua SBODY Care để được hỗ trợ, Care sẽ trả lời ngay trong khung này.";
      list.push({who: "ai", t: gio(), txt, dia: s.i}); luu(); veLai(mid);
      if (!sua || sua.care) chuyenCare(mid, s, cau, list, tag);
      return;
    }
    let a = "";
    if (!demo()) { try { const r = await window.__nkC({type: "nkbuahoi", to: "ai", meal: mid, dia: s.i, tag, ctx: tomTat(mid, s), text: cau.slice(0, 500)}); if (r && r.ok && r.a) a = String(r.a); } catch (e) {} }
    if (!a) a = traLoi(mid, s.c, cau, s.i ? s.ten : "");
    list.push({who: "ai", t: gio(), txt: a, dia: s.i}); luu(); veLai(mid);
  }

  function css() {
    if (document.getElementById("hbCss")) return;
    const st = document.createElement("style"); st.id = "hbCss";
    st.textContent = `.hb h3{margin:0 0 6px}.hb-ch{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}.hb-c{border:1.5px solid #D9CFBB;background:#fff;border-radius:999px;padding:9px 14px;font-size:16px;font-weight:600;color:#3B362E}
.hb-c.on{background:var(--green,#1F4D3A);border-color:var(--green,#1F4D3A);color:#fff}
.hb-th{display:flex;flex-direction:column;gap:10px;max-height:420px;overflow:auto;margin:0 0 12px;padding:2px}
.hb-m{border-radius:14px;padding:11px 13px;font-size:17px;line-height:1.5;max-width:92%}.hb-m.hv{align-self:flex-end;background:#EAF1EC}.hb-m.ai{align-self:flex-start;background:#FBF8F1;border:1px solid #EEE6D6}.hb-m.care{align-self:flex-start;background:#FFF4DA;border:1px solid #EBD69F}
.hb-l{font-size:14px;font-weight:700;color:#6B6458;margin:0 0 3px;display:flex;gap:8px;justify-content:space-between}.hb-l span{font-weight:500}.hb-m.ai .hb-l{color:var(--green,#1F4D3A)}.hb-m.care .hb-l{color:#8A6200}
.hb-wait{font-size:16px;color:#8A6200;background:#FFF8E6;border-radius:12px;padding:10px 12px;margin:0 0 12px}
.hb-q{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}.hb-q button{border:1px dashed #C9BC9F;background:#fff;border-radius:12px;padding:9px 12px;font-size:16px;color:#3B362E}
.hb-ta{min-height:76px}.hb-b{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}.hb-b .btn{font-size:17px;padding:13px 8px}`;
    document.head.appendChild(st);
  }

  document.addEventListener("input", e => { const t = e.target; if (t && t.id && t.id.indexOf("hbIn-") === 0) { const m = t.id.slice(5); (ui[m] || (ui[m] = {dia: 0, nhap: ""})).nhap = t.value.slice(0, 500); } }, true);
  document.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
    if (d.hbdia !== undefined) { e.stopImmediatePropagation(); (ui[d.hbm] || (ui[d.hbm] = {dia: 0, nhap: ""})).dia = +d.hbdia; veLai(d.hbm); }
    else if (d.hbq) { e.stopImmediatePropagation(); gui(d.hbm, false, d.hbq); }
    else if (d.hbsend) { e.stopImmediatePropagation(); gui(d.hbsend, false); }
    else if (d.hbcare) { e.stopImmediatePropagation(); gui(d.hbcare, true); }
  }, true);

  window.__hbTraLoi = traLoi; // kiểm thử
})();
