/* Ban xem thu 32 – du lieu mau, khong noi Sheet that. Bo nho giu qua lan tai lai trang (window.name) */
window.SB_ACAD_HASH=true;
(function(){
  var P='__sbpv32=';
  function load(){try{var n=window.name||'';return n.indexOf(P)===0?JSON.parse(n.slice(P.length)):{}}catch(e){return {}}}
  var d=load();
  function save(){try{window.name=P+JSON.stringify(d)}catch(e){}}
  var S={getItem:function(k){return k in d?d[k]:null},setItem:function(k,v){d[k]=String(v);save()},removeItem:function(k){delete d[k];save()},clear:function(){d={};save()},key:function(i){return Object.keys(d)[i]||null},get length(){return Object.keys(d).length}};
  window.__memS=S;window.SBMEM_L=S;window.SBMEM_S=S;window.__noIDB=undefined;
  window.SB_LIVE=true;window.SB_SHEET_URL='/mock-api';
  var of=window.fetch.bind(window);
  window.fetch=function(u,o){
    if(String(u).indexOf('/mock-api')<0)return of(u,o);
    var b={};try{b=JSON.parse(o&&o.body||'{}')}catch(e){}
    var ok=b.phone==='0900000000'&&b.code==='SBMABC234';
    var r={ok:false,error:'Số điện thoại hoặc Mã thành viên chưa đúng.'};
    if(b.type==='hocvien'&&ok)r={ok:true,member:{name:'Nguyễn Thị Mẫu',code:'SBMABC234',tier:'Thành viên'},at:'06/12/2026 08:30',ks:null,hv:{'Tình trạng lịch học':'Đang học','Gói đăng ký hiện nay':'SBODY 21 ngày','Ngày bắt đầu':'02/12/2026','Số ngày của khoá':'21','Ngày kết thúc':'22/12/2026','Đã gửi bản 21 ngày':'x','Đã gửi sách':'x','Đã học lớp 2 tiếng':'x','Đã bước vào lộ trình':'x'}};
    return new Promise(function(res){setTimeout(function(){res(new Response(JSON.stringify(r),{headers:{'Content-Type':'application/json'}}))},300)});
  };
})();
