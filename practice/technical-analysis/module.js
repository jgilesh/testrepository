/* demystified practice · options 101 · module 04 · technical analysis
   Read ../README.md first. Content source: ../../maps/ta.md and the knowledge base entries it cites.
   Every chart is built from the seed, scaled from a random price and a `unit` (one typical candle),
   and checked after rounding: a rep only leaves a builder when the chart really shows what the words say.
   Not built on purpose (the program does not teach them): head and shoulders, Fibonacci ratios,
   a 20 MA, fixed volume multiples. MACD is optional for members, so no skill depends on it. */
(function(P){
'use strict';
var usd=P.usd;

/* ================= local helpers (the core is not changed) ================= */
function m(x){return usd(P.cents(x))}                      // money, cents only when needed
function has(a,x){return a.indexOf(x)>=0}
function last(a){return a[a.length-1]}
function push(a,b){for(var i=0;i<b.length;i++)a.push(b[i]);return a}
function stepOf(p){return p<20?.05:p<50?.1:p<120?.25:p<250?.5:1}
function lv(p){return P.round(p,stepOf(p))}                // a level lands on a round price
function base(q){var s=q.num(15,400,.01);return{s:s,u:s*q.num(.007,.012)}}   // start price and unit
function vol(q,a,b){return +q.num(a,b).toFixed(2)}
function K(o,c,up,dn,v){return{o:o,c:c,h:Math.max(o,c)+up,l:Math.min(o,c)-dn,v:v==null?1:v}}
function plain(q,o,u,d,k){return K(o,o+d*u*q.num(.35,.85)*(k||1),u*q.num(.08,.3),u*q.num(.08,.3),vol(q,.75,1.2))}
function legs(q,start,u,list,wick){return P.walk(q,{start:start,unit:u,legs:list,wick:wick||[.1,.4]})}
function capHi(c,p,u){c.h=Math.max(Math.max(c.o,c.c)+u*.04,Math.min(c.h,p))}
function capLo(c,p,u){c.l=Math.min(Math.min(c.o,c.c)-u*.04,Math.max(c.l,p))}
function body(c){return Math.abs(c.c-c.o)}
function flip(cs,ax){return cs.map(function(c){return{o:2*ax-c.o,c:2*ax-c.c,h:2*ax-c.l,l:2*ax-c.h,v:c.v}})}
function mean(a){var s=0;a.forEach(function(x){s+=x});return s/a.length}
function smaLast(a,n){var s=0;for(var i=a.length-n;i<a.length;i++)s+=a[i];return s/n}
function plural(n,w){return n+' '+w+(n===1?'':'s')}
/* Every chart is built once in "up" space (ceiling above, break upward) and mirrored for the other case.
   side(true) keeps it, side(false) mirrors prices around `ax`. d is +1 or -1. hi() is the extreme on the
   side price is pushing toward (the high in up space), lo() the other one. */
function side(up,ax){return{up:up,d:up?1:-1,
  p:function(x){return P.cents(up?x:2*ax-x)},
  cs:function(cs){return P.tidy(up?cs:flip(cs,ax))},
  past:function(a){return up?a:a.map(function(x){return 2*ax-x})},
  at:function(a){return up?a:(a==='h'?'l':'h')},
  hi:function(c){return up?c.h:c.l},lo:function(c){return up?c.l:c.h}}}
function build(r,make){var v=P.until(r,make,260);if(!v)throw new Error('no chart met the conditions');return v}
/* price swinging under a ceiling `top` and over a floor `bot`. Returns the candles and the indexes of the
   candles that reach the ceiling (tops) and the floor (bots). No candle closes beyond either. */
function rangeUnder(q,o){var u=o.u,cs=[],tops=[],bots=[],p=o.start,dir=o.first,s,i;
  for(s=0;s<o.swings;s++){var to=dir>0?o.top-u*q.num(.6,1):o.bot+u*q.num(.6,1);
    push(cs,legs(q,p,u,[{to:to,n:q.int(o.n[0],o.n[1]),noise:.3}]));(dir>0?tops:bots).push(cs.length-1);p=to;dir=-dir}
  cs.forEach(function(c){capHi(c,o.top-u*.55,u);capLo(c,o.bot+u*.55,u)});
  tops.forEach(function(i,k){cs[i].h=o.top+u*(o.reach?o.reach(k):q.num(-.2,.05))});
  bots.forEach(function(i){cs[i].l=o.bot+u*q.num(-.05,.3)});
  return{cs:cs,tops:tops,bots:bots}}
var CPD={'daily':1,'4 hour':.5,'2 hour':.25,'1 hour':.15,'30 min':.08,'15 min':.04,'5 min':.013,'1 min':.003};   // days per candle, for the practice contract
function per(tf){return CPD[tf]||1}

function cap(t){return t.charAt(0).toUpperCase()+t.slice(1)}
function favorOpts(){return[{id:'call',label:'a call',sub:'price is heading up',tone:'call'},{id:'put',label:'a put',sub:'price is heading down',tone:'put'},{id:'wait',label:'neither yet',sub:'nothing is confirmed',tone:'wait'}]}
var SK=[];

/* ================================ CHART BASICS ================================ */

/* 1 · which chart: the chart follows the holding period (stuck point 1) */
var TFS=[{id:'m1',label:'1 minute'},{id:'m5',label:'5 minute'},{id:'m15',label:'15 minute'},{id:'h2',label:'2 hour'},{id:'d',label:'daily'},{id:'w',label:'weekly'}];
SK.push({id:'ta-which-chart',section:'basics',name:'which chart for this trade',goal:'Match the charts you read to how long you plan to hold.',review:'#basics',
 rule:{t:'The chart follows the holding period. Do not read one chart and trade on another.',who:'Dominique'},
 gen:function(r,lvl){
  var scalp=r.chance(.5),kind=r.pick(['call','put']),longer=r.chance(.4);
  var hold=scalp?'about '+r.pick([5,10,15,20,30])+' minutes':longer?'about '+r.int(2,5)+' weeks':'about '+r.int(2,5)+' days';
  var rows=[['the trade','a '+kind],['she plans to hold',hold]];
  if(lvl<2)rows.push(['style',scalp?'scalp':'swing trade']);
  else rows.push(scalp?['the weekly chart','up for months','soft']:['the 1 minute chart','just dropped fast','soft']);
  var canon=scalp?(r.chance(.5)?['m1']:['m5','m15']):(r.chance(.5)?['d','w']:['h2','d','w']);
  var name=function(id){return TFS.filter(function(x){return x.id===id})[0].label};
  var rep={ask:'Which charts decide this trade? Switch on the ones she reads to get in and out.',
    hint:'Start from how long the trade lasts. A trade that lasts minutes is decided on minutes charts. A trade that lasts days or weeks is decided on the daily, with the 2 hour and the weekly beside it.',
    view:{type:'facts',title:'her plan',rows:rows},
    input:{type:'multi',options:TFS},
    reveal:{on:canon},solution:canon,wrong:scalp?['d','w']:['m1','m5'],
    judge:function(a){var low=['m1','m5','m15'].filter(function(x){return has(a,x)}),high=['h2','d','w'].filter(function(x){return has(a,x)}),t;
      rep.reveal.on=canon;
      if(scalp){
        if(has(a,'m1')||has(a,'m5')){
          t=!has(a,'m5')&&!has(a,'m15')?'Dominique reads the 1 minute chart alone for a scalp: five 1 minute bars show the same thing sooner than one 5 minute bar.'
           :!has(a,'m1')?'That is Leila\u2019s way: find the setup on the 15, get in and out on the 5 or the 3. She finds the 1 minute too noisy. Dominique reads the 1 minute alone. Both fit a trade that lasts '+hold+'.'
           :'Sheereen scalps on the 5, the 3 and the 1. For a trade that lasts '+hold+', the minutes charts are where it is decided.';
          if(high.length)t+=' The bigger charts you switched on are for marking levels before you start, the way Leila zooms out first. They do not decide a trade this short.';
          rep.reveal.on=a.slice();return{ok:true,t:t}}
        return{ok:false,t:low.length?'The 15 minute can show the setup, but getting in and out needs a faster chart: the 5 or the 3 for Leila, the 1 for Dominique.'
          :'This trade lasts '+hold+'. One daily candle is a whole day, so it cannot tell her when to get in or out. A scalp is decided on the minutes charts: the 1 (Dominique), or the 15 and the 5 (Leila).'}}
      if(low.length)return{ok:false,v:'too small.',t:'This trade is planned to last '+hold+'. The '+name(low[0])+' chart shows minutes, so every wiggle looks like a reason to act. A glance at it to time the click is fine. The trade itself is decided on the daily, with the 2 hour and the weekly for agreement.'};
      if(!has(a,'d'))return{ok:false,t:'For a hold of '+hold+', the daily chart is the main read. Dominique uses the weekly for the big zones and the daily for the entry. Without the daily, the chart this trade lives on is missing.'};
      rep.reveal.on=a.slice();
      return{ok:true,t:a.length===3?'The 2 hour, the daily and the weekly: that is Dominique\u2019s swing set. She looks for agreement across the three.'
        :has(a,'w')?'Weekly for the major zones, daily for the entry: that is how Dominique reads a swing. The 2 hour can fine-tune it.'
        :has(a,'h2')?'The daily is the main read for a hold of '+hold+', and the 2 hour fine-tunes the entry. Dominique adds the weekly for the major zones.'
        :'The daily chart matches a hold of '+hold+'. Dominique adds the weekly for the major zones and the 2 hour to fine-tune.'}}};
  return rep},
 real:function(r){return{ask:'Check it on your own screen.',
   view:{type:'real',title:'is your chart the right size?',steps:['Open the chart you used for your last trade, or the one you would use for the next.','Read the timeframe at the top of the chart. That is how long one candle lasts.','Say how long that trade is meant to last, and which chart was on your screen.']},
   input:{type:'fields',fields:[{id:'hold',label:'the trade is meant to last',type:'choice',options:[{id:'min',label:'minutes'},{id:'days',label:'days'},{id:'weeks',label:'weeks'}]},
     {id:'chart',label:'one candle on my screen is',type:'choice',options:[{id:'min',label:'1 to 15 minutes'},{id:'hours',label:'1 to 4 hours'},{id:'day',label:'a day'},{id:'week',label:'a week'}]}]},
   solution:{hold:'days',chart:'day'},wrong:{hold:'days',chart:'min'},
   judge:function(a){var ok=a.hold==='min'?a.chart==='min':a.hold==='days'?(a.chart==='day'||a.chart==='hours'):(a.chart==='day'||a.chart==='week');
     return ok?{ok:true,t:'Your chart matches your holding period. Keep checking that label every time you open a chart: it is the first thing to read.'}
       :{ok:false,v:'they do not match.',t:a.hold==='min'?'A trade of minutes cannot be managed from candles that last hours or days. Drop to a minutes chart for the trade itself.':'You plan to hold for '+(a.hold==='days'?'days':'weeks')+', but each candle on your screen is '+(a.chart==='min'?'only minutes':a.chart==='hours'?'a few hours':'a week')+'. Switch to the daily chart for the main read, then look again.'}}}}});

/* 2 · is this my chart: a signal on a smaller chart than the plan does not decide the trade (stuck point 1) */
SK.push({id:'ta-not-your-chart',section:'basics',name:'is this my chart?',goal:'Check which timeframe is on screen before you react to it.',review:'#basics',
 rule:{t:'Timeframes describe different stretches of time and do not have to agree. Stay on the chart that matches your holding period.',who:'Dominique'},
 gen:function(r,lvl){return build(r,function(q){
  var b=base(q),u=b.u,call=q.chance(.5),below=q.chance(.5),s=side(call,b.s),kind=call?'call':'put',mk=call?'sell':'buy';
  var plan=below?q.pick(['daily','2 hour']):q.pick(['daily','2 hour','5 min']),view=below?q.pick(['1 min','5 min']):plan;
  var hold=plan==='daily'?'about '+q.int(3,6)+' days':plan==='2 hour'?'about '+q.int(2,3)+' days':'about '+q.pick([15,20,30])+' minutes';
  var pre=legs(q,b.s-u*2,u,[{by:u*q.num(2.5,3.5),n:q.int(7,10),noise:.45},{by:-u*(lvl===2?q.num(3.6,4.6):q.num(2.4,3.2)),n:3,noise:.2}]);
  var back=q.chance(below?.6:.3),aft=legs(q,last(pre).c,u,[{by:back?u*q.num(2.2,3.2):-u*q.num(2.2,3.4),n:5,noise:.4}]);
  var C=s.cs(pre),A=s.cs(aft),n=C.length,span=view==='1 min'?n+' minutes':'about '+(n*5)+' minutes';
  if(s.d*(C[n-1].c-C[n-4].c)>-u*1.8)return null;
  var out=below?(back?' A few candles later the move against her was gone.':' It kept going against her for a few more minutes. On her '+plan+' chart that is still a small part of one candle.')
    :(back?' This time price turned back her way. It still deserved a real look.':' The move against her kept going.');
  return{ask:'A '+mk+' mark just printed on this chart. Does it decide her trade?',
    sub:'She is in a '+kind+', planned on the '+plan+' chart, to hold '+hold+'. '+(lvl===0?'This chart shows '+view+' candles.':'Check which chart is on screen first.'),
    hint:'Read the label at the top of the chart before you read a single candle. A signal counts for her trade on the chart she planned it on. A smaller chart is only noise for this plan.',
    view:{type:'chart',tf:view,candles:C,after:A,marks:[{i:n-1,at:s.at('h'),t:mk,tone:mk}]},
    input:{type:'choice',options:[{id:'noise',label:'no',sub:'this is not the chart her trade lives on'},{id:'counts',label:'yes',sub:'this is the chart she planned on'}]},
    reveal:{choice:below?'noise':'counts'},solution:below?'noise':'counts',wrong:below?'counts':'noise',
    judge:function(a){
      if(below)return a==='noise'?{ok:true,t:'These are '+view+' candles: everything on screen is '+span+'. Her trade was planned on the '+plan+' chart and is meant to last '+hold+'. A '+mk+' mark here is about the next few minutes. She keeps reading the '+plan+' chart.'+out}
        :{ok:false,v:'check the chart.',t:'Look at the top of the chart: these are '+view+' candles, so the whole screen is '+span+'. Her plan lives on the '+plan+' chart and runs '+hold+'. Dominique: do not read one chart and trade on another.'+out};
      return a==='counts'?{ok:true,t:'This is the '+plan+' chart, the one she planned the trade on. A signal against her on her own chart is the one to take seriously: she checks it against her plan now.'+out}
        :{ok:false,v:'this one is hers.',t:'This is the '+plan+' chart, the same one she planned on. A mark against her here does count. It is the smaller charts below her plan that she can let go.'+out}}}})}});

/* 3 · read one candle: who was in control. Reading, not naming (stuck point 5) */
var READS={
 rejLow:{ask:'Price was pushed down hard, then buyers took it back before the close. Tap that candle.',is:'has a long wick underneath: price was pushed down and buyers took it back',look:'has a small body near its top and a long wick underneath',tag:'long lower wick',at:'l'},
 rejHigh:{ask:'Price was pushed up hard, then sellers took it back before the close. Tap that candle.',is:'has a long wick on top: price was pushed up and sellers took it back',look:'has a small body near its bottom and a long wick on top',tag:'long upper wick',at:'h'},
 fullUp:{ask:'Buyers were in control from the open to the close. Tap that candle.',is:'is nearly all body from low to high: buyers were in control the whole time',look:'is almost all green body, with no wicks to speak of',tag:'all body',at:'h'},
 fullDn:{ask:'Sellers were in control from the open to the close. Tap that candle.',is:'is nearly all body from high to low: sellers were in control the whole time',look:'is almost all red body, with no wicks to speak of',tag:'all body',at:'l'},
 undecided:{ask:'Price went both ways and closed almost where it opened. Nobody won. Tap that candle.',is:'closed almost where it opened, with wicks both ways: nobody won',look:'has almost no body at all, with wicks on both sides',tag:'no body',at:'h'},
 plain:{is:'is an ordinary candle: a medium body and short wicks'}};
function readOf(c,u){var b=body(c),up=c.h-Math.max(c.o,c.c),dn=Math.min(c.o,c.c)-c.l;
  if(b>=u*1.7&&up<=u*.2&&dn<=u*.2)return c.c>c.o?'fullUp':'fullDn';
  if(dn>=u*1.5&&dn>=b*3&&up<=u*.45)return'rejLow';
  if(up>=u*1.5&&up>=b*3&&dn<=u*.45)return'rejHigh';
  if(b<=u*.12&&up>=u*.5&&dn>=u*.5)return'undecided';
  return'plain'}
function shaped(q,o,u,kind,odd){var b=u*q.num(.12,.3);
  if(kind==='rejLow')return K(o,o+(odd?-b:b),u*q.num(.04,.14),u*q.num(1.8,2.6),vol(q,1.1,1.6));
  if(kind==='rejHigh')return K(o,o+(odd?b:-b),u*q.num(1.8,2.6),u*q.num(.04,.14),vol(q,1.1,1.6));
  if(kind==='fullUp')return K(o,o+u*q.num(2,2.8),u*q.num(.02,.07),u*q.num(.02,.07),vol(q,1.3,1.8));
  if(kind==='fullDn')return K(o,o-u*q.num(2,2.8),u*q.num(.02,.07),u*q.num(.02,.07),vol(q,1.3,1.8));
  var w=u*q.num(.7,1.1);return K(o,o+u*q.num(-.04,.04),w,w*q.num(.85,1.15),vol(q,.7,1))}
SK.push({id:'ta-read-candle',section:'basics',name:'read one candle',goal:'Say who was in control from the body, the wicks and the close.',review:'#basics',
 rule:{t:'A candle tells you who won that period. It is a signal, not a prediction, and the color alone is not the message.',who:'Leila'},
 gen:function(r,lvl){return build(r,function(q){
  var b=base(q),u=b.u,all=['rejLow','rejHigh','fullUp','fullDn','undecided'],target=q.pick(all);
  var seq=q.shuffle([target].concat(q.shuffle(all.filter(function(k){return k!==target})).slice(0,lvl===0?1:2)));
  if(lvl===2&&(target==='fullUp'||target==='fullDn'))seq.splice(q.int(0,seq.length),0,'wicky');
  var cs=[],p=b.s,at=-1,c,j;
  seq.forEach(function(k){var d=k==='rejLow'?-1:k==='rejHigh'?1:q.sign(),n=q.int(2,3);
    for(j=0;j<n;j++){c=plain(q,p,u,q.chance(.8)?d:-d);cs.push(c);p=c.c}
    if(k==='wicky'){var wd=target==='fullUp'?1:-1;c=K(p,p+wd*u*q.num(1.3,1.6),wd>0?u*q.num(1,1.3):u*.1,wd>0?u*.1:u*q.num(1,1.3),vol(q,1.1,1.5))}
    else c=shaped(q,p,u,k,lvl===2&&q.chance(.5));
    cs.push(c);if(k===target)at=cs.length-1;p=c.c});
  for(j=q.int(1,2);j>0;j--){c=plain(q,p,u,q.sign());cs.push(c);p=c.c}
  P.tidy(cs);
  var hits=0;cs.forEach(function(x,i){if(readOf(x,u)===target)hits+=i===at?1:9});if(hits!==1||readOf(cs[0],u)!=='plain')return null;
  var t=cs[at],R=READS[target],odd=(target==='rejLow'&&t.c<t.o)||(target==='rejHigh'&&t.c>t.o);
  var why={rejLow:'It opened at '+m(t.o)+', fell to '+m(t.l)+', and closed at '+m(t.c)+', back near the top of the candle. Sellers had it and buyers took it back.',
    rejHigh:'It opened at '+m(t.o)+', reached '+m(t.h)+', and closed at '+m(t.c)+', back near the bottom of the candle. Buyers had it and sellers took it back.',
    fullUp:'It opened at '+m(t.o)+', near its low, and closed at '+m(t.c)+', near its high, with almost no wicks. Buyers were in control the whole time.',
    fullDn:'It opened at '+m(t.o)+', near its high, and closed at '+m(t.c)+', near its low, with almost no wicks. Sellers were in control the whole time.',
    undecided:'It traded from '+m(t.l)+' up to '+m(t.h)+' and closed at '+m(t.c)+', almost exactly where it opened ('+m(t.o)+'). Neither side won.'}[target];
  if(odd)why+=' Its body is '+(t.c<t.o?'red':'green')+', and it still says '+(target==='rejLow'?'buyers':'sellers')+' pushed back. Read the wick and the close, not the color alone.';
  return{ask:R.ask,hint:'Read three things on each candle: how big the body is, where the wicks are, and where it closed inside its own range.',
    view:{type:'chart',tf:q.pick(['daily','daily','4 hour','1 hour']),candles:cs},input:{type:'tap'},
    reveal:{tap:at,notes:[{i:at,at:R.at,t:R.tag}]},solution:at,wrong:0,
    judge:function(i){if(i===at)return{ok:true,t:why+' That is what this one candle says. It is a signal, not a prediction of the next candle.'};
      return{ok:false,v:'not this one.',t:'That candle '+READS[readOf(cs[i],u)].is+'. Look for the one that '+R.look+'.'}}}})},
 real:function(r){return{ask:'Read a real candle.',
   view:{type:'real',title:'who won the last finished candle?',steps:['Open a daily chart of a stock you follow.','Hover over the last finished candle and read its open, high, low and close.','Type the four numbers, then say who was in control.']},
   input:{type:'fields',fields:[{id:'o',label:'open',unit:'$'},{id:'h',label:'high',unit:'$'},{id:'l',label:'low',unit:'$'},{id:'c',label:'close',unit:'$'},
     {id:'read',label:'who was in control',type:'choice',options:[{id:'rejLow',label:'buyers took it back'},{id:'rejHigh',label:'sellers took it back'},{id:'fullUp',label:'buyers all the way'},{id:'fullDn',label:'sellers all the way'},{id:'undecided',label:'nobody'},{id:'plain',label:'nothing special'}]}]},
   solution:{o:100,h:101,l:96,c:100.6,read:'rejLow'},wrong:{o:100,h:101,l:96,c:100.6,read:'fullUp'},
   judge:function(a){var top=Math.max(a.o,a.c),bot=Math.min(a.o,a.c),rg=a.h-a.l;
     if(!(a.h>=top&&a.l<=bot&&rg>0))return{ok:false,v:'check the numbers.',t:'The high has to be the highest of the four and the low the lowest. Read them again from the chart.'};
     var b=top-bot,up=a.h-top,dn=bot-a.l,truth=dn>=2*b&&dn>=rg*.5&&up<=rg*.25?'rejLow':up>=2*b&&up>=rg*.5&&dn<=rg*.25?'rejHigh':b>=rg*.8?(a.c>a.o?'fullUp':'fullDn'):b<=rg*.1?'undecided':'plain';
     var say={rejLow:'The lower wick is '+m(dn)+' and the body only '+m(b)+': price was pushed down and buyers took it back.',rejHigh:'The upper wick is '+m(up)+' and the body only '+m(b)+': price was pushed up and sellers took it back.',
       fullUp:'The body is '+m(b)+' of a '+m(rg)+' range, closing near the high: buyers all the way.',fullDn:'The body is '+m(b)+' of a '+m(rg)+' range, closing near the low: sellers all the way.',
       undecided:'The body is only '+m(b)+' of a '+m(rg)+' range: it closed almost where it opened, so nobody won.',plain:'The body is '+m(b)+' of a '+m(rg)+' range with ordinary wicks: nothing special, and that is a fine answer.'}[truth];
     return a.read===truth?{ok:true,t:say+' One candle is a signal about that day, not a forecast.'}:{ok:false,t:say+(truth==='rejLow'||truth==='rejHigh'?' Leila looks for a wick more than twice the body before she calls it a rejection.':' Compare the body with the wicks before you decide.')}}}}});

/* 4 · wait for the close: a candle still printing beyond a level is not a break (stuck point 3) */
SK.push({id:'ta-wait-close',section:'basics',name:'wait for the close',goal:'Do not judge a candle until it has finished.',review:'#basics',
 rule:{t:'Wait for the candle to close before you decide. Price beyond a level in the middle of a candle is not a break yet.',who:'Sheereen'},
 gen:function(r,lvl){return build(r,function(q){
  var b=base(q),u=b.u,R=lv(b.s),up=q.chance(.5),s=side(up,R),open=q.chance(.55),holds=q.chance(.5),tf=q.pick(['daily','4 hour','1 hour']);
  var left=tf==='daily'?q.pick(['about 3 hours','about 2 hours','90 minutes'])+' left in the session':tf==='4 hour'?q.pick(['about 2 hours','70 minutes','45 minutes'])+' left in this candle':q.pick(['40 minutes','25 minutes','15 minutes'])+' left in this candle';
  var pre=rangeUnder(q,{top:R,bot:R-u*q.num(5,6.5),u:u,start:R-u*q.num(2.5,3.8),swings:4,first:1,n:[3,4]}).cs;
  var ap=legs(q,last(pre).c,u,[{to:R-u*q.num(.5,.9),n:q.int(2,3),noise:.3}]);ap.forEach(function(c){capHi(c,R-u*.15,u)});push(pre,ap);
  var prev=last(pre).c,part=null,fin;
  if(open){part=K(prev,R+u*(lvl===2?q.num(1.4,2.1):q.num(.6,1.3)),u*q.num(.05,.2),u*q.num(.1,.25),vol(q,.6,.9));
    if(holds){var c1=R+u*q.num(.7,1.5);fin={o:prev,c:c1,h:Math.max(part.h,c1+u*.12),l:part.l,v:vol(q,1.3,1.8)}}
    else{var c2=R-u*q.num(.3,.9);fin={o:prev,c:c2,h:part.h,l:Math.min(part.l,c2-u*.15),v:vol(q,1.1,1.5)}}}
  else{holds=true;fin=K(prev,R+u*(lvl===2?q.num(.3,.55):q.num(.8,1.6)),u*q.num(.1,.3),u*q.num(.1,.25),vol(q,1.3,1.8))}
  var went=q.chance(holds?.75:.3),aft=legs(q,fin.c,u,[{by:went?u*q.num(3,5):-u*q.num(2.5,4),n:5,noise:.45}]);
  var T=s.cs(pre),pT=part&&s.cs([part])[0],fT=s.cs([fin])[0],A=s.cs(aft),n=T.length,d=s.d,i;
  for(i=0;i<n;i++)if(d*(T[i].c-R)>=0)return null;
  if(pT&&d*(pT.c-R)<u*.3)return null;
  if(holds?d*(fT.c-R)<.02:(d*(fT.c-R)>-.02||d*(s.hi(fT)-R)<u*.3))return null;
  var L=up?'resistance':'support',bey=up?'above':'below',bk=up?'under':'over',dir=up?'call':'put',opp=up?'put':'call',lines=[{p:R,t:L+' \u00b7 '+m(R)}];
  var out=holds?(went?' Price kept going.':' This time price came back after the break. A close beyond the level is the confirmation. It is not a guarantee.')
    :(went?' Later it did get through. Waiting for that close costs a little. Guessing costs more.':' It stayed inside the range.');
  var hint='Check two things, in this order. Has the candle closed? If it has, where did it close compared with the level?';
  var closed={ask:open?'The candle has closed. What does the chart favor now?':'What does this chart favor right now?',
    sub:cap(L)+' is '+m(R)+'. The last candle has closed at '+m(fT.c)+'.',hint:hint,quick:open,
    view:{type:'chart',tf:tf,candles:T.concat([fT]),after:A,lines:lines,from:open?n:null},
    input:{type:'choice',options:favorOpts()},contract:{favor:dir,per:per(tf)},
    reveal:{choice:holds?dir:'wait',notes:[{i:n,at:s.at('h'),t:holds?'closed '+bey:'wick only'}]},
    solution:holds?dir:'wait',wrong:holds?'wait':dir,
    judge:function(a){
      if(holds)return a===dir?{ok:true,t:'The candle closed at '+m(fT.c)+', '+bey+' '+m(R)+'. A close beyond the level is the break'+(open?', and you did not have to guess.':'. On a swing, Dominique may still wait one more session to avoid a fake-out.')+out}
        :a==='wait'?{ok:false,v:'it has closed.',t:'This candle is finished: it closed at '+m(fT.c)+', '+bey+' '+m(R)+'. That close is the thing you wait for, and it favors a '+dir+'.'+out}
        :{ok:false,t:'The candle closed '+bey+' '+L+'. That favors a '+dir+', not a '+opp+'.'+out};
      return a==='wait'?{ok:true,t:'It closed at '+m(fT.c)+', back '+bk+' '+m(R)+'. All that is left beyond the level is a wick, and a wick is a touch, not a break. Buying before the close would have put you in at '+m(pT.c)+'.'+out}
        :a===dir?{ok:false,v:'look at the close.',t:'Price was '+bey+' the level during the candle, but it closed at '+m(fT.c)+', back '+bk+' '+m(R)+'. A wick is a touch, not a break.'+out}
        :{ok:false,t:'Coming back from a level is not a signal by itself. Price is simply back inside its range, and nothing is confirmed.'+out}}};
  if(!open)return closed;
  return{ask:'What does this chart favor right now?',sub:cap(L)+' is '+m(R)+'. Price is '+m(pT.c)+', and the last candle is still open: '+left+'.',hint:hint,
    view:{type:'chart',tf:tf,candles:T.concat([pT]),lines:lines,marks:[{i:n,at:s.at('h'),t:'still open'}]},
    input:{type:'choice',options:favorOpts()},solution:'wait',wrong:dir,
    judge:function(a){return a==='wait'?{ok:true,v:'right. keep watching.',t:'The candle is still open. Price is '+bey+' '+m(R)+' right now, but only the close counts, and there is time for it to change: '+left+'.'}
      :a===dir?{ok:false,v:'too early.',t:'Price is '+bey+' '+m(R)+' right now, but this candle has not closed. It can still come back and leave only a wick. Wait for the close, then decide.'}
      :{ok:false,t:'Nothing here confirms a move '+(up?'down':'up')+'. And the candle is still open: wait for the close before you read it.'}},
    then:function(){return closed}}})}});

/* ================================ KEY LEVELS ================================ */

/* 5 and 6 · draw the zone: two or more wick touches, an area and not a line; one spike is not a level (stuck point 4) */
function zoneRep(r,lvl,sup){return build(r,function(q){
  var b=base(q),u=b.u,T=lv(b.s),s=side(!sup,T),nt=lvl===2?q.int(2,4):q.int(2,3),decoy=lvl>=1&&q.chance(.45),bot=T-u*(nt>=3?q.num(4.8,6):q.num(6,7.5)),reach=[],k;
  for(k=0;k<nt;k++)reach.push(lvl===2?q.num(-.3,.45):q.num(-.3,.12));
  var pre=[],dec=-1,start=T-u*q.num(3,4.5);
  if(decoy){var c0=plain(q,T-u*q.num(2.4,3),u,1),c1=K(c0.c,c0.c-u*q.num(.15,.35),0,u*q.num(.1,.25),vol(q,1.2,1.7));c1.h=T+u*q.num(1.7,2.4);pre=[c0,c1];dec=1;start=c1.c}
  var rg=rangeUnder(q,{top:T,bot:bot,u:u,start:start,swings:decoy?2*nt+1:2*nt,first:decoy?-1:1,n:nt>=3?[2,3]:[3,4],reach:function(k){return reach[k]}});
  var off=pre.length,tops=rg.tops.map(function(i){return i+off});push(pre,rg.cs);
  push(pre,legs(q,last(pre).c,u,[{to:T-u*q.num(2.3,3.3),n:2,noise:.3}]));
  if(pre.length>33)return null;
  var hold=q.chance(.7),aft;
  if(hold){aft=legs(q,last(pre).c,u,[{to:T-u*q.num(.5,.8),n:2,noise:.25}]);aft.forEach(function(c){capHi(c,T-u*.3,u)});last(aft).h=T+u*q.num(-.2,.1);
    var dn=legs(q,last(aft).c,u,[{by:-u*q.num(3,4.2),n:3,noise:.35}]);capHi(dn[0],T-u*.25,u);push(aft,dn)}
  else aft=legs(q,last(pre).c,u,[{to:T+u*q.num(2.2,3.2),n:4,noise:.35}]);
  var C=s.cs(pre),A=s.cs(aft),tp=tops.map(function(i){return s.hi(C[i])}),zmin=Math.min.apply(null,tp),zmax=Math.max.apply(null,tp),far=sup?zmin:zmax;
  var lo=zmin-u*.15,hi=zmax+u*.15;if(hi-lo<u*.9){if(sup)hi=lo+u*.9;else lo=hi-u*.9}
  var mid=(lo+hi)/2,band=P.cents(u*1.5),dp=dec>=0?s.hi(C[dec]):null,tol=u*.1,away=s.p(T-(T-bot)*.55);
  var inb=function(v,p){return p>=v-band/2-tol&&p<=v+band/2+tol},count=function(v){return tp.filter(function(p){return inb(v,p)}).length};
  if(count(mid)!==nt||count(away)!==0)return null;
  if(dp!=null&&Math.abs(dp-far)<u*1.1)return null;
  var bad=false;C.forEach(function(c,i){if(i!==dec&&!has(tops,i)&&s.d*(s.hi(c)-far)>0)bad=true});if(bad)return null;
  if(hold?!A.every(function(c){return s.d*(c.c-far)<0}):s.d*(last(A).c-far)<u)return null;
  var W=sup?{what:'support',who:'buyers',ext:'lows',turn:'turned back up',dir:'down',edge:'floor'}:{what:'resistance',who:'sellers',ext:'highs',turn:'turned back down',dir:'up',edge:'ceiling'};
  var X=m(P.round(mid,stepOf(mid))),pierced=zmax-zmin>u*.45,marks=tops.map(function(i){return[i,s.at('h')]});
  var out=hold?' Price came back to it once more and turned again.':' This time price went through it. A zone tells you where to watch. It does not promise a turn.';
  return{ask:'Price is heading '+W.dir+' again. Drag the band to the zone where '+W.who+' have kept showing up.',
    hint:'Look for '+W.ext+' that line up at about the same price, at least two of them. Wicks count. One spike on its own is not a level.',
    view:{type:'chart',tf:q.pick(['daily','weekly','4 hour']),candles:C,after:A,touch:lvl===0?marks:null},
    input:{type:'line',band:band,label:'your zone',start:away},
    reveal:{zones:[{lo:P.cents(lo),hi:P.cents(hi),t:W.what+' zone'}],touch:lvl===0?null:marks},
    solution:P.cents(mid),wrong:away,
    judge:function(v){var n=count(v);
      if(n>=2)return{ok:true,v:'in the zone.',t:nt+' times price reached about '+X+' and '+W.turn+'. That area is the '+W.edge+': an area, not a line to the cent.'+(pierced?' One wick poked a little past the others. That is normal: expect a level to get pierced.':'')+out};
      if(dp!=null&&inb(v,dp))return{ok:false,v:'one touch.',t:'Your band sits on a single spike. One touch is not a level. The zone is where '+nt+' '+W.ext+' line up, around '+X+'.'+out};
      if(n===1)return{ok:false,v:'close.',t:'Your band catches only one of the '+W.ext+'. Move it so at least two of them sit inside: they line up around '+X+'.'+out};
      return{ok:false,v:'not quite.',t:(s.d*(v-mid)<0?'Your band sits in the middle of the range, where price passed straight through. ':'Your band sits past the '+W.ext+', where price has not turned twice. ')+'The zone is where the '+W.ext+' line up, around '+X+'.'+out}}}})}
function zoneReal(sup){return function(r){var what=sup?'support':'resistance';return{ask:'Do it on your own chart.',
  view:{type:'real',title:'mark a real '+what+' zone',steps:['Open a daily or weekly chart of a stock you follow.','Find the nearest zone '+(sup?'under':'above')+' today\u2019s price where the '+(sup?'lows':'highs')+' line up. Count the separate times price turned there. Wicks count.','Draw it by hand, then type the price now, the bottom and the top of your zone, and the number of touches.']},
  input:{type:'fields',fields:[{id:'now',label:'price now',unit:'$'},{id:'lo',label:'bottom of your zone',unit:'$'},{id:'hi',label:'top of your zone',unit:'$'},{id:'n',label:'touches',help:'separate turns at the zone'}]},
  solution:sup?{now:100,lo:92,hi:93.5,n:3}:{now:100,lo:106,hi:107.5,n:3},wrong:sup?{now:100,lo:92,hi:93.5,n:1}:{now:100,lo:106,hi:107.5,n:1},
  judge:function(a){
    if(!(a.hi>a.lo))return{ok:false,v:'check the zone.',t:'The top of the zone has to be above the bottom. A level is an area, so give it two prices.'};
    if(a.n<2)return{ok:false,v:'one touch.',t:'One touch is not a level yet. Look for a price where the '+(sup?'lows':'highs')+' line up at least twice, then draw the zone there.'};
    if(sup?a.lo>a.now:a.hi<a.now)return{ok:false,t:'That zone is '+(sup?'above':'under')+' today\u2019s price of '+m(a.now)+', so it is not '+what+' right now. '+cap(what)+' sits '+(sup?'under':'above')+' price.'};
    return{ok:true,t:'A zone from '+m(a.lo)+' to '+m(a.hi)+' with '+a.n+' touches, drawn by hand. If your line sits a little off from someone else\u2019s, that is normal: a level is an area.'}}}}}
SK.push({id:'ta-support-zone',section:'levels',name:'draw the support zone',goal:'Drag the band to where buyers keep showing up.',review:'#levels',
 rule:{t:'At least two touches make a level, and wicks count. One touch is not a level.',who:'Dominique'},
 gen:function(r,lvl){return zoneRep(r,lvl,true)},real:zoneReal(true)});
SK.push({id:'ta-resistance-zone',section:'levels',name:'draw the resistance zone',goal:'Drag the band to where sellers keep showing up.',review:'#levels',
 rule:{t:'A level is an area, not a line to the cent. Expect price to pierce it.',who:'Leila'},
 gen:function(r,lvl){return zoneRep(r,lvl,false)},real:zoneReal(false)});

/* 7 · touch, pierce or close: only a close beyond the level counts (stuck point 3) */
SK.push({id:'ta-first-close',section:'levels',name:'touch, pierce or close',goal:'Find the first candle that really closed beyond the level.',review:'#levels',
 rule:{t:'Touching a level is not breaking it. A break is a close beyond the level.',who:'Dominique'},
 gen:function(r,lvl){return build(r,function(q){
  var b=base(q),u=b.u,R=lv(b.s),up=q.chance(.5),s=side(up,R),d=s.d,c,j;
  var pre=rangeUnder(q,{top:R,bot:R-u*q.num(5,6.5),u:u,start:R-u*q.num(2.5,3.8),swings:4,first:1,n:[3,4]}).cs;
  var ap=legs(q,last(pre).c,u,[{to:R-u*q.num(.6,.9),n:q.int(2,3),noise:.3}]);ap.forEach(function(x){capHi(x,R-u*.2,u)});push(pre,ap);
  var nf=lvl===0?q.int(1,2):q.int(1,3),fakes=[],p=last(pre).c;
  for(j=0;j<nf;j++){var pierce=q.chance(.65)||(lvl===2&&j===nf-1);
    c=K(p,R-u*(lvl===2?q.num(.15,.35):q.num(.25,.6)),0,u*q.num(.1,.3),vol(q,1,1.4));c.h=R+u*(pierce?q.num(.6,1.4):q.num(0,.06));
    pre.push(c);fakes.push({i:pre.length-1,pierce:pierce});p=c.c;
    if(q.chance(.55)){c=plain(q,p,u,-1);capHi(c,R-u*.2,u);pre.push(c);p=c.c}}
  c=K(p,R+u*(lvl===2?q.num(.25,.45):q.num(.6,1.5)),u*q.num(.1,.3),u*q.num(.1,.25),vol(q,1.3,1.8));pre.push(c);var at=pre.length-1;p=c.c;
  for(j=q.int(0,2);j>0;j--){c=K(p,Math.max(R+u*.25,p+q.sign()*u*q.num(.2,.6)),u*q.num(.1,.25),u*q.num(.1,.25),vol(q,.8,1.2));pre.push(c);p=c.c}
  var went=q.chance(.75),aft=legs(q,p,u,[{by:went?u*q.num(3,4.5):-u*q.num(3,4),n:4,noise:.4}]);
  var C=s.cs(pre),A=s.cs(aft),first=-1;
  C.forEach(function(x,i){if(first<0&&d*(x.c-R)>0)first=i});if(first!==at||d*(C[at].c-R)<.02)return null;
  if(fakes.some(function(f){return d*(C[f.i].c-R)>-.02||(f.pierce&&d*(s.hi(C[f.i])-R)<u*.4)}))return null;
  var L=up?'resistance':'support',bey=up?'above':'below',bk=up?'under':'over',X=m(C[at].c);
  var out=went?' After that close, price kept going.':' This time price came back after the close. A close beyond the level is the break. It is not a guarantee.';
  return{ask:'Tap the first candle that closed '+bey+' '+L+'.',sub:cap(L)+' is '+m(R)+'.',
    hint:'A wick through the line is only a touch. Look at where each body ends: that is the close.',
    view:{type:'chart',tf:q.pick(['daily','daily','4 hour','1 hour']),candles:C,after:A,lines:[{p:R,t:L+' \u00b7 '+m(R)}]},input:{type:'tap'},
    reveal:{tap:at,notes:fakes.filter(function(f){return f.pierce}).slice(-1).map(function(f){return{i:f.i,at:s.at('h'),t:'wick only'}}).concat([{i:at,at:s.at('l'),t:'first close '+bey}])},
    solution:at,wrong:fakes[0].i,
    judge:function(i){var x=C[i];if(i===at)return{ok:true,t:'Candle '+(at+1)+' closed at '+X+', '+bey+' '+m(R)+'. The candles before it reached the level and closed back '+bk+' it: touches, not breaks.'+out};
      if(d*(x.c-R)>0)return{ok:false,v:'not the first.',t:'That candle did close '+bey+' the level, at '+m(x.c)+', but it was not the first. Candle '+(at+1)+' closed at '+X+' before it.'+out};
      if(d*(s.hi(x)-R)>u*.1)return{ok:false,v:'wick only.',t:'That candle reached '+m(s.hi(x))+', '+bey+' the level, but it closed at '+m(x.c)+', back '+bk+' it. A wick through a level is a touch, not a break. The first close '+bey+' '+m(R)+' is candle '+(at+1)+', at '+X+'.'+out};
      return{ok:false,t:'That candle closed at '+m(x.c)+', '+bk+' the level. The first close '+bey+' '+m(R)+' is candle '+(at+1)+', at '+X+'.'+out}}}})},
 real:function(r){return{ask:'Check a real candle against a real level.',
   view:{type:'real',title:'touch, wick or close?',steps:['Open a daily chart and pick one resistance level you have drawn, or the last clear ceiling.','Find the most recent finished candle that came up to that level.','Type the level, that candle\u2019s high and its close. Then say what the candle did.']},
   input:{type:'fields',fields:[{id:'lvl',label:'the level',unit:'$'},{id:'hi',label:'the candle\u2019s high',unit:'$'},{id:'cl',label:'the candle\u2019s close',unit:'$'},
     {id:'read',label:'what it did',type:'choice',options:[{id:'none',label:'did not reach it'},{id:'wick',label:'wick only'},{id:'close',label:'closed above'}]}]},
   solution:{lvl:50,hi:50.8,cl:49.6,read:'wick'},wrong:{lvl:50,hi:50.8,cl:49.6,read:'close'},
   judge:function(a){if(a.hi<a.cl)return{ok:false,v:'check the numbers.',t:'The high cannot be under the close. Read them again from the chart.'};
     var truth=a.cl>a.lvl?'close':a.hi>=a.lvl?'wick':'none';
     var say=truth==='close'?'It closed at '+m(a.cl)+', above your level of '+m(a.lvl)+'. That is a close beyond the level.':truth==='wick'?'The high of '+m(a.hi)+' reached your level of '+m(a.lvl)+', but the close of '+m(a.cl)+' is back under it. That is a wick: a touch, not a break.':'The high of '+m(a.hi)+' never got to '+m(a.lvl)+'. The level has not been tested by this candle.';
     return{ok:a.read===truth,t:say}}}}});

/* 8 · the flip: a broken level retested from the other side */
SK.push({id:'ta-flip',section:'levels',name:'the flip',goal:'After a break, mark where the old level should now hold from the other side.',review:'#levels',
 rule:{t:'Old resistance can become new support, and old support new resistance. Marking it is not the entry: wait to see it hold.',who:'Dominique'},
 gen:function(r,lvl){return build(r,function(q){
  var b=base(q),u=b.u,R=lv(b.s),up=q.chance(.5),s=side(up,R),d=s.d,nt=q.int(2,3),bot=R-u*q.num(5,6.5);
  var rg=rangeUnder(q,{top:R,bot:bot,u:u,start:R-u*q.num(2.5,3.8),swings:2*nt,first:1,n:nt===2?[3,4]:[2,3]}),pre=rg.cs,tops=rg.tops;
  var ap=legs(q,last(pre).c,u,[{to:R-u*q.num(.6,.9),n:2,noise:.3}]);ap.forEach(function(c){capHi(c,R-u*.2,u)});push(pre,ap);
  var brk=K(last(pre).c,R+u*q.num(1.2,1.9),u*q.num(.1,.25),u*q.num(.05,.15),vol(q,1.5,2));pre.push(brk);var ib=pre.length-1;
  var run=legs(q,brk.c,u,[{by:u*q.num(3,4.5),n:q.int(2,3),noise:.3},{to:R+u*q.num(2,2.8),n:q.int(2,3),noise:.25}]);run.forEach(function(c){capLo(c,R+u*.6,u)});push(pre,run);
  var hold=q.chance(.7),aft;
  if(hold){aft=legs(q,last(pre).c,u,[{to:R+u*q.num(.45,.8),n:2,noise:.2}]);aft.forEach(function(c){capLo(c,R+u*.2,u)});last(aft).l=R+u*q.num(-.3,.15);
    var lb=K(last(aft).c,last(aft).c+u*q.num(2.3,3),u*.15,u*.08,vol(q,1.4,1.9));aft.push(lb);push(aft,legs(q,lb.c,u,[{by:u*q.num(1.5,2.5),n:2,noise:.3}]))}
  else aft=legs(q,last(pre).c,u,[{to:R-u*q.num(1.1,1.6),n:2,noise:.2},{by:-u*q.num(1.5,2.5),n:2,noise:.3}]);
  var C=s.cs(pre),A=s.cs(aft),i;
  for(i=0;i<ib;i++)if(d*(C[i].c-R)>=0)return null;
  for(i=ib;i<C.length;i++)if(d*(C[i].c-R)<u*.5||(i>ib&&d*(s.lo(C[i])-R)<u*.3))return null;
  if(hold?!A.every(function(c){return d*(c.c-R)>0}):d*(last(A).c-R)>-u)return null;
  var W=up?{old:'ceiling',now:'floor',oldL:'resistance',nowL:'support',who:'buyers',bey:'above',bk:'under',from:'below'}:{old:'floor',now:'ceiling',oldL:'support',nowL:'resistance',who:'sellers',bey:'below',bk:'over',from:'above'};
  var marks=tops.map(function(i){return[i,s.at('h')]});
  var out=hold?' It came back to '+m(R)+', held, and left with a big bar. That leaving bar is what Leila waits for before she enters.':' This time it did not hold: price closed back '+W.bk+' '+m(R)+'. That is why marking the level is not the entry. Wait to see it hold and leave.';
  return{ask:up?'Price broke out of its range and is pulling back. Drag the line to the first price where you would watch for buyers.':'Price broke down out of its range and is bouncing. Drag the line to the first price where you would watch for sellers.',
    hint:'Find the '+W.old+' price kept hitting before the break. Once price closes through it, that same price is the first place '+W.who+' may defend.',
    view:{type:'chart',tf:q.pick(['daily','daily','4 hour']),candles:C,after:A,touch:lvl===0?marks:null},
    input:{type:'line',label:'your level',start:s.p(R+u*4.2)},
    reveal:{lines:[{p:R,t:'old '+W.oldL+', now '+W.nowL+' \u00b7 '+m(R)}],touch:lvl===0?null:marks},
    solution:R,wrong:s.p(bot),
    judge:function(v){var off=d*(v-R);
      if(Math.abs(off)<=u*.9)return{ok:true,t:'Price hit about '+m(R)+' '+nt+' times from '+W.from+', then closed '+W.bey+' it. That same price is now the first '+W.now+' to watch: old '+W.oldL+' often turns into '+W.nowL+'.'+out};
      return{ok:false,t:(off<-u*2.5?'That is deep inside the old range. The first place to watch is the '+W.old+' that just broke, about '+m(R)+': price turned there '+nt+' times before it got through.'
        :off>0?'That is near where price is trading now, not a level it has reacted to before. Look left for the price it kept hitting before the break: about '+m(R)+'.'
        :'Close, but the level is the old '+W.old+' itself, about '+m(R)+', where price turned '+nt+' times before the break.')+out}}}})},
 real:function(r){return{ask:'Find a flip on a real chart.',
   view:{type:'real',title:'old ceiling, new floor',steps:['Open a daily chart of a stock you follow and zoom out a few months.','Find a price that stopped the stock at least twice, and that the stock later closed through.','Type that price and tick what is true. Then say what happened when price came back to it.']},
   input:{type:'fields',fields:[{id:'lvl',label:'the level',unit:'$'},{id:'twice',label:'before the break',type:'check',text:'price turned there at least twice'},{id:'closed',label:'the break',type:'check',text:'a candle closed through it'},
     {id:'back',label:'when price came back to it',type:'choice',options:[{id:'held',label:'it held'},{id:'lost',label:'it closed back through'},{id:'notyet',label:'it has not come back'}]}]},
   solution:{lvl:100,twice:true,closed:true,back:'held'},wrong:{lvl:100,twice:true,closed:false,back:'held'},
   judge:function(a){if(!a.twice)return{ok:false,v:'one touch.',t:'One touch is not a level. Find a price that turned the stock at least twice before it broke.'};
     if(!a.closed)return{ok:false,t:'Without a close through it, the level has not flipped. It is still doing its old job. Look for one that price closed beyond.'};
     return{ok:true,t:a.back==='held'?'That is the flip: '+m(a.lvl)+' stopped price from one side, broke, then held from the other side.':a.back==='lost'?'The level broke, but when price came back it closed through it again. The flip failed there. That is why the retest has to hold before anything else.':'The level broke and price has not come back to '+m(a.lvl)+' yet. Mark it. If price returns, that is the first place to watch.'}}}}});

/* ================================ PATTERNS ================================ */

/* 9 · flag: a strong move, a drift against it, and the trigger is a close beyond the flag line */
SK.push({id:'ta-flag-trigger',section:'patterns',name:'flag: triggered or not',goal:'Call a bull or bear flag only after a close beyond the flag line.',review:'#patterns',
 rule:{t:'A flag is a strong move, then a small drift against it. It stays a plan until price closes beyond the flag line and holds.',who:'Leila'},
 gen:function(r,lvl){return build(r,function(q){
  var b=base(q),u=b.u,H=lv(b.s),up=q.chance(.5),s=side(up,H),d=s.d,c,j,roll=q.f(),kind=roll<.5?'trig':roll<.72?'inside':roll<(lvl===0?1:.9)?'wick':'fail';
  var poleH=u*q.num(6,8.5),pn=q.int(3,4),p0=H-u*.6-poleH,cs=legs(q,p0+u*q.num(-.5,.5),u,[{to:p0,n:q.int(3,5),noise:.4}]),p=p0;
  for(j=1;j<=pn;j++){c=K(p,j===pn?H-u*.6:p0+poleH*j/pn+u*q.num(-.2,.2),u*q.num(.1,.25),u*q.num(.1,.25),vol(q,1.3,1.8));if(j===pn)c.h=H-u*.1;cs.push(c);p=c.c}
  var iP=cs.length-1,mF=q.int(4,6),sl=u*q.num(.22,.36),w=u*q.num(1.4,1.8),upper=function(j){return H-sl*j};
  var flagC=function(j){var cl=upper(j)-w+w*q.num(.2,.6);if(Math.abs(cl-p)<u*.08)cl=p-u*.12;
    var x={o:p,c:cl,h:upper(j)-u*q.num(0,.1),l:upper(j)-w+u*q.num(0,.12),v:vol(q,.5,.85)};x.h=Math.max(x.h,Math.max(p,cl)+u*.03);x.l=Math.min(x.l,Math.min(p,cl)-u*.03);p=cl;return x};
  for(j=1;j<=mF;j++)cs.push(flagC(j));
  var L=cs.length,lineL=upper(mF+1),prevHi=Math.max(cs[L-1].h,cs[L-2].h),aft=[],good;
  if(kind==='trig'){c=K(p,Math.max(lineL+u*.9,prevHi+u*.45)+u*q.num(0,.6),u*q.num(.1,.25),u*q.num(.05,.15),vol(q,1.4,1.9));cs.push(c);p=c.c;
    good=q.chance(.8);aft=legs(q,p,u,[{by:good?u*q.num(4,6):-u*q.num(3,4.5),n:5,noise:.4}])}
  else if(kind==='inside'){cs.push(flagC(mF+1));good=q.chance(.5);
    if(good){aft.push(flagC(mF+2));c=K(p,upper(mF+3)+u*q.num(1.1,1.6),u*.2,u*.1,vol(q,1.4,1.9));aft.push(c);push(aft,legs(q,c.c,u,[{by:u*q.num(2,3),n:2,noise:.3}]))}
    else aft=legs(q,p,u,[{by:-u*q.num(2,3),n:5,noise:.4}])}
  else if(kind==='wick'){var wc=lineL-u*q.num(.25,.5);cs.push({o:p,c:wc,h:lineL+u*q.num(.7,1.2),l:Math.min(p,wc)-u*.15,v:vol(q,1,1.4)});p=wc;
    good=q.chance(.35);aft=legs(q,p,u,[{by:good?u*q.num(3,4):-u*q.num(2.2,3),n:5,noise:.4}])}
  else{c=K(p,lineL-w-u*q.num(.8,1.4),u*.15,u*.2,vol(q,1.3,1.8));cs.push(c);p=c.c;good=false;aft=legs(q,p,u,[{by:-u*q.num(2.5,3.5),n:4,noise:.4}])}
  var C=s.cs(cs),A=s.cs(aft),LR=function(i){return H-d*sl*(i-iP)},i,x=C[L],off=d*(x.c-LR(L));
  for(i=iP+1;i<L;i++)if(d*(C[i].c-LR(i))>-u*.1||d*(s.hi(C[i])-LR(i))>.02)return null;
  if(kind==='trig'?off<u*.8:kind==='inside'?(off>-u*.15||off<-w+u*.1):kind==='wick'?(off>-u*.15||d*(s.hi(x)-LR(L))<u*.5):off>-w-u*.6)return null;
  var dir=up?'call':'put',opp=up?'put':'call',bey=up?'above':'below',ext=up?'highs':'lows',X=m(x.c),LX=m(LR(L)),trig=kind==='trig';
  var why=trig?'The last candle closed at '+X+', clear '+bey+' the line across the flag\u2019s '+ext+' (near '+LX+' there). A close beyond the flag line is the trigger.'
    :kind==='inside'?'The last candle closed at '+X+', still inside the flag (the line is near '+LX+'). No close beyond the flag line, no trigger. A flag is a plan with a condition, and the condition has not happened yet.'
    :kind==='wick'?'Price poked '+bey+' the flag line to '+m(s.hi(x))+', then closed at '+X+', back inside (the line is near '+LX+'). A wick is not a trigger.'
    :'The last candle closed at '+X+', out through the far side of the flag. The pattern failed, so there is no '+dir+' here. One hard candle the other way is not a signal for a '+opp+' either.';
  var out=trig?(good?' It carried on after the trigger.':' This time it failed after the trigger. The read was right and the trade still lost: that is what a stop is for.')
    :kind==='inside'?(good?' It did trigger two candles later. Entering then costs you nothing but patience.':' It never triggered, and drifted away.')
    :kind==='wick'?(good?' It did get through later, on a real close.':' It fell back into the flag.'):' It kept going the wrong way.';
  var line={a:[iP,H],b:[L,LR(L)],t:'flag line',from:iP-.4,to:L+.5},tf=q.pick(['daily','daily','4 hour','1 hour']);
  return{ask:'A strong move, then a small drift against it. The last candle just closed. What does the chart favor?',
    hint:'Draw a line across the '+ext+' of the drift in your head. The flag triggers only when a candle closes beyond that line, in the direction of the strong move.',
    view:{type:'chart',tf:tf,candles:C,after:A,trend:lvl===0?[line]:null,panels:['vol']},
    input:{type:'choice',options:favorOpts()},contract:{favor:dir,per:per(tf)},
    reveal:{choice:trig?dir:'wait',trend:lvl===0?null:[line],notes:[{i:L,at:s.at('h'),t:trig?'closed '+bey+' the line':kind==='wick'?'wick only':kind==='fail'?'flag failed':'still inside'}]},
    solution:trig?dir:'wait',wrong:trig?'wait':dir,
    judge:function(a){
      if(trig)return a===dir?{ok:true,t:why+' Leila only gets serious once price is beyond her level and holding.'+out}
        :a==='wait'?{ok:false,v:'it triggered.',t:why+out}:{ok:false,t:'The strong move points '+(up?'up':'down')+', and the last candle closed '+bey+' the flag. That favors a '+dir+'.'+out};
      return a==='wait'?{ok:true,t:why+out}:a===dir?{ok:false,v:kind==='fail'?'the flag failed.':'too early.',t:why+out}
        :{ok:false,t:(kind==='fail'?'':'Nothing confirmed a move '+(up?'down':'up')+'. ')+why+out}}}})}});

/* 10 · double top or double bottom: the pattern completes at the middle of the M or the W */
SK.push({id:'ta-double-trigger',section:'patterns',name:'double top or bottom: the trigger',goal:'Drag the line to the price that completes the pattern.',review:'#patterns',
 rule:{t:'A double top is complete only when price breaks the support between the two tops. Until then it is two touches of a ceiling.',who:'Dominique'},
 gen:function(r,lvl){return build(r,function(q){
  var b=base(q),u=b.u,T=lv(b.s),top=q.chance(.5),s=side(top,T),d=s.d,V=T-u*q.num(4,6);
  var cs=legs(q,T-u*q.num(8,10),u,[{to:T-u*q.num(.6,.9),n:q.int(4,5),noise:.4}]),i1=cs.length-1;
  push(cs,legs(q,last(cs).c,u,[{to:V+u*q.num(.5,.9),n:q.int(3,4),noise:.3}]));var iV=cs.length-1;
  push(cs,legs(q,last(cs).c,u,[{to:T-u*q.num(.6,1),n:q.int(3,4),noise:.3}]));var i2=cs.length-1;
  push(cs,legs(q,last(cs).c,u,[{to:T-u*q.num(1.6,2.4),n:q.int(1,2),noise:.2}]));
  cs.forEach(function(c,i){capHi(c,T-u*.5,u);if(i>i1)capLo(c,V+u*.45,u)});
  cs[i1].h=T+u*q.num(-.1,.1);cs[i2].h=T+u*(lvl===2?q.num(-.5,.3):q.num(-.3,.15));cs[iV].l=V;
  var done=q.chance(.7),aft;
  if(done)aft=legs(q,last(cs).c,u,[{to:V-u*q.num(1,1.6),n:q.int(2,3),noise:.25},{by:-u*q.num(1.5,2.5),n:2,noise:.3}]);
  else{aft=legs(q,last(cs).c,u,[{to:V+u*q.num(.7,1.1),n:2,noise:.2}]);aft.forEach(function(c){capLo(c,V+u*.2,u)});push(aft,legs(q,last(aft).c,u,[{by:u*q.num(2.5,3.5),n:3,noise:.3}]))}
  var C=s.cs(cs),A=s.cs(aft),Vr=s.lo(C[iV]),t1=s.hi(C[i1]),t2=s.hi(C[i2]),i;
  if(Math.abs(t1-t2)>u*.65||d*(last(C).c-Vr)<u*1.5)return null;
  for(i=0;i<C.length;i++){if(i!==i1&&i!==i2&&d*(s.hi(C[i])-Math.min(d*t1,d*t2)*d)>-u*.1)return null;if(i>i1&&i!==iV&&d*(s.lo(C[i])-Vr)<u*.1)return null}
  if(done?d*(last(A).c-Vr)>-u:!A.every(function(c){return d*(c.c-Vr)>0}))return null;
  var W=top?{name:'double top',edge:'ceiling',tops:'tops',mid:'low',bey:'below',letter:'M',brk:'support'}:{name:'double bottom',edge:'floor',tops:'bottoms',mid:'high',bey:'above',letter:'W',brk:'resistance'};
  var VX=m(Vr),TX=m(T),marks=[[i1,s.at('h')],[i2,s.at('h')]];
  var out=done?' It closed '+W.bey+' '+VX+' and kept going.':' This time price never closed '+W.bey+' '+VX+'. No completed pattern, no trade.';
  return{ask:top?'Price hit the same ceiling twice and is turning down. Drag the line to the price it must close below to complete the double top.':'Price hit the same floor twice and is turning up. Drag the line to the price it must close above to complete the double bottom.',
    hint:'It draws '+(top?'an M':'a W')+'. Find the '+W.mid+' in the middle of the letter. Until price closes beyond it, this is only two touches of a '+W.edge+'.',
    view:{type:'chart',tf:q.pick(['daily','daily','weekly','4 hour']),candles:C,after:A,touch:lvl===0?marks:null},
    input:{type:'line',label:'your trigger',start:s.p(T-u*2.5)},
    reveal:{lines:[{p:Vr,t:'trigger \u00b7 '+VX}],touch:(lvl===0?[]:marks).concat([[iV,s.at('l')]])},
    solution:Vr,wrong:T,
    judge:function(v){var off=d*(v-Vr);
      if(Math.abs(off)<=u*.9)return{ok:true,t:'The '+W.mid+' between the two '+W.tops+' is about '+VX+'. A close '+W.bey+' it completes the '+W.name+': price turned twice at about '+TX+', then broke its own '+W.brk+'.'+out};
      return{ok:false,t:(Math.abs(v-T)<=u*1.3?'That is the '+W.edge+', about '+TX+', where price turned twice. Two touches there are only a warning. The trigger is the '+W.mid+' between the two '+W.tops+', about '+VX+'.'
        :off>0?'Your line sits inside the pattern, where nothing has been decided yet. It is complete only when price closes '+W.bey+' the '+W.mid+' in the middle of the '+W.letter+', about '+VX+'.'
        :'Your line is past the trigger. The pattern completes as soon as price closes '+W.bey+' the middle '+W.mid+', about '+VX+'. Waiting for more gives away part of the move.')+out}}}})},
 real:function(r){return{ask:'Find one on a real chart.',
   view:{type:'real',title:'an M or a W',steps:['Open a weekly or daily chart and scroll back until you see price turn twice at about the same price: an M or a W.','Read the price of the first turn, the second turn, and the low (for an M) or the high (for a W) between them.','Type the three prices and say which letter it is.']},
   input:{type:'fields',fields:[{id:'kind',label:'the shape',type:'choice',options:[{id:'top',label:'M, a double top'},{id:'bot',label:'W, a double bottom'}]},{id:'a',label:'first turn',unit:'$'},{id:'b',label:'second turn',unit:'$'},{id:'mid',label:'the middle of the letter',unit:'$'}]},
   solution:{kind:'top',a:120,b:119,mid:108},wrong:{kind:'top',a:120,b:100,mid:108},
   judge:function(a){var gap=Math.abs(a.a-a.b)/Math.max(a.a,a.b);
     if(gap>.04)return{ok:false,v:'not the same price.',t:'Your two turns are '+m(a.a)+' and '+m(a.b)+', too far apart to be the same ceiling or floor. Look for two turns at about the same price.'};
     if(a.kind==='top'?a.mid>=Math.min(a.a,a.b):a.mid<=Math.max(a.a,a.b))return{ok:false,t:'The middle of '+(a.kind==='top'?'an M is the low between the two tops, so it sits under them.':'a W is the high between the two bottoms, so it sits above them.')+' Check the three prices.'};
     return{ok:true,t:'Two turns at about '+m(a.a)+', and the trigger is the middle: '+m(a.mid)+'. The pattern was complete only once price closed '+(a.kind==='top'?'below':'above')+' it. Look right on your chart and see if it did.'}}}}});

/* 11 · triangle: the confirmation is the first close beyond the flat side, and a wick is a fake */
SK.push({id:'ta-triangle-confirm',section:'patterns',name:'triangle: the confirming candle',goal:'Tap the candle that closes beyond the flat side of the triangle.',review:'#patterns',
 rule:{t:'A triangle is a pause in a trend. The entry waits for the pattern to break: a close beyond the flat side.',who:'Dominique'},
 gen:function(r,lvl){return build(r,function(q){
  var b=base(q),u=b.u,R=lv(b.s),up=q.chance(.5),s=side(up,R),d=s.d,c,j;
  var lows=[R-u*q.num(5.2,6),R-u*q.num(3.5,4.1),R-u*q.num(2,2.5)],cs=legs(q,R-u*q.num(7.5,9),u,[{to:R-u*q.num(.6,.9),n:q.int(3,4),noise:.35}]),tops=[cs.length-1],li=[];
  lows.forEach(function(Lw,k){push(cs,legs(q,last(cs).c,u,[{to:Lw+u*q.num(.5,.7),n:k===0?q.int(2,3):2,noise:.25}]));li.push(cs.length-1);
    if(k<2){push(cs,legs(q,last(cs).c,u,[{to:R-u*q.num(.6,.9),n:k===0?q.int(2,3):2,noise:.25}]));tops.push(cs.length-1)}});
  push(cs,legs(q,last(cs).c,u,[{to:R-u*q.num(.6,.9),n:q.int(1,2),noise:.2}]));
  cs.forEach(function(x,i){capHi(x,R-u*.45,u);if(i>tops[0])capLo(x,i<=li[0]?lows[0]:i<=li[1]?lows[1]:i<=li[2]?lows[2]:lows[2]+u*.2,u)});
  tops.forEach(function(i){cs[i].h=R+u*q.num(-.2,.05)});li.forEach(function(i,k){cs[i].l=lows[k]});
  var p=last(cs).c,fk=-1;
  if(q.chance(lvl===0?.5:.85)){c=K(p,R-u*q.num(.25,.5),0,u*q.num(.1,.25),vol(q,1,1.4));c.h=R+u*q.num(.7,1.3);cs.push(c);fk=cs.length-1;p=c.c;
    if(q.chance(.5)){c=plain(q,p,u,-1,.7);capHi(c,R-u*.2,u);cs.push(c);p=c.c}}
  c=K(p,R+u*(lvl===2?q.num(.4,.6):q.num(.7,1.5)),u*q.num(.1,.3),u*q.num(.1,.25),vol(q,1.3,1.8));cs.push(c);var at=cs.length-1;p=c.c;
  for(j=q.int(0,2);j>0;j--){c=K(p,Math.max(R+u*.3,p+q.sign()*u*q.num(.2,.6)),u*q.num(.1,.25),u*q.num(.1,.25),vol(q,.8,1.2));cs.push(c);p=c.c}
  var went=q.chance(.75),aft=legs(q,p,u,[{by:went?u*q.num(3,4.5):-u*q.num(3,4),n:4,noise:.4}]);
  var C=s.cs(cs),A=s.cs(aft),first=-1,edge=-1e18;
  tops.forEach(function(i){edge=Math.max(edge,d*s.hi(C[i]))});C.forEach(function(x,i){if(first<0&&d*x.c>d*R)first=i});
  if(first!==at||d*C[at].c-edge<.02||d*C[at].c-d*R<.02)return null;
  if(fk>=0&&(d*(C[fk].c-R)>-.02||d*(s.hi(C[fk])-R)<u*.4))return null;
  var lo=li.map(function(i){return s.lo(C[i])});if(d*(lo[1]-lo[0])<u||d*(lo[2]-lo[1])<u)return null;
  var bey=up?'above':'below',bk=up?'under':'over',flat=up?'flat top':'flat floor',X=m(C[at].c);
  var draw={lines:[{p:R,t:flat+' \u00b7 '+m(R)}],trend:[{a:[li[0],lo[0]],b:[li[2],lo[2]],t:up?'rising lows':'falling highs',from:li[0]-.4,to:li[2]+1.5}]};
  var out=went?' After that close, price carried on.':' This time the break did not last. A confirmed pattern improves the odds. It does not remove the risk.';
  return{ask:up?'A flat top with rising lows. Tap the candle that confirms the breakout.':'A flat floor with falling highs. Tap the candle that confirms the breakdown.',
    hint:'Find the flat side first. The confirmation is the first candle that closes beyond it. A wick through it does not count.',
    view:{type:'chart',tf:q.pick(['daily','daily','4 hour','1 hour']),candles:C,after:A,lines:lvl===0?draw.lines:null,trend:lvl===0?draw.trend:null},input:{type:'tap'},
    reveal:{tap:at,lines:lvl===0?null:draw.lines,trend:lvl===0?null:draw.trend,notes:(fk>=0?[{i:fk,at:s.at('h'),t:'wick only'}]:[]).concat([{i:at,at:s.at('l'),t:'first close '+bey}])},
    solution:at,wrong:fk>=0?fk:tops[0],
    judge:function(i){var x=C[i];if(i===at)return{ok:true,t:'Candle '+(at+1)+' closed at '+X+', '+bey+' the '+flat+' near '+m(R)+'. That close is the confirmation'+(fk>=0?', and the wick before it was not.':'.')+out};
      if(d*(x.c-R)>0)return{ok:false,v:'not the first.',t:'That candle did close '+bey+' the '+flat+', but candle '+(at+1)+' closed at '+X+' before it. The first close beyond the flat side is the confirmation.'+out};
      if(d*(s.hi(x)-R)>u*.3)return{ok:false,v:'wick only.',t:'That candle reached '+m(s.hi(x))+', through the '+flat+' near '+m(R)+', but it closed at '+m(x.c)+', back '+bk+' it. That is the fake. The confirmation is candle '+(at+1)+', which closed at '+X+'.'+out};
      return{ok:false,t:'That candle closed at '+m(x.c)+', still inside the triangle. The '+flat+' is near '+m(R)+', and the first close '+bey+' it is candle '+(at+1)+', at '+X+'.'+out}}}})}});

/* 12 · trend, range or chop: name the market first (stuck point 6) */
function trendUp(q,p0,u,lvl){var cs=[],hs=[],ls=[],p=p0,k;
  for(k=0;k<3;k++){push(cs,legs(q,p,u,[{by:u*q.num(4.2,5.6),n:q.int(3,4),noise:.35}]));hs.push(cs.length-1);p=last(cs).c;
    push(cs,legs(q,p,u,[{by:-u*(lvl===2?q.num(2.4,3.1):q.num(1.7,2.5)),n:k===2?2:q.int(2,3),noise:.3}]));ls.push(cs.length-1);p=last(cs).c}
  cs.push(plain(q,p,u,1,.7));return{cs:cs,hs:hs,ls:ls}}
function chop(q,mid,u,n,start){var cs=[],p=start==null?mid+u*q.num(-.6,.6):start,d=q.sign(),i,t;
  for(i=0;i<n;i++){if(q.chance(.72))d=-d;t=P.clamp(p+d*u*q.num(.25,1),mid-u*1.5,mid+u*1.5);if(Math.abs(t-p)<u*.15)t=p-d*u*q.num(.2,.5);
    cs.push(K(p,t,u*q.num(.45,1.2),u*q.num(.45,1.2),vol(q,.6,1.1)));p=t}
  return cs}
SK.push({id:'ta-trend-range-chop',section:'patterns',name:'trend, range or chop',goal:'Name the market before you think about a call or a put.',review:'#patterns',
 rule:{t:'Name the market first: uptrend, downtrend or sideways. Inside a range or in chop there is no trade for a buyer.',who:'Leila'},
 gen:function(r,lvl){var kind=r.pick(['up','down','range','chop']);return build(r,function(q){
  var b=base(q),u=b.u,p0=b.s,trend=kind==='up'||kind==='down',s=side(kind!=='down',p0),d=s.d,cs,aft,good=false,T=null,big=false,top,bot,mid;
  if(trend){T=trendUp(q,p0-u*6,u,lvl);cs=T.cs;good=q.chance(.75);aft=legs(q,last(cs).c,u,[{by:good?u*q.num(4,5.5):-u*q.num(4,5),n:5,noise:.4}])}
  else if(kind==='range'){top=p0+u*q.num(3.2,4.2);bot=p0-u*q.num(3.2,4.2);mid=(top+bot)/2;
    cs=rangeUnder(q,{top:top,bot:bot,u:u,start:mid+u*q.num(-1,1),swings:q.int(4,5),first:q.sign(),n:[2,4]}).cs;push(cs,legs(q,last(cs).c,u,[{to:mid+u*q.num(-.7,.7),n:2,noise:.3}]));
    aft=legs(q,last(cs).c,u,[{to:top-u*q.num(1.2,2),n:3,noise:.3},{to:mid+u*q.num(-1,.5),n:3,noise:.3}]);aft.forEach(function(c){capHi(c,top-u*.3,u);capLo(c,bot+u*.3,u)})}
  else{cs=chop(q,p0,u,q.int(15,19));
    if(lvl===2){var pv=last(cs).c,bd=pv>p0?-1:1;cs.push(K(pv,P.clamp(pv+bd*u*q.num(1.7,2.1),p0-u*2.3,p0+u*2.3),u*.2,u*.2,vol(q,1.2,1.6)));big=true}
    aft=chop(q,p0,u,6,last(cs).c)}
  if(cs.length+aft.length>36)return null;
  var C=s.cs(cs),A=s.cs(aft),n=C.length,lo=P.lo(C),hi=P.hi(C),i,pk=[],dp=[];
  if(trend){T.hs.forEach(function(t){pk.push(Math.max(d*s.hi(C[t]),d*s.hi(C[t+1])))});T.ls.forEach(function(t){dp.push(Math.min(d*s.lo(C[t]),d*s.lo(C[t+1])))});
    if(pk[1]-pk[0]<u*1.2||pk[2]-pk[1]<u*1.2||dp[1]-dp[0]<u*1.2||dp[2]-dp[1]<u*1.2)return null}
  else if(kind==='range'){if(Math.abs(last(C).c-mid)>(top-bot)*.2)return null;for(i=0;i<n;i++)if(C[i].c>=top||C[i].c<=bot)return null}
  else{var fl=0;for(i=1;i<n;i++)if((C[i].c>=C[i].o)!==(C[i-1].c>=C[i-1].o))fl++;if(fl<(n-1)*.5||hi-lo>u*7.5||Math.abs(last(C).c-p0)>u*2.4)return null}
  if(!trend&&(P.lo(A)<lo-u*.6||P.hi(A)>hi+u*.6))return null;
  var th=Math.floor(n/3),mda=(P.hi(C,0,th-1)+P.lo(C,0,th-1))/2,mdb=(P.hi(C,n-th)+P.lo(C,n-th))/2,drift=d*(mdb-mda)/(hi-lo);if(trend?drift<.42:Math.abs(drift)>.28)return null;
  var sol=kind==='up'?'call':kind==='down'?'put':'wait',list=function(a){return a.map(function(x){return m(d*x)}).join(', ')},LO=m(P.round(lo,stepOf(lo))),HI=m(P.round(hi,stepOf(hi)));
  var why=kind==='up'?'Each swing high is higher than the last ('+list(pk)+') and each pullback low is higher too ('+list(dp)+'). That is an uptrend, and the last few candles are a pullback inside it.'
    :kind==='down'?'Each swing low is lower than the last ('+list(pk)+') and each bounce high is lower too ('+list(dp)+'). That is a downtrend: Leila wants two lower lows with a lower high between them. The last few candles are a bounce inside it.'
    :kind==='range'?'Price has gone back and forth between about '+LO+' and '+HI+', and right now it sits in the middle. That is a range. In the middle there is nothing for a buyer: the contract loses time while price goes nowhere.'
    :'Price is not stepping up and not stepping down: the candles overlap, with long wicks both ways, between about '+LO+' and '+HI+'. That is chop.'+(big?' The big last candle is still inside that band.':'')+' A buyer of calls or puts waits.';
  var out=trend?(good?' The trend carried on.':' This time the trend broke right after. The read was still right: you trade what the chart shows, and the stop is there for when it changes.'):' Six candles later price is still inside the same band. A contract bought here would mostly have lost time.';
  return{ask:'Read the whole chart, not the last candle. What kind of market is this for a buyer of calls or puts?',
    hint:'Compare the swing highs with each other, then the swing lows. Both stepping up is an uptrend. Both stepping down is a downtrend. Anything else is sideways, and sideways means wait.',
    view:{type:'chart',tf:'daily',candles:C,after:A,touch:lvl===0&&trend?T.hs.map(function(t){return[t,s.at('h')]}).concat(T.ls.map(function(t){return[t,s.at('l')]})):null},
    input:{type:'choice',options:[{id:'call',label:'trending up',sub:'higher highs and higher lows: calls fit',tone:'call'},{id:'put',label:'trending down',sub:'lower highs and lower lows: puts fit',tone:'put'},{id:'wait',label:'sideways',sub:'a range or chop: a buyer waits',tone:'wait'}]},
    contract:{favor:trend?sol:q.pick(['call','put'])},reveal:{choice:sol},solution:sol,wrong:sol==='call'?'put':'call',
    judge:function(a){if(a===sol)return{ok:true,t:why+out};
      return{ok:false,t:(trend?(a==='wait'?'This one is not sideways. ':'Look at the swings, not the last few candles. '):'Look left across the whole chart. ')+why+out}}}})},
 real:function(r){return{ask:'Name the market on a real chart.',
   view:{type:'real',title:'uptrend, downtrend or sideways?',steps:['Open a daily chart of a stock you follow, about three months wide.','Find the last two swing highs and the last two swing lows: the turning points, not every candle.','Type the four prices, older one first, then name the market.']},
   input:{type:'fields',fields:[{id:'h1',label:'older swing high',unit:'$'},{id:'h2',label:'newer swing high',unit:'$'},{id:'l1',label:'older swing low',unit:'$'},{id:'l2',label:'newer swing low',unit:'$'},
     {id:'read',label:'the market is',type:'choice',options:[{id:'up',label:'trending up'},{id:'down',label:'trending down'},{id:'side',label:'sideways'}]}]},
   solution:{h1:50,h2:54,l1:46,l2:49,read:'up'},wrong:{h1:50,h2:54,l1:46,l2:49,read:'down'},
   judge:function(a){var truth=a.h2>a.h1&&a.l2>a.l1?'up':a.h2<a.h1&&a.l2<a.l1?'down':'side';
     var say=truth==='up'?'The newer high ('+m(a.h2)+') is above the older one ('+m(a.h1)+') and the newer low ('+m(a.l2)+') is above the older one ('+m(a.l1)+'): an uptrend.'
       :truth==='down'?'The newer high ('+m(a.h2)+') is under the older one ('+m(a.h1)+') and the newer low ('+m(a.l2)+') is under the older one ('+m(a.l1)+'): a downtrend.'
       :'The highs and the lows do not step the same way ('+m(a.h1)+' to '+m(a.h2)+', '+m(a.l1)+' to '+m(a.l2)+'). That is sideways: a buyer waits for an edge of the range or a break.';
     return{ok:a.read===truth,t:say}}}}});

/* ================================ INDICATORS ================================ */

/* 13 · volume: participation. Do the bars match the candles? No multiples, the experts give none. */
SK.push({id:'ta-volume-read',section:'indicators',name:'read the volume',goal:'Check if the volume bars match what the candles are doing.',review:'#indicators',
 rule:{t:'Volume is participation. Rising price on falling volume is unsustainable, and a drop on light volume is not a heavy sell-off.',who:'Sheereen and Leila'},
 gen:function(r,lvl){var up=r.chance(.5),backed=r.chance(.5);return build(r,function(q){
  var b=base(q),u=b.u,s=side(up,b.s),N=q.int(4,6),light=!backed&&!up,j,c;
  var cs=legs(q,b.s-u*q.num(1,2.5),u,[{by:u*q.num(-.8,.8),n:q.int(5,7),noise:.5}]);cs.forEach(function(x){x.v=vol(q,.8,1.15)});
  if(lvl===2)cs[q.int(0,cs.length-3)].v=vol(q,1.8,2.1);
  var lead=last(cs);if(light)lead.v=vol(q,1.3,1.6);
  var v0=backed?q.num(.95,1.1):light?Math.min(.6,lead.v*.42):q.num(1.5,1.8),v1=backed?q.num(1.8,2.3):light?q.num(.3,.4):q.num(.45,.6),jit=light?.02:lvl===2?.12:.03,p=lead.c,i0=cs.length;
  for(j=0;j<N;j++){c=K(p,p+u*q.num(.6,1.1),u*q.num(.08,.3),u*q.num(.08,.3),+(v0+(v1-v0)*j/(N-1)+q.num(-jit,jit)).toFixed(2));cs.push(c);p=c.c}
  var cont=q.chance(backed?.7:.3),aft=legs(q,p,u,[{by:cont?u*q.num(2.5,3.5):-u*q.num(2.5,3.5),n:4,noise:.4}]);
  var C=s.cs(cs),A=s.cs(aft),mv=C.slice(i0).map(function(x){return x.v}),hf=Math.floor(N/2),h1=mean(mv.slice(0,hf)),h2=mean(mv.slice(N-hf)),i;
  if(backed?h2<h1*1.3:h2>h1*.75)return null;
  if(lvl<2)for(i=1;i<N;i++)if(backed?mv[i]<mv[i-1]:mv[i]>mv[i-1])return null;
  if(light&&mv.some(function(v){return v>=lead.v*.5}))return null;
  if(C.slice(i0).some(function(x){return s.d*(x.c-x.o)<=0}))return null;
  var sol=backed?'backed':'fading';
  var why=up?(backed?'The bars grow as price climbs: more people join each push. That is participation. It supports the move, and it still does not promise the next candle.'
      :'Price rose '+N+' candles in a row while the volume bars got shorter. Fewer people are behind each push. Rising price on falling volume is unsustainable (Sheereen).')
    :(backed?'The bars grow as price falls: more people are selling each candle. That is real participation on the way down, and it deserves respect.'
      :'The drop came on small bars, each less than half the volume of the candle before the drop began. Leila reads that as little activity, not a heavy sell-off, and gives it less weight.');
  var out=cont===backed?(cont?' The move carried on.':' The move turned around after this.'):(cont?' This time the move carried on anyway. Volume is a clue about participation, not a forecast.':' This time it turned anyway. Volume is a clue about participation, not a forecast.');
  return{ask:up?'Price has climbed '+N+' candles in a row. Is volume backing the move?':'Price has fallen '+N+' candles in a row. Is this heavy selling?',
    hint:'Read the bars under the candles from left to right across the move. Taller each time means more people are joining. Shorter each time means the move is running out of people.',
    view:{type:'chart',tf:'daily',candles:C,after:A,panels:['vol']},
    input:{type:'choice',options:[{id:'backed',label:'yes',sub:up?'the volume bars grow with the move':'the volume bars grow as it falls'},{id:'fading',label:'no',sub:up?'the volume bars shrink as it goes':'the drop is on light volume'}]},
    reveal:{choice:sol},solution:sol,wrong:backed?'fading':'backed',
    judge:function(a){return a===sol?{ok:true,t:why+out}:{ok:false,v:'look at the bars.',t:why+out}}}})},
 real:function(r){return{ask:'Read real volume.',
   view:{type:'real',title:'does the bar match the candle?',steps:['Open a daily chart of a stock you follow and switch the volume bars on.','Hover over the last finished day and the day before it, and read the volume of each.','Type both numbers, say if the last day closed up or down, then give your read.']},
   input:{type:'fields',fields:[{id:'v1',label:'volume, the day before',help:'type the full number, or both in millions'},{id:'v2',label:'volume, the last finished day'},
     {id:'dir',label:'the last finished day closed',type:'choice',options:[{id:'up',label:'up'},{id:'down',label:'down'}]},
     {id:'read',label:'participation on the last day was',type:'choice',options:[{id:'more',label:'higher'},{id:'less',label:'lower'}]}]},
   solution:{v1:40,v2:18,dir:'down',read:'less'},wrong:{v1:40,v2:18,dir:'down',read:'more'},
   judge:function(a){if(!(a.v1>0&&a.v2>0))return{ok:false,v:'check the numbers.',t:'Both volumes have to be above zero. Read them again from the chart.'};
     var truth=a.v2>a.v1?'more':'less',half=a.v2<a.v1*.5;
     var say='The last day traded '+P.n(a.v2,a.v2%1?1:0)+' against '+P.n(a.v1,a.v1%1?1:0)+' the day before: participation was '+(truth==='more'?'higher':'lower')+'.';
     say+=a.dir==='down'?(half?' A down day on less than half the previous day\u2019s volume is not a heavy sell-off for Leila, just little activity.':truth==='more'?' A down day on more volume means more people were selling. Take it seriously.':' A down day on a bit less volume: nothing dramatic either way.')
       :(truth==='more'?' An up day on more volume has people behind it.':' An up day on less volume has fewer people behind it. One day is not a trend, so watch if it keeps shrinking.');
     return{ok:a.read===truth,t:say}}}}});

/* 14 · RSI: one number and its zone. Overbought can last for days (stuck point 7) */
SK.push({id:'ta-rsi-read',section:'indicators',name:'read the RSI',goal:'Read the RSI value and say which zone it is in.',review:'#indicators',
 rule:{t:'RSI: 30 to 70 is neutral, above 70 overbought, below 30 oversold. A daily chart can stay overbought for days, and RSI is never a trigger by itself.',who:'Dominique'},
 gen:function(r,lvl){var zone=r.pick(['ob','os','mid']),hiSp=zone==='ob'||(zone==='mid'&&r.chance(.5)),shape=zone==='mid'?(lvl===0?'wander':r.pick(['wander','scary','edge'])):(r.chance(.5)?'fresh':'stuck');return build(r,function(q){
  var b=base(q),u=b.u,s0=b.s,s=side(hiSp,s0),past,pre;
  past=P.past(q,s0,[s0+u*q.num(-2,2),s0+u*q.num(-2,2)],20,u*.6);
  if(zone!=='mid')pre=shape==='fresh'?legs(q,s0,u,[{by:u*q.num(-.6,.6),n:q.int(3,4),noise:.5},{by:u*q.num(3.5,5),n:q.int(3,4),noise:.35}])
    :legs(q,s0,u,[{by:u*q.num(3,4),n:3,noise:.3},{by:u*q.num(3,4.5),n:q.int(7,9),noise:.8}]);
  else{
    pre=shape==='wander'?legs(q,s0,u,[{by:u*q.num(1.5,2.5),n:4},{by:-u*q.num(2,3),n:4},{by:u*q.num(1,2.5),n:q.int(3,5)}])
      :shape==='scary'?legs(q,s0,u,[{by:u*q.num(4,5.5),n:q.int(6,8),noise:.4},{by:-u*q.num(3,4),n:q.int(2,3),noise:.2}])
      :legs(q,s0,u,[{by:u*q.num(-.5,.5),n:q.int(5,7)},{by:u*q.num(1.8,2.6),n:q.int(4,6),noise:.5}])}
  var cont=q.chance(shape==='stuck'?.6:.5),aft=legs(q,last(pre).c,u,[{by:(cont?1:-1)*u*q.num(2.5,4),n:q.int(4,5),noise:.4}]);
  var view={type:'chart',tf:'daily',candles:s.cs(pre),after:s.cs(aft),panels:['rsi'],past:s.past(past)},C=view.candles;
  var rs=P.ind(view).rsi,n=C.length,v=rs[n-1],x=hiSp?v:100-v,run=0,i;
  if(zone==='mid'){if(shape==='wander'?(x<38||x>62):shape==='scary'?(x<35||x>65):(x<60.6||x>69.4))return null}
  else{for(i=n-1;i>=0&&(zone==='ob'?rs[i]>70:rs[i]<30);i--)run++;
    if(x<70.6||x>84.4||(shape==='fresh'?run>3:run<4)||s.d*(C[n-1].c-C[n-run].c)<=0&&run>1)return null}
  var N=Math.round(v),k=view.after.length;
  var out=zone==='ob'?(cont?' This time price kept climbing for '+k+' more candles: overbought can last.':' This time price pulled back.')
    :zone==='os'?(cont?' This time price kept falling for '+k+' more candles: oversold can last too.':' This time price bounced.'):'';
  var why=zone==='ob'?(shape==='stuck'?'RSI is at '+N+' and has been above 70 for '+run+' candles while price kept rising. A daily chart can stay overbought for days. It warns you off new entries. It does not say the fall starts now.'
      :'RSI is at '+N+'. Above 70 is overbought: usually not where you start a new call. It is a warning, not a timer.')
    :zone==='os'?(shape==='stuck'?'RSI is at '+N+' and has been below 30 for '+run+' candles while price kept falling. Oversold can last too. It says selling is stretched, not that the bounce starts now.'
      :'RSI is at '+N+'. Below 30 is oversold: selling is stretched and a bounce gets more likely. RSI alone is still not a trigger.')
    :shape==='scary'?'The last candles look dramatic, but RSI is at '+N+': still the neutral middle. Read the number, not the mood of the candles.'
    :shape==='edge'?'RSI is at '+N+'. Close to the line, but not over it: '+(v>50?'overbought starts above 70':'oversold starts below 30')+'. Until it gets there, RSI is neutral.'
    :'RSI is at '+N+', between 30 and 70. That is the neutral middle: no direction from RSI on its own.';
  return{ask:'Read the RSI line under the chart. What is it saying right now?',
    hint:'The purple line is the reading, and the number at its end is the value. Between 30 and 70 is neutral. Above 70 is overbought. Below 30 is oversold.',
    view:view,input:{type:'choice',options:[{id:'ob',label:'overbought',sub:'a warning for new calls'},{id:'mid',label:'neutral',sub:'no direction from RSI alone'},{id:'os',label:'oversold',sub:'selling is stretched'}]},
    reveal:{choice:zone},solution:zone,wrong:zone==='mid'?'ob':'mid',
    judge:function(a){if(a===zone)return{ok:true,t:why+out};
      return{ok:false,v:'read the number.',t:(zone==='mid'?'RSI is at '+N+'. '+(a==='ob'?'Overbought starts above 70':'Oversold starts below 30')+', so this is still the neutral middle.'
        :'RSI is at '+N+'. '+(zone==='ob'?'Anything above 70 is overbought':'Anything below 30 is oversold')+', and this is past the line.'+(a!=='mid'?' You picked the other end of the scale.':''))+out}}}})},
 real:function(r){return{ask:'Read a real RSI.',
   view:{type:'real',title:'one number, one zone',steps:['Open a daily chart of a stock you follow and add the RSI indicator.','Find the purple line. The other line is only its average. Read the number at the end of the purple line.','Type the number and pick its zone.']},
   input:{type:'fields',fields:[{id:'v',label:'RSI right now'},{id:'zone',label:'that is',type:'choice',options:[{id:'ob',label:'overbought'},{id:'mid',label:'neutral'},{id:'os',label:'oversold'}]}]},
   solution:{v:74,zone:'ob'},wrong:{v:74,zone:'mid'},
   judge:function(a){if(!(a.v>=0&&a.v<=100))return{ok:false,v:'check the number.',t:'RSI always sits between 0 and 100. Read the end of the purple line again.'};
     var truth=a.v>70?'ob':a.v<30?'os':'mid';
     return{ok:a.zone===truth,t:'RSI at '+P.n(a.v,a.v%1?1:0)+' is '+(truth==='ob'?'above 70: overbought. A warning for new entries, and it can stay there for days.':truth==='os'?'below 30: oversold. Selling is stretched, and RSI alone is still not a trigger.':'between 30 and 70: the neutral middle. No direction from RSI on its own.')}}}}});

/* 15 · moving averages: the 50 and the 200 are lines price bounces from or breaks */
SK.push({id:'ta-ma-read',section:'indicators',name:'the 50 and the 200',goal:'Say if price bounced off the 50 MA, broke it, or has not decided.',review:'#indicators',
 rule:{t:'The 50 and the 200 are the lines where the trend changes: price either bounces from them or breaks through. If you use only one, use the 50.',who:'Sheereen'},
 gen:function(r,lvl){return build(r,function(q){
  var b=base(q),u=b.u,s0=b.s,up=q.chance(.5),s=side(up,s0),d=s.d,kind=q.pick(['bounced','broke','undecided']),c,e;
  var past=P.past(q,s0,[s0*.88,s0*.9,s0*.93,s0*.955,s0*.975],46,u*.45),cl=past.slice(),add=function(list){list.forEach(function(x){cl.push(x.c)});return list};
  var pre=add(legs(q,s0,u,[{by:u*q.num(2,3.2),n:q.int(4,5),noise:.35}])),mm=smaLast(cl,50);
  push(pre,add(legs(q,last(pre).c,u,[{to:mm+u*q.num(1,1.5),n:q.int(3,4),noise:.3}])));mm=smaLast(cl,50);var p=last(pre).c;
  if(kind==='bounced'){c=K(p,mm+u*q.num(.45,.85),u*.15,0,vol(q,1,1.4));c.l=mm+u*(lvl===2?q.num(-.6,-.3):q.num(-.2,.1));e=K(c.c,c.c+u*q.num(.9,1.5),u*.2,u*.1,vol(q,1.2,1.6))}
  else if(kind==='broke'){c=K(p,mm-u*(lvl===2?q.num(.4,.65):q.num(.9,1.5)),u*.15,u*.2,vol(q,1.2,1.7));e=K(c.c,c.c-u*q.num(.15,.6),u*.2,u*.2,vol(q,1,1.4))}
  else{c=K(p,mm+u*q.num(.25,.45),u*.15,u*.2,vol(q,.8,1.1));e=K(c.c,mm+u*q.num(-.1,.12),u*q.num(.15,.3),0,vol(q,.6,.9));e.l=mm-u*q.num(.2,.45)}
  pre.push(c);pre.push(e);
  var good=q.chance(kind==='bounced'?.75:kind==='broke'?.35:.5),aft=legs(q,e.c,u,[{by:good?u*q.num(3,4.5):-u*q.num(2.5,3.5),n:5,noise:.4}]);
  var view={type:'chart',tf:'daily',candles:s.cs(pre),after:s.cs(aft),ma:[50,200],past:s.past(past)},C=view.candles,ind=P.ind(view),M5=ind.sma[50],M2=ind.sma[200],L=C.length-1,E=L+view.after.length,i;
  for(i=0;i<L-1;i++)if(d*(C[i].c-M5[i])<u*.2)return null;
  if(d*(M5[L]-M2[L])<u||d*(C[L].c-M2[L])<u*1.5)return null;
  var g1=d*(C[L-1].c-M5[L-1]),g2=d*(C[L].c-M5[L]);
  if(kind==='bounced'?(g1<.02||d*(s.lo(C[L-1])-M5[L-1])>u*.2||g2<u*.9):kind==='broke'?(g1>-u*.3||g2>-u*.3):(Math.abs(g2)>u*.18||d*(s.lo(C[L])-M5[L])>=0||g1<=0))return null;
  var end=last(view.after).c;if(good?d*(end-M5[E])<u*.5:d*(end-M5[E])>-u*.5)return null;
  var bey=up?'above':'below',bk=up?'below':'above',X5=m(M5[L]),X2=m(M2[L]);
  var why=kind==='bounced'?'Price is '+bey+' both lines. It reached '+m(s.lo(C[L-1]))+', right at the 50 (near '+X5+'), and every close stayed '+bey+' the line. The last candle closed at '+m(C[L].c)+', moving away from it. The 50 held.'
    :kind==='broke'?'The last two candles closed at '+m(C[L-1].c)+' and '+m(C[L].c)+', both '+bk+' the 50 (near '+X5+'). That is a break, not a wick. Price now sits between the two lines, and the next line to watch is the 200, near '+X2+'.'
    :'The last candle traded on both sides of the 50 (near '+X5+') and closed at '+m(C[L].c)+', right on it. The 50 is where price either bounces or breaks, and this candle has not told you which. Wait for the candle that does.';
  var out=kind==='bounced'?(good?' It carried on from there.':' This time it did not last. One line holding once is a clue, not a promise.')
    :kind==='broke'?(good?' This time it got back across the line a few candles later. The break was still real when you read it.':' It kept going toward the 200.')
    :(good?' The next candles decided it: the 50 held.':' The next candles decided it: the 50 broke.');
  return{ask:up?'Price pulled back to the 50 MA. Did it bounce, did it break, or is it not decided yet?':'Price rallied up to the 50 MA. Was it turned back, did it break through, or is it not decided yet?',
    hint:'The 50 is a line price either bounces from or breaks. Compare the last closes with the line. A wick through it and a close back is a bounce. Closes on the other side are a break.',
    view:view,input:{type:'choice',options:[{id:'bounced',label:up?'it bounced':'it was turned back',sub:up?'the 50 held as a floor':'the 50 held as a ceiling'},{id:'broke',label:'it broke through',sub:'closes on the other side of the 50'},{id:'undecided',label:'not decided yet',sub:'price is sitting on the 50'}]},
    reveal:{choice:kind},solution:kind,wrong:kind==='bounced'?'broke':'bounced',
    judge:function(a){if(a===kind)return{ok:true,t:why+out};
      return{ok:false,t:(kind==='undecided'?'Not yet. ':a==='undecided'?'It has decided. ':kind==='bounced'?'Only a wick reached the line. ':'A bounce needs the closes to stay '+bey+' the line. ')+why+out}}}})},
 real:function(r){return{ask:'Check it on a real chart.',
   view:{type:'real',title:'where is price against the 50 and the 200?',steps:['Open a daily chart of a stock you follow and add two moving averages: 50 and 200.','Read today\u2019s price and the value of each line.','Type the three numbers and say where price is.']},
   input:{type:'fields',fields:[{id:'p',label:'price now',unit:'$'},{id:'a',label:'the 50 MA',unit:'$'},{id:'b',label:'the 200 MA',unit:'$'},
     {id:'where',label:'price is',type:'choice',options:[{id:'above',label:'above both'},{id:'between',label:'between them'},{id:'below',label:'below both'}]}]},
   solution:{p:120,a:112,b:101,where:'above'},wrong:{p:120,a:112,b:101,where:'between'},
   judge:function(a){var truth=a.p>Math.max(a.a,a.b)?'above':a.p<Math.min(a.a,a.b)?'below':'between';
     var say=truth==='above'?m(a.p)+' is above the 50 ('+m(a.a)+') and the 200 ('+m(a.b)+'). For Sheereen that is the bullish side. The 50 is the first line to watch on a pullback.'
       :truth==='below'?m(a.p)+' is below the 50 ('+m(a.a)+') and the 200 ('+m(a.b)+'). That is the bearish side. The 50 is the first line a rally has to get through.'
       :m(a.p)+' sits between the 50 ('+m(a.a)+') and the 200 ('+m(a.b)+'). One line is broken and the other is not: a mixed picture, so slow down.';
     return{ok:a.where===truth,t:say}}}}});

/* ================================ CONFLUENCE ================================ */

/* 16 · break, retest, leave: Leila's three-part confirmation, replayed step by step (stuck point 3).
   Each step asks which part is missing. Entering on the break candle itself is accepted as Dominique's approach. */
SK.push({id:'ta-break-retest-leave',section:'confluence',name:'break, retest, leave',goal:'Play it forward and enter only when all three parts are there.',review:'#confluence',
 rule:{t:'Confirmation has three parts: did it break, did it come back, is it leaving? No leaving, no trade.',who:'Leila'},
 gen:function(r,lvl){
  var first=r.pick(['enter','nobreak','noretest','noleave']),w=r.int(0,19),coin=r.chance(.5),up=r.chance(.5),path,start=0;
  if(first==='enter'){path=coin?['brk','retest','leave']:['brk','retest','hes','leave'];start=path.length-1}
  else if(first==='nobreak')path=w<12?['poke','brk','retest','leave']:['poke','brk','run'];
  else if(first==='noretest'){path=[['brk','retest','leave'],['brk','run'],['brk','retest','hes','leave'],['brk','retest','hes','fail'],['brk','retest','fail']][w%5];if(w%5===1&&coin)start=1}
  else{path=[['brk','retest','leave'],['brk','retest','hes','leave'],['brk','retest','hes','fail'],['brk','retest','fail']][w%4];start=1;if((w%4===1||w%4===2)&&coin)start=2}
  return build(r,function(q){
  var b=base(q),u=b.u,R=lv(b.s),s=side(up,R),d=s.d,tf=q.pick(['5 min','15 min','1 hour','daily']),c,j,i,ends=[],I={};
  var cs=rangeUnder(q,{top:R,bot:R-u*q.num(4.5,5.5),u:u,start:R-u*q.num(2.2,3.2),swings:4,first:1,n:[3,4]}).cs;
  var ap=legs(q,last(cs).c,u,[{to:R-u*q.num(.6,.9),n:2,noise:.3}]);ap.forEach(function(x){capHi(x,R-u*.2,u)});push(cs,ap);
  var p=last(cs).c;
  path.forEach(function(st){
    if(st==='poke'){c=K(p,R-u*q.num(.3,.6),0,u*q.num(.1,.25),vol(q,1,1.4));c.h=R+u*q.num(.7,1.2);cs.push(c);I.poke=cs.length-1;p=c.c;c=plain(q,p,u,-1,.8);capHi(c,R-u*.2,u);cs.push(c);p=c.c}
    else if(st==='brk'){c=K(p,R+u*q.num(.9,1.5),u*q.num(.1,.25),u*q.num(.05,.15),vol(q,1.4,1.9));cs.push(c);I.brk=cs.length-1;p=c.c}
    else if(st==='run'){for(j=q.int(3,4);j>0;j--){c=K(p,p+u*q.num(.7,1.3),u*q.num(.1,.3),u*q.num(.1,.25),vol(q,1,1.5));cs.push(c);p=c.c}I.run=cs.length-1}
    else if(st==='retest'){c=K(p,R+u*q.num(.6,.85),u*q.num(.1,.25),u*q.num(.05,.15),vol(q,.7,1));cs.push(c);p=c.c;
      c=K(p,R+u*q.num(.18,.45),u*q.num(.08,.15),0,vol(q,.7,1));c.l=R+u*(lvl===2?q.num(-.55,-.2):q.num(-.3,.08));cs.push(c);I.ret=cs.length-1;p=c.c}
    else if(st==='hes'){I.hes0=cs.length;for(j=q.int(2,3);j>0;j--){var t=P.clamp(p+q.sign()*u*q.num(.1,.3),R+u*.25,R+u*.95);if(Math.abs(t-p)<u*.06)t=p+u*.1;
        c=K(p,t,u*q.num(.1,.25),u*q.num(.1,.25),vol(q,.5,.8));capLo(c,R-u*.1,u);cs.push(c);p=c.c}I.hes1=cs.length-1}
    else if(st==='leave'){c=K(p,p+u*q.num(2.4,3.1),u*q.num(.1,.2),u*q.num(.04,.1),vol(q,1.5,2));cs.push(c);I.leave=cs.length-1;p=c.c}
    else{c=K(p,R-u*q.num(.8,1.3),u*q.num(.1,.2),u*q.num(.1,.2),vol(q,1.2,1.6));cs.push(c);I.fail=cs.length-1;p=c.c}
    ends.push(cs.length)});
  var fin=last(path),good=false,aft;
  if(fin==='leave'){good=q.chance(.75);aft=legs(q,p,u,[{by:good?u*q.num(3.5,5):-u*q.num(3.2,4.2),n:q.int(4,5),noise:.4}])}
  else if(fin==='run'){good=q.chance(.6);aft=legs(q,p,u,[good?{by:u*q.num(2.5,3.5),n:4,noise:.4}:{to:R+u*q.num(.4,.8),n:4,noise:.35}])}
  else aft=legs(q,p,u,[{by:-u*q.num(2.5,3.5),n:4,noise:.4}]);
  var C=s.cs(cs),A=s.cs(aft);
  for(i=0;i<I.brk;i++)if(d*(C[i].c-R)>-.02)return null;
  if(I.poke!=null&&d*(s.hi(C[I.poke])-R)<u*.4)return null;
  if(d*(C[I.brk].c-R)<u*.6)return null;
  if(I.run!=null)for(i=I.brk+1;i<=I.run;i++)if(d*(s.lo(C[i])-R)<u*.5)return null;
  if(I.ret!=null){for(i=I.brk+1;i<=I.ret;i++)if(d*(C[i].c-R)<.02)return null;if(d*(s.lo(C[I.ret])-R)>u*.15)return null}
  var mb=0;if(I.hes0!=null)for(i=I.hes0;i<=I.hes1;i++){mb=Math.max(mb,body(C[i]));if(body(C[i])>u*.4||d*(C[i].c-R)<.02)return null}
  if(I.leave!=null){var bigb=body(C[I.leave]);if(bigb<u*2.3||d*(C[I.leave].c-R)<u*2.4||C.some(function(x,k){return k!==I.leave&&body(x)>=bigb*.8}))return null}
  if(I.fail!=null&&d*(C[I.fail].c-R)>-u*.5)return null;
  var ent=up?'call':'put',bey=up?'above':'below',bk=up?'under':'over',RX=m(R);
  var outFin=fin==='leave'?(good?' It kept going after the big bar.':' This time the move failed after the entry. All three parts were there and it still lost. A good read puts the odds on your side. It does not promise the outcome.')
    :fin==='run'?(good?' It kept running without you. That is by design: there will be another setup.':' And this time price did drift back toward the level. If it retests and then leaves, that is a new setup.'):' Price went back into the old range.';
  var step=function(k){var st=path[k],isLast=k===path.length-1,cnt=ends[k],x=C[cnt-1],sol,why,early,marks=[],notes=[],out=isLast?outFin:'';
    if(st==='poke'){var xp=C[I.poke];sol='nobreak';why=early='Price poked to '+m(s.hi(xp))+', '+bey+' '+RX+', but closed at '+m(xp.c)+', back '+bk+' it. That is a wick, not a break. Part one of the test has not happened.';notes.push({i:I.poke,at:s.at('h'),t:'wick only'})}
    else if(st==='brk'){sol='noretest';why='Part one is done: the candle closed at '+m(x.c)+', '+bey+' '+RX+'. Leila now waits for price to come back to the level. A break alone reverses on traders all the time.'}
    else if(st==='run'){var dist=m(Math.abs(x.c-R));sol='noretest';why='Price broke '+RX+' and never came back: it is now '+dist+' past the level. Leila skips these on purpose. A setup that has her chasing is not her setup.';
      early='The break was '+(cnt-1-I.brk)+' candles ago and price has already run '+dist+' from the level. There was no retest, so Leila\u2019s test never completed. For Dominique this is a late signal, not a fresh one. Skip it, or wait for it to come back.'}
    else if(st==='retest'){var xr=C[I.ret];sol='noleave';why='It broke, and it came back: price reached '+m(s.lo(xr))+', right at the level, and closed at '+m(xr.c)+', still '+bey+' '+RX+'. Two parts done. Now it has to leave.';
      early='It broke and came back to the level, but it has not left yet. Price sitting on a level can still go back through it. No leaving, no trade.'}
    else if(st==='hes'){sol='noleave';why='These candles are small and hesitant: the biggest body is only '+m(mb)+'. Leaving looks like a big bar. This is where people jump in for fear of missing it.';
      early='This is the spot Leila warns about. Small, hesitant candles near the level look like leaving, and they are not: the biggest body here is only '+m(mb)+'. Leaving looks like a big bar.'}
    else if(st==='leave'){sol=ent;why='Break, retest, and now a big bar away from the level: a body of '+m(body(x))+', closing at '+m(x.c)+'. All three parts are there. That is Leila\u2019s confirmation.';notes.push({i:I.leave,at:s.at('h'),t:'big bar, leaving'})}
    else{sol='nobreak';why=early='The last candle closed at '+m(x.c)+', back '+bk+' '+RX+'. The break did not hold, so there is no break to work with. No trade.';notes.push({i:I.fail,at:s.at('l'),t:'closed back '+bk})}
    if(I.brk<cnt)(lvl===0?marks:notes).push({i:I.brk,at:s.at('h'),t:'break'});
    if(I.ret!=null&&I.ret<cnt)(lvl===0?marks:notes).push({i:I.ret,at:s.at('l'),t:'retest'});
    return{ask:k===start?'Break, retest, leave. Is it time to enter? If not, which part is missing?':'More candles have printed. Is it time to enter now? If not, which part is missing?',
      sub:'The level is '+RX+'.'+(k===start?' This rep follows Leila\u2019s three-part test.':''),
      hint:'Part one: a candle closes beyond the level. Part two: price comes back to the level and holds. Part three: a big bar leaves it. Enter only when all three are there.',
      quick:k>start,
      view:{type:'chart',tf:tf,candles:C.slice(0,cnt),after:isLast?A:null,lines:[{p:R,t:'the level \u00b7 '+RX}],marks:lvl===0?marks:null,from:k>start?ends[k-1]:null},
      input:{type:'choice',options:[{id:ent,label:'enter now',sub:up?'buy the call':'buy the put',tone:ent},{id:'nobreak',label:'no break yet',sub:'no close beyond the level that held',tone:'wait'},
        {id:'noretest',label:'no retest yet',sub:'it broke, but has not come back',tone:'wait'},{id:'noleave',label:'not leaving yet',sub:'it came back, but has not left',tone:'wait'}]},
      contract:isLast?{favor:ent,per:per(tf)}:null,reveal:{choice:st==='brk'?[sol,ent]:sol,notes:notes},
      solution:sol,wrong:sol===ent?'noleave':st==='brk'?'nobreak':ent,
      judge:function(a){
        if(a===sol)return{ok:true,v:isLast?null:'right. keep watching.',t:why+out};
        if(a===ent)return st==='brk'?{ok:true,v:'Dominique\u2019s approach.',t:'A close beyond the level is Dominique\u2019s confirmation, and this candle closed at '+m(x.c)+', '+bey+' '+RX+'. On a swing she may wait a session to avoid a fake-out. Leila\u2019s test is stricter: she waits for the retest and the leave. The rest of this rep follows Leila\u2019s test.'}
          :{ok:false,v:st==='run'?'chasing.':st==='fail'?'the break is gone.':'too early.',t:early+out};
        if(st==='leave')return{ok:false,v:'this is the entry.',t:'It broke, it came back, and the last candle is the big bar leaving: a body of '+m(body(x))+', closing at '+m(x.c)+'. All three parts are there. Waiting longer now means chasing it.'+out};
        return{ok:false,v:'right to stay out. wrong part.',t:'You are right not to enter, but look again at which part is missing. '+why+out}},
      then:isLast?null:function(){return step(k+1)}}};
  return step(start)})},
 real:function(r){return{ask:'Run the three-part test on a real level.',
   view:{type:'real',title:'break, retest, leave',steps:['Open a chart you trade and find one level that price broke recently.','Go candle by candle from the break. Did a candle close beyond the level? Did price come back to it? Did a big bar then leave it?','Tick what really happened, then say if Leila\u2019s test would have let you in.']},
   input:{type:'fields',fields:[{id:'brk',label:'part one',type:'check',text:'a candle closed beyond the level'},{id:'ret',label:'part two',type:'check',text:'price came back to the level'},{id:'lv',label:'part three',type:'check',text:'a big bar left the level'},
     {id:'act',label:'the test says',type:'choice',options:[{id:'enter',label:'enter'},{id:'no',label:'no trade'}]}]},
   solution:{brk:true,ret:true,lv:true,act:'enter'},wrong:{brk:true,ret:false,lv:true,act:'enter'},
   judge:function(a){var all=a.brk&&a.ret&&a.lv,miss=!a.brk?'no close beyond the level':!a.ret?'no retest':'no leaving';
     if(all)return a.act==='enter'?{ok:true,t:'All three parts were there, so the test says enter, on the bar that leaves. Check on your chart where that bar closed: that was the entry, not the break.'}:{ok:false,t:'You ticked all three parts. When price breaks, comes back and leaves with a big bar, that is Leila\u2019s confirmation.'};
     return a.act==='no'?{ok:true,t:'Right: '+miss+', so no trade. Keeping your money when a part is missing is the test working.'}:{ok:false,v:'a part is missing.',t:'You did not tick every part: '+miss+'. Leila\u2019s rule is all three, in order. No leaving, no trade.'}}}}});

/* 17 · late or fresh: a signal several bars old with the move already run is chasing (stuck point 2) */
SK.push({id:'ta-late-or-fresh',section:'confluence',name:'late or fresh',goal:'Enter on a fresh signal, or wait for the next one.',review:'#confluence',
 rule:{t:'Enter on a fresh signal or wait. Buying after the run is chasing, the fastest way to go broke.',who:'Dominique'},
 gen:function(r,lvl){var fresh=r.chance(.5),up=r.chance(.5),mark=r.chance(.5);return build(r,function(q){
  var b=base(q),u=b.u,R=lv(b.s),s=side(up,R),d=s.d,c,k,i;
  var cs=rangeUnder(q,{top:R,bot:R-u*q.num(4.5,6),u:u,start:R-u*q.num(2.5,3.5),swings:4,first:1,n:[2,3]}).cs;
  var ap=legs(q,last(cs).c,u,[{to:R-u*q.num(.6,.9),n:2,noise:.3}]);ap.forEach(function(x){capHi(x,R-u*.2,u)});push(cs,ap);
  c=K(last(cs).c,R+u*q.num(.8,1.3),u*q.num(.1,.25),u*q.num(.05,.15),vol(q,1.4,1.8));cs.push(c);var iS=cs.length-1;
  if(fresh){k=q.int(0,1);if(k)cs.push(K(c.c,c.c+u*q.num(.3,.7),u*q.num(.1,.25),u*q.num(.1,.2),vol(q,1,1.3)))}
  else{k=q.int(5,8);var run=legs(q,c.c,u,[{by:u*q.num(6,9),n:k,noise:.35}]);
    if(lvl===2){var pl=run[k-2].c;run[k-1]=K(pl,pl+u*q.num(1.9,2.5),u*.2,u*.1,vol(q,1.5,1.9))}push(cs,run)}
  var good=q.chance(fresh?.7:.35),aft=legs(q,last(cs).c,u,[{by:good?u*q.num(3,4.5):-u*q.num(3,4.5),n:5,noise:.4}]);
  var C=s.cs(cs),A=s.cs(aft),sig=C[iS],now=last(C),ran=d*(now.c-sig.c);
  for(i=0;i<iS;i++)if(d*(C[i].c-R)>-.02)return null;
  if(d*(sig.c-R)<u*.5||(fresh?(ran<0||ran>u*1.2):ran<u*5)||C.length-1-iS!==k)return null;
  var dir=up?'call':'put',opp=up?'put':'call',bey=up?'above':'below',L=up?'resistance':'support',mk=up?'buy':'sell',RX=m(R),when=k===0?'on the last candle':k===1?'one candle ago':k+' candles ago',tf=q.pick(['daily','daily','4 hour','1 hour','15 min']);
  var why=fresh?'The signal printed '+when+(k?', and the next candle closed further the same way':'')+'. '+(k?'Price has moved only '+m(ran)+' since. ':'')+'That is a fresh signal: this is where an entry belongs.'+(mark?' The mark is one input. What you are reading here is the timing.':'')
    :'The signal printed '+k+' candles ago at '+m(sig.c)+'. Price is now '+m(now.c)+': '+m(ran)+' of the move is already behind you. Buying here is chasing the run. Enter on a fresh signal, or wait for the next one.'+(lvl===2?' The big last candle is the most tempting moment, and the latest one.':'');
  var out=fresh?(good?' The move followed through.':' This time the fresh signal failed. Fresh is the right time to enter. It is not a promise.')
    :(good?' It kept going this time. Chasing works sometimes, and that is what makes it expensive.':' Price turned right after, as the people who were in early took their profits.');
  return{ask:'She just opened this chart and wants in. Enter now, or wait?',
    sub:mark?(lvl===0?'The '+mk+' mark printed '+when+'.':'Find the signal first. Then count the candles since.'):(lvl===0?'Price closed '+bey+' '+L+' at '+RX+' '+when+'.':cap(L)+' is '+RX+'. Find the candle that broke it, then count the candles since.'),
    hint:'Two questions. How many candles ago did the signal print? How far has price already moved since then? A fresh signal is on the last candle or the one before it.',
    view:{type:'chart',tf:tf,candles:C,after:A,lines:mark?null:[{p:R,t:L+' \u00b7 '+RX}],marks:mark?[{i:iS,at:s.at('l'),t:mk,tone:mk}]:null},
    input:{type:'choice',options:[{id:'call',label:'enter with a call',tone:'call'},{id:'put',label:'enter with a put',tone:'put'},{id:'wait',label:'wait for a fresh signal',tone:'wait'}]},
    contract:{favor:dir,per:per(tf)},reveal:{choice:fresh?dir:'wait',notes:[{i:iS,at:s.at('h'),t:'signal, '+when}]},
    solution:fresh?dir:'wait',wrong:fresh?'wait':dir,
    judge:function(a){
      if(fresh)return a===dir?{ok:true,t:why+out}:a==='wait'?{ok:false,v:'this one was fresh.',t:why+out}:{ok:false,t:'The signal points '+(up?'up':'down')+', so a '+opp+' is the wrong side. '+why+out};
      return a==='wait'?{ok:true,t:why+out}:a===dir?{ok:false,v:'chasing.',t:why+out}:{ok:false,t:'A big run is not a reason to bet against it either. Nothing here signals a turn. '+why+out}}}})},
 real:function(r){return{ask:'Check your own timing.',
   view:{type:'real',title:'how old is the signal?',steps:['Open the chart of a trade you took, or one you are thinking about.','Find the signal you would act on: a close beyond a level you drew, or a buy or sell mark. Count the finished candles since it printed.','Type the count, then say if it is fresh or late.']},
   input:{type:'fields',fields:[{id:'n',label:'candles since the signal',help:'0 if it printed on the last finished candle'},{id:'read',label:'that signal is',type:'choice',options:[{id:'fresh',label:'fresh'},{id:'late',label:'late'}]}]},
   solution:{n:6,read:'late'},wrong:{n:6,read:'fresh'},
   judge:function(a){if(!(a.n>=0))return{ok:false,v:'check the count.',t:'Count the finished candles since the signal: 0, 1, 2 and so on.'};
     if(a.n<=1)return{ok:a.read==='fresh',t:'A signal on the last candle or the one before it is fresh. Dominique likes to see how the next bar closes, and then act.'};
     if(a.n>=5)return{ok:a.read==='late',t:P.n(a.n)+' candles later, much of the move may already be behind you. Dominique: enter on a fresh signal, or wait for the next one.'};
     return{ok:true,t:P.n(a.n)+' candles is the gray zone. There is no fixed bar count. Ask how far price has already moved since the signal: if most of the move is behind you, call it late and wait.'}}}}});

/* 18 · conflicting signals: a buy mark against RSI and volume. Slow down or pass, never "smaller" (stuck point 8) */
SK.push({id:'ta-conflict',section:'confluence',name:'when the tools disagree',goal:'Read each tool on its own, then act only if they agree.',review:'#confluence',
 rule:{t:'Indicators are meant to confirm one another. When they point different ways, slow down or pass. Partial agreement is still disagreement.',who:'Sheereen and Leila'},
 gen:function(r,lvl){var up=r.chance(.5),w=r.f(),kase=w<.5?'agree':w<.7?'both':w<.85?'rsi':'vol';return build(r,function(q){
  var b=base(q),u=b.u,s0=b.s,s=side(up,s0),d=s.d,hot=kase==='both'||kase==='rsi',fade=kase==='both'||kase==='vol',past,pre,M=4,j;
  past=P.past(q,s0,[s0+u*q.num(-2,2),s0+u*q.num(-2,2)],20,u*.6);
  if(hot)pre=legs(q,s0,u,[{by:u*q.num(-.6,.6),n:q.int(4,6),noise:.5},{by:u*q.num(1.2,2),n:2,noise:.3},{by:u*q.num(3.6,4.8),n:4,noise:.25}]);
  else{pre=legs(q,s0,u,[{by:u*q.num(1,2),n:3,noise:.4},{by:-u*q.num(2.5,3.5),n:q.int(5,6),noise:.35},{by:u*q.num(2.6,3.6),n:4,noise:.25}])}
  var n=pre.length,v0=fade?q.num(1.45,1.7):q.num(.85,1),v1=fade?q.num(.5,.65):q.num(1.7,2.1),mi=n-1-q.int(0,1);
  pre.forEach(function(c){c.v=vol(q,.8,1.15)});for(j=0;j<M;j++)pre[n-M+j].v=+(v0+(v1-v0)*j/(M-1)).toFixed(2);
  var good=q.chance(kase==='agree'?.75:.35),aft=legs(q,last(pre).c,u,[{by:good?u*q.num(3,4.5):-u*q.num(3,4.5),n:5,noise:.4}]);
  var C=s.cs(pre),A=s.cs(aft),pp=s.past(past),mk=up?'buy':'sell',marks=[{i:mi,at:s.at('l'),t:mk,tone:mk}];
  var mkView=function(after){return{type:'chart',tf:'daily',candles:C,after:after,panels:['vol','rsi'],past:pp,marks:marks}};
  var v=P.ind(mkView(null)).rsi[n-1],x=up?v:100-v;
  if(hot?(x<70.6||x>86):(x<38||x>64))return null;
  for(j=n-M;j<n;j++){if(d*(C[j].c-C[j].o)<=0)return null;if(j>n-M&&(fade?C[j].v>=C[j-1].v:C[j].v<=C[j-1].v))return null}
  var N=Math.round(v),zone=hot?(up?'ob':'os'):'mid',vs=fade?'fade':'grow',dir=up?'call':'put',opp=up?'put':'call',agree=kase==='agree';
  var zt=zone==='ob'?'above 70, overbought':zone==='os'?'below 30, oversold':'between 30 and 70, neutral';
  var against=kase==='both'?'RSI is at '+N+' ('+(up?'overbought':'oversold')+') and volume is fading':kase==='rsi'?'RSI is at '+N+', '+(up?'overbought':'oversold'):'volume is fading as the move goes on';
  var out=agree?(good?' It followed through.':' This time it failed even with everything lined up. Agreement improves the odds. It does not remove the risk.')
    :(good?' It went '+(up?'up':'down')+' anyway this time. A pass that would have worked is still a good pass: you cannot tell those apart in advance.':' The move stalled and turned.');
  var decide={ask:'Now decide. What do you do with this '+mk+' mark?',sub:'The mark says '+mk+'. Volume is '+(fade?'fading':'growing')+'. RSI is at '+N+'.',
    hint:'Count the tools that agree with the mark. All of them: act. Anything less: slow down or pass.',
    view:mkView(A),input:{type:'choice',options:[{id:'call',label:'buy the call',tone:'call'},{id:'put',label:'buy the put',tone:'put'},{id:'pass',label:'slow down or pass',sub:'wait until the tools line up',tone:'wait'},{id:'small',label:'enter, but smaller',sub:'take it with a smaller position'}]},
    contract:{favor:dir},reveal:{choice:agree?dir:'pass'},solution:agree?dir:'pass',wrong:agree?'pass':dir,
    judge:function(a){
      if(agree)return a===dir?{ok:true,t:'All three point the same way: the '+mk+' mark, volume growing with the move, and RSI at '+N+' with room to move. That is confluence. The mark is one input, and here the other tools back it.'+out}
        :a==='pass'?{ok:false,v:'this one lined up.',t:'Nothing disagrees here: the mark, growing volume and a neutral RSI of '+N+' all point the same way. Waiting is never a crime, but this is what agreement looks like.'+out}
        :a==='small'?{ok:false,t:'Nothing here disagrees, so there is nothing to hedge. Size comes from your account rule, not from doubt about the chart.'+out}
        :{ok:false,t:'The mark, the volume and the RSI all point '+(up?'up':'down')+'. Nothing on this chart favors a '+opp+'.'+out};
      return a==='pass'?{ok:true,t:(kase==='both'?'The mark says '+mk+', but '+against+'. Tools pointing opposite ways are not a high-probability trade. Slow down or pass.':'Two of the three agree, and one does not: '+against+'. Partial agreement is still disagreement. The experts wait for the tools to line up, or pass.')+out}
        :a==='small'?{ok:false,v:'still a position.',t:'A smaller position is still a position on mixed signals: '+against+'. The experts do not size down when tools disagree. They slow down or pass.'+out}
        :a===dir?{ok:false,v:'one input is not enough.',t:'The mark is one input. Here '+against+'. When the tools disagree, that is the cue to slow down or pass, not to trust the one you like best.'+out}
        :{ok:false,t:'Mixed signals are not a signal the other way: '+against+', and the mark still says '+mk+'. Slow down or pass.'+out}}};
  return{ask:'A '+mk+' mark just printed. Before you decide, read the other two tools on their own.',sub:'The mark is one input, the kind HINT prints. Volume and RSI are under the chart.',
    hint:'Volume: are the last 4 bars growing or shrinking? RSI: is the number above 70, below 30, or in between? Read each one before you look at the mark again.',quick:true,
    view:mkView(null),input:{type:'fields',fields:[{id:'vol',label:'volume over the last 4 candles',type:'choice',options:[{id:'grow',label:'growing'},{id:'fade',label:'fading'}]},
      {id:'rsi',label:'RSI right now',type:'choice',options:[{id:'ob',label:'overbought'},{id:'mid',label:'neutral'},{id:'os',label:'oversold'}]}]},
    solution:{vol:vs,rsi:zone},wrong:{vol:fade?'grow':'fade',rsi:zone},
    judge:function(a){var f={vol:a.vol===vs,rsi:a.rsi===zone};
      return{ok:f.vol&&f.rsi,fields:f,v:f.vol&&f.rsi?'both read right.':'look again.',t:'Volume: the last 4 bars get '+(fade?'shorter':'taller')+' each time, so it is '+(fade?'fading':'growing')+'. RSI is at '+N+': '+zt+'.'}},
    then:function(){return decide}}})},
 real:function(r){return{ask:'Count the agreement on a real chart.',
   view:{type:'real',title:'do your tools agree?',steps:['Open the chart of a trade you are thinking about, on the timeframe you would trade it.','Write down what your signal says: bullish or bearish. Then read volume and RSI, each on its own.','Mark each tool, then say what you do.']},
   input:{type:'fields',fields:[{id:'sig',label:'my signal says',type:'choice',options:[{id:'bull',label:'bullish'},{id:'bear',label:'bearish'}]},
     {id:'vol',label:'volume',type:'choice',options:[{id:'with',label:'backs it'},{id:'against',label:'does not'}]},
     {id:'rsi',label:'RSI',type:'choice',options:[{id:'with',label:'has room'},{id:'against',label:'is stretched against it'}]},
     {id:'act',label:'so I',type:'choice',options:[{id:'enter',label:'take the trade'},{id:'pass',label:'slow down or pass'}]}]},
   solution:{sig:'bull',vol:'with',rsi:'with',act:'enter'},wrong:{sig:'bull',vol:'with',rsi:'against',act:'enter'},
   judge:function(a){var all=a.vol==='with'&&a.rsi==='with';
     if(all)return{ok:true,t:a.act==='enter'?'Your signal, volume and RSI all agree. That is confluence, read on the chart you trade.':'Everything agreed and you still chose to wait. That is allowed. Just know this is what agreement looks like.'};
     return a.act==='pass'?{ok:true,t:'One of your tools disagrees, and you slowed down. That is exactly what the experts do: wait for them to line up, or pass.'}
       :{ok:false,v:'the tools disagree.',t:'You marked '+(a.vol==='against'?'volume':'RSI')+' as not agreeing, and still took the trade. Partial agreement is still disagreement: slow down or pass.'}}}}});

/* 19 · a wick through the stop: only a close beyond the level exits (stuck point 3) */
SK.push({id:'ta-wick-through-stop',section:'confluence',name:'a wick through the stop',goal:'Decide hold or exit from the close, not from the wick.',review:'#confluence',
 rule:{t:'A wick through the stop is not an invalidation. Wait for a bar to close beyond the level.',who:'Leila'},
 gen:function(r,lvl){var call=r.chance(.5),closed=r.chance(.5);return build(r,function(q){
  var b=base(q),u=b.u,S=lv(b.s),s=side(call,S),d=s.d,tf=q.pick(['15 min','30 min','1 hour','daily']),c,i;
  var cs=legs(q,S+u*q.num(1.5,2.5),u,[{to:S+u*q.num(4,5.5),n:q.int(3,4),noise:.35},{to:S+u*q.num(1.2,1.8),n:q.int(2,3),noise:.3},{to:S+u*q.num(3,4),n:q.int(2,3),noise:.3},{to:S+u*q.num(.9,1.4),n:2,noise:.25}]);
  cs.forEach(function(x){capLo(x,S+u*.35,u)});var p=last(cs).c;
  if(closed)c=K(p,S-u*(lvl===2?q.num(.2,.4):q.num(.5,1.2)),u*.15,u*q.num(.1,.3),vol(q,1.2,1.7));
  else{c=K(p,S+u*(lvl===2?q.num(.15,.3):q.num(.35,.9)),u*.15,0,vol(q,1.1,1.6));c.l=S-u*q.num(.6,1.6)}
  cs.push(c);
  var good=q.chance(closed?.3:.75),aft;
  if(!closed&&!good){aft=[K(c.c,S-u*q.num(.6,1),u*.15,u*.2,vol(q,1.2,1.6))];push(aft,legs(q,aft[0].c,u,[{by:-u*q.num(1.2,2),n:3,noise:.35}]))}
  else aft=legs(q,c.c,u,[{by:good?u*q.num(3,4.5):-u*q.num(2.5,3.5),n:4,noise:.4}]);
  var C=s.cs(cs),A=s.cs(aft),L=C.length-1,x=C[L],gap=d*(x.c-S);
  for(i=0;i<L;i++)if(d*(s.lo(C[i])-S)<u*.25)return null;
  if(closed?gap>-Math.max(.02,u*.15):(gap<Math.max(.02,u*.12)||d*(s.lo(x)-S)>-u*.5))return null;
  if(!closed&&!good&&d*(A[0].c-S)>-.02)return null;
  var kind=call?'call':'put',bey=call?'below':'above',back=call?'above':'below',SX=m(S),sol=closed?'exit':'hold';
  var out=closed?(good?' Price came back this time. The exit was still the right call: you cannot hold every broken plan and survive.':' Price kept going against her.')
    :(good?' Price recovered from there.':' The next candle did close '+bey+' '+SX+'. That close is the exit, and waiting for it was still right.');
  return{ask:'She is in a '+kind+'. Her invalidation level is '+SX+'. The last candle just closed. Hold or exit?',
    hint:'Look at where the last candle closed, not at how far its wick reached.',
    view:{type:'chart',tf:tf,candles:C,after:A,lines:[{p:S,t:'her invalidation level \u00b7 '+SX}]},
    input:{type:'choice',options:[{id:'hold',label:'hold',sub:'the level has not been broken'},{id:'exit',label:'exit',sub:'the trade is invalid'}]},
    reveal:{choice:sol,notes:[{i:L,at:s.at('l'),t:closed?'closed '+bey:'wick only'}]},solution:sol,wrong:closed?'hold':'exit',
    judge:function(a){
      if(closed)return a==='exit'?{ok:true,t:'The candle closed at '+m(x.c)+', '+bey+' '+SX+'. That is a bar close beyond her level: the reason for the trade is gone. Exiting here is the plan working.'+out}
        :{ok:false,v:'that was a close.',t:'This is not a wick: the candle closed at '+m(x.c)+', '+bey+' her level of '+SX+'. A close beyond the level is the invalidation. Holding now is hoping.'+out};
      return a==='hold'?{ok:true,t:'Price reached '+m(s.lo(x))+', through her level, but the candle closed at '+m(x.c)+', back '+back+' '+SX+'. A wick through the stop is not an invalidation. Leila waits for a bar to close beyond the level.'+out}
        :{ok:false,v:'that was a wick.',t:'Price went to '+m(s.lo(x))+', '+m(Math.abs(s.lo(x)-S))+' through her level, and that is hard to watch. But the candle closed at '+m(x.c)+', back '+back+' '+SX+'. Only a close beyond the level says the trade is wrong.'+out}}}})},
 real:function(r){return{ask:'Test your own stop against a real candle.',
   view:{type:'real',title:'wick or close?',steps:['Open the chart of a trade you are in, or one you took before, and find your invalidation level.','Find the candle that came closest to it. Read how far that candle reached toward your level, and where it closed.','Type the numbers, then say what the plan called for.']},
   input:{type:'fields',fields:[{id:'side',label:'the trade',type:'choice',options:[{id:'call',label:'a call'},{id:'put',label:'a put'}]},{id:'lvl',label:'my invalidation level',unit:'$'},
     {id:'ext',label:'how far the candle reached',unit:'$',help:'its low for a call, its high for a put'},{id:'cl',label:'where it closed',unit:'$'},
     {id:'act',label:'the plan says',type:'choice',options:[{id:'hold',label:'hold'},{id:'exit',label:'exit'}]}]},
   solution:{side:'call',lvl:50,ext:49.2,cl:50.6,act:'hold'},wrong:{side:'call',lvl:50,ext:49.2,cl:50.6,act:'exit'},
   judge:function(a){var d=a.side==='call'?1:-1,beyond=d*(a.cl-a.lvl)<0,wick=!beyond&&d*(a.ext-a.lvl)<0,truth=beyond?'exit':'hold';
     var say=beyond?'The candle closed at '+m(a.cl)+', beyond your level of '+m(a.lvl)+'. A close beyond the level is the invalidation: the plan says exit.'
       :wick?'The candle reached '+m(a.ext)+', through your level of '+m(a.lvl)+', but closed at '+m(a.cl)+', back on your side. That is a wick. The plan says hold until a candle closes beyond it.'
       :'The candle never got to your level of '+m(a.lvl)+'. Nothing has tested the plan yet: hold.';
     return{ok:a.act===truth,t:say}}}}});

/* ================================ THE MODULE ================================ */
P.module({
  key:'ta',num:'04',name:'technical analysis',back:'/options-101/technical-analysis/',
  anchor:'read the chart. then decide.',
  blurb:'Knowing what a breakout is and catching one on a live chart are two different things. Here you do the reading yourself, on a new chart every time: draw the level, find the close, wait for the confirmation.',
  sections:[{id:'basics',name:'chart basics'},{id:'levels',name:'key levels'},{id:'patterns',name:'patterns'},{id:'indicators',name:'indicators'},{id:'confluence',name:'confluence'}],
  rules:{title:'my chart rules',lead:'Write the rules you will follow when the chart is real and the money is yours.',placeholder:'If the candle has not closed yet, then I ...'},
  skills:SK
});
})(typeof window!=='undefined'?window.Practice:require('../core/lib.js'));
