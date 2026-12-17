/* ================= math ================= */
function m4(){return new Float32Array(16);}
function m4id(o){o[0]=1;o[1]=0;o[2]=0;o[3]=0;o[4]=0;o[5]=1;o[6]=0;o[7]=0;o[8]=0;o[9]=0;o[10]=1;o[11]=0;o[12]=0;o[13]=0;o[14]=0;o[15]=1;return o;}
function m4mul(o,a,b){
  var a00=a[0],a01=a[1],a02=a[2],a03=a[3],a10=a[4],a11=a[5],a12=a[6],a13=a[7],
      a20=a[8],a21=a[9],a22=a[10],a23=a[11],a30=a[12],a31=a[13],a32=a[14],a33=a[15];
  for(var i=0;i<4;i++){
    var b0=b[i*4],b1=b[i*4+1],b2=b[i*4+2],b3=b[i*4+3];
    o[i*4]  =a00*b0+a10*b1+a20*b2+a30*b3;
    o[i*4+1]=a01*b0+a11*b1+a21*b2+a31*b3;
    o[i*4+2]=a02*b0+a12*b1+a22*b2+a32*b3;
    o[i*4+3]=a03*b0+a13*b1+a23*b2+a33*b3;
  }
  return o;
}
function m4persp(o,fovy,asp,n,f){
  var t=1/Math.tan(fovy/2),nf=1/(n-f);
  o[0]=t/asp;o[1]=0;o[2]=0;o[3]=0;
  o[4]=0;o[5]=t;o[6]=0;o[7]=0;
  o[8]=0;o[9]=0;o[10]=(f+n)*nf;o[11]=-1;
  o[12]=0;o[13]=0;o[14]=2*f*n*nf;o[15]=0;return o;
}
function m4look(o,ex,ey,ez,cx,cy,cz,ux,uy,uz){
  var zx=ex-cx,zy=ey-cy,zz=ez-cz,l=Math.hypot(zx,zy,zz)||1;zx/=l;zy/=l;zz/=l;
  var xx=uy*zz-uz*zy,xy=uz*zx-ux*zz,xz=ux*zy-uy*zx;l=Math.hypot(xx,xy,xz)||1;xx/=l;xy/=l;xz/=l;
  var yx=zy*xz-zz*xy,yy=zz*xx-zx*xz,yz=zx*xy-zy*xx;
  o[0]=xx;o[1]=yx;o[2]=zx;o[3]=0;
  o[4]=xy;o[5]=yy;o[6]=zy;o[7]=0;
  o[8]=xz;o[9]=yz;o[10]=zz;o[11]=0;
  o[12]=-(xx*ex+xy*ey+xz*ez);o[13]=-(yx*ex+yy*ey+yz*ez);o[14]=-(zx*ex+zy*ey+zz*ez);o[15]=1;
  return o;
}
function clamp(v,a,b){return v<a?a:(v>b?b:v);}
function lerp(a,b,t){return a+(b-a)*t;}
function smooth(t){return t*t*(3-2*t);}

/* ================= gl setup ================= */
var cv=document.getElementById('c');
var SHOTMODE=location.search.indexOf('shot')>=0;
var gl=cv.getContext('webgl',{antialias:false,alpha:false,depth:true,stencil:false,powerPreference:'high-performance',preserveDrawingBuffer:SHOTMODE});
if(!gl){document.getElementById('title').innerHTML='<h1 style="font-size:28px">المتصفح مش بيدعم WebGL</h1>';}
var DPR=1,W=1,H=1,RSCALE=1;
function resize(){
  var dw=Math.max(1,window.innerWidth),dh=Math.max(1,window.innerHeight);
  DPR=Math.min(window.devicePixelRatio||1,2);
  W=Math.round(dw*DPR*RSCALE);H=Math.round(dh*DPR*RSCALE);
  cv.width=W;cv.height=H;
  gl.viewport(0,0,W,H);
}
window.addEventListener('resize',function(){resize();});
window.addEventListener('orientationchange',function(){setTimeout(resize,220);});

/* ================= shaders ================= */
var VS_SKY=[
'attribute vec2 aP;varying vec2 vUv;',
'void main(){vUv=aP*0.5+0.5;gl_Position=vec4(aP,0.999,1.0);}'].join('\n');

