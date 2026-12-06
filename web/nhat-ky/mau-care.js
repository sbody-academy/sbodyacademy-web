/* BẢN MẪU (chỉ có trên trang thử): SBODY Care trả lời ngay trên từng bữa, từng đĩa.
   - Bữa trưa mẫu có 2 đĩa và sẵn 1 cuộc trò chuyện: học viên hỏi, SBODY Coach trả lời, SBODY Care chốt.
   - Bữa sáng mẫu có 1 câu nhờ SBODY Care đang chờ trả lời.
   - "Màn hình Coach" có thêm khung "Hỏi đáp trên từng bữa": Care xem số liệu đĩa và trả lời,
     câu trả lời hiện ngay dưới bữa đó ở màn hình học viên. */
(function () {
  if (!window.__hbDB || !window.__bdTuBuaCu || typeof S === "undefined") return;
  window.__hbCareMau = 1;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;"}[c]));
  const TEN = window.__hbTen || {};
  const fm = n => Math.round(+n || 0).toLocaleString("vi-VN");

  // 1) Bữa trưa mẫu thành 2 đĩa: đĩa 1 rau + đạm, đĩa 2 cơm gạo lứt
  try {
    const t = S.meals.trua;
    if (t && !t.dia && (t.items || []).length) {
      const p1 = t.items.filter(x => x.f !== "gaolut"), p2 = t.items.filter(x => x.f === "gaolut").map(x => Object.assign({}, x, {g: 150}));
      const d1 = window.__bdTuBuaCu("trua", {items: p1, img: "img/meal1.jpg", t: "12:05"})[0];
      const d2 = window.__bdTuBuaCu("trua", {items: p2, img: "img/meal2.jpg", t: "12:06"})[0];
      if (d1 && d2) { d1.ph = 1; d2.ph = 1; window.__bdGhep("trua", [d1, d2]); }
    }
    const s = S.meals.sang;
    if (s && !s.dia && (s.items || []).length) { const d = window.__bdTuBuaCu("sang", {items: s.items, img: s.img, t: s.t || "07:10"})[0]; if (d) { d.ph = 1; window.__bdGhep("sang", [d]); } }
  } catch (e) {}

  // 2) Hội thoại mẫu
  function ctxDia(mid, i) {
    const m = S.meals[mid]; if (!m || !m.dia) return "";
    const d = i ? m.dia[i - 1] : null, c = d ? Object.assign({}, d.cham, {kc: m.cham && m.cham.kc}) : m.cham;
    return window.__hbTomTat(mid, {c, i, ten: d ? "đĩa " + i : ""});
  }
  const DB = window.__hbDB();
  const kT = window.__hbKhoa("trua"), kS = window.__hbKhoa("sang");
  if (!DB[kT] && S.meals.trua && S.meals.trua.dia) {
    const c2 = S.meals.trua.dia[1] && S.meals.trua.dia[1].cham;
    const g = c2 && c2.items && c2.items[0] ? Math.round(c2.items[0].g) : 150;
    DB[kT] = [
      {who: "hv", t: "12:20", dia: 2, txt: "Đĩa 2 cơm gạo lứt em ăn " + g + " g có nhiều quá không ạ? Chiều em hay bị buồn ngủ.", ctx: ctxDia("trua", 2)},
      {who: "ai", t: "12:20", dia: 2, txt: "Đĩa 2 có " + g + " g cơm gạo lứt, khoảng " + fm(c2 && c2.kcal) + " kcal. Cả bữa trưa đang " + fm(S.meals.trua.cham.kcal) + " / " + fm(S.meals.trua.cham.kc) + " kcal. Chị bớt còn 100 g cơm (giảm khoảng " + fm((c2 && c2.kcal || 0) * (g - 100) / g) + " kcal) và thêm 100 g rau luộc vào đĩa 1. Ăn rau và đạm trước, cơm sau cùng để đỡ buồn ngủ buổi chiều."},
      {who: "hv", t: "12:25", dia: 2, care: true, txt: "Nhờ Care xem giúp em: tối nay em có nên ăn thêm cơm không?", ctx: ctxDia("trua", 2)},
      {who: "care", t: "12:40", dia: 2, ten: "SBODY Care", txt: "Chào chị, Care đã xem đĩa 2. Trưa nay chị làm theo SBODY Coach: 100 g cơm, thêm rau. Tối chị không cần ăn thêm cơm, chỉ cần đĩa rau, đạm và nửa chén cơm như kế hoạch. Mai chị chụp lại đĩa cơm để Care so sánh nhé."}
    ];
  }
  if (!DB[kS] && S.meals.sang && S.meals.sang.dia) {
    DB[kS] = [{who: "hv", t: "07:40", dia: 0, care: true, txt: "Bữa sáng em bị vượt calo, em nên bớt món nào ạ? Em vẫn muốn ăn bánh mì.", ctx: ctxDia("sang", 0)}];
  }

  // 3) Khung Care trong "Màn hình Coach"
  const NHAP = {};
  function dsBua() {
    const DB = window.__hbDB(), r = [];
    Object.keys(DB).forEach(k => {
      const mid = k.split("|")[1], list = DB[k] || []; if (!list.length) return;
      const cho = list.some(m => m.who === "hv" && m.care) && (() => { let i = list.length - 1; for (; i >= 0; i--) { if (list[i].who === "care") return false; if (list[i].who === "hv" && list[i].care) return true; } return false; })();
      r.push({k, mid, list, cho});
    });
    return r.sort((a, b) => b.cho - a.cho);
  }
  function soLieu(mid, list) {
    const m = S.meals[mid]; if (!m || !m.cham) return "";
    const hv = list.slice().reverse().find(x => x.who === "hv"); const i = hv ? hv.dia || 0 : 0;
    const d = i && m.dia ? m.dia[i - 1] : null, c = d ? d.cham : m.cham;
    const mon = (c.items || []).map(x => `${esc(x.n)} ${Math.round(x.g)} g`).join(", ");
    const img = d && d.img ? d.img : m.img;
    return `<div class="cr-sl">${img ? `<img src="${esc(img)}" alt="Ảnh ${i ? "đĩa " + i : "bữa ăn"}">` : ""}<div><b>${i ? "Đĩa " + i : "Cả bữa"}</b>: ${fm(c.kcal)} kcal${d ? ` · cả bữa ${fm(m.cham.kcal)} / ${fm(m.cham.kc)} kcal` : ` / ${fm(m.cham.kc)} kcal`}<br>Đạm ${fm(c.dam)} g · Xơ ${String(Math.round((c.xo || 0) * 10) / 10).replace(".", ",")} g · Rau ${fm(c.rau)} g<br><span>${mon}</span></div></div>`;
  }
  function khung() {
    const ds = dsBua(), cho = ds.filter(x => x.cho).length;
    const the = ds.map(x => {
      const tin = x.list.map(m => {
        const lab = m.who === "care" ? "SBODY Care" : m.who === "ai" ? "SBODY Coach" : "Học viên" + (m.care ? " nhờ Care" : "");
        return `<div class="hb-m ${m.who}"><div class="hb-l">${lab}${m.dia ? " · đĩa " + m.dia : ""}<span>${esc(m.t || "")}</span></div><div class="hb-x">${esc(m.txt)}</div></div>`;
      }).join("");
      return `<div class="cr-card${x.cho ? " cho" : ""}" id="cr-${x.mid}"><div class="cr-h"><b>Học viên mẫu · ${esc(TEN[x.mid] || "Bữa")} hôm nay</b>${x.cho ? `<span class="cr-b">Chờ Care trả lời</span>` : `<span class="cr-b ok">Đã trả lời</span>`}</div>
${soLieu(x.mid, x.list)}<div class="hb-th">${tin}</div>
<textarea class="bd-ta hb-ta" id="crIn-${x.mid}" maxlength="600" placeholder="SBODY Care gõ câu trả lời cho học viên...">${esc(NHAP[x.mid] || "")}</textarea>
<div class="hb-b"><button class="btn line" data-crgoi="${x.mid}">Lấy gợi ý SBODY Coach</button><button class="btn" data-crsend="${x.mid}">Gửi cho học viên</button></div></div>`;
    }).join("");
    return `<div class="card cr"><h2 style="margin:0 0 6px">Hỏi đáp trên từng bữa</h2><p class="sub" style="margin:0 0 12px">SBODY Care thấy câu hỏi ngay cạnh ảnh và số liệu của đúng đĩa học viên hỏi. Trả lời ở đây, học viên thấy ngay dưới bữa đó. ${cho ? `<b>${cho} câu đang chờ.</b>` : "Không có câu nào đang chờ."}</p>${the || `<p>Chưa có câu hỏi nào hôm nay.</p>`}</div>`;
  }
  function css() {
    if (document.getElementById("crCss")) return; const st = document.createElement("style"); st.id = "crCss";
    st.textContent = `.cr-card{border:1.5px solid #E6DCC6;border-radius:16px;padding:14px;margin:0 0 14px;background:#fff}.cr-card.cho{border-color:#E0B54A;background:#FFFCF3}
.cr-h{display:flex;justify-content:space-between;gap:8px;align-items:center;margin:0 0 10px;font-size:17px;flex-wrap:wrap}.cr-b{background:#FFF0C7;color:#7A5600;border-radius:999px;padding:4px 10px;font-size:14px;font-weight:700}.cr-b.ok{background:#E3F0E7;color:#1F4D3A}
.cr-sl{display:flex;gap:12px;align-items:flex-start;background:#FBF8F1;border-radius:12px;padding:10px;margin:0 0 12px;font-size:16px;line-height:1.5}.cr-sl img{width:84px;height:84px;object-fit:cover;border-radius:10px;flex:none}.cr-sl span{color:#6B6458;font-size:15px}.hb-th{max-height:none!important}`;
    document.head.appendChild(st);
  }
  const _ad = window.vCoachAdmin;
  if (_ad) window.vCoachAdmin = function () { css(); const h = String(_ad.apply(this, arguments)); const i = h.indexOf("</p>"); return i > 0 ? h.slice(0, i + 4) + khung() + h.slice(i + 4) : khung() + h; };

  document.addEventListener("input", e => { const t = e.target; if (t && t.id && t.id.indexOf("crIn-") === 0) NHAP[t.id.slice(5)] = t.value.slice(0, 600); }, true);
  document.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
    if (d.crgoi) { e.stopImmediatePropagation(); const mid = d.crgoi, m = S.meals[mid], list = window.__hbDB()[window.__hbKhoa(mid)] || [];
      const hv = list.slice().reverse().find(x => x.who === "hv"); if (!m || !m.cham || !hv) return;
      const dd = hv.dia && m.dia ? m.dia[hv.dia - 1] : null, c = dd ? Object.assign({}, dd.cham, {kc: m.cham.kc}) : m.cham;
      NHAP[mid] = "Chào chị, SBODY Care đã xem " + (hv.dia ? "đĩa " + hv.dia : "cả bữa") + ". " + window.__hbTraLoi(mid, c, hv.txt, hv.dia ? "đĩa " + hv.dia : "");
      try { render(); } catch (er) {} const el = document.getElementById("cr-" + mid); if (el) el.scrollIntoView({block: "center"}); }
    else if (d.crsend) { e.stopImmediatePropagation(); const mid = d.crsend, txt = String(NHAP[mid] || "").trim();
      if (!txt) { toast("Care gõ câu trả lời trước nhé"); return; }
      const list = window.__hbDB()[window.__hbKhoa(mid)] || [], hv = list.slice().reverse().find(x => x.who === "hv");
      list.push({who: "care", t: window.__hbGio(), dia: hv ? hv.dia || 0 : 0, ten: "SBODY Care", txt}); NHAP[mid] = "";
      toast("Đã gửi. Học viên thấy ngay dưới " + (TEN[mid] || "bữa").toLowerCase()); try { render(); } catch (er) {} }
  }, true);
  css(); try { render(); } catch (e) {}
})();
