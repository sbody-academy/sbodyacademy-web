/* Ban 31 (06/12): Khu hoc vien tu nho SDT + ma thanh vien tren may, lan sau vao thang khi con han */
(function(){
  var EN=/^\/en(\/|$)/.test(location.pathname)||document.documentElement.lang==='en';
  function fix(){
    var c=document.getElementById('hv-keep');
    if(c&&!c.dataset.nho){
      c.dataset.nho='1';c.checked=true;
      var s=c.nextElementSibling;
      if(s)s.innerHTML=EN?'Remember me on this device so next time I go straight in (untick on a shared&nbsp;device)':'Ghi nhớ trên máy này, lần sau vào thẳng không cần nhập&nbsp;lại. Máy dùng chung thì bỏ&nbsp;chọn.';
    }
    var o=document.getElementById('hvOut');
    if(o&&!o.dataset.nho){
      o.dataset.nho='1';
      o.addEventListener('click',function(){try{sessionStorage.removeItem('sb_nk_auth')}catch(e){}},true);
    }
  }
  new MutationObserver(fix).observe(document.documentElement,{childList:true,subtree:true});
  fix();
})();
