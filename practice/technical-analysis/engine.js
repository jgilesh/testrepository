/* chart challenge · engine
   Draws the charts (hand-drawn SVG), runs each practice chart, keeps score.
   Needs levels.js (window.TA) loaded first. */
(function(){
'use strict';
var TA=window.TA,SETS=TA.SETS,L=TA.LEVELS,opt=TA.opt;
var CFG=window.PRACTICE||{};
var MODULE=CFG.module||'/options-101/technical-analysis/';
var KEY='dm-chart-challenge-v1';
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var $=function(s){return document.querySelector(s)};
var PEACH='#F9BC8A',ORANGE='#FF993F',ISA='#F9F6F1',TIMB='#D6D1CB',CHAR='#3A3F4A',BULL='#3FA36C',BEAR='#D0604A',AXIS='#B9B5B0';
var TOTAL=0;SETS.forEach(function(s){TOTAL+=s.levels.length});

var IC={
  up:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 18L18 6M9 6h9v9"/></svg>',
  down:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 9v9H9"/></svg>',
  wait:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  arrow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  cross:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>',
  redo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v5h5"/></svg>'
};
// small drawings for the set cards (ink = currentColor, accent = orange)
var ART={
  basics:'<svg viewBox="0 0 120 80" fill="none" stroke-linecap="round"><g stroke="currentColor" stroke-width="2.2"><path d="M24 14v34M52 22v40M96 12v30"/></g><rect x="17" y="20" width="14" height="20" rx="2" fill="currentColor"/><rect x="45" y="30" width="14" height="22" rx="2" fill="currentColor"/><path d="M74 22v48" stroke="#FF993F" stroke-width="2.2"/><rect x="67" y="24" width="14" height="10" rx="2" fill="#FF993F"/><rect x="89" y="16" width="14" height="18" rx="2" fill="currentColor"/></svg>',
  levels:'<svg viewBox="0 0 120 80" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M8 60h104" stroke="#FF993F" stroke-width="2.4" stroke-dasharray="5 5"/><path d="M10 22l16 36 18-26 16 26 16-22 14 22 20-40" stroke="currentColor" stroke-width="2.6"/><circle cx="26" cy="58" r="4" fill="#FF993F"/><circle cx="60" cy="58" r="4" fill="#FF993F"/><circle cx="90" cy="58" r="4" fill="#FF993F"/></svg>',
  patterns:'<svg viewBox="0 0 120 80" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M14 70l30-52" stroke="currentColor" stroke-width="2.8"/><path d="M44 18l42 14M44 32l42 14" stroke="#FF993F" stroke-width="2.2" stroke-dasharray="5 4"/><path d="M44 20l8 10 8-6 8 10 8-6 8 10" stroke="currentColor" stroke-width="2.4"/><path d="M84 38l22-26" stroke="currentColor" stroke-width="2.8"/></svg>',
  indicators:'<svg viewBox="0 0 120 80" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M8 22h104M8 58h104" stroke="#FF993F" stroke-width="1.8" stroke-dasharray="4 5"/><path d="M10 34c10-18 18-18 26 0s16 34 26 26 12-40 24-40 14 16 24 22" stroke="currentColor" stroke-width="2.8"/><circle cx="62" cy="60" r="4.5" fill="#FF993F"/></svg>',
  confluence:'<svg viewBox="0 0 120 80" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14c30 0 40 26 62 26M10 40h62M10 66c30 0 40-26 62-26" stroke="currentColor" stroke-width="2.6"/><path d="M72 40h26" stroke="#FF993F" stroke-width="2.8"/><circle cx="104" cy="40" r="7" fill="#FF993F"/></svg>'
};

/* ---------- saved progress (this browser only) ---------- */
var store={};
try{store=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){store={}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(store))}catch(e){}}

/* ---------- state ---------- */
var Q=null,R=null,S={},gen=0,raf=0;
var plot,askEl,actEl,pathEl,liveEl,tickEl;
function lerp(a,b,f){return a+(b-a)*f}
function ease(f){return f<.5?2*f*f:1-Math.pow(-2*f+2,2)/2}
function tween(ms,step,done){var g=gen;if(RM||ms<=0){step(1);done&&done();return}
  var t0=performance.now();(function tk(){raf=requestAnimationFrame(function(t){if(g!==gen)return;
    var f=Math.min(1,Math.max(0,(t-t0)/ms));step(f);if(f<1)tk();else done&&done()})})()}
function partial(c,f){if(f>=1)return c;
  var lo=c.o-(c.o-c.l)*Math.min(1,f/.5),hi=c.o+(c.h-c.o)*Math.min(1,f/.8);
  var cu=c.o+(c.c-c.o)*f+Math.sin(f*Math.PI*3)*(c.h-c.l)*.12*(1-f);cu=Math.max(c.l,Math.min(c.h,cu));
  return{o:c.o,c:cu,h:Math.max(hi,cu,c.o),l:Math.min(lo,cu,c.o),v:c.v*(.3+.7*f)}}
