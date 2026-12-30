(function(){
  var menu=document.getElementById('menu'),nav=document.getElementById('nav');
  if(menu&&nav){menu.addEventListener('click',function(){var o=nav.classList.toggle('open');menu.setAttribute('aria-expanded',o?'true':'false');});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.focus();}});}
  var big=document.getElementById('svcimg');
  if(big){var rows=document.querySelectorAll('.row[data-img]');var set=function(r){big.src='img/'+r.getAttribute('data-img')+'.webp';};
    rows.forEach(function(r){r.addEventListener('mouseenter',function(){set(r);});r.addEventListener('focus',function(){set(r);});});}
  var g=document.getElementById('ggrid');
  if(g){var btns=document.querySelectorAll('.filters button'),fs=g.querySelectorAll('figure'),cnt=document.getElementById('count');
    btns.forEach(function(b){b.addEventListener('click',function(){var f=b.getAttribute('data-f'),n=0;
      btns.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});
      fs.forEach(function(el){var show=f==='All'||el.getAttribute('data-c')===f;el.hidden=!show;if(show)n++;});
      cnt.textContent=f==='All'?'Showing all '+n+' photos':'Showing '+n+' '+f.toLowerCase()+' photos';});});}
})();
