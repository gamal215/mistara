/* ================= draw ================= */
var MAT_V=m4(),MAT_P=m4(),MAT_VP=m4();
var FOV=0.88;
function setMesh(buf,count){
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.enableVertexAttribArray(A_MESH.p);gl.vertexAttribPointer(A_MESH.p,3,gl.FLOAT,false,40,0);
  gl.enableVertexAttribArray(A_MESH.n);gl.vertexAttribPointer(A_MESH.n,3,gl.FLOAT,false,40,12);
  gl.enableVertexAttribArray(A_MESH.c);gl.vertexAttribPointer(A_MESH.c,4,gl.FLOAT,false,40,24);
}
function drawMesh(buf,count){
  if(!count)return;
  gl.useProgram(P_MESH);
  gl.uniformMatrix4fv(UMESH.uMVP,false,MAT_VP);
  gl.uniform3f(UMESH.uCam,CAM.x,CAM.y,CAM.z);
  gl.uniform3fv(UMESH.uSun,SKY.sunDir);
  var si=0.80+0.18*(1-P.prog);
  gl.uniform3f(UMESH.uSunCol,SKY.sun[0]*si,SKY.sun[1]*si,SKY.sun[2]*si);
  gl.uniform3f(UMESH.uSkyCol,SKY.zen[0]*0.31+SKY.hor[0]*0.31,SKY.zen[1]*0.31+SKY.hor[1]*0.31,SKY.zen[2]*0.31+SKY.hor[2]*0.31);
  gl.uniform3f(UMESH.uGndCol,SKY.fog[0]*0.20,SKY.fog[1]*0.20,SKY.fog[2]*0.24);
  gl.uniform3fv(UMESH.uFogCol,SKY.fog);
  gl.uniform1f(UMESH.uFogD,0.0042);
  gl.uniform1f(UMESH.uGlow,1.35);
  setMesh(buf,count);
  gl.drawArrays(gl.TRIANGLES,0,count);
}
function drawSky(){
  gl.useProgram(P_SKY);
  var v=MAT_V;
  var rx=v[0],ry=v[4],rz=v[8],ux=v[1],uy=v[5],uz=v[9];
  var fx=-v[2],fy=-v[6],fz=-v[10];
  gl.uniform3f(USKY.uR,rx,ry,rz);gl.uniform3f(USKY.uU,ux,uy,uz);gl.uniform3f(USKY.uF,fx,fy,fz);
  gl.uniform1f(USKY.uTan,Math.tan(FOV/2));
  gl.uniform1f(USKY.uAsp,W/H);
  gl.uniform3fv(USKY.uZen,SKY.zen);gl.uniform3fv(USKY.uHor,SKY.hor);
  gl.uniform3fv(USKY.uSun,SKY.sunDir);gl.uniform3fv(USKY.uSunCol,SKY.sun);
  gl.uniform3fv(USKY.uCldLit,SKY.cldLit);gl.uniform3fv(USKY.uCldSh,SKY.cldSh);
  gl.uniform1f(USKY.uTime,TT);
  gl.uniform1f(USKY.uStars,SKY.stars);
  gl.uniform1f(USKY.uCamY,CAM.y);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,TEX_CLOUD);
  gl.uniform1i(USKY.uTex,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,VBO_SKY);
  gl.enableVertexAttribArray(A_SKY);gl.vertexAttribPointer(A_SKY,2,gl.FLOAT,false,8,0);
  gl.drawArrays(gl.TRIANGLES,0,6);
}
function drawWater(){
  gl.useProgram(P_WAT);
  gl.uniformMatrix4fv(UWAT.uVP,false,MAT_VP);
  gl.uniform3f(UWAT.uCam,CAM.x,CAM.y,CAM.z);
  gl.uniform3fv(UWAT.uSun,SKY.sunDir);
  gl.uniform3fv(UWAT.uSunCol,SKY.sun);
  gl.uniform3fv(UWAT.uZen,SKY.zen);
  gl.uniform3fv(UWAT.uHor,SKY.hor);
  gl.uniform3f(UWAT.uDeep,0.035,0.13,0.22);
  gl.uniform1f(UWAT.uTime,TT);
  gl.bindBuffer(gl.ARRAY_BUFFER,VBO_WATER);
  gl.enableVertexAttribArray(A_WAT);gl.vertexAttribPointer(A_WAT,3,gl.FLOAT,false,12,0);
  gl.drawArrays(gl.TRIANGLES,0,6);
}
function drawBB(buf,count,additive,round,tex){
  if(!count)return;
  gl.useProgram(P_BB);
  gl.uniformMatrix4fv(UBB.uMVP,false,MAT_VP);
  var v=MAT_V;
  gl.uniform3f(UBB.uR,v[0],v[4],v[8]);
  gl.uniform3f(UBB.uU,v[1],v[5],v[9]);
  gl.uniform1f(UBB.uSizeMul,1.0);
  gl.uniform1f(UBB.uRound,round?1:0);
  gl.uniform1f(UBB.uFlat,0);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex||TEX_CLOUD);
  gl.uniform1i(UBB.uTex,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.enableVertexAttribArray(A_BB.p);gl.vertexAttribPointer(A_BB.p,3,gl.FLOAT,false,44,0);
  gl.enableVertexAttribArray(A_BB.o);gl.vertexAttribPointer(A_BB.o,2,gl.FLOAT,false,44,12);
  gl.enableVertexAttribArray(A_BB.c);gl.vertexAttribPointer(A_BB.c,4,gl.FLOAT,false,44,20)
  gl.enableVertexAttribArray(A_BB.s);gl.vertexAttribPointer(A_BB.s,2,gl.FLOAT,false,44,36);
  gl.blendFunc(gl.ONE,additive?gl.ONE:gl.ONE_MINUS_SRC_ALPHA);
  gl.drawArrays(gl.TRIANGLES,0,count);
}
function drawPoints(){
  if(!CNT_PT)return;
  gl.useProgram(P_PT);
  gl.uniformMatrix4fv(UPT.uMVP,false,MAT_VP);
  gl.uniform1f(UPT.uPx,H/(2*Math.tan(FOV/2)));
  gl.uniform1f(UPT.uTime,TT);
  gl.bindBuffer(gl.ARRAY_BUFFER,VBO_PT);
  gl.enableVertexAttribArray(A_PT.p);gl.vertexAttribPointer(A_PT.p,3,gl.FLOAT,false,36,0);
  gl.enableVertexAttribArray(A_PT.c);gl.vertexAttribPointer(A_PT.c,4,gl.FLOAT,false,36,12);
  gl.enableVertexAttribArray(A_PT.s);gl.vertexAttribPointer(A_PT.s,1,gl.FLOAT,false,36,28);
  gl.enableVertexAttribArray(A_PT.h);gl.vertexAttribPointer(A_PT.h,1,gl.FLOAT,false,36,32);
  gl.blendFunc(gl.ONE,gl.ONE);
  gl.drawArrays(gl.POINTS,0,CNT_PT);
}
/* ================= loop ================= */
function renderScene(){
  gl.disable(gl.BLEND);
  gl.depthMask(true);
  gl.clearColor(SKY.fog[0],SKY.fog[1],SKY.fog[2],1);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.DEPTH_TEST);
  drawSky();
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  drawWater();
  drawMesh(VBO_WORLD,CNT_WORLD);
  drawMesh(VBO_AV,CNT_AV);
  drawMesh(VBO_BIRD,CNT_BIRD);
  if(P.prog>=1)drawMesh(VBO_BARQUE,CNT_BARQUE);
  gl.enable(gl.BLEND);
  gl.depthMask(false);
  if(!NOBB&&!NOCLD)drawBB(VBO_BB,CNT_BB,false,false,TEX_PUFF);
  if(!NOBB&&!NOGLOW)drawBB(VBO_GL,CNT_GL,true,true,TEX_PUFF);
  if(!NOBB&&!NOPTS)drawPoints();
  gl.depthMask(true);
  gl.disable(gl.BLEND);
}

