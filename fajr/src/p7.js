/* ================= audio ================= */
var AU={ctx:null,master:null,wind:null,windF:null,on:false,next:0,step:0};
function auInit(){
  if(AU.on)return;
  try{
    var AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return;
    var ctx=new AC();AU.ctx=ctx;
    var m=ctx.createGain();m.gain.value=0.0;m.connect(ctx.destination);AU.master=m;
    var buf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
    var d=buf.getChannelData(0);
    for(var i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*0.5;
    var src=ctx.createBufferSource();src.buffer=buf;src.loop=true;
    var f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=520;f.Q.value=0.6;
    var g=ctx.createGain();g.gain.value=0.0;
    src.connect(f);f.connect(g);g.connect(m);src.start();
    AU.wind=g;AU.windF=f;
    m.gain.linearRampToValueAtTime(0.5,ctx.currentTime+3);
    AU.on=true;AU.next=ctx.currentTime+0.6;
  }catch(e){}
}
var SCALE=[0,2,4,7,9,12,14,16,19];
function auNote(freq,dur,vol,type){
  var ctx=AU.ctx;if(!ctx)return;
  var o=ctx.createOscillator(),g=ctx.createGain();
  o.type=type||'sine';o.frequency.value=freq;
  g.gain.value=0;
  o.connect(g);g.connect(AU.master);
  var t=ctx.currentTime;
  g.gain.linearRampToValueAtTime(vol,t+Math.min(1.6,dur*0.35));
  g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.start(t);o.stop(t+dur+0.05);
}
function auChime(f,vol){
  if(!AU.ctx)return;
  auNote(f,2.6,vol||0.10,'sine');
  auNote(f*2,1.8,(vol||0.10)*0.4,'triangle');
  auNote(f*3.02,1.2,(vol||0.10)*0.16,'sine');
}
function auChord(base){
  var ch=[0,4,7,11];
  for(var i=0;i<ch.length;i++)auNote(base*Math.pow(2,ch[i]/12),6.5,0.055,'sine');
}
function auTick(t){
  if(!AU.on)return;
  if(t>AU.next){
    var lay=1+Math.floor(P.prog*3);
    var n=SCALE[Math.floor(Math.random()*SCALE.length)];
    var oct=Math.random()<0.35?2:1;
    auNote(196*Math.pow(2,n/12)*oct,5.0+Math.random()*2.5,0.035,'sine');
    if(Math.random()<0.55)auNote(196*Math.pow(2,(n+7)/12),4.5,0.022,'triangle');
    for(var l=1;l<lay;l++)if(Math.random()<0.5)auNote(196*Math.pow(2,(n+12*l)/12),3.5,0.016,'sine');
    AU.next=t+2.6+Math.random()*2.4;
  }
}
/* ================= input ================= */
var IN={mx:0,my:0,keys:{},stickId:null,sx:0,sy:0,lookId:null,lx:0,ly:0};
var stickEl=document.getElementById('stick'),knobEl=document.getElementById('knob'),flyEl=document.getElementById('fly');
stickEl.addEventListener('pointerdown',function(e){
  e.preventDefault();IN.stickId=e.pointerId;IN.sx=e.clientX;IN.sy=e.clientY;
  stickEl.classList.add('on');stickEl.setPointerCapture(e.pointerId);
},{passive:false});
stickEl.addEventListener('pointermove',function(e){
  if(IN.stickId!==e.pointerId)return;
  var dx=e.clientX-IN.sx,dy=e.clientY-IN.sy;
  var r=52,len=Math.hypot(dx,dy);
  if(len>r){dx*=r/len;dy*=r/len;len=r;}
  knobEl.style.transform='translate('+dx+'px,'+dy+'px)';
  IN.mx=dx/r;IN.my=-dy/r;
},{passive:false});
function endStick(e){
  if(IN.stickId!==e.pointerId)return;
  IN.stickId=null;IN.mx=0;IN.my=0;knobEl.style.transform='';stickEl.classList.remove('on');
}
stickEl.addEventListener('pointerup',endStick);stickEl.addEventListener('pointercancel',endStick);
flyEl.addEventListener('pointerdown',function(e){e.preventDefault();P.flyHold=true;flyEl.classList.add('act');},{passive:false});
['pointerup','pointercancel','pointerleave'].forEach(function(ev){
  flyEl.addEventListener(ev,function(){P.flyHold=false;flyEl.classList.remove('act');});
});
cv.addEventListener('pointerdown',function(e){
  if(e.target!==cv)return;
  IN.lookId=e.pointerId;IN.lx=e.clientX;IN.ly=e.clientY;cv.setPointerCapture(e.pointerId);
});
cv.addEventListener('pointermove',function(e){
  if(IN.lookId!==e.pointerId)return;
  var dx=e.clientX-IN.lx,dy=e.clientY-IN.ly;
  IN.lx=e.clientX;IN.ly=e.clientY;
  CAM.yaw-=dx*0.0045;
  CAM.pitch=clamp(CAM.pitch-dy*0.0035,-0.95,0.55);
},{passive:true});
cv.addEventListener('pointerup',function(e){if(IN.lookId===e.pointerId)IN.lookId=null;});
window.addEventListener('keydown',function(e){
  IN.keys[e.key.toLowerCase()]=true;
  if(e.key===' ')e.preventDefault();
});
window.addEventListener('keyup',function(e){IN.keys[e.key.toLowerCase()]=false;});
function readMove(){
  var k=IN.keys,mx=IN.mx,my=IN.my;
  if(k['a']||k['arrowleft'])mx-=1;
  if(k['d']||k['arrowright'])mx+=1;
  if(k['w']||k['arrowup'])my+=1;
  if(k['s']||k['arrowdown'])my-=1;
  if(k[' '])P.flyHold=true;else if(!IN.stickId&&!flyEl.classList.contains('act'))P.flyHold=P.flyHold&&false;
  return {x:clamp(mx,-1,1),y:clamp(my,-1,1)};
}
/* ================= hud ================= */
var el={bar:document.getElementById('barf'),mc:document.getElementById('mc'),bc:document.getElementById('bc'),
  toast:document.getElementById('toast'),prompt:document.getElementById('prompt'),hud:document.getElementById('hud'),
  title:document.getElementById('title'),dbg:document.getElementById('dbg')};
function arNum(n){var s=String(n),o='';for(var i=0;i<s.length;i++){var c=s.charCodeAt(i);o+=(c>=48&&c<=57)?String.fromCharCode(1632+c-48):s[i];}return o;}
var toastT=0;
function toast(msg,ms){el.toast.textContent=msg;el.toast.classList.add('on');toastT=(ms||2200)/1000;}
function updateHud(){
  el.bar.style.width=Math.round(P.light*100)+'%';
  el.mc.textContent=arNum(P.motes);
  var lit=0;for(var i=0;i<BEACONS.length;i++)if(BEACONS[i].lit)lit++;
  el.bc.textContent=arNum(lit)+'/'+arNum(BEACONS.length);
}
/* ================= interaction ================= */
var nearBeacon=null;
function updateInteraction(dt,t){
  for(var i=0;i<MOTES.length;i++){
    var m=MOTES[i];if(!m.alive)continue;
    var dx=m.x-P.x,dy=m.y-(P.y+1.0),dz=m.z-P.z;
    if(dx*dx+dy*dy+dz*dz<8.5){
      m.alive=false;P.motes++;P.light=Math.min(1,P.light+0.13);
      auChime(392*Math.pow(2,SCALE[P.motes%SCALE.length]/12),0.09);
      if(P.motes%5===0)toast('شرارات: '+arNum(P.motes));
    }
  }
  nearBeacon=null;
  var best=1e9;
  for(var b=0;b<BEACONS.length;b++){
    var bc=BEACONS[b];if(bc.lit)continue;
    var d=Math.hypot(bc.x-P.x,bc.z-P.z);
    if(d<11&&d<best&&Math.abs(bc.y-P.y)<9){best=d;nearBeacon=bc;}
  }
  if(nearBeacon)el.prompt.classList.add('on');else el.prompt.classList.remove('on');
}
function lightBeacon(){
  if(!nearBeacon)return;
  nearBeacon.lit=true;nearBeacon.pulse=1;
  var lit=0;for(var i=0;i<BEACONS.length;i++)if(BEACONS[i].lit)lit++;
  P.prog=lit/BEACONS.length;
  auChord(196*Math.pow(2,(lit-1)*2/12));
  auChime(523,0.14);
  toast(lit===BEACONS.length?'الفجر وصل':'منارة اتولّعت — '+arNum(lit)+' من '+arNum(BEACONS.length),3000);
  if(lit===BEACONS.length)P.ended=true;
  updateHud();saveGame();
}
el.prompt.addEventListener('click',function(e){e.preventDefault();lightBeacon();});
/* ================= save ================= */
function saveGame(){
  try{
    var lit=[],mo=[];
    for(var i=0;i<BEACONS.length;i++)if(BEACONS[i].lit)lit.push(i);
    for(var j=0;j<MOTES.length;j++)if(!MOTES[j].alive)mo.push(j);
    localStorage.setItem('fajr.save',JSON.stringify({lit:lit,mo:mo}));
  }catch(e){}
}
function loadGame(){
  try{
    var s=JSON.parse(localStorage.getItem('fajr.save')||'null');if(!s)return;
    if(s.lit)for(var i=0;i<s.lit.length;i++)if(BEACONS[s.lit[i]])BEACONS[s.lit[i]].lit=true;
    if(s.mo)for(var j=0;j<s.mo.length;j++)if(MOTES[s.mo[j]])MOTES[s.mo[j]].alive=false;
    var lit=0;for(var k=0;k<BEACONS.length;k++)if(BEACONS[k].lit)lit++;
    P.prog=lit/BEACONS.length;P.motes=s.mo?s.mo.length:0;
  }catch(e){}
}