var FS_SKY=[
'precision highp float;',
'varying vec2 vUv;',
'uniform vec3 uF,uR,uU;uniform float uTan,uAsp;',
'uniform vec3 uZen,uHor,uSun,uSunCol,uCldLit,uCldSh;',
'uniform sampler2D uTex;uniform float uTime,uStars,uCamY;',
'void main(){',
'  vec2 p=vUv*2.0-1.0;',
'  vec3 d=normalize(uF+uR*p.x*uTan*uAsp+uU*p.y*uTan);',
'  float h=clamp(d.y,-1.0,1.0);',
'  float t=pow(clamp(h,0.0,1.0),0.42);',
'  vec3 col=mix(uHor,uZen,t);',
'  col=mix(col,uHor*0.99,clamp(-h*1.5,0.0,1.0));',
'  float sd=max(dot(d,uSun),0.0);',
'  col+=uSunCol*pow(sd,700.0)*2.4;',
'  col+=uSunCol*pow(sd,20.0)*0.34;',
'  col+=uSunCol*pow(sd,3.5)*0.17;',
'  if(uStars>0.01&&d.y>0.02){',
'    vec3 q=floor(d*300.0);float s=fract(sin(dot(q,vec3(12.9,78.2,37.7)))*43758.5);',
'    float st=step(0.9977,s)*uStars*smoothstep(0.03,0.4,d.y);',
'    col+=vec3(0.86,0.92,1.0)*st*1.1;',
'  }',
'  if(d.y>0.015){',
'    vec2 cp=d.xz*(230.0/d.y);',
'    vec4 c1=texture2D(uTex,cp*0.0022+vec2(uTime*0.0016,uTime*0.0009));',
'    vec4 c2=texture2D(uTex,cp*0.0060+vec2(-uTime*0.0028,uTime*0.0016));',
'    vec4 c3=texture2D(uTex,cp*0.0150+vec2(uTime*0.0042,0.0));',
'    float dd=c1.a*0.52+c2.a*0.34+c3.a*0.24;',
'    dd=smoothstep(0.16,0.92,dd)*smoothstep(0.0,0.22,d.y);',
'    float lit=0.30+0.70*max(dot(d,uSun),0.0);',
'    vec3 cc=mix(uCldSh,uCldLit,lit);',
'    col=mix(col,cc,clamp(dd*1.2,0.0,0.95));',
'  }else{',
'    float dy=max(-d.y,0.004);',
'    vec2 cp=d.xz*((uCamY+95.0)/dy);',
'    vec2 uv=cp*0.0026+vec2(uTime*0.0016,uTime*0.0007);',
'    vec4 c1=texture2D(uTex,uv);',
'    vec4 c2=texture2D(uTex,uv*2.4+vec2(-uTime*0.0034,uTime*0.0011));',
'    float dd=c1.a*0.62+c2.a*0.44;',
'    dd=smoothstep(0.08,0.95,dd)*smoothstep(0.0,0.10,dy);',
'    float lit=0.42+0.58*max(dot(d,uSun),0.0);',
'    vec3 cc=mix(uCldSh,uCldLit,lit);',
'    col=mix(col,cc,clamp(dd*1.3,0.0,0.97));',
'  }',
'  col=col/(1.0+col*0.10);',
'  gl_FragColor=vec4(col,1.0);',
'}'].join('\n');

var VS_MESH=[
'attribute vec3 aPos;attribute vec3 aNrm;attribute vec4 aCol;',
'uniform mat4 uMVP;uniform vec3 uCam;',
'varying vec3 vN;varying vec4 vC;varying vec3 vW;',
'void main(){vN=aNrm;vC=aCol;vW=aPos;gl_Position=uMVP*vec4(aPos,1.0);}'].join('\n');

