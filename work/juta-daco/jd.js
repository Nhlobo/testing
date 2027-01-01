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
(function(){
  var t=document.querySelectorAll('.svc .sec-h,.work .wgrid figure,.steps li,.vals>div,.faq-list,.srv');
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target);}});},{threshold:.12});
    t.forEach(function(el){el.classList.add('rvx');io.observe(el);});}
  var lb=document.getElementById('lb'),g=document.getElementById('ggrid');
  if(lb&&g&&lb.showModal){var li=document.getElementById('lbi'),lc=document.getElementById('lbc'),last=null;
    var open=function(f){var im=f.querySelector('img');li.src=im.currentSrc||im.src;li.alt=im.alt;lc.textContent=f.querySelector('figcaption').textContent;last=f;lb.showModal();};
    g.querySelectorAll('figure').forEach(function(f){f.addEventListener('click',function(){open(f);});f.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open(f);}});});
    lb.querySelector('.lbx').addEventListener('click',function(){lb.close();});
    lb.addEventListener('click',function(e){if(e.target===lb)lb.close();});
    lb.addEventListener('close',function(){if(last)last.focus();});}
})();
