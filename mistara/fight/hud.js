/* HUD kit — ملف واحد، دالة واحدة: HUD.mount(options)
   عربي فصحى، أرقام لاتينية، لمس 44px، صفر مكتبات. */
(function(){
'use strict';
var CSS=[
'.hud{position:absolute;inset:0;pointer-events:none;direction:rtl;color:#F2EFE6;z-index:50;',
'font-family:"Noto Kufi Arabic","Segoe UI",system-ui,Tahoma,Arial,sans-serif;font-variant-numeric:tabular-nums;',
'-webkit-user-select:none;user-select:none}',
'.hud *{box-sizing:border-box;margin:0;padding:0}',
'.hud button{font:inherit;color:inherit;border:0;background:none;pointer-events:auto;cursor:pointer;-webkit-tap-highlight-color:transparent}',
'.hud button:active{transform:scale(.95)}',
'.hud svg{display:block}',
'.hud-tl{position:absolute;top:8px;left:8px;display:flex;align-items:center;gap:6px}',
'.hud-lvl{width:38px;height:38px;direction:ltr;border-radius:50%;display:grid;place-items:center;font-size:16px;font-weight:700;',
'background:radial-gradient(circle at 50% 32%,#44566B,#111721);border:2px solid rgba(255,255,255,.6);box-shadow:0 2px 9px rgba(0,0,0,.55)}',
'.hud-hpwrap{width:96px}',
'.hud-hp-top{display:flex;justify-content:space-between;align-items:baseline;padding:0 2px 2px;font-size:11px;',
'text-shadow:0 1px 3px rgba(0,0,0,.85)}',
'.hud-name{font-weight:700;font-size:10.5px}',
// BIDI NOTE: any Arabic context reverses "64 / 100" into "100 / 64".
// Every number on a HUD is wrapped in direction:ltr + unicode-bidi:isolate so it always reads left-to-right.
'.hud-hpnum{font-size:9px;color:#F3C7BE;direction:ltr;unicode-bidi:isolate}',
'.hud-hpbar{height:11px;border-radius:6px;background:rgba(8,10,14,.8);border:1px solid rgba(255,255,255,.38);overflow:hidden}',
'.hud-hpbar i{display:block;height:100%;width:100%;background:linear-gradient(180deg,#EA5B4B,#A81E1E);transition:width .18s}',
'.hud-ping{display:flex;align-items:center;gap:2px;padding:2px 4px;border-radius:7px;font-size:9px;',
'background:rgba(8,10,14,.66);border:1px solid rgba(255,255,255,.18)}',
'.hud-quest{position:absolute;top:58px;left:8px;width:184px;padding:8px 10px 9px;border-radius:10px;',
'background:linear-gradient(180deg,rgba(24,32,42,.88),rgba(11,15,20,.92));border:1px solid rgba(255,255,255,.18)}',
'.hud-quest.min{width:auto;max-width:168px;padding:5px 9px 6px}',
'.hud-quest.min .hud-q-s,.hud-quest.min .hud-q-b{display:none}',
'.hud-quest.min .hud-q-t{font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
'.hud-quest.min .hud-q-t:after{content:" ⌄";color:#8FA0B2}',
'.hud-q-t{font-size:12.5px;font-weight:700;color:#F0D9A6}',
'.hud-qc{direction:ltr;unicode-bidi:isolate;display:inline-block}',
'.hud-q-s{font-size:11px;color:#D6DBE1;margin-top:2px}',
'.hud-q-b{margin-top:7px;width:100%;min-height:44px;border-radius:9px;font-size:13px;font-weight:700;display:flex;',
'align-items:center;justify-content:center;gap:6px;background:linear-gradient(180deg,#3179B4,#1A456E);',
'border:1px solid rgba(255,255,255,.3)}',
'.hud-tr{position:absolute;top:8px;right:8px;display:flex;flex-direction:column;align-items:flex-end;gap:3px}',
'.hud-cur{display:flex;align-items:center;gap:3px;height:27px;padding:0 5px;border-radius:8px;font-size:11px;font-weight:700;direction:ltr}',
'background:rgba(8,10,14,.68);border:1px solid rgba(255,255,255,.18)}',
'.hud-bag{height:44px;padding:0 8px;border-radius:8px;font-size:11px;font-weight:700;display:flex;align-items:center;gap:4px;',
'background:rgba(8,10,14,.68);border:1px solid rgba(255,255,255,.18)}',
'.hud-cards{position:absolute;bottom:8px;left:104px;display:grid;grid-template-columns:44px 44px;grid-template-rows:54px 54px;gap:3px}',
'.hud-card{width:44px;height:54px;border-radius:7px;border:1px solid rgba(255,255,255,.3);position:relative;',
'background:linear-gradient(180deg,rgba(28,36,48,.9),rgba(10,14,19,.94));display:flex;flex-direction:column;',
'align-items:center;justify-content:flex-end;padding:3px;font-size:8.5px;color:#C9D2DC;overflow:hidden}',
'.hud-card.f{background:linear-gradient(180deg,#3D5070,#1A2230)}',
'.hud-card .n{position:absolute;top:2px;right:3px;font-size:9px;color:#F0D9A6;font-weight:700}',
'.hud-card .dot{width:18px;height:18px;border-radius:50%;background:#8FA3C0;margin-bottom:2px}',
'.hud-joy{position:absolute;bottom:6px;left:6px;width:94px;height:94px;border-radius:50%;pointer-events:auto;touch-action:none;',
'background:radial-gradient(circle,rgba(255,255,255,.12),rgba(8,10,14,.36));border:2px solid rgba(255,255,255,.45);display:grid;place-items:center}',
'.hud-knob{width:42px;height:42px;border-radius:50%;background:radial-gradient(circle at 38% 32%,#FFFFFF,#C4CAD2);',
'box-shadow:0 3px 10px rgba(0,0,0,.6);will-change:transform}',
'.hud-wheel{position:absolute;bottom:4px;right:4px;width:138px;height:138px;display:grid;direction:ltr;grid-template-columns:46px 46px 46px;grid-template-rows:46px 46px 46px}',
'.hud-wheel button{border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;text-align:center;line-height:1;width:46px;height:46px;',
'background:radial-gradient(circle at 38% 28%,rgba(62,76,96,.96),rgba(11,15,21,.98));',
'border:2px solid var(--c,#7C8CA0);box-shadow:0 2px 10px rgba(0,0,0,.6),inset 0 0 10px rgba(255,255,255,.07)}',
'.hud-wheel .hud-attack{position:absolute;width:66px;height:66px;left:36px;top:36px;z-index:2;font-size:11px;font-weight:700;--c:#EFE6CE;gap:2px}',
'.hud-home{grid-column:2;grid-row:1;font-size:8.5px}',
'.hud-jump{grid-column:1;grid-row:3;font-size:8.5px}',
'.hud-dodge{grid-column:1;grid-row:2;font-size:8.5px}',
'.hud-skill{font-size:8.5px}',
'.hud-skill[data-i="0"]{grid-column:1;grid-row:1}',
'.hud-skill[data-i="1"]{grid-column:3;grid-row:1}',
'.hud-skill[data-i="2"]{grid-column:3;grid-row:2}',
'.hud-skill[data-i="3"]{grid-column:3;grid-row:3}',
'.hud-gl{width:13px;height:13px;border-radius:4px;display:block}',
'.hud-cd{position:absolute;inset:-2px;border-radius:50%;background:conic-gradient(rgba(0,0,0,.72) var(--p,0%),transparent 0);pointer-events:none}',
'.hud-badge{position:absolute;top:-3px;left:-3px;min-width:16px;height:16px;border-radius:8px;background:#C08A3E;color:#1A1206;',
'font-size:9px;font-weight:700;display:grid;place-items:center;padding:0 3px}'
].join('');
var ICON={
 coin:'<svg width="14" height="14" viewBox="0 0 14 14"><circle cx="7" cy="7" r="6" fill="#C08A3E"/><circle cx="7" cy="7" r="3.4" fill="#EFD08A"/></svg>',
 gem:'<svg width="14" height="14" viewBox="0 0 14 14"><path d="M7 1l5 4-5 8-5-8z" fill="#7FD3F0"/><path d="M7 1l2 4H5z" fill="#C9EEFB"/></svg>',
 key:'<svg width="14" height="14" viewBox="0 0 14 14"><circle cx="4.6" cy="5" r="3" fill="none" stroke="#E7D9A8" stroke-width="1.8"/><path d="M7 7l5 5M9.4 9.4l1.6 1.6" stroke="#E7D9A8" stroke-width="1.8" fill="none"/></svg>',
 bag:'<svg width="14" height="14" viewBox="0 0 14 14"><path d="M3 5h8l1 8H2z" fill="#D9C9A6"/><path d="M5 5V3.6a2 2 0 014 0V5" fill="none" stroke="#D9C9A6" stroke-width="1.5"/></svg>',
 ping:'<svg width="15" height="11" viewBox="0 0 15 11"><rect x="0" y="7" width="2.6" height="4" fill="#8FE08A"/><rect x="4" y="5" width="2.6" height="6" fill="#8FE08A"/><rect x="8" y="2.5" width="2.6" height="8.5" fill="#8FE08A"/><rect x="12" y="0" width="2.6" height="11" fill="#4C6B4A"/></svg>',
 arrow:'<svg width="13" height="13" viewBox="0 0 13 13"><path d="M9 2L4 6.5 9 11" fill="none" stroke="#EAF2FF" stroke-width="2" stroke-linecap="round"/></svg>',
 sword:'<svg width="26" height="26" viewBox="0 0 26 26"><path d="M20 4l2 2-9 9-2-2z" fill="#E7E2D2"/><path d="M11 13l-3 3 2 2 3-3z" fill="#B9A87E"/><path d="M6 20l3-3 2 2-3 3z" fill="#8E7B52"/></svg>',
 up:'<svg width="18" height="18" viewBox="0 0 18 18"><path d="M9 3l6 7H3z" fill="#E7E2D2"/><rect x="6" y="10" width="6" height="5" fill="#E7E2D2"/></svg>',
 jump:'<svg width="18" height="18" viewBox="0 0 18 18"><path d="M9 15V5M5 9l4-5 4 5" fill="none" stroke="#E7E2D2" stroke-width="2" stroke-linecap="round"/></svg>',
 dodge:'<svg width="18" height="18" viewBox="0 0 18 18"><path d="M3 5h8M3 9h11M3 13h7" stroke="#E7E2D2" stroke-width="2" stroke-linecap="round"/></svg>'
};
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
function fmt(n){return (n|0).toLocaleString('en-US')}
var uid=0;
function mount(o){
  o=o||{};
  var st=el('style');st.textContent=CSS;document.head.appendChild(st);
  var lvl=o.level==null?1:o.level,name=o.name||'اللاعب';
  var hp=o.hp||{cur:100,max:100},ping=o.ping==null?0:o.ping;
  hp.max=Math.max(1,hp.max||1);hp.cur=Math.max(0,Math.min(hp.cur==null?hp.max:hp.cur,hp.max));
  var q=o.quest||{title:'مهمة',sub:'',cur:0,total:0};
  var cur=o.currencies||[{icon:'key',v:0},{icon:'gem',v:0},{icon:'coin',v:0}];
  var sk=o.skills||[];
  var cards=o.cards||[null,null,null,null];
  function pct(){return Math.max(0,Math.min(100,hp.max?hp.cur/hp.max*100:0))}
  var cardHTML=cards.map(function(c){
    if(!c)return '<div class="hud-card"><span style="color:#6E7C8C">+</span></div>';
    return '<div class="hud-card f"><span class="n">'+(c.level||1)+'</span><span class="dot" style="background:'+(c.color||'#8FA3C0')+'"></span><span>'+(c.name||'')+'</span></div>';
  }).join('');
  var root=el('div','hud');
  root.innerHTML=
   '<div class="hud-tl">'+
     '<div class="hud-lvl">'+lvl+'</div>'+
     '<div class="hud-hpwrap"><div class="hud-hp-top"><span class="hud-name">'+name+'</span>'+
       '<span class="hud-hpnum">'+fmt(hp.cur)+' / '+fmt(hp.max)+'</span></div>'+
       '<div class="hud-hpbar"><i style="width:'+pct()+'%"></i></div></div>'+
     '<div class="hud-ping">'+ICON.ping+'<span class="hud-pv">'+ping+'</span></div>'+
   '</div>'+
   '<div class="hud-quest"><div class="hud-q-t">'+q.title+'</div>'+
     '<div class="hud-q-s">'+q.sub+' <b class="hud-qc">'+q.cur+' / '+q.total+'</b></div>'+
     '<button class="hud-q-b">'+ICON.arrow+'<span>متابعة</span></button></div>'+
   (cur.length?'<div class="hud-tr">'+cur.map(function(c){
     return '<div class="hud-cur">'+(ICON[c.icon]||'')+'<span>'+fmt(c.v)+'</span></div>'}).join('')+
     '<button class="hud-bag">'+ICON.bag+'<span>الحقيبة</span></button></div>':'')+
   (cards.length?'<div class="hud-cards">'+cardHTML+'</div>':'')+
   '<div class="hud-joy"><div class="hud-knob"></div></div>'+
   '<div class="hud-wheel">'+
     '<button class="hud-home" title="الرئيسية" aria-label="الرئيسية">'+ICON.up+'</button>'+
     '<button class="hud-jump" title="قفز" aria-label="قفز">'+ICON.jump+'</button>'+
     '<button class="hud-dodge" title="مراوغة" aria-label="مراوغة">'+ICON.dodge+'</button>'+
     sk.map(function(s,i){return '<button class="hud-skill" data-i="'+i+'" title="'+(s.name||'')+'" aria-label="'+(s.name||'')+'" style="--c:'+(s.color||'#7C8CA0')+'">'+
       (s.icon||('<i class="hud-gl" style="background:'+(s.color||'#7C8CA0')+'"></i>'))+'<span class="hud-cd"></span></button>'}).join('')+
     '<button class="hud-attack">'+ICON.sword+'<span>'+(o.attackName||'هجوم')+'</span></button>'+
   '</div>';
  document.body.appendChild(root);
  var $=function(s){return root.querySelector(s)};
  // quest card takes too much of a 360 screen: shrink it to a pill after 5s, tap to open again
  (function(){
    var q=$('.hud-quest');if(!q)return;
    var timer=setTimeout(function(){q.classList.add('min')},o.questCollapseMs||5000);
    q.addEventListener('click',function(e){
      if(e.target.closest('.hud-q-b'))return;
      q.classList.toggle('min');
      clearTimeout(timer);
    });
  })();
  var joy=$('.hud-joy'),knob=$('.hud-knob');
  var ax={x:0,y:0},joyOn=false,joyId=null;
  function setAxis(x,y){
    ax.x=x;ax.y=y;
    var R=26;knob.style.transform='translate('+(x*R)+'px,'+(y*R)+'px)';
    if(o.onMove)o.onMove(x,y);
  }
  function jpos(e){
    var r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
    var dx=(e.clientX-cx)/(r.width/2),dy=(e.clientY-cy)/(r.height/2);
    var m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m}
    setAxis(dx,dy);
  }
  joy.addEventListener('pointerdown',function(e){joyOn=true;joyId=e.pointerId;joy.setPointerCapture(e.pointerId);jpos(e)});
  joy.addEventListener('pointermove',function(e){if(joyOn&&e.pointerId===joyId)jpos(e)});
  function jend(e){if(!joyOn)return;joyOn=false;joyId=null;setAxis(0,0)}
  joy.addEventListener('pointerup',jend);joy.addEventListener('pointercancel',jend);
  var cds=new Array(sk.length).fill(0),raf=0;
  function tick(){
    var live=false;
    for(var i=0;i<sk.length;i++){
      if(cds[i]>0){
        cds[i]-=16;
        var el2=root.querySelectorAll('.hud-skill .hud-cd')[i];
        var p=Math.max(0,Math.min(100,cds[i]/(sk[i].cooldown||1000)*100));
        if(el2)el2.style.setProperty('--p',(100-p)+'%');
        live=true;
      }
    }
    if(live)raf=requestAnimationFrame(tick);else raf=0;
  }
  root.querySelectorAll('.hud-skill').forEach(function(b,i){
    b.addEventListener('click',function(){
      if(cds[i]>0)return;
      cds[i]=sk[i].cooldown||1000;
      if(!raf)raf=requestAnimationFrame(tick);
      if(sk[i].onUse)sk[i].onUse();
    });
  });
  $('.hud-attack').addEventListener('click',function(){if(o.onAttack)o.onAttack()});
  $('.hud-home').addEventListener('click',function(){if(o.onHome)o.onHome()});
  $('.hud-jump').addEventListener('click',function(){if(o.onJump)o.onJump()});
  $('.hud-dodge').addEventListener('click',function(){if(o.onDodge)o.onDodge()});
  $('.hud-q-b').addEventListener('click',function(){if(o.onContinue)o.onContinue()});
  var bag=$('.hud-bag');if(bag)bag.addEventListener('click',function(){if(o.onBag)o.onBag()});
  var api={
    root:root,axis:function(){return {x:ax.x,y:ax.y}},
    setHP:function(c,m){if(m!=null)hp.max=Math.max(1,m);hp.cur=Math.max(0,Math.min(c,hp.max));
      root.querySelector('.hud-hpbar i').style.width=pct()+'%';
      root.querySelector('.hud-hpnum').textContent=fmt(hp.cur)+' / '+fmt(hp.max)},
    setLevel:function(v){root.querySelector('.hud-lvl').textContent=v},
    setName:function(v){root.querySelector('.hud-name').textContent=v},
    setQuest:function(c,t,title,sub){if(title!=null)root.querySelector('.hud-q-t').textContent=title;
      if(sub!=null){var s=root.querySelector('.hud-q-s');s.childNodes[0].nodeValue=sub+' '}
      root.querySelector('.hud-qc').textContent=c+' / '+t},
    setCurrency:function(i,v){var n=root.querySelectorAll('.hud-cur span');if(n[i])n[i].textContent=fmt(v)},
    setPing:function(v){root.querySelector('.hud-pv').textContent=v},
    setCard:function(i,c){
      var n=root.querySelectorAll('.hud-card')[i];if(!n)return;
      n.className='hud-card'+(c?' f':'');
      n.innerHTML=c?'<span class="n">'+(c.level||1)+'</span><span class="dot" style="background:'+(c.color||'#8FA3C0')+'"></span><span>'+(c.name||'')+'</span>'
                  :'<span style="color:#6E7C8C">+</span>';
    },
    cooldownLeft:function(i){return Math.max(0,cds[i])},
    destroy:function(){cancelAnimationFrame(raf);root.remove();st.remove()}
  };
  return api;
}
window.HUD={mount:mount};
})();
