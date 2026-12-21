/* demystified practice · app
   The page: lobby, one rep at a time, charts, chains, progress. Needs lib.js and one module file. */
(function(){
'use strict';
var P=window.Practice,KEYS=Object.keys(P.modules),M=P.modules[window.PRACTICE_KEY||KEYS[0]];
if(!M)return;
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var $=function(s,el){return(el||document).querySelector(s)},$$=function(s,el){return[].slice.call((el||document).querySelectorAll(s))};
var PEACH='#F9BC8A',ORANGE='#FF993F',ISA='#F9F6F1',TIMB='#D6D1CB',CHAR='#3A3F4A',BULL='#3FA36C',BEAR='#D0604A',AXIS='#B9B5B0';
var G=P.STAGE,SKILLS=M.skills,BYID={};SKILLS.forEach(function(s){BYID[s.id]=s});
function days(n){return n+(n===1?' day':' days')}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
var IC={
  up:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 18L18 6M9 6h9v9"/></svg>',
  down:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 9v9H9"/></svg>',
  wait:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  arrow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  cross:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>',
  redo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v5h5"/></svg>',
  mix:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>'
};

/* ---------- saved progress (this browser only) ---------- */
var KEY='dm-practice-'+M.key+'-v1',store;
try{store=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){store=null}
if(!store||typeof store!=='object')store={};
store.sk=store.sk||{};store.conf=store.conf||{g:[0,0],f:[0,0],s:[0,0]};store.rules=store.rules||[];
function save(){try{localStorage.setItem(KEY,JSON.stringify(store))}catch(e){}}
function st(id){return store.sk[id]||(store.sk[id]={g:0,c:0,n:0,ok:0,real:0})}
function stageOf(sk){var s=st(sk.id);return s.g<G.guided?'guided':s.c<G.own?'own':(sk.real&&!s.real)?'real':'done'}
function tot(){var n=0,ok=0,done=0;SKILLS.forEach(function(sk){var s=st(sk.id);n+=s.n;ok+=s.ok;if(stageOf(sk)==='done')done++});return{n:n,ok:ok,done:done}}

/* ---------- small helpers ---------- */
function lerp(a,b,f){return a+(b-a)*f}
function f1(n){return n.toFixed(1)}
var gen=0,raf=0;
function tween(ms,step,done){var g=gen;if(RM||P.fast||ms<=0){step(1);done&&done();return}
  var t0=performance.now();(function tk(){raf=requestAnimationFrame(function(t){if(g!==gen)return;
    var f=Math.min(1,Math.max(0,(t-t0)/ms));step(f);if(f<1)tk();else done&&done()})})()}
function partial(c,f){if(f>=1)return c;
  var lo=c.o-(c.o-c.l)*Math.min(1,f/.5),hi=c.o+(c.h-c.o)*Math.min(1,f/.8);
  var cu=c.o+(c.c-c.o)*f+Math.sin(f*Math.PI*3)*(c.h-c.l)*.12*(1-f);cu=Math.max(c.l,Math.min(c.h,cu));
  return{o:c.o,c:cu,h:Math.max(hi,cu,c.o),l:Math.min(lo,cu,c.o),v:c.v*(.3+.7*f)}}

/* ---------- chart ---------- */
function prepView(V,rep){if(V._all)return V;var all=V.candles.concat(V.after||[]),lo=1e18,hi=-1e18,rv=(rep&&rep.reveal)||{};
  all.forEach(function(c){lo=Math.min(lo,c.l);hi=Math.max(hi,c.h)});
  (V.lines||[]).concat(rv.lines||[]).forEach(function(l){lo=Math.min(lo,l.p);hi=Math.max(hi,l.p)});
  (V.zones||[]).concat(rv.zones||[]).forEach(function(z){lo=Math.min(lo,z.lo);hi=Math.max(hi,z.hi)});
  V._ind=P.ind(V);(V.ma||[]).forEach(function(n){V._ind.sma[n].forEach(function(x){if(x!=null){lo=Math.min(lo,x);hi=Math.max(hi,x)}})});
  var pad=(hi-lo)*.1||1;V._all=all;V._min=lo-pad;V._max=hi+pad*1.3;V.panels=V.panels||[];return V}
function niceStep(x){var p=Math.pow(10,Math.floor(Math.log10(x))),m=x/p;return(m<1.5?1:m<3.5?2:m<7.5?5:10)*p}
function tag(p){return p>=1000?p.toFixed(0):p.toFixed(2)}
function axisLabel(p,st){return'$'+(st>=1?Math.round(p):p.toFixed(st>=.1?1:2))}
var uid=0;
/* S = {shown, live:{i,f}, sel, line, reveal:bool, order, band} */
function drawChart(el,V,S,rep){
  var W=Math.max(260,el.clientWidth),H=el.clientHeight,phone=W<430,rv=(S.reveal&&rep&&rep.reveal)||{};
  var padL=10,padR=58,right=W-padR,all=V._all,n=all.length,slot=(right-padL)/n,bw=Math.max(3.5,Math.min(17,slot*.62));
  var s='',i,c,shown=S.shown+(S.live?1:0),cp='cp'+(++uid),xi=function(i){return padL+(i+.5)*slot};
  var cd=function(i){if(i<S.shown)return all[i];if(S.live&&S.live.i===i)return partial(all[i],S.live.f);return null};
  var lines=(V.lines||[]).concat(rv.lines||[]),zones=(V.zones||[]).concat(rv.zones||[]),trend=(V.trend||[]).concat(rv.trend||[]);
  // legend
  var leg=[],lx=padL+4,ly=14,legs='';
  lines.forEach(function(l){if(l.t)leg.push({c:PEACH,d:1,t:l.t})});
  trend.forEach(function(l){if(l.t)leg.push({c:PEACH,d:1,t:l.t})});
  zones.forEach(function(z){if(z.t)leg.push({c:PEACH,band:1,t:z.t})});
  (V.ma||[]).forEach(function(m,k){leg.push({c:k===0?ORANGE:k===1?TIMB:'#9DB7C9',t:m+' MA'})});
  if(S.line!=null&&S.reveal)leg.push({c:ORANGE,d:1,t:'your line · $'+tag(S.line)});
  leg.forEach(function(g){var w=30+g.t.length*6.5+16;if(lx+w>right+52&&lx>padL+4){lx=padL+4;ly+=19}
    legs+=(g.band?'<rect x="'+lx+'" y="'+(ly-5)+'" width="22" height="10" rx="2" fill="'+g.c+'" opacity=".4"/>':'<line x1="'+lx+'" x2="'+(lx+22)+'" y1="'+ly+'" y2="'+ly+'" stroke="'+g.c+'" stroke-width="'+(g.d?1.5:2.2)+'"'+(g.d?' stroke-dasharray="5 4"':'')+'/>')+'<text class="lvt" style="fill:'+g.c+'" x="'+(lx+29)+'" y="'+(ly+4)+'">'+esc(g.t)+'</text>';lx+=w});
  var pg=14,ph=function(k){return V.panels[k]==='vol'?(phone?40:48):(phone?72:90)},padT=leg.length?ly+20:18,padB=22,k;
  if(V.panels.length){padB=8;for(k=0;k<V.panels.length;k++)padB+=ph(k)+pg}
  var pb=H-padB,y=function(p){return padT+(V._max-p)/(V._max-V._min)*(pb-padT)};
  el._g={padL:padL,slot:slot,n:n,inv:function(py){return V._max-(py-padT)/(pb-padT)*(V._max-V._min)}};
  var stp=niceStep((V._max-V._min)/4);
  for(var p=Math.ceil(V._min/stp)*stp;p<V._max-stp*.15;p+=stp)
    s+='<line class="g" x1="'+padL+'" x2="'+right+'" y1="'+f1(y(p))+'" y2="'+f1(y(p))+'"/><text class="ax" x="'+(right+9)+'" y="'+f1(y(p)+4)+'">'+axisLabel(p,stp)+'</text>';
  zones.forEach(function(z){s+='<rect x="'+padL+'" y="'+f1(y(z.hi))+'" width="'+(right-padL)+'" height="'+f1(Math.max(2,y(z.lo)-y(z.hi)))+'" fill="'+PEACH+'" opacity=".22"/>'});
  lines.forEach(function(l){s+='<line class="lv" x1="'+padL+'" x2="'+right+'" y1="'+f1(y(l.p))+'" y2="'+f1(y(l.p))+'"/>'});
  // tapped day, and the day(s) that were right
  var colH=H-padT-6,col=function(i,fill,op,stroke){return'<rect x="'+f1(xi(i)-slot/2)+'" y="'+padT+'" width="'+f1(slot)+'" height="'+colH+'" rx="5" fill="'+(fill||'none')+'" opacity="'+(op||1)+'"'+(stroke?' stroke="'+stroke+'" stroke-width="1.5"':'')+'/>'};
  if(S.sel!=null)s+=col(S.sel,ORANGE,S.reveal?.12:.22);
  if(S.reveal&&rv.tap!=null)[].concat(rv.tap).forEach(function(i){s+=col(i,null,1,ORANGE)});
  // panels
  var top=pb+pg;
  for(k=0;k<V.panels.length;k++){var kind=V.panels[k],hgt=ph(k),bot=top+hgt;
    if(kind==='vol'){var vmax=1.6;for(i=0;i<n;i++)vmax=Math.max(vmax,all[i].v);vmax*=1.12;var vy=function(v){return bot-Math.min(v,vmax)/vmax*hgt};
      s+='<line x1="'+padL+'" x2="'+right+'" y1="'+f1(vy(1))+'" y2="'+f1(vy(1))+'" stroke="'+AXIS+'" stroke-width="1" stroke-dasharray="2 4" opacity=".6"/><text class="vl" x="'+(right+9)+'" y="'+f1(vy(1)+4)+'">avg vol</text>';
      for(i=0;i<shown;i++){c=cd(i);var lab=V.vlab&&V.vlab.indexOf(i)>=0;
        s+='<rect x="'+f1(xi(i)-bw/2)+'" y="'+f1(vy(c.v))+'" width="'+f1(bw)+'" height="'+f1(bot-vy(c.v))+'" rx="1.5" fill="'+(c.c>=c.o?BULL:BEAR)+'" opacity="'+(lab||c.v>=1.5?1:.5)+'"/>';
        if(lab&&i<S.shown)s+='<text class="an" x="'+f1(xi(i))+'" y="'+f1(vy(c.v)-5)+'" text-anchor="middle">'+c.v.toFixed(1)+'×</text>'}}
    else if(kind==='rsi'){var ry=function(v){return bot-(Math.max(15,Math.min(85,v))-15)/70*hgt},pts='',lastp=null,lr=null;
      s+='<rect x="'+padL+'" y="'+f1(ry(70))+'" width="'+(right-padL)+'" height="'+f1(ry(30)-ry(70))+'" fill="'+ISA+'" opacity=".05"/>';
      [70,30].forEach(function(v){s+='<line x1="'+padL+'" x2="'+right+'" y1="'+f1(ry(v))+'" y2="'+f1(ry(v))+'" stroke="'+PEACH+'" stroke-width="1" stroke-dasharray="3 4" opacity=".7"/><text class="vl" x="'+(right+9)+'" y="'+f1(ry(v)+4)+'">'+v+'</text>'});
      s+='<text class="vl" x="'+(padL+4)+'" y="'+f1(top+10)+'" style="fill:'+ISA+';font-weight:600">RSI</text>';
      for(i=0;i<shown&&i<n;i++){var q=V._ind.rsi[i];if(q==null)continue;lr=q;lastp=[xi(i),ry(q)];pts+=f1(lastp[0])+','+f1(lastp[1])+' '}
      if(pts)s+='<polyline points="'+pts+'" fill="none" stroke="#C9A6F5" stroke-width="1.9" stroke-linejoin="round"/><circle cx="'+f1(lastp[0])+'" cy="'+f1(lastp[1])+'" r="3" fill="#C9A6F5"/><text class="an" x="'+f1(Math.min(lastp[0]+8,right-18))+'" y="'+f1(lastp[1]-7)+'">'+Math.round(lr)+'</text>'}
    else if(kind==='macd'){var Mi=V._ind.macd,lo=0,hi=0;for(i=0;i<n;i++){lo=Math.min(lo,Mi.m[i],Mi.s[i],Mi.h[i]);hi=Math.max(hi,Mi.m[i],Mi.s[i],Mi.h[i])}
      var sp=(hi-lo)||1;lo-=sp*.08;hi+=sp*.08;var my=function(v){return bot-(v-lo)/(hi-lo)*hgt},pm='',ps='';
      s+='<line x1="'+padL+'" x2="'+right+'" y1="'+f1(my(0))+'" y2="'+f1(my(0))+'" stroke="'+AXIS+'" stroke-width="1" opacity=".45"/><text class="vl" x="'+(right+9)+'" y="'+f1(my(0)+4)+'">0</text>';
      for(i=0;i<shown&&i<n;i++){var hv=Mi.h[i],y0=my(0),y1=my(hv);
        s+='<rect x="'+f1(xi(i)-bw/2)+'" y="'+f1(Math.min(y0,y1))+'" width="'+f1(bw)+'" height="'+f1(Math.max(1,Math.abs(y1-y0)))+'" rx="1" fill="'+(hv>=0?BULL:BEAR)+'" opacity=".6"/>';
        pm+=f1(xi(i))+','+f1(my(Mi.m[i]))+' ';ps+=f1(xi(i))+','+f1(my(Mi.s[i]))+' '}
      if(pm)s+='<polyline points="'+ps+'" fill="none" stroke="'+ORANGE+'" stroke-width="1.7" stroke-linejoin="round"/><polyline points="'+pm+'" fill="none" stroke="'+ISA+'" stroke-width="1.9" stroke-linejoin="round"/>';
      s+='<text class="vl" x="'+(padL+4)+'" y="'+f1(top+10)+'" style="fill:'+ISA+';font-weight:600">MACD</text><text class="vl" x="'+(padL+46)+'" y="'+f1(top+10)+'" style="fill:'+ORANGE+';font-weight:600">signal</text>'}
    top=bot+pg}
  // entry line of a practice order
  if(S.order&&!S.order.ghost){var ey=y(S.order.entryS),ex=xi(Math.min(S.order.i,n-1));
    s+='<line x1="'+f1(ex)+'" x2="'+right+'" y1="'+f1(ey)+'" y2="'+f1(ey)+'" stroke="'+ISA+'" stroke-width="1" stroke-dasharray="3 4" opacity=".55"/><circle cx="'+f1(ex)+'" cy="'+f1(ey)+'" r="4.5" fill="'+CHAR+'" stroke="'+ISA+'" stroke-width="1.5"/>'}
  // moving averages and trend lines, clipped to the price area
  var clip='';
  (V.ma||[]).forEach(function(m,k){var a=V._ind.sma[m],pts='';for(i=0;i<shown&&i<n;i++)if(a[i]!=null)pts+=f1(xi(i))+','+f1(y(a[i]))+' ';
    if(pts)clip+='<polyline points="'+pts+'" fill="none" stroke="'+(k===0?ORANGE:k===1?TIMB:'#9DB7C9')+'" stroke-width="2" stroke-linejoin="round" opacity=".95"/>'});
  trend.forEach(function(t){var a=t.a,b=t.b,sl=(b[1]-a[1])/(b[0]-a[0]),i0=t.from==null?a[0]:t.from,i1=t.to==null?n-.5:t.to;
    clip+='<line class="lv" x1="'+f1(xi(i0))+'" x2="'+f1(xi(i1))+'" y1="'+f1(y(a[1]+sl*(i0-a[0])))+'" y2="'+f1(y(a[1]+sl*(i1-a[0])))+'"/>'});
  if(clip)s+='<clipPath id="'+cp+'"><rect x="'+padL+'" y="'+(padT-6)+'" width="'+(right-padL)+'" height="'+f1(pb-padT+10)+'"/></clipPath><g clip-path="url(#'+cp+')">'+clip+'</g>';
  // candles
  for(i=0;i<shown;i++){c=cd(i);var colr=c.c>=c.o?BULL:BEAR,ct=y(Math.max(c.o,c.c)),bh=Math.max(1.6,Math.abs(y(c.o)-y(c.c)));
    s+='<line x1="'+f1(xi(i))+'" x2="'+f1(xi(i))+'" y1="'+f1(y(c.h))+'" y2="'+f1(y(c.l))+'" stroke="'+colr+'" stroke-width="1.6"/><rect x="'+f1(xi(i)-bw/2)+'" y="'+f1(ct)+'" width="'+f1(bw)+'" height="'+f1(bh)+'" rx="1.5" fill="'+colr+'"/>'}
  // touches, marks (always) and notes (after the answer)
  (V.touch||[]).concat(rv.touch||[]).forEach(function(t){if(t[0]>=S.shown)return;var q=all[t[0]];
    s+='<circle cx="'+f1(xi(t[0]))+'" cy="'+f1(t[1]==='h'?y(q.h)-9:y(q.l)+9)+'" r="3.5" fill="none" stroke="'+PEACH+'" stroke-width="1.6"/>'});
  var note=function(a,colr){if(a.i>=S.shown||a.i<0)return;var q=all[a.i],ax=xi(a.i),w=a.t.length*6.2,tx=Math.max(padL+w/2+2,Math.min(right-w/2-2,ax)),up=a.at!=='l',
      ay=up?Math.max(padT+4,y(q.h)-22):Math.min(pb-3,y(q.l)+30),l0=up?y(q.h)-6:y(q.l)+6,l1=up?ay+5:ay-12;
    if((up&&l1<l0)||(!up&&l1>l0))s+='<line x1="'+f1(ax)+'" x2="'+f1(ax)+'" y1="'+f1(l0)+'" y2="'+f1(l1)+'" stroke="'+colr+'" stroke-width="1.2" opacity=".7"/>';
    s+='<text class="an" style="fill:'+colr+'" x="'+f1(tx)+'" y="'+f1(ay)+'" text-anchor="middle">'+esc(a.t)+'</text>'};
  (V.marks||[]).forEach(function(a){note(a,a.tone==='sell'?BEAR:a.tone==='buy'?BULL:PEACH)});
  (rv.notes||[]).forEach(function(a){note(a,ISA)});
  // the line (or band) the member drags
  if(S.line!=null){var dy=y(S.line),dlab='$'+tag(S.line),dw=dlab.length*6.6+34;
    if(S.band)s+='<rect x="'+padL+'" y="'+f1(y(S.line+S.band/2))+'" width="'+(right-padL)+'" height="'+f1(Math.max(3,y(S.line-S.band/2)-y(S.line+S.band/2)))+'" fill="'+ORANGE+'" opacity="'+(S.reveal?.18:.3)+'"/>';
    s+='<line x1="'+padL+'" x2="'+right+'" y1="'+f1(dy)+'" y2="'+f1(dy)+'" stroke="'+ORANGE+'" stroke-width="2"'+(S.reveal?' stroke-dasharray="6 5"':'')+'/>';
    if(!S.reveal)s+='<rect x="'+(padL+4)+'" y="'+f1(dy-12)+'" width="'+f1(dw)+'" height="24" rx="12" fill="'+ORANGE+'"/>'+
       '<path d="M'+(padL+15)+' '+f1(dy-5)+'l4-4 4 4M'+(padL+15)+' '+f1(dy+5)+'l4 4 4-4" fill="none" stroke="'+CHAR+'" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'+
       '<text x="'+(padL+30)+'" y="'+f1(dy+4)+'" font-size="11.5" font-weight="700" fill="'+CHAR+'">'+dlab+'</text>'}
  if(shown){var pr=cd(shown-1).c,py=y(pr);
    s+='<rect x="'+(right+3)+'" y="'+f1(py-10)+'" width="'+(padR-6)+'" height="20" rx="5" fill="'+ISA+'"/><text x="'+(right+padR/2)+'" y="'+f1(py+4)+'" text-anchor="middle" font-size="11" font-weight="700" fill="'+CHAR+'">'+tag(pr)+'</text>'}
  el.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" aria-hidden="true">'+legs+s+'</svg>';
}

/* ---------- views other than the chart ---------- */
var COLS={k:['strike',function(r){return'$'+(r.k%1?r.k.toFixed(1):r.k)}],bid:['bid',function(r){return r.bid.toFixed(2)}],ask:['ask',function(r){return r.ask.toFixed(2)}],
  mark:['mark',function(r){return r.mark.toFixed(2)}],delta:['delta',function(r){return P.delta(r.delta)}],theta:['theta',function(r){return r.theta.toFixed(2)}],
  vol:['volume',function(r){return P.n(r.vol)}],oi:['open int.',function(r){return P.n(r.oi)}],iv:['IV',function(r){return P.pct(r.iv)}]};
function chainHTML(V,C,rv){var cols=V.cols||['k','bid','ask','delta','theta','vol','oi'],e=V.exps[C.e],h='<div class="chain"><div class="ctop"><span><b>'+esc(V.name||'made-up stock')+'</b> · stock at '+P.usd(V.spot,2)+'</span><span>'+(V.side==='put'?'puts':'calls')+'</span></div>';
  if(V.exps.length>1){h+='<div class="ctabs">';V.exps.forEach(function(x,i){h+='<button type="button" class="ctab" data-e="'+i+'" aria-pressed="'+(i===C.e)+'">'+esc(x.label)+'</button>'});h+='</div>'}
  else h+='<div class="cexp">expires in '+days(e.dte)+'</div>';
  h+='<div class="cscroll"><table><thead><tr>'+cols.map(function(c){return'<th>'+COLS[c][0]+'</th>'}).join('')+'</tr></thead><tbody>';
  e.rows.forEach(function(r,i){var sel=C.sel&&C.sel.e===C.e&&C.sel.i===i,good=rv&&rv.rows&&rv.rows.some(function(q){return q.e===C.e&&q.i===i});
    h+='<tr data-i="'+i+'" class="'+(r.itm?'itm':'')+(sel?' sel':'')+(good?' good':'')+'">'+cols.map(function(c){return'<td>'+COLS[c][1](r)+'</td>'}).join('')+'</tr>'});
  return h+'</tbody></table></div><div class="cnote2">shaded rows are in the money · practice only, made-up prices</div></div>'}
function factsHTML(V){var cards=V.cards||[{title:V.title,rows:V.rows,note:V.note}];
  return'<div class="facts">'+cards.map(function(c){return'<div class="fcard">'+(c.title?'<div class="ftitle">'+esc(c.title)+'</div>':'')+
    (c.rows||[]).map(function(r){return'<div class="frow'+(r[2]?' '+r[2]:'')+'"><span>'+esc(r[0])+'</span><b>'+esc(r[1])+'</b></div>'}).join('')+(c.note?'<p class="fnote">'+esc(c.note)+'</p>':'')+'</div>'}).join('')+'</div>'}
function realHTML(V){return'<div class="realcard"><div class="eyebrow">for real · on your own screen</div><h3>'+esc(V.title||'now do it where you trade.')+'</h3><ol>'+(V.steps||[]).map(function(s){return'<li>'+esc(s)+'</li>'}).join('')+'</ol><p class="fnote">Nothing you type here is sent anywhere. Do not place a real order for this.</p></div>'}

/* ---------- one rep ---------- */
var Q=null,R=null,CS=null,C=null;        // queue, running rep, chart state, chain state
var viewEl,askEl,actEl,tickEl;
function lvlOf(kind){return kind==='guided'?0:kind==='hard'?2:1}
function pickNext(){var due=null;Q.requeue=Q.requeue.filter(function(q){if(!due&&q.at<=Q.count){due=q;return false}return true});
  if(Q.mode==='skill'){var sk=BYID[Q.skill],sg=stageOf(sk);return{sk:sk,kind:sg==='guided'?'guided':sg==='own'?'own':sg==='real'&&Q.real?'real':'hard'}}
  if(due)return{sk:BYID[due.id],kind:'mixed'};
  // the main path (John, 2026-12-21): mixed by default. A skill she has not met yet comes in with its guided
  // reps first; after that it joins the mix of everything she has met, with its name hidden.
  var met=SKILLS.filter(function(s){return st(s.id).g>=G.guided}),fresh=SKILLS.filter(function(s){return st(s.id).g<G.guided});
  var started=fresh.filter(function(s){return st(s.id).g>0})[0];
  if(started)return{sk:started,kind:'guided'};                                  // finish the guided pair before mixing
  if(fresh.length&&(met.length<2||Q.sinceNew>=4)){Q.sinceNew=0;return{sk:fresh[0],kind:'guided'}}
  Q.sinceNew=(Q.sinceNew||0)+1;
  var open=met.filter(function(s){return stageOf(s)==='own'}),pool=open.length&&Math.random()<.8?open:met;
  if(!pool.length)pool=SKILLS;
  var c=pool.filter(function(s){return s.id!==Q.last});c=c.length?c:pool;
  return{sk:c[Math.floor(Math.random()*c.length)],kind:'mixed'}}
function nextRep(){var nx=pickNext();startRep(nx.sk,nx.kind)}
function startRep(sk,kind,seed){gen++;cancelAnimationFrame(raf);
  seed=seed||Math.floor(Math.random()*2e9)+1;var r=P.rng(seed),rep=kind==='real'?sk.real(r):sk.gen(r,kind==='mixed'?(st(sk.id).c>=G.own?2:1):lvlOf(kind));
  R={sk:sk,kind:kind,seed:seed,allOk:true,step:0,conf:null,why:''};Q.last=sk.id;
  show('play');runStep(rep);window.scrollTo(0,0)}
// the question is the only big line; the other sentences of the ask (context or instruction) join the small line (John, 2026-12-21)
function askHTML(rep){var parts=rep.ask.match(/[^.?!]+[.?!]+["”]?/g)||[rep.ask],qi=-1;
  parts=parts.map(function(x){return x.trim()});for(var i=0;i<parts.length;i++)if(/\?["”]?$/.test(parts[i])){qi=i;break}
  if(qi<0)qi=0;var head=parts[qi],rest=parts.filter(function(x,i){return i!==qi}).join(' ');
  var small=[rest,rep.sub].filter(Boolean).join(' ');
  return'<h2>'+esc(head)+'</h2>'+(small?'<p>'+esc(small)+'</p>':'')}
var STAGE_LABEL={guided:'guided',own:'on your own',hard:'extra, harder',real:'for real',mixed:'mixed reps'};
function runStep(rep){gen++;cancelAnimationFrame(raf);R.rep=rep;R.step++;R.done=false;R.ans=undefined;tickEl.innerHTML='';
  var sk=R.sk,hide=R.kind==='mixed',s=st(sk.id),prog=R.kind==='guided'?(s.g+1)+' of '+G.guided:R.kind==='own'?s.c+' of '+G.own+' clean':'';
  $('#skname').textContent=hide?'what is this one?':sk.name;$('#stagechip').textContent=STAGE_LABEL[R.kind]+(prog?' · '+prog:'');$('#stagechip').className='chip '+R.kind;
  $('#tally').textContent=Q.count?Q.count+' rep'+(Q.count===1?'':'s')+' this visit · '+Q.clean+' clean':'';
  askEl.innerHTML='<div class="replabel"><span class="stg '+R.kind+'">'+esc(STAGE_LABEL[R.kind]+(prog?' · '+prog:''))+'</span><span class="sn">'+esc(hide?'what is this one?':sk.name)+'</span></div>'+askHTML(rep)+(R.kind==='guided'&&rep.hint?'<div class="hintbox"><b>how the experts look at it</b>'+esc(rep.hint)+'</div>':'');
  actEl.innerHTML='';renderView(rep);renderInput(rep)}
function renderView(rep){var V=rep.view||{type:'none'};$('.stage').className='stage v-'+V.type;CS=null;C=null;
  if(V.type==='chart'){prepView(V,rep);var inp=rep.input;
    viewEl.innerHTML='<div class="chart" id="chart"><div class="chead"><span>made-up stock · '+esc(V.tf||'daily')+' candles</span></div><div id="plot" tabindex="0" role="img" aria-label="price chart" class="'+(inp.type==='tap'?'tap':inp.type==='line'?'drag':'')+(V.panels.length>1||V.panels.indexOf('rsi')>=0||V.panels.indexOf('macd')>=0?' tall':'')+'"></div><div class="cnote">practice only · made-up chart · one skill at a time, not a full trade decision.</div></div>';
    var n0=V.candles.length,from=Math.min(n0,V.from==null?0:V.from);
    CS={shown:from,live:null,sel:null,line:inp.type==='line'?(inp.start!=null?inp.start:(V._min+V._max)/2):null,band:inp.band||0,reveal:false,order:null,ready:false};
    bindPlot();redraw();
    var per=V.from!=null?320:Math.min(70,650/Math.max(1,n0-from));
    playTo(n0,(RM||P.fast)?0:per,function(){CS.ready=true;refreshCommit()})}
  else if(V.type==='chain'){C={e:V.open||0,sel:null};viewEl.innerHTML=chainHTML(V,C);bindChain(V)}
  else if(V.type==='facts')viewEl.innerHTML=factsHTML(V);
  else if(V.type==='real')viewEl.innerHTML=realHTML(V);
  else viewEl.innerHTML=''}
function redraw(){var pl=$('#plot');if(pl&&CS&&R&&R.rep)drawChart(pl,R.rep.view,CS,R.rep)}
function playTo(to,ms,done){var from=CS.shown,n=to-from;if(n<=0){CS.live=null;redraw();tick();done&&done();return}
  tween(ms*n,function(f){var pos=from+f*n,i=Math.min(to-1,Math.floor(pos));
    if(f>=1){CS.shown=to;CS.live=null}else{CS.shown=i;CS.live={i:i,f:pos-i}}redraw();tick()},done)}
function bindPlot(){var pl=$('#plot'),drag=false,inp=R.rep.input,V=R.rep.view;
  var pt=function(e){var b=pl.getBoundingClientRect();return{x:e.clientX-b.left,y:e.clientY-b.top}};
  var setLine=function(p){var stp=(V._max-V._min)>40?.25:.05;CS.line=P.round(P.clamp(p,V._min+(V._max-V._min)*.03,V._max-(V._max-V._min)*.05),stp);var lv=$('#lineval');if(lv)lv.textContent='$'+tag(CS.line);redraw();refreshCommit()};
  var setSel=function(i){if(i<0||i>=CS.shown)return;CS.sel=i;var d=$('#tapval');if(d)d.textContent='candle '+(i+1)+' of '+CS.shown;redraw();refreshCommit()};
  pl.addEventListener('pointerdown',function(e){if(R.done||!CS.ready)return;var p=pt(e),g=pl._g;
    if(inp.type==='tap')setSel(Math.floor((p.x-g.padL)/g.slot));
    else if(inp.type==='line'){drag=true;try{pl.setPointerCapture(e.pointerId)}catch(_){}setLine(g.inv(p.y));e.preventDefault()}});
  pl.addEventListener('pointermove',function(e){if(drag&&!R.done)setLine(pl._g.inv(pt(e).y))});
  ['pointerup','pointercancel'].forEach(function(ev){pl.addEventListener(ev,function(){drag=false})});
  pl.addEventListener('keydown',function(e){if(R.done||!CS.ready)return;var k=e.key,stp=(V._max-V._min)/60;
    if(inp.type==='tap'&&(k==='ArrowLeft'||k==='ArrowRight')){setSel(CS.sel==null?CS.shown-1:CS.sel+(k==='ArrowLeft'?-1:1));e.preventDefault()}
    else if(inp.type==='line'&&(k==='ArrowUp'||k==='ArrowDown')){setLine(CS.line+(k==='ArrowUp'?stp:-stp));e.preventDefault()}})}
function bindChain(V){viewEl.onclick=function(e){if(R.done)return;var t=e.target.closest('.ctab'),tr=e.target.closest('tbody tr');
  if(t){C.e=+t.getAttribute('data-e');viewEl.innerHTML=chainHTML(V,C)}
  else if(tr&&R.rep.input.type==='row'){C.sel={e:C.e,i:+tr.getAttribute('data-i')};viewEl.innerHTML=chainHTML(V,C);var row=V.exps[C.e].rows[C.sel.i],d=$('#rowval');
    if(d)d.textContent='$'+row.k+' '+(V.side==='put'?'put':'call')+' · '+days(V.exps[C.e].dte);refreshCommit()}}}

/* ---------- inputs ---------- */
function fieldHTML(f){var h='<div class="fld" data-id="'+f.id+'"><label>'+esc(f.label)+'</label>';
  if(f.type==='choice')h+='<div class="seg">'+f.options.map(function(o){return'<button type="button" data-v="'+esc(o.id)+'" aria-pressed="false">'+esc(o.label)+'</button>'}).join('')+'</div>';
  else if(f.type==='check')h+='<button type="button" class="tog" aria-pressed="false"><span class="box">'+IC.check+'</span><span>'+esc(f.text||'done')+'</span></button>';
  else h+='<div class="numwrap">'+(f.unit==='$'?'<i>$</i>':'')+'<input type="text" inputmode="decimal" autocomplete="off" placeholder="'+esc(f.placeholder||'')+'">'+(f.unit&&f.unit!=='$'?'<i>'+esc(f.unit)+'</i>':'')+'</div>';
  return h+(f.help?'<small>'+esc(f.help)+'</small>':'')+'</div>'}
function num(v){v=String(v).replace(/[$,%\s]/g,'');if(v===''||isNaN(+v))return undefined;return +v}
function renderInput(rep){var inp=rep.input,h='';
  if(inp.type==='tap')h='<div class="readout"><span>your pick</span><b id="tapval">tap the chart</b></div>';
  else if(inp.type==='line')h='<div class="readout"><span>'+esc(inp.label||'your line')+'</span><b id="lineval">drag on the chart</b></div>';
  else if(inp.type==='row')h='<div class="readout"><span>your contract</span><b id="rowval">tap a row</b></div>';
  else if(inp.type==='choice')h='<div class="opts">'+inp.options.map(function(o){var tone=o.tone||'';
    return'<button type="button" class="ord '+tone+'" data-v="'+esc(o.id)+'" aria-pressed="false">'+(tone?'<span class="ico">'+(tone==='call'?IC.up:tone==='put'?IC.down:IC.wait)+'</span>':'')+'<span><b>'+esc(o.label)+'</b>'+(o.sub?'<small>'+esc(o.sub)+'</small>':'')+'</span></button>'}).join('')+'</div>';
  else if(inp.type==='multi')h='<div class="sigs">'+inp.options.map(function(o){return'<button type="button" class="sig" data-v="'+esc(o.id)+'" aria-pressed="false"><span class="box">'+IC.check+'</span><span>'+esc(o.label)+'</span></button>'}).join('')+'</div><p class="hint">Switch on only what is true. None, some or all can be.</p>';
  else if(inp.type==='number')h=fieldHTML({id:'_',label:inp.label||'your answer',unit:inp.unit,placeholder:inp.placeholder,help:inp.help});
  else if(inp.type==='fields')h='<div class="flds'+(inp.style==='ticket'?' ticket2':'')+'">'+(inp.title?'<div class="ftitle">'+esc(inp.title)+'</div>':'')+inp.fields.map(fieldHTML).join('')+'</div>';
  var quick=rep.quick||R.kind==='real';
  h+='<div class="commit" id="commit">'+(!quick&&R.kind!=='guided'?'<input class="why" id="why" type="text" maxlength="160" autocomplete="off" placeholder="why? in your own words (optional)">':'')+
     (quick?'<button class="btn" data-c="x" disabled>'+(R.kind==='real'?'done, check it':'lock it in')+' '+IC.arrow+'</button>':
      '<div class="conf2"><span class="clab2">how sure are you?</span><div class="seg2"><button type="button" data-c="g" disabled>guessing</button><button type="button" data-c="f" disabled>fairly sure</button><button type="button" data-c="s" disabled>sure</button></div></div><p class="hint chint">Tap one to lock it in.</p>')+'</div><div id="fbslot"></div>';
  actEl.innerHTML=h;
  actEl.onclick=function(e){if(R.done)return;var b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-c')){if(!b.disabled)commit(b.getAttribute('data-c'));return}
    if(b.classList.contains('ord')){$$('.ord',actEl).forEach(function(x){x.setAttribute('aria-pressed',x===b)})}
    else if(b.classList.contains('sig')||b.classList.contains('tog'))b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');
    else if(b.parentNode.classList.contains('seg'))$$('button',b.parentNode).forEach(function(x){x.setAttribute('aria-pressed',x===b)});
    refreshCommit()};
  actEl.oninput=refreshCommit;refreshCommit()}
function getAnswer(){var inp=R.rep.input,t=inp.type;
  if(t==='tap')return CS&&CS.sel!=null?CS.sel:undefined;
  if(t==='line')return CS&&CS.line!=null&&$('#lineval')&&$('#lineval').textContent.charAt(0)==='$'?CS.line:undefined;
  if(t==='row')return C&&C.sel?{e:C.sel.e,i:C.sel.i}:undefined;
  if(t==='choice'){var b=$('.ord[aria-pressed="true"]',actEl);return b?b.getAttribute('data-v'):undefined}
  if(t==='multi')return $$('.sig[aria-pressed="true"]',actEl).map(function(b){return b.getAttribute('data-v')});
  if(t==='number'){var ni=$('.fld input',actEl);return ni?num(ni.value):undefined}
  var out={},miss=false;inp.fields.forEach(function(f){var el=$('.fld[data-id="'+f.id+'"]',actEl),v;if(!el){miss=true;return}
    if(f.type==='choice'){var b=$('.seg [aria-pressed="true"]',el);v=b?b.getAttribute('data-v'):undefined}
    else if(f.type==='check')v=$('.tog',el).getAttribute('aria-pressed')==='true';
    else v=num($('input',el).value);
    if(v===undefined&&!f.optional)miss=true;out[f.id]=v});
  return miss?undefined:out}
function refreshCommit(){var ok=getAnswer()!==undefined&&(!CS||CS.ready);$$('#commit [data-c]').forEach(function(b){b.disabled=!ok})}

/* ---------- commit, reveal, feedback ---------- */
function commit(conf){var rep=R.rep,ans=getAnswer();if(ans===undefined||R.done)return;
  R.done=true;R.ans=ans;if(conf!=='x')R.conf=conf;var w=$('#why');if(w&&w.value.trim())R.why=w.value.trim();
  var res=rep.judge(ans)||{ok:false,t:''};R.allOk=R.allOk&&res.ok;
  var nxt=null;if(rep.then){try{nxt=rep.then(ans,res)||null}catch(e){nxt=null}}
  $$('button,input',actEl).forEach(function(x){if(!x.closest('#fbslot'))x.disabled=true});$('#commit').hidden=true;
  var inp=rep.input,V=rep.view||{};
  if(inp.type==='fields'&&res.fields)inp.fields.forEach(function(f){var el=$('.fld[data-id="'+f.id+'"]',actEl);if(el&&res.fields[f.id]!=null)el.classList.add(res.fields[f.id]?'good':'bad')});
  if(inp.type==='multi'&&rep.reveal&&rep.reveal.on)$$('.sig',actEl).forEach(function(b){var on=rep.reveal.on.indexOf(b.getAttribute('data-v'))>=0,mine=b.getAttribute('aria-pressed')==='true';b.classList.add(on?'yes':'no');if(on!==mine)b.classList.add('wrong')});
  if(inp.type==='choice'&&rep.reveal&&rep.reveal.choice)$$('.ord',actEl).forEach(function(b){if([].concat(rep.reveal.choice).indexOf(b.getAttribute('data-v'))>=0)b.classList.add('good')});
  if(V.type==='chain'){viewEl.innerHTML=chainHTML(V,C,rep.reveal)}
  var end=function(){feedback(res,nxt)};
  if(V.type==='chart'){CS.reveal=true;var pl=$('#plot');pl.className=pl.className.replace(/tap|drag/,'');
    if(rep.contract&&V.after&&V.after.length){var mine=ans==='call'||ans==='put',type=mine?ans:rep.contract.favor;
      if(type){var S0=V.candles[V.candles.length-1].c,stp=P.strikeStep(S0),K=Math.round(S0/stp)*stp,q=P.opt(type,S0,K,rep.contract.days||30,rep.contract.iv);
        CS.order={type:type,ghost:!mine,K:K,entryS:S0,t0:V.candles.length,paid:q.p,d0:q.d,i:V.candles.length-1,days:rep.contract.days||30,iv:rep.contract.iv,per:rep.contract.per||1};ticket()}}
    redraw();
    if(V.after&&V.after.length){actEl.querySelector('#fbslot').innerHTML='<div class="watch">watch what happens next…</div>';var g=gen;
      setTimeout(function(){if(g===gen)playTo(V._all.length,(RM||P.fast)?0:Math.min(520,3600/V.after.length),end)},(RM||P.fast)?0:450)}
    else end()}
  else end()}
function quote(){var o=CS.order,el=(CS.shown+(CS.live?CS.live.f:0)-o.t0)*o.per,days=o.days-el,all=R.rep.view._all,i=Math.min(all.length-1,CS.shown+(CS.live?1:0)-1),c=CS.live&&CS.live.i===i?partial(all[i],CS.live.f):all[i];
  var q=P.opt(o.type,c.c,o.K,days,o.iv);return{p:q.p,d:q.d,pl:(q.p-o.paid)*100,day:Math.max(0,Math.round(el))}}
function ticket(){var o=CS.order;
  tickEl.innerHTML='<div class="ticket'+(o.ghost?' ghost':'')+'"><div class="tmain"><div class="th"><span>'+(o.ghost?'the '+o.type+' you did not buy':'your practice order')+'</span><span id="tday"></span></div>'+
    '<div class="contract">1 '+o.type+' · $'+o.K+' strike · '+o.days+' days</div>'+
    '<div class="trow"><div><span>'+(o.ghost?'price then':'paid')+'</span><b>'+P.usd(o.paid,2)+'</b></div><div><span>now</span><b id="tnow"></b></div><div><span>profit / loss</span><b id="tpl"></b></div></div></div>'+
    '<div class="delta"><div class="dl"><span>delta</span><b id="tdel"></b></div><div class="gauge"><i id="tg"></i><u style="left:'+(Math.abs(o.d0)*100).toFixed(1)+'%"></u></div><p id="tcap"></p></div></div>';tick()}
function tick(){if(!CS||!CS.order||!$('#tnow'))return;var o=CS.order,q=quote(),a=Math.abs(q.d);
  $('#tday').textContent=q.day?'day '+q.day+' of '+o.days:'opening day';$('#tnow').textContent=P.usd(q.p,2);
  var pl=$('#tpl');pl.textContent=(q.pl<0?'-':'+')+'$'+Math.abs(Math.round(q.pl));pl.className=q.pl<0?'dn':'up';
  $('#tdel').textContent=P.delta(q.d);$('#tg').style.width=(a*100).toFixed(1)+'%';
  $('#tcap').textContent='For each $1 the stock '+(o.type==='call'?'rises':'falls')+', this contract gains about $'+a.toFixed(2)+'. It started at '+P.delta(o.d0)+'.'}
function feedback(res,nxt){var rep=R.rep,sk=R.sk,last=!nxt,msg='',s=st(sk.id);
  if(last){Q.count++;s.n++;if(R.allOk){s.ok++;Q.clean++}
    if(R.conf){var cf=store.conf[R.conf];cf[1]++;if(R.allOk)cf[0]++}
    if(R.kind==='guided'){s.g++;if(s.g===G.guided)msg='The help comes off now. The next reps of this skill are on your own.'}
    else if(R.kind==='own'||R.kind==='mixed'){if(R.allOk){if(s.c<G.own){s.c++;if(s.c===G.own)msg=sk.real?'Nine clean reps on your own. One thing left for this skill: do it for real.':'Nine clean reps on your own. This skill is done.'}}
      else if(Q.mode==='go')Q.requeue.push({id:sk.id,at:Q.count+2})}
    else if(R.kind==='real'){s.real=1;msg='That is the whole skill: guided, on your own, and for real.'}
    save()}
  var rule=rep.rule||sk.rule,h='<div class="fb'+(res.ok?'':' miss')+'"><div class="v">'+esc(res.v||(res.ok?'good read.':'not this time.'))+'</div><p>'+esc(res.t)+'</p>'+
    (R.kind==='mixed'&&last?'<p class="was">This one was: <b>'+esc(sk.name)+'</b></p>':'')+
    (R.why&&last?'<div class="whyback"><span>your why</span>'+esc(R.why)+'</div>':'')+
    (rule&&last?'<div class="rule"><span>the rule'+(rule.who?' · '+esc(rule.who):'')+'</span>'+esc(rule.t)+'</div>':'')+
    (msg?'<p class="stagemsg">'+esc(msg)+'</p>':'')+
    (last&&sk.review?'<a class="rv" href="'+M.back+sk.review+'" target="_blank" rel="noopener">in the module '+IC.arrow+'</a>':'')+
    '<div class="fbtns">'+(last&&!R.allOk&&R.kind!=='real'?'<button class="btn ghost" id="again">'+IC.redo+' another like this</button>':'')+
    '<button class="btn" id="next">'+(nxt?'continue':'next rep')+' '+IC.arrow+'</button></div></div>';
  var slot=$('#fbslot');slot.innerHTML=h;
  $('#next').onclick=function(){if(nxt)runStep(nxt);else nextRep()};
  var ag=$('#again');if(ag)ag.onclick=function(){startRep(sk,R.kind)};
  if(window.innerWidth<=860){var fb=$('.fb',slot);if(fb&&fb.scrollIntoView)fb.scrollIntoView({behavior:(RM||P.fast)?'auto':'smooth',block:'nearest'})}}

/* ---------- lobby ---------- */
function show(id){['home','play'].forEach(function(k){$('#'+k).hidden=k!==id})}
function meter(sk){var s=st(sk.id),h='<span class="meter" title="guided, on your own, for real">';
  for(var i=0;i<G.guided;i++)h+='<i class="g'+(i<s.g?' on':'')+'"></i>';h+='<u></u>';
  for(i=0;i<G.own;i++)h+='<i class="'+(i<s.c?'on':'')+'"></i>';
  if(sk.real)h+='<u></u><i class="r'+(s.real?' on':'')+'"></i>';return h+'</span>'}
var HV='main';
function home(){gen++;cancelAnimationFrame(raf);R=null;show('home');var t=tot(),nSk=SKILLS.length,min=0;
  SKILLS.forEach(function(s){min+=G.guided+G.own+(s.real?G.real:0)});
  var conf=store.conf,cal=[['s','sure'],['f','fairly sure'],['g','guessing']].filter(function(c){return conf[c[0]][1]>=3}).map(function(c){return'<span>when you said <b>'+c[1]+'</b>, you were right '+conf[c[0]][0]+' of '+conf[c[0]][1]+'</span>'}).join('');
  var CV=window.PRACTICE_COVER,cover=CV?'<div class="cover2 '+CV.cls+'" aria-hidden="true"><svg><use href="#'+CV.art+'"/></svg><span class="num">'+CV.num+'</span><span class="ptag">practice</span></div>':'';
  var tally='<div class="tally2"><span><b>'+t.n+'</b> reps done</span><span><b>'+(t.n?Math.round(t.ok/t.n*100)+'%':'–')+'</b> clean</span><span><b>'+t.done+' of '+nSk+'</b> skills finished</span></div>'+(cal?'<div class="cal2">'+cal+'</div>':'');
  var h,topics=HV==='topics';
  if(!topics){
    h='<div class="hero2"><div class="h2l"><span class="crumb"><span class="sw"></span><span><i>options 101 · </i>module '+M.num+' · <b>practice</b></span></span><h1>'+esc(M.name)+'</h1>'+
      '<p class="anchor">'+esc(M.anchor||'you learn it by doing it.')+'</p><p class="lede">'+esc(M.blurb)+'</p>'+
      '<div class="lcta"><button class="btn big orange" id="go">'+IC.mix+' '+(t.n?'keep practising':'start practising')+' '+IC.arrow+'</button><button class="btn ghost big" id="topics">one topic at a time</button></div>'+
      tally+'</div>'+cover+'</div>'+
      '<div class="flow2"><ol><li><i>1</i><b>guided</b><span>with hints</span></li><li><i>2</i><b>on your own</b><span>9 clean reps</span></li><li><i>3</i><b>for real</b><span>on your own screen</span></li></ol>'+
      '<p>Practice only: made-up charts, prices and accounts. No real money, no real orders, nothing here is advice. Topics come in mixed, the way real charts and screens do. A missed rep doesn&rsquo;t count, and that skill comes back.</p></div>';
    if(M.rules)h+='<div class="myrules"><h2 class="sech">'+esc(M.rules.title||'my rules')+'</h2><p class="lede">'+esc(M.rules.lead)+'</p><div id="rulelist"></div><div class="ruleadd"><input id="rulein" type="text" maxlength="200" placeholder="'+esc(M.rules.placeholder||'If ..., then I ...')+'"><button class="btn sm" id="ruleadd">add</button></div></div>';
  }else{
    h='<div class="topics-head"><a class="allsets" href="#" id="tback">'+IC.arrow+'back</a><h1>one topic at a time</h1><p class="lede">Pick a topic to work on just that one. This is also where you see how each one is going.</p>'+tally+'</div>';
  }
  if(topics)(M.sections||[{id:'',name:''}]).forEach(function(sec){var list=SKILLS.filter(function(s){return(s.section||'')===sec.id});if(!list.length)return;
    h+=(sec.name?'<h2 class="sech">'+esc(sec.name)+'</h2>':'')+'<div class="sklist">'+list.map(function(sk){var g=stageOf(sk),s=st(sk.id);
      return'<div class="sk '+g+'"><div class="skt"><b>'+esc(sk.name)+'</b><span>'+esc(sk.goal||'')+'</span></div>'+meter(sk)+
        '<div class="ska"><span class="skn">'+(g==='done'?'finished':g==='real'?'ready for real':g==='own'?s.c+' of '+G.own+' clean':s.n?'guided':'not started')+'</span>'+
        (g==='real'?'<button class="btn sm" data-real="'+sk.id+'">do it for real</button>':'')+'<button class="btn ghost sm" data-sk="'+sk.id+'">'+(g==='done'?'extra reps':'practice')+'</button></div></div>'}).join('')+'</div>'});
  h+='<p class="foot2"><button class="lk" id="reset" type="button"'+(t.n||store.rules.length?'':' hidden')+'>clear my progress on this device</button></p>';
  $('#home').innerHTML=h;
  var go=$('#go');if(go)go.onclick=function(){Q={mode:'go',requeue:[],count:0,clean:0,sinceNew:0};nextRep()};
  var tp=$('#topics');if(tp)tp.onclick=function(){HV='topics';home()};
  var tb=$('#tback');if(tb)tb.onclick=function(e){e.preventDefault();HV='main';home()};
  $$('[data-sk]').forEach(function(b){b.onclick=function(){Q={mode:'skill',skill:b.getAttribute('data-sk'),requeue:[],count:0,clean:0};nextRep()}});
  $$('[data-real]').forEach(function(b){b.onclick=function(){Q={mode:'skill',skill:b.getAttribute('data-real'),real:true,requeue:[],count:0,clean:0};nextRep()}});
  $('#reset').onclick=function(){store={sk:{},conf:{g:[0,0],f:[0,0],s:[0,0]},rules:[]};save();home()};
  if(M.rules&&$('#rulelist')){var paint=function(){$('#rulelist').innerHTML=store.rules.map(function(r,i){return'<div class="rl"><span>'+esc(r)+'</span><button class="lk" data-del="'+i+'" type="button">remove</button></div>'}).join('')||'<p class="hint">Nothing yet. Write the rule you will follow when it is real money.</p>';
      $$('[data-del]').forEach(function(b){b.onclick=function(){store.rules.splice(+b.getAttribute('data-del'),1);save();paint()}})};
    paint();$('#ruleadd').onclick=function(){var v=$('#rulein').value.trim();if(!v)return;store.rules.push(v);save();$('#rulein').value='';paint()}}
  window.scrollTo(0,0)}

/* ---------- review sheet: ?sheet=<skill id or all>&n=4&lvl=1 draws reps with no animation ---------- */
function sheet(q){document.body.className='sheet';var n=+(/[?&]n=(\d+)/.exec(q)||[0,4])[1],lvl=+(/[?&]lvl=(\d)/.exec(q)||[0,1])[1],want=(/[?&]sheet=([\w-]+)/.exec(q)||[])[1],h='',jobs=[];
  SKILLS.forEach(function(sk){if(want!=='all'&&want!==sk.id&&want!==sk.section)return;
    for(var seed=1;seed<=n;seed++){var rep,err='';try{rep=lvl===9?sk.real(P.rng(seed)):sk.gen(P.rng(seed),lvl)}catch(e){err=e.message}
      var id='sh'+jobs.length;h+='<div class="shc"><b>'+esc(sk.id)+' · seed '+seed+' · lvl '+lvl+'</b>';
      if(err||!rep){h+='<p class="bad">gen threw: '+esc(err)+'</p></div>';continue}
      var pr=P.problems(rep),V=rep.view||{type:'none'},js=function(a){var j;try{j=rep.judge(a)}catch(e){return'threw '+e.message}return(j.ok?'OK':'MISS')+' · '+(j.v||'')+' · '+j.t};
      h+='<p><b>'+esc(rep.ask)+'</b>'+(rep.sub?' '+esc(rep.sub):'')+'</p>'+(rep.hint?'<p class="hintbox">'+esc(rep.hint)+'</p>':'')+(pr.length?'<p class="bad">'+esc(pr.join(' | '))+'</p>':'');
      if(V.type==='chart'){h+='<div class="shrow"><div class="shp" id="'+id+'a"></div><div class="shp" id="'+id+'b"></div></div>';jobs.push({id:id,rep:rep})}
      else if(V.type==='chain')h+=chainHTML(V,{e:V.open||0,sel:null},rep.reveal);else if(V.type==='facts')h+=factsHTML(V);else if(V.type==='real')h+=realHTML(V);
      h+='<p class="shi">input: '+esc(rep.input.type)+(rep.input.options?' ['+esc(rep.input.options.map(function(o){return o.label}).join(' / '))+']':'')+(rep.input.fields?' ['+esc(rep.input.fields.map(function(f){return f.label}).join(' / '))+']':'')+'</p>'+
         '<p class="shi">solution '+esc(JSON.stringify(rep.solution))+' → '+esc(js(rep.solution))+'</p><p class="shi">wrong '+esc(JSON.stringify(rep.wrong))+' → '+esc(js(rep.wrong))+'</p>'+(rep.then?'<p class="shi">has a next step</p>':'')+'</div>'}});
  document.body.innerHTML='<div class="shg">'+h+'</div>';
  jobs.forEach(function(j){var V=prepView(j.rep.view,j.rep),inp=j.rep.input,pre=V.candles.length;
    if(V.panels.length>1||V.panels.indexOf('rsi')>=0||V.panels.indexOf('macd')>=0)$$('#'+j.id+'a,#'+j.id+'b').forEach(function(e){e.className+=' tall'});
    drawChart($('#'+j.id+'a'),V,{shown:pre,sel:null,line:inp.type==='line'?(inp.start!=null?inp.start:(V._min+V._max)/2):null,band:inp.band||0,reveal:false},j.rep);
    drawChart($('#'+j.id+'b'),V,{shown:V._all.length,sel:inp.type==='tap'?j.rep.solution:null,line:inp.type==='line'?j.rep.solution:null,band:inp.band||0,reveal:true},j.rep)})}

function init(){
  if(/[?&]sheet=/.test(location.search)){sheet(location.search);return}
  viewEl=$('#view');askEl=$('#ask');actEl=$('#act');tickEl=$('#tick');
  $('#back').setAttribute('href',M.back);if($('#backname'))$('#backname').textContent=M.name;
  $('#allskills').onclick=function(e){e.preventDefault();home()};
  $('#allskills').lastChild.textContent='back';
  window.addEventListener('resize',redraw);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(redraw);
  home();
  // for testing from the console: Practice.go('skill-id','own',seed)
  P.go=function(id,kind,seed){Q={mode:'skill',skill:id,requeue:[],count:0,clean:0};startRep(BYID[id],kind||'own',seed||0);return R.rep};P.ids=SKILLS.map(function(s){return s.id});P.cur=function(){return R&&R.rep};
  var m=/[?&]skill=([\w-]+)/.exec(location.search);if(m&&BYID[m[1]]){Q={mode:'skill',skill:m[1],requeue:[],count:0,clean:0};var k=/[?&]kind=(\w+)/.exec(location.search),sd=/[?&]seed=(\d+)/.exec(location.search);startRep(BYID[m[1]],k?k[1]:'own',sd?+sd[1]:0)}
}
init();
})();
