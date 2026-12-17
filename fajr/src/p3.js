/* ================= noise / textures ================= */
function rndF(seed){var s=(seed*9301+49297)%233280;return function(){s=(s*9301+49297)%233280;return s/233280;};}
function hash2(x,y){var n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n);}
function vnoise(x,y){
  var xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi;
  var u=smooth(xf),v=smooth(yf);
  var a=hash2(xi,yi),b=hash2(xi+1,yi),c=hash2(xi,yi+1),d=hash2(xi+1,yi+1);
  return lerp(lerp(a,b,u),lerp(c,d,u),v);
}
function fbm(x,y,oct){
  var s=0,a=0.5,f=1;
  for(var i=0;i<oct;i++){s+=vnoise(x*f,y*f)*a;a*=0.5;f*=2.03;}
  return s;
}
function cloudTexture(size){
  var c=document.createElement('canvas');c.width=c.height=size;
  var ctx=c.getContext('2d');var img=ctx.createImageData(size,size);var d=img.data;
  for(var y=0;y<size;y++)for(var x=0;x<size;x++){
    var u=x/size*6,v=y/size*6;
    /* tileable: blend four shifted samples */
    var n=0;
    for(var k=0;k<4;k++){
      var ox=(k&1)*0.5, oy=(k>>1)*0.5;
      n+=fbm((u+ox)%6,(v+oy)%6,4)*0.25;
    }
    n=fbm(u,v,5);
    var edge=1;
    var e=Math.min(x,y,size-1-x,size-1-y)/ (size*0.22);
    edge=Math.min(1,e);
    var a=clamp((n-0.34)*2.5,0,1)*edge;
    var i=(y*size+x)*4;
    d[i]=255;d[i+1]=255;d[i+2]=255;d[i+3]=Math.round(a*255);
  }
  ctx.putImageData(img,0,0);
  return c;
}
function texFromCanvas(c,mip){
  var t=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,t);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  if(mip)gl.generateMipmap(gl.TEXTURE_2D);
  return t;
}
function puffTexture(size){
  var c=document.createElement('canvas');c.width=c.height=size;
  var ctx=c.getContext('2d');var img=ctx.createImageData(size,size);var d=img.data;
  for(var y=0;y<size;y++)for(var x=0;x<size;x++){
    var u=x/size,v=y/size;
    var dx=(u-0.5)*2,dy=(v-0.5)*2;
    var r=Math.sqrt(dx*dx+dy*dy);
    var n=fbm(u*4.2+1.3,v*4.2+2.7,4);
    var a=(1-Math.min(1,r*1.02));
    a=a*a*(0.45+n*0.95);
    a=clamp(a*1.9,0,1);
    var i=(y*size+x)*4;
    d[i]=255;d[i+1]=255;d[i+2]=255;d[i+3]=Math.round(a*255);
  }
  ctx.putImageData(img,0,0);
  return c;
}
var TEX_CLOUD=texFromCanvas(cloudTexture(128),true);
var TEX_PUFF=texFromCanvas(puffTexture(128),true);

/* ================= geometry builder ================= */
function C(h){return [parseInt(h.substr(1,2),16)/255,parseInt(h.substr(3,2),16)/255,parseInt(h.substr(5,2),16)/255];}
var COL={
  grassA:C('#86b862'),grassB:C('#5f9450'),grassC:C('#9cc672'),grassD:C('#b3cf7c'),grassE:C('#4d7a44'),grassF:C('#c8cf86'),
  sand:C('#e6d3a6'),sand2:C('#d8c391'),
  rockA:C('#9c8b7c'),rockB:C('#7d6f63'),rockC:C('#b3a291'),
  stone:C('#e0cfae'),stone2:C('#cbb896'),stone3:C('#f0e3c6'),
  gold:C('#e8c36a'),gold2:C('#f6dda0'),
  wood:C('#8a6a4a'),leaf:C('#4f9a5e'),leaf2:C('#6ab86e'),leaf3:C('#3f7d4e'),
  dark:C('#2c3a4a'),water:C('#5aa7c9')
};
function nrm3(a,b,c,o){
  var ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2];
  var vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
  var nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
  var l=Math.hypot(nx,ny,nz)||1;o[0]=nx/l;o[1]=ny/l;o[2]=nz/l;
}
function triG(g,a,b,c,col,glow,shade){
  var n=[0,0,0];nrm3(a,b,c,n);
  var s=shade===undefined?1:shade;
  for(var i=0;i<3;i++){
    var p=i===0?a:(i===1?b:c);
    g.push(p[0],p[1],p[2],n[0],n[1],n[2],col[0]*s,col[1]*s,col[2]*s,glow||0);
  }
}
function quadG(g,a,b,c,d,col,glow,shade){triG(g,a,b,c,col,glow,shade);triG(g,a,c,d,col,glow,shade);}
var _rm=[1,0,0,0,1,0,0,0,1];
function rotY(a){var c=Math.cos(a),s=Math.sin(a);return [c,0,s,0,1,0,-s,0,c];}
function rotX(a){var c=Math.cos(a),s=Math.sin(a);return [1,0,0,0,c,-s,0,s,c];}
function rotZ(a){var c=Math.cos(a),s=Math.sin(a);return [c,-s,0,s,c,0,0,0,1];}
function mm3(a,b){var o=[0,0,0,0,0,0,0,0,0];
  for(var r=0;r<3;r++)for(var c=0;c<3;c++)o[r*3+c]=a[r*3]*b[c]+a[r*3+1]*b[3+c]+a[r*3+2]*b[6+c];return o;}
