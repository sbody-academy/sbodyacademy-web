/* SBODY Coach – Mục tiêu cá nhân theo phiếu khảo sát (bản 16, 05/12).
   Quy tắc TS. Nguyễn Thu Hương:
   - BMI hướng tới: nữ 19–20, nam 20–22. BMI cao hơn -> giảm cân, thấp hơn -> tăng cân/cơ, trong khoảng -> giữ cân.
   - Tiêu hao tích hợp/ngày = năng lượng nền + tập sáng 30–45 phút (≈200 kcal) + 10.000 bước (≈300 kcal).
   - Giảm cân: ăn = tiêu hao − 500 kcal (nữ 1.200–1.300, nam 1.400–1.600) -> mục tiêu 1–2 lạng/ngày.
   - Tăng cân/cơ: nữ 1.800–2.000, nam 2.500–3.000 kcal; ăn đủ 6 bữa; đạm thực vật tăng, đạm động vật giữ, tinh bột tốt tăng.
   - Mọi mục tiêu đều trên nền dinh dưỡng kháng viêm, nuôi hệ vi sinh, trẻ hoá.
   - Mục tiêu là BẢN NHÁP cho tới khi Coach SBODY duyệt. Bệnh lý nền, mang thai/cho con bú, dưới 18 tuổi -> TS. Thu Hương duyệt. */
