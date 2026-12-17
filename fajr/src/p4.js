/* ================= world assembly ================= */
var BEACONS=[];
function beaconAt(is,rng){
  var bx=is.x+Math.sin(is.seed)*4, bz=is.z+Math.cos(is.seed)*3;
  var by=islH(is,bx,bz)||is.y;
  BEACONS.push({x:bx,y:by,z:bz,lit:false,is:is,pulse:0});
  return {x:bx,y:by,z:bz};
}
function beaconModel(g,x,y,z,rng){
  cylG(g,_rm,x,y-0.55,z,5.4,5.8,0.9,14,COL.stone2,0,true);
  cylG(g,_rm,x,y+0.05,z,3.9,3.4,0.6,14,COL.stone,0,true);
  for(var i=0;i<4;i++){
    var a=i/4*Math.PI*2+0.45;
    column(g,x+Math.cos(a)*6.4,y,z+Math.sin(a)*6.4,5.2,0.6,rng);
  }
  cylG(g,_rm,x,y+0.85,z,1.7,1.0,1.3,10,COL.stone3,0,false);
  cylG(g,_rm,x,y+1.6,z,1.05,1.25,0.55,10,COL.gold,0.8,true);
  cylG(g,_rm,x,y+2.2,z,0.62,0.10,1.1,8,COL.gold2,1.0,false);
}
function rockPile(g,x,y,z,rng,n){
  for(var i=0;i<n;i++){
    var a=rng()*Math.PI*2,d=rng()*1.8,s=0.5+rng()*1.4;
    var px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d,py=y+s*0.25;
    boxG(g,rotY(rng()*3),px,py,pz,s,s*0.8,s*0.9,i%2?COL.rockB:COL.rockA,0,true);
  }
}
function archG(g,x,y,z,ang,rng){
  var m=rotY(ang),w=3.0,h=5.0;
  var l=tp(m,x,y,z,-w,0,0),r=tp(m,x,y,z,w,0,0);
  cylG(g,_rm,l[0],l[1]+h/2,l[2],0.55,0.48,h,8,COL.stone2,0,false);
  cylG(g,_rm,r[0],r[1]+h/2,r[2],0.55,0.48,h,8,COL.stone2,0,false);
  boxG(g,m,x,y+h+0.4,z,w*2+1.4,0.9,1.0,COL.stone,0,true);
  cylG(g,_rm,x,y+h+0.05,z,0.3,0.3,0.7,6,COL.gold,0.6,true);
}
function templeG(g,is,rng){
  var y=is.y;
  for(var i=0;i<3;i++) boxG(g,_rm,is.x,y+0.2+i*0.55,is.z+14-i*2.2,26-i*4,0.55,15-i*2.6,COL.stone2,0,true);
  var ty=y+1.9;
  for(var r=0;r<2;r++)for(var c=0;c<5;c++){
    var px=is.x-10+c*5,pz=is.z+8+r*6.5;
    column(g,px,ty,pz,6.2-r*0.4,0.62,rng);
  }
  boxG(g,_rm,is.x,ty+6.4,is.z+11,26,1.0,15,COL.stone,0,true);
  cylG(g,_rm,is.x,ty+0.8,is.z+11,2.4,2.0,1.6,12,COL.stone3,0,true);
  cylG(g,_rm,is.x,ty+1.8,is.z+11,1.1,0.8,0.8,10,COL.gold,0.9,true);
  obelisk(g,is.x-13,y+1.9,is.z+4,7,0.9,rng);
  obelisk(g,is.x+13,y+1.9,is.z+4,7,0.9,rng);
}
function decorate(){
  for(var i=0;i<ISL.length;i++){
    var is=ISL[i],rng=rndF(is.seed*17.3+3);
    buildIsland(is);
    var b=beaconAt(is,rng);
    beaconModel(GW,b.x,b.y,b.z,rng);
    var clear=function(x,z,rr){return Math.hypot(x-b.x,z-b.z)>rr;};
    var nPalm=4+(i%2)*2;
    for(var p=0;p<nPalm;p++){
      var a=(p/nPalm)*Math.PI*2+is.seed,r=is.r*(0.62+rng()*0.22);
      var px=is.x+Math.cos(a)*r,pz=is.z+Math.sin(a)*r,py=islH(is,px,pz);
      if(py===null||!clear(px,pz,12))continue;
      palm(GW,px,py,pz,6.5+rng()*3.5,rng,rng()>0.5?1:-1);
    }
    for(var c=0;c<(i===0?0:2);c++){
      var ca=is.seed*1.7+c*Math.PI*0.9+0.6;
      var cx=b.x+Math.cos(ca)*19,cz=b.z+Math.sin(ca)*19;
      var cy=islH(is,cx,cz);if(cy===null)continue;
      column(GW,cx,cy,cz,4.6+rng()*1.6,0.55,rng);
    }
    var oa=rng()*Math.PI*2;
    var ox=is.x+Math.cos(oa)*is.r*0.42,oz=is.z+Math.sin(oa)*is.r*0.42,oy=islH(is,ox,oz);
    if(oy!==null&&clear(ox,oz,13))obelisk(GW,ox,oy,oz,6+rng()*3,0.85,rng);
    var ra=rng()*Math.PI*2,rr4=is.r*(0.72+rng()*0.15);
    var rx=is.x+Math.cos(ra)*rr4,rz=is.z+Math.sin(ra)*rr4,ry=islH(is,rx,rz);
    if(ry!==null)rockPile(GW,rx,ry,rz,rng,3);
    for(var rp2=0;rp2<3;rp2++){
      var ra2=rng()*Math.PI*2,rr5=is.r*(0.35+rng()*0.5);
      var rx2=is.x+Math.cos(ra2)*rr5,rz2=is.z+Math.sin(ra2)*rr5,ry2=islH(is,rx2,rz2);
      if(ry2!==null&&clear(rx2,rz2,9))rockPile(GW,rx2,ry2,rz2,rng,2);
    }
    for(var w=0;w<2;w++){
      var wa=rng()*Math.PI*2,wr=is.r*(0.4+rng()*0.4);
      var wx=is.x+Math.cos(wa)*wr,wz=is.z+Math.sin(wa)*wr,wy=islH(is,wx,wz);
      if(wy===null||!clear(wx,wz,10))continue;
      var wm=rotY(rng()*3.14),nSeg=3+Math.floor(rng()*3);
      for(var sg=0;sg<nSeg;sg++){
        var off=(sg-nSeg/2)*1.1;
        var p=tp(wm,wx,wy,wz,off,0,0);
        boxG(GW,wm,p[0],p[1]+(0.35+rng()*0.5),p[2],1.0,0.7+rng()*0.8,0.55,COL.stone2,0,true);
      }
    }
    var pa=is.seed*1.9, pr=is.r*0.92;
    for(var pseg=0;pseg<14;pseg++){
      var t0=pseg/14,t1=(pseg+1)/14;
      var x0=b.x+Math.cos(pa)*(pr*(1-t0)),z0=b.z+Math.sin(pa)*(pr*(1-t0));
      var x1=b.x+Math.cos(pa)*(pr*(1-t1)),z1=b.z+Math.sin(pa)*(pr*(1-t1));
      var y0=islH(is,x0,z0),y1=islH(is,x1,z1);
      if(y0===null||y1===null)continue;
      var wd=1.6;
      var nx=Math.cos(pa+Math.PI/2)*wd,nz=Math.sin(pa+Math.PI/2)*wd;
      quadG(GW,[x0-nx,y0+0.05,z0-nz],[x0+nx,y0+0.05,z0+nz],[x1+nx,y1+0.05,z1+nz],[x1-nx,y1+0.05,z1-nz],COL.sand2,0,1.0);
    }
    if(i>0&&i<ISL.length-1){
      var aa=rng()*Math.PI*2,ax=is.x+Math.cos(aa)*is.r*0.3,az=is.z+Math.sin(aa)*is.r*0.3,ay=islH(is,ax,az);
      if(ay!==null&&clear(ax,az,14))archG(GW,ax,ay,az,rng()*3,rng);
    }
    for(var t=0;t<260;t++){
      var ga=rng()*Math.PI*2,gr=is.r*Math.sqrt(rng())*0.94;
      var gx=is.x+Math.cos(ga)*gr,gz=is.z+Math.sin(ga)*gr,gy=islH(is,gx,gz);
      if(gy===null)continue;
      if(Math.hypot(gx-b.x,gz-b.z)<7)continue;
      grassTuft(GW,gx,gy,gz,rng);
    }
    for(var fl=0;fl<18;fl++){
      var fa2=rng()*Math.PI*2,fr2=is.r*Math.sqrt(rng())*0.9;
      var fx2=is.x+Math.cos(fa2)*fr2,fz2=is.z+Math.sin(fa2)*fr2,fy2=islH(is,fx2,fz2);
      if(fy2===null)continue;
      if(Math.hypot(fx2-b.x,fz2-b.z)<6)continue;
      var fc=[COL.gold2,[1,0.86,0.9],[0.95,0.95,1]][fl%3],fs2=0.07+rng()*0.06;
      triG(GW,[fx2-fs2,fy2+0.10,fz2],[fx2+fs2,fy2+0.10,fz2],[fx2,fy2+0.22,fz2],fc,0.12,1.1);
    }
    for(var fr=0;fr<6;fr++){
      var fa3=rng()*Math.PI*2,fd=is.r*(1.15+rng()*0.5),fh=is.y-6-rng()*18;
      var fx=is.x+Math.cos(fa3)*fd,fz=is.z+Math.sin(fa3)*fd,fs=1.0+rng()*2.2;
      cylG(GW,rotY(rng()*3),fx,fh,fz,fs,0.1,fs*2.0,5,fr%2?COL.rockB:COL.rockA,0,true);
    }
    if(i===ISL.length-1)templeG(GW,is,rng);
  }
}
/* ================= buffers ================= */
function makeBuf(data,usage){
  var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);
  gl.bufferData(gl.ARRAY_BUFFER,data,usage||gl.STATIC_DRAW);return b;
}
var VBO_WORLD,VBO_AV,VBO_BB,VBO_PT,VBO_BIRD,VBO_BARQUE,VBO_SKY,VBO_WATER,VBO_GL;
var WATER_Y=-74;
var CNT_WORLD=0,CNT_AV=0,CNT_BB=0,CNT_PT=0,CNT_BIRD=0,CNT_BARQUE=0;
var AV=[],BBV=[],PTV=[],BIRD=[];
