/* Procedural pest renderer (top-down, facing +x). Canvas 2D. Legs use two-bone IK so they actually walk. */
(function(root){
  var TAU=Math.PI*2;
  function ik(ax,ay,tx,ty,l1,l2,bend){var dx=tx-ax,dy=ty-ay,d=Math.hypot(dx,dy);d=Math.min(Math.max(d,Math.abs(l1-l2)+.01),l1+l2-.01);var a=Math.atan2(dy,dx),c=(l1*l1+d*d-l2*l2)/(2*l1*d),h=Math.acos(Math.max(-1,Math.min(1,c)))*bend;return[ax+Math.cos(a+h)*l1,ay+Math.sin(a+h)*l1]}
  function leg(c,bx,by,side,reach,len,phase,stride,col,w,dead){
    var fx,fy;
    if(dead){fx=bx+reach*.35*side*0+len*.15;fy=by+side*len*.45;}
    else{var s=Math.sin(phase),lift=Math.max(0,Math.cos(phase));fx=bx+s*stride;fy=by+side*(reach-lift*len*.08)}
    var j=ik(bx,by,fx,fy,len*.55,len*.55,side>0?-1:1);
    c.lineCap='round';c.lineJoin='round';
    c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=w+1.2;c.beginPath();c.moveTo(bx,by+1.2);c.lineTo(j[0],j[1]+1.2);c.lineTo(fx,fy+1.2);c.stroke();
    c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(bx,by);c.lineTo(j[0],j[1]);c.lineWidth=w*.7;c.lineTo(fx,fy);c.stroke();c.strokeStyle='rgba(255,235,210,.28)';c.lineWidth=Math.max(.5,w*.28);c.beginPath();c.moveTo(bx,by-w*.2);c.lineTo(j[0],j[1]-w*.2);c.lineTo(fx,fy-w*.2);c.stroke();
  }
  function ell(c,x,y,rx,ry,g,rot){c.save();c.translate(x,y);if(rot)c.rotate(rot);c.scale(rx,ry);c.beginPath();c.arc(0,0,1,0,TAU);c.restore();}
  function grad(c,x,y,r,stops,fx,fy){var g=c.createRadialGradient(x+(fx||0)*r,y+(fy||0)*r,r*.05,x,y,r);stops.forEach(function(s,i){g.addColorStop(s[0],s[1])});return g}
  function body(c,x,y,rx,ry,stops){c.save();c.translate(x,y);c.scale(rx,ry);c.beginPath();c.arc(0,0,1,0,TAU);c.fillStyle=grad(c,0,0,1,stops,-.3,-.35);c.fill();c.restore()}
  function gloss(c,x,y,rx,ry,a){c.save();c.translate(x,y);c.scale(rx,ry);c.beginPath();c.arc(-.2,-.38,.55,0,TAU);var g=c.createRadialGradient(-.2,-.5,0,-.2,-.38,.6);g.addColorStop(0,'rgba(255,255,255,'+a+')');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fill();c.restore()}
  function antenna(c,x,y,len,ang,t,col,w,seed,elbow){
    var wob=Math.sin(t*3+seed)*.35,a=ang+wob*.5,x1=x+Math.cos(a)*len*.55,y1=y+Math.sin(a)*len*.55;
    var a2=a+(elbow?-.9*Math.sign(ang):0)+Math.sin(t*4+seed*2)*.3,x2=x1+Math.cos(a2)*len*.6,y2=y1+Math.sin(a2)*len*.6;
    c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x1,y1,x2,y2);c.stroke()}
  var DEF={
    roach:{len:46,legs:3,legLen:30,reach:19,stride:9,speed:1},
    ant:{len:34,legs:3,legLen:24,reach:15,stride:7,speed:1.25},
    termite:{len:30,legs:3,legLen:15,reach:11,stride:5,speed:.9},
    bedbug:{len:24,legs:3,legLen:15,reach:11,stride:4.5,speed:.8},
    spider:{len:42,legs:4,legLen:52,reach:36,stride:12,speed:.9},
    rodent:{len:92,legs:2,legLen:18,reach:13,stride:8,speed:.7}
  };
  /* st: {t,phase,dead,dose,flip} ; draw at origin with rotation/scale already applied */
  function drawShadow(c,r){c.save();c.filter='none';c.fillStyle='rgba(0,0,0,.38)';c.beginPath();c.ellipse(2,5,r*.95,r*.5,0,0,TAU);c.fill();c.restore()}
  var DRAW={
    roach:function(c,st,s){var t=st.t,d=st.dead,p=st.phase,L='#2b1407';
      drawShadow(c,26);
      [[-6,-1],[2,0],[10,1]].forEach(function(b,i){[-1,1].forEach(function(sd){leg(c,b[0],b[1]*0+sd*3,sd,DEF.roach.reach+i*2,DEF.roach.legLen+i*3,p+(i%2)*Math.PI+(sd>0?Math.PI:0),DEF.roach.stride,L,2.1,d)})});
      antenna(c,26,-3,34,-.45,t,'#3a1a08',1.1,1);antenna(c,26,3,34,.45,t,'#3a1a08',1.1,2);
      body(c,-4,0,26,13,[[0,'#b7632b'],[.5,'#6b3010'],[1,'#25110a']]);
      c.strokeStyle='rgba(20,8,2,.55)';c.lineWidth=1;c.beginPath();c.moveTo(-4,-12);c.lineTo(-4,12);c.stroke();
      for(var k=0;k<5;k++){c.beginPath();c.moveTo(-26+k*3,-8+k*1.4);c.quadraticCurveTo(-8,-6+k*1,12-k*2,-10+k*2);c.strokeStyle='rgba(255,170,90,.12)';c.stroke()}
      gloss(c,-4,0,24,11,.35);
      body(c,18,0,11,10,[[0,'#d98b3c'],[.6,'#8a4515'],[1,'#33160a']]);
      c.fillStyle='rgba(30,12,4,.55)';c.beginPath();c.ellipse(18,0,5,4,0,0,TAU);c.fill();
      body(c,29,0,6.5,6,[[0,'#8a4a1d'],[1,'#2a1307']]);
      c.fillStyle='#050202';c.beginPath();c.arc(31,-3.2,1.7,0,TAU);c.arc(31,3.2,1.7,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.arc(31.5,-3.8,.5,0,TAU);c.arc(31.5,2.6,.5,0,TAU);c.fill()},
    ant:function(c,st,s){var t=st.t,d=st.dead,p=st.phase,L='#1b0d0b';
      drawShadow(c,19);
      [-4,3,10].forEach(function(bx,i){[-1,1].forEach(function(sd){leg(c,bx-2,sd*2,sd,DEF.ant.reach+i,DEF.ant.legLen,p+(i%2)*Math.PI+(sd>0?Math.PI:0),DEF.ant.stride,L,1.6,d)})});
      antenna(c,20,-2,22,-.7,t,'#2a1210',1,3,true);antenna(c,20,2,22,.7,t,'#2a1210',1,4,true);
      body(c,-14,0,11,8,[[0,'#6a2c1c'],[.6,'#2c0f0a'],[1,'#0f0505']]);gloss(c,-14,0,11,8,.3);
      body(c,1,0,7,5,[[0,'#7a3524'],[1,'#1a0806']]);
      body(c,13,0,5.6,5,[[0,'#7a3524'],[1,'#1a0806']]);gloss(c,13,0,5.6,5,.25);
      body(c,21,0,6,5.2,[[0,'#8a3d2a'],[1,'#1a0806']]);
      c.strokeStyle='#1a0806';c.lineWidth=1.6;c.beginPath();c.moveTo(26,-2);c.lineTo(29,-3.6);c.moveTo(26,2);c.lineTo(29,3.6);c.stroke();
      c.fillStyle='#000';c.beginPath();c.arc(22,-3.6,1.2,0,TAU);c.arc(22,3.6,1.2,0,TAU);c.fill()},
    termite:function(c,st,s){var t=st.t,d=st.dead,p=st.phase,L='#a58a58';
      drawShadow(c,15);
      [-2,4,10].forEach(function(bx,i){[-1,1].forEach(function(sd){leg(c,bx,sd*2,sd,DEF.termite.reach,DEF.termite.legLen,p+(i%2)*Math.PI+(sd>0?Math.PI:0),DEF.termite.stride,L,1.2,d)})});
      antenna(c,19,-2,13,-.5,t,'#9c8250',.9,5);antenna(c,19,2,13,.5,t,'#9c8250',.9,6);
      for(var i=0;i<5;i++){body(c,-12+i*5.2,0,6.4-Math.abs(i-2)*.2,7.2-Math.abs(i-1.5)*.7,[[0,'#f1e5c3'],[.7,'#d2bd8a'],[1,'#a38b57']])}
      body(c,10,0,5.6,5.2,[[0,'#f0e0b6'],[1,'#b79d66']]);
      body(c,18,0,5.4,5,[[0,'#d99b4a'],[.7,'#b4741f'],[1,'#7a4a12']]);gloss(c,18,0,5,4.5,.3);
      c.fillStyle='#2a1a08';c.beginPath();c.arc(20.5,-2.8,.9,0,TAU);c.arc(20.5,2.8,.9,0,TAU);c.fill()},
    bedbug:function(c,st,s){var t=st.t,d=st.dead,p=st.phase,L='#4a1d0e';
      drawShadow(c,13);
      [-3,3,9].forEach(function(bx,i){[-1,1].forEach(function(sd){leg(c,bx,sd*2,sd,DEF.bedbug.reach,DEF.bedbug.legLen,p+(i%2)*Math.PI+(sd>0?Math.PI:0),DEF.bedbug.stride,L,1.3,d)})});
      antenna(c,13,-2,9,-.5,t,'#4a1d0e',.9,7);antenna(c,13,2,9,.5,t,'#4a1d0e',.9,8);
      body(c,-3,0,13,10.5,[[0,'#c0562a'],[.55,'#8a3216'],[1,'#3e1608']]);
      c.strokeStyle='rgba(40,12,4,.45)';c.lineWidth=.8;for(var k=0;k<6;k++){c.beginPath();c.arc(-8+k*.1,0,3+k*2,-1.2,1.2);c.stroke()}
      gloss(c,-3,0,12,9,.32);
      body(c,11,0,4.6,5,[[0,'#a8461f'],[1,'#3a1407']]);
      c.fillStyle='#000';c.beginPath();c.arc(12.5,-3,1,0,TAU);c.arc(12.5,3,1,0,TAU);c.fill()},
    spider:function(c,st,s){var t=st.t,d=st.dead,p=st.phase,L='#2c2218';
      drawShadow(c,30);
      [-1,1].forEach(function(sd){for(var i=0;i<4;i++){var bx=10-i*5.5,ph=p+(i%2)*Math.PI+(sd>0?Math.PI:0),rch=DEF.spider.reach+(i===0||i===3?6:0)-(i===1?2:0),off=(i-1.5)*5.5;
        leg(c,bx,sd*3,sd,rch,DEF.spider.legLen+(i===0||i===3?8:0),ph,DEF.spider.stride,L,2,d)}});
      [-1,1].forEach(function(sd){c.strokeStyle=L;c.lineWidth=2;c.beginPath();c.moveTo(18,sd*2);c.lineTo(26,sd*5+Math.sin(t*6+sd)*1.5);c.stroke()});
      body(c,-14,0,17,13,[[0,'#6a5133'],[.5,'#3a2a1a'],[1,'#120c06']]);
      c.fillStyle='rgba(230,200,150,.28)';c.beginPath();c.moveTo(-26,0);c.lineTo(-14,-5);c.lineTo(-4,0);c.lineTo(-14,5);c.closePath();c.fill();
      gloss(c,-14,0,16,12,.28);
      body(c,6,0,10,8,[[0,'#8a6a42'],[.6,'#4a3620'],[1,'#1a1008']]);gloss(c,6,0,9,7,.3);
      c.fillStyle='#050302';[[17,-2],[17,2],[15.4,-4],[15.4,4]].forEach(function(e){c.beginPath();c.arc(e[0]-5+4,e[1],1.3,0,TAU);c.fill()});
      c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.arc(14,-2.5,.5,0,TAU);c.arc(14,1.5,.5,0,TAU);c.fill()},
    rodent:function(c,st,s){var t=st.t,d=st.dead,p=st.phase,L='#8a6a5a';
      drawShadow(c,46);
      c.strokeStyle='#c99a8c';c.lineWidth=3.2;c.lineCap='round';c.beginPath();c.moveTo(-40,0);for(var i=1;i<=18;i++){c.lineTo(-40-i*3.4,Math.sin(t*(d?0:4)+i*.5)*(2+i*.45)*(d?.2:1))}c.stroke();
      [[-20,1],[16,1]].forEach(function(b){[-1,1].forEach(function(sd){var ph=p+(b[0]>0?0:Math.PI)+(sd>0?Math.PI:0);leg(c,b[0],sd*9,sd,DEF.rodent.reach+4,DEF.rodent.legLen,ph,DEF.rodent.stride,'#6b5446',4,d);
        c.fillStyle='#d8a79a';})});
      body(c,-6,0,40,19,[[0,'#8d7766'],[.55,'#5c4a3d'],[1,'#2b211a']]);
      c.strokeStyle='rgba(255,230,200,.08)';c.lineWidth=1;for(var k=0;k<22;k++){var yy=-16+k*1.5;c.beginPath();c.moveTo(-40,yy);c.quadraticCurveTo(-6,yy*1.05,34,yy*.6);c.stroke()}
      gloss(c,-6,0,38,17,.18);
      body(c,34,0,20,11,[[0,'#9a8472'],[.7,'#5c4a3d'],[1,'#2b211a']]);
      c.fillStyle='#d9a49a';c.beginPath();c.moveTo(60,0);c.lineTo(52,-3);c.lineTo(52,3);c.closePath();c.fill();
      [-1,1].forEach(function(sd){body(c,26,sd*10,6.5,5.2,[[0,'#e9b5a8'],[.6,'#c48778'],[1,'#7a4a40']])});
      c.fillStyle='#050302';c.beginPath();c.arc(46,-5,2.1,0,TAU);c.arc(46,5,2.1,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.8)';c.beginPath();c.arc(46.6,-5.7,.7,0,TAU);c.arc(46.6,4.3,.7,0,TAU);c.fill();
      c.strokeStyle='rgba(235,225,210,.75)';c.lineWidth=.8;[-1,1].forEach(function(sd){for(var w=0;w<3;w++){c.beginPath();c.moveTo(55,sd*(1.5+w*.8));c.lineTo(66+Math.sin(t*5+w)*1.2,sd*(7+w*4));c.stroke()}})}
  };
  /* public: draw(ctx,type,x,y,ang,scale,state) */
  function draw(c,type,x,y,ang,sc,st){
    c.save();c.translate(x,y);c.rotate(ang);c.scale(sc,sc);
    if(st.dead){c.globalAlpha*=st.fade==null?1:st.fade;var tw=Math.sin(st.t*28)*(st.twitch||0);c.rotate(tw*.03);c.filter='saturate(.55) brightness(.8)'}
    DRAW[type](c,st);c.restore();c.filter='none';
  }
  /* weed (stylised plant) for the specimen plate */
  function weed(c,x,y,sc,t,dead){
    c.save();c.translate(x,y);c.scale(sc,sc);
    var sway=dead?.5:Math.sin(t*1.5)*.06;
    c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(0,6,40,9,0,0,TAU);c.fill();
    function leafp(a,l,col1,col2){c.save();c.rotate(a+sway);c.beginPath();c.moveTo(0,0);for(var i=0;i<=6;i++){var u=i/6,w=Math.sin(u*Math.PI)*9*(1-u*.2)+((i%2)?3:0);c.lineTo(u*l,-w)}for(var i=6;i>=0;i--){var u=i/6,w=Math.sin(u*Math.PI)*9*(1-u*.2)+((i%2)?3:0);c.lineTo(u*l,w)}c.closePath();var g=c.createLinearGradient(0,0,l,0);g.addColorStop(0,col1);g.addColorStop(1,col2);c.fillStyle=g;c.fill();c.strokeStyle='rgba(0,40,0,.5)';c.beginPath();c.moveTo(0,0);c.lineTo(l,0);c.stroke();c.restore()}
    var cols=dead?['#6b6a3a','#9a8a4a']:['#2f7d2a','#8fd14f'];
    [-2.5,-1.9,-1.3,-.7,-.2,.2,.7,1.3,1.9,2.5].forEach(function(a,i){leafp(a-Math.PI/2,52+((i*7)%5)*7,cols[0],cols[1])});
    c.restore()}
  root.Bugs={draw:draw,weed:weed,DEF:DEF};
})(window);