var NOBB=location.search.indexOf('nobill')>=0;
var NOCLD=location.search.indexOf('nocloud')>=0;
var NOGLOW=location.search.indexOf('noglow')>=0;
var NOPTS=location.search.indexOf('nopts')>=0;
var TT=0,lastT=0,fpsAcc=0,fpsN=0,FPS=60,lastFpsT=0,frameMs=16,adaptT=0;
function fillMotes(){
  PTV.length=0;
  var col=[1.0,0.92,0.72];
  for(var bi=0;bi<BEACONS.length;bi++){
    var bb=BEACONS[bi];
    var sz=bb.lit?(5.5+Math.sin(TT*2.0+bi)*0.6):2.2;
    var al=bb.lit?0.95:0.5;
    PTV.push(bb.x,bb.y+2.9,bb.z,1.0,0.88,0.66,al,sz,bi*1.7);
  }
  for(var i=0;i<MOTES.length;i++){
    var m=MOTES[i];
    if(!m.alive)continue;
    PTV.push(m.x,m.y,m.z,col[0],col[1],col[2],1.0,m.sz,m.ph);
  }
  CNT_PT=PTV.length/9;
  if(!VBO_PT)VBO_PT=makeBuf(new Float32Array(PTV),gl.DYNAMIC_DRAW);
  else{gl.bindBuffer(gl.ARRAY_BUFFER,VBO_PT);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(PTV),gl.DYNAMIC_DRAW);}
}
function frame(now){
  var dt=Math.min(0.05,(now-lastT)/1000)||0.016;
  lastT=now;TT+=dt;
  if(P.started){
    var mv=readMove();
    updatePlayer(dt,mv);
    updateCam(dt);
    updateInteraction(dt,TT);
  }else{
    CAM.yaw+=dt*0.05;
    updateCam(dt);
  }
  auTick(TT);
  if(AU.wind){
    var sp=Math.hypot(P.vx,P.vz);
    AU.wind.gain.value=clamp(0.012+sp*0.0022,0,0.09)*(P.air?1.6:0.7);
    AU.windF.frequency.value=400+sp*22;
  }
  if(toastT>0){toastT-=dt;if(toastT<=0)el.toast.classList.remove('on');}
  updatePalette(P.prog,TT);
  /* camera matrices */
  m4persp(MAT_P,FOV,W/H,0.4,1400);
  m4look(MAT_V,CAM.x,CAM.y,CAM.z,CAM.lx,CAM.ly,CAM.lz,0,1,0);
  m4mul(MAT_VP,MAT_P,MAT_V);
  /* dynamic geo */
  addAvatar(TT,P);
  CNT_AV=AV.length/10;
  if(!VBO_AV)VBO_AV=makeBuf(new Float32Array(AV),gl.DYNAMIC_DRAW);
  else{gl.bindBuffer(gl.ARRAY_BUFFER,VBO_AV);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(AV),gl.DYNAMIC_DRAW);}
  addBirds(TT);
  CNT_BIRD=BIRD.length/10;
  if(!VBO_BIRD)VBO_BIRD=makeBuf(new Float32Array(BIRD),gl.DYNAMIC_DRAW);
  else{gl.bindBuffer(gl.ARRAY_BUFFER,VBO_BIRD);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(BIRD),gl.DYNAMIC_DRAW);}
  buildClouds(TT);CNT_BB=BBV.length/11;
  if(!VBO_BB)VBO_BB=makeBuf(new Float32Array(BBV),gl.DYNAMIC_DRAW);
  else{gl.bindBuffer(gl.ARRAY_BUFFER,VBO_BB);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(BBV),gl.DYNAMIC_DRAW);}
  buildGlows(TT);CNT_GL=GLV.length/11;
  if(!VBO_GL)VBO_GL=makeBuf(new Float32Array(GLV),gl.DYNAMIC_DRAW);
  else{gl.bindBuffer(gl.ARRAY_BUFFER,VBO_GL);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(GLV),gl.DYNAMIC_DRAW);}
  fillMotes();
  renderScene();
  /* fps */
  fpsAcc+=dt;fpsN++;
  if(now-lastFpsT>500){
    FPS=fpsN/fpsAcc;fpsAcc=0;fpsN=0;lastFpsT=now;
    if(el.dbg.classList.contains('on')){
      el.dbg.textContent='fps '+FPS.toFixed(0)+'\nscale '+RSCALE.toFixed(2)+'\ntri '+Math.round((CNT_WORLD+CNT_AV+CNT_BIRD)/3)+'\nbuf '+(W)+'x'+H+'\nprog '+P.prog.toFixed(2);
    }
    adapt(now);
  }
  if(window.__fajr){window.__fajr.fps=FPS;window.__fajr.frames++;}
  requestAnimationFrame(frame);
}
function adapt(now){
  adaptT++;
  if(adaptT<6)return;
  if(FPS<42&&RSCALE>0.62){RSCALE=Math.max(0.62,RSCALE-0.12);resize();m4persp(MAT_P,0.88,W/H,0.4,1400);m4look(MAT_V,CAM.x,CAM.y,CAM.z,CAM.lx,CAM.ly,CAM.lz,0,1,0);m4mul(MAT_VP,MAT_P,MAT_V);renderScene();adaptT=0;}
  else if(FPS>57&&RSCALE<1){RSCALE=Math.min(1,RSCALE+0.06);resize();m4persp(MAT_P,0.88,W/H,0.4,1400);m4look(MAT_V,CAM.x,CAM.y,CAM.z,CAM.lx,CAM.ly,CAM.lz,0,1,0);m4mul(MAT_VP,MAT_P,MAT_V);renderScene();adaptT=0;}
}
/* ================= init ================= */
function init(){
  resize();
  decorate();
  VBO_WORLD=makeBuf(new Float32Array(GW));
  CNT_WORLD=GW.length/10;
  buildBarque();
  initMotes();initBirds();initPuffs();
  loadGame();
  var b0=BEACONS[0];
  var outA=Math.PI;
  P.x=b0.x+Math.sin(outA)*ISL[0].r*0.55;P.z=b0.z+Math.cos(outA)*ISL[0].r*0.80;
  P.y=(surfaceAt(P.x,P.z)||ISL[0].y);
  P.yaw=outA;
  CAM.yaw=outA;CAM.pitch=-0.02;
  CAM.x=P.x-Math.sin(CAM.yaw)*11;CAM.y=P.y+2.6;CAM.z=P.z-Math.cos(CAM.yaw)*11;
  CAM.lx=P.x;CAM.ly=P.y+1.95;CAM.lz=P.z;
  VBO_SKY=makeBuf(new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]));
  var S=2600;
  VBO_WATER=makeBuf(new Float32Array([
    -S,WATER_Y,-S,  S,WATER_Y,-S,  S,WATER_Y,S,
    -S,WATER_Y,-S,  S,WATER_Y,S,   -S,WATER_Y,S]));
  updateHud();
  document.getElementById('start').addEventListener('click',function(){
    el.title.style.opacity='0';
    setTimeout(function(){el.title.style.display='none';},650);
    el.hud.classList.add('on');
    P.started=true;auInit();auChord(196);toast('طِر ناحية المنارة',2600);
  });
  if(location.search.indexOf('debug')>=0)el.dbg.classList.add('on');
  lastT=performance.now();lastFpsT=lastT;frame(lastT);
}
window.__fajr={fps:0,frames:0,ready:false,
  start:function(){document.getElementById('start').click();},
  view:function(n){
    var b=BEACONS[Math.min(n||0,BEACONS.length-1)];
    var is=b.is;
    P.x=b.x+Math.cos(1.2)*14;P.z=b.z+Math.sin(1.2)*14;P.y=(surfaceAt(P.x,P.z)||is.y);
    P.yaw=Math.atan2(b.x-P.x,b.z-P.z);P.vx=0;P.vz=0;P.vy=0;
    CAM.yaw=P.yaw;CAM.pitch=-0.02;
    CAM.x=P.x-Math.sin(CAM.yaw)*11;CAM.y=P.y+4.2;CAM.z=P.z-Math.cos(CAM.yaw)*11;
    CAM.lx=P.x;CAM.ly=P.y+1.95;CAM.lz=P.z;
  },
  fly:function(x,y,z,yaw,pitch){
    P.x=x;P.y=y;P.z=z;P.air=true;P.vy=0;P.vx=0;P.vz=0;
    CAM.x=x-Math.sin(yaw)*11;CAM.y=y+3.2;CAM.z=z-Math.cos(yaw)*11;
    CAM.lx=x;CAM.ly=y+1.2;CAM.lz=z;CAM.yaw=yaw;CAM.pitch=pitch===undefined?-0.05:pitch;
  },
  prog:function(p){P.prog=p;for(var i=0;i<BEACONS.length;i++)BEACONS[i].lit=(i/Math.max(1,BEACONS.length))<p;},
  pos:P,cam:CAM,avbox:function(){var mnx=1e9,mxx=-1e9,mny=1e9,mxy=-1e9,mnz=1e9,mxz=-1e9;for(var i=0;i<AV.length;i+=9){var x=AV[i],y=AV[i+1],z=AV[i+2];if(x<mnx)mnx=x;if(x>mxx)mxx=x;if(y<mny)mny=y;if(y>mxy)mxy=y;if(z<mnz)mnz=z;if(z>mxz)mxz=z;}return {mn:[mnx,mny,mnz],mx:[mxx,mxy,mxz],n:AV.length/9};},beacons:BEACONS,glv:function(){var o=[];for(var i=0;i<GLV.length;i+=66){o.push([Math.round(GLV[i]*10)/10,Math.round(GLV[i+1]*10)/10,Math.round(GLV[i+2]*10)/10,GLV[i+3],GLV[i+4],GLV[i+5].toFixed(2),GLV[i+8].toFixed(2)]);}return o;},
  isl:ISL,capture:function(){return cv.toDataURL('image/png');},
  diag:function(){
    var o={};
    o.skyLink=gl.getProgramParameter(P_SKY,gl.LINK_STATUS);
    o.meshLink=gl.getProgramParameter(P_MESH,gl.LINK_STATUS);
    o.uZen=!!USKY.uZen;o.uHor=!!USKY.uHor;o.uF=!!USKY.uF;o.aSky=A_SKY;
    o.vp=Array.from(MAT_VP).map(function(v){return Math.round(v*1000)/1000;});
    o.view=Array.from(MAT_V).map(function(v){return Math.round(v*1000)/1000;});
    o.sky={zen:SKY.zen,hor:SKY.hor,sun:SKY.sunDir};
    o.cnt={world:CNT_WORLD,av:CNT_AV,bird:CNT_BIRD,bb:CNT_BB,gl:CNT_GL,pt:CNT_PT};
    o.err=gl.getError();
    return o;
  }};

init();
window.__fajr.ready=true;
</script>
</body>
</html>