var FS_MESH=[
'precision highp float;',
'varying vec3 vN;varying vec4 vC;varying vec3 vW;',
'uniform vec3 uSun,uSunCol,uSkyCol,uGndCol,uFogCol,uCam;',
'uniform float uFogD,uGlow;',
'void main(){',
'  vec3 n=normalize(vN);',
'  float hemi=0.5+0.5*n.y;',
'  vec3 lit=vC.rgb*(uGndCol*(1.0-hemi)+uSkyCol*hemi);',
'  lit+=vC.rgb*uSunCol*max(dot(n,uSun),0.0)*1.05;',
'  vec3 vd=normalize(uCam-vW);',
'  float rim=pow(1.0-max(dot(n,vd),0.0),3.2);',
'  lit+=uSkyCol*rim*0.30;',
'  float dist=length(uCam-vW);',
'  float hh=sin(dot(floor(vW.xz*6.5),vec2(127.1,311.7)))*43758.5453;',
'  float dn=hh-floor(hh);',
'  float h2=sin(dot(floor(vW.xz*1.35)+3.7,vec2(269.5,183.3)))*43758.5453;',
'  float dn2=h2-floor(h2);',
'  float up=smoothstep(0.50,0.95,n.y)*(1.0-smoothstep(70.0,190.0,dist));',
'  lit*=mix(1.0,0.90+0.13*dn+0.11*dn2,up);',
'  float f=1.0-exp(-pow(dist*uFogD,1.9));',
'  f=clamp(f+clamp((uCam.y-vW.y)*0.0012,0.0,0.35),0.0,1.0);',
'  vec3 col=mix(lit,uFogCol,f);',
'  col+=vC.rgb*vC.a*uGlow;',
'  gl_FragColor=vec4(col,1.0);',
'}'].join('\n');

var VS_PT=[
'attribute vec3 aPos;attribute vec4 aCol;attribute float aSz;attribute float aPh;',
'uniform mat4 uMVP;uniform float uPx,uTime;',
'varying vec4 vC;',
'void main(){',
'  vec3 p=aPos+vec3(sin(uTime*0.7+aPh)*1.1,sin(uTime*0.9+aPh*1.7)*0.85,cos(uTime*0.63+aPh*0.7)*1.1);',
'  vec4 cp=uMVP*vec4(p,1.0);',
'  gl_Position=cp;',
'  gl_PointSize=clamp(aSz*uPx/max(cp.w,0.6),1.0,26.0);',
'  vC=aCol;',
'}'].join('\n');

var FS_PT=[
'precision mediump float;',
'varying vec4 vC;',
'void main(){',
'  vec2 q=gl_PointCoord*2.0-1.0;float r=dot(q,q);',
'  if(r>1.0)discard;',
'  float a=pow(1.0-r,1.8);',
'  gl_FragColor=vec4(vC.rgb*a*vC.a,a*vC.a);',
'}'].join('\n');

var VS_WAT=[
'attribute vec3 aPos;uniform mat4 uVP;varying vec3 vW;',
'void main(){vW=aPos;gl_Position=uVP*vec4(aPos,1.0);}'].join('\n');

var FS_WAT=[
'precision highp float;',
'varying vec3 vW;',
'uniform vec3 uCam,uSun,uSunCol,uZen,uHor,uDeep;uniform float uTime;',
'void main(){',
'  vec3 V=normalize(uCam-vW);',
'  float d=length(uCam-vW);',
'  float att=clamp(1.0-d*0.0016,0.15,1.0);',
'  float w1=sin(vW.x*0.055+uTime*0.75)+sin(vW.z*0.041-uTime*0.55);',
'  float w2=sin((vW.x+vW.z)*0.017+uTime*0.31)+sin((vW.x-vW.z)*0.023-uTime*0.4);',
'  float w3=sin(vW.x*0.31-uTime*1.9)+sin(vW.z*0.27+uTime*1.5);',
'  float w4=sin((vW.x*0.62+vW.z*0.51)+uTime*2.7);',
'  vec3 N=normalize(vec3((w1*0.045+w3*0.020*att+w4*0.012*att),1.0,(w2*0.045+w3*0.016*att-w4*0.010*att)));',
'  vec3 R=reflect(-V,N);',
'  float fres=pow(1.0-max(dot(N,V),0.0),3.2);',
'  vec3 sky=mix(uHor,uZen,clamp(R.y*1.7,0.0,1.0));',
'  vec3 col=mix(uDeep,sky,clamp(0.03+fres*0.92,0.0,1.0));',
'  float sd=max(dot(R,uSun),0.0);',
'  col+=uSunCol*pow(sd,120.0)*3.4;',
'  float spark=sin(vW.x*2.7+uTime*2.3)*sin(vW.z*2.3-uTime*1.7);',
'  col+=uSunCol*pow(sd,26.0)*(0.30+0.55*max(spark,0.0))*att;',
'  col+=uSunCol*pow(sd,8.0)*0.10;',
'  col=mix(col,uHor*0.95,clamp(1.0-exp(-d*0.00030),0.0,1.0));',
'  gl_FragColor=vec4(col,1.0);',
'}'].join('\n');