(function(){
const LIM={giam:{nu:[1200,1300],nam:[1400,1600]},tang:{nu:[1800,2000],nam:[2500,3000]},giu:{nu:[1200,2000],nam:[1400,3000]}};
const BMI={nu:[19,20],nam:[20,22]};
KLIM.nam=[1400,1600];
delete GOAL.co;GOAL.giam=["Giảm cân (thâm hụt 500 kcal/ngày)",-500];GOAL.giu=["Giữ cân, kháng viêm",0];GOAL.tang=["Tăng cân, tăng cơ",400];
Object.assign(S.p,{buoc:10000,ngu:6.5,cang:4,benh:0,thai:0});
const r50=x=>Math.round(x/50)*50,r10=x=>Math.round(x/10)*10,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),v1=x=>(Math.round(x*10)/10).toString().replace(".",",");
const TEN={giam:"Giảm cân",giu:"Giữ cân",tang:"Tăng cân, tăng cơ"};
function tapK(ph){ph=+ph||0;return ph>=30&&ph<=45?200:r10(ph*200/37.5)}
/* Tính mục tiêu cho 1 hồ sơ (dùng chung cho học viên và màn hình Coach). */
function muc(p){
  const gt=p.gt==="nam"?"nam":"nu",h=(+p.cao||160)/100,w=+p.nang||60,bmi=w/(h*h),[b0,b1]=BMI[gt];
  const wLo=b0*h*h,wHi=b1*h*h,huongBMI=bmi>b1?"giam":bmi<b0?"tang":"giu";
  const chon=p.goal==="co"?"tang":(p.goal||huongBMI),lech=chon!==huongBMI,huong=huongBMI;
  const dich=huong==="giam"?wHi:huong==="tang"?wLo:w,kgCon=Math.abs(w-dich);
  const nen=Math.round(10*w+6.25*(+p.cao||160)-5*(+p.tuoi||40)+(gt==="nu"?-161:5));
  const tk=tapK(p.tap),buoc=+p.buoc||0,bk=r10(buoc*.03),tieu=nen+tk+bk;
  const [lo,hi]=LIM[huong][gt];let an,raw,lim="";
  if(huong==="giam")raw=Math.floor((tieu-500)/50)*50;else if(huong==="tang")raw=r50(tieu+400);else raw=r50(tieu);
  an=cl(raw,lo,hi);if(an!==raw)lim=an>raw?"floor":"cap";
  const chenh=an-tieu,canThem=huong==="giam"&&-chenh<500?500+chenh:0,buocThem=Math.ceil(canThem/.03/500)*500;
  const ts=(+p.tuoi&&+p.tuoi<18)||+p.thai||+p.benh;
  const uu=[];
  if((+p.ngu||7)<7)uu.push(["Ngủ đủ 7–8 tiếng","Ngủ trước 22h30, bữa tối nhẹ và xong trước 19h30. Thiếu ngủ làm tăng thèm ngọt và khó giảm mỡ."]);
  if((+p.cang||0)>=4)uu.push(["Giảm viêm, giảm căng thẳng","Mỗi ngày thêm gừng, nghệ, rau xanh đậm, 10–20 g hạt chia hoặc 3–5 hạt óc chó; thở chậm 5 phút trước khi ngủ."]);
  if(buoc<6000||(+p.tap||0)<20)uu.push(["Tăng vận động từng bước","Chưa cộng calo tập vào phần ăn. Mỗi tuần tăng thêm 1.000 bước cho tới 10.000 bước/ngày."]);
  if(huong==="tang")uu.push(["Ăn đủ 6 bữa","Không bỏ bữa phụ sáng và bữa xế; tăng đạm thực vật (đậu hũ, đậu, edamame, sữa đậu nành không đường) và tinh bột tốt."]);
  if(huong==="giam"&&!uu.length)uu.push(["Giữ nhịp kháng viêm","Ưu tiên rau nhiều màu, đạm thực vật, luộc hấp, nêm nhạt; không ăn sau 19h30."]);
  const qua=1,rau=3,ddv=gt==="nam"?4:3,xe=huong==="tang"?2:1,chia=gt==="nam"?100:80;
  const R=Math.max(0,an-chia-100*(ddv+rau+qua+xe)),ndv=R*(huong==="tang"?.45:.55)/100,tb=R*(huong==="tang"?.55:.45)/100;
  return{gt,bmi,b0,b1,wLo,wHi,huongBMI,chon,lech,huong,dich,kgCon,nen,tk,buoc,bk,tieu,an,raw,lim,lo,hi,chenh,canThem,buocThem,ts:!!ts,uu:uu.slice(0,3),
    phan:{chia,rau,qua,ddv,xe,ndv,tb}};
}
window.mucTieu=muc;
/* plan(): giữ các trường cũ để các màn hình khác dùng như trước. */
window.plan=function(n=S.p){
  const m=muc(n),o=Math.round(m.tieu-m.an),g=Math.round(((+n.nang||60)*30+(+n.tap||0)/30*350)/100)*100;
  return{gt:m.gt,bmr:m.nen,tdee:m.tieu,raw:m.raw,kcal:m.an,lim:m.lim,floor:m.lo,cap:m.hi,deficit:o,kgWeek:o*7/7700,water:g,cup:Math.round(g/8/10)*10,huong:m.huong,m};
};
/* Chia calo theo bữa: tăng cân dồn thêm vào bữa phụ sáng, xế (6 bữa đều đặn); giảm/giữ giữ tỉ lệ chuẩn SBODY. */
const TANG={sang:.22,phu:.13,trua:.28,xe:.15,toi:.22};
window.mealK=function(id,t=plan()){
  const a=MK[t.gt||"nu"];if(id==="chia")return a.chia;
  if(t.huong==="tang"){const k=TANG[id]||TANG.trua;return r10((t.kcal-a.chia)*k)}
  const c=a[id]||a.trua;return t.kcal===a.base?c:r10(c*(t.kcal-a.chia)/(a.base-a.chia));
};
/* 05/12 (v22): bữa tối theo mục tiêu. Giảm, giữ cân: tối không tinh bột để cơ thể đốt mỡ.
   Tăng cân: tối vẫn đủ 5 chất (xơ, đạm thực vật, đạm động vật, tinh bột tốt, chất béo tốt). */
window.huongHv=function(){try{const p=window.plan();return p&&p.huong||"giam"}catch(e){return"giam"}};
(function(){const _mt=window.mealTarget;if(!_mt)return;
  window.mealTarget=function(n,t){const r=_mt(n,t);
    if(n==="toi"){const p=t||window.plan();if(p&&p.huong==="tang"&&r.tb&&!r.tb[1]){const v=Math.max(0,Math.round((r.cT||0)-300*.045)),h=e=>Math.round(e/5)*5;r.tb=[h(v*.5),h(v*.8)];r.tang=1}}
    return r}})();
function draft(m){return m.ts?`<div class="mt-flag red"><b>Cần TS. Nguyễn Thu Hương duyệt trước</b><br>Học viên có bệnh lý nền, đang mang thai/cho con bú hoặc dưới 18 tuổi. Coach chưa áp dụng mức calo này.</div>`
  :`<div class="mt-flag">Bản nháp mục tiêu · <b>chờ Coach SBODY duyệt</b>. Coach xem lại sau buổi tham vấn rồi bấm duyệt.</div>`}
function bang(m){
  const giam=m.huong==="giam",tang=m.huong==="tang";
  let rows=`<tr><td>Năng lượng nền (cơ thể tự tiêu hao khi nghỉ)</td><td class="r">${fmt(m.nen)} kcal</td></tr>
  <tr><td>Tập sáng ${S.p.tap||0} phút${m.tk?"":" (chưa tập)"}</td><td class="r">+${fmt(m.tk)} kcal</td></tr>
  <tr><td>Đi bộ ${fmt(m.buoc)} bước/ngày</td><td class="r">+${fmt(m.bk)} kcal</td></tr>
  <tr><td><b>Tiêu hao tích hợp mỗi ngày</b></td><td class="r"><b>${fmt(m.tieu)} kcal</b></td></tr>`;
  rows+=giam?`<tr><td>Ăn ít hơn tiêu hao (thâm hụt)</td><td class="r">−500 kcal</td></tr>`:tang?`<tr><td>Ăn nhiều hơn tiêu hao để tăng cân, tăng cơ</td><td class="r">+400 kcal</td></tr>`:"";
  rows+=`<tr><td>Khung SBODY · ${m.gt==="nu"?"nữ":"nam"} ${TEN[m.huong].toLowerCase()}</td><td class="r">${fmt(m.lo)}–${fmt(m.hi)}</td></tr>
  <tr><td><b>Calo ăn mỗi ngày</b></td><td class="r"><b>${fmt(m.an)} kcal</b></td></tr>`;
  return`<table class="t">${rows}</table>`;
}
function note(m){
  if(m.huong==="giam"){const th=-m.chenh;return`<p class="note">Tiêu hao ${fmt(m.tieu)} kcal, ăn ${fmt(m.an)} kcal: thâm hụt ${fmt(th)} kcal/ngày. Mục tiêu SBODY giảm <b>1–2&nbsp;lạng/ngày</b>: khoảng 0,65 lạng mỡ cho mỗi 500 kcal thâm hụt, phần còn lại là nước, muối và tình trạng viêm giảm khi ăn kháng viêm. Coach xem xu hướng cả tuần, không xem 1&nbsp;ngày.</p>`+
    (m.canThem>0?`<p class="note">Thâm hụt mới đạt ${fmt(th)} kcal. Để đủ 500 kcal, học viên cần vận động thêm khoảng <b>${fmt(m.buocThem)}&nbsp;bước/ngày</b> (hoặc tập thêm 15–20 phút), không ăn dưới ${fmt(m.lo)}&nbsp;kcal.</p>`:"")}
  if(m.huong==="tang")return`<p class="note">Ăn ${fmt(m.an)} kcal, dư ${fmt(m.chenh)} kcal so với tiêu hao: tăng khoảng ${v1(m.chenh*7/7700)}&nbsp;kg/tuần, ưu tiên tăng cơ nhờ tập sáng đều. Đạm động vật giữ như hiện nay, tăng đạm thực vật và tinh bột tốt, chia đều 6 bữa.</p>`;
  return`<p class="note">BMI đã trong khoảng SBODY. Ăn bằng mức tiêu hao để giữ cân, tiếp tục nền kháng viêm và nuôi hệ vi sinh đường ruột.</p>`;
}
function phanHtml(m){const p=m.phan,f=x=>v1(x);return`<div class="card"><h3>Phần 100 kcal mỗi ngày</h3><table class="t">
  <tr><td>Rau củ nhiều màu</td><td class="r">${p.rau} phần</td></tr>
  <tr><td>Đạm thực vật (80 g đậu hũ = 1 phần)</td><td class="r"><b>${f(p.ndv)} phần</b></td></tr>
  <tr><td>Đạm động vật (70 g ức gà, 100 g cá = 1 phần)</td><td class="r">${p.ddv} phần</td></tr>
  <tr><td>Tinh bột tốt (90 g cơm gạo lứt, 115 g khoai lang)</td><td class="r"><b>${f(p.tb)} phần</b></td></tr>
  <tr><td>Trái cây ít ngọt</td><td class="r">${p.qua} phần</td></tr>
  <tr><td>Bữa xế (sữa chua không đường, hạt)</td><td class="r">${p.xe} phần</td></tr>
  <tr><td>Ly hạt chia sáng sớm</td><td class="r">${fmt(p.chia)} kcal</td></tr></table>
  <p class="note">${m.huong==="tang"?"Tăng cân: đạm thực vật và tinh bột tốt tăng theo mục tiêu, đạm động vật giữ như khi giảm cân.":"Giảm, giữ cân: đạm động vật giữ đủ để không mất cơ, phần còn lại ưu tiên đạm thực vật."} Bữa tối không tinh bột.</p></div>`}
const _po=window.planOut;
window.planOut=function(){
  const m=muc(S.p),pl=window.plan(S.p);if(pl&&pl.kcal&&pl.kcal!==m.an){m.an=pl.kcal;m.chenh=m.an-m.tieu}const old=_po(),cut=old.indexOf('<div class="card"><h3>Chia calo');
  const ld=m.lech?`<p class="note"><b>Lưu ý:</b> học viên chọn “${TEN[m.chon]||m.chon}” nhưng BMI ${v1(m.bmi)} cho thấy nên <b>${TEN[m.huong].toLowerCase()}</b>. Coach theo BMI và trao đổi lại với học viên khi duyệt.</p>`:"";
  return draft(m)+`<div class="card g" style="margin-top:14px"><div class="small" style="color:#E9D9A8">Mục tiêu: ${TEN[m.huong]} · calo ăn mỗi ngày</div><div class="kpi-big">${fmt(m.an)} kcal</div>
  <div class="small" style="margin-top:6px">BMI ${v1(m.bmi)} → hướng tới ${m.b0}–${m.b1} · Cân đích ${v1(m.wLo)}–${v1(m.wHi)}&nbsp;kg${m.huong==="giu"?"":` · còn ${v1(m.kgCon)}&nbsp;kg`}</div></div>
  <div class="card"><h3>Tiêu hao tích hợp trong ngày</h3>${bang(m)}${note(m)}${ld}</div>
  <div class="card"><h3>3 ưu tiên lối sống từ phiếu khảo sát</h3>${m.uu.map((u,i)=>`<div class="mt-uu"><span>${i+1}</span><div><b>${u[0]}</b><br>${u[1]}</div></div>`).join("")}</div>
  ${phanHtml(m)}`+(cut>=0?old.slice(cut):"")+`<button class="btn line" style="width:100%;margin-top:6px" data-tlx>Tủ lạnh xanh – gian bếp chuẩn SBODY</button>`;
};
/* Thêm ô khảo sát vào màn Kế hoạch của tôi. */
const _vp=window.vPlan;
window.vPlan=function(){
  _vp();const out=$("#planOut");if(!out)return;const p=S.p;
  const opt=(k,a)=>a.map(([v,t])=>`<option value="${v}" ${String(p[k])===String(v)?"selected":""}>${t}</option>`).join("");
  out.insertAdjacentHTML("beforebegin",`<div class="g2">
  <div><label class="l">Bước chân/ngày</label><input class="in" type="number" step="500" data-mt="buoc" value="${p.buoc}"></div>
  <div><label class="l">Giờ ngủ mỗi đêm</label><input class="in" type="number" step="0.5" data-mt="ngu" value="${p.ngu}"></div>
  <div><label class="l">Mức căng thẳng (1–5)</label><select class="in" data-mt="cang">${opt("cang",[[1,"1 · Rất thư thái"],[2,"2"],[3,"3 · Vừa"],[4,"4"],[5,"5 · Rất căng thẳng"]])}</select></div>
  <div><label class="l">Bệnh lý nền</label><select class="in" data-mt="benh">${opt("benh",[[0,"Không"],[1,"Có"]])}</select></div></div>
  <label class="l">Mang thai hoặc cho con bú</label><select class="in" data-mt="thai">${opt("thai",[[0,"Không"],[1,"Có"]])}</select>`);
  const g=$('#sheetIn [data-p="goal"]');if(g&&g.previousElementSibling)g.previousElementSibling.textContent="Mục tiêu học viên chọn";
  const ac=$('#sheetIn [data-p="act"]');if(ac){const lb=ac.closest('label')||ac.parentElement;if(lb&&lb!==$('#sheetIn'))lb.style.display='none';}
  const d=$('#sheetIn [data-p="dich"]');if(d){d.closest("div").remove()}
};
document.addEventListener("change",e=>{const t=e.target;if(!t.dataset||!t.dataset.mt)return;S.p[t.dataset.mt]=+t.value||0;const o=$("#planOut");if(o)o.innerHTML=planOut();render()},true);
/* Tủ lạnh xanh – gian bếp chuẩn SBODY */
const TLX=[["Rau xanh & rau củ","Cải bó xôi, bông cải xanh, cải xoăn, cà rốt, ớt chuông, cà chua, bí đỏ, rau thơm. Rửa sạch, để ráo, hộp kín, dùng 3–5 ngày."],
["Trái cây tươi ít ngọt","Việt quất, dâu tây, táo, bưởi, kiwi, ổi. Ăn nguyên quả ở bữa phụ sáng, không ép nước."],
["Đạm thực vật","Đậu hũ, đậu gà, đậu đen, edamame, sữa đậu nành không đường, nấm. Mỗi bữa chính có 1 phần."],
["Protein nạc","Trứng, ức gà, cá, tôm, thịt nạc. Chia sẵn phần 70–100 g, ngăn mát dùng 1–2 ngày, ngăn đá dùng lâu hơn."],
["Tinh bột tốt","Khoai lang, yến mạch, gạo lứt, quinoa, ngô. Không để sẵn bánh mì trắng, mì, bún, phở."],
["Chất béo lành mạnh","Bơ, óc chó, hạnh nhân, hạt chia, dầu ô liu. Hạt để hộp kín, ăn 3–5 hạt mỗi lần."],
["Sữa & thực phẩm lên men","Sữa chua không đường, sữa hạt, kim chi, dưa cải, kombucha: nuôi hệ vi sinh đường ruột."],
["Gia vị kháng viêm","Gừng, nghệ, tỏi, hành, chanh, tiêu. Thay hạt nêm, bột ngọt, nước sốt đóng chai."]];
const MEO=["Lên kế hoạch mua sắm theo thực đơn tuần, mua vừa đủ","Sơ chế, chia phần và bảo quản ngay khi mua về","Ưu tiên thực phẩm tươi, dùng trong 3–5 ngày","Bảo quản đúng ngăn, tủ sạch gọn, đồ cũ để phía trước","Ăn đa dạng màu sắc để nuôi hệ vi sinh khoẻ mạnh"];
function tlxHtml(){const m=muc(S.p);return`<div class="sheet-h"><h2 style="margin:0">Tủ lạnh xanh SBODY</h2><button class="x" data-close aria-label="Đóng">×</button></div>
  <p class="small muted" style="margin:0 0 10px">Môi trường sống quanh mình có sẵn thực phẩm kháng viêm, trẻ hoá thì giảm cân hay tăng cân đều dễ giữ nếp.</p>
  <img src="img/tu-lanh-xanh.jpg" alt="Poster Tủ lạnh xanh – gian bếp chuẩn SBODY" style="width:100%;border-radius:14px;display:block">
  <div class="card" style="margin-top:12px"><h3>Trong tủ luôn có</h3>${TLX.map((x,i)=>`<div class="mt-uu"><span>${i+1}</span><div><b>${x[0]}</b><br>${x[1]}</div></div>`).join("")}</div>
  <div class="card"><h3>5 mẹo giữ tủ lạnh xanh</h3><ol class="mt-ol">${MEO.map(x=>`<li>${x}</li>`).join("")}</ol></div>
  <div class="card"><h3>Riêng cho mục tiêu của chị</h3><p class="small" style="margin:0">${m.huong==="tang"?"Tăng cân: luôn có sẵn đậu hũ, sữa đậu nành không đường, khoai lang, yến mạch, hạt để đủ 6 bữa mỗi ngày.":m.huong==="giam"?"Giảm cân: để rau, đạm thực vật, trái cây ít ngọt ở ngăn ngang tầm mắt; không trữ bánh kẹo, nước ngọt, đồ chế biến sẵn.":"Giữ cân: giữ đủ 8 nhóm trên, mỗi tuần đổi 2–3 loại rau, trái cây để ăn đa dạng."}</p></div>`}
window.vTuLanhXanh=()=>openSheet(tlxHtml());
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-tlx]");if(b){e.stopPropagation();vTuLanhXanh()}},true);
/* Màn hình Coach: bản nháp mục tiêu chờ duyệt (3 học viên mẫu). */
const MAU=[{n:"Học viên mẫu A",p:{gt:"nu",tuoi:42,cao:158,nang:62,tap:30,buoc:10000,goal:"giam",ngu:6,cang:4,benh:0,thai:0}},
{n:"Học viên mẫu B",p:{gt:"nam",tuoi:45,cao:170,nang:78,tap:40,buoc:9000,goal:"giam",ngu:7,cang:3,benh:0,thai:0}},
{n:"Học viên mẫu C",p:{gt:"nu",tuoi:30,cao:160,nang:44,tap:30,buoc:6000,goal:"tang",ngu:7.5,cang:2,benh:0,thai:0}}];
S.mtDuyet=S.mtDuyet||{};
function mauCard(x,i){const m=muc(x.p),ok=S.mtDuyet[i];return`<div class="mt-hv"><div class="row" style="justify-content:space-between;gap:8px"><b>${x.n} · ${x.p.gt==="nu"?"nữ":"nam"} ${x.p.tuoi}t · ${x.p.cao}&nbsp;cm · ${v1(x.p.nang)}&nbsp;kg</b><span class="mt-tag ${m.huong}">${TEN[m.huong]}</span></div>
  <div class="small" style="margin-top:6px">BMI ${v1(m.bmi)} → ${m.b0}–${m.b1} · cân đích ${v1(m.wLo)}–${v1(m.wHi)}&nbsp;kg · tiêu hao ${fmt(m.tieu)} kcal → <b>ăn ${fmt(m.an)}&nbsp;kcal</b></div>
  <div class="small muted" style="margin-top:4px">Ưu tiên: ${m.uu.map(u=>u[0]).join(" · ")}</div>
  ${m.lech?`<div class="small" style="margin-top:4px;color:#A0522D">Học viên chọn “${TEN[m.chon]}”, BMI cho thấy nên ${TEN[m.huong].toLowerCase()}.</div>`:""}
  <button class="btn ${ok?"line":"gold"} sm" style="margin-top:8px" data-mtok="${i}">${ok?"Đã duyệt mục tiêu":"Duyệt mục tiêu"}</button></div>`}