function tp(m,px,py,pz,x,y,z){
  return [m[0]*x+m[1]*y+m[2]*z+px,m[3]*x+m[4]*y+m[5]*z+py,m[6]*x+m[7]*y+m[8]*z+pz];
}
function boxG(g,m,px,py,pz,sx,sy,sz,col,glow,shadeTop){
  var hx=sx/2,hy=sy/2,hz=sz/2;
  var P=[];
  var cs=[[-hx,-hy,-hz],[hx,-hy,-hz],[hx,hy,-hz],[-hx,hy,-hz],[-hx,-hy,hz],[hx,-hy,hz],[hx,hy,hz],[-hx,hy,hz]];
  for(var i=0;i<8;i++)P.push(tp(m,px,py,pz,cs[i][0],cs[i][1],cs[i][2]));
  var f=[[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[3,2,6,7],[4,5,1,0]];
  for(var j=0;j<6;j++){
    var q=f[j];var sh=(j===4&&shadeTop)?1.12:1;
    quadG(g,P[q[0]],P[q[1]],P[q[2]],P[q[3]],col,glow,sh);
  }
}
function cylG(g,m,px,py,pz,r0,r1,h,seg,col,glow,cap){
  var y0=-h/2,y1=h/2;
  for(var i=0;i<seg;i++){
    var a0=i/seg*Math.PI*2,a1=(i+1)/seg*Math.PI*2;
    var c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1);
    var A=tp(m,px,py,pz,c0*r0,y0,s0*r0),B=tp(m,px,py,pz,c1*r0,y0,s1*r0),
        Cc=tp(m,px,py,pz,c1*r1,y1,s1*r1),D=tp(m,px,py,pz,c0*r1,y1,s0*r1);
    quadG(g,A,B,Cc,D,col,glow,0.94+0.06*Math.cos(a0*2));
    if(cap){
      var T=tp(m,px,py,pz,0,y1,0);
      triG(g,D,Cc,T,col,glow,1.1);
    }
  }
}
function sphG(g,m,px,py,pz,rx,ry,rz,seg,rings,col,glow,pm,aM){
  var p0=pm===undefined?-1:pm, p1=aM===undefined?1:aM;
  for(var j=0;j<rings;j++){
    var t0=p0+(p1-p0)*(j/rings), t1=p0+(p1-p0)*((j+1)/rings);
    var e0=Math.PI*(t0*0.5), e1=Math.PI*(t1*0.5);
    for(var i=0;i<seg;i++){
      var a0=i/seg*Math.PI*2, a1=(i+1)/seg*Math.PI*2;
      function V(e,a){return tp(m,px,py,pz,Math.cos(e)*Math.cos(a)*rx,Math.sin(e)*ry,Math.cos(e)*Math.sin(a)*rz);}
      var A=V(e0,a0),B=V(e1,a0),Cc=V(e1,a1),D=V(e0,a1);
      var sh=0.90+0.20*Math.max(0,Math.sin((e0+e1)/2));
      quadG(g,A,B,Cc,D,col,glow,sh);
    }
  }
}
/* ================= world ================= */
var ISL=[
  {x:0,   y:0,   z:0,   r:34, dep:40, seed:1.2, name:'جزيرة البداية'},
  {x:-44, y:14,  z:88,  r:30, dep:34, seed:2.7, name:'جزيرة النخل'},
  {x:48,  y:30,  z:150, r:32, dep:38, seed:3.9, name:'برج الطيور'},
  {x:-26, y:48,  z:214, r:28, dep:34, seed:5.1, name:'ساحة النجوم'},
  {x:40,  y:68,  z:280, r:34, dep:40, seed:6.3, name:'بستان اللوتس'},
  {x:-4,  y:92,  z:356, r:42, dep:48, seed:7.7, name:'معبد الفجر'}
];
function islH(is,x,z){
  var dx=x-is.x,dz=z-is.z,r=Math.hypot(dx,dz),t=r/is.r;
  if(t>1)return null;
  var a=Math.atan2(dz,dx);
  var wob=Math.sin(a*3+is.seed*3.1)*0.9+Math.sin(a*5-is.seed*1.7)*0.55+Math.sin(a*2+is.seed)*0.8;
  var dome=Math.cos(t*Math.PI*0.5)*1.6;
  var hill=Math.sin(a*1.7+is.seed*2.0)*Math.cos(t*2.6)*1.1;
  return is.y+dome+hill-Math.pow(t,3.4)*4.2+wob*(0.30+0.85*t);
}
function islAt(x,z){
  for(var i=0;i<ISL.length;i++){
    var is=ISL[i],h=islH(is,x,z);
    if(h!==null)return {is:is,h:h};
  }
  return null;
}
var GW=[];  /* static world geometry */
function buildIsland(is){
  var seg=20,rings=7;
  var cols=[[],[],[]];
  for(var ri=0;ri<=rings;ri++){
    var t=ri/rings, row=[];
    for(var a=0;a<=seg;a++){
      var ang=a/seg*Math.PI*2;
      var rr=is.r*t*(1+0.04*Math.sin(ang*7+is.seed));
      var x=is.x+Math.cos(ang)*rr, z=is.z+Math.sin(ang)*rr;
      var h=islH(is,x,z);
      if(h===null)h=is.y-3;
      row.push([x,h,z]);
    }
    cols[ri]=row;
  }
  for(var ri2=0;ri2<rings;ri2++){
    for(var a2=0;a2<seg;a2++){
      var t2=(ri2+0.5)/rings;
      var pa=cols[ri2][a2],pb=cols[ri2+1][a2];
      var n1=vnoise(pa[0]*0.055+is.seed*3.1,pa[2]*0.055);
      var n2=vnoise(pa[0]*0.19,pa[2]*0.19+is.seed);
      var n3=vnoise(pa[0]*0.62+7.0,pa[2]*0.62+3.0);
      var cc;
      if(t2>0.86)cc=n3>0.5?COL.sand:COL.sand2;
      else if(n1<0.30)cc=COL.grassE;
      else if(n1<0.52)cc=COL.grassB;
      else if(n1>0.82)cc=COL.grassF;
      else cc=n2>0.5?COL.grassA:COL.grassC;
      var vv=0.86+n3*0.30;
      var col=[cc[0]*vv,cc[1]*vv,cc[2]*vv];
      quadG(GW,cols[ri2][a2],cols[ri2][a2+1],cols[ri2+1][a2+1],cols[ri2+1][a2],col,0);
    }
  }
  /* rim cliff + underside cone */
  var prev=cols[rings];
  var steps=6;
  for(var s=1;s<=steps;s++){
    var tt=s/steps;
    var rad=is.r*(1-Math.pow(tt,0.75)*0.92);
    var yy=is.y-3-Math.pow(tt,1.5)*is.dep;
    var cur=[];
    for(var a3=0;a3<=seg;a3++){
      var ang3=a3/seg*Math.PI*2;
      var jag=1+0.13*Math.sin(ang3*4+is.seed*2.3)+0.09*Math.sin(ang3*9+is.seed);
      var rr3=rad*jag;
      cur.push([is.x+Math.cos(ang3)*rr3,yy+Math.sin(ang3*5+is.seed)*2.2*tt,is.z+Math.sin(ang3)*rr3]);
    }
    for(var a4=0;a4<seg;a4++){
      var cc2=tt<0.35?COL.rockA:(tt<0.7?COL.rockB:COL.rockC);
      var vv2=0.82+vnoise(a4*0.5+is.seed*3,tt*6)*0.3;
      quadG(GW,prev[a4],prev[a4+1],cur[a4+1],cur[a4],[cc2[0]*vv2,cc2[1]*vv2,cc2[2]*vv2],0);
    }
    prev=cur;
  }
}
function palm(g,x,y,z,h,rng,lean){
  var seg=6,pts=[];
  for(var i=0;i<=seg;i++){var t=i/seg;pts.push([x+lean*t*t*h*0.4,y+t*h,z]);}
  for(var i2=0;i2<seg;i2++){
    var p0=pts[i2],p1=pts[i2+1];
    cylG(g,_rm,(p0[0]+p1[0])/2,(p0[1]+p1[1])/2,(p0[2]+p1[2])/2,0.20,0.24,h/seg*1.08,5,COL.wood,0,false);
  }
  var top=pts[seg],nf=8;
  for(var f=0;f<nf;f++){
    var a=f/nf*Math.PI*2+rng()*0.3;
    var len=2.8+rng()*1.2,dx=Math.cos(a),dz=Math.sin(a);
    var p2=[top[0]+dx*len,top[1]-0.5-rng()*0.4,top[2]+dz*len];
    var mid=[top[0]+dx*len*0.5,top[1]+1.1,top[2]+dz*len*0.5];
    var w=0.55,lx=-dz*w,lz=dx*w,cl=f%2?COL.leaf2:COL.leaf;
    quadG(g,[top[0]+lx,top[1],top[2]+lz],[top[0]-lx,top[1],top[2]-lz],[mid[0]-lx*0.8,mid[1],mid[2]-lz*0.8],[mid[0]+lx*0.8,mid[1],mid[2]+lz*0.8],cl,0,1.02);
    quadG(g,[mid[0]+lx*0.8,mid[1],mid[2]+lz*0.8],[mid[0]-lx*0.8,mid[1],mid[2]-lz*0.8],[p2[0]-lx*0.25,p2[1],p2[2]-lz*0.25],[p2[0]+lx*0.25,p2[1],p2[2]+lz*0.25],cl,0,1.08);
  }
}
function obelisk(g,x,y,z,h,w,rng){
  var m=rotY(rng()*0.4);
  boxG(g,m,x,y+h*0.45,z,w*1.4,h*0.9,w*1.4,COL.stone,0,true);
  var s=w*0.7,tp2=w*0.34;
  quadG(g,[x-s,y+h*0.90,z-s],[x+s,y+h*0.90,z-s],[x+tp2,y+h*0.90+w*0.5,z],[x-tp2,y+h*0.90+w*0.5,z],COL.gold,0.45,1.05);
  quadG(g,[x+s,y+h*0.90,z+s],[x-s,y+h*0.90,z+s],[x-tp2,y+h*0.90+w*0.5,z],[x+tp2,y+h*0.90+w*0.5,z],COL.gold,0.45,0.95);
}
function column(g,x,y,z,h,rad,rng){
  cylG(g,_rm,x,y+0.22,z,rad*1.5,rad*1.35,0.44,8,COL.stone2,0,true);
  cylG(g,_rm,x,y+0.5+h/2,z,rad,rad*0.92,h,8,COL.stone3,0,false);
  cylG(g,_rm,x,y+h+0.62,z,rad*1.3,rad*1.15,0.4,8,COL.stone2,0,true);
  cylG(g,_rm,x,y+h+0.95,z,rad*0.5,rad*0.75,0.42,8,COL.gold,0.3,true);
}
function stairs(g,x,y,z,dir,n,rng){
  for(var i=0;i<n;i++){
    var w=3.2-i*0.22;
    boxG(g,_rm,x,y+0.15+i*0.3,z+i*0.9*dir,w,0.3,0.95,COL.stone2,0,true);
  }
}
function grassTuft(g,x,y,z,rng){
  var n=3+Math.floor(rng()*3);
  for(var i=0;i<n;i++){
    var a=rng()*Math.PI*2,l=0.34+rng()*0.45;
    var bx=x+Math.cos(a)*0.14,bz=z+Math.sin(a)*0.14;
    var cc=i%3===0?COL.grassB:(i%3===1?COL.grassC:COL.grassD);
    triG(g,[bx-0.07,y,bz],[bx+0.07,y,bz],[bx+Math.cos(a)*0.12,y+l,bz+Math.sin(a)*0.12],cc,0,1.02);
  }
}
