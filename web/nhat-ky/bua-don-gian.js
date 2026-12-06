/* SBODY – Nhật ký bữa ăn bản đơn giản (02/12/2026, bản 04/12: nhiều đĩa cộng dồn cả bữa)
   Học viên chỉ cần: chụp/chọn ảnh HOẶC gõ vài chữ mô tả -> SBODY Coach tự chấm.
   Nạp SAU app.js và live.js:  <script src="bua-don-gian.js"></script>
   Không chứa địa chỉ API: dùng hàm gửi sẵn có của live.js (window.__nkC).          */
(function () {
  "use strict";
  if (window.__buaDonGian) return; window.__buaDonGian = 1;

  /* ---------- 1. Bảng món dùng để ước tính khi chưa có AI ---------- */
  // g: nhóm (xo=rau/trái cây, dtv=đạm thực vật, ddv=đạm động vật, tb=tinh bột tốt, tbx=tinh bột chưa tốt, beo=béo tốt, xau=nên hạn chế, uong)
  // por: gram 1 phần, u: gram 1 đơn vị đếm (quả, lát, ly...), k/p/x/c: kcal, đạm, xơ, đường bột trên 100 g
  // t: điểm lợi ích {kv kháng viêm, th trẻ hoá, xg xương, tk thần kinh, ngu ngủ ngon}; số âm là có hại
  const F = [
    // [tên gọi, nhóm, gram 1 phần, gram 1 đơn vị đếm, kcal, đạm, xơ, đường bột (trên 100 g), lợi ích, đơn vị riêng {mui, ly, thia, nam, beo:1 = có chất béo tốt}]
    // CHUẨN SBODY: Bảng quy đổi 100 kcal của SBODY (cân sống trước khi nấu, đã gọt vỏ; 100 kcal = 1 phần, 80 kcal = 0,8 phần).
    // Món không có trong bảng SBODY: USDA FoodData Central và Bảng thành phần thực phẩm Việt Nam (làm tròn).
    // 6 nhóm SBODY: Rau nhiều màu, Trái cây (đều tính chất xơ), Đạm thực vật, Hạt (tính đạm thực vật + béo tốt), Đạm động vật, Tinh bột tốt.
    // Rau
    ["rau luộc|rau xanh|rau cải|cải ngọt|cải thìa|cải xanh|rau muống|mồng tơi|rau dền|rau ngót|xà lách|salad|rau trộn|rau mầm|rau", "xo", 150, 0, 25, 2, 2.5, 4, {kv: 1, th: 1, xg: .5, tk: .5}],
    ["bông cải xanh|súp lơ xanh|bông cải|súp lơ|broccoli|cải bó xôi|rau bina|cải kale|kale", "xo", 120, 0, 33, 2.8, 2.6, 6.6, {kv: 1.5, th: 1, xg: 1, tk: .5}],
    ["cà chua|dưa leo|dưa chuột|cà rốt|bí đỏ|bí xanh|bí ngòi|mướp|đậu que|đậu bắp|măng tây|ớt chuông|củ cải|su su|khổ qua|cà tím|củ dền", "xo", 120, 0, 25, 1.2, 2, 5, {kv: 1, th: 1}],
    // Trái cây: gram 1 quả là phần ăn được
    ["ổi", "xo", 150, 150, 67, 2.6, 5.4, 14, {kv: 1.5, th: 1.5}, {tc: 1}],
    ["bưởi", "xo", 150, 30, 38, .8, 1, 9.6, {kv: 1, th: 1}, {mui: 30, tc: 1}],
    ["cam|quýt", "xo", 130, 130, 47, .9, 2.4, 12, {kv: 1, th: 1.5}, {mui: 13, tc: 1}],
    ["táo", "xo", 190, 190, 53, .3, 2.4, 14, {kv: 1, th: 1}, {tc: 1}],
    ["thanh long ruột đỏ|thanh long đỏ|thanh long", "xo", 165, 350, 61, 1.2, 3, 13, {kv: 1, th: 1}, {tc: 1}],
    ["kiwi", "xo", 80, 80, 62.5, 1.1, 3, 15, {kv: 1, th: 1.5}, {tc: 1}],
    ["lê", "xo", 180, 180, 57, .4, 3.1, 15, {kv: .5, th: .5}, {tc: 1}],
    ["dâu tây", "xo", 100, 12, 32, .7, 2, 7.7, {kv: 1.5, th: 1.5}, {tc: 1}],
    ["việt quất|blueberry|blueberries|blubery|bluberry|blue berry", "xo", 50, 1.5, 57, .7, 2.4, 14.5, {kv: 2, th: 2, tk: .5}, {tc: 1}],
    ["nho", "xo", 100, 10, 69, .7, .9, 18, {kv: .5, th: .5}, {tc: 1}],
    ["đu đủ", "xo", 230, 0, 43, .5, 1.7, 11, {kv: 1, th: 1}, {tc: 1}],
    ["dưa hấu", "xo", 200, 0, 30, .6, .4, 7.6, {kv: .5}, {tc: 1}],
    ["xoài", "xo", 150, 0, 60, .8, 1.6, 15, {kv: .5, th: .5}, {tc: 1}],
    ["chuối", "xo", 110, 110, 91, 1.1, 2.6, 23, {tk: 1, ngu: 1}, {tc: 1}],
    ["trái cây|hoa quả", "xo", 150, 150, 60, .8, 2, 12, {kv: 1, th: 1}, {tc: 1}],
    // Thạch lá (không thêm đường)
    ["thạch lá sâm|thạch sâm|lá sâm|sương sâm|sương sáo|thạch đen|thạch lá găng", "xo", 150, 0, 15, .3, 1, 3, {kv: .5, tk: .5}],
    // Đạm thực vật: đậu và CÁC LOẠI HẠT (hạt cũng có chất béo tốt)
    ["đậu hũ non|tàu hũ non|đậu phụ non|tàu hũ", "dtv", 120, 0, 83, 7, .3, 2, {kv: .5, xg: 1, ngu: .5, tk: .5}, {hop: 300}],
    ["đậu hũ chắc|đậu hũ|đậu phụ|tofu|tempeh", "dtv", 80, 80, 125, 13, .5, 2.5, {kv: .5, xg: 1, ngu: .5, tk: .5}, {mieng: 80}],
    ["đậu nành nhật|edamame", "dtv", 80, 0, 125, 11, 5, 9, {kv: 1, tk: 1}],
    ["đậu đen|đậu xanh|đậu đỏ|đậu gà|đậu lăng|đậu nành", "dtv", 100, 0, 120, 8, 6, 20, {kv: 1, tk: 1}],
    ["sữa đậu nành|sữa hạt|sữa óc chó|sữa hạnh nhân", "dtv", 300, 250, 33, 3, .5, 2.5, {xg: .5}, {ly: 250, hop: 200}],
    ["nấm đông cô|nấm hương|nấm rơm|nấm kim châm|nấm đùi gà|nấm bào ngư|nấm hấp|nấm luộc|nấm|nấp", "dtv", 150, 0, 30, 3, 2.2, 5, {kv: 1, th: .5}],
    ["hạt chia|chia", "dtv", 10, 0, 486, 16.5, 34.4, 42, {kv: 1.5, xg: 1, tk: 1, ngu: .5}, {ly: 16, thia: 10, muong: 10, beo: 1}],
    ["hạt hạnh nhân|hạnh nhân", "dtv", 15, 1.2, 579, 21, 12.5, 22, {kv: 1, th: 1.5, xg: .5, tk: 1.5, ngu: 1}, {nam: 25, beo: 1}],
    ["hạt óc chó|quả óc chó|óc chó|hạt óc cho|óc cho", "dtv", 15, 4.5, 654, 15, 6.7, 14, {kv: 2, th: 1.5, tk: 2, ngu: 1}, {nam: 25, beo: 1}],
    ["hạt điều", "dtv", 15, 1.6, 553, 18, 3.3, 30, {kv: .5, th: .5, tk: 1, ngu: .5}, {nam: 25, beo: 1}],
    ["hạt mắc ca|hạt macca|mắc ca|macca", "dtv", 15, 3, 718, 8, 8.6, 14, {kv: 1, th: 1}, {nam: 25, beo: 1}],
    ["hạt bí", "dtv", 15, .3, 559, 30, 6, 11, {kv: 1, xg: 1, tk: 1, ngu: 1}, {nam: 25, thia: 10, muong: 10, beo: 1}],
    ["hạt hướng dương", "dtv", 15, 0, 584, 21, 8.6, 20, {kv: 1, th: 1}, {nam: 25, thia: 10, muong: 10, beo: 1}],
    ["hạt lanh|mè|vừng", "dtv", 10, 0, 540, 18, 20, 25, {kv: 1.5, xg: 1, tk: .5}, {thia: 10, muong: 10, beo: 1}],
    ["đậu phộng|lạc", "dtv", 15, .6, 567, 26, 8.5, 16, {tk: .5}, {nam: 25, beo: 1}],
    ["hạt dinh dưỡng|các loại hạt|hạt", "dtv", 15, 1.5, 590, 18, 8, 20, {kv: 1, th: 1, tk: 1, ngu: .5}, {nam: 25, thia: 10, muong: 10, beo: 1}],
    // Đạm động vật
    ["lòng trắng trứng|lòng trắng", "ddv", 66, 33, 52, 11, 0, .7, {tk: .5}],
    ["trứng gà so|trứng gà ta|trứng so", "ddv", 40, 40, 143, 12.6, 0, .7, {th: .5, tk: .5, ngu: .5}],
    ["trứng cút", "ddv", 50, 10, 158, 13, 0, .4, {th: .5, tk: .5}],
    ["trứng gà|trứng vịt|trứng luộc|trứng hấp|trứng", "ddv", 50, 50, 143, 12.6, 0, .7, {th: .5, tk: .5, ngu: .5}],
    ["cá hồi|cá thu|cá ngừ|cá trích|cá mòi|cá béo", "ddv", 100, 0, 206, 22, 0, 0, {kv: 2, th: 1.5, xg: 1, tk: 1.5, ngu: 1}],
    // 06/12 bản 33: món Việt có chả cá (chả cá tự làm, hấp hoặc nấu canh, không chiên)
    ["khổ qua nhồi chả cá thác lác|khổ qua nhồi cá thác lác|khổ qua nhồi chả cá|khổ qua nhồi cá|khổ qua nhồi thịt|khổ qua nhồi|mướp đắng nhồi|canh khổ qua nhồi", "ddv", 100, 0, 110, 9, 1.5, 4, {kv: 1, th: .5}],
    ["chả cá thác lác|cá thác lác|chả cá hấp|chả cá", "ddv", 60, 30, 135, 16, 0, 6, {tk: .5}],
    ["cá chép", "ddv", 80, 0, 125, 18, 0, 0, {kv: 1, tk: .5, ngu: .5}],
    ["cá lóc|cá quả|cá rô phi|rô phi", "ddv", 105, 0, 95, 19.5, 0, 0, {kv: 1, tk: .5, ngu: .5}],
    ["cá diêu hồng|diêu hồng|cá", "ddv", 100, 0, 100, 20, 0, 0, {kv: 1, tk: .5, ngu: .5}],
    ["tôm|mực|sò|nghêu|hàu|hải sản", "ddv", 100, 0, 95, 20, 0, 1, {th: .5, xg: .5}],
    ["ức gà|thịt gà|gà", "ddv", 70, 0, 143, 25, 0, 0, {ngu: .5}],
    ["thịt bò|bò", "ddv", 65, 0, 154, 21, 0, 0, {th: .5}],
    // 05/12 giáo trình SBODY: món kho, rim, chiên, xào nhiều đường, nước mắm, muối, hạt nêm -> đạm động vật GÂY VIÊM, calo cao
    ["thịt heo kho|thịt lợn kho|heo kho|thịt heo rim|thịt heo chiên|thịt heo xào|thịt heo quay|sườn kho|gà kho|gà rim|bò kho|tôm chiên|thịt ba chỉ|thịt kho tàu|thịt kho trứng|thịt kho|thịt rim|thịt ram|sườn ram|sườn rim|sườn xào|cá kho|tôm rim|tôm ram|kho tộ|thịt chiên|thịt xào|bò xào|gà xào|gà chiên|cá chiên|thịt quay|heo quay|ba chỉ|ba rọi|thịt mỡ", "ddv", 100, 35, 280, 18, 0, 6, {kv: -2, th: -1}, {viem: 1}],
    ["trứng chiên|trứng ốp la|trứng ốp|trứng rán|trứng kho|trứng cút kho", "ddv", 50, 50, 196, 13.6, 0, .8, {kv: -1.5, th: -.5}, {viem: 1}],
    ["thăn heo|thịt heo|heo nạc|thịt lợn|thịt nạc|thịt", "ddv", 70, 0, 143, 21, 0, 0, {}],
    ["sữa chua hy lạp|sữa chua hi lạp|sữa chua greek|greek yogurt|yogurt hy lạp", "ddv", 100, 100, 75, 10, 0, 4, {kv: 1, xg: 1.5, ngu: .5}, {hop: 100, hu: 100}],
    ["sữa chua|yaourt|yogurt|da ua", "ddv", 100, 100, 61, 3.5, 0, 4.7, {kv: 1, xg: 1.5, ngu: .5}, {hop: 100, hu: 100}],
    ["sữa tươi|sữa không đường|sữa", "ddv", 200, 200, 60, 3.2, 0, 5, {xg: 1.5, ngu: 1}, {ly: 200, hop: 180}],
    ["phô mai", "ddv", 30, 20, 350, 25, 0, 2, {xg: 1.5}],
    // Tinh bột tốt
    ["gạo lứt|cơm gạo lứt|cơm lứt|gạo lức|cơm gạo lức|cơm lức|gạo lút|cơm gạo lút|cơm lút|gạo lúc|cơm gạo lúc|gạo nứt|cơm gạo nứt|gạo lứt đỏ|gạo huyết rồng|cơm gạo huyết rồng|gạo đen|cơm gạo đen|gạo tím|cơm gạo tím|brown rice", "tb", 90, 0, 111, 2.3, 1.8, 23.5, {tk: .5}, {chen: 150, bat: 150}],
    ["mì nguyên cám|mì ý nguyên cám|nui nguyên cám|pasta nguyên cám|bún gạo lứt|bún lứt|phở gạo lứt|mì gạo lứt", "tb", 80, 0, 124, 5.3, 3.9, 26, {tk: .5}],
    ["lúa mạch|kiều mạch|gạo mầm|ngũ cốc nguyên hạt|ngũ cốc nguyên cám|hạt kê|bo bo|ý dĩ", "tb", 85, 0, 120, 3.5, 3, 25, {kv: .5, tk: .5}],
    ["sắn|củ sắn|khoai mì|củ mì|mì luộc", "tb", 62, 150, 160, 1.4, 1.8, 38, {}],
    ["khoai môn", "tb", 90, 150, 112, 1.5, 4.1, 26, {kv: .5, th: .5}],
    ["khoai tây", "tb", 130, 150, 77, 2, 2.2, 17, {}],
    ["củ từ|khoai từ|củ mỡ|khoai mỡ|khoai sọ|củ mài|hoài sơn", "tb", 100, 120, 98, 1.5, 3, 23, {kv: .5, th: .5}],
    ["khoai lang|khoai môn|khoai", "tb", 115, 150, 87, 1.6, 3, 20, {kv: .5, th: .5}],
    // 06/12 bản 33: bánh yến mạch nướng tự làm (yến mạch + chuối/trứng, không bơ đường) khoảng 330 kcal/100 g; bánh quy, thanh yến mạch bán sẵn nhiều đường, bơ hơn
    ["bánh yến mạch|bánh yến mạch nướng|bánh yến mạch tự làm|bánh yến mạch hấp", "tb", 45, 45, 330, 9, 6, 55, {tk: .5}],
    ["bánh quy yến mạch|thanh yến mạch", "tb", 25, 25, 420, 8, 6, 64, {tk: .5}],
    ["yến mạch|oat", "tb", 26, 0, 385, 13, 10, 66, {kv: .5, tk: 1, ngu: 1}, {thia: 10, muong: 10}],
    ["bánh mì nguyên cám|bánh mì đen|nguyên cám", "tb", 40, 30, 250, 12.5, 6, 43, {tk: .5}],
    ["ngô ngọt|bắp|ngô|diêm mạch|quinoa|kê", "tb", 115, 120, 87, 3.3, 2.4, 19, {}],
    // Tinh bột nên hạn chế
    ["cơm trắng|gạo trắng|cơm chiên|cơm tấm|cơm", "tbx", 150, 0, 130, 2.7, .4, 28, {kv: -1}, {chen: 150, bat: 150}],
    ["bánh mì trắng|bánh mì sandwich|bánh mì gối|bánh mì lát|bánh mì que|bánh mì ngọt|bánh mì kẹp|bánh mì baguette|bánh sandwich|sandwich|baguette|toast|croissant|hamburger|pizza|bánh mì|bánh bao", "tbx", 80, 80, 265, 9, 2.5, 49, {kv: -1}],
    ["bún|phở|bánh phở|miến|hủ tiếu|bánh canh|bánh hỏi|bánh ướt|bánh đa|mì quảng|cao lầu|mì gói|mì tôm|mì ăn liền|mì trứng|mì ý|spaghetti|pasta|mì|nui|xôi|bánh cuốn", "tbx", 200, 0, 140, 4, 1, 28, {kv: -1.5}, {to: 250}],
    // Chất béo tốt
    ["dầu ô liu|dầu oliu|dầu olive", "beo", 10, 0, 884, 0, 0, 0, {kv: 1, th: 1}, {thia: 5, muong: 10}],
    ["quả bơ|trái bơ|avocado|bơ", "beo", 80, 150, 160, 2, 6.7, 8.5, {kv: 1, th: 1, tk: .5}],
    // Nên hạn chế
    ["chén nước mắm pha|nước mắm pha tỏi ớt|nước mắm tỏi ớt|nước mắm pha|nước chấm", "xau", 30, 0, 50, 1, 0, 10, {kv: -.3}],
    ["chiên|rán|chiên giòn|tẩm bột", "xau", 0, 0, 0, 0, 0, 0, {kv: -2, th: -1, ngu: -1}, {viem: 1}],
    ["món xào|xào|món kho|kho|rim|nước mắm|hạt nêm|bột ngọt|mì chính|nước tương|xì dầu", "xau", 0, 0, 0, 0, 0, 0, {kv: -1.5, th: -1}, {viem: 1}],
    ["xúc xích|lạp xưởng|thịt nguội|giăm bông|chả lụa|chả|pate|thịt xông khói", "xau", 50, 0, 300, 12, 0, 3, {kv: -2, th: -1}, {viem: 1}],
    ["nước ngọt|trà sữa|nước có ga|bánh ngọt|kẹo|kem|chè|nước đường|đường cát|đường trắng|đường phèn|thêm đường", "xau", 250, 0, 45, 0, 0, 11, {kv: -2, th: -1.5, ngu: -1}],
    ["bia|rượu", "xau", 330, 0, 43, .5, 0, 3.6, {kv: -2, th: -1.5, ngu: -2, tk: -1}],
    // Đồ uống, gia vị (0 kcal)
    ["cà phê sữa không đường|cafe sữa không đường|cà phê sữa tươi|cafe sữa tươi|cà phê sữa hạt", "uong", 150, 150, 30, 1.5, 0, 3, {ngu: -1.5}, {ly: 150, coc: 150}],
    ["cà phê sữa|cafe sữa|cafe sua|bạc xỉu", "uong", 150, 150, 60, 1.5, 0, 8, {ngu: -1.5}, {ly: 150, coc: 150}],
    ["cà phê|trà đặc|nước tăng lực", "uong", 0, 0, 0, 0, 0, 0, {ngu: -2, tk: -.5}],
    ["trà xanh|trà thảo mộc|trà hoa cúc|nước ấm|nước lọc", "uong", 0, 0, 0, 0, 0, 0, {kv: .5, tk: .5, ngu: .5}],
    ["nghệ|gừng|tỏi|hành|tiêu", "uong", 0, 0, 0, 0, 0, 0, {kv: 1}]
  ];
  const I_KHO = F.findIndex(f => /thịt kho tàu/.test(f[0])), I_TRUNGCHIEN = F.findIndex(f => /^trứng chiên/.test(f[0]));
  const TEN_NHOM = {xo: "rau nhiều màu, chất xơ", tc: "trái cây, chất xơ", hat: "hạt: đạm thực vật, béo tốt", dtv: "đạm thực vật", ddv: "đạm động vật", tb: "tinh bột tốt", tbx: "tinh bột tinh chế, dễ gây viêm", beo: "chất béo tốt", xau: "nên hạn chế", uong: "đồ uống"};
  // Bỏ dấu từng ký tự, giữ nguyên độ dài chuỗi để vị trí khớp nhau
  const strip1 = ch => ch === "đ" ? "d" : ch.normalize("NFD").replace(/[\u0300-\u036f]/g, "").charAt(0) || ch;
  const strip = s => Array.from(String(s || "").toLowerCase().normalize("NFC")).map(strip1).join("");
  const WORDS = []; // [từ có dấu, từ bỏ dấu, chỉ số món]
  F.forEach((f, i) => f[0].split("|").forEach(w => WORDS.push([w.normalize("NFC"), strip(w), i])));
  WORDS.sort((a, b) => b[1].length - a[1].length);
  const NUM = {mot: 1, hai: 2, ba: 3, bon: 4, nam: 5, sau: 6, bay: 7, tam: 8, chin: 9, muoi: 10, nua: .5, "1/2": .5};
  // Cụm chữ không phải món ăn (tránh "dinh dưỡng" bị hiểu là "đường")
  const NOISE = ["khong them duong", "khong duong", "it duong", "dinh duong", "phan tich", "tinh calo", "tong calo", "calo tong", "tinh tong", "cham diem", "bua sang", "bua trua", "bua toi", "bua phu", "bua xe", "bua an", "gom co", "gom"];
  const DONVI = "g|gr|gram|grams|gam|ml|kg|qua|trai|hat|mui|lat|ly|coc|chen|bat|to|dia|mieng|hu|hop|thia|muong|cai|con|khuc|phan|nam|banh|goi|cu|nhanh|vien|tep|thanh";
  const SO = "\\d+(?:[.,]\\d+)?|mot|hai|ba|bon|nam|sau|bay|tam|chin|muoi|nua|1/2";
  const RE_TRUOC = new RegExp("(?:^|[^a-z0-9])(" + SO + ")\\s*(" + DONVI + ")?\\s*[:\\-]?\\s*$");
  const RE_SAU = new RegExp("^\\s*[:\\-(]?\\s*(?:khoang|~|tam)?\\s*(\\d+(?:[.,]\\d+)?)\\s*(g|gr|gram|grams|gam|ml|kg|kcal|calo|calories|cal)(?![a-z])");
  const DEM = {qua: 1, trai: 1, hat: 1, mieng: 1, lat: 1, cai: 1, con: 1, banh: 1, cu: 1, vien: 1, tep: 1, thanh: 1, khuc: 1};
  const PHAN = {chen: 1, bat: 1, to: 1, dia: 1, phan: 1, ly: 1, coc: 1, hop: 1, hu: 1, goi: 1, nam: 1};
  const BO_QUA = new Set("va voi cua cho co them it nhieu mot hai ba bon nam qua trai hat mui lat ly coc chen bat to dia mieng hu hop thia muong cai con khuc phan banh goi cu nhanh vien tep g gr gram gam ml kg kcal calo cal khoang tam an uong sang trua toi chieu nhe roi nua la do sau truoc kem luoc hap nuong ngam tuoi xay lanh nong am nguyen chin song tron chua loai cac tong tinh diem cham xao kho op la hon hop them vao bo sung nac phan tich dinh duong bo da".split(" "));

  function parse(desc) {
    const T = String(desc || "").toLowerCase().normalize("NFC"), S = strip(T);
    let s = S.split(""), t = T.split("");
    const blank = (a, b) => { for (let k = a; k < b; k++) { s[k] = " "; t[k] = " "; } };
    // 1. bỏ cụm chữ không phải món
    let sj = s.join("");
    NOISE.forEach(w => { const re = new RegExp("(^|[^a-z])" + w + "(?![a-z])", "g"); let m; while ((m = re.exec(sj))) { const st = m.index + m[1].length; if (/duong/.test(w) && /(ca phe|cafe) sua $/.test(sj.slice(Math.max(0, st - 12), st))) continue; blank(st, m.index + m[0].length); } sj = s.join(""); });
    // 1b. (bản 33) câu phủ định: "không có trứng", "ko phải cá hồi", "chưa ăn cơm" -> bỏ món đó, ghi vào danh sách loại
    const boTen = [];
    { const reNo = /(^|[^a-z])(khong|ko|k|chua|chang|hong|hok)\s+(co\s+|phai\s+|an\s+|dung\s+|uong\s+|la\s+|them\s+)?([^,.;:!?\n]+?)(?=$|[,.;:!?\n]|\s(ma|chi|nhung|con|va co)\s)/g; let m;
      const NEG = ["không", "ko", "k", "chưa", "chẳng", "hông", "hok"];
      sj = s.join("");
      while ((m = reNo.exec(sj))) {
        const a = m.index + m[1].length, b = m.index + m[0].length, goc = T.substr(a, m[2].length);
        if (NEG.indexOf(goc) < 0 || (m[2] === "k" && !m[3])) continue; // "chua" có thể là "chua" (canh chua), "hồng" là trái cây
        const doan = T.slice(b - m[4].length, b).trim();
        if (!doan || /^(nhieu|qua|duoc|biet|sao|nho|ro|ngon|on|tot|dau)\b/.test(strip(doan))) continue;
        boTen.push(doan); blank(a, b);
      }
      sj = s.join(""); }
    // 2. tìm món: có dấu thì so có dấu, gõ không dấu thì so không dấu
    const coDau = T !== S, src = () => (coDau ? t.join("") : s.join(""));
    const L = coDau ? "a-zà-ỹđ" : "a-z", hits = [];
    for (const [w0, w1, i] of WORDS) {
      const w = coDau ? w0 : w1, re = new RegExp("(^|[^" + L + "0-9])(" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")(?![" + L + "])", "g");
      const str = src(); let m;
      while ((m = re.exec(str))) {
        const a = m.index + m[1].length, b = a + m[2].length;
        if (hits.some(h => a < h.b && b > h.a)) continue;
        hits.push({a, b, i, n: T.slice(a, b)});
      }
      hits.forEach(h => { for (let k = h.a; k < h.b; k++) { if (coDau) t[k] = "#"; else s[k] = "#"; } });
    }
    hits.sort((x, y) => x.a - y.a);
    // 2b. (v19) chữ kho, rim, xào, chiên, rán, quay đứng ngay sau tên món là CÁCH NẤU của món đó, không phải món riêng
    for (let j = hits.length - 1; j > 0; j--) {
      const h = hits[j], pr = hits[j - 1], fh = F[h.i], fp = F[pr.i];
      if (!(fh[1] === "xau" && fh[2] === 0) || fp[1] === "xau" || !/^\s*$/.test(T.slice(pr.b, h.a))) continue;
      pr.b = h.b; pr.n = T.slice(pr.a, pr.b); pr.cook = h.n;
      if (fp[1] === "ddv" && !(fp[9] || {}).viem) pr.i = /tr[uứ]ng/.test(pr.n) ? I_TRUNGCHIEN : I_KHO; else pr.viem = 1;
      hits.splice(j, 1);
    }
    // 2c. (bản 33) "đậu hũ ... hấp" hoặc "đậu hũ ... non" trong cùng cụm -> đậu hũ non (khoảng 83 kcal/100 g)
    const I_NON = F.findIndex(f => /^đậu hũ non/.test(f[0])), I_CHAC = F.findIndex(f => /^đậu hũ chắc/.test(f[0]));
    hits.forEach(h => { if (h.i === I_CHAC && !/chac|chien|ran/.test(strip(h.n)) && /^[^,.;]{0,30}(hap|non)/.test(S.slice(h.b))) h.i = I_NON; });
    // 3. đọc số lượng trước và gram/kcal sau mỗi món
    const S2 = s.join("");
    const used = [];
    hits.forEach((h, j) => {
      const from = j ? hits[j - 1].b : 0, gap = S2.slice(from, h.a);
      const m = gap.match(RE_TRUOC);
      if (m) { h.q = NUM[m[1]] !== undefined ? NUM[m[1]] : parseFloat(m[1].replace(",", ".")); h.u = m[2] || ""; used.push([from + gap.length - m[0].length, h.a]); h.qa = from + gap.length - m[0].length; }
      else h.qa = h.a;
    });
    hits.forEach((h, j) => {
      const to = j < hits.length - 1 ? hits[j + 1].qa : S2.length;
      let pos = h.b;
      for (let rep = 0; rep < 2 && pos < to; rep++) {
        const m = S2.slice(pos, to).match(RE_SAU); if (!m) break;
        const v = parseFloat(m[1].replace(",", ".")), u = m[2];
        if (/^(kcal|calo|calories|cal)$/.test(u)) h.kc = v; else h.gs = u === "kg" ? v * 1000 : v;
        used.push([pos, pos + m[0].length]); pos += m[0].length;
      }
    });
    // 4. đổi ra gram
    const found = hits.map(h => {
      const f = F[h.i], ex = f[9] || {}; let g = f[2], cach = "phần";
      if (h.gs) { g = h.gs; cach = "gram"; }
      else if (h.q > 0) {
        const n = h.q, u = h.u;
        if (/^(g|gr|gram|grams|gam|ml)$/.test(u)) { g = n; cach = "gram"; }
        else if (u === "kg") { g = n * 1000; cach = "gram"; }
        else if (u && ex[u]) { g = n * ex[u]; cach = u; }
        else if ((u === "thia" || u === "muong")) { g = n * 10; cach = u; }
        else if (u && DEM[u] && f[3]) { g = n * f[3]; cach = "đếm"; }
        else if (u && PHAN[u]) { g = n * (f[3] && u !== "nam" ? f[3] : f[2]); cach = u; }
        else if (!u && f[3]) { g = n >= 20 && n > f[3] * 8 ? n : n * f[3]; cach = n >= 20 && n > f[3] * 8 ? "gram" : "đếm"; }
        else if (!u && n >= 20) { g = n; cach = "gram"; }
        else { g = n * f[2]; }
      }
      if (h.kc && f[4] > 0) { if (!h.gs && !(h.q > 0 && /^(g|gr|gram|grams|gam|ml|kg)$/.test(h.u || ""))) g = h.kc / f[4] * 100; cach = "kcal"; }
      g = Math.max(0, Math.min(1500, g || 0));
      return {i: h.i, n: h.n.replace(/\s+/g, " ").trim().replace(/\bnấp\b/, "nấm").replace(/óc cho\b/, "óc chó"), g, kc: h.kc || 0, cach, viem: h.viem || 0, dau: tyLeDau(f, h.n)};
    });
    // 4b. (bản 33) "300 gram rau muống và đậu que" = 300 g cho cả hai món rau, chia đều, không cộng thêm phần mặc định
    for (let j = 1; j < hits.length; j++) {
      const a = hits[j - 1], b = hits[j], fa = found[j - 1], fb = found[j];
      if (F[a.i][1] !== "xo" || F[b.i][1] !== "xo" || !/^\s*(va|voi|\+|&)\s*$/.test(S2.slice(a.b, b.qa))) continue;
      if (fa.cach === "gram" && fb.cach === "phần" && !b.gs) { fa.g = fb.g = fa.g / 2; fb.cach = "gram"; }
      else if (fa.cach === "phần" && fb.cach === "gram" && b.gs && !(a.q > 0)) { fa.g = fb.g = fb.g / 2; fa.cach = "gram"; }
    }
    // 5. chữ chưa nhận ra
    used.forEach(([a, b]) => { for (let k = a; k < b; k++) s[k] = " "; });
    hits.forEach(h => { for (let k = h.a; k < h.b; k++) s[k] = " "; });
    const chua = [], seen = new Set();
    const S3 = s.join(""); const re = /[a-z]{2,}(?:\s+[a-z]{2,})*/g; let m;
    while ((m = re.exec(S3))) {
      const ws = m[0].split(/\s+/).filter(x => !BO_QUA.has(x) && x.length >= 2);
      if (!ws.length) continue;
      const orig = T.slice(m.index, m.index + m[0].length).trim();
      const key = ws.join(" "); if (seen.has(key) || key.length < 3) continue; seen.add(key);
      chua.push(orig);
    }
    found.chua = chua.slice(0, 5);
    found.bo = boTen.slice(0, 5);
    return found;
  }

  /* ---------- 2. Chấm bữa (dùng cho cả kết quả AI lẫn ước tính) ---------- */
  const tgt = mid => (window.mealTarget ? mealTarget(mid) : {kc: 400});
  const lvl = (v, full) => v <= 0 ? "khong" : v >= full ? "du" : "it";
  const r1 = v => Math.round(v * 10) / 10;

  /* (v20) Món chiên, rán ngấm dầu: cộng thêm calo dầu (1 g dầu = 9 kcal). Chiên/rán ≈ 12% khối lượng, xào ≈ 5%.
     Bỏ qua món trong bảng đã tính sẵn kiểu chiên (thịt chiên, trứng chiên...). */
  function tyLeDau(f, ten) {
    if (!f || (f[9] || {}).viem || f[1] === "xau" || f[1] === "uong" || f[1] === "beo") return 0;
    const t = strip(ten || "");
    if (/(^|\s)(chien|ran|chien gion|tam bot)($|\s)/.test(t)) return .12;
    if (/(^|\s)(xao|ap chao)($|\s)/.test(t)) return .05;
    return 0;
  }
  // Cộng 1 món vào số liệu thô a
  function congMon(a, f, g, kcOverride) {
    const r = g / 100, k = kcOverride || f[4] * r, ex = f[9] || {};
    a.k += k; a.p += f[5] * r; a.x += f[6] * r;
    if (f[1] === "dtv") a.ptv += f[5] * r;
    if (f[1] === "ddv") { a.pdv += f[5] * r; a.kdv = (a.kdv || 0) + k; a.ndv = (a.ndv || 0) + 1; }
    if (ex.viem) { a.viem = (a.viem || 0) + 1; a.kviem = (a.kviem || 0) + k; if (!k) a.vkr = 1; }
    a.cb = (a.cb || 0) + f[7] * r;
    if (f[1] === "xo") a.rau += g;
    if (f[1] === "tb") a.tb += f[7] * r;
    if (f[1] === "tbx") a.tbx += f[7] * r;
    if (f[1] === "beo" || ex.beo) a.fb += g;
    for (const key in f[8]) a.t[key] += f[8][key] * (f[1] === "uong" || f[1] === "xau" ? 1 : Math.min(1.5, Math.max(.3, g / (f[2] || 100))));
    return k;
  }

  // prev: các món đã ghi ở đĩa trước cùng bữa [{i, g}] -> không cộng trùng
  function estimate(mid, desc, prev) {
    const items = parse(desc), a = {k: 0, p: 0, ptv: 0, pdv: 0, x: 0, rau: 0, tb: 0, tbx: 0, fb: 0, bad: [], t: {kv: 0, th: 0, xg: 0, tk: 0, ngu: 0}, mon: [], items: [], trung: [], chua: items.chua || []};
    const daCo = (prev || []).slice();
    items.forEach(it => {
      const f = F[it.i];
      const k0 = it.kc || f[4] * it.g / 100;
      const dup = daCo.findIndex(p => p.i === it.i && Math.abs((p.g || 0) - it.g) <= Math.max(1, it.g * .05));
      if (dup >= 0 && f[1] !== "uong") { daCo.splice(dup, 1); a.trung.push(it.n + " " + Math.round(it.g) + " g"); return; }
      let k = congMon(a, f, it.g, it.kc);
      if (it.dau && !it.kc) { const kd = it.g * it.dau * 9; a.k += kd; k += kd; a.kdau = (a.kdau || 0) + kd; it.viem = 1; }
      if (it.viem) { a.viem = (a.viem || 0) + 1; a.kviem = (a.kviem || 0) + k; }
      if ((f[1] === "xau" || f[1] === "tbx" || (f[9] || {}).viem || it.viem) && a.bad.indexOf(it.n) < 0) a.bad.push(it.n);
      if (f[1] === "xau" && !f[2] && !k) { a.cachNau = (a.cachNau || []).concat(it.n); return; } // chỉ là chữ cách nấu, không phải 1 món
      const nh = nhomSbody(f), nhom = TEN_NHOM[nh];
      a.items.push({i: it.i, n: it.n, g: Math.round(it.g * 10) / 10, k: Math.round(k), nhom: nh});
      a.mon.push(f[1] === "uong" && !k ? it.n : `${it.n} ${fmG(it.g)} g ≈ ${Math.round(k)} kcal ≈ ${phan(k)} phần (${nhom})` + (it.dau && !it.kc ? `, đã cộng khoảng ${Math.round(it.g * it.dau * 9)} kcal dầu ${it.dau > .1 ? "chiên" : "xào"}` : ""));
    });
    a.k = Math.round(a.k);
    return toCham(mid, a, a.items.length || a.trung.length ? "uoc" : "trong");
  }
  // nhóm hiển thị theo tên SBODY; khi chấm điểm: trái cây = chất xơ, hạt = đạm thực vật + béo tốt
  const nhomSbody = f => f[1] === "xo" && (f[9] || {}).tc ? "tc" : f[1] === "dtv" && (f[9] || {}).beo ? "hat" : f[1];
  const phan = k => String(Math.round(k / 10) / 10).replace(".", ",");
  const fmG = g => (g < 10 ? String(Math.round(g * 10) / 10).replace(".", ",") : String(Math.round(g)));

  // 05/12 giáo trình SBODY: cách nấu, gia vị gây viêm (chỉ hấp hoặc luộc, nêm nhạt)
  const RE_VIEM = /(^|\s)(kho|rim|ram|chien|ran|xao|quay|op la|ba chi|ba roi|thit mo|xuc xich|lap xuong|cha lua|thit nguoi|nuoc mam|hat nem|bot ngot|mi chinh|nuoc tuong|xi dau)($|\s)/;
  const laViem = ten => !/nuoc (mam )?(cham|pha)|nuoc mam toi ot/.test(strip(ten)) && RE_VIEM.test(strip(ten));
  const MSG_VIEM = "món kho, rim, chiên, xào nhiều đường, nước mắm, muối, hạt nêm dễ gây viêm: SBODY chỉ hấp hoặc luộc, nêm nhạt, dùng gừng, nghệ, vắt chanh vào đạm";
  const MSG_TV = ds => `bữa có ${ds.length >= 2 ? ds.length + " món đạm động vật (" + ds.join(", ") + ")" : "đạm động vật"} nhưng chưa có đạm thực vật: thay 1 món bằng 80 g đậu hũ chắc hấp hoặc 120 g đậu hũ non`;

  // v19: phân tích kiểu chuyên gia (Điểm mạnh / Cần lưu ý / Đường huyết), giống cách các AI dinh dưỡng giải thích
  function buildPhanTich(a, T, kc, dam0, xo0, diem, viemNhe, dsViem, tbTotDs) {
    const it = a.items || [], ten = re => it.filter(x => re.test(strip(x.n))).map(x => x.n);
    const k = a.k || 0, p = a.p || 0, cb = a.cb || ((a.tb || 0) + (a.tbx || 0)), beo = Math.max(0, (k - 4 * p - 4 * cb) / 9);
    const manh = [], luuy = [];
    if ((a.rau || 0) >= 150) manh.push(`Rau, salad khoảng ${Math.round(a.rau)} g: nhiều chất xơ và chất chống oxy hoá, là nền kháng viêm của bữa`);
    const hat = it.filter(x => x.nhom === "hat"), oc = ten(/oc cho|hat lanh|hat chia|ca hoi|ca thu|ca moi|ca trich/);
    if (hat.length) manh.push(`${hat.map(x => x.n).join(", ")}: chất béo tốt${oc.length ? ", có omega-3 từ " + oc.join(", ") : ""}`);
    const sc = ten(/sua chua|yogurt|yaourt/); if (sc.length) manh.push(`${sc[0][0].toUpperCase() + sc[0].slice(1)}: lợi khuẩn tốt cho đường ruột, thêm đạm`);
    const damSach = it.filter(x => (x.nhom === "ddv" || x.nhom === "dtv") && !sc.includes(x.n) && !(dsViem || []).some(d => d.indexOf(x.n) >= 0)).map(x => x.n);
    if (damSach.length >= 2) manh.push(`Đạm đa dạng (${damSach.slice(0, 5).join(", ")}): khoảng ${Math.round(p)} g đạm, giữ cơ và no lâu`);
    if (tbTotDs.length && !(a.tbx > 0)) manh.push(`Tinh bột tốt (${tbTotDs.map(x => x.n).join(", ")}): còn chất xơ, đường huyết lên chậm`);
    if (k > kc * 1.15) luuy.push(`Hơi nhiều calo so với mục tiêu ${kc} kcal (khoảng ${Math.round(k)} kcal)`);
    if (viemNhe && dsViem.length) luuy.push(`${dsViem.join(", ")}: lượng nhỏ, không ảnh hưởng nhiều; lần sau chị đổi sang hấp hoặc luộc`);
    else if ((a.viem || 0) > 0) luuy.push("Món kho, chiên, xào nhiều gia vị dễ gây viêm: SBODY ưu tiên hấp, luộc, nêm nhạt");
    if ((a.kdau || 0) >= 10) luuy.push(`Món chiên, rán ngấm dầu: em đã cộng thêm khoảng ${Math.round(a.kdau)} kcal từ dầu. Khoai, củ luộc, hấp hoặc nướng giữ được tinh bột tốt mà không thêm calo`);
    const gHat = hat.reduce((t, x) => t + x.g, 0); if (hat.length && gHat < 15) luuy.push(`Hạt hơi ít (khoảng ${Math.round(gHat)} g): chị thêm 1 thìa hạt lanh xay hoặc 1 thìa dầu ô liu trộn salad`);
    if (a.tbx > 0) luuy.push("Có tinh bột tinh chế (cơm trắng, bún, phở, bánh mì trắng): đổi sang gạo lứt, khoai lang hoặc yến mạch");
    let duong = "";
    if (tbTotDs.length >= 2) duong = `Bữa có ${tbTotDs.length} nguồn tinh bột (${tbTotDs.map(x => x.n).join(", ")}). Đều là tinh bột tốt, nhưng nếu muốn đường huyết ổn định hơn chị giữ 1 loại và tăng thêm salad.`;
    else if (a.tbx > 0) duong = "Tinh bột tinh chế làm đường huyết lên nhanh. Chị ăn rau trước, đạm sau, tinh bột cuối cùng và đổi sang tinh bột nguyên hạt.";
    else if (tbTotDs.length) duong = "Tinh bột tốt đi cùng rau và đạm giúp đường huyết lên chậm, no lâu. Chị ăn rau trước, rồi đạm, tinh bột sau cùng.";
    const tot = (diem.kv || 0) >= 4 ? "rất hợp hướng kháng viêm" : (diem.kv || 0) >= 3 ? "khá cân đối" : "cần chỉnh thêm để kháng viêm tốt hơn";
    const chot = `Bữa này khoảng ${Math.round(k)} kcal, ${p >= dam0 * 1.2 ? "đạm cao, " : ""}${(a.x || 0) >= xo0 ? "nhiều chất xơ, " : ""}${tot}.`;
    const hoa = x => x.charAt(0).toUpperCase() + x.slice(1);
    return {chot, dam: Math.round(p), cb: Math.round(cb), beo: Math.round(beo), xo: Math.round(a.x || 0), manh: manh.slice(0, 5).map(hoa), luuy: luuy.slice(0, 4), duong, chu: "Chưa tính dầu ăn, nước sốt, gia vị ngọt."};
  }

  // a: số liệu thô -> phiếu chấm đầy đủ
  function toCham(mid, a, nguon) {
    const T = tgt(mid), dam0 = (T.dam && T.dam[0]) || 10, xo0 = (T.xo && T.xo[0]) || 3;
    const noStarch = T.tb && T.tb[1] === 0;
    const tbTarget = T.tb && T.tb[1] ? Math.max(10, T.tb[0] * .7) : 15;
    const nhom = {
      xo: lvl(a.x, xo0 * .8),
      dtv: lvl(a.ptv, dam0 * .3),
      ddv: ((a.kdv || 0) > (T.kc || 400) * .8 || ((a.kdv || 0) > (T.kc || 400) * .5 && (a.ptv || 0) < dam0 * .2)) ? "du2" : lvl(a.pdv, dam0 * .6),
      tb: noStarch ? (a.tb + a.tbx > 5 ? "bo" : "dat") : lvl(a.tb, tbTarget)
    };
    const ptot = a.p, kc = T.kc || 400;
    const r5 = v => Math.max(1, Math.min(5, Math.round(v * 2) / 2));
    const diem = {
      kv: r5(2 + a.t.kv * .7),
      th: r5(2 + a.t.th * .7),
      co: r5(ptot >= dam0 ? 5 : ptot >= dam0 * .7 ? 4 : ptot >= dam0 * .4 ? 3 : ptot > 0 ? 2 : 1),
      xg: r5(1.5 + a.t.xg * .8 + (a.pdv + a.ptv > dam0 * .5 ? .5 : 0)),
      tk: r5(2 + a.t.tk * .7)
    };
    const dsDv = (a.items || []).filter(x => x.nhom === "ddv").map(x => x.n);
    const nDv = Math.max(a.ndv || 0, dsDv.length), coViem = (a.viem || 0) > 0 || (a.bad || []).some(laViem);
    // v19: món kho/chiên lượng nhỏ (≤ 15% calo bữa) chỉ trừ nhẹ, không phủ nhận đĩa nhiều màu, đạm tốt, tinh bột tốt
    const viemNhe = coViem && !a.vkr && (a.kviem || 0) > 0 && (a.kviem || 0) <= Math.max(90, (a.k || 0) * .15);
    const tbTotDs = (a.items || []).filter(x => x.nhom === "tb");
    if (tbTotDs.length && !(a.tbx > 0)) diem.kv = r5(diem.kv + .5);
    if (coViem) { const cap = viemNhe ? 4.5 : 2; diem.kv = Math.min(diem.kv, cap); diem.th = Math.min(diem.th, viemNhe ? 4 : 2.5); }
    if (mid === "toi") diem.ngu = r5(2.5 + a.t.ngu * .7 - (noStarch && a.tb + a.tbx > 5 ? .5 : 0) - (a.k > kc * 1.15 ? 1 : 0));
    let s = 4;
    if (nhom.xo === "du") s += 1.5; else if (nhom.xo === "it") s += .5;
    if (nhom.ddv === "du" || nhom.ddv === "du2" || nhom.dtv === "du") s += 1.5; else if (nhom.ddv === "it" || nhom.dtv === "it") s += .5;
    if (nhom.ddv === "du2" || (nDv >= 2 && nhom.dtv === "khong")) s -= 1;
    if (nhom.dtv !== "khong" && nhom.ddv !== "khong") s += .5;
    if (nhom.tb === "du" || nhom.tb === "dat") s += 1; else if (nhom.tb === "bo") s -= 1;
    if (a.fb > 0) s += .5;
    if (a.k && Math.abs(a.k - kc) <= kc * .15) s += 1; else if (a.k > kc * 1.6) s -= 1.25; else if (a.k > kc * 1.25) s -= .75;
    s -= Math.min(3, (a.bad || []).filter(b => !laViem(b) && !(viemNhe && laTinhChe(b) === false && /kho|rim|chien|xao|ran|quay/.test(strip(b)))).length * 1.2 + (coViem ? (viemNhe ? .5 : 1.2) : 0));
    const score = nguon === "trong" ? 0 : Math.max(1, Math.min(10, Math.round(s * 2) / 2));
    const khen = [], goi = [];
    if (nhom.xo === "du") khen.push("Đủ rau, chất xơ cho bữa này"); else goi.push(nhom.xo === "it" ? "thêm 1 chén rau (khoảng 100 g)" : "thêm rau xanh, ít nhất 1 chén");
    const canh = [];
    if (nhom.ddv === "du2") canh.push(`đạm động vật quá nhiều (khoảng ${Math.round(a.kdv)} kcal, chuẩn SBODY khoảng 100 kcal mỗi bữa): chỉ giữ 1 món như 1 trứng luộc, 70 g ức gà luộc hoặc 90 g cá hấp`);
    if (nhom.dtv === "khong" && nhom.ddv !== "khong") canh.push(MSG_TV(dsDv));
    const dsViem = (a.items || []).filter(x => laViem(x.n) || (F[x.i] && (F[x.i][9] || {}).viem)).map(x => `${fmG(x.g)} g ${x.n}`);
    if (coViem) canh.push(viemNhe ? `${dsViem.join(", ") || "món kho, chiên"} lượng ít nên em chỉ trừ nhẹ; lần sau chị đổi sang hấp hoặc luộc để bữa kháng viêm trọn vẹn` : MSG_VIEM);
    if (nhom.ddv === "du" || nhom.dtv === "du") { if (nhom.ddv !== "du2" && !coViem) khen.push("Có đủ đạm để giữ cơ"); } else if (nhom.ddv !== "du2") goi.push("thêm đạm: 1 quả trứng luộc, 90 g cá hấp hoặc 80 g đậu hũ chắc hấp");
    if (nhom.dtv === "khong" && nhom.ddv === "khong") goi.push("thêm đạm thực vật: 80 g đậu hũ chắc hấp, 120 g đậu hũ non hoặc 80 g edamame");
    if (nhom.tb === "bo") goi.push("bữa tối nên bỏ cơm, bánh mì, bún, mì");
    else if (nhom.tb === "khong") goi.push(a.tbx > 0 ? "món tinh bột trong bữa là tinh bột tinh chế, dễ gây viêm: đổi sang 115 g khoai lang, 90 g cơm gạo lứt hoặc 26 g yến mạch" : "thêm một ít tinh bột tốt: khoai lang, gạo lứt hoặc yến mạch");
    else if (nhom.tb === "du" || nhom.tb === "dat") khen.push(nhom.tb === "dat" ? "Bữa tối không tinh bột, đúng chuẩn SBODY" : (a.tbx > 0 ? "Có một phần tinh bột tốt" : "Tinh bột tốt, no lâu"));
    if (a.tbx > 0 && nhom.tb !== "khong") goi.push("phần tinh bột tinh chế (cơm trắng, bánh mì trắng, bún, phở, miến, mì) dễ gây viêm: đổi sang 115 g khoai lang, 90 g cơm gạo lứt hoặc 26 g yến mạch");
    (a.bad || []).filter(b => !laViem(b) && !laTinhChe(b)).forEach(b => goi.push("hạn chế " + b));
    if (a.k > kc * 1.15) {
      const top = (a.items || []).filter(x => x.k > 0).sort((x, y) => y.k - x.k).slice(0, 2).map(x => x.n + " (" + x.k + " kcal)");
      if (tbTotDs.length >= 2) canh.unshift(`bữa này khoảng ${Math.round(a.k)} kcal, vượt mục tiêu ${kc} kcal khoảng ${Math.round(a.k - kc)} kcal: bữa có ${tbTotDs.length} nguồn tinh bột (${tbTotDs.map(x => x.n).join(", ")}), đều là tinh bột tốt nhưng chị giữ 1 loại và tăng thêm salad`); else
      canh.unshift(top.length ? `bữa này khoảng ${Math.round(a.k)} kcal, vượt chuẩn ${kc} kcal khoảng ${Math.round(a.k - kc)} kcal: bớt ${top.join(", ")}` : "bớt khẩu phần để không vượt calo");
    }
    canh.slice().reverse().forEach(x => goi.unshift(x));
    const pt = buildPhanTich(a, T, kc, dam0, xo0, diem, viemNhe, dsViem, tbTotDs);
    const cau = score >= 8 ? "Bữa ăn cân đối, giữ nhịp này nhé." : score >= 6 ? "Bữa ăn khá, chỉnh thêm một chút là đạt chuẩn." : score > 0 ? "Bữa ăn còn thiếu nhóm chất quan trọng, xem gợi ý bên dưới." : "";
    return {v: 1, nguon, nhom, kcal: a.k || 0, kc, dam: Math.round(a.p * 10) / 10, xo: Math.round(a.x * 10) / 10, rau: Math.round(a.rau || 0), tbg: Math.round((a.tb + (a.tbx || 0)) * 10) / 10, tbx: Math.round((a.tbx || 0) * 10) / 10,
      pdv: Math.round((a.pdv || 0) * 10) / 10, ptv: Math.round((a.ptv || 0) * 10) / 10, bad: a.bad || [], diem, score, cau: a.cau || cau,
      khen: a.khen || khen, goi: a.goi || goi.slice(0, 5), canh, pt, cachNau: a.cachNau || [], mon: a.mon || [], items: a.items || [], trung: a.trung || [], chua: a.chua || [],
      raw: {k: a.k || 0, p: a.p || 0, pdv: a.pdv || 0, ptv: a.ptv || 0, x: a.x || 0, rau: a.rau || 0, tb: a.tb || 0, tbx: a.tbx || 0, fb: a.fb || 0, kdv: a.kdv || 0, ndv: nDv, viem: coViem ? 1 : 0, kviem: a.kviem || 0, cb: a.cb || 0}};
  }

  // Tinh bột tinh chế (đã xay xát, bỏ cám): luôn là nhóm "tinh bột tinh chế, dễ gây viêm", không bao giờ là tinh bột tốt
  const RE_TINHCHE = /(com trang|gao trang|com chien|com tam|(^|\s)com($|\s)|banh mi|sandwich|baguette|toast|croissant|hamburger|pizza|banh bao|(^|\s)bun|(^|\s)pho(?! mai)|mien(?!g)|hu tieu|banh canh|banh hoi|banh uot|banh cuon|banh da|mi quang|cao lau|(^|\s)mi($|\s)|mi goi|mi tom|mi an lien|mi trung|mi y($|\s)|spaghetti|pasta|(^|\s)nui|(^|\s)xoi|white bread|white rice|noodle)/;
  const RE_NGUYENHAT = /(gao lut|com lut|gao luc|com luc|gao nut|gao den|gao tim|gao huyet rong|gao mam|lua mach|kieu mach|ngu coc|(^|\s)ke($|\s)|bo bo|y di|(^|\s)san($|\s)|cu mi|khoai mi|bun (gao )?lut|pho gao lut|mi gao lut|cu tu|cu mo|khoai mo|khoai so|cu mai|hoai son|nguyen cam|banh mi den|yen mach|oat|whole ?grain|whole ?wheat|khoai|(^|\s)ngo($|\s)|(^|\s)bap($|\s)|quinoa|diem mach)/;
  const laTinhChe = ten => { const t = strip(ten); return RE_TINHCHE.test(t) && !RE_NGUYENHAT.test(t); };

  // Kết quả từ máy chủ (Gemini) -> phiếu chấm, giữ cùng cấu trúc
  function fromAi(mid, r) {
    const n = x => (isFinite(+x) ? +x : 0);
    const a = {k: Math.round(n(r.kcal)), p: n(r.dam_dv) + n(r.dam_tv), pdv: n(r.dam_dv), ptv: n(r.dam_tv), x: n(r.xo), rau: n(r.rau_g), tb: n(r.tinh_bot_tot_g), tbx: n(r.tinh_bot_xau_g),
      fb: n(r.beo_tot_g), bad: Array.isArray(r.han_che) ? r.han_che.slice(0, 4).map(String) : [], t: {kv: 0, th: 0, xg: 0, tk: 0, ngu: 0}, mon: Array.isArray(r.mon) ? r.mon.slice(0, 10).map(String) : []};
    // AI chỉ nhận ra món và số gram; calo, nhóm chất tính lại bằng bảng thực phẩm SBODY
    const ds = Array.isArray(r.items) ? r.items.slice(0, 20) : [];
    if (ds.length) {
      Object.assign(a, {k: 0, p: 0, pdv: 0, ptv: 0, x: 0, rau: 0, tb: 0, tbx: 0, fb: 0, items: [], mon: []});
      const NH = {xo: "xo", rau: "xo", rau_nhieu_mau: "xo", trai_cay: "xo", tc: "xo", hat: "dtv", dtv: "dtv", dam_tv: "dtv", ddv: "ddv", dam_dv: "ddv", tb: "tb", tinh_bot_tot: "tb", tbx: "tbx", tinh_bot_xau: "tbx", beo: "beo", xau: "xau", uong: "uong"};
      ds.forEach(it => {
        const ten = String(it.ten || it.name || "").slice(0, 40), g = Math.max(0, Math.min(1500, n(it.gram)));
        const hit = parse(ten)[0];
        let k;
        if (hit) {
          const f = F[hit.i], vm = (f[9] || {}).viem || laViem(ten);
          let gg = g || hit.g;
          if (vm && f[1] === "ddv") gg = Math.max(gg, 60); // thịt kho, rim: 1 miếng khoảng 30–40 g, AI hay ước thấp
          k = congMon(a, f, gg, 0);
          const td = tyLeDau(f, ten); if (td) { const kd = gg * td * 9; a.k += kd; k += kd; a.kdau = (a.kdau || 0) + kd; }
          if ((vm || td) && !(f[9] || {}).viem) { a.viem = (a.viem || 0) + 1; a.kviem = (a.kviem || 0) + k; }
          if (f[1] === "xau" || f[1] === "tbx" || vm || td) a.bad.push(ten);
          a.items.push({i: hit.i, n: ten, g: Math.round(gg * 10) / 10, k: Math.round(k), nhom: nhomSbody(f)});
        } else {
          let nh = NH[String(it.nhom || "").toLowerCase()] || "xo"; const dm = n(it.dam), xx = n(it.xo);
          if (laTinhChe(ten)) nh = "tbx"; // tinh bột tinh chế không bao giờ là tinh bột tốt
          k = n(it.kcal); a.k += k; a.p += dm; a.x += xx;
          if (nh === "dtv") a.ptv += dm; if (nh === "ddv") { a.pdv += dm; a.kdv = (a.kdv || 0) + k; a.ndv = (a.ndv || 0) + 1; } if (nh === "xo") a.rau += g;
          if (laViem(ten)) { a.viem = (a.viem || 0) + 1; a.kviem = (a.kviem || 0) + k; if (nh !== "xau" && nh !== "tbx") a.bad.push(ten); }
          if (nh === "tb") a.tb += n(it.tinh_bot) || g * .2; if (nh === "tbx") a.tbx += n(it.tinh_bot) || g * .25;
          if (nh === "beo") a.fb += g; if (nh === "xau" || nh === "tbx") a.bad.push(ten);
          a.items.push({n: ten, g: Math.round(g), k: Math.round(k), nhom: nh});
        }
        a.mon.push(`${ten} ${fmG(a.items[a.items.length - 1].g)} g ≈ ${Math.round(k)} kcal`);
      });
      a.k = Math.round(a.k);
      delete r.score; // điểm do code chấm theo chuẩn SBODY
    }
    const c = toCham(mid, a, "ai");
    const d = r.diem || {}, cl = v => Math.max(1, Math.min(5, Math.round(n(v) * 2) / 2)), goc = Object.assign({}, c.diem);
    ["kv", "th", "co", "xg", "tk", "ngu"].forEach(k => { if (d[k] !== undefined && (k !== "ngu" || mid === "toi")) c.diem[k] = cl(d[k]); });
    // Có tinh bột tinh chế hoặc món gây viêm: AI không được chấm kháng viêm, trẻ hoá cao hơn bảng SBODY
    if ((a.tbx || 0) > 0 || (a.bad || []).length) ["kv", "th"].forEach(k => { if (goc[k] !== undefined) c.diem[k] = Math.min(c.diem[k], goc[k]); });
    if (r.score) c.score = Math.max(1, Math.min(10, Math.round(n(r.score) * 2) / 2));
    if (r.nhan_xet) c.cau = String(r.nhan_xet).slice(0, 200);
    if (Array.isArray(r.goi_y) && r.goi_y.length) c.goi = r.goi_y.slice(0, 4).map(String);
    if (Array.isArray(r.diem_tot) && r.diem_tot.length) c.khen = r.diem_tot.slice(0, 3).map(String);
    // Giáo trình SBODY: luôn giữ cảnh báo calo, đạm động vật dư, thiếu đạm thực vật, món gây viêm
    if ((c.ptv || 0) <= 0) c.khen = (c.khen || []).filter(x => !/đạm thực vật|cân đối|đủ (4|bốn) (nhóm|chất)/i.test(x));
    if ((c.raw || {}).viem) c.khen = (c.khen || []).filter(x => !/kháng viêm|ít dầu|lành mạnh/i.test(x));
    if (c.nhom.ddv === "du2") c.khen = (c.khen || []).filter(x => !/đủ đạm|giàu đạm/i.test(x));
    if (!(c.khen || []).length) c.khen = ["Đã chụp và ghi bữa đầy đủ"];
    (c.canh || []).slice().reverse().forEach(x => { if (c.goi.indexOf(x) < 0) c.goi.unshift(x); });
    c.goi = c.goi.slice(0, 5);
    // Có tinh bột tinh chế: không để lời khen "tinh bột tốt", luôn nhắc đổi sang tinh bột nguyên hạt
    if ((a.tbx || 0) > 0) {
      const tbTot = /tinh b[oộ]t (t[oố]t|nguy[eê]n h[aạ]t)|kh[aá]ng vi[eê]m/i;
      c.khen = (c.khen || []).filter(x => !tbTot.test(x));
      if (!(c.khen || []).length) c.khen = ["Đã chụp và ghi bữa đầy đủ"];
      const nhac = "phần tinh bột tinh chế (cơm trắng, bánh mì trắng, bún, phở, miến, mì) dễ gây viêm: đổi sang 115 g khoai lang, 90 g cơm gạo lứt hoặc 26 g yến mạch";
      c.goi = (c.goi || []).filter(x => !/tinh b[oộ]t t[oố]t/i.test(x) || /đổi|thay/i.test(x));
      if (!c.goi.some(x => /tinh chế/i.test(x))) c.goi.unshift(nhac);
    }
    c.ten = String(r.ten || "").slice(0, 60);
    return c;
  }

  /* ---------- 3. Nối vào tính toán cả ngày ---------- */
  const _sum = window.sumMeal;
  window.sumMeal = function (m) {
    if (m && m.cham) { const c = m.cham; return {k: c.kcal, p: c.dam, pdv: c.pdv, ptv: c.ptv, f: 0, fb: 0, c: c.tbg, tb: c.tbg, x: c.xo, rau: c.rau, bad: c.bad || []}; }
    return _sum(m);
  };
  window.nkChamApply = function (mid, m) {
    const c = m.cham; m.score = c.score || 0; m.plus = c.khen || []; m.minus = []; m.vit = []; m.ai = (c.goi || []).join(", ");
    m.emoji = m.ph ? "\u{1F4F7}" : "\u{1F37D}"; return m;
  };

  /* ---------- 4. Giao diện ---------- */
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  const fm = n => Math.round(n || 0).toLocaleString("vi-VN");
  const TAG = {du: ["Đủ", "ok"], it: ["Còn ít", "warn"], khong: ["Chưa có", "bad"], dat: ["Đúng chuẩn", "ok"], bo: ["Nên bỏ", "bad"], tinhche: ["Chỉ có tinh bột tinh chế", "bad"], du2: ["Dư, quá nhiều", "bad"]};
  const NHOM = [["xo", "Chất xơ (rau, trái cây)"], ["dtv", "Đạm thực vật"], ["ddv", "Đạm động vật"], ["tb", "Tinh bột tốt"]];
  const DIEM = [["kv", "Mức kháng viêm"], ["th", "Trẻ hoá"], ["co", "Tăng cơ"], ["xg", "Tăng xương"], ["tk", "Thư giãn thần kinh"], ["ngu", "Giúp ngủ ngon"]];
  const word = v => v >= 4.5 ? "Rất tốt" : v >= 3.5 ? "Tốt" : v >= 2.5 ? "Khá" : "Cần thêm";
  const dots = v => '<span class="bd-dots">' + [1, 2, 3, 4, 5].map(i => `<i class="${v >= i ? "on" : v >= i - .5 ? "half" : ""}"></i>`).join("") + "</span>";

  function css() {
    if (document.getElementById("bdCss")) return;
    const st = document.createElement("style"); st.id = "bdCss";
    st.textContent = `.bd h3{font-size:19px;margin:0 0 10px}.bd-ta{width:100%;min-height:110px;font:inherit;font-size:18px;line-height:1.45;padding:12px 14px;border:1.5px solid #D9CFBD;border-radius:14px;background:#fff;box-sizing:border-box;resize:vertical}
.bd-ta:focus{outline:none;border-color:var(--green,#1F4D3A)}.bd-ph{display:grid;grid-template-columns:1fr 1fr;gap:10px}.bd-ph .btn{font-size:17px;padding:14px 8px;white-space:normal}
.bd-img{width:100%;max-height:300px;object-fit:cover;border-radius:14px;display:block;margin:0 0 10px}.bd-row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:11px 0;border-bottom:1px solid #EEE6D6;font-size:17px}
.bd-row:last-child{border-bottom:0}.bd-row b{font-weight:700}.bd .tag{font-size:15px;white-space:nowrap;padding:5px 12px;border-radius:99px;font-weight:700}.bd .tag.ok{background:#DDEEDF;color:#1F6B3A}.bd .tag.warn{background:#F8E7C4;color:#8A5A00}.bd .tag.bad{background:#F5DCD6;color:#A23B2A}
.bd-big{font-size:34px;font-weight:800;color:var(--green,#1F4D3A);line-height:1.1}.bd-big small{font-size:18px;font-weight:600;color:#6B6458}.bd-dots{display:inline-flex;gap:5px}.bd-dots i{width:15px;height:15px;border-radius:50%;background:#E6DDCB;display:inline-block}
.bd-dots i.on{background:#C9A227}.bd-dots i.half{background:linear-gradient(90deg,#C9A227 50%,#E6DDCB 50%)}.bd-w{font-size:15px;color:#6B6458;min-width:70px;text-align:right}.bd ul{margin:6px 0 0;padding-left:20px;font-size:17px;line-height:1.5}
.bd-note{font-size:15px;color:#6B6458;margin:10px 0 0;line-height:1.45}.bd-ex{font-size:15px;color:#6B6458;margin:8px 0 0}.bd-score{display:flex;align-items:center;gap:14px}.bd-score .n{width:66px;height:66px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:800;color:#fff;flex:none}
.bd-wait{display:flex;align-items:center;gap:10px;font-size:17px}.bd-spin{width:22px;height:22px;border:3px solid #E6DDCB;border-top-color:var(--green,#1F4D3A);border-radius:50%;animation:bdS 1s linear infinite}@keyframes bdS{to{transform:rotate(360deg)}}`;
    document.head.appendChild(st);
  }

  // v19: thẻ phân tích kiểu chuyên gia
  function ptHtml(pt) {
    if (!pt) return "";
    const ul = xs => `<ul>${xs.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
    const o = (n, v) => `<div style="flex:1;min-width:70px;text-align:center;background:#FBF8F1;border-radius:12px;padding:10px 4px"><div style="font-size:22px;font-weight:800;color:var(--green,#1F4D3A)">${v} g</div><div style="font-size:15px;color:#6B6458">${n}</div></div>`;
    return `<div class="card bd"><h3>SBODY Coach phân tích bữa này</h3><p style="margin:0 0 12px;font-size:17px;line-height:1.5">${esc(pt.chot)}</p>
<div style="display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px">${o("Đạm", pt.dam)}${o("Tinh bột", pt.cb)}${o("Chất béo", pt.beo)}${o("Chất xơ", pt.xo)}</div>
${pt.manh.length ? `<h3 style="margin-top:6px">Điểm mạnh</h3>${ul(pt.manh)}` : ""}${pt.luuy.length ? `<h3 style="margin-top:14px">Cần lưu ý</h3>${ul(pt.luuy)}` : ""}
${pt.duong ? `<h3 style="margin-top:14px">Đường huyết</h3><p style="margin:0;font-size:17px;line-height:1.5">${esc(pt.duong)}</p>` : ""}<p class="bd-note">${esc(pt.chu)}</p></div>`;
  }

  function resultHtml(mid, c) {
    if (!c || c.nguon === "trong") return `<div class="card bd"><p style="margin:0;font-size:17px">Em chưa nhận ra món nào trong mô tả. Chị gõ thêm vài chữ, ví dụ <b>“2 trứng luộc, 1 chén rau, 1 củ khoai lang”</b>, hoặc chụp ảnh đĩa ăn.</p></div>`;
    const over = c.kcal - c.kc, ok = Math.abs(over) <= c.kc * .1;
    const col = c.score >= 8 ? "#2E7D4F" : c.score >= 6 ? "#C08A00" : "#B5452F";
    let h = `<div class="card bd"><h3>Đĩa ăn đã đủ chất chưa?</h3>${NHOM.map(([k, n]) => { const t = (k === "tb" && c.nhom[k] === "khong" && (c.tbx || 0) > 0) ? TAG.tinhche : (TAG[c.nhom[k]] || TAG.khong); return `<div class="bd-row"><span>${n}</span><span class="tag ${t[1]}">${t[0]}</span></div>`; }).join("")}</div>
<div class="card bd"><div class="bd-row" style="border:0;padding-top:0"><h3 style="margin:0">Khoảng calo</h3><span class="tag ${ok ? "ok" : over > 0 ? "warn" : "ok"}">${ok ? "Vừa mục tiêu" : over > 0 ? "Vượt khoảng " + fm(over) : "Còn " + fm(-over)}</span></div>
<div class="bd-big">${fm(c.kcal)} <small>/ ${fm(c.kc)} kcal</small></div></div>
<div class="card bd"><h3>Dinh dưỡng thế nào?</h3><div class="bd-score"><div class="n" style="background:${col}">${String(c.score).replace(".", ",")}</div><div style="font-size:17px;line-height:1.45">${esc(c.cau)}</div></div></div>
${ptHtml(c.pt)}
<div class="card bd"><h3>Bữa này giúp gì cho cơ thể?</h3>${DIEM.filter(([k]) => c.diem[k] !== undefined).map(([k, n]) => `<div class="bd-row"><span>${n}</span><span style="display:flex;align-items:center;gap:8px">${dots(c.diem[k])}<span class="bd-w">${word(c.diem[k])}</span></span></div>`).join("")}</div>`;
    if ((c.items || []).length) h += `<div class="card bd"><h3>Từng món em đã tính</h3>${c.items.map(x => `<div class="bd-row"><span>${esc(x.n)} <small style="color:#6B6458">${fmG(x.g)} g · ${TEN_NHOM[x.nhom] || ""}</small></span><b>${fm(x.k)} kcal</b></div>`).join("")}${(c.trung || []).length ? `<p style="margin:10px 0 0;font-size:16px">Đã ghi ở đĩa trước, em không cộng lại: ${esc(c.trung.join(", "))}.</p>` : ""}${(c.chua || []).length ? `<p style="margin:10px 0 0;font-size:16px">Em chưa nhận ra: <b>${esc(c.chua.join(", "))}</b>. Chị ghi thêm số gram để em tính đúng hơn.</p>` : ""}${(c.cachNau || []).length ? `<p style="margin:10px 0 0;font-size:16px">Cách nấu em đã ghi nhận: ${esc(c.cachNau.join(", "))} (không tính là món riêng).</p>` : ""}</div>`;
    if ((c.khen || []).length || (c.goi || []).length) h += `<div class="card bd">${c.khen.length ? `<h3>Điểm tốt</h3><ul>${c.khen.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}${c.goi.length ? `<h3 style="margin-top:${c.khen.length ? 14 : 0}px">Lần sau chị thử</h3><ul>${c.goi.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}</div>`;
    h += `<p class="bd-note">${c.nguon === "ai" ? "SBODY Coach chấm từ ảnh và mô tả của chị." : "Ước tính sơ bộ từ mô tả, SBODY Coach sẽ xem lại."} Số liệu là ước tính, không thay thế tư vấn y khoa.</p>`;
    return h;
  }

  /* ---------- 5. Nhiều đĩa trong một bữa (04/12) ----------
     Mỗi bữa có danh sách đĩa/ly: m.dia = [{t, desc, cham, ph, img(chỉ giữ trên máy)}].
     Chụp đĩa nào chấm ngay đĩa đó, tự lưu, rồi cộng dồn cả bữa vào m.cham.            */
  const MAXDIA = 8, TIMEOUT = 25000;
  const now = () => new Date().toLocaleTimeString("vi-VN", {timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit"});
  const rawOf = c => c.raw || {k: c.kcal || 0, p: c.dam || 0, pdv: c.pdv || 0, ptv: c.ptv || 0, x: c.xo || 0, rau: c.rau || 0, tb: c.tbg || 0, tbx: 0, fb: 0};
  const okC = c => c && c.nguon !== "trong" && c.nguon !== "cho" && c.nguon !== "anh";

  // Cộng dồn các đĩa -> phiếu chấm cả bữa
  function tongBua(mid, dia) {
    const list = (dia || []).filter(d => okC(d.cham));
    if (!list.length) return null;
    if (list.length === 1) return Object.assign({}, list[0].cham, {so: 1});
    const a = {k: 0, p: 0, pdv: 0, ptv: 0, x: 0, rau: 0, tb: 0, tbx: 0, fb: 0, kdv: 0, ndv: 0, viem: 0, kviem: 0, cb: 0, bad: [], t: {kv: 0, th: 0, xg: 0, tk: 0, ngu: 0}, mon: []};
    list.forEach(d => {
      const r = rawOf(d.cham);
      for (const k in r) a[k] += +r[k] || 0;
      (d.cham.bad || []).forEach(b => { if (a.bad.indexOf(b) < 0) a.bad.push(b); });
      (d.cham.mon || []).forEach(x => a.mon.push(x));
      a.items = (a.items || []).concat(d.cham.items || []);
      a.trung = (a.trung || []).concat(d.cham.trung || []);
    });
    a.k = Math.round(a.k);
    const c = toCham(mid, a, list.some(d => d.cham.nguon === "ai") ? "ai" : "uoc");
    // điểm lợi ích cơ thể: trung bình theo calo của từng đĩa
    let w = 0; const sum = {};
    list.forEach(d => { const wt = Math.max(30, d.cham.kcal || 0); w += wt; for (const k in d.cham.diem) sum[k] = (sum[k] || 0) + d.cham.diem[k] * wt; });
    for (const k in sum) c.diem[k] = Math.max(1, Math.min(5, Math.round(sum[k] / w * 2) / 2));
    const over = c.kcal - c.kc;
    if (list.length > 1) c.cau = over > c.kc * .1 ? `Cả bữa ${list.length} đĩa, ly đã vượt khoảng ${fm(over)} kcal. Chị dừng ở đây hoặc chọn rau, nước lọc nếu còn đói.` :
      over >= -c.kc * .1 ? `Cả bữa ${list.length} đĩa, ly vừa đúng mục tiêu calo. ${c.score >= 8 ? "Bữa ăn cân đối." : "Xem gợi ý bên dưới để cân đối hơn."}` :
      `Cả bữa ${list.length} đĩa, ly, còn khoảng ${fm(-over)} kcal. ${c.score >= 8 ? "Bữa ăn cân đối." : "Xem gợi ý bên dưới."}`;
    const lastAi = list[list.length - 1].cham;
    if (lastAi.nguon === "ai" && lastAi.cau) c.cau += " " + lastAi.cau;
    c.so = list.length;
    return c;
  }

  // Ghép lại bữa từ danh sách đĩa rồi lưu
  function ghep(mid, dia) {
    const old = S.meals[mid] || {};
    if (!dia.length) { delete S.meals[mid]; return null; }
    const c = tongBua(mid, dia), last = dia.slice().reverse().find(d => d.img);
    const m = {items: [], dia: dia, desc: dia.map(d => d.desc).filter(Boolean).join("; ").slice(0, 300), cham: c, img: last ? last.img : old.img || null,
      ph: dia.some(d => d.ph) ? 1 : 0, note: dia.map(d => d.desc).filter(Boolean).join("; ").slice(0, 300), t: dia[0].t || old.t || now()};
    if (m.cham) nkChamApply(mid, m); else { m.score = 0; m.plus = []; m.minus = []; m.vit = []; m.ai = ""; m.emoji = "\u{1F4F7}"; }
    S.meals[mid] = m;
    return m;
  }
  function luu(msg) { try { render(); } catch (e) {} if (window.__nkO) window.__nkO(msg); else toast(msg); }

  // Bữa cũ (1 ảnh / nhập gram) -> đĩa 1
  function tuBuaCu(mid, old) {
    if (!old) return [];
    if (Array.isArray(old.dia)) return old.dia.map(d => Object.assign({}, d));
    if (old.cham) return [{t: old.t || "", desc: old.desc || "", cham: old.cham, ph: old.ph || 0, img: old.img || null}];
    if ((old.items || []).length) {
      // 05/12: chấm lại món cũ bằng bảng SBODY mới (không giữ điểm cũ, không xếp rau, bánh mì vào đạm thực vật)
      const MAP = {raucu: "rau củ", raula: "rau luộc", trung: "trứng", thitrim: "thịt kho", bmtrang: "bánh mì trắng", chebien: "xúc xích", trungchien: "trứng chiên", comtrang: "cơm trắng"};
      const FD = typeof FOODS !== "undefined" ? FOODS : {};
      const desc = old.items.map(x => (MAP[x.f] || String((FD[x.f] || {}).n || x.f).split(/[(,]/)[0].replace(/\s+chín$/i, "").trim()) + " " + Math.round(x.g || 0) + " g").join(", ");
      const c = estimate(mid, desc);
      return [{t: old.t || "", desc: old.note || desc, cham: c, ph: old.ph || 0, img: old.img || null}];
    }
    return [];
  }

  /* ---------- 6. Giao diện nhiều đĩa ---------- */
  function css2() {
    if (document.getElementById("bdCss2")) return;
    const st2 = document.createElement("style"); st2.id = "bdCss2";
    st2.textContent = `.bd-dia{display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-bottom:1px solid #EEE6D6}.bd-dia:last-child{border-bottom:0}
.bd-dia img,.bd-dia .ph0{width:76px;height:76px;border-radius:12px;object-fit:cover;flex:none;background:#F1EADB;display:flex;align-items:center;justify-content:center;font-size:15px;color:#6B6458;text-align:center}
.bd-dia .tx{flex:1;min-width:0;font-size:16px;line-height:1.45}.bd-dia .tx b{font-size:17px}.bd-dia .kc{font-weight:800;color:var(--green,#1F4D3A);font-size:18px}
.bd-dia .act{display:flex;gap:8px;margin-top:6px;flex-wrap:wrap}.bd-mini{font:inherit;font-size:15px;padding:7px 12px;border-radius:99px;border:1.5px solid #D9CFBD;background:#fff;color:#4A443A}
.bd-tot{background:#F4F8F3;border:1.5px solid #CFE1D2}.bd-bar{height:12px;border-radius:99px;background:#E6DDCB;overflow:hidden;margin:10px 0 4px}.bd-bar i{display:block;height:100%;background:#2E7D4F;border-radius:99px}
.bd-bar i.ov{background:#C0592F}.bd-add h3{margin-bottom:6px}.bd-hint{font-size:15px;color:#6B6458;margin:0 0 10px;line-height:1.45}`;
    document.head.appendChild(st2);
  }

  function diaHtml(d, i, edit) {
    const c = d.cham, ten = d.desc || (c && c.ten) || (c && (c.mon || []).slice(0, 3).join(", ")) || "";
    const right = !c || c.nguon === "cho" || c.nguon === "anh" ? `<span style="color:#8A5A00">SBODY Coach sẽ xem lại ảnh này</span>` :
      `<span class="kc">${fm(c.kcal)} kcal</span>${c.score ? ` · điểm ${String(c.score).replace(".", ",")}` : ""}${c.nguon === "uoc" ? " · ước tính" : ""}`;
    return `<div class="bd-dia">${d.img ? `<img src="${d.img}" alt="Đĩa ${i + 1}">` : `<div class="ph0">${d.ph ? "Ảnh đã lưu" : "Ghi chữ"}</div>`}
<div class="tx"><b>Đĩa, ly ${i + 1}</b>${d.t ? ` · ${esc(d.t)}` : ""}<br>${right}${ten ? `<br><span style="color:#4A443A">${esc(ten)}</span>` : ""}
${edit ? `<div class="act">${(!okC(c)) && d.big ? `<button class="bd-mini" data-bdre="${i}">Chấm lại</button>` : ""}<button class="bd-mini" data-bddel="${i}">Xoá đĩa này</button></div>` : ""}</div></div>`;
  }

  function totHtml(mid, c, n) {
    if (!c) return "";
    const pct = Math.min(100, Math.round(c.kcal / (c.kc || 1) * 100)), over = c.kcal - c.kc, ok = Math.abs(over) <= c.kc * .1;
    return `<div class="card bd bd-tot"><div class="bd-row" style="border:0;padding:0"><h3 style="margin:0">Cả bữa đến giờ (${n} đĩa, ly)</h3><span class="tag ${ok ? "ok" : over > 0 ? "bad" : "ok"}">${ok ? "Vừa mục tiêu" : over > 0 ? "Vượt " + fm(over) : "Còn " + fm(-over)}</span></div>
<div class="bd-big" style="margin-top:8px">${fm(c.kcal)} <small>/ ${fm(c.kc)} kcal</small></div><div class="bd-bar"><i class="${over > c.kc * .1 ? "ov" : ""}" style="width:${pct}%"></i></div>
<div class="bd-row"><span>Đạm</span><b>${String(c.dam).replace(".", ",")} g</b></div><div class="bd-row"><span>Chất xơ</span><b>${String(c.xo).replace(".", ",")} g</b></div>
<div class="bd-row"><span>Rau, trái cây</span><b>${fm(c.rau)} g</b></div><div class="bd-row"><span>Tinh bột</span><b>${String(c.tbg).replace(".", ",")} g</b></div></div>`;
  }

  let st = null; // {mid, dia[], desc, busy, msg}

  function sheet() {
    const m = MEALS.find(x => x.id === st.mid), T = tgt(st.mid), c = tongBua(st.mid, st.dia), n = st.dia.length;
    const goal = `Mục tiêu khoảng <b>${fm(T.kc)} kcal</b>${st.mid === "toi" ? (T.tang ? " · <b>đủ 5 chất</b>, có tinh bột tốt (tăng cân)" : " · <b>không tinh bột</b>, nhiều rau") : ""}`;
    let h = `<div class="sheet-h"><h2 style="margin:0">${m.ten}</h2><button class="x" data-close aria-label="Đóng">×</button></div>
<p class="small" style="margin:0 0 12px;font-size:16px">${goal}</p>`;
    if (n) h += totHtml(st.mid, c, n) + `<div class="card bd"><h3>Các đĩa, ly đã chấm</h3>${st.dia.map((d, i) => diaHtml(d, i, true)).join("")}</div>`;
    if (st.busy) h += `<div class="card bd"><div class="bd-wait"><span class="bd-spin"></span>${esc(st.msg || "SBODY Coach đang chấm…")}</div><p class="bd-hint" style="margin:8px 0 0">Thường mất 5 đến 20 giây. Mạng yếu có thể lâu hơn.</p></div>`;
    else if (n < MAXDIA) h += `<div class="card bd bd-add"><h3>${n ? "Ăn thêm đĩa hoặc ly nước?" : "Chụp đĩa ăn đầu tiên"}</h3>
<p class="bd-hint">${n ? "Chụp đĩa, ly tiếp theo. SBODY Coach chấm ngay và cộng vào cả bữa." : "Chụp ảnh là SBODY Coach chấm ngay. Ăn thêm đĩa nào thì chụp tiếp đĩa đó."}</p>
<div class="bd-ph"><button class="btn gold" data-bdcam="1">Chụp ảnh</button><button class="btn line" data-bdlib="1">Chọn ảnh có sẵn</button></div>
<label class="l" for="bdDesc" style="display:block;margin:14px 0 6px;font-size:17px;font-weight:700">Ghi tên món và số gram (nên ghi để chấm đúng hơn)</label>
<p class="bd-hint" style="margin:0 0 8px">Ghi chữ trước rồi mới bấm Chụp ảnh: SBODY Coach đọc cả ảnh lẫn chữ. Món nào không có, chị ghi "không có …", em sẽ bỏ ra.</p>
<textarea id="bdDesc" class="bd-ta" maxlength="300" placeholder="Ví dụ: 300 g rau muống luộc, 150 g đậu hũ non hấp nấm, 5 hạt óc chó">${esc(st.desc)}</textarea>
<button class="btn full" style="margin-top:12px;font-size:18px" data-bdgo="1">Chấm đĩa này</button></div>`;
    if (c && !st.busy) h += resultHtml(st.mid, c).replace("Đĩa ăn đã đủ chất chưa?", n > 1 ? "Cả bữa đã đủ chất chưa?" : "Đĩa ăn đã đủ chất chưa?") + (window.__hbHtml ? window.__hbHtml(st.mid, c, st.dia) : "");
    if (n && !st.busy) h += `<button class="btn gold full" style="margin:6px 0 4px;font-size:18px" data-bddone="1">Xong bữa này</button>`;
    return h;
  }
  const paint = () => { const el = document.querySelector("#sheet .sheet-in, #sheet > div"); if (el && !document.getElementById("sheet").hidden) { const y = el.scrollTop; el.innerHTML = sheet(); el.scrollTop = y; } };

  window.snap = function (mid) {
    css(); css2();
    st = {mid, dia: tuBuaCu(mid, S.meals[mid]), desc: "", busy: false, msg: ""};
    openSheet(sheet());
  };

  function inputs() {
    let a = document.getElementById("bdCamIn"), b = document.getElementById("bdLibIn");
    if (!a) { a = document.createElement("input"); a.type = "file"; a.accept = "image/*"; a.setAttribute("capture", "environment"); a.id = "bdCamIn"; a.hidden = true; document.body.appendChild(a); }
    if (!b) { b = document.createElement("input"); b.type = "file"; b.accept = "image/*"; b.id = "bdLibIn"; b.hidden = true; document.body.appendChild(b); }
    [a, b].forEach(x => { x.onchange = () => { const f = x.files && x.files[0]; x.value = ""; if (f) readImg(f); }; });
    return [a, b];
  }
  const shrink = (im, px, q) => { const k = Math.min(1, px / Math.max(im.width, im.height)), cv = document.createElement("canvas"); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height); return cv.toDataURL("image/jpeg", q); };
  function readImg(file) {
    const fr = new FileReader();
    fr.onload = () => {
      const im = new Image();
      im.onload = () => { keepDesc(); chamDia(shrink(im, 1024, .72), shrink(im, 240, .7)); };
      im.onerror = () => toast("Ảnh này chưa mở được, chị chọn ảnh khác giúp em");
      im.src = fr.result;
    };
    fr.readAsDataURL(file);
  }
  const keepDesc = () => { const t = document.getElementById("bdDesc"); if (t) st.desc = t.value.slice(0, 300); };
  window.__bdImg = (big, thumb) => chamDia(big, thumb || big); // để kiểm thử

  // Tóm tắt các đĩa trước để SBODY Coach góp ý theo cả bữa
  const daAn = bo => st.dia.map((d, i) => [d, i]).filter(([d, i]) => i !== bo && okC(d.cham)).map(([d, i]) => `Đĩa ${i + 1}: ${(d.cham.mon || []).slice(0, 5).join(", ") || d.desc || "món ăn"} (~${d.cham.kcal} kcal)`).join("; ");

  /* (bản 33) Học viên ghi "không có trứng", "không phải cá hồi": bỏ món đó khỏi bữa, không cộng thành đĩa mới */
  const boKeys = list => [].concat(...(list || []).map(b => { const h = parse(b); return h.length ? h.map(x => strip(x.n)) : [strip(b)]; })).filter(k => k.length >= 2);
  const biLoai = (ten, keys) => { const a = " " + strip(ten) + " "; return keys.some(k => a.indexOf(" " + k + " ") >= 0 || a.indexOf(" " + k) >= 0 && k.length >= 4); };
  function locDia(mid, d, keys) {
    const its = d.cham && d.cham.items; if (!its || !its.length) return 0;
    const con = its.filter(x => !biLoai(x.n, keys)); if (con.length === its.length) return 0;
    if (!con.length) return -1;
    const c = estimate(mid, con.map(x => `${fmG(x.g)} g ${x.n}`).join(", "), []);
    if (c.nguon === "trong") return -1;
    if (d.cham.nguon === "ai") c.ten = d.cham.ten || "";
    d.cham = c; return 1;
  }

  // Bỏ món học viên đã nói là không có (kể cả khi AI vẫn đoán ra từ ảnh)
  function locAi(r, desc) {
    const keys = boKeys((parse(desc).bo || []).concat(st.bo || [], Array.isArray(r.loai) ? r.loai.map(String) : []));
    if (!keys.length || !Array.isArray(r.items)) return;
    r.items = r.items.filter(it => !biLoai(String(it.ten || it.name || ""), keys));
    if (Array.isArray(r.mon)) r.mon = r.mon.filter(x => !biLoai(String(x), keys));
  }
  async function goiAi(big, desc, idx) {
    const T = tgt(st.mid);
    if (window.__nkC) {
      st.msg = big ? "Đang gửi ảnh…" : "SBODY Coach đang chấm…"; paint();
      const t1 = setTimeout(() => { if (st && st.busy) { st.msg = "SBODY Coach đang chấm…"; paint(); } }, 2500);
      try {
        const r = await Promise.race([window.__nkC({type: "nkcham", meal: st.mid, desc, img: big || "", kc: T.kc, dia: idx + 1, da_an: daAn(idx), khong_co: (st.bo || []).join(", ")}),
          new Promise(z => setTimeout(() => z({cham_cham: 1}), TIMEOUT))]);
        clearTimeout(t1);
        if (r && r.ok && r.cham) { locAi(r.cham, desc); return {c: fromAi(st.mid, r.cham)}; }
        if (r && r.cham_cham) return {cham: 1};
        return {err: r && r.error};
      } catch (e) { clearTimeout(t1); return {err: "Mất kết nối"}; }
    }
    if (window.__nkMockAi) { st.msg = "SBODY Coach đang chấm…"; paint(); const m = await window.__nkMockAi(st.mid, desc, !!big, idx); locAi(m, desc); return {c: fromAi(st.mid, m)}; }
    return {};
  }

  async function chamDia(big, thumb, reIdx) {
    if (st.busy) return;
    const isRe = reIdx !== undefined, idx = isRe ? reIdx : st.dia.length;
    const desc = isRe ? st.dia[idx].desc || "" : st.desc.trim();
    if (!desc && !big) { toast("Chị chụp ảnh hoặc ghi vài chữ về đĩa ăn"); return; }
    if (!isRe && !big) {
      const pr = parse(desc), bo = pr.bo || [];
      if (bo.length) st.bo = (st.bo || []).concat(bo).slice(-8);
      // Chỉ là câu sửa ("Chị không có trứng opla"): bỏ món đó khỏi các đĩa đã chấm, không thêm đĩa mới
      if (bo.length && !pr.length) {
        const keys = boKeys(bo); let doi = 0;
        st.dia = st.dia.filter(d => { const k = locDia(st.mid, d, keys); if (k) doi++; return k !== -1 || d.img || d.ph; });
        st.dia.forEach(d => { if (d.cham && d.cham.items && !d.cham.items.length && (d.img || d.ph)) d.cham = {nguon: "cho", kc: tgt(st.mid).kc}; });
        st.desc = ""; ghep(st.mid, st.dia); paint();
        luu(doi ? `Dạ em đã bỏ ${bo.join(", ")} khỏi bữa này và chấm lại` : `Dạ em đã ghi nhận bữa này không có ${bo.join(", ")}`);
        return;
      }
      // Đĩa ảnh trước chưa có chữ: chữ chị ghi có thể là mô tả của chính đĩa đó, hỏi để không cộng trùng
      let pi = -1; for (let j = st.dia.length - 1; j >= 0; j--) { const d = st.dia[j]; if ((d.img || d.ph) && !d.desc) { pi = j; break; } }
      if (pr.length && pi >= 0 && confirm(`Chị đang ghi món cho đĩa trong ảnh số ${pi + 1} phải không ạ?\n\nBấm OK: em chấm lại đĩa ảnh số ${pi + 1} theo đúng chữ chị ghi, không cộng thêm.\nBấm Huỷ: đây là đĩa ăn thêm.`)) {
        st.dia[pi].desc = desc; st.desc = ""; return chamDia(st.dia[pi].big || null, null, pi);
      }
    }
    if (!isRe && st.dia.length >= MAXDIA) { toast("Một bữa tối đa " + MAXDIA + " đĩa, ly"); return; }
    st.busy = true; paint();
    const r = await goiAi(big, desc, idx);
    let c = r.c || null, note = "";
    if (!c) {
      const prev = []; st.dia.forEach((d, j) => { if (j !== idx && d.cham && d.cham.items) d.cham.items.forEach(x => prev.push(x)); });
      c = estimate(st.mid, desc, prev);
      if (c.nguon === "trong") c = big ? {nguon: "cho", kc: tgt(st.mid).kc} : c;
      note = r.cham ? "Mạng chậm, em lưu tạm. SBODY Coach sẽ xem lại." : r.err ? String(r.err) : "";
    }
    st.busy = false;
    if (c.nguon === "trong") { paint(); toast("Em chưa nhận ra món nào, chị ghi rõ hơn giúp em"); return; }
    const d = isRe ? st.dia[idx] : {t: now(), desc, ph: 0, img: thumb || null};
    d.cham = c; d.big = okC(c) ? null : big; // giữ ảnh lớn để Chấm lại khi chưa chấm được
    if (!isRe) st.dia.push(d);
    st.desc = "";
    ghep(st.mid, st.dia); paint();
    const ten = MEALS.find(x => x.id === st.mid).ten.toLowerCase();
    luu(note || (isRe ? `Đã chấm lại đĩa ${idx + 1}` : st.dia.length > 1 ? `Đã cộng đĩa ${idx + 1} vào ${ten}` : `Đã lưu ${ten}`));
    // Gửi ảnh lưu cho coach xem (chạy nền, không bắt chị chờ)
    if (big && !isRe && window.__nkC) window.__nkC({type: "nkanh", date: S.today || undefined, meal: st.mid, dia: idx + 1, img: big}).then(x => { if (x && x.ok) { d.ph = 1; ghep(st.mid, st.dia); if (window.__nkO) window.__nkO(); } }).catch(() => {});
    else if (big && !window.__nkC) d.ph = 1;
  }

  function xoaDia(i) {
    if (!confirm("Xoá đĩa, ly " + (i + 1) + " khỏi bữa này?")) return;
    st.dia.splice(i, 1); ghep(st.mid, st.dia); paint();
    luu("Đã xoá đĩa " + (i + 1));
  }

  window.saveMeal = async function () { closeSheet(); try { render(); } catch (e) {} };

  // Xem lại bữa đã lưu
  const _ana = window.analysisHtml;
  window.analysisHtml = function (mid, m, mode) {
    css(); css2();
    const dia = m && (Array.isArray(m.dia) ? m.dia : m.cham ? tuBuaCu(mid, m) : null);
    if (dia && dia.length) { const c = tongBua(mid, dia); return totHtml(mid, c, dia.length) + `<div class="card bd"><h3>Các đĩa, ly</h3>${dia.map((d, i) => diaHtml(d, i, false)).join("")}</div>` + (c ? resultHtml(mid, c) + (window.__hbHtml ? window.__hbHtml(mid, c, dia) : "") : `<div class="card bd"><p style="margin:0;font-size:17px">Đã lưu ảnh. SBODY Coach sẽ xem và góp ý cho chị.</p></div>`); }
    if (m && !m.cham && m.desc !== undefined && !(m.items || []).length) return (m.img ? `<img class="bd-img" src="${m.img}" alt="Ảnh bữa ăn">` : "") + `<div class="card bd"><p style="margin:0;font-size:17px">Đã lưu ảnh. SBODY Coach sẽ xem và góp ý cho chị.</p></div>`;
    return _ana(mid, m, mode);
  };

  // Nút "Sửa" ở màn Hôm nay -> "Thêm đĩa, ly"
  const _home = window.vHomNay;
  if (_home) window.vHomNay = function () { return String(_home.apply(this, arguments)).replace(/(data-edit="[a-z]+">)Sửa</g, "$1Thêm đĩa, ly<"); };

  document.addEventListener("click", e => {
    const t = e.target.closest("button"); if (!t || !st) return;
    const d = t.dataset;
    if (d.bdcam) { e.stopImmediatePropagation(); keepDesc(); inputs()[0].click(); }
    else if (d.bdlib) { e.stopImmediatePropagation(); keepDesc(); inputs()[1].click(); }
    else if (d.bdgo) { e.stopImmediatePropagation(); keepDesc(); chamDia(null, null); }
    else if (d.bddel) { e.stopImmediatePropagation(); xoaDia(+d.bddel); }
    else if (d.bdre) { e.stopImmediatePropagation(); const x = st.dia[+d.bdre]; if (x && x.big) chamDia(x.big, x.img, +d.bdre); }
    else if (d.bddone) { e.stopImmediatePropagation(); closeSheet(); try { render(); } catch (er) {} }
  }, true);

  /* ---------- v19: học viên sửa món trong ô chat -> SBODY Coach kiểm tra lại, xin lỗi, chấm lại ---------- */
  const RE_SUA = /(sao (em|lai|coach)|tai sao|vi sao|nham|sai|khong phai|chu khong|xem lai|kiem tra lai|tinh lai|cham lai|doc lai|nhan dien|la tinh bot tot|la dam|la rau|chu dau phai)/;
  window.__bdSua = function (mid, cau) {
    const q = strip(cau); if (!RE_SUA.test(q)) return null;
    const hq = parse(cau).filter(h => ["tb", "dtv", "ddv", "xo", "beo"].indexOf(F[h.i][1]) >= 0);
    if (!hq.length) return null;
    const dia0 = st && st.mid === mid ? st.dia : tuBuaCu(mid, S.meals[mid]);
    const xin = "Dạ em xin lỗi chị. ";
    if (!dia0 || !dia0.length) return {txt: xin + "Em chưa thấy đĩa nào của bữa này để kiểm tra lại. Em sẽ chuyển câu hỏi của chị qua SBODY Care để được hỗ trợ.", care: 1};
    const cu = tongBua(mid, dia0) || {}, cuItems = (cu.items || []).map(x => x.n + "|" + x.nhom);
    const sua = [];
    const dia = dia0.map(d => {
      if (!d.cham || d.cham.nguon === "trong" || d.cham.nguon === "cho") return d;
      let desc = d.desc || (d.cham.items || []).map(x => `${fmG(x.g)} g ${x.n}`).join(", ");
      if (!desc) return d;
      hq.forEach(h => {
        const hn = h.n, sh = strip(hn);
        if (strip(desc).indexOf(sh) >= 0) return;
        const sai = (d.cham.items || []).find(x => (x.nhom === "tbx" || x.nhom === "xau") && sh.indexOf(strip(x.n)) >= 0);
        if (sai) { const i = strip(desc).indexOf(strip(sai.n)); if (i >= 0) { desc = desc.slice(0, i) + hn + desc.slice(i + sai.n.length); sua.push(`${sai.n} → ${hn}`); } }
      });
      const c = estimate(mid, desc, []);
      if (c.nguon === "trong") return d;
      if (d.cham.nguon === "ai") c.ten = d.cham.ten || "";
      return Object.assign({}, d, {desc: d.desc ? desc : d.desc, cham: c});
    });
    const moi = tongBua(mid, dia) || {}, moiItems = (moi.items || []).map(x => x.n + "|" + x.nhom);
    const doi = moiItems.filter(x => cuItems.indexOf(x) < 0).length + cuItems.filter(x => moiItems.indexOf(x) < 0).length;
    const tbOk = (moi.items || []).filter(x => x.nhom === "tb").map(x => `${x.n} ${fmG(x.g)} g`);
    const tbxCon = (moi.items || []).filter(x => x.nhom === "tbx").map(x => x.n);
    const ketQua = `Bữa chấm lại: khoảng ${fm(moi.kcal)} kcal, kháng viêm ${String(moi.diem && moi.diem.kv || 0).replace(".", ",")}/5, điểm ${String(moi.score || 0).replace(".", ",")}/10.`;
    const hoiTb = hq.some(h => F[h.i][1] === "tb");
    const moiTen = (moi.items || []).map(x => strip(x.n));
    const thieu = hq.filter(h => !moiTen.some(n => n.indexOf(strip(h.n)) >= 0 || strip(h.n).indexOf(n) >= 0 && n.length > 3)).map(h => h.n);
    const hoiThieu = thieu.length ? ` Em chưa thấy ${thieu.join(", ")} trong phần mô tả bữa, chị ghi thêm số gram (ví dụ "50 g ${thieu[0]}") vào ô mô tả để em cộng vào giúp chị nhé.` : "";
    const hoa = x => x.charAt(0).toUpperCase() + x.slice(1);
    if (doi || sua.length) {
      ghep(mid, dia); if (st && st.mid === mid) { st.dia = dia; paint(); } try { render(); } catch (e) {}
      const luu = moi.pt && moi.pt.luuy && moi.pt.luuy[0] ? " Điều chị cần lưu ý: " + moi.pt.luuy[0].charAt(0).toLowerCase() + moi.pt.luuy[0].slice(1) + "." : "";
      return {txt: xin + "Em đã kiểm tra lại và thấy em đọc sót, chị nhắc rất đúng. " + (hoiTb && tbOk.length ? `${hoa(tbOk.join(", "))} là tinh bột tốt (còn cám, nhiều chất xơ, đường huyết lên chậm), không phải tinh bột tinh chế. ` : "") + ketQua + luu + hoiThieu + " Cảm ơn chị đã giúp em chấm đúng hơn."};
    }
    if (hoiTb && tbOk.length && !tbxCon.length) return {txt: `Dạ em cảm ơn chị đã nhắc. Em kiểm tra lại thì ${tbOk.join(", ")} em đã tính là tinh bột tốt rồi ạ, bữa này không có tinh bột tinh chế. ${ketQua}${hoiThieu} Nếu chị vẫn thấy chỗ nào chưa đúng, em sẽ chuyển câu hỏi của chị qua SBODY Care để được hỗ trợ.`};
    return {txt: xin + `Em đã kiểm tra lại nhưng chưa tìm ra chỗ em tính sai${tbxCon.length ? " (em đang tính " + tbxCon.join(", ") + " là tinh bột tinh chế)" : ""}. Em sẽ chuyển câu hỏi của chị qua SBODY Care để được hỗ trợ, Care sẽ trả lời ngay trong khung này.`, care: 1};
  };
  window.__bdEstimate = estimate; // để kiểm thử
  window.__bdTong = tongBua;
  window.__bdFromAi = fromAi;
})();
