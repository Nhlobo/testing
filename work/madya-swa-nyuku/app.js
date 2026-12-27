(function(){
var P=window.PestRules,$=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var m=$('#menu'),n=$('#nav');if(m)m.addEventListener('click',function(){var o=n.classList.toggle('open');m.setAttribute('aria-expanded',o)});
var v=$('.vid video');if(v&&!matchMedia('(prefers-reduced-motion: reduce)').matches){var p=v.play();if(p&&p.catch)p.catch(function(){})}

var rv=$$('.rv');if(rv.length){if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -40px 0px'});rv.forEach(function(el,i){el.style.transitionDelay=(i%3)*90+'ms';io.observe(el)})}else rv.forEach(function(el){el.classList.add('in')})}
var qs=$('#qe-seg');
if(qs){var qz=$('#qe-size'),HOME=[['1 room',1],['2 to 3 rooms',3],['4 to 6 rooms',5],['7 to 9 rooms',8]];
 function qfill(){qz.innerHTML='';if(qs.value==='residential')HOME.forEach(function(h){var o=document.createElement('option');o.value=h[1];o.textContent=h[0];qz.appendChild(o)});else{var t=qs.value==='commercial'?P.COM:P.EDU;Object.keys(t).forEach(function(k){var o=document.createElement('option');o.value=k;o.textContent=t[k].label.replace(/ \(.*\)/,'');qz.appendChild(o)})}}
 function qrun(){var r=qs.value==='residential'?P.estimate({segment:'residential',rooms:qz.value}):P.estimate({segment:qs.value,size:qz.value});$('#qe-p').textContent=P.rand(r.total);$('#qe-pre').textContent=r.from?'Starting at':'Price'}
 qs.addEventListener('change',function(){qfill();qrun()});qz.addEventListener('change',qrun);qfill();qz.selectedIndex=1;qrun()}
var tg=$('#tog');if(tg){tg.addEventListener('click',function(){var f=$('#frame'),v=$('video',f),on=f.classList.toggle('play');if(on){v.play&&v.play().catch(function(){});tg.textContent='Show the callouts'}else{v.pause();tg.textContent='Play the footage'}})}
var q=$('#q');
if(q){
 var size=$('#size'),SIZES={commercial:P.COM,educational:P.EDU};
 function seg(){return ($('input[name=seg]:checked')||{}).value}
 function fill(){var s=seg(),t=SIZES[s];$('#f-rooms').hidden=s!=='residential';$('#f-size').hidden=s==='residential';
  if(t){var cur=size.value;size.innerHTML='';Object.keys(t).forEach(function(k){var o=document.createElement('option');o.value=k;o.textContent=t[k].label;size.appendChild(o)});if(t[cur])size.value=cur}}
 function state(){return{segment:seg(),rooms:$('#rooms').value,size:size.value,discount:$('#disc').value,
  extras:$$('[data-ex]').map(function(r){var i=$('input',r);r.classList.toggle('on',+i.value>0);return{id:r.dataset.ex,qty:i.value}})}}
 var last=null;
 var srT;function announce(r){var el=$('#q-sr');if(!el)return;clearTimeout(srT);srT=setTimeout(function(){el.textContent=r.errors.length?r.errors[0]:r.custom?'Ten or more rooms is a custom quote.':r.lines.length?(r.from?'Estimate, from ':'Estimate, ')+P.rand(r.total):''},700)}
 function render(){var r=P.estimate(state());last=r;var h='';
  if(r.errors.length)h+='<p class="err">'+r.errors[0]+'</p>';
  if(r.custom)h+='<p class="note" style="font-size:1rem;color:#fff;padding:8px 0">Ten or more rooms is priced as a custom quote. Send us the details and we will come back to you.</p>';
  if(r.lines.length){h+='<table>'+r.lines.map(function(l){return'<tr><td>'+l.label+(l.qty>1?' &times; '+l.qty:'')+'</td><td>'+(l.from?'from ':'')+P.rand(l.amount)+'</td></tr>'}).join('');
   if(r.discount)h+='<tr><td>Discount ('+r.discountPct+'%)</td><td>&minus;'+P.rand(r.discount)+'</td></tr>';h+='</table>';
   h+='<div class="tot"><span>'+(r.from?'From':'Estimate')+'</span><b>'+P.rand(r.total)+'</b></div><small>Final price confirmed after we see the property.</small>'}
  else if(!r.custom&&!r.errors.length)h+='<p class="empty">Choose a property type to see an estimate.</p>';
  h+='<a class="btn" href="contact.html#quote" id="qgo">Request this quote</a>';q.innerHTML=h;announce(r);
  try{sessionStorage.setItem('mdsn-est',r.lines.length?r.lines.map(function(l){return l.label+(l.qty>1?' x'+l.qty:'')}).join('; ')+' | '+(r.from?'from ':'')+P.rand(r.total):'')}catch(e){}}
 fill();render();
 document.addEventListener('input',function(e){if(e.target.closest('.est'))render()});
 document.addEventListener('change',function(e){if(e.target.name==='seg'){fill();render()}});
}
var f=$('#cf');
if(f){var fld=$('#est-field');try{fld.value=sessionStorage.getItem('mdsn-est')||''}catch(e){}
 // Demonstration mode: nothing is posted anywhere. The message is prepared for the visitor to send on WhatsApp.
 var WA='https://wa.me/27825342006?text=';
 function say(c,t,h){var msg=$('#msg');msg.className='msg '+c;if(h){msg.innerHTML=h}else{msg.textContent=t}}
 function bad(id,t){var el=$('#'+id);el.setAttribute('aria-invalid','true');say('bad',t);el.focus()}
 f.addEventListener('submit',function(e){e.preventDefault();
  ['n','p','m','e'].forEach(function(i){$('#'+i).removeAttribute('aria-invalid')});
  if(!f.n.value.trim())return bad('n','Please enter your name.');
  if(!/^[+\d][\d\s()-]{6,}$/.test(f.p.value.trim()))return bad('p','Please enter a phone or WhatsApp number we can reach you on.');
  if(f.e.value.trim()&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.e.value.trim()))return bad('e','That email address does not look right. Leave it empty if you prefer.');
  if(!f.m.value.trim())return bad('m','Please tell us what you need treated.');
  if(!$('#consent').checked){$('#consent').focus();return say('bad','Please tick the box to confirm you are happy for us to use your details to reply.')}
  var est=fld.value?'\nEstimate: '+fld.value:'';
  var text='Hi Madya Swa Nyuku, I would like a pest control quote.\nName: '+f.n.value.trim()+'\nPhone: '+f.p.value.trim()+'\nProperty: '+f.t.value+'\nNeed: '+f.m.value.trim()+est;
  var a=document.createElement('a');a.className='btn wa';a.target='_blank';a.rel='noopener';a.href=WA+encodeURIComponent(text);a.textContent='Open WhatsApp with this message';
  var msg=$('#msg');msg.className='msg ok';msg.textContent='Your message is ready. Nothing has been sent yet: this is a demonstration form. ';msg.appendChild(a);a.focus()})}
})();