function candleOf(R,S,i){if(i<S.shown)return R.all[i];
  if(S.wig&&i===S.shown)return S.wig;
  if(S.live&&S.live.i===i)return partial(R.all[i],S.live.f);return null}
function countOf(S){return S.shown+((S.wig||S.live)?1:0)}
function priceOf(R,S){var c=candleOf(R,S,countOf(S)-1);return c?c.c:0}
function now(){return S.shown+(S.live?S.live.f:0)+(S.wig?S.wigT:0)}
function draw(){if(R)render(plot,R,S)}
function play(to,ms,done){var from=S.shown,n=to-from;
  if(n<=0){S.live=null;draw();tick();done&&done();return}
  tween(ms*n,function(f){var pos=from+f*n,i=Math.min(to-1,Math.floor(pos));
    if(f>=1){S.shown=to;S.live=null}else{S.shown=i;S.live={i:i,f:pos-i}}draw();tick()},done)}

/* ---------- drawing ---------- */
function niceStep(x){var p=Math.pow(10,Math.floor(Math.log10(x))),m=x/p;return(m<1.5?1:m<3.5?2:m<7.5?5:10)*p}
function f1(n){return n.toFixed(1)}
function money(n){return'$'+n.toFixed(2)}
var uid=0;
function render(el,R,S){
  var W=Math.max(260,el.clientWidth),H=el.clientHeight,phone=W<430;
  var padL=10,padR=58,right=W-padR,n=R.all.length,slot=(right-padL)/n,bw=Math.max(4,Math.min(17,slot*.62));
  var s='',i,c,shown=countOf(S),cp='cp'+(++uid);
  var xi=function(i){return padL+(i+.5)*slot};

  // legend along the top
  var leg=[],lx=padL+4,ly=14,legs='';
  (R.lines||[]).forEach(function(l){leg.push({c:PEACH,d:1,t:l.t})});
  (R.trend||[]).forEach(function(l){if(l.t)leg.push({c:PEACH,d:1,t:l.t})});
  (R.ma||[]).forEach(function(m){leg.push({c:m===20?ORANGE:TIMB,t:m+' MA'})});
  if(R.type==='level'&&S.reveal){leg.push({c:ORANGE,d:1,t:'your line · '+money(S.line)});leg.push({c:PEACH,band:1,t:R.zoneLabel})}
  leg.forEach(function(g){var w=30+g.t.length*6.5+16;if(lx+w>right+52&&lx>padL+4){lx=padL+4;ly+=19}
    legs+=(g.band?'<rect x="'+lx+'" y="'+(ly-5)+'" width="22" height="10" rx="2" fill="'+g.c+'" opacity=".4"/>':'<line x1="'+lx+'" x2="'+(lx+22)+'" y1="'+ly+'" y2="'+ly+'" stroke="'+g.c+'" stroke-width="'+(g.d?1.5:2.2)+'"'+(g.d?' stroke-dasharray="5 4"':'')+'/>')+'<text class="lvt" style="fill:'+g.c+'" x="'+(lx+29)+'" y="'+(ly+4)+'">'+g.t+'</text>';lx+=w});

  // panels under the price chart
  var pg=14,ph=function(k){var p=R.panels[k];return p==='vol'?(phone?40:48):(phone?74:92)};
  var padT=leg.length?ly+20:18,padB=22,k;
  if(R.panels.length){padB=8;for(k=0;k<R.panels.length;k++)padB+=ph(k)+pg}
  var pb=H-padB,y=function(p){return padT+(R.max-p)/(R.max-R.min)*(pb-padT)};
  el._g={padL:padL,slot:slot,inv:function(py){return R.max-(py-padT)/(pb-padT)*(R.max-R.min)}};

  // price grid
  var st=niceStep((R.max-R.min)/4);
  for(var p=Math.ceil(R.min/st)*st;p<R.max-st*.15;p+=st)
    s+='<line class="g" x1="'+padL+'" x2="'+right+'" y1="'+f1(y(p))+'" y2="'+f1(y(p))+'"/><text class="ax" x="'+(right+9)+'" y="'+f1(y(p)+4)+'">$'+(Math.round(p*100)/100)+'</text>';

  // the zone the member was looking for (after the reveal)
  if(R.zone&&S.reveal){var zy=y(R.zone[1]),zh=y(R.zone[0])-zy;
    s+='<rect x="'+padL+'" y="'+f1(zy)+'" width="'+(right-padL)+'" height="'+f1(zh)+'" fill="'+PEACH+'" opacity=".22"/>'}
  // known horizontal levels
  (R.lines||[]).forEach(function(l){s+='<line class="lv" x1="'+padL+'" x2="'+right+'" y1="'+f1(y(l.p))+'" y2="'+f1(y(l.p))+'"/>'});

  // tap selection column
  if(R.type==='tap'){var colH=H-padT-6;
    if(S.sel!=null)s+='<rect x="'+f1(xi(S.sel)-slot/2)+'" y="'+padT+'" width="'+f1(slot)+'" height="'+colH+'" rx="6" fill="'+ORANGE+'" opacity="'+(S.reveal&&Math.abs(S.sel-R.answer)>(R.tol||0)?'.10':'.22')+'"/>';
    if(S.reveal&&S.sel!==R.answer)s+='<rect x="'+f1(xi(R.answer)-slot/2)+'" y="'+padT+'" width="'+f1(slot)+'" height="'+colH+'" rx="6" fill="none" stroke="'+ORANGE+'" stroke-width="1.5"/>'}

  // panels
  var top=pb+pg;
  for(k=0;k<R.panels.length;k++){var kind=R.panels[k],hgt=ph(k),bot=top+hgt;
    if(kind==='vol'){var vy=function(v){return bot-Math.min(v,2.1)/2.1*hgt};
      s+='<line x1="'+padL+'" x2="'+right+'" y1="'+f1(vy(1))+'" y2="'+f1(vy(1))+'" stroke="'+AXIS+'" stroke-width="1" stroke-dasharray="2 4" opacity=".6"/><text class="vl" x="'+(right+9)+'" y="'+f1(vy(1)+4)+'">avg vol</text>';
      for(i=0;i<shown;i++){c=candleOf(R,S,i);var big=c.v>=1.5,lab=R.vlab?R.vlab.indexOf(i)>=0:big;
        s+='<rect x="'+f1(xi(i)-bw/2)+'" y="'+f1(vy(c.v))+'" width="'+f1(bw)+'" height="'+f1(bot-vy(c.v))+'" rx="1.5" fill="'+(c.c>=c.o?BULL:BEAR)+'" opacity="'+(lab||big?1:.45)+'"/>';
        if(lab&&i<S.shown)s+='<text class="an" x="'+f1(xi(i))+'" y="'+f1(vy(c.v)-5)+'" text-anchor="middle">'+c.v.toFixed(1)+'×</text>'}}
    else if(kind==='rsi'){var ry=function(v){return bot-(Math.max(15,Math.min(85,v))-15)/70*hgt},pts='',lastp=null;
      s+='<rect x="'+padL+'" y="'+f1(ry(70))+'" width="'+(right-padL)+'" height="'+f1(ry(30)-ry(70))+'" fill="'+ISA+'" opacity=".05"/>';
      [70,30].forEach(function(v){s+='<line x1="'+padL+'" x2="'+right+'" y1="'+f1(ry(v))+'" y2="'+f1(ry(v))+'" stroke="'+PEACH+'" stroke-width="1" stroke-dasharray="3 4" opacity=".7"/><text class="vl" x="'+(right+9)+'" y="'+f1(ry(v)+4)+'">'+v+'</text>'});
      s+='<text class="vl" x="'+(padL+4)+'" y="'+f1(top+10)+'" style="fill:'+ISA+';font-weight:600">RSI</text>';
      for(i=0;i<shown&&i<n;i++){var rv=R.ind.rsi[i];if(rv==null)continue;lastp=[xi(i),ry(rv)];pts+=f1(lastp[0])+','+f1(lastp[1])+' '}
      if(pts)s+='<polyline points="'+pts+'" fill="none" stroke="'+ISA+'" stroke-width="1.8" stroke-linejoin="round"/><circle cx="'+f1(lastp[0])+'" cy="'+f1(lastp[1])+'" r="3" fill="'+ISA+'"/><text class="an" x="'+f1(lastp[0]+8)+'" y="'+f1(lastp[1]+4)+'">'+Math.round(R.ind.rsi[Math.min(shown,n)-1])+'</text>'}
    else if(kind==='macd'){var M=R.ind.macd,lo=0,hi=0;for(i=0;i<n;i++){lo=Math.min(lo,M.m[i],M.s[i],M.h[i]);hi=Math.max(hi,M.m[i],M.s[i],M.h[i])}
      var span=(hi-lo)||1;lo-=span*.08;hi+=span*.08;var my=function(v){return bot-(v-lo)/(hi-lo)*hgt},pm='',ps='';
      s+='<line x1="'+padL+'" x2="'+right+'" y1="'+f1(my(0))+'" y2="'+f1(my(0))+'" stroke="'+AXIS+'" stroke-width="1" opacity=".45"/><text class="vl" x="'+(right+9)+'" y="'+f1(my(0)+4)+'">0</text>';
      for(i=0;i<shown&&i<n;i++){var hv=M.h[i],y0=my(0),y1=my(hv);
        s+='<rect x="'+f1(xi(i)-bw/2)+'" y="'+f1(Math.min(y0,y1))+'" width="'+f1(bw)+'" height="'+f1(Math.max(1,Math.abs(y1-y0)))+'" rx="1" fill="'+(hv>=0?BULL:BEAR)+'" opacity=".6"/>';
        pm+=f1(xi(i))+','+f1(my(M.m[i]))+' ';ps+=f1(xi(i))+','+f1(my(M.s[i]))+' '}
      if(pm)s+='<polyline points="'+ps+'" fill="none" stroke="'+ORANGE+'" stroke-width="1.7" stroke-linejoin="round"/><polyline points="'+pm+'" fill="none" stroke="'+ISA+'" stroke-width="1.9" stroke-linejoin="round"/>';
      s+='<text class="vl" x="'+(padL+4)+'" y="'+f1(top+10)+'" style="fill:'+ISA+';font-weight:600">MACD</text><text class="vl" x="'+(padL+46)+'" y="'+f1(top+10)+'" style="fill:'+ORANGE+';font-weight:600">signal</text>'}
    top=bot+pg}

  // entry line for an order the member placed
  if(S.order&&!S.order.ghost){var ey=y(S.order.entryS),ex=xi(Math.min(S.order.i,n-1));
    s+='<line x1="'+f1(ex)+'" x2="'+right+'" y1="'+f1(ey)+'" y2="'+f1(ey)+'" stroke="'+ISA+'" stroke-width="1" stroke-dasharray="3 4" opacity=".55"/><circle cx="'+f1(ex)+'" cy="'+f1(ey)+'" r="4.5" fill="'+CHAR+'" stroke="'+ISA+'" stroke-width="1.5"/>'}

  // moving averages and trend lines, clipped to the price area
  var clip='';
  (R.ma||[]).forEach(function(m){var a=R.ind['sma'+m],pts='';for(i=0;i<shown&&i<n;i++)if(a[i]!=null)pts+=f1(xi(i))+','+f1(y(a[i]))+' ';
    if(pts)clip+='<polyline points="'+pts+'" fill="none" stroke="'+(m===20?ORANGE:TIMB)+'" stroke-width="2" stroke-linejoin="round" opacity=".95"/>'});
  (R.trend||[]).forEach(function(t){var a=t.a,b=t.b,sl=(b[1]-a[1])/(b[0]-a[0]),i0=t.from==null?a[0]:t.from,i1=t.to==null?n-.5:t.to;
    clip+='<line class="lv" x1="'+f1(xi(i0))+'" x2="'+f1(xi(i1))+'" y1="'+f1(y(a[1]+sl*(i0-a[0])))+'" y2="'+f1(y(a[1]+sl*(i1-a[0])))+'"/>'});
  if(clip)s+='<clipPath id="'+cp+'"><rect x="'+padL+'" y="'+(padT-6)+'" width="'+(right-padL)+'" height="'+f1(pb-padT+10)+'"/></clipPath><g clip-path="url(#'+cp+')">'+clip+'</g>';

  // candles
  for(i=0;i<shown;i++){c=candleOf(R,S,i);var col=c.c>=c.o?BULL:BEAR,ct=y(Math.max(c.o,c.c)),bh=Math.max(1.6,Math.abs(y(c.o)-y(c.c)));
    s+='<line x1="'+f1(xi(i))+'" x2="'+f1(xi(i))+'" y1="'+f1(y(c.h))+'" y2="'+f1(y(c.l))+'" stroke="'+col+'" stroke-width="1.6"/><rect x="'+f1(xi(i)-bw/2)+'" y="'+f1(ct)+'" width="'+f1(bw)+'" height="'+f1(bh)+'" rx="1.5" fill="'+col+'"/>'}

  // touches on a level
  if(R.touch&&(R.lines||R.trend||S.reveal))R.touch.forEach(function(t){if(t[0]>=S.shown)return;var q=R.all[t[0]];
    s+='<circle cx="'+f1(xi(t[0]))+'" cy="'+f1(t[1]==='h'?y(q.h)-9:y(q.l)+9)+'" r="3.5" fill="none" stroke="'+PEACH+'" stroke-width="1.6"/>'});

  // notes that appear with the answer
  if(S.reveal)(R.notes||[]).forEach(function(a){if(a.i>=S.shown||a.i<0)return;var q=R.all[a.i],ax=xi(a.i),w=a.t.length*6.2,
      tx=Math.max(padL+w/2+2,Math.min(right-w/2-2,ax)),up=a.at==='h',ay=up?Math.max(padT+4,y(q.h)-22):Math.min(pb-3,y(q.l)+30),l0=up?y(q.h)-6:y(q.l)+6,l1=up?ay+5:ay-12;
    if((up&&l1<l0)||(!up&&l1>l0))s+='<line x1="'+f1(ax)+'" x2="'+f1(ax)+'" y1="'+f1(l0)+'" y2="'+f1(l1)+'" stroke="'+ISA+'" stroke-width="1.2" opacity=".7"/>';
    s+='<text class="an" x="'+f1(tx)+'" y="'+f1(ay)+'" text-anchor="middle">'+a.t+'</text>'});

  // the line the member drags
  if(R.type==='level'&&S.line!=null){var dy=y(S.line),dlab=money(S.line),dw=dlab.length*6.6+34;
    s+='<line x1="'+padL+'" x2="'+right+'" y1="'+f1(dy)+'" y2="'+f1(dy)+'" stroke="'+ORANGE+'" stroke-width="2"'+(S.reveal?' stroke-dasharray="6 5"':'')+'/>';
    if(!S.reveal)s+='<rect x="'+(padL+4)+'" y="'+f1(dy-12)+'" width="'+f1(dw)+'" height="24" rx="12" fill="'+ORANGE+'"/>'+
       '<path d="M'+(padL+15)+' '+f1(dy-5)+'l4-4 4 4M'+(padL+15)+' '+f1(dy+5)+'l4 4 4-4" fill="none" stroke="'+CHAR+'" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'+
       '<text x="'+(padL+30)+'" y="'+f1(dy+4)+'" font-size="11.5" font-weight="700" fill="'+CHAR+'">'+dlab+'</text>'}

  // live price tag
  if(shown){var pr=priceOf(R,S),py=y(pr);
    s+='<rect x="'+(right+3)+'" y="'+f1(py-10)+'" width="'+(padR-6)+'" height="20" rx="5" fill="'+ISA+'"/><text x="'+(right+padR/2)+'" y="'+f1(py+4)+'" text-anchor="middle" font-size="11" font-weight="700" fill="'+CHAR+'">'+pr.toFixed(2)+'</text>'}

  el.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" aria-hidden="true">'+legs+s+'</svg>';
}

