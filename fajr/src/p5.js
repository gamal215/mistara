/* ================= avatar ================= */
var CLOAK=C('#5560c4'),CLOAK2=C('#8590e8'),ROBE=C('#f7f0e0'),ROBE2=C('#e2d6bd'),
    SKIN=C('#e0ab7d'),HAIR=C('#3a2b2c'),TRIM=C('#f0cd7a'),GLOWC=C('#ffe0a0'),
    EYEC=C('#2b2230'),CLOAK3=C('#3c46a8');
function addAvatar(t,st){
  AV.length=0;
  var px=st.x,py=st.y,pz=st.z,yaw=st.yaw;
  var air=st.air?1:0;
  var my=rotY(yaw);
  var lean=air?0.30:0.06;
  var bodyM=mm3(my,rotX(lean));
  var bob=(1-air)*Math.sin(st.walkPh*2)*0.045;
  var base=py+bob;
  /* legs: tapered cylinders */
  var sw=Math.sin(st.walkPh)*0.55*(1-air);
  var legM1=mm3(my,rotX(air?-0.35:sw));
  var legM2=mm3(my,rotX(air?-0.15:-sw));
  cylG(AV,legM1,px,base+0.40,pz,0.075,0.095,0.62,7,ROBE2,0,false);
  cylG(AV,legM2,px,base+0.40,pz,0.075,0.095,0.62,7,ROBE2,0,false);
  /* feet */
  boxG(AV,my,px,base+0.06,pz,0.13,0.10,0.24,CLOAK3,0,true);
  /* torso: tapered barrel + shoulders */
  cylG(AV,bodyM,px,base+1.00,pz,0.205,0.245,0.58,10,ROBE,0,true);
  sphG(AV,bodyM,px,base+1.28,pz,0.255,0.17,0.215,10,4,ROBE,0,-0.2,1);
  /* belt */
  cylG(AV,bodyM,px,base+0.76,pz,0.225,0.215,0.09,10,TRIM,0.30,false);
  /* neck */
  cylG(AV,bodyM,px,base+1.36,pz,0.062,0.062,0.10,6,SKIN,0,false);
  /* head: sphere */
  var hm=mm3(bodyM,rotX(air?-0.10:0));
  sphG(AV,hm,px,base+1.53,pz,0.155,0.175,0.155,10,7,SKIN,0);
  /* hair cap + back */
  sphG(AV,hm,px,base+1.545,pz-0.012,0.168,0.186,0.168,10,5,HAIR,0,0.16,1);
  sphG(AV,hm,px,base+1.515,pz-0.010,0.164,0.178,0.164,8,3,HAIR,0,-0.55,0.18);
  /* eyes + brow line */
  sphG(AV,hm,px-0.058*Math.cos(yaw),base+1.535,pz+0.058*Math.sin(yaw)+0.135*Math.cos(yaw),0.024,0.030,0.020,5,3,EYEC,0);
  sphG(AV,hm,px+0.058*Math.cos(yaw),base+1.535,pz-0.058*Math.sin(yaw)+0.135*Math.cos(yaw),0.024,0.030,0.020,5,3,EYEC,0);
  /* arms: tapered cylinders */
  var armA=air?-0.9:Math.sin(st.walkPh)*0.4*(1-air);
  var a1m=mm3(my,rotZ(-0.10)),a2m=mm3(my,rotZ(0.10));
  cylG(AV,mm3(a1m,rotX(armA)),px+0.245*Math.cos(yaw),base+1.06,pz-0.245*Math.sin(yaw),0.052,0.072,0.52,7,ROBE,0,true);
  cylG(AV,mm3(a2m,rotX(air?0.5:armA)),px-0.245*Math.cos(yaw),base+1.06,pz+0.245*Math.sin(yaw),0.052,0.072,0.52,7,ROBE,0,true);
  /* lantern */
  var lx=px+Math.sin(yaw)*0.36, lz=pz+Math.cos(yaw)*0.36;
  cylG(AV,my,lx,base+0.80,lz,0.085,0.085,0.18,6,GLOWC,0.85,true);
  /* cape: curved animated sheet */
  var cols=5,rows=8,grid=[];
  for(var r=0;r<=rows;r++){
    var row=[];
    for(var c2=0;c2<=cols;c2++){
      var u=c2/cols-0.5,v=r/rows;
      var wave=Math.sin(v*3.4+t*2.6+u*3.0)*0.10*v*(1+air*1.6);
      var x=u*(0.34+v*(0.24-air*0.06));
      var y=1.48-v*(1.26-air*0.20)+air*(v*v*0.30);
      var z=-0.15-v*(air?1.20:0.26)-v*v*(air?0.45:0.10)+wave*0.55;
      row.push(tp(bodyM,px,base,pz,x+Math.sin(t*1.5)*0.02*v,y,z+wave*0.30));
    }
    grid.push(row);
  }
  for(var r2=0;r2<rows;r2++)for(var c3=0;c3<cols;c3++){
    var cl=(r2===rows-1)?TRIM:(r2<2?CLOAK2:(r2<4?CLOAK:CLOAK3));
    var gl=(r2===rows-1)?0.20:0.04;
    quadG(AV,grid[r2][c3],grid[r2][c3+1],grid[r2+1][c3+1],grid[r2+1][c3],cl,gl,0.92+0.12*Math.sin(c3*1.7+r2));
  }
}
/* ================= sky barque ================= */
function buildBarque(){
  var g=[],is=ISL[ISL.length-1];
  var bx=is.x+4,by=is.y+58,bz=is.z+34;
  var seg=12;
  for(var i=0;i<seg;i++){
    var t0=i/seg,t1=(i+1)/seg;
    var a0=(t0-0.5)*Math.PI*0.92,a1=(t1-0.5)*Math.PI*0.92;
    var p0=[bx+Math.sin(a0)*15,by+Math.cos(a0)*3.2-3.0,bz];
    var p1=[bx+Math.sin(a1)*15,by+Math.cos(a1)*3.2-3.0,bz];
    var p0b=[p0[0],p0[1]-1.5,p0[2]+1.6],p1b=[p1[0],p1[1]-1.5,p1[2]+1.6];
    quadG(g,p0,p1,p1b,p0b,COL.gold,0.55,1.0);
    var p0c=[p0[0],p0[1],p0[2]-1.6],p1c=[p1[0],p1[1],p1[2]-1.6];
    quadG(g,p0c,p1c,[p1[0],p1[1]-1.5,p1[2]-1.6],[p0[0],p0[1]-1.5,p0[2]-1.6],COL.gold2,0.4,0.95);
  }
  cylG(g,_rm,bx,by+6,bz,0.5,0.35,14,6,COL.stone3,0.3,false);
  var sail=[[bx-6,by+13,bz],[bx+6,by+13,bz],[bx+5,by+2.5,bz],[bx-5,by+2.5,bz]];
  quadG(g,sail[0],sail[1],sail[2],sail[3],COL.stone3,0.75,1.15);
  cylG(g,_rm,bx,by+0.2,bz,2.2,1.6,1.0,10,COL.stone,0.2,true);
  CNT_BARQUE=g.length/10;VBO_BARQUE=makeBuf(new Float32Array(g));
}
/* ================= motes / birds ================= */
var MOTES=[],BIRDS=[];
function initMotes(){
  var rng=rndF(9.7);
  for(var i=0;i<ISL.length;i++){
    var is=ISL[i],n=5+Math.floor(rng()*2);
    for(var k=0;k<n;k++){
      var a=rng()*Math.PI*2,r=is.r*(0.2+rng()*0.75);
      var x=is.x+Math.cos(a)*r,z=is.z+Math.sin(a)*r;
      var h=islH(is,x,z)||is.y;
      MOTES.push({x:x,y:h+1.4+rng()*3.2,z:z,ph:rng()*6.28,alive:true,sz:0.55+rng()*0.35});
    }
  }
  for(var j=0;j<10;j++){
    var a2=rng()*Math.PI*2,r2=18+rng()*40;
    MOTES.push({x:Math.cos(a2)*r2,y:8+rng()*40,z:40+Math.sin(a2)*r2+Math.floor(rng()*4)*80,ph:rng()*6.28,alive:true,sz:0.5+rng()*0.3});
  }
}
function initBirds(){
  var rng=rndF(3.3);
  for(var i=0;i<18;i++){
    var is=ISL[Math.floor(rng()*ISL.length)];
    BIRDS.push({cx:is.x,cy:is.y+10+rng()*26,cz:is.z,r:26+rng()*40,sp:(0.08+rng()*0.12)*(rng()>0.5?1:-1),ph:rng()*6.28,sc:0.9+rng()*0.9});
  }
}
function addBirds(t){
  BIRD.length=0;
  for(var i=0;i<BIRDS.length;i++){
    var b=BIRDS[i],a=b.ph+t*b.sp;
    var x=b.cx+Math.cos(a)*b.r,z=b.cz+Math.sin(a)*b.r,y=b.cy+Math.sin(a*2.1)*2.4;
    var flap=Math.sin(t*5.5+b.ph)*0.55;
    var s=b.sc*1.5;
    var dirx=-Math.sin(a)*(b.sp>0?1:-1),dirz=Math.cos(a)*(b.sp>0?1:-1);
    var nx=-dirz,nz=dirx;
    var w=s*0.9;
    var p0=[x+dirx*s*0.6,y,z+dirz*s*0.6];
    var p1=[x-nx*w,y+flap*s*0.5,z-nz*w];
    var p2=[x-dirx*s*0.5,y,z-dirz*s*0.5];
    var p3=[x+nx*w,y+flap*s*0.5,z+nz*w];
    var cl=COL.dark;
    triG(BIRD,p0,p1,p2,cl,0,0.9);
    triG(BIRD,p0,p2,p3,cl,0,0.9);
  }
}