var VS_BB=[
'attribute vec3 aPos;attribute vec2 aCor;attribute vec4 aCol;attribute vec2 aSz;',
'uniform mat4 uMVP;uniform vec3 uR,uU;uniform float uSizeMul,uFlat;',
'varying vec2 vUv;varying vec4 vC;',
'void main(){',
'  vUv=aCor/max(aSz,vec2(0.0001))*0.5+0.5;vC=aCol;',
'  vec3 off=(uFlat>0.5)?vec3(aCor.x,0.0,aCor.y):(uR*aCor.x+uU*aCor.y);\n  vec3 p=aPos+off*uSizeMul;',
'  gl_Position=uMVP*vec4(p,1.0);',
'}'].join('\n');

var FS_BB=[
'precision mediump float;',
'varying vec2 vUv;varying vec4 vC;',
'uniform sampler2D uTex;uniform float uRound;',
'void main(){',
'  vec2 q=vUv*2.0-1.0;float r=length(q);',
'  float a;',
'  if(uRound>0.5){a=pow(max(0.0,1.0-r),1.6);}',
'  else{float n=texture2D(uTex,vUv*0.6).a;a=pow(max(0.0,1.0-r),0.7)*n*1.9;}',
'  a*=vC.a;',
'  if(a<0.004)discard;',
'  gl_FragColor=vec4(vC.rgb*a,a);',
'}'].join('\n');

function sh(t,src){
  var s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.error(gl.getShaderInfoLog(s),src);}
  return s;
}
function prog(vs,fs){
  var p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)){console.error(gl.getProgramInfoLog(p));}
  return p;
}
var P_SKY=prog(VS_SKY,FS_SKY),P_MESH=prog(VS_MESH,FS_MESH),P_PT=prog(VS_PT,FS_PT),P_BB=prog(VS_BB,FS_BB),P_WAT=prog(VS_WAT,FS_WAT);
function U(p,names){var o={};for(var i=0;i<names.length;i++)o[names[i]]=gl.getUniformLocation(p,names[i]);return o;}
var USKY=U(P_SKY,['uF','uR','uU','uTan','uAsp','uZen','uHor','uSun','uSunCol','uCldLit','uCldSh','uTex','uTime','uStars','uCamY']);
var UMESH=U(P_MESH,['uMVP','uCam','uSun','uSunCol','uSkyCol','uGndCol','uFogCol','uFogD','uGlow']);
var UPT=U(P_PT,['uMVP','uPx','uTime']);
var UBB=U(P_BB,['uMVP','uR','uU','uSizeMul','uTex','uRound','uFlat']);
var UWAT=U(P_WAT,['uVP','uCam','uSun','uSunCol','uZen','uHor','uDeep','uTime']);
var A_WAT=gl.getAttribLocation(P_WAT,'aPos');
var A_MESH={p:gl.getAttribLocation(P_MESH,'aPos'),n:gl.getAttribLocation(P_MESH,'aNrm'),c:gl.getAttribLocation(P_MESH,'aCol')};
var A_PT={p:gl.getAttribLocation(P_PT,'aPos'),c:gl.getAttribLocation(P_PT,'aCol'),s:gl.getAttribLocation(P_PT,'aSz'),h:gl.getAttribLocation(P_PT,'aPh')};
var A_BB={p:gl.getAttribLocation(P_BB,'aPos'),o:gl.getAttribLocation(P_BB,'aCor'),c:gl.getAttribLocation(P_BB,'aCol'),s:gl.getAttribLocation(P_BB,'aSz')};
var A_SKY=gl.getAttribLocation(P_SKY,'aP');
