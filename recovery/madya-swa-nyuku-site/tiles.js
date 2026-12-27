/* Pest library: each tile draws its pest in code; it walks while hovered or focused. Click opens the detail panel. */
(function(){
  var B=window.Bugs,RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var D={
    roach:{n:'Cockroaches',l:'Blattodea',s:['Seen at night in kitchens and bathrooms','Small dark droppings','A musty smell in cupboards'],w:['Inspect kitchens, bathrooms and storerooms','Treat where they hide and travel','Advise on keeping food and waste sealed'],p:'From R650',q:'cockroach control'},
    rodent:{n:'Rodents',l:'Rodentia',s:['Droppings along walls','Gnawed packaging or wiring','Noises in the ceiling at night'],w:['Find the entry points','Treat and set up control','Flag gaps that need closing'],p:'From R360',q:'rodent control'},
    termite:{n:'Termites',l:'Isoptera',s:['Mud tubes on walls','Hollow-sounding timber','Discarded wings near windows'],w:['Drilling or spraying, depending on the building','Foundations, classrooms and building blocks','Priced per room, classroom or block'],p:'From R400',q:'termite control'},
    bedbug:{n:'Bed bugs',l:'Cimex lectularius',s:['Itchy bites, often in a line','Small rust-coloured spots on sheets','Live bugs in mattress seams'],w:['Treat beds, frames and furniture','Usually one visit','Advise on washing and sealing bedding'],p:'From R750',q:'bed bug control'},
    ant:{n:'Ants',l:'Formicidae',s:['Trails to food','Nests in walls or paving','Sudden swarms indoors'],w:['Treat the colony at the source','Indoors and out','Advise on food storage'],p:'From R500',q:'ant control'},
    weed:{n:'Weeds',l:'Priced per square metre',s:['Weeds through paving','Overgrown yards and school grounds','Weeds along boundary walls'],w:['Treat yards, school grounds and business premises','Priced by the square metre'],p:'From R30 per m\u00b2',q:'weed control'}
  };
  function wa(t){return 'https://wa.me/27825342006?text='+encodeURIComponent(t)}
  var tiles=[].slice.call(document.querySelectorAll('.tile'));
  tiles.forEach(function(el){
    var cv=el.querySelector('canvas');if(!cv){if(el.dataset.bug)el.addEventListener('click',function(){open(el.dataset.bug)});return}var type=el.dataset.bug,c=cv.getContext('2d'),t=1.3,run=false,last=0,W=0,H=0,dpr=1;
    function size(){var r=cv.getBoundingClientRect();dpr=Math.min(window.devicePixelRatio||1,2);W=Math.round(r.width);H=Math.round(r.height);cv.width=W*dpr;cv.height=H*dpr;draw()}
    function draw(){c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);var sc=Math.min(W,H)/(type==='rodent'?140:type==='spider'?110:type==='weed'?130:type==='roach'?96:84);
      if(type==='weed')B.weed(c,W/2,H*.8,sc*.8,t,false);else B.draw(c,type,W/2,H/2,-.55+Math.sin(t*.6)*.25,sc,{t:t,phase:t*7*B.DEF[type].speed,dead:false})}
    function loop(now){if(!run)return;t+=Math.min(.05,(now-last)/1000);last=now;draw();requestAnimationFrame(loop)}
    function go(){if(run||RM)return;run=true;last=performance.now();requestAnimationFrame(loop)}
    function stop(){run=false}
    el.addEventListener('pointerenter',go);el.addEventListener('pointerleave',stop);el.addEventListener('focus',go);el.addEventListener('blur',stop);
    size();window.addEventListener('resize',size);
    el.addEventListener('click',function(){open(type)});
  });
  var dr=document.getElementById('drawer'),pn=dr&&dr.querySelector('.pnl'),lastEl=null;
  function li(a){return a.map(function(x){return '<li>'+x+'</li>'}).join('')}
  function open(k){var d=D[k];lastEl=document.activeElement;
    pn.innerHTML='<button class="x" aria-label="Close">&times;</button><span class="mono" style="color:var(--red);font-weight:700">Pest library</span><h3>'+d.n+'</h3><div class="lat">'+d.l+'</div><h4>Signs to look for</h4><ul>'+li(d.s)+'</ul><h4>What we do</h4><ul>'+li(d.w)+'</ul><div class="dp"><span>Starting price</span><b>'+d.p+'</b></div><a class="btn wa" href="'+wa('Hi, I would like a quote for '+d.q+'.')+'">Ask on WhatsApp</a><a class="btn line" href="contact.html#quote">Request a quote</a><p style="color:var(--mut);font-size:.84rem;margin:14px 0 0">Starting prices. The final price is confirmed after we see the property.</p>';
    dr.classList.add('open');document.body.style.overflow='hidden';pn.querySelector('.x').focus();pn.querySelector('.x').addEventListener('click',close)}
  function close(){dr.classList.remove('open');document.body.style.overflow='';if(lastEl)lastEl.focus()}
  if(dr){dr.querySelector('.scrim').addEventListener('click',close);document.addEventListener('keydown',function(e){if(e.key==='Escape'&&dr.classList.contains('open'))close()})}
})();
