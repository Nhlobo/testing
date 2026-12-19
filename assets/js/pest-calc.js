/* Case-study demo for the Madya Swa Nyuku estimator. Runs assets/js/pest-rules.js; nothing is sent anywhere. */
(function(){
  var P=window.PestRules,root=document.getElementById('pc-calc');if(!P||!root)return;
  var $=function(s){return root.querySelector(s)};
  var seg=$('#pc-seg'),size=$('#pc-size'),rooms=$('#pc-rooms'),disc=$('#pc-disc'),extra=$('#pc-extra'),qty=$('#pc-qty');
  var T={commercial:P.COM,educational:P.EDU};
  Object.keys(P.EXTRAS).forEach(function(k){var o=document.createElement('option');o.value=k;o.textContent=P.EXTRAS[k].label+' ('+P.rand(P.EXTRAS[k].price)+' '+P.EXTRAS[k].unit+')';extra.appendChild(o)});
  function fill(){var t=T[seg.value];$('#pc-rf').hidden=!!t;$('#pc-sf').hidden=!t;if(t){size.innerHTML='';Object.keys(t).forEach(function(k){var o=document.createElement('option');o.value=k;o.textContent=t[k].label;size.appendChild(o)})}}
  function run(){
    var r=P.estimate({segment:seg.value,rooms:rooms.value,size:size.value,discount:disc.value,extras:[{id:extra.value,qty:qty.value}]});
    $('[data-k=sub]').textContent=r.lines.length?P.rand(r.subtotal):'\u2014';
    $('[data-k=dis]').textContent=r.discount?'\u2212'+P.rand(r.discount):'\u2014';
    $('[data-k=tot]').textContent=r.lines.length?(r.from?'from ':'')+P.rand(r.total):'\u2014';
    var s=$('.jd-status'),m='Enter details to see a price.',ok='';
    if(r.errors.length){m=r.errors[0];ok='false'}
    else if(r.custom){m='10 or more rooms is a custom quote. The estimator sends it to a person instead of guessing.';ok='false'}
    else if(r.lines.length){m=r.from?'A "from" price: the final figure is confirmed on site.':'Fixed price for this size band.';ok='true'}
    s.textContent=m;s.setAttribute('data-ok',ok);
  }
  root.addEventListener('input',run);
  seg.addEventListener('change',function(){fill();run()});
  root.querySelectorAll('[data-pre]').forEach(function(b){b.addEventListener('click',function(){var a=b.getAttribute('data-pre').split('|');seg.value=a[0];fill();if(a[0]==='residential')rooms.value=a[1];else size.value=a[1];disc.value=a[2];extra.value=a[3]||'ants';qty.value=a[4]||'0';run()})});
  fill();run();
})();
