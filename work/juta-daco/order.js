(function(){
  var R=window.JDRules;if(!R)return;
  var PRODUCTS=['FE Non-Drip Enamel','FE Gloss Enamel','FE Painters Pro Soft Sheen','FE Super Acrylic','FE Walls & Ceilings','FE Severe Weather','FE Whispers'];
  var IMGS=['non-drip','gloss','soft-sheen','acrylic','walls','severe','whispers'];
  var PRICE=850,fmt=function(n){return 'R'+Number(n).toLocaleString('en-ZA');};
  var sel=document.getElementById('o-prov'),list=document.getElementById('o-items'),wa=document.getElementById('o-wa');
  var qty=PRODUCTS.map(function(){return 0;});
  Object.keys(R.PROVINCES).forEach(function(c){var o=document.createElement('option');o.value=c;o.textContent=R.PROVINCES[c];sel.appendChild(o);});
  PRODUCTS.forEach(function(name,i){
    var li=document.createElement('li');
    li.innerHTML='<img class="o-pic" width="96" height="96" loading="lazy" decoding="async" alt=""><div class="o-t"><span class="nm"></span><span class="pr">'+fmt(PRICE)+' each</span></div><div class="o-step" role="group"><button type="button"></button><output>0</output><button type="button"></button></div>';
    li.querySelector('.nm').textContent=name;var im=li.querySelector('.o-pic');im.src='img/paint-'+IMGS[i]+'.webp';im.alt=name+' paint tin';
    var b=li.querySelectorAll('button');b[0].textContent='\u2212';b[1].textContent='+';
    b[0].setAttribute('aria-label','Fewer '+name);b[1].setAttribute('aria-label','More '+name);
    b[0].addEventListener('click',function(){set(i,qty[i]-1);});b[1].addEventListener('click',function(){set(i,qty[i]+1);});
    li._o=li.querySelector('output');list.appendChild(li);
  });
  function set(i,v){qty[i]=Math.max(0,Math.min(99,v));list.children[i]._o.textContent=qty[i];render();}
  function render(){
    var q=R.quote(sel.value,qty.map(function(n){return{price:PRICE,qty:n};}));
    document.getElementById('o-sub').textContent=fmt(q.subtotal||0);
    document.getElementById('o-del').textContent=sel.value?fmt(q.delivery==null?R.deliveryFee(sel.value):q.delivery):'\u2014';
    document.getElementById('o-tot').textContent=q.ok?fmt(q.total):'\u2014';
    document.getElementById('o-status').textContent=q.message;
    wa.setAttribute('aria-disabled',q.ok?'false':'true');
    if(q.ok){var lines=PRODUCTS.map(function(n,i){return qty[i]?qty[i]+' x '+n:null;}).filter(Boolean);
      var msg='Hi Juta Daco, I would like to order paint for delivery to '+R.PROVINCES[sel.value]+': '+lines.join(', ')+'. Total with delivery: '+fmt(q.total)+'.';
      wa.href='https://wa.me/27717426995?text='+encodeURIComponent(msg);wa.removeAttribute('tabindex');}
    else{wa.href='#';wa.setAttribute('tabindex','-1');}
  }
  wa.addEventListener('click',function(e){if(wa.getAttribute('aria-disabled')==='true')e.preventDefault();});
  sel.addEventListener('change',render);render();
})();
