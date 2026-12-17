/* ================= state ================= */
var P={x:0,y:0,z:0,vx:0,vy:0,vz:0,yaw:0,air:false,light:1,motes:0,walkPh:0,flyHold:false,prog:0,started:false,ended:false};
var CAM={yaw:0,pitch:-0.06,dist:11.0,x:0,y:0,z:0,lx:0,ly:0,lz:0};
var GLV=[],VBO_GL,CNT_GL=0;
var SKY={zen:[0,0,0],hor:[0,0,0],sun:[0,0,0],sunDir:[0,0,0],cldLit:[0,0,0],cldSh:[0,0,0],fog:[0,0,0],stars:0};
function mixc(a,b,t){return [lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];}
var PAL={
  zen0:C('#3f7cc6'),zen1:C('#7d5fa8'),
  hor0:C('#e2eef6'),hor1:C('#ffc98a'),
  sun0:C('#fff8ea'),sun1:C('#ffd39a'),
  cl0:C('#ffffff'),cl1:C('#fff1da'),
  cs0:C('#a9c2dc'),cs1:C('#d7b6c2')
};
function updatePalette(p,time){
  SKY.zen=mixc(PAL.zen0,PAL.zen1,p);
  SKY.hor=mixc(PAL.hor0,PAL.hor1,p);
  SKY.sun=mixc(PAL.sun0,PAL.sun1,p);
  SKY.cldLit=mixc(PAL.cl0,PAL.cl1,p);
  SKY.cldSh=mixc(PAL.cs0,PAL.cs1,p);
  SKY.fog=[SKY.hor[0]*0.96,SKY.hor[1]*0.97,SKY.hor[2]*0.99];
  var el=lerp(0.46,0.16,p);
  var az=lerp(-1.15,-0.35,p);
  SKY.sunDir=[Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)];
  SKY.stars=clamp(0.9-p*1.6,0,0.9);
}
/* ================= billboards ================= */
var PUFFS=[];
function initPuffs(){
  var rng=rndF(21.4);
  for(var i=0;i<ISL.length;i++){
    var is=ISL[i];
    for(var k=0;k<9;k++){
      var a=rng()*Math.PI*2,r=is.r*(1.05+rng()*1.3);
      PUFFS.push({x:is.x+Math.cos(a)*r,y:is.y-22+rng()*30,z:is.z+Math.sin(a)*r,
        s:26+rng()*30,ph:rng()*6.28,al:0.55+rng()*0.3});
    }
  }
  for(var j=0;j<44;j++){
    var a2=rng()*Math.PI*2,r2=60+rng()*220;
    PUFFS.push({x:Math.cos(a2)*r2,y:-10+rng()*70,z:80+Math.sin(a2)*r2+Math.floor(rng()*4)*80,
      s:48+rng()*54,ph:rng()*6.28,al:0.42+rng()*0.28});
  }
  for(var f=0;f<30;f++){
    var a3=rng()*Math.PI*2,r3=320+rng()*260;
    PUFFS.push({x:Math.cos(a3)*r3,y:-20+rng()*90,z:120+Math.sin(a3)*r3,s:110+rng()*110,ph:rng()*6.28,al:0.34+rng()*0.26});
  }
}
function addQuad(arr,x,y,z,rx,ry,cr,cg,cb,al){
  /* rx,ry are half extents in world units along cam right/up */
  arr.push(x,y,z,-rx,-ry,cr,cg,cb,al,rx,ry);
  arr.push(x,y,z, rx,-ry,cr,cg,cb,al,rx,ry);
  arr.push(x,y,z, rx, ry,cr,cg,cb,al,rx,ry);
  arr.push(x,y,z,-rx,-ry,cr,cg,cb,al,rx,ry);
  arr.push(x,y,z, rx, ry,cr,cg,cb,al,rx,ry);
  arr.push(x,y,z,-rx, ry,cr,cg,cb,al,rx,ry);
}
var CLOUDLIST=[];
function buildClouds(t){
  BBV.length=0;CLOUDLIST.length=0;
  var cxp=CAM.lx,cyp=CAM.ly,czp=CAM.lz;
  for(var i=0;i<PUFFS.length;i++){
    var q=PUFFS[i];
    var dx=q.x-cxp,dy=q.y-cyp,dz=q.z-czp;
    var d2=dx*dx+dy*dy+dz*dz;
    if(d2>760*760||d2<70*70)continue;
    CLOUDLIST.push({q:q,d:d2});
  }
  CLOUDLIST.sort(function(a,b){return b.d-a.d;});
  for(var k=0;k<CLOUDLIST.length;k++){
    var e=CLOUDLIST[k],q2=e.q;
    var d=Math.sqrt(e.d);
    var fade=clamp((760-d)/260,0,1)*clamp((d-70)/170,0,1);
    var bob=Math.sin(t*0.15+q2.ph)*1.8;
    var drift=Math.sin(t*0.03+q2.ph)*4;
    addQuad(BBV,q2.x+drift,q2.y+bob,q2.z+Math.cos(t*0.025+q2.ph)*4,q2.s,q2.s*0.78,
      SKY.cldLit[0],SKY.cldLit[1],SKY.cldLit[2],q2.al*fade*0.82);
  }
}
function buildGlows(t){
  GLV.length=0;
  for(var i=0;i<BEACONS.length;i++){
    var b=BEACONS[i];
    if(!b.lit)continue;
    var pulse=0.55+0.45*Math.sin(t*1.4+i*1.7);
    var dc=Math.hypot(CAM.x-b.x,CAM.z-b.z);
    if(dc<30)continue;
    var df=Math.min(1,Math.max(0.15,(dc-30)/70));
    addQuad(GLV,b.x,b.y+46,b.z,1.5,52,1.0,0.86,0.55,(0.05+pulse*0.03)*df);
    addQuad(GLV,b.x,b.y+46,b.z,4.5,52,1.0,0.78,0.45,(0.03+pulse*0.02)*df);
  }
  var lg=0.5+0.12*Math.sin(t*3.1);
  addQuad(GLV,P.x+Math.sin(P.yaw)*0.35,P.y+0.85,P.z+Math.cos(P.yaw)*0.35,0.26,0.26,1.0,0.9,0.7,lg*0.45);
}
/* ================= physics ================= */
var GRAV=15.0,LIFT=30.0,FLYSPD=26.0,WALKSPD=9.5;
function surfaceAt(x,z){
  for(var i=0;i<ISL.length;i++){
    var h=islH(ISL[i],x,z);
    if(h!==null)return h;
  }
  return null;
}
function updatePlayer(dt,mv){
  var f=[Math.sin(CAM.yaw),0,Math.cos(CAM.yaw)];
  var r=[Math.cos(CAM.yaw),0,-Math.sin(CAM.yaw)];
  var wx=f[0]*mv.y+r[0]*mv.x, wz=f[2]*mv.y+r[2]*mv.x;
  var len=Math.hypot(wx,wz);
  if(len>1){wx/=len;wz/=len;len=1;}
  var h=surfaceAt(P.x,P.z);
  var onGround=(h!==null&&P.y<=h+0.35&&P.vy<=0.5);
  P.air=!onGround;
  if(onGround){
    P.y=h;
    P.vy=0;
    P.vx=lerp(P.vx,wx*WALKSPD,1-Math.pow(0.0008,dt));
    P.vz=lerp(P.vz,wz*WALKSPD,1-Math.pow(0.0008,dt));
    P.light=Math.min(1,P.light+0.34*dt);
    if(len>0.05)P.walkPh+=dt*9.5*len;
  }else{
    var spd=P.flyHold&&P.light>0.01?FLYSPD:FLYSPD*0.75;
    P.vx=lerp(P.vx,wx*spd,1-Math.pow(0.02,dt));
    P.vz=lerp(P.vz,wz*spd,1-Math.pow(0.02,dt));
    var lift=P.flyHold&&P.light>0.01;
    if(lift){P.vy+=LIFT*dt;P.light=Math.max(0,P.light-0.30*dt);}
    P.vy-=GRAV*dt;
    if(P.vy<-26)P.vy=-26;
    if(P.y<-6&&!P.resp){
      P.resp=true;
      var bi=0,bd=1e9;
      for(var ii=0;ii<ISL.length;ii++){
        var dd=(ISL[ii].x-P.x)*(ISL[ii].x-P.x)+(ISL[ii].z-P.z)*(ISL[ii].z-P.z);
        if(dd<bd){bd=dd;bi=ii;}
      }
      P.x=ISL[bi].x;P.z=ISL[bi].z;P.y=ISL[bi].y+3.0;P.vx=0;P.vy=0;P.vz=0;
      if(typeof toast==='function')toast('الريح رجّعتك للجزيرة',2600);
      setTimeout(function(){P.resp=false;},1200);
    }
    if(lift&&len<0.1)P.vz+=Math.cos(CAM.yaw)*6*dt,P.vx+=Math.sin(CAM.yaw)*6*dt;
  }
  P.x+=P.vx*dt;P.y+=P.vy*dt;P.z+=P.vz*dt;
  var sp=Math.hypot(P.vx,P.vz);
  if(sp>0.6){
    var want=Math.atan2(P.vx,P.vz);
    var d=want-P.yaw;
    while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;
    P.yaw+=d*Math.min(1,dt*7);
  }
  if(P.y<-140){P.y=-140;P.vy=0;}
}
/* ================= camera ================= */
function updateCam(dt){
  var pivotY=P.y+1.95;
  var cp=Math.cos(CAM.pitch);
  var dx=Math.sin(CAM.yaw)*cp,dy=Math.sin(CAM.pitch),dz=Math.cos(CAM.yaw)*cp;
  var wantx=P.x-dx*CAM.dist,wanty=pivotY-dy*CAM.dist,wantz=P.z-dz*CAM.dist;
  var gh=surfaceAt(wantx,wantz);
  if(gh!==null&&wanty<gh+1.6)wanty=gh+1.6;
  var k=1-Math.pow(0.0006,dt);
  CAM.x=lerp(CAM.x,wantx,k);CAM.y=lerp(CAM.y,wanty,k);CAM.z=lerp(CAM.z,wantz,k);
  CAM.lx=lerp(CAM.lx,P.x+dx*8,k);CAM.ly=lerp(CAM.ly,pivotY+dy*8,k);CAM.lz=lerp(CAM.lz,P.z+dz*8,k);
  var sp=Math.hypot(P.vx,P.vz);
  CAM.dist=lerp(CAM.dist,11.0+clamp(sp*0.18,0,3.4),1-Math.pow(0.2,dt));
}