/* ---------- screens ---------- */
function show(id){['home','play','results'].forEach(function(k){$('#'+k).hidden=k!==id})}
function setDone(set){return set.levels.filter(function(id){return store[id]===1}).length}
function pips(set){return set.levels.map(function(id){return'<i class="'+(store[id]===1?'hit':store[id]===0?'miss':'')+'"></i>'}).join('')}
function showHome(){gen++;cancelAnimationFrame(raf);R=null;Q=null;show('home');
  var done=0,next=-1;SETS.forEach(function(set,i){var d=setDone(set);done+=d;if(next<0&&d<set.levels.length)next=i});
  var h='';SETS.forEach(function(set,i){var d=setDone(set),full=d===set.levels.length;
    h+='<a class="set'+(full?' full':'')+'" href="#'+set.id+'"><span class="sart">'+ART[set.id]+'</span><span class="sbody"><span class="snum">set 0'+(i+1)+'</span><b>'+set.name+'</b><span class="sbl">'+set.blurb+'</span>'+
       '<span class="sfoot"><span class="pips">'+pips(set)+'</span><span class="scount">'+(d?d+' of '+set.levels.length+' read':set.levels.length+' charts')+'</span></span></span></a>'});
  $('#sets').innerHTML=h;
  var cta=$('#cta');
  if(next<0){cta.innerHTML='run it again '+IC.arrow;cta.href='#'+SETS[0].id}
  else{cta.innerHTML=(done?'continue: ':'start with ')+SETS[next].name+' '+IC.arrow;cta.href='#'+SETS[next].id}
  $('#tally').textContent=done?done+' of '+TOTAL+' charts read correctly so far':SETS.length+' sets · '+TOTAL+' charts';
  $('#reset').hidden=!Object.keys(store).length;
  window.scrollTo(0,0)}
