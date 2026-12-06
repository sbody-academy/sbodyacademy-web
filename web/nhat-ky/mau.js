/* Bản thử: ảnh chụp dùng 3 kết quả mẫu theo lượt (máy chủ AI thật chỉ chạy trên web chính thức).
   Ghi chữ mô tả: chấm thật bằng bảng thực phẩm SBODY chuẩn 100 kcal ngay trên máy. */
(function(){
const R=[
{ten:"Bánh mì trắng, trứng, rau",items:[{ten:"bánh mì",gram:80,nhom:"tb"},{ten:"trứng ốp la",gram:100,nhom:"dam_dv"},{ten:"dưa leo",gram:100,nhom:"xo"},{ten:"cà chua",gram:80,nhom:"xo"}],tinh_bot_tot_g:40,diem:{kv:4,th:4,co:3,xg:3,tk:3,ngu:0},nhan_xet:"Bữa có đạm và rau.",goi_y:["Thêm đạm thực vật"],diem_tot:["Có trứng"]},
{ten:"Cá hồi áp chảo, rau xanh",items:[{ten:"cá hồi",gram:100,nhom:"dam_dv"},{ten:"xà lách",gram:120,nhom:"xo"},{ten:"cà chua",gram:80,nhom:"xo"},{ten:"dầu ô liu",gram:5,nhom:"beo"}],nhan_xet:"Đĩa đầu đủ đạm và rau, rất tốt.",goi_y:["Có thể thêm 1/2 chén gạo lứt nếu là bữa trưa"],diem_tot:["Đạm nạc","Chất béo tốt omega-3"]},
{ten:"Ức gà, khoai lang",items:[{ten:"ức gà",gram:100,nhom:"dam_dv"},{ten:"khoai lang",gram:100,nhom:"tb"},{ten:"bông cải xanh",gram:80,nhom:"xo"}],nhan_xet:"Đĩa thứ hai bổ sung tinh bột tốt.",goi_y:["Nếu còn đói, chọn thêm rau hoặc canh rau"],diem_tot:["Tinh bột tốt"]},
{ten:"Canh bí đỏ",items:[{ten:"bí đỏ",gram:150,nhom:"xo"},{ten:"nước lọc",gram:250,nhom:"uong"}],nhan_xet:"Canh rau nhẹ, cả bữa vẫn trong mục tiêu.",goi_y:["Ăn chậm, nhai kỹ"],diem_tot:["Thêm rau, chất xơ"]}];
let k=0;
window.__nkMockAi=async()=>{await new Promise(r=>setTimeout(r,900));return JSON.parse(JSON.stringify(R[(k++)%4]));};
})();
