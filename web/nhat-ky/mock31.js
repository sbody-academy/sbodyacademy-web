/* Link xem thử bản 31 – dữ liệu mẫu, không nối Sheet thật */
(function(){
  window.SB_LIVE=true; window.SB_SHEET_URL='/mock-api';
  var q=(location.search.match(/hv=([acde])/)||[])[1]||'a';
  var today=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Ho_Chi_Minh'});
  function add(d,n){var x=new Date(d+'T00:00:00');x.setDate(x.getDate()+n);return x.toLocaleDateString('sv-SE');}
  var HV={
    a:{name:'Nguyễn Thị Mẫu',goi:'Gói 21 ngày',n:21,start:add(today,-4)},
    c:{name:'Lê Thị Mẫu',goi:'Gói 21 ngày',n:21,start:add(today,-21)},
    d:{name:'Trần Thị Mẫu',goi:'Gói 99 ngày',n:99,start:add(today,-104)},
    e:{name:'Phạm Thị Mẫu',goi:'Gói 21 ngày',n:21,start:add(today,-25)}
  }[q];
  HV.end=add(HV.start,HV.n-1);
  var phase=today<=HV.end?'dang_hoc':today<=add(HV.end,2)?'tong_ket':'da_danh_gia';
  
  function body(w,c){ // hình dáng minh hoạ, không có mặt người
    var s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 160"><rect width="120" height="160" fill="#EFE7D6"/><g fill="'+c+'"><circle cx="60" cy="24" r="13"/><rect x="'+(60-w/2)+'" y="40" width="'+w+'" height="62" rx="16"/><rect x="'+(60-w/2+4)+'" y="96" width="'+(w/2-6)+'" height="56" rx="8"/><rect x="'+(62)+'" y="96" width="'+(w/2-6)+'" height="56" rx="8"/></g></svg>';
    return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
  }
  var dau={'Ngày đo':HV.start.split('-').reverse().join('/'),'Mốc':'Ngày đầu','Cân nặng (kg)':66.8,'BMI':26.4,'Mỡ cơ thể (%)':34.2,'Cơ bắp (%)':27.1,'Tuổi sinh học':49,'Vòng 1 (cm)':94,'Vòng 2 (cm)':86,'Vòng 3 (cm)':101,
    'Ảnh mặt trước':body(54,'#B9A98A'),'Ảnh nghiêng':body(40,'#B9A98A'),'Ảnh mặt sau':body(54,'#A89878')};
  var cuoi={'Ngày đo':HV.end.split('-').reverse().join('/'),'Mốc':'Ngày cuối','Cân nặng (kg)':q==='d'?59.6:63.9,'BMI':q==='d'?23.6:25.2,'Mỡ cơ thể (%)':q==='d'?28.4:31.8,'Cơ bắp (%)':q==='d'?29.6:28.0,'Tuổi sinh học':q==='d'?43:46,'Vòng 1 (cm)':91,'Vòng 2 (cm)':q==='d'?76:81,'Vòng 3 (cm)':97,
    'Ảnh mặt trước':body(46,'#1E4D3B'),'Ảnh nghiêng':body(34,'#1E4D3B'),'Ảnh mặt sau':body(46,'#2B5E4A')};
  var mk={c:{nx:'',sao:[0,0,0,0],gy:'',luc:''},d:{nx:'Em ngủ sâu hơn, sáng dậy không còn mệt. Hết thèm ngọt buổi chiều, quần cũ mặc rộng ra 2 cỡ.',sao:[5,4,5,5],gy:'Mong có thêm bài tập ngắn 10 phút cho ngày bận.',luc:'03/12 20:15'},
    e:{nx:'Em giảm được vòng eo, ăn tối nhẹ hơn và ít đầy bụng.',sao:[5,4,4,5],gy:'',luc:'02/12 21:00'}}[q]||{nx:'',sao:[0,0,0,0],gy:'',luc:''};
  var tk={ok:true,phase:phase,name:HV.name,goi:HV.goi,bd:HV.start,kt:HV.end,han:add(HV.end,2),phatHanh:add(HV.end,3),
    diem:q==='d'?{dd:84,tap:78,ngu:81,nhip:88,tong:83,soNgay:94,tongNgay:99,phutTuan:142,ngayTapTuan:3.6,kvTB:8.4}:{dd:76,tap:64,ngu:71,nhip:80,tong:73,soNgay:19,tongNgay:21,phutTuan:110,ngayTapTuan:3.1,kvTB:7.6},
    sodo:{dau:dau,cuoi:cuoi},
    khaosat:{dau:{'Thời gian':HV.start.split('-').reverse().join('/'),'Điểm /100':52,'S':48,'B':55,'O':50,'D':57,'Y':49,'Phân tầng':'Vàng'},
      sau:q==='c'?null:{'Thời gian':add(HV.end,1).split('-').reverse().join('/'),'Điểm /100':q==='d'?79:70,'S':q==='d'?80:68,'B':q==='d'?82:72,'O':76,'D':78,'Y':q==='d'?77:66,'Phân tầng':'Xanh'}},
    hv:{nhanxet:mk.nx,sao:mk.sao,gopy:mk.gy,luc:mk.luc}};
  if(phase==='da_danh_gia')tk.dg=q==='d'?{duyet:true,tot:'Giảm 7,2 kg và 5,8% mỡ, vòng eo giảm 10 cm. Điểm kháng viêm trung bình 8,4/10. Báo cáo đều 94/99 ngày.',
      yeu:'Tập trung bình 142 phút/tuần, còn thiếu so với 150 phút. Ngày cuối tuần hay ngủ muộn sau 23 giờ.',
      nx:'Chị đã chuyển từ nhóm Vàng sang nhóm Xanh. Nền dinh dưỡng kháng viêm đã vững, nhịp ăn và ngủ đều. Giai đoạn tới cần ưu tiên giữ và tăng khối cơ để chuyển hoá bền vững, đồng thời giữ giờ ngủ trước 23 giờ cả cuối tuần.',
      lotrinh:'Lộ trình Tăng cơ 12 tuần: tập kháng lực 3 buổi/tuần, đạm 1,2 g/kg/ngày, làm lại xét nghiệm 9 chỉ số tuổi sinh học sau 3 tháng.',nguoi:'TS. Nguyễn Thu Hương'}
    :{duyet:false,tot:'Giảm 2,9 kg, vòng eo giảm 5 cm. Báo cáo đều 19/21 ngày.',yeu:'Số phút tập còn thấp, giấc ngủ chưa đủ 7 giờ nhiều đêm.',nx:'',lotrinh:'',nguoi:''};
  var plan={gt:'nu',kcal:1300,duyet:true,start:HV.start,end:HV.end,songay:HV.n,goi:HV.goi,consent:'ok',dich:58,huong:'giam',goal:'giam',tuoi:42,cao:158,nang:66.8,tap:30,buoc:6000};
  var days=[];for(var i=0;i<4&&phase==='dang_hoc';i++){var dt=add(HV.start,i);days.push({date:dt,data:{meals:{},checks:{},cups:[1,1,1,1,1,1,0,0],w:String(62.4-i*0.1)},sum:{kcal:1250,diem:8,can:62.4-i*0.1}});}
  var of=window.fetch;
  window.fetch=function(u,o){
    if(String(u).indexOf('/mock-api')<0)return of.apply(this,arguments);
    var b={};try{b=JSON.parse(o.body)}catch(e){}
    var res={ok:true};
    if(/^nk|^tk/.test(b.type||'')&&!(b.phone==='0900000000'&&b.code==='SBMABC234'))return Promise.resolve(new Response(JSON.stringify({ok:false,error:'Số điện thoại hoặc Mã thành viên chưa đúng.'}),{headers:{'Content-Type':'application/json'}}));
    if(b.type==='nkdoc')res=phase==='dang_hoc'?{ok:true,phase:phase,name:HV.name,plan:plan,days:days,msgs:[],today:today}:{ok:true,phase:phase,name:HV.name,plan:{start:HV.start,songay:HV.n,goi:HV.goi,end:HV.end,kcal:1300},days:[],msgs:[],today:today};
    else if(b.type==='tkdoc')res=tk;
    else if(b.type==='tkluu')res=phase==='tong_ket'?{ok:true,at:new Date().toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})+' hôm nay'}:{ok:false,error:'Đã hết thời gian ghi tổng kết khoá học.'};
    return Promise.resolve(new Response(JSON.stringify(res),{headers:{'Content-Type':'application/json'}}));
  };
  document.addEventListener('DOMContentLoaded',function(){
    var d=document.createElement('div');d.id='mockBar';
    d.style.cssText='background:#0F3B2E;color:#fff;padding:10px 12px;font:15px/1.4 system-ui;display:flex;flex-wrap:wrap;gap:8px;align-items:center';
    var L=[['a','Đang học'],['c','Tổng kết 2 ngày'],['d','Bản đánh giá đã duyệt'],['e','Bản đánh giá chờ duyệt']];
    d.innerHTML='<b style="width:100%">Xem thử bản 31 (dữ liệu mẫu):</b>'+L.map(function(x){return '<a href="?hv='+x[0]+'" style="padding:6px 10px;border-radius:8px;text-decoration:none;'+(x[0]===q?'background:#E8C77A;color:#0F3B2E;font-weight:700':'background:#ffffff22;color:#fff')+'">'+x[1]+'</a>'}).join('');
    document.body.prepend(d);
  });
})();