function startSet(si){Q={si:si,ids:SETS[si].levels.slice(),pos:0,res:{},single:false};show('play');
  $('#setname').textContent=SETS[si].name;$('#setnum').textContent='set 0'+(si+1)+' of 0'+SETS.length;startLevel()}

function renderPath(){var h='';Q.ids.forEach(function(id,i){var r=Q.res[id],cl=i===Q.pos&&S.phase!=='done'?'now':r===1?'hit':r===0?'miss':'';
  if(i)h+='<i class="'+(i<=Q.pos?'on':'')+'"></i>';
  h+='<span class="'+cl+'">'+(r===1&&cl!=='now'?IC.check:(i+1))+'</span>'});pathEl.innerHTML=h}
function renderAsk(){askEl.innerHTML='<div class="eyebrow">chart '+(Q.pos+1)+' of '+Q.ids.length+' · '+R.name+'</div><h2>'+R.title+'</h2><p>'+R.body+'</p>'}
function renderControls(){var off=S.phase!=='ask'?' disabled':'',h='';
  if(R.type==='tap'){h='<button class="btn" id="go"'+(S.sel==null||off?' disabled':'')+'>that is the one '+IC.arrow+'</button><p class="hint">Tap the chart to choose a day.</p>'}
  else if(R.type==='level'){h='<div class="readout"><span>your line</span><b id="lineval">'+money(S.line)+'</b></div><button class="btn" id="go"'+off+'>lock it in '+IC.arrow+'</button>'}
  else if(R.type==='signals'){h='<div class="sigs">';R.signals.forEach(function(g,i){h+='<button class="sig" type="button" data-i="'+i+'" aria-pressed="'+(S.picks[i]?'true':'false')+'"'+off+'><span class="box">'+IC.check+'</span><span>'+g.t+'</span></button>'});
    h+='</div><button class="btn" id="go"'+off+'>check my read '+IC.arrow+'</button><p class="hint">Switch on only what you can see. None, some or all can be true.</p>'}
  else{R.choices.forEach(function(c){var k=c[0]==='call'?'call':c[0]==='put'?'put':'wait';
    h+='<button class="ord '+k+'" data-c="'+c[0]+'"'+off+'><span class="ico">'+(k==='call'?IC.up:k==='put'?IC.down:IC.wait)+'</span><span><b>'+c[1]+'</b><small>'+c[2]+'</small></span></button>'})}
  actEl.innerHTML=h;
  var go=$('#go');if(go)go.onclick=commit;
  [].forEach.call(actEl.querySelectorAll('.ord'),function(b){b.onclick=function(){place(b.getAttribute('data-c'))}});
  [].forEach.call(actEl.querySelectorAll('.sig'),function(b){b.onclick=function(){var i=+b.getAttribute('data-i');S.picks[i]=!S.picks[i];b.setAttribute('aria-pressed',S.picks[i]?'true':'false')}});
}
function dl(d){return(d<0?'-':'')+Math.abs(d).toFixed(2).replace(/^0/,'')}
function renderTicket(){var o=S.order;
  tickEl.innerHTML='<div class="ticket'+(o.ghost?' ghost':'')+'"><div class="tmain"><div class="th"><span>'+(o.ghost?'the '+o.type+' you did not buy':'your practice order')+'</span><span id="tday"></span></div>'+
    '<div class="contract">1 '+o.type+' · $'+o.K+' strike · 30 days</div>'+
    '<div class="trow"><div><span>'+(o.ghost?'price then':'paid')+'</span><b>'+money(o.paid)+'</b></div><div><span>now</span><b id="tnow"></b></div><div><span>profit / loss</span><b id="tpl"></b></div></div></div>'+
    '<div class="delta"><div class="dl"><span>delta</span><b id="tdel"></b></div><div class="gauge"><i id="tg"></i><u style="left:'+(Math.abs(o.d0)*100).toFixed(1)+'%"></u></div><p id="tcap"></p></div></div>';
  actEl.innerHTML='<div class="watch" id="watch">the next days are printing…</div><div id="fbslot"></div>';
  if(window.innerWidth<=860)$('#chart').scrollIntoView({behavior:RM?'auto':'smooth',block:'start'});
  tick()}
