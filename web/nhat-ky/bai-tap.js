/* SBODY – Bản 25: thẻ "Bài tập hôm nay" trong Nhật ký 21 ngày
   - Nút "Mở bài tập hôm nay" (video bài Coach thể lực xếp, mở suốt cả ngày)
   - Chấm độ khó 1–10 / 10+, báo đau, dấu hiệu nguy hiểm (tự tạm dừng lịch tập)
   - Hỏi Coach thể lực ngay dưới bài: SBODY Coach tập luyện (tự động 24/7) hoặc Coach thể lực (người thật)
   Dùng máy chủ SBODY Coach (coach.sbodyacademy.com): đăng nhập bằng SĐT + mã SBM giống Nhật ký.
   Chưa nối máy chủ hoặc bản xem thử: dùng dữ liệu mẫu. */
(function () {
  "use strict";
  const API = (window.SB_COACH_URL || "https://coach.sbodyacademy.com").replace(/\/$/, "");
  const COACH_WEB = window.SB_COACH_WEB || API + "/";
  const LIVE = !!(window.SB_LIVE && window.SB_SHEET_URL);
  const TK = "sb_bt_tok";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const nb = (s) => esc(s).replace(/ (\S+)$/, "&nbsp;$1");
  const DO = ["đau ngực", "tức ngực", "khó thở", "chóng mặt", "choáng", "ngất", "xỉu", "tim đập", "huyết áp", "mang thai", "có bầu", "sau sinh", "thuốc", "chấn thương", "gãy", "bong gân", "rách cơ", "phẫu thuật", "mổ", "sưng", "tê bì"];
  const MUC = (d) => d <= 5 ? ["de", "Quá dễ, cần tăng độ khó"] : d <= 8 ? ["vua", "Bình thường, vừa sức"] : d <= 10 ? ["nguong", "Vượt ngưỡng, chấp nhận được"] : ["qua", "Hơi quá sức"];
  const DTXT = (d) => d >= 11 ? "10+" : String(d);
  const VT = [["goi", "Gối"], ["lung", "Lưng"], ["vai", "Vai"], ["hong", "Hông"], ["co_chan", "Cổ chân"], ["khac", "Chỗ khác"]];
  const CB = [["dau_nguc", "Đau hoặc tức ngực"], ["kho_tho", "Khó thở bất thường, nói không thành câu"], ["chong_mat", "Chóng mặt, choáng, muốn ngất"], ["tim_nhanh", "Tim đập rất nhanh hoặc không đều"]];
  const HS = () => (typeof S !== "undefined" ? S : null);
  const NGAY = () => { const h = HS(); if (h && h.day) return h.day; const m = (document.getElementById("dayLbl") || {}).textContent; const r = /Ngày (\d+)/.exec(m || ""); return r ? +r[1] : ""; };
  const HOTLINE = "0938 223 770 | 0972 724 626 (Zalo) | 0985 851 885";

  // ---------- trạng thái ----------
  const st = { ok: false, loi: "", tl: "", hom: 0, ds: [], msgs: [], dung: false, open: {}, form: {}, chat: [], mode: "ai", busy: false, canh: null };

  // ---------- dữ liệu mẫu (bản xem thử) ----------
  function mau() {
    st.ok = true; st.tl = "Coach thể lực phụ trách"; st.hom = NGAY() || 4;
    st.ds = [
      { id: "m1", ten: "Khởi động kích hoạt chuyển hoá", nhom: "Khởi động", phut: 15, ghi: "Tập chậm, thở đều. Gối đau thì bỏ động tác bật nhảy.", link: true, dg: null, ph: [] },
      { id: "m2", ten: "Săn chắc vòng eo", nhom: "Săn chắc", phut: 20, ghi: "3 hiệp, nghỉ 45 giây giữa hiệp.", link: true, dg: null,
        ph: [{ who: "hv", t: "Động tác plank em chỉ giữ được 15 giây thôi ạ.", ts: Date.now() / 1000 - 7200 },
             { who: "tl", t: "Chị giữ 15 giây, nghỉ 15 giây, làm 3 lần là đạt. Tuần sau mình tăng lên 20 giây nhé.", ts: Date.now() / 1000 - 3600, by: "Coach thể lực" }] }
    ];
    st.msgs = [{ t: "Bài tập ngày " + st.hom + ": Khởi động kích hoạt chuyển hoá; Săn chắc vòng eo. Bài mở suốt cả ngày, chị bận thì tập giờ nào tiện cũng được nhé.", act: "baitap" }];
  }

  // ---------- gọi máy chủ ----------
  function auth() {
    for (const [s, k] of [[sessionStorage, "sb_nk_auth"], [localStorage, "sb_hv_auth"]]) {
      try { const a = JSON.parse(s.getItem(k) || "null"); if (a && a.phone && a.code) return a; } catch (e) {}
    }
    return null;
  }
  let tok = ""; try { tok = sessionStorage.getItem(TK) || ""; } catch (e) {}
  async function call(path, body, method) {
    const r = await fetch(API + path, { method: method || (body ? "POST" : "GET"), headers: Object.assign({ "x-tok": tok }, body ? { "Content-Type": "application/json" } : {}), body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401) { tok = ""; try { sessionStorage.removeItem(TK); } catch (e) {} const e = new Error(j.msg || "Cần đăng nhập lại"); e.khoa = true; throw e; }
    if (!r.ok || j.ok === false) throw new Error(j.detail || j.msg || j.error || "Chưa kết nối được SBODY Coach");
    return j;
  }
  async function dangNhap() {
    const a = auth(); if (!a) throw new Error("Chị đăng nhập Nhật ký trước để mở bài tập.");
    const j = await call("/api/hv/login", { phone: a.phone, ma: a.code });
    tok = j.tok || ""; try { sessionStorage.setItem(TK, tok); } catch (e) {}
    st.tl = j.tl || "";
  }
  function nhan(j) {
    if (j.bt) { st.hom = j.bt.hom; st.ds = j.bt.ds || []; }
    if (j.tl) st.tl = j.tl;
    if (j.msgs) st.msgs = j.msgs.filter((m) => m.act === "tl" || m.act === "baitap").slice(-6);
  }
  async function tai() {
    if (!LIVE) { mau(); return ve(); }
    try {
      if (!tok) await dangNhap();
      let j;
      try { j = await call("/api/hv/inbox?after=0"); } catch (e) { if (!e.khoa) throw e; await dangNhap(); j = await call("/api/hv/inbox?after=0"); }
      nhan(j); st.ok = true; st.loi = "";
    } catch (e) { st.ok = false; st.loi = e.message || "Chưa kết nối được SBODY Coach"; }
    ve();
  }

  // ---------- vẽ thẻ ----------
  const CSS = `.bt25{margin:6px 0 4px;border:2px solid var(--gold);border-radius:18px;background:#fffcf4;padding:14px}
.bt25 h3{font:600 24px/1.2 var(--serif);color:var(--green);margin:0 0 2px}
.bt25 .bt-s{font-size:15px;color:var(--ink2);margin:0 0 10px}
.bt25 .bt-i{background:#fff;border:1px solid var(--line);border-radius:14px;padding:12px;margin:0 0 12px}
.bt25 .bt-n{font-weight:800;font-size:18px;color:var(--ink);margin:0 0 4px}
.bt25 .bt-m{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}
.bt25 .bt-g{font-size:15.5px;background:var(--green-l);color:var(--green);border-radius:12px;padding:8px 10px;margin:0 0 10px}
.bt25 .bt-open{width:100%;min-height:56px;font-size:18px}
.bt25 .bt-lab{font-weight:800;font-size:16px;color:var(--green);margin:14px 0 6px}
.bt25 .dg{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}
.bt25 .dg button{min-height:46px;border-radius:12px;border:1.5px solid var(--line);background:#fff;font-weight:800;font-size:17px}
.bt25 .dg button.on{background:var(--green);color:#fff;border-color:var(--green)}
.bt25 .dg button.d1{border-color:#bcd9c6}.bt25 .dg button.d2{border-color:#e6cf9a}.bt25 .dg button.d3{border-color:#ecbcb0}
.bt25 .dg-k{display:grid;grid-template-columns:1fr 1fr;gap:2px 10px;font-size:14.5px;color:var(--ink2);margin-top:6px}.bt25 .dg-k b{color:var(--green)}
.bt25 .pill{display:flex;flex-wrap:wrap;gap:6px}
.bt25 .pill button{border:1.5px solid var(--line);background:#fff;border-radius:999px;padding:8px 12px;font-size:15px;font-weight:600}
.bt25 .pill button.on{background:var(--green);color:#fff;border-color:var(--green)}
.bt25 .pill.cb button.on{background:var(--red);border-color:var(--red)}
.bt25 textarea.in{min-height:64px;font-size:16.5px;resize:vertical}
.bt25 .done{background:#ddefe3;color:var(--ok);border-radius:12px;padding:10px 12px;font-weight:700;font-size:16px}
.bt25 .canh{border-radius:12px;padding:10px 12px;font-size:16px;margin:10px 0 0;line-height:1.45}
.bt25 .canh.khan{background:#f5dcd6;color:#7d2416;border:2px solid var(--red)}
.bt25 .canh.dau,.bt25 .canh.giam{background:#f6e6cf;color:#6e4710}
.bt25 .canh.tot{background:#ddefe3;color:#1f5a37}
.bt25 .th{display:flex;flex-direction:column;gap:8px;margin:8px 0 0}
.bt25 .th .msg{max-width:92%}
.bt25 .ask{border-top:1px dashed var(--line);margin-top:6px;padding-top:6px}
.bt25 .seg{margin:6px 0 8px}
.bt25 .row2{display:flex;gap:8px;margin-top:8px}.bt25 .row2 .btn{flex:1}
.bt25 .stop{background:#f5dcd6;border:2px solid var(--red);color:#7d2416;border-radius:14px;padding:12px;font-weight:700;margin:0 0 12px}
.bt25 details summary{cursor:pointer;font-weight:700;color:var(--green);min-height:40px;display:flex;align-items:center}
.bt25-vd{position:fixed;inset:0;z-index:70;background:#0d1712e6;display:flex;align-items:center;justify-content:center;padding:16px}
.bt25-vd>div{background:var(--cream);border-radius:20px;max-width:520px;width:100%;padding:18px}
.bt25-vd .scr{aspect-ratio:16/9;border-radius:14px;background:var(--green);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;margin:10px 0;text-align:center;padding:10px}
.bt25-vd .scr b{font-size:54px;line-height:1;color:var(--gold)}`;
  function css() { if (document.getElementById("bt25css")) return; const s = document.createElement("style"); s.id = "bt25css"; s.textContent = CSS; document.head.appendChild(s); }

  function thread(x) {
    const ph = (x.ph || []).slice(-6);
    if (!ph.length) return "";
    return `<div class="th">${ph.map((p) => p.who === "tl"
      ? `<div class="msg them"><span class="who">${esc(p.by || st.tl || "Coach thể lực")}</span>${esc(p.t)}</div>`
      : `<div class="msg me"><span class="who">Chị</span>${esc(p.t)}</div>`).join("")}</div>`;
  }
  function formDg(x) {
    const f = st.form[x.id] || (st.form[x.id] = { diem: 0, dau: "khong", vt: [], cb: [], ghi: "" });
    const dgb = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((d) => `<button type="button" class="${f.diem === d ? "on " : ""}${d <= 5 ? "d1" : d <= 8 ? "d2" : "d3"}" data-bt="diem" data-id="${x.id}" data-v="${d}">${DTXT(d)}</button>`).join("");
    return `<div class="bt-lab">Chấm độ khó sau khi tập</div>
<div class="dg">${dgb}</div><div class="dg-k"><span><b>1–5</b> quá dễ</span><span><b>6–8</b> vừa sức</span><span><b>9–10</b> vượt ngưỡng</span><span><b>10+</b> hơi quá sức</span></div>
${f.diem ? `<p class="small" style="margin:6px 0 0"><b>${DTXT(f.diem)}/10</b> · ${MUC(f.diem)[1]}</p>` : ""}
<div class="bt-lab">Có đau khi tập không?</div>
<div class="pill">${[["khong", "Không đau"], ["nhe", "Đau nhẹ"], ["nhieu", "Đau nhiều"]].map(([k, t]) => `<button type="button" class="${f.dau === k ? "on" : ""}" data-bt="dau" data-id="${x.id}" data-v="${k}">${t}</button>`).join("")}</div>
${f.dau !== "khong" ? `<div class="bt-lab">Đau ở đâu?</div><div class="pill">${VT.map(([k, t]) => `<button type="button" class="${f.vt.includes(k) ? "on" : ""}" data-bt="vt" data-id="${x.id}" data-v="${k}">${t}</button>`).join("")}</div>` : ""}
<details${f.cb.length ? " open" : ""}><summary>Có dấu hiệu bất thường khi tập?</summary>
<div class="pill cb">${CB.map(([k, t]) => `<button type="button" class="${f.cb.includes(k) ? "on" : ""}" data-bt="cb" data-id="${x.id}" data-v="${k}">${nb(t)}</button>`).join("")}</div>
<p class="small muted" style="margin:6px 0 0">Chọn mục này hệ thống tự tạm dừng lịch tập và báo Coach thể lực, SBODY Care gọi lại cho&nbsp;chị.</p></details>
<label class="l" for="ghi_${x.id}">Ghi chú cho Coach thể lực (không bắt buộc)</label>
<textarea class="in" id="ghi_${x.id}" data-bt-ghi="${x.id}" placeholder="Ví dụ: hiệp 3 em hơi mệt, gối hơi mỏi">${esc(f.ghi)}</textarea>
<button type="button" class="btn full" style="margin-top:10px" data-bt="gui-dg" data-id="${x.id}" ${f.diem ? "" : "disabled"}>Gửi chấm điểm cho Coach&nbsp;thể&nbsp;lực</button>`;
  }
  function itemHtml(x) {
    const dg = x.dg;
    const meta = [x.nhom && `<span class="tag">${esc(x.nhom)}</span>`, x.phut && `<span class="tag">${x.phut} phút</span>`, dg && `<span class="tag ok">Đã chấm ${DTXT(dg.diem)}/10</span>`, x.cho && `<span class="tag warn">Chờ Coach thể lực trả lời</span>`].filter(Boolean).join("");
    return `<div class="bt-i" id="bt_${x.id}">
<p class="bt-n">${nb(x.ten)}</p><div class="bt-m">${meta}</div>
${x.ghi ? `<div class="bt-g"><b>Coach thể lực dặn:</b> ${esc(x.ghi)}</div>` : ""}
<button type="button" class="btn gold bt-open" data-bt="mo" data-id="${x.id}" ${st.dung ? "disabled" : ""}>Mở bài tập hôm&nbsp;nay</button>
${dg ? `<div class="done" style="margin-top:12px">Chị đã chấm ${DTXT(dg.diem)}/10 · ${MUC(dg.diem)[1]}</div>
<details style="margin-top:6px"><summary>Chấm lại</summary>${formDg(x)}</details>` : formDg(x)}
${st.canh && st.canh.id === x.id ? `<div class="canh ${esc(st.canh.loai)}">${esc(st.canh.t)}</div>` : ""}
${thread(x)}
<div class="row2"><button type="button" class="btn line sm" data-bt="hoi-bai" data-id="${x.id}">Hỏi Coach thể lực về&nbsp;bài&nbsp;này</button></div>
</div>`;
  }
  function askHtml() {
    const cv = st.chat.slice(-8).map((m) => m.who === "me"
      ? `<div class="msg me"><span class="who">Chị</span>${esc(m.t)}</div>`
      : `<div class="msg them"><span class="who">${esc(m.who === "tl" ? (st.tl || "Coach thể lực") : "SBODY Coach tập luyện")}</span>${esc(m.t)}</div>`).join("");
    const fromTl = st.msgs.filter((m) => m.act === "tl").slice(-3).map((m) => `<div class="msg them"><span class="who">${esc(st.tl || "Coach thể lực")}</span>${esc(m.t)}</div>`).join("");
    return `<div class="ask" id="bt_ask"><div class="bt-lab">Hỏi Coach thể lực</div>
<div class="seg"><button type="button" class="${st.mode === "ai" ? "on" : ""}" data-bt="mode" data-v="ai">SBODY Coach tập luyện<small>Trả lời ngay, 24/7</small></button><button type="button" class="${st.mode === "tl" ? "on" : ""}" data-bt="mode" data-v="tl">${esc(st.tl || "Coach thể lực")}<small>Người thật, trả lời trong ngày</small></button></div>
<div class="th">${fromTl}${cv}${st.busy ? `<div class="typing">Đang trả lời…</div>` : ""}</div>
<textarea class="in" id="bt_q" style="margin-top:8px" placeholder="${st.mode === "ai" ? "Ví dụ: Gập bụng bị mỏi cổ thì chỉnh tư thế thế nào?" : "Viết câu hỏi cho Coach thể lực"}"></textarea>
<div class="row2"><button type="button" class="btn" data-bt="hoi">Gửi câu hỏi</button>${st.mode === "ai" ? `<button type="button" class="btn line" data-bt="chuyen">Chuyển Coach thể&nbsp;lực</button>` : ""}</div>
<p class="small muted" style="margin:8px 0 0">Đau ngực, khó thở, choáng: chị dừng tập ngay, gọi 115 hoặc đến cơ sở y tế gần nhất. Hotline SBODY: ${HOTLINE}.</p></div>`;
  }
  function cardHtml() {
    let body;
    if (!st.ok && st.loi) body = `<p class="bt-s">${esc(st.loi)}</p><a class="btn gold bt-open" href="${esc(COACH_WEB)}" target="_blank" rel="noopener">Mở SBODY Coach để xem bài&nbsp;tập</a><button type="button" class="btn line full" style="margin-top:8px" data-bt="tai">Thử tải lại</button>`;
    else if (!st.ok) body = `<div class="spin"></div><p class="bt-s" style="text-align:center">Đang tải bài tập…</p>`;
    else if (!st.ds.length) body = `<p class="bt-s">Hôm nay Coach thể lực chưa xếp bài cho chị. Chị vẫn có thể hỏi Coach thể lực ở ngay dưới&nbsp;đây.</p>${askHtml()}`;
    else body = `${st.dung ? `<div class="stop">Lịch tập đang tạm dừng vì có dấu hiệu cần kiểm tra sức khoẻ. Coach thể lực sẽ liên hệ chị trước khi mở&nbsp;lại.</div>` : ""}${st.ds.map(itemHtml).join("")}${askHtml()}`;
    return `<section class="bt25" id="bt25"><h3>Bài tập hôm nay</h3><p class="bt-s">Ngày ${st.hom || NGAY()} · ${st.tl ? esc(st.tl) + " xếp bài" : "Coach thể lực xếp bài"} · mở suốt cả ngày, tập giờ nào tiện cũng&nbsp;được</p>${body}</section>`;
  }

  function cho() {
    const v = document.getElementById("view"); if (!v) return null;
    const ip = v.querySelector('input[data-chk="tap"]'); if (!ip) return null;
    const lab = ip.closest("label") || ip.parentElement; return lab;
  }
  function ve() {
    const h0 = HS(); if (h0 && h0.tab && h0.tab !== "homnay") return;
    const lab = cho(); if (!lab) return;
    const sy = window.scrollY, foc = document.activeElement && document.activeElement.id, val = foc === "bt_q" ? document.activeElement.value : null;
    let el = document.getElementById("bt25");
    const html = cardHtml();
    if (el && el.previousElementSibling === lab) el.outerHTML = html; else { if (el) el.remove(); lab.insertAdjacentHTML("afterend", html); }
    if (foc === "bt_q") { const q = document.getElementById("bt_q"); if (q) { q.value = val; q.focus(); } }
    window.scrollTo(0, sy);
  }

  // ---------- hành động ----------
  function toastX(t) { if (window.toast) toast(t); }
  function video(x) {
    if (LIVE && tok) { window.open(API + "/api/hv/bt/mo?tok=" + encodeURIComponent(tok) + "&id=" + encodeURIComponent(x.id), "_blank", "noopener"); return; }
    const d = document.createElement("div"); d.className = "bt25-vd";
    d.innerHTML = `<div><h3 style="margin:0">${nb(x.ten)}</h3><div class="scr"><b>&#9654;</b><span>Video bài tập (bản xem thử)</span><span class="small">${x.phut || ""} phút · ${esc(x.nhom || "")}</span></div><p class="small" style="margin:0 0 10px">Bài mở suốt cả ngày, xem lại bao nhiêu lần cũng được. Tập xong chị quay lại chấm độ&nbsp;khó.</p><button type="button" class="btn full">Đóng</button></div>`;
    d.addEventListener("click", (e) => { if (e.target === d || e.target.tagName === "BUTTON") d.remove(); });
    document.body.appendChild(d);
  }
  async function guiDg(x) {
    const f = st.form[x.id]; if (!f || !f.diem) return;
    const ghi = f.ghi.trim();
    const b = { id: x.id, diem: f.diem, ghi, dau: f.dau, vi_tri: f.vt, cb: f.cb, xong: "xong" };
    try {
      let j;
      if (LIVE) j = await call("/api/hv/bt/dg", b);
      else {
        const m = MUC(f.diem); x.dg = { diem: f.diem, ghi }; x.cho = true;
        x.ph = (x.ph || []).concat([{ who: "hv", t: "Chấm độ khó " + DTXT(f.diem) + "/10 – " + m[1] + "." + (f.dau !== "khong" ? " Đau " + (f.dau === "nhieu" ? "nhiều" : "nhẹ") + (f.vt.length ? " ở " + f.vt.map((v) => (VT.find((z) => z[0] === v) || [, ""])[1].toLowerCase()).join(", ") : "") + "." : "") + (ghi ? " " + ghi : ""), ts: Date.now() / 1000 }]);
        j = { ok: true };
        if (f.cb.length) j.canh = { loai: "khan", t: "Chị dừng tập ngay, ngồi hoặc nằm nghỉ ở nơi thoáng. Nếu đau ngực, khó thở hoặc choáng không đỡ sau vài phút, chị gọi 115 hoặc đến cơ sở y tế gần nhất. Em đã tạm dừng lịch tập và báo Coach thể lực, SBODY Care gọi lại cho chị. Hotline SBODY: " + HOTLINE + "." };
        else if (f.dau !== "khong") j.canh = { loai: "dau", t: "Em đã báo Coach thể lực. Chị bỏ qua động tác gây đau, nghỉ phần " + (f.vt.map((v) => (VT.find((z) => z[0] === v) || [, ""])[1].toLowerCase()).join(", ") || "đau") + " đến khi Coach thể lực trả lời" + (f.dau === "nhieu" ? ". Nếu đau tăng, sưng hoặc không cử động được, chị đi khám nhé." : ".") };
        else if (f.diem >= 11) j.canh = { loai: "giam", t: "Bài này đang hơi quá sức. Buổi tới chị tập chậm, nghỉ giữa hiệp lâu hơn. Em đã gợi ý Coach thể lực giảm độ khó." };
        else if (f.diem <= 5) j.canh = { loai: "tot", t: "Bài này đang dễ với chị. Nếu lần sau vẫn chấm 5 trở xuống, em sẽ gợi ý Coach thể lực nâng độ khó." };
        else j.canh = { loai: "tot", t: "Em đã gửi điểm cho Coach thể lực. Mức này vừa sức, chị giữ nhịp tập đều nhé." };
      }
      if (j.bt) nhan(j);
      if (f.cb.length) st.dung = true;
      st.canh = j.canh ? Object.assign({ id: x.id }, j.canh) : { id: x.id, loai: "tot", t: "Em đã gửi điểm " + DTXT(f.diem) + "/10 cho Coach thể lực." };
      const h1 = HS(); if (h1) { h1.checks = h1.checks || {}; h1.checks.tap = true; if (typeof render === "function") { try { render(); } catch (e) {} } }
      delete st.form[x.id];
      toastX("Đã gửi chấm điểm cho Coach thể lực");
      ve();
    } catch (e) { toastX(e.message); }
  }
  async function hoi(chuyen) {
    const q = document.getElementById("bt_q"); const t = (q && q.value || "").trim();
    const last = [...st.chat].reverse().find((m) => m.who === "me");
    if (chuyen && !t && !last) return toastX("Chị viết câu hỏi trước nhé");
    if (!chuyen && !t) return toastX("Chị viết câu hỏi trước nhé");
    const tl = st.mode === "tl" || chuyen;
    const noi = t || last.t;
    if (t) st.chat.push({ who: "me", t });
    if (q) q.value = "";
    if (tl) {
      try {
        if (LIVE) { const bai = st.bai ? st.ds.find((z) => z.id === st.bai) : null; if (bai) await call("/api/hv/bt/ph", { id: bai.id, t: noi }); else await call("/api/hv/tl/chuyen", { t: noi }); }
        st.chat.push({ who: "tl", t: "Đã chuyển câu hỏi cho " + (st.tl || "Coach thể lực") + ". Coach thể lực trả lời trong ngày, tin trả lời hiện ngay trong thẻ này và ở mục Hỏi coach." });
      } catch (e) { toastX(e.message); }
      return ve();
    }
    if (DO.some((w) => noi.toLowerCase().includes(w))) {
      st.chat.push({ who: "ai", t: "Câu này liên quan đến sức khoẻ nên em không tự trả lời. Em đã chuyển cho Coach thể lực. Trong lúc chờ, chị tạm dừng tập. Nếu đau ngực, khó thở hoặc choáng, chị gọi 115 hoặc đến cơ sở y tế gần nhất. Hotline SBODY: " + HOTLINE + "." });
      if (LIVE) { try { await call("/api/tl/chat", { msgs: st.chat.filter((m) => m.who === "me").slice(-1).map((m) => ({ who: "me", t: m.t })) }); } catch (e) {} }
      return ve();
    }
    st.busy = true; ve();
    try {
      let txt;
      if (LIVE) {
        const j = await call("/api/tl/chat", { msgs: st.chat.slice(-8).map((m) => ({ who: m.who === "me" ? "me" : "ai", t: m.t })) });
        txt = j.t || "";
      } else {
        await new Promise((r) => setTimeout(r, 700));
        txt = /cổ|gập bụng/i.test(noi) ? "Khi gập bụng, chị đặt hai tay đỡ nhẹ sau đầu, mắt nhìn chéo lên trần, cằm cách ngực khoảng một nắm tay. Lực đi từ bụng, không kéo cổ. Thở ra khi gập lên, hít vào khi hạ xuống, làm chậm 2 giây mỗi nhịp."
          : /giờ|tối|khi nào/i.test(noi) ? "Bài mở suốt cả ngày nên chị tập giờ nào tiện cũng được. Nếu tập buổi tối, chị nên xong trước bữa tối hoặc sau bữa tối ít nhất 1,5 giờ, và giảm bớt động tác bật nhảy để dễ ngủ."
          : "Chị tập đúng nhịp Coach thể lực dặn, nghỉ giữa hiệp đủ để thở đều trở lại. Tập xong nhớ chấm độ khó để Coach thể lực điều chỉnh bài cho các ngày sau nhé.";
      }
      st.chat.push({ who: "ai", t: txt });
    } catch (e) { st.chat.push({ who: "ai", t: e.message }); }
    st.busy = false; ve();
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-bt]"); if (!b || !b.closest("#bt25")) return;
    e.preventDefault(); e.stopPropagation();
    const k = b.dataset.bt, id = b.dataset.id, v = b.dataset.v, x = st.ds.find((z) => z.id === id), f = id && st.form[id];
    if (k === "mo" && x) return video(x);
    if (k === "diem" && f) { f.diem = +v; return ve(); }
    if (k === "dau" && f) { f.dau = v; if (v === "khong") f.vt = []; return ve(); }
    if (k === "vt" && f) { f.vt = f.vt.includes(v) ? f.vt.filter((z) => z !== v) : f.vt.concat(v); return ve(); }
    if (k === "cb" && f) { f.cb = f.cb.includes(v) ? f.cb.filter((z) => z !== v) : f.cb.concat(v); return ve(); }
    if (k === "gui-dg" && x) return guiDg(x);
    if (k === "mode") { st.mode = v; return ve(); }
    if (k === "hoi") return hoi(false);
    if (k === "chuyen") return hoi(true);
    if (k === "tai") { st.loi = ""; ve(); return tai(); }
    if (k === "hoi-bai" && x) {
      st.bai = x.id; st.mode = "tl"; ve();
      const q = document.getElementById("bt_q"); if (q) { q.placeholder = "Câu hỏi về bài " + x.ten; q.focus(); q.scrollIntoView({ block: "center" }); }
    }
  }, true);
  document.addEventListener("input", (e) => {
    const id = e.target && e.target.dataset && e.target.dataset.btGhi; if (id && st.form[id]) st.form[id].ghi = e.target.value;
  }, true);

  // ---------- gắn vào trang ----------
  css();
  const v = document.getElementById("view");
  if (v) new MutationObserver(() => { if (!document.getElementById("bt25") && cho()) ve(); }).observe(v, { childList: true, subtree: true });
  let lan = 0;
  (function cho1() { if (cho() || lan++ > 40) { tai(); } else setTimeout(cho1, 250); })();
  setInterval(() => { if (LIVE && st.ok && document.visibilityState === "visible") tai(); }, 120000);
  window.nkBaiTap = { tai, st };
})();
