/* demystified practice · lib
   Everything a module needs to GENERATE a rep and JUDGE an answer. No page code in here,
   so it also runs in node (see ../check.js). Modules must only use P.* from this file. */
(function(root){
'use strict';
var P={modules:{},STAGE:{guided:2,own:9,real:1}};
P.module=function(def){P.modules[def.key]=def;return def};

/* ---------- random (seeded, so a rep can be rebuilt from its seed) ---------- */
function dec(step){var s=String(step),i=s.indexOf('.');return i<0?0:s.length-i-1}
P.rng=function(seed){var s=(seed>>>0)||1;s=Math.imul(s^s>>>16,0x85EBCA6B);s=Math.imul(s^s>>>13,0xC2B2AE35);s=(s^s>>>16)>>>0||1;
  function f(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
  return{seed:seed,f:f,
    num:function(a,b,step){var v=a+f()*(b-a);return step?+(Math.round(v/step)*step).toFixed(dec(step)):v},
    int:function(a,b){return a+Math.floor(f()*(b-a+1))},
    pick:function(a){return a[Math.floor(f()*a.length)]},
    chance:function(p){return f()<p},
    sign:function(){return f()<.5?-1:1},
    shuffle:function(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(f()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}}};

/* ---------- formatting ---------- */
function commas(s){return s.replace(/\B(?=(\d{3})+(?!\d))/g,',')}
P.usd=function(n,d){var neg=n<0;n=Math.abs(n);if(d==null)d=Math.abs(n-Math.round(n))<.005?0:2;var p=n.toFixed(d).split('.');return(neg?'-':'')+'$'+commas(p[0])+(p[1]?'.'+p[1]:'')};
P.pct=function(x,d){return(x*100).toFixed(d==null?0:d)+'%'};          // x is a fraction: .05 -> "5%"
P.n=function(n,d){var p=(+n).toFixed(d||0).split('.');return commas(p[0])+(p[1]?'.'+p[1]:'')};
P.delta=function(d){return(d<0?'-':'')+Math.abs(d).toFixed(2).replace(/^0/,'')};   // .52, -.48
P.cents=function(p){return Math.round(p*100)/100};
P.round=function(v,step){return +(Math.round(v/step)*step).toFixed(dec(step))};
P.near=function(a,b,tol){return Math.abs(a-b)<=tol+1e-9};
P.clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};

/* ---------- options (Black-Scholes, for illustration) ---------- */
function N(x){var t=1/(1+.2316419*Math.abs(x)),d=.3989423*Math.exp(-x*x/2);
  var p=d*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return x>0?1-p:p}
function bs(type,S,K,days,iv){var T=Math.max(days,.02)/365,r=.04,sq=iv*Math.sqrt(T);
  var d1=(Math.log(S/K)+(r+iv*iv/2)*T)/sq,d2=d1-sq;
  return type==='call'?{p:S*N(d1)-K*Math.exp(-r*T)*N(d2),d:N(d1)}:{p:K*Math.exp(-r*T)*N(-d2)-S*N(-d1),d:N(d1)-1}}
// price p, delta d, theta per day (negative), all per share
P.opt=function(type,S,K,days,iv){iv=iv||.32;var a=bs(type,S,K,days,iv),b=bs(type,S,K,Math.max(days-1,.02),iv);return{p:a.p,d:a.d,theta:b.p-a.p}};
P.strikeStep=function(S){return S<25?.5:S<60?1:S<150?2.5:S<400?5:10};
/* an option chain for one expiration.
   o = {spot, dte, side:'call'|'put', iv, n (strikes each side of the money, default 4), step,
        liq (typical volume near the money, default 900), wide (spread as a share of the mark, default .03)}
   rows are sorted by strike, low to high: {k,bid,ask,mark,delta,theta,vol,oi,iv,itm} */
P.chain=function(r,o){var S=o.spot,side=o.side||'call',iv=o.iv||.32,step=o.step||P.strikeStep(S),n=o.n==null?4:o.n,liq=o.liq==null?900:o.liq,wide=o.wide==null?.03:o.wide;
  var atm=Math.round(S/step)*step,rows=[];
  for(var i=-n;i<=n;i++){var k=+(atm+i*step).toFixed(2);if(k<=0)continue;
    var skew=iv*(1+.25*Math.abs(Math.log(k/S))),q=P.opt(side,S,k,o.dte,skew),mark=Math.max(.02,q.p);
    var sp=Math.max(.01,P.cents(mark*wide*r.num(.8,1.25))),bid=Math.max(.01,P.cents(mark-sp/2)),ask=P.cents(bid+sp);
    var far=Math.abs(i)/(n||1),act=liq*Math.exp(-2.2*far*far)*r.num(.7,1.3);
    rows.push({k:k,bid:bid,ask:ask,mark:P.cents((bid+ask)/2),delta:+q.d.toFixed(2),theta:+q.theta.toFixed(3),
      vol:Math.max(0,Math.round(act)),oi:Math.max(0,Math.round(act*r.num(1.6,4.5))),iv:+skew.toFixed(3),
      itm:side==='call'?k<S:k>S})}
  return rows};

/* ---------- candles ---------- */
// rows: [close, upper wick, lower wick, volume (1 = average)], each candle opens at the previous close
P.mk=function(o0,rows){var o=o0;return rows.map(function(q){var c=q[0],up=q[1]==null?.25:q[1],dn=q[2]==null?.25:q[2];
  var k={o:o,c:c,h:Math.max(o,c)+up,l:Math.min(o,c)-dn,v:q[3]==null?1:q[3]};o=c;return k})};
/* a price path made of legs. Each leg walks to a price over n candles with some noise.
   o = {start, unit (typical candle size; default 0.8% of start),
        legs:[{to:price | by:change, n:candles, noise:0..1.5 (default .5), vol:[lo,hi] (default [.75,1.2])}],
        wick:[lo,hi] wick length as a share of unit (default [.15,.7])}
   returns candles {o,h,l,c,v}; the last close of each leg lands exactly on its target */
P.walk=function(r,o){var u=o.unit||o.start*.008,wk=o.wick||[.15,.7],out=[],p=o.start;
  o.legs.forEach(function(L){var to=L.to!=null?L.to:p+L.by,n=L.n,noise=L.noise==null?.5:L.noise,vv=L.vol||[.75,1.2],from=p;
    for(var i=1;i<=n;i++){var c=i===n?to:from+(to-from)*i/n+(r.f()-.5)*2*noise*u;
      out.push({o:p,c:c,h:Math.max(p,c)+r.num(wk[0],wk[1])*u,l:Math.min(p,c)-r.num(wk[0],wk[1])*u,v:+r.num(vv[0],vv[1]).toFixed(2)});p=c}});
  return out};
/* one shaped candle opening at `open`. unit = typical candle size.
   kinds: 'hammer' 'star' 'doji' 'spin' 'maruUp' 'maruDn' 'bigUp' 'bigDn' 'smallUp' 'smallDn' */
P.shape=function(open,kind,u,v){var o=open,c,h,l;
  if(kind==='hammer'){c=o+u*.18;h=c+u*.1;l=o-u*2.1}
  else if(kind==='star'){c=o-u*.18;l=c-u*.1;h=o+u*2.1}
  else if(kind==='doji'){c=o+u*.03;h=o+u*.7;l=o-u*.7}
  else if(kind==='spin'){c=o+u*.25;h=c+u*.8;l=o-u*.8}
  else if(kind==='maruUp'){c=o+u*2.4;h=c+u*.04;l=o-u*.04}
  else if(kind==='maruDn'){c=o-u*2.4;l=c-u*.04;h=o+u*.04}
  else if(kind==='bigUp'){c=o+u*2;h=c+u*.2;l=o-u*.15}
  else if(kind==='bigDn'){c=o-u*2;l=c-u*.2;h=o+u*.15}
  else if(kind==='smallUp'){c=o+u*.35;h=c+u*.25;l=o-u*.25}
  else{c=o-u*.35;l=c-u*.25;h=o+u*.25}
  return{o:o,c:c,h:h,l:l,v:v==null?1:v}};
P.hi=function(cs,a,b){var m=-1e18;for(var i=a==null?0:a;i<=(b==null?cs.length-1:b);i++)m=Math.max(m,cs[i].h);return m};
P.lo=function(cs,a,b){var m=1e18;for(var i=a==null?0:a;i<=(b==null?cs.length-1:b);i++)m=Math.min(m,cs[i].l);return m};
P.closes=function(cs){return cs.map(function(c){return c.c})};
// round every price in a list of candles to cents (do this last, before returning a view)
P.tidy=function(cs){cs.forEach(function(c){c.o=P.cents(c.o);c.c=P.cents(c.c);c.h=P.cents(Math.max(c.h,c.o,c.c));c.l=P.cents(Math.min(c.l,c.o,c.c))});return cs};
// closes that lead up to a first price, so indicators have a past: pts = prices to pass through, n per segment
P.past=function(r,first,pts,n,noise){pts=pts.concat([first]);n=n||20;var out=[];
  for(var s=0;s<pts.length-1;s++)for(var j=0;j<n;j++)out.push(pts[s]+(pts[s+1]-pts[s])*(j/n)+(r.f()-.5)*2*(noise==null?first*.004:noise));
  return out};

/* ---------- indicators (arrays the same length as the closes) ---------- */
P.sma=function(cl,n){var out=[],s=0;for(var i=0;i<cl.length;i++){s+=cl[i];if(i>=n)s-=cl[i-n];out.push(i>=n-1?s/n:null)}return out};
function ema(cl,n){var k=2/(n+1),out=[],e=cl[0];for(var i=0;i<cl.length;i++){e=i?cl[i]*k+e*(1-k):cl[0];out.push(e)}return out}
P.rsi=function(cl,n){n=n||14;var out=[null],g=0,l=0;for(var i=1;i<cl.length;i++){var d=cl[i]-cl[i-1],u=Math.max(d,0),dn=Math.max(-d,0);
  if(i<=n){g+=u/n;l+=dn/n;out.push(i===n?100-100/(1+g/(l||1e-9)):null)}
  else{g=(g*(n-1)+u)/n;l=(l*(n-1)+dn)/n;out.push(100-100/(1+g/(l||1e-9)))}}return out};
P.macd=function(cl){var a=ema(cl,12),b=ema(cl,26),m=a.map(function(x,i){return x-b[i]}),s=ema(m,9);
  return{m:m,s:s,h:m.map(function(x,i){return x-s[i]})}};
/* indicators for a chart view, lined up with view.candles + view.after.
   view.past = closes before the first candle (use P.past). Returns {sma:{20:[..]},rsi:[..],macd:{m,s,h}} */
P.ind=function(view){var all=view.candles.concat(view.after||[]),h=view.past||[],cl=h.concat(P.closes(all)),k=h.length,cut=function(a){return a.slice(k)};
  var out={sma:{},rsi:cut(P.rsi(cl,14))},m=P.macd(cl);out.macd={m:cut(m.m),s:cut(m.s),h:cut(m.h)};
  (view.ma||[]).forEach(function(n){out.sma[n]=cut(P.sma(cl,n))});return out};
// keep trying seeds until make(r) returns something truthy (for charts that must meet a condition)
P.until=function(r,make,tries){for(var i=0;i<(tries||60);i++){var v=make(P.rng((r.seed||1)*131+i*7919+1));if(v)return v}return null};

/* ---------- checking a rep (used by check.js and by the page in ?debug) ---------- */
var VIEW={chart:1,chain:1,facts:1,real:1,none:1},INPUT={tap:1,line:1,choice:1,multi:1,number:1,row:1,fields:1};
P.problems=function(rep){var e=[],txt=function(s,name){if(typeof s!=='string'||!s.trim())e.push(name+' missing');else if(/undefined|NaN|\[object|\u2014/.test(s))e.push(name+' has bad text: '+s.slice(0,60))};
  if(!rep||typeof rep!=='object')return['rep is not an object'];
  txt(rep.ask,'ask');if(rep.sub!=null)txt(rep.sub,'sub');if(rep.hint!=null)txt(rep.hint,'hint');
  var v=rep.view||{type:'none'},inp=rep.input;
  if(!VIEW[v.type])e.push('unknown view '+v.type);
  if(!inp||!INPUT[inp.type])e.push('unknown input '+(inp&&inp.type));
  if(v.type==='chart'){var cs=(v.candles||[]).concat(v.after||[]);if(!v.candles||v.candles.length<4)e.push('chart needs candles');
    cs.forEach(function(c,i){if(!(c.h>=Math.max(c.o,c.c)-1e-9&&c.l<=Math.min(c.o,c.c)+1e-9&&c.l>0&&isFinite(c.h)))e.push('bad candle '+i)});
    if((v.ma||v.panels&&(v.panels.indexOf('rsi')>=0||v.panels.indexOf('macd')>=0))&&!(v.past&&v.past.length>=20))e.push('chart with indicators needs view.past')}
  if((inp&&(inp.type==='tap'||inp.type==='line'))&&v.type!=='chart')e.push(inp.type+' input needs a chart view');
  if(inp&&inp.type==='row'&&v.type!=='chain')e.push('row input needs a chain view');
  if(v.type==='chain'&&!(v.exps&&v.exps.length&&v.exps[0].rows&&v.exps[0].rows.length))e.push('chain needs exps[].rows');
  if(inp&&(inp.type==='choice'||inp.type==='multi')&&!(inp.options&&inp.options.length>=2))e.push('choice needs options');
  if(inp&&inp.type==='fields'&&!(inp.fields&&inp.fields.length))e.push('fields input needs fields');
  if(typeof rep.judge!=='function')e.push('judge missing');
  if(rep.solution===undefined)e.push('solution missing');
  if(rep.wrong===undefined)e.push('wrong missing');
  if(e.length)return e;
  var chk=function(ans,want,name){var j;try{j=rep.judge(ans)}catch(x){e.push(name+' made judge throw: '+x.message);return}
    if(!j||typeof j.ok!=='boolean')e.push('judge('+name+') has no ok');else{if(j.ok!==want)e.push('judge('+name+') ok='+j.ok+', expected '+want);txt(j.t,'judge('+name+').t');if(j.v!=null)txt(j.v,'judge('+name+').v')}};
  chk(rep.solution,true,'solution');(Array.isArray(rep.wrong)&&rep.wrongList?rep.wrong:[rep.wrong]).forEach(function(w,i){chk(w,false,'wrong'+i)});
  return e};

root.Practice=P;
if(typeof module!=='undefined'&&module.exports)module.exports=P;
})(typeof window!=='undefined'?window:globalThis);