function quote(){var o=S.order,days=30-(now()-o.t0),q=opt(o.type,priceOf(R,S),o.K,days);return{p:q.p,d:q.d,pl:(q.p-o.paid)*100,day:Math.max(0,Math.round(30-days))}}
function tick(){if(!S.order||!$('#tnow'))return;var o=S.order,q=quote(),a=Math.abs(q.d);
  $('#tday').textContent=q.day?'day '+q.day+' of 30':'opening day';
  $('#tnow').textContent=money(q.p);
  var pl=$('#tpl');pl.textContent=(q.pl<0?'-':'+')+'$'+Math.abs(Math.round(q.pl));pl.className=q.pl<0?'dn':'up';
  $('#tdel').textContent=dl(q.d);$('#tg').style.width=(a*100).toFixed(1)+'%';
  $('#tcap').textContent='For each $1 the stock '+(o.type==='call'?'rises':'falls')+', this contract gains about $'+a.toFixed(2)+'. It started at '+dl(o.d0)+'.'}
function revealSignals(){var h='<div class="sigs done">';R.signals.forEach(function(g,i){var mine=!!S.picks[i],good=mine===g.on;
  h+='<div class="sig '+(g.on?'yes':'no')+(good?'':' wrong')+'"><span class="box">'+(g.on?IC.check:IC.cross)+'</span><span><b>'+g.t+'</b><small>'+g.why+(good?'':' <em>'+(mine?'You switched this on.':'You left this off.')+'</em>')+'</small></span></div>'});
  return h+'</div>'}