const _vc=window.vCoachAdmin;
window.vCoachAdmin=function(){return _vc()+`<div class="card"><h3>Mục tiêu từ phiếu khảo sát · chờ duyệt</h3><p class="small muted" style="margin:0 0 8px">SBODY Coach tự tính từ phiếu khảo sát và BMI. Coach SBODY duyệt thì học viên mới thấy mức calo này. Dữ liệu mẫu.</p>${MAU.map(mauCard).join("")}</div>`};
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-mtok]");if(!b)return;e.stopPropagation();const i=+b.dataset.mtok;S.mtDuyet[i]=!S.mtDuyet[i];toast(S.mtDuyet[i]?"Đã duyệt mục tiêu, học viên sẽ thấy kế hoạch":"Đã bỏ duyệt");render()},true);
const st=document.createElement("style");st.textContent=`.mt-flag{background:#FFF6DF;border:1px solid #E2C27A;border-radius:12px;padding:10px 12px;margin-top:12px;font-size:15px;line-height:1.45}
.mt-flag.red{background:#FDEDEA;border-color:#E3A598}.mt-uu{display:flex;gap:10px;padding:8px 0;border-top:1px solid #EFE6D2;font-size:15px;line-height:1.45}.mt-uu:first-of-type{border-top:0}
.mt-uu>span{flex:none;width:26px;height:26px;border-radius:50%;background:var(--green,#1F3A2E);color:#fff;display:grid;place-items:center;font-weight:700;font-size:14px}
.mt-ol{margin:0;padding-left:22px;font-size:15px;line-height:1.6}.mt-hv{border:1px solid #EFE6D2;border-radius:12px;padding:12px;margin-top:10px}
.mt-tag{font-size:13px;font-weight:700;border-radius:20px;padding:3px 10px;white-space:nowrap;background:#E8F1EA;color:#1F3A2E}.mt-tag.tang{background:#FFF1D6;color:#8A5A00}.mt-tag.giam{background:#E6EEF8;color:#1E4A7A}`;
document.head.appendChild(st);
if(typeof render==="function")render();
})();
