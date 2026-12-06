/* SBODY Academy – "Nấu ăn cùng SBODY": công thức MẪU (chờ TS duyệt).
   Chỉ hiện khi chưa nối Google Sheet (SB_SHEET_URL trống) hoặc Sheet chưa có món nào.
   Nguyên liệu: [tên, số lượng cho 1 phần, đơn vị, ghi chú]. Số lượng null = vừa đủ.
   Calo, đạm, xơ: ước tính theo USDA FoodData Central cho 1 phần. */
window.SB_NAUAN_MAU = [
  {
    ma: 'trung-hap-rau-cu', nhom: 'Bữa sáng', anh: (window.SB_ROOT||'/')+'nau-an/anh/trung-hap.webp', phut: 15, phan: 1, kcal: 260, dam: 19, xo: 5, dia: 'sang-trua', ngay: '2026-12-01',
    ten: 'Trứng hấp rau củ, bánh mì nguyên cám',
    gioiThieu: 'Bữa sáng mềm, ấm bụng, đủ đạm và rau – làm trong 15 phút, không cần dầu chiên.',
    chuThich: 'Hình minh hoạ – trứng hấp rau củ, bánh mì nguyên cám và dưa leo',
    nl: [['Trứng gà', 2, 'quả', 'khoảng 100 g'], ['Cà rốt thái hạt lựu', 30, 'g', ''], ['Nấm hương tươi', 20, 'g', 'thái nhỏ'], ['Cải bó xôi', 50, 'g', 'băm nhỏ'], ['Nước ấm', 60, 'ml', ''], ['Hành lá', 5, 'g', ''], ['Bánh mì nguyên cám', 1, 'lát', 'khoảng 30 g'], ['Dưa leo', 80, 'g', 'ăn kèm'], ['Muối, tiêu', null, '', 'một chút']],
    buoc: ['Đập trứng, đánh tan nhẹ với nước ấm và một chút muối, lọc qua rây để mặt trứng mịn.', 'Cho cà rốt, nấm, cải bó xôi vào bát, đổ trứng lên trên.', 'Đậy bát bằng đĩa nhỏ, hấp lửa vừa 10–12 phút đến khi trứng đông mịn.', 'Rắc hành lá, tiêu. Ăn dưa leo trước, rồi trứng, sau cùng là bánh mì.'],
    meo: 'Hấp lửa vừa và đậy bát để mặt trứng không bị rỗ. Muốn thêm đạm có thể cho 50 g tôm băm.',
    luuY: 'Chọn bánh mì nguyên cám ít đường; đọc nhãn để thấy bột nguyên cám đứng đầu danh sách thành phần.',
    en: {
      ten: 'Steamed eggs with vegetables and whole-grain bread',
      gioiThieu: 'A soft, warm breakfast with enough protein and vegetables – ready in 15 minutes, no frying.',
      chuThich: 'Illustration – steamed eggs with vegetables, whole-grain bread and cucumber',
      nl: ['Eggs', 'Carrot, finely diced', 'Fresh shiitake mushrooms', 'Spinach', 'Warm water', 'Spring onion', 'Whole-grain bread', 'Cucumber', 'Salt, pepper'],
      ghiChu: ['about 100 g', '', 'chopped', 'chopped', '', '', 'about 30 g', 'on the side', 'a pinch'],
      buoc: ['Beat the eggs lightly with the warm water and a pinch of salt, then strain for a smooth custard.', 'Place the carrot, mushrooms and spinach in a bowl and pour the eggs over.', 'Cover with a small plate and steam over medium heat for 10–12 minutes until just set.', 'Top with spring onion and pepper. Eat the cucumber first, then the eggs, and the bread last.'],
      meo: 'Medium heat and a covered bowl keep the surface smooth. Add 50 g of minced shrimp for extra protein.',
      luuY: 'Choose low-sugar whole-grain bread; whole-grain flour should be the first ingredient on the label.'
    }
  },
  {
    ma: 'yen-mach-ngam-hat-chia', nhom: 'Bữa sáng', anh: (window.SB_ROOT||'/')+'nau-an/anh/yen-mach.webp', phut: 5, phan: 1, kcal: 315, dam: 18, xo: 9, dia: '', ngay: '2026-12-01',
    ten: 'Yến mạch ngâm hạt chia qua đêm',
    gioiThieu: 'Chuẩn bị 5 phút buổi tối, sáng mở tủ lạnh là có bữa sáng giàu xơ, không cần nấu.',
    chuThich: 'Hình minh hoạ – hũ yến mạch hạt chia, dâu, việt quất và dưa leo',
    nl: [['Yến mạch cán dẹt', 40, 'g', 'loại nguyên hạt, không đường'], ['Hạt chia', 10, 'g', 'khoảng 1 thìa canh'], ['Sữa chua Hy Lạp không đường', 100, 'g', ''], ['Sữa hạnh nhân không đường', 100, 'ml', ''], ['Dâu tây, việt quất', 80, 'g', ''], ['Quế bột', null, '', 'một chút'], ['Dưa leo', 80, 'g', 'ăn kèm']],
    buoc: ['Cho yến mạch, hạt chia, sữa chua và sữa hạnh nhân vào hũ, khuấy đều.', 'Đậy kín, để ngăn mát tủ lạnh qua đêm (ít nhất 6 giờ).', 'Sáng hôm sau thêm dâu, việt quất và rắc quế.', 'Ăn kèm một đĩa dưa leo để đủ phần rau cho bữa sáng.'],
    meo: 'Không thêm đường hay mật ong – vị ngọt đến từ trái cây. Làm sẵn 3 hũ cho 3 ngày.',
    luuY: 'Tránh loại yến mạch gói ăn liền có đường. Người cần kiểm soát đường huyết nên hỏi SBODY Care về lượng yến mạch phù hợp.',
    en: {
      ten: 'Overnight oats with chia seeds',
      gioiThieu: 'Five minutes in the evening gives you a fibre-rich breakfast in the fridge – no cooking needed.',
      chuThich: 'Illustration – overnight oats with chia, strawberries, blueberries and cucumber',
      nl: ['Rolled oats', 'Chia seeds', 'Unsweetened Greek yoghurt', 'Unsweetened almond milk', 'Strawberries, blueberries', 'Ground cinnamon', 'Cucumber'],
      ghiChu: ['whole-grain, no sugar', 'about 1 tablespoon', '', '', '', 'a pinch', 'on the side'],
      buoc: ['Stir the oats, chia seeds, yoghurt and almond milk together in a jar.', 'Seal and refrigerate overnight (at least 6 hours).', 'In the morning, top with the berries and a sprinkle of cinnamon.', 'Serve with a small plate of cucumber to cover your vegetables.'],
      meo: 'Skip sugar and honey – the fruit brings the sweetness. Make 3 jars for 3 days.',
      luuY: 'Avoid sweetened instant oat sachets. If you need to manage blood sugar, ask SBODY Care about the right portion of oats.'
    }
  },
  {
    ma: 'ca-hoi-ap-chao-khoai-lang', nhom: 'Bữa trưa', anh: (window.SB_ROOT||'/')+'nau-an/anh/ca-hoi.webp', phut: 25, phan: 1, kcal: 360, dam: 25, xo: 6, dia: 'sang-trua', ngay: '2026-12-01',
    ten: 'Cá hồi áp chảo, khoai lang và rau củ hấp',
    gioiThieu: 'Đĩa trưa chuẩn 25 cm: nửa đĩa rau, một phần tư cá, một phần tư khoai – no lâu mà nhẹ bụng.',
    chuThich: 'Hình minh hoạ – cá hồi áp chảo, khoai lang nướng, bông cải xanh và cà rốt',
    nl: [['Cá hồi phi lê', 100, 'g', ''], ['Khoai lang', 80, 'g', 'cắt miếng'], ['Bông cải xanh', 100, 'g', ''], ['Cà rốt', 50, 'g', ''], ['Dầu ô liu', 3, 'g', 'khoảng 2/3 thìa cà phê'], ['Tỏi', 1, 'tép', 'băm'], ['Chanh', 0.5, 'quả', ''], ['Tiêu, muối', null, '', 'ít']],
    buoc: ['Hấp khoai lang 15 phút (hoặc nướng 200°C khoảng 20 phút).', 'Hấp bông cải và cà rốt 5–6 phút để rau còn xanh giòn.', 'Thấm khô cá, ướp tỏi, tiêu và ít muối 10 phút.', 'Chảo chống dính thật nóng, quét dầu, áp mặt da xuống 4 phút, lật mặt 2–3 phút.', 'Xếp đĩa: nửa đĩa rau, một phần tư cá, một phần tư khoai; vắt chanh lên cá.'],
    meo: 'Cá hồi đã có sẵn chất béo tốt nên chỉ cần rất ít dầu. Có thể thay bằng cá thu hoặc cá basa tuỳ chợ.',
    luuY: 'Ăn rau trước, cá sau, khoai cuối để đường huyết lên chậm hơn.',
    en: {
      ten: 'Pan-seared salmon with sweet potato and steamed vegetables',
      gioiThieu: 'A 25 cm lunch plate: half vegetables, a quarter fish, a quarter sweet potato – filling yet light.',
      chuThich: 'Illustration – pan-seared salmon, roasted sweet potato, broccoli and carrot',
      nl: ['Salmon fillet', 'Sweet potato', 'Broccoli', 'Carrot', 'Olive oil', 'Garlic', 'Lemon', 'Pepper, salt'],
      ghiChu: ['', 'in chunks', '', '', 'about 2/3 teaspoon', 'minced', '', 'a little'],
      buoc: ['Steam the sweet potato for 15 minutes (or roast at 200°C for about 20 minutes).', 'Steam the broccoli and carrot for 5–6 minutes so they stay green and crisp.', 'Pat the salmon dry and season with garlic, pepper and a little salt for 10 minutes.', 'Heat a non-stick pan, brush with the oil, sear skin-side down for 4 minutes, then turn for 2–3 minutes.', 'Plate it: half vegetables, a quarter salmon, a quarter sweet potato; squeeze lemon over the fish.'],
      meo: 'Salmon already brings good fats, so very little oil is needed. Mackerel or basa work too.',
      luuY: 'Eat the vegetables first, then the fish, and the sweet potato last for a gentler blood-sugar rise.'
    }
  },
  {
    ma: 'uc-ga-nuong-sa-salad-bo', nhom: 'Bữa tối', anh: (window.SB_ROOT||'/')+'nau-an/anh/uc-ga.webp', phut: 30, phan: 1, kcal: 280, dam: 25, xo: 6, dia: 'toi', ngay: '2026-12-01',
    ten: 'Ức gà nướng sả, salad bơ',
    gioiThieu: 'Bữa tối không tinh bột theo tỉ lệ SBODY 60 – 10 – 30: nhiều rau, đủ đạm, một chút béo tốt.',
    chuThich: 'Hình minh hoạ – ức gà nướng sả và salad xà lách, dưa leo, cà chua, bơ',
    nl: [['Ức gà bỏ da', 100, 'g', ''], ['Sả băm', 10, 'g', ''], ['Tỏi', 1, 'tép', 'băm'], ['Xà lách', 60, 'g', ''], ['Dưa leo', 80, 'g', ''], ['Cà chua bi', 80, 'g', ''], ['Bơ', 50, 'g', 'khoảng 1/4 quả'], ['Dầu ô liu', 5, 'g', '1 thìa cà phê'], ['Chanh', 0.5, 'quả', ''], ['Tiêu, muối, rau thơm', null, '', 'ít']],
    buoc: ['Ướp gà với sả, tỏi, tiêu, ít muối và vài giọt chanh trong 20 phút.', 'Nướng 200°C khoảng 18–20 phút (hoặc áp chảo chống dính 5–6 phút mỗi mặt) đến khi chín đều.', 'Rửa sạch rau, để ráo; cắt dưa leo, cà chua, bơ.', 'Trộn dầu ô liu với nước cốt chanh làm sốt, rưới lên rau ngay khi ăn.', 'Thái gà, xếp đĩa: khoảng 60% rau, 30% gà, 10% bơ.'],
    meo: 'Ướp gà từ sáng để trong ngăn mát, tối về chỉ cần nướng 20 phút.',
    luuY: 'Nên ăn tối sớm, cách giờ ngủ ít nhất 3 giờ.',
    en: {
      ten: 'Lemongrass grilled chicken with avocado salad',
      gioiThieu: 'A starch-free dinner on the SBODY 60 – 10 – 30 ratio: plenty of vegetables, enough protein, a little good fat.',
      chuThich: 'Illustration – lemongrass grilled chicken with lettuce, cucumber, tomato and avocado salad',
      nl: ['Skinless chicken breast', 'Lemongrass, minced', 'Garlic', 'Lettuce', 'Cucumber', 'Cherry tomatoes', 'Avocado', 'Olive oil', 'Lemon', 'Pepper, salt, herbs'],
      ghiChu: ['', '', 'minced', '', '', '', 'about 1/4 fruit', '1 teaspoon', '', 'a little'],
      buoc: ['Marinate the chicken with lemongrass, garlic, pepper, a little salt and a few drops of lemon for 20 minutes.', 'Roast at 200°C for 18–20 minutes (or pan-sear 5–6 minutes per side) until cooked through.', 'Wash and dry the greens; slice the cucumber, tomatoes and avocado.', 'Whisk the olive oil with lemon juice and dress the salad just before eating.', 'Slice the chicken and plate it: about 60% vegetables, 30% chicken, 10% avocado.'],
      meo: 'Marinate the chicken in the morning and keep it in the fridge – dinner is then just 20 minutes of roasting.',
      luuY: 'Eat dinner early, at least 3 hours before bed.'
    }
  },
  {
    ma: 'canh-bi-do-dau-hu-nam', nhom: 'Món chay', anh: (window.SB_ROOT||'/')+'nau-an/anh/canh-bi-do.webp', phut: 20, phan: 1, kcal: 165, dam: 10, xo: 3, dia: '', ngay: '2026-12-01',
    ten: 'Canh bí đỏ, đậu hũ non và nấm',
    gioiThieu: 'Bát canh ngọt tự nhiên từ bí đỏ và nấm, không cần hạt nêm – hợp bữa trưa hoặc bữa tối.',
    chuThich: 'Hình minh hoạ – canh bí đỏ, đậu hũ non, nấm, gừng và rau thơm',
    nl: [['Bí đỏ', 150, 'g', 'cắt khối'], ['Đậu hũ non', 150, 'g', ''], ['Nấm rơm hoặc nấm đùi gà', 50, 'g', ''], ['Gừng', 3, 'lát', 'thái sợi'], ['Hành lá, ngò', 10, 'g', ''], ['Dầu ăn', 3, 'g', ''], ['Nước', 400, 'ml', ''], ['Muối', null, '', 'ít']],
    buoc: ['Phi thơm gừng với dầu, cho bí đỏ vào đảo 1 phút.', 'Thêm nước, nấu 8–10 phút đến khi bí mềm.', 'Cho nấm vào nấu thêm 3 phút.', 'Thả đậu hũ cắt khối, đun nhỏ lửa 2 phút, không khuấy mạnh.', 'Nêm ít muối, tắt bếp, rắc hành và ngò.'],
    meo: 'Vị ngọt tự nhiên đến từ bí đỏ và nấm nên không cần hạt nêm hay bột ngọt.',
    luuY: 'Đậu hũ non ít đạm hơn đậu hũ cứng. Khi dùng làm bữa chính, ăn thêm 100 g đậu hũ cứng áp chảo và một đĩa rau xanh.',
    en: {
      ten: 'Pumpkin soup with silken tofu and mushrooms',
      gioiThieu: 'A naturally sweet bowl from pumpkin and mushrooms, no stock powder needed – good for lunch or dinner.',
      chuThich: 'Illustration – pumpkin soup with silken tofu, mushrooms, ginger and herbs',
      nl: ['Pumpkin', 'Silken tofu', 'Straw or king oyster mushrooms', 'Ginger', 'Spring onion, coriander', 'Cooking oil', 'Water', 'Salt'],
      ghiChu: ['cubed', '', '', 'cut into thin strips', '', '', '', 'a little'],
      buoc: ['Sauté the ginger in the oil until fragrant, add the pumpkin and stir for 1 minute.', 'Add the water and simmer for 8–10 minutes until the pumpkin is soft.', 'Add the mushrooms and cook for 3 more minutes.', 'Slide in the cubed tofu and simmer gently for 2 minutes without stirring hard.', 'Season with a little salt, turn off the heat and add the spring onion and coriander.'],
      meo: 'Pumpkin and mushrooms bring the sweetness, so no stock powder or MSG is needed.',
      luuY: 'Silken tofu has less protein than firm tofu. As a main meal, add 100 g of pan-seared firm tofu and a plate of greens.'
    }
  },
  {
    ma: 'dau-ga-rang-thao-moc', nhom: 'Bữa phụ', anh: (window.SB_ROOT||'/')+'nau-an/anh/dau-ga.webp', phut: 40, phan: 1, kcal: 175, dam: 8, xo: 7, dia: '', ngay: '2026-12-01',
    ten: 'Đậu gà rang thảo mộc',
    gioiThieu: 'Món ăn vặt giòn rụm thay bánh kẹo: giàu xơ, có đạm thực vật, làm một mẻ ăn cả tuần.',
    chuThich: 'Hình minh hoạ – đậu gà rang nghệ, ớt bột và tiêu',
    nl: [['Đậu gà khô', 40, 'g', 'khoảng 100 g sau khi luộc'], ['Dầu ô liu', 3, 'g', ''], ['Bột nghệ', null, '', '1/4 thìa cà phê'], ['Ớt bột', null, '', '1/4 thìa cà phê'], ['Tiêu, muối', null, '', 'ít']],
    buoc: ['Ngâm đậu 8–12 giờ, luộc 30–40 phút đến khi mềm (nồi áp suất khoảng 12 phút).', 'Để ráo, thấm thật khô bằng khăn sạch.', 'Trộn đậu với dầu và gia vị.', 'Nướng 200°C khoảng 25–30 phút, lắc khay giữa chừng, đến khi giòn.', 'Để nguội mới giòn hẳn; bảo quản hũ kín tối đa 3 ngày.'],
    meo: 'Làm một mẻ 200 g đậu khô rồi chia 5 hũ nhỏ cho 5 ngày, mỗi hũ là một bữa phụ.',
    luuY: 'Người dễ đầy hơi nên bắt đầu với nửa phần và uống đủ nước.',
    en: {
      ten: 'Herb-roasted chickpeas',
      gioiThieu: 'A crunchy snack instead of sweets: rich in fibre, with plant protein – one batch lasts the week.',
      chuThich: 'Illustration – chickpeas roasted with turmeric, paprika and pepper',
      nl: ['Dried chickpeas', 'Olive oil', 'Ground turmeric', 'Paprika', 'Pepper, salt'],
      ghiChu: ['about 100 g once boiled', '', '1/4 teaspoon', '1/4 teaspoon', 'a little'],
      buoc: ['Soak the chickpeas for 8–12 hours, then boil for 30–40 minutes until tender (about 12 minutes in a pressure cooker).', 'Drain and pat completely dry with a clean towel.', 'Toss with the oil and spices.', 'Roast at 200°C for 25–30 minutes, shaking the tray halfway, until crisp.', 'Let them cool to finish crisping; keep in a sealed jar for up to 3 days.'],
      meo: 'Cook 200 g of dried chickpeas and divide into 5 small jars – one snack for each weekday.',
      luuY: 'If you bloat easily, start with half a portion and drink enough water.'
    }
  }
];