function feedback(){var pl='';
  if(S.order){var q=quote();pl='$'+Math.abs(Math.round(q.pl))}
  var f=R.fb(S,R,pl),ok=f.ok!=null?f.ok:S.choice===R.right,id=R.id;
  Q.res[id]=ok?1:0;store[id]=ok?1:0;save();S.phase='done';renderPath();
  var lastOne=Q.single||Q.pos===Q.ids.length-1;
  var h='<div class="fb'+(ok?'':' miss')+'"><div class="v">'+f.v+'</div><p>'+f.t+'</p>'+
    '<a class="rv" href="'+MODULE+R.review[1]+'" target="_blank" rel="noopener">in the module: '+R.review[0].split(' · ').pop()+' '+IC.arrow+'</a>'+
    '<div class="fbtns">'+(ok?'':'<button class="btn ghost" id="retry">'+IC.redo+' try this chart again</button>')+
    '<button class="btn" id="next">'+(Q.single?'back to your results':lastOne?'see how you read them':'next chart')+' '+IC.arrow+'</button></div></div>';
  var slot=$('#fbslot');if(slot){var w=$('#watch');if(w)w.remove();slot.innerHTML=h}else actEl.innerHTML=h;
  $('#next').onclick=function(){if(lastOne)finish();else{Q.pos++;startLevel()}};
  var rt=$('#retry');if(rt)rt.onclick=function(){startLevel()};
  if(window.innerWidth<=860){var fb=actEl.querySelector('.fb');if(fb&&fb.scrollIntoView)fb.scrollIntoView({behavior:RM?'auto':'smooth',block:'nearest'})}
}

/* ---------- one chart ---------- */
function startLevel(){gen++;cancelAnimationFrame(raf);
  R=L[Q.ids[Q.pos]];
  S={phase:'intro',shown:0,live:null,wig:null,wigT:0,sel:null,line:R.lineStart||null,choice:null,order:null,reveal:false,picks:[]};
  show('play');liveEl.hidden=true;tickEl.innerHTML='';
  plot.className=(R.type==='tap'?'tap':R.type==='level'?'drag':'')+(R.panels.length>1?' tall':'');
  plot.setAttribute('aria-label',R.type==='tap'?'price chart. use the left and right arrow keys to choose a day.':R.type==='level'?'price chart. use the up and down arrow keys to move the line.':'price chart');
  renderPath();renderAsk();renderControls();draw();
  window.scrollTo({top:0,behavior:'auto'});
  play(R.ask,RM?0:70,function(){if(R.wig){startWig();return}S.phase='ask';renderControls();draw()});
}
function startWig(){var c=R.all[R.ask],g=gen,t0=performance.now(),hi=c.o,W=R.wig;
  S.wigT=.5;liveEl.hidden=false;
  var open=function(){if(S.phase==='intro'){S.phase='ask';renderControls()}};
  if(RM){S.wig={o:c.o,l:c.l,h:W.base+.12,c:W.base,v:.9};open();draw();return}
  S.wig={o:c.o,l:c.o,h:c.o,c:c.o,v:.4};
  (function loop(){requestAnimationFrame(function(t){if(g!==gen||!S.wig||S.wigStop)return;
    var k=(t-t0)/1000,target=W.base+Math.sin(k*2.1)*W.amp+Math.sin(k*6.3)*W.amp*.35,r=Math.min(1,k/.9);
    var cu=lerp(c.o,target,ease(r));hi=Math.max(hi,cu);if(r>=1)open();
    S.wig={o:c.o,l:lerp(c.o,c.l,Math.min(1,k/.4)),h:hi+.04,c:cu,v:.4+.5*r};draw();loop()})})()}
function commit(){if(S.phase!=='ask')return;
  if(R.type==='tap'&&S.sel==null)return;
  S.phase='play';S.reveal=true;plot.className=plot.className.replace(/tap|drag/,'');
  actEl.innerHTML=(R.type==='signals'?revealSignals():'')+'<div class="watch" id="watch">watch what happens next…</div><div id="fbslot"></div>';draw();
  var g=gen;setTimeout(function(){if(g===gen)play(R.all.length,RM?0:430,feedback)},RM?0:500)}
function place(choice){if(S.phase!=='ask')return;
  S.phase='play';S.choice=choice;
  var mine=choice==='call'||choice==='put',type=mine?choice:R.favor,entryS=priceOf(R,S),K=Math.round(entryS),q=opt(type,entryS,K,30);
  S.order={type:type,ghost:!mine,K:K,entryS:entryS,t0:now(),paid:q.p,d0:q.d,i:countOf(S)-1};
  renderTicket();
  var g=gen,run=function(){if(g!==gen)return;S.reveal=true;draw();play(R.all.length,RM?0:560,feedback)};
  if(S.wig){var w=S.wig,c=R.all[R.ask];S.wigStop=true;
    setTimeout(function(){if(g!==gen)return;tween(RM?0:1100,function(f){S.wigT=.5+.5*f;S.wig={o:c.o,l:c.l,h:lerp(w.h,c.h,Math.min(1,f*2.2)),c:f<.3?lerp(w.c,c.h-.05,f/.3):lerp(c.h-.05,c.c,ease((f-.3)/.7)),v:lerp(w.v,c.v,f)};draw();tick()},
      function(){S.wig=null;S.wigStop=false;S.wigT=0;S.shown=R.ask+1;liveEl.hidden=true;S.reveal=true;draw();tick();setTimeout(run,RM?0:450)})},RM?0:350);
  }else setTimeout(run,RM?0:450);
}
function finish(){gen++;cancelAnimationFrame(raf);R=null;
  var set=SETS[Q.si],ids=set.levels,n=ids.filter(function(id){return Q.res[id]===1}).length,T=ids.length,nx=SETS[Q.si+1];
  var line=n===T?'every read lined up with the chart.':n>=T/2?'solid reads. the ones you missed are worth a second look.':'this is what practice is for. try the missed ones again, or revisit the module.';
  var h='<div class="rtop"><div class="eyebrow">chart challenge · '+set.name+'</div><h2>you read <b>'+n+'</b> of '+T+' charts.</h2><p>'+line+'</p></div><div class="rlist">';
  ids.forEach(function(id,i){var ok=Q.res[id]===1,lv=L[id];
    h+='<div class="rrow'+(ok?' hit':'')+'"><span class="m">'+(ok?IC.check:(i+1))+'</span><span class="t"><b>'+lv.name+'</b><small>'+lv.review[0]+'</small></span>'+
      (ok?'':'<span class="ra"><button class="lk" data-i="'+i+'">try again</button><a class="lk" href="'+MODULE+lv.review[1]+'" target="_blank" rel="noopener">review</a></span>')+'</div>'});
  h+='</div><div class="rbtns">'+(nx?'<a class="btn" href="#'+nx.id+'">next set: '+nx.name+' '+IC.arrow+'</a>':'<a class="btn" href="'+MODULE+'">back to technical analysis '+IC.arrow+'</a>')+
     '<a class="btn ghost" href="#">all practice sets</a></div>'+
     '<div class="pnote"><b>practice only.</b> Every chart here is made up, and charts deal in odds, not promises. This practice covers one skill, reading the chart. A real decision also weighs the contract you choose, your plan and your risk, and how you manage the trade. Nothing here is advice.</div>';
  var r=$('#results');r.innerHTML=h;show('results');
  [].forEach.call(r.querySelectorAll('button.lk'),function(b){b.onclick=function(){Q.pos=+b.getAttribute('data-i');Q.single=true;startLevel()}});
  window.scrollTo({top:0,behavior:'auto'})}

/* ---------- chart input ---------- */
function pt(e){var b=plot.getBoundingClientRect();return{x:e.clientX-b.left,y:e.clientY-b.top}}
function setLine(p){S.line=Math.round(Math.max(R.min+.2,Math.min(R.max-.4,p))*20)/20;var lv=$('#lineval');if(lv)lv.textContent=money(S.line);draw()}
function setSel(i){if(i<0||i>=S.shown)return;S.sel=i;var go=$('#go');if(go)go.disabled=false;draw()}
function bind(){var dragging=false;
  plot.addEventListener('pointerdown',function(e){if(!R||S.phase!=='ask')return;var p=pt(e),g=plot._g;
    if(R.type==='tap')setSel(Math.floor((p.x-g.padL)/g.slot));
    else if(R.type==='level'){dragging=true;try{plot.setPointerCapture(e.pointerId)}catch(_){}setLine(g.inv(p.y));e.preventDefault()}});
  plot.addEventListener('pointermove',function(e){if(dragging&&R&&S.phase==='ask')setLine(plot._g.inv(pt(e).y))});
  ['pointerup','pointercancel'].forEach(function(ev){plot.addEventListener(ev,function(){dragging=false})});
  plot.addEventListener('keydown',function(e){if(!R||S.phase!=='ask')return;var k=e.key;
    if(R.type==='tap'&&(k==='ArrowLeft'||k==='ArrowRight')){setSel(S.sel==null?S.shown-1:S.sel+(k==='ArrowLeft'?-1:1));e.preventDefault()}
    else if(R.type==='level'&&(k==='ArrowUp'||k==='ArrowDown')){setLine(S.line+(k==='ArrowUp'?.1:-.1));e.preventDefault()}
    else if(k==='Enter'&&(R.type==='tap'||R.type==='level')){commit();e.preventDefault()}});
  window.addEventListener('resize',function(){draw()});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){draw()});
  $('#reset').onclick=function(){store={};save();showHome()};
}

/* ---------- routes: #basics, #levels … open a set; anything else is the lobby ---------- */
function route(){var h=location.hash.slice(1);for(var i=0;i<SETS.length;i++)if(SETS[i].id===h){startSet(i);return}showHome()}

/* ---------- review sheet: ?sheet=1 draws every chart, before and after, with no animation ---------- */
function sheet(){document.body.className='sheet';var h='';
  var only=(/[?&]set=([a-z]+)/.exec(location.search)||[])[1];
  SETS.forEach(function(set){if(only&&set.id!==only)return;set.levels.forEach(function(id){h+='<div class="shc"><b>'+set.name+' · '+id+' ('+L[id].type+')</b><div class="shp" data-id="'+id+'" data-k="a"></div><div class="shp" data-id="'+id+'" data-k="b"></div></div>'})});
  document.body.innerHTML='<div class="shg">'+h+'</div>';
  [].forEach.call(document.querySelectorAll('.shp'),function(el){var lv=L[el.getAttribute('data-id')],end=el.getAttribute('data-k')==='b';
    if(lv.panels.length>1)el.className+=' tall';
    var st={shown:end?lv.all.length:lv.ask,live:null,wig:null,sel:end&&lv.type==='tap'?lv.answer:null,line:lv.type==='level'?(end?(lv.zone[0]+lv.zone[1])/2:lv.lineStart):null,order:null,reveal:end,picks:[]};
    if(!end&&lv.liveC){var c=lv.liveC;st.wig={o:c.o,l:c.l,h:lv.wig.base+.2,c:lv.wig.base,v:.9}}
    render(el,lv,st)})}

function init(){
  if(/[?&]sheet=1/.test(location.search)){sheet();return}
  plot=$('#plot');askEl=$('#ask');actEl=$('#act');pathEl=$('#path');liveEl=$('#live');tickEl=$('#tick');
  bind();window.addEventListener('hashchange',route);route();
}
init();
})();
