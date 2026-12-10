/* chart challenge · technical analysis
   Chart data, indicator maths and the wording for every practice chart.
   Every chart is made up. Wording follows the Technical Analysis module. */
(function(root){
'use strict';

/* ---------- candles ---------- */
// rows: [close, upper wick, lower wick, volume (1 = average)]
function mk(o0,rows){var o=o0;return rows.map(function(r,i){var c=r[0],up=r[1]==null?.25:r[1],dn=r[2]==null?.25:r[2];
  var k={o:o,c:c,h:Math.max(o,c)+up,l:Math.min(o,c)-dn,v:r[3]==null?(.78+((Math.sin((i+1)*12.9898+o0)*43758.5453)%1+1)%1*.38):r[3]};o=c;return k})}
function last(a){return a[a.length-1].c}

/* ---------- indicators ---------- */
function sma(cl,n){var out=[],s=0;for(var i=0;i<cl.length;i++){s+=cl[i];if(i>=n)s-=cl[i-n];out.push(i>=n-1?s/n:null)}return out}
function ema(cl,n){var k=2/(n+1),out=[],e=cl[0];for(var i=0;i<cl.length;i++){e=i?cl[i]*k+e*(1-k):cl[0];out.push(e)}return out}
function rsi(cl,n){var out=[null],g=0,l=0;for(var i=1;i<cl.length;i++){var d=cl[i]-cl[i-1],u=Math.max(d,0),dn=Math.max(-d,0);
  if(i<=n){g+=u/n;l+=dn/n;out.push(i===n?100-100/(1+g/(l||1e-9)):null)}
  else{g=(g*(n-1)+u)/n;l=(l*(n-1)+dn)/n;out.push(100-100/(1+g/(l||1e-9)))}}return out}
function macd(cl){var a=ema(cl,12),b=ema(cl,26),m=a.map(function(x,i){return x-b[i]}),s=ema(m,9);
  return{m:m,s:s,h:m.map(function(x,i){return x-s[i]})}}
// hidden closes before the first visible candle, so the indicators have a past to work from
function history(first,h){if(!h)return[];var pts=h.pts.concat([first]),n=h.n||20,w=h.wob==null?.22:h.wob,out=[],k=0;
  for(var s=0;s<pts.length-1;s++)for(var j=0;j<n;j++){k++;out.push(pts[s]+(pts[s+1]-pts[s])*(j/n)+Math.sin(k*1.7)*w+Math.sin(k*.61)*w*.6)}
  return out}

/* ---------- option maths (Black-Scholes, for the illustration) ---------- */
function N(x){var t=1/(1+.2316419*Math.abs(x)),d=.3989423*Math.exp(-x*x/2);
  var p=d*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return x>0?1-p:p}
function opt(type,S,K,days){var T=Math.max(days,.02)/365,iv=.32,r=.04,sq=iv*Math.sqrt(T);
  var d1=(Math.log(S/K)+(r+iv*iv/2)*T)/sq,d2=d1-sq;
  if(type==='call')return{p:S*N(d1)-K*Math.exp(-r*T)*N(d2),d:N(d1)};
  return{p:K*Math.exp(-r*T)*N(-d2)-S*N(-d1),d:N(d1)-1}}

var L={};
function add(id,R){R.id=id;L[id]=R}
var STAY='staying out is always allowed.';

/* =====================================================================
   set 1 · chart basics
   ===================================================================== */
(function(){
  var pre=mk(58.2,[[57.5,.4,.2],[56.6,.4,.2],[57.0,.2,.3],[55.4,.1,.15],[55.43,.5,.5],[54.2,.2,.2],[53.2,.3,.2],[52.3,.1,.3],[52.45,.15,1.9],[52.55,.35,.45]]);
  add('hammer',{type:'tap',name:'spot the hammer',
    title:'who just stepped in?',
    body:'This stock has been sliding for days. One of these candles shows buyers rejecting the lower prices. Tap it.',
    pre:pre,post:mk(last(pre),[[53.7,.2,.15],[54.6,.2,.3],[54.4,.6,.3],[55.8,.2,.1],[56.7,.2,.3]]),answer:8,
    notes:[{i:8,at:'l',t:'hammer: long lower wick'}],
    review:['chart basics · candlestick patterns','#basics'],
    fb:function(S){
      if(S.sel===8)return{ok:true,v:'good read.',t:'That is a hammer: a small body near the top and a long lower wick. Price dropped hard during the day, then buyers pushed it back up. It carries the most weight after a downtrend, like this one.'};
      var why=S.sel===4?'You tapped a doji: open and close nearly equal. That is indecision, not buyers stepping in.':
              S.sel===9?'You tapped a spinning top: movement both ways, no clear winner.':
              S.sel===3?'That candle is nearly all body. Sellers were in full control that day.':
              S.sel===2?'That one closed higher, but there is no long lower wick, so no sign of buyers rejecting lower prices.':
              'That candle closed lower than it opened. Sellers were still in control.';
      return{ok:false,v:'not this one.',t:why+' The one to find is the hammer: small body near the top, long lower wick. Buyers stepped in and pushed price back up before the close.'}}});

  pre=mk(40.2,[[41.0],[41.9,.2,.3],[41.6,.3,.3],[42.8,.2,.2],[43.9,.1,.1],[43.94,.45,.45],[45.0,.2,.2],[45.9,.3,.2],[46.05,1.7,.15],[45.95,.4,.35]]);
  add('star',{type:'tap',name:'spot the shooting star',
    title:'who pushed back?',
    body:'This stock has climbed for days. One of these candles shows sellers rejecting the higher prices. Tap it.',
    pre:pre,post:mk(last(pre),[[45.0,.2,.3],[44.1,.3,.2],[44.4,.4,.3],[43.2,.2,.2],[42.5,.2,.3]]),answer:8,
    notes:[{i:8,at:'h',t:'shooting star: long upper wick'}],
    review:['chart basics · candlestick patterns','#basics'],
    fb:function(S,R){
      if(S.sel===8)return{ok:true,v:'good read.',t:'That is a shooting star: a small body near the bottom and a long upper wick. Price spiked up during the day, then sellers pushed it back down. It carries the most weight after an uptrend, like this one.'};
      var c=R.all[S.sel],why=S.sel===5?'You tapped a doji: open and close nearly equal. That is indecision, not sellers stepping in.':
              S.sel===9?'You tapped a spinning top: movement both ways, no clear winner.':
              S.sel===4?'That candle is nearly all body. Buyers were in full control that day.':
              c.c>=c.o?'That candle closed higher than it opened, with no long upper wick. Buyers were still in control.':
              'That one closed lower, but there is no long upper wick, so no sign of a rejection at the highs.';
      return{ok:false,v:'not this one.',t:why+' The one to find is the shooting star: small body near the bottom, long upper wick. Sellers pushed price back down before the close.'}}});

  pre=mk(30.0,[[30.4,.4,.5],[30.1,.5,.4],[30.5,1.1,.9],[30.3,.3,.6],[30.35,.5,.5],[30.0,.4,.3],[30.4,.5,.5],[32.3,.04,.03],[32.5,.4,.3],[32.4,.3,.4]]);
  add('marubozu',{type:'tap',name:'spot full control',
    title:'who had full control?',
    body:'Most of these days were a tug of war. On one of them, one side was in control from the open to the close. Tap it.',
    pre:pre,post:mk(last(pre),[[33.1,.3,.2],[33.0,.4,.3],[33.9,.2,.2],[34.6,.3,.2]]),answer:7,
    notes:[{i:7,at:'h',t:'marubozu: almost no wicks'}],
    review:['chart basics · candlestick patterns','#basics'],
    fb:function(S){
      if(S.sel===7)return{ok:true,v:'good read.',t:'That is a marubozu: almost no wicks, so the body covers nearly the whole range. It opened near its low and closed near its high. Buyers were in control for the entire day, with no real pushback.'};
      var why=S.sel===2?'That day had a wide range, but look at the wicks: price was pushed both ways and neither side controlled the close.':
              S.sel===4?'You tapped a doji: open and close nearly equal. That is indecision.':
              'That candle has wicks on both ends. Both sides pushed, and neither one was in full control.';
      return{ok:false,v:'not this one.',t:why+' The one to find is the marubozu: a body with almost no wicks. One side controlled the whole day.'}}});

  pre=mk(57.8,[[58.9],[60.2],[61.4,.6,.2],[60.5],[59.6],[60.4],[61.5,.5,.2],[60.8],[60.0,.2,.3],[60.9],[61.6,.45,.2],[61.1,.2,.3],[61.3,.3,.2],[61.2,.3,.2],[61.4,.3,.2]]);
  var lc={o:61.4,h:63.0,l:61.25,c:61.55,v:1.25};
  add('close',{type:'order',name:'wait for the close',
    title:'it is breaking out. right now.',
    body:'Three times this stock has turned back at $62. Today’s candle is above it, and it is still forming. What do you do?',
    pre:pre,liveC:lc,post:mk(lc.c,[[60.7,.3,.2],[59.9,.2,.3],[60.3,.3,.3],[59.2,.2,.3]]),wig:{base:62.68,amp:.2},favor:'call',right:'wait',
    lines:[{p:62,t:'resistance · $62'}],touch:[[2,'h'],[6,'h'],[10,'h']],
    choices:[['call','buy a call','you expect it to keep rising'],['put','buy a put','you expect it to fall'],['wait','wait for the close','no order until the candle is finished']],
    notes:[{i:15,at:'h',t:'closed back under $62'}],
    review:['chart basics · how to read a candlestick','#basics'],
    fb:function(S,R,pl){
      if(S.choice==='wait')return{v:'good read.',t:'A candle is not final until its time period ends. This one pushed above $62, then closed back under it. A wick above resistance with a close below is a false breakout. The call you did not buy is down about '+pl+' per contract.'};
      if(S.choice==='call')return{v:'too early.',t:'The candle was still forming when you bought. It closed back under $62: a wick above resistance with a close below is a false breakout. Wait for the close before drawing any conclusion from a candle.'};
      return{v:'right direction, wrong reason.',t:'The put made money this time, but the chart had not told you anything yet: the candle was still forming. The read here was to wait for the close.'}}});
})();

/* =====================================================================
   set 2 · key levels
   ===================================================================== */
(function(){
  var pre=mk(53.7,[[52.6],[51.2],[49.9],[48.9,.2,.8],[50.0,.3,.2],[51.5],[52.8,.4,.2],[52.1],[50.6],[49.5],[48.7,.2,.8],[49.9,.2,.15],[51.4],[52.6,.5,.2],[51.9],[50.5,.2,.3],[48.8,.2,.6],[50.0,.3,.1],[51.4],[52.3,.4,.2],[51.3],[50.2,.2,.3]]);
  add('support',{type:'level',name:'mark the support zone',
    title:'where is the floor?',
    body:'Price is heading down again. Drag the line to where buyers have kept showing up.',
    pre:pre,post:mk(last(pre),[[49.0,.2,.7],[49.15,.2,1.0],[50.4],[51.6],[52.5,.3,.2]]),
    lineStart:51.4,zone:[47.9,48.9],zoneLabel:'support zone · about $48',touch:[[3,'l'],[10,'l'],[16,'l']],padLo:2.6,
    notes:[],
    review:['key levels · support','#levels'],
    fb:function(S){
      var p=S.line,z='Three times price dropped to about $48 and turned back up. The wicks mark how far it reached, the bodies mark where it closed, and together they make a zone, not one exact price.';
      if(p>=47.7&&p<=49.1)return{ok:true,v:'right in the zone.',t:z+' On the fourth visit, buyers showed up there again.'};
      if(p>=47.1&&p<=49.7)return{ok:false,v:'close.',t:'Your line sits just outside the zone. '+z};
      return{ok:false,v:'not quite.',t:(p>49.7?'Your line sits in the middle of the range, where price passed straight through. ':'Your line sits below every low on the chart. ')+z}}});

  pre=mk(41.6,[[42.8,.25,.25,.95],[44.0,.25,.25,1.1],[44.6,.4,.2,1.05],[43.7,.25,.25,.9],[43.0,.2,.3,.85],[43.9,.25,.25,.9],[44.7,.35,.2,1.05],[44.0,.25,.25,.9],[43.5,.2,.3,.8],[44.3,.25,.25,.85],[44.6,.4,.2,.95],[44.3,.2,.2,.7],[44.5,.25,.2,.65],[44.4,.25,.15,.6],[44.6,.2,.2,.7],[46.3,.15,.1,1.9]]);
  add('breakout',{type:'order',name:'confirm the breakout',panels:['vol'],
    title:'this time, it closed.',
    body:'The candle finished above $45 with the biggest body in weeks, on 1.9× the usual volume. What does this setup favor?',
    pre:pre,post:mk(last(pre),[[47.1,.3,.2,1.3],[47.9,.3,.2,1.1],[47.2,.2,.3,.8],[46.0,.2,.9,.9],[46.2,.15,1.0,.9],[47.3,.2,.2,1.15],[48.4,.3,.2,1.25],[49.5,.3,.2,1.2]]),favor:'call',right:'call',
    lines:[{p:45,t:'resistance · $45'}],touch:[[2,'h'],[6,'h'],[10,'h']],
    choices:[['call','a call','buyers have taken control'],['put','a put','you expect it to fall back'],['none','neither yet','no order']],
    notes:[{i:20,at:'l',t:'old ceiling, new floor'}],
    review:['key levels · breakout','#levels'],
    fb:function(S){
      var c='a close above $45, a larger body than usual, and volume at 1.9× the average';
      if(S.choice==='call')return{v:'good read.',t:'Three confirmations were on the chart: '+c+'. Then price came back to $45 and held: the old ceiling became the new floor. Notice how your contract dipped during that retest. That is normal.'};
      if(S.choice==='put')return{v:'this pointed the other way.',t:'The chart showed '+c+'. That says buyers were serious. A confirmed breakout favors a call, not a put.'};
      return{v:STAY,t:'Here, though, the confirmations were all on the chart: '+c+'. If you wanted more proof, the retest of $45 a few days later is often the cleanest confirmation.'}}});

  pre=mk(83.0,[[84.6,.25,.25,1.0],[86.2,.25,.25,1.1],[87.5,.5,.2,1.05],[86.4,.25,.25,.9],[85.5,.2,.3,.85],[86.6,.25,.25,.9],[87.6,.4,.2,1.0],[86.8,.25,.25,.85],[86.1,.2,.3,.8],[87.0,.25,.25,.85],[87.6,.4,.2,.9],[87.3,.2,.2,.7],[87.5,.25,.2,.65],[87.4,.25,.15,.7],[88.5,.2,.15,.6]]);
  add('lowvol',{type:'order',name:'check the volume',panels:['vol'],vlab:[14],
    title:'above the line. but look below.',
    body:'The candle closed above $88, but on 0.6× the usual volume. What does this favor?',
    pre:pre,post:mk(last(pre),[[88.3,.3,.3,.7],[87.4,.2,.3,.9],[86.6,.3,.2,1.1],[86.9,.3,.3,.8],[85.8,.2,.3,1.0]]),favor:'call',right:'none',
    lines:[{p:88,t:'resistance · $88'}],touch:[[2,'h'],[6,'h'],[10,'h']],
    choices:[['call','a call','it closed above resistance'],['put','a put','you expect it to fail'],['none','neither yet','no order']],
    notes:[{i:16,at:'l',t:'back under $88'}],
    review:['key levels · breakout','#levels'],
    fb:function(S,R,pl){
      if(S.choice==='none')return{v:'good read.',t:'A breakout with low volume is suspect: few traders were behind the move. Low volume on the breakout candle is one of the signs that weaken a breakout, and this one faded back under $88 within two days. The call you did not buy is down about '+pl+' per contract.'};
      if(S.choice==='call')return{v:'the volume was missing.',t:'The close was above $88, but volume was only 0.6× the average. A breakout on below-average volume is worth treating with caution, because the move has little participation behind it.'};
      return{v:'right direction, wrong reason.',t:'The put made money this time, but nothing on the chart had confirmed a move down either. The read was that the breakout lacked volume, so there was no signal yet in either direction.'}}});

  pre=mk(74.2,[[73.0,.25,.25,1.0],[71.4,.25,.25,1.1],[70.4,.2,.4,1.05],[71.6,.25,.25,.9],[72.7,.4,.2,.95],[71.8,.25,.25,.85],[70.5,.2,.5,1.0],[71.5,.25,.25,.9],[72.3,.4,.2,.85],[71.4,.25,.25,.9],[70.4,.2,.35,.95],[70.9,.3,.3,.8],[68.4,.1,.2,1.9],[67.6,.3,.3,1.2],[67.9,.3,.4,.8],[68.7,.2,.2,.75],[69.5,.3,.2,.85],[69.6,.75,.2,1.0]]);
  add('flip',{type:'order',name:'the flip',panels:['vol'],
    title:'back at the old floor.',
    body:'$70 held three times, then broke on heavy volume. Price just climbed back to it and left a long upper wick. What does this favor?',
    pre:pre,post:mk(last(pre),[[68.6,.2,.3,1.2],[67.5,.2,.3,1.1],[67.8,.4,.3,.8],[66.4,.2,.2,1.3],[65.3,.2,.3,1.2]]),favor:'put',right:'put',
    lines:[{p:70,t:'old support · $70'}],touch:[[2,'l'],[6,'l'],[10,'l']],
    choices:[['call','a call','price is climbing again'],['put','a put','you expect it to turn back down'],['none','neither yet','no order']],
    notes:[{i:17,at:'h',t:'old floor, new ceiling'}],
    review:['key levels · the flip','#levels'],
    fb:function(S){
      if(S.choice==='put')return{v:'good read.',t:'Lose a floor and it often becomes the new ceiling. $70 broke on heavy volume, and when price climbed back, a shooting star showed sellers rejecting it there. The traders who watched that level are still watching it, from the other side.'};
      if(S.choice==='call')return{v:'into the ceiling.',t:'Price was rising, but into a level that had just flipped. $70 broke on heavy volume, so the old floor became the new ceiling, and the long upper wick showed sellers rejecting it there.'};
      return{v:STAY,t:'Here the signs lined up, though: $70 broke on heavy volume, price came back to it, and a shooting star showed sellers rejecting it. A broken floor often becomes the new ceiling.'}}});

  pre=mk(51.5,[[50.9],[50.3,.2,.2],[50.6,.25,.3],[51.6],[52.5],[53.3,.3,.2],[53.0],[52.7,.2,.2],[53.0,.25,.3],[54.0],[55.0],[55.9,.3,.2],[55.5],[55.2,.2,.2],[55.35,.1,.4]]);
  add('trend',{type:'order',name:'trade with the trend',
    title:'back on the line.',
    body:'Higher highs, higher lows, and a trend line that has held twice. Price just came back to it and closed with a long lower wick. What does this favor?',
    pre:pre,post:mk(last(pre),[[56.2,.2,.2],[57.1,.3,.2],[57.9,.3,.2],[57.6,.3,.3],[58.6,.3,.2]]),favor:'call',right:'call',
    trend:[{a:[2,50.0],b:[14,54.8],t:'rising trend line'}],touch:[[2,'l'],[8,'l']],padLo:2.2,
    choices:[['call','a call','the trend is still up'],['put','a put','you expect the line to break'],['none','neither yet','no order']],
    notes:[{i:14,at:'l',t:'third touch, held'}],
    review:['key levels · trend lines','#levels'],
    fb:function(S){
      if(S.choice==='call')return{v:'good read.',t:'Higher highs and higher lows in sequence, with an ascending trend line tested and held twice before. The third touch closed with a long lower wick: buyers defended the line again. Trading with the trend improves your probability.'};
      if(S.choice==='put')return{v:'against the trend.',t:'The sequence of higher highs and higher lows was intact, and price was sitting on a trend line that had already held twice. The line breaking would be the warning that the trend may be ending. It had not broken.'};
      return{v:STAY,t:'Here the picture was clear, though: higher highs and higher lows, a trend line tested and held twice, and a long lower wick on the third touch.'}}});
})();

/* =====================================================================
   set 3 · patterns
   ===================================================================== */
(function(){
  var pre=mk(59.6,[[59.9,.2,.2,.8],[59.7,.2,.2,.75],[60.0,.2,.2,.8],[61.6,.15,.1,1.6],[63.2,.2,.15,1.8],[64.9,.2,.1,1.9],[66.4,.15,.2,1.7],[67.8,.3,.1,1.6],[67.3,.25,.2,1.0],[67.0,.2,.25,.85],[66.6,.25,.2,.7],[66.3,.2,.2,.6],[66.0,.2,.15,.5],[67.9,.15,.1,1.7]]);
  add('flag',{type:'order',name:'the bull flag',panels:['vol'],vlab:[5,13],
    title:'a pause, or a turn?',
    body:'A sharp run up on heavy volume, then a tight drift down on shrinking volume. Today’s candle closed above the flag’s upper line, and volume came back. What does this favor?',
    pre:pre,post:mk(last(pre),[[68.9,.2,.2,1.4],[70.1,.2,.2,1.3],[69.7,.3,.3,.9],[70.9,.2,.2,1.1],[72.0,.3,.2,1.2]]),favor:'call',right:'call',
    trend:[{a:[8,68.05],b:[12,66.55],to:13.6,from:7.6,t:'flag channel'},{a:[8,67.1],b:[12,65.85],to:13.6,from:7.6}],
    choices:[['call','a call','the run continues'],['put','a put','the drift down continues'],['none','neither yet','no order']],
    notes:[{i:13,at:'h',t:'close above the flag'}],
    review:['patterns · bull flag','#patterns'],
    fb:function(S){
      if(S.choice==='call')return{v:'good read.',t:'A strong pole on high volume, a tight drift down on shrinking volume, then a close above the flag’s upper channel line with volume returning. The flag stayed in the upper half of the pole, which shows holders were waiting, not selling.'};
      if(S.choice==='put')return{v:'that was a pause, not a turn.',t:'The drift down was tight and on shrinking volume: holders were not selling. The close above the flag’s upper line, with volume back, pointed to the original move continuing.'};
      return{v:STAY,t:'The trigger had fired, though: a close above the flag’s upper channel line, with volume spiking on the break after drying up inside the flag.'}}});

  pre=mk(86.0,[[87.4],[88.9],[90.3],[91.8],[93.2],[94.6,.45,.2],[93.9,.3,.3],[92.6],[91.5,.2,.5],[92.4,.3,.25],[93.4],[94.5,.5,.2],[94.2,.75,.2],[93.3],[92.4,.2,.3]]);
  add('dtop',{type:'level',name:'find the trigger',
    title:'where is the trigger?',
    body:'Two pushes to about $95, two rejections. This could be a double top. Drag the line to the price that would confirm it.',
    pre:pre,post:mk(last(pre),[[91.6,.3,.3],[90.2,.2,.2],[90.6,.4,.2],[89.3,.2,.3],[88.2,.3,.2]]),
    lineStart:93.2,zone:[90.8,91.5],zoneLabel:'trigger · about $91',touch:[[5,'h'],[12,'h']],
    notes:[{i:16,at:'l',t:'close below the trigger'}],
    review:['patterns · double top','#patterns'],
    fb:function(S){
      var p=S.line,z='The trigger of a double top is the low of the pullback between the two tops. A close below it completes the pattern, and here it did. Until that close, a forming pattern is a watchlist item, not a trade.';
      if(p>=90.6&&p<=91.7)return{ok:true,v:'that is the trigger.',t:z};
      if(p>=94)return{ok:false,v:'that is the ceiling.',t:'Your line marks where the two tops were rejected. The trigger sits lower. '+z};
      if(p>=90&&p<=92.3)return{ok:false,v:'close.',t:'Your line sits just outside the trigger zone. '+z};
      return{ok:false,v:'not quite.',t:z}}});

  pre=mk(72.0,[[73.4],[74.9],[76.4],[77.6,.4,.2],[76.5],[75.2,.2,.5],[76.6],[78.4],[80.2],[81.6,.4,.2],[80.3],[78.4],[76.3],[75.0,.2,.45],[76.0],[77.5],[78.1,.4,.2],[77.2],[76.1,.2,.3]]);
  add('hs',{type:'order',name:'wait for the neckline',
    title:'three peaks. not done yet.',
    body:'Three peaks, the middle one highest: a possible head and shoulders. Price is sliding toward the neckline but has not closed below it. What does this favor?',
    pre:pre,post:mk(last(pre),[[75.2,.2,.5],[75.5,.2,.6],[76.6,.3,.2],[77.4,.3,.2],[78.0,.3,.2]]),favor:'put',right:'none',
    lines:[{p:74.6,t:'neckline · $74.60'}],
    choices:[['call','a call','you expect a bounce'],['put','a put','you expect the neckline to break'],['none','neither yet','no order until it confirms']],
    notes:[{i:3,at:'h',t:'shoulder'},{i:9,at:'h',t:'head'},{i:16,at:'h',t:'shoulder'}],
    review:['patterns · head & shoulders','#patterns'],
    fb:function(S,R,pl){
      if(S.choice==='none')return{v:'good read.',t:'A pattern is not a signal until it completes. The trigger here is a close below the neckline, and price was still above it. This time the neckline held and price bounced. The put you did not buy is down about '+pl+' per contract.'};
      if(S.choice==='put')return{v:'too early.',t:'Price was still above the neckline, so the pattern was not confirmed. Before the break, a forming pattern is a watchlist item, not a trade. This time the neckline held.'};
      return{v:'nothing had confirmed that either.',t:'The call made money this time, but the chart had not given a signal in either direction: the pattern was unconfirmed and price was still falling toward the neckline. The read was to wait.'}}});

  pre=mk(112.0,[[114.5,.3,.3,1.0],[117.0,.3,.3,1.05],[119.4,.6,.2,1.1],[117.6,.3,.3,.9],[116.0,.2,.8,.95],[117.6,.3,.2,.9],[119.5,.5,.2,1.0],[118.6,.3,.3,.85],[117.9,.2,.75,.9],[118.9,.3,.2,.85],[119.6,1.3,.2,1.05],[118.9,.3,.3,.8],[119.5,.4,.2,.75],[121.6,.2,.1,1.8],[122.1,.4,.3,1.2],[121.8,.3,.5,.9]]);
  add('triangle',{type:'tap',name:'the confirming candle',panels:['vol'],
    title:'which candle confirmed it?',
    body:'A flat ceiling at $120 with higher lows pressing into it: an ascending triangle. Tap the candle that confirmed the breakout.',
    pre:pre,post:mk(last(pre),[[123.0,.3,.3,1.1],[124.2,.3,.2,1.15],[123.8,.3,.4,.9],[125.1,.3,.2,1.1]]),answer:13,
    lines:[{p:120,t:'flat resistance · $120'}],trend:[{a:[4,115.2],b:[11,118.6],to:11.6,t:'higher lows'}],touch:[[4,'l'],[8,'l'],[11,'l']],
    notes:[{i:13,at:'h',t:'close above $120'}],
    review:['patterns · ascending triangle','#patterns'],
    fb:function(S){
      if(S.sel===13)return{ok:true,v:'good read.',t:'Confirmation is a close above the flat line, and this candle did it on a volume spike. Compare it with the earlier push: that one went above $120 during the day but closed back below it.'};
      var why=S.sel===10?'That candle pushed above $120 during the day, but it closed back below the line: all wick.':
              S.sel>13?'That candle came after the breakout had already been confirmed.':
              'That candle closed below $120.';
      return{ok:false,v:'not this one.',t:why+' Confirmation is a close above the flat line. The candle to find closed above $120, on a volume spike.'}}});
})();

/* =====================================================================
   set 4 · indicators
   ===================================================================== */
(function(){
  var pre=mk(24.0,[[24.3,.2,.2,1.0],[24.1,.2,.2,.9],[24.6,.2,.2,1.5],[25.2,.2,.15,1.4],[25.7,.2,.2,1.25],[26.1,.2,.2,1.1],[26.5,.25,.2,.95],[26.8,.25,.2,.8],[27.1,.25,.2,.65],[27.3,.3,.2,.5],[27.45,.3,.2,.4]]);
  add('fade',{type:'order',name:'fading volume',panels:['vol'],vlab:[],
    title:'new highs. look underneath.',
    body:'Price has closed higher day after day. Now look at the volume bars under it. What do you do?',
    pre:pre,post:mk(last(pre),[[27.2,.3,.2,.6],[26.5,.2,.2,1.1],[25.9,.2,.3,1.3],[26.1,.3,.3,.8],[25.3,.2,.2,1.2]]),favor:'call',right:'none',
    choices:[['call','buy a call','the trend is up'],['put','buy a put','you expect a reversal'],['none','neither yet','no order']],
    notes:[{i:10,at:'h',t:'less volume every day'}],
    review:['indicators · volume','#indicators'],
    fb:function(S,R,pl){
      if(S.choice==='none')return{v:'good read.',t:'Volume declining while price keeps extending is a warning sign: the move may be running out of real conviction. It is a reason for caution, not a signal to bet the other way. The call you did not buy is down about '+pl+' per contract.'};
      if(S.choice==='call')return{v:'the conviction was fading.',t:'Price was still climbing, but each day traded on less volume than the day before. Volume declining while price keeps extending is a warning sign that the move may be running out of real conviction.'};
      return{v:'right direction, wrong reason.',t:'The put made money this time, but fading volume is a warning, not a trigger. Nothing on the chart had confirmed a reversal yet. Indicators confirm, they do not predict.'}}});

  pre=mk(84.0,[[83.2],[83.9],[83.1],[83.7],[82.9],[81.8],[80.6],[79.3],[78.1],[76.8],[75.9,.2,.3],[75.2,.3,.3],[74.9,.3,.5],[75.8,.3,.3],[77.0,.3,.2],[77.3,.3,.3]]);
  add('rsi',{type:'tap',name:'RSI out of oversold',panels:['rsi'],hist:{pts:[82,85],n:20,wob:.9},tol:1,
    title:'when did momentum turn?',
    body:'The stock fell fast and RSI dropped below 30. Tap the day RSI climbed back above 30.',
    pre:pre,post:mk(last(pre),[[78.4,.3,.2],[79.3,.3,.2],[79.0,.3,.3],[80.2,.3,.2]]),
    answer:function(R){var r=R.ind.rsi;for(var i=1;i<R.ask;i++)if(r[i-1]<30&&r[i]>=30)return i;return -1},
    notes:function(R){return[{i:R.answer,at:'l',t:'RSI back above 30'}]},
    review:['indicators · RSI','#indicators'],
    fb:function(S,R){
      if(Math.abs(S.sel-R.answer)<=1)return{ok:true,v:'good read.',t:'RSI dropped below 30 as the stock fell fast, then climbed back above it here. RSI rising from oversold is one of the bullish signals for this indicator. On its own it is a clue, not a green light.'};
      var r=R.ind.rsi[S.sel],why=r<30?'On that day RSI was still below 30.':S.sel<R.answer?'On that day RSI had not dropped below 30 yet.':'By that day RSI was already back above 30.';
      return{ok:false,v:'not this one.',t:why+' The day to find is where the RSI line crosses back up through 30: momentum turning after a fast drop.'}}});

  pre=mk(64.0,[[63.5],[62.8],[62.0],[61.5],[60.7],[60.2],[59.8,.2,.3],[59.9,.3,.3],[59.5,.2,.3],[59.7,.3,.2],[60.3],[60.9],[61.0,.3,.2],[61.8],[62.5,.3,.2],[62.3,.3,.3]]);
  add('macd',{type:'tap',name:'the MACD crossover',panels:['macd'],hist:{pts:[70,67],n:20},tol:1,
    title:'when did the lines cross?',
    body:'Momentum is shifting. Tap the day the MACD line crossed above the signal line.',
    pre:pre,post:mk(last(pre),[[63.2,.3,.2],[64.0,.3,.2],[63.7,.3,.3],[64.9,.3,.2]]),
    answer:function(R){var m=R.ind.macd;for(var i=1;i<R.ask;i++)if(m.m[i-1]<=m.s[i-1]&&m.m[i]>m.s[i])return i;return -1},
    notes:function(R){return[{i:R.answer,at:'l',t:'MACD crossed above'}]},
    review:['indicators · MACD','#indicators'],
    fb:function(S,R){
      if(Math.abs(S.sel-R.answer)<=1)return{ok:true,v:'good read.',t:'This is the crossover: the MACD line crossing above the signal line, which shows momentum shifting up. The crossover is the headline signal. The histogram turning positive is worth a second glance. Like every indicator, it confirms what price is doing. It does not predict.'};
      var why=S.sel<R.answer?'On that day the MACD line was still below the signal line.':'By that day the lines had already crossed.';
      return{ok:false,v:'not this one.',t:why+' The day to find is where the MACD line crosses above the signal line, and the histogram turns positive.'}}});

  pre=mk(36.4,[[36.7,.2,.2],[37.0,.2,.2],[37.4,.2,.2],[37.7,.2,.2],[38.1,.2,.2],[38.4,.2,.2],[38.8,.2,.2],[39.1,.2,.2],[39.4,.25,.2],[38.9,.2,.2],[38.3,.2,.2],[37.8,.2,.15],[37.95,.08,.45]]);
  add('ma',{type:'order',name:'the moving averages',ma:[20,50],hist:{pts:[31,33.5],n:30},
    title:'back to the average.',
    body:'Price is above its 20 and 50 day averages, and both are rising. It just pulled back to the 20 MA and closed with a long lower wick. What does this favor?',
    pre:pre,post:mk(last(pre),[[38.6,.2,.2],[39.3,.2,.2],[39.1,.2,.2],[39.9,.2,.2],[40.6,.2,.2]]),favor:'call',right:'call',
    choices:[['call','a call','the trend is up, the average held'],['put','a put','you expect it to break lower'],['none','neither yet','no order']],
    notes:[{i:12,at:'l',t:'bounce at the 20 MA'}],
    review:['indicators · moving averages','#indicators'],
    fb:function(S){
      if(S.choice==='call')return{v:'good read.',t:'Price above both moving averages, both rising, and a pullback to the 20 MA that bounced. Moving averages act as dynamic support, and how price behaves when it taps one is useful information.'};
      if(S.choice==='put')return{v:'against the trend.',t:'Price was above both moving averages and both were rising: the trend was up. A pullback to the 20 MA in an uptrend is a place to watch for a bounce, not a breakdown.'};
      return{v:STAY,t:'The read was bullish, though: price above both averages, both rising, and a bounce off the 20 MA.'}}});
})();

/* =====================================================================
   set 5 · confluence
   ===================================================================== */
(function(){
  var pre=mk(52.6,[[52.0,.3,.3,1.0],[50.2,.3,.3,1.1],[48.2,.2,.8,1.15],[48.9,.3,.2,1.0],[49.5,.3,.3,.95],[49.6,.3,.3,.9],[49.1,.3,.2,.85],[48.6,.2,.2,.9],[48.2,.2,.2,.9],[47.9,.2,.2,.95],[47.6,.2,.15,1.0],[47.5,.2,.1,1.05],[48.5,.2,.15,1.0]]);
  add('partial',{type:'signals',name:'count what agrees',panels:['vol','rsi'],hist:{pts:[54.5,53.5],n:20,wob:.45},vlab:[12],
    title:'count what agrees.',
    body:'Price just bounced. Before thinking about an order, check each signal against the chart. Switch on the ones you can actually see.',
    pre:pre,post:mk(last(pre),[[49.1,.3,.2,.9],[49.0,.3,.3,.8],[49.8,.3,.2,.9],[49.5,.3,.3,.85]]),
    lines:[{p:47.4,t:'support · $47.40'}],touch:[[2,'l'],[11,'l']],
    signals:[
      {t:'Price bounced at a level that held before',on:true,why:'$47.40 held once before, and price turned up there again.'},
      {t:'Volume rose on the bounce candle',on:false,why:'The bounce candle traded at about average volume. No real confirmation.'},
      {t:'RSI is turning up from below 30',on:true,why:'RSI spent four days under 30 and has started to turn up.'}],
    notes:[],
    review:['confluence · example 1','#confluence'],
    fb:function(S,R){
      var ok=R.signals.every(function(s,i){return !!S.picks[i]===s.on});
      var t='Two of three: partial confluence. Price and RSI agree, but volume gives no confirmation. That is a stronger picture than one signal alone, and weaker than full agreement. Recognizing the gap is what matters, rather than treating two out of three the same as three out of three.';
      return ok?{ok:true,v:'good read.',t:t}:{ok:false,v:'not quite.',t:'Here is what the chart shows: the bounce came at a level that held before, and RSI is turning up from below 30, but volume stayed flat. '+t}}});

  pre=mk(50.6,[[51.0,.3,.3,.9],[51.8,.3,.3,1.0],[52.2,.3,.2,1.05],[51.4,.3,.3,.9],[50.8,.2,.3,.85],[51.5,.3,.3,.9],[52.1,.4,.2,1.0],[51.6,.3,.3,.85],[51.0,.2,.3,.8],[51.7,.3,.3,.85],[52.2,.3,.2,.95],[51.9,.2,.2,.7],[52.0,.25,.2,.7],[51.8,.25,.2,.65],[52.1,.2,.2,.7],[53.8,.15,.1,1.9]]);
  add('bullish3',{type:'order',name:'three signals, one candle',panels:['vol'],ma:[50],hist:{pts:[55.4,53.2],n:25},
    title:'three things at once.',
    body:'Three things happened on today’s candle: it closed above $52.50, it cleared the 50 MA, and volume was 1.9× the average. What does this favor?',
    pre:pre,post:mk(last(pre),[[54.6,.3,.2,1.3],[55.4,.3,.2,1.1],[54.9,.2,.3,.8],[53.7,.2,.8,.9],[54.4,.2,.4,.9],[55.6,.3,.2,1.15],[56.5,.3,.2,1.2]]),favor:'call',right:'call',
    lines:[{p:52.5,t:'resistance · $52.50'}],touch:[[2,'h'],[6,'h'],[10,'h']],
    choices:[['call','a call','three tools agree'],['put','a put','you expect it to fail'],['none','neither yet','no order']],
    notes:[{i:15,at:'h',t:'all three at once'}],
    review:['confluence · example 3','#confluence'],
    fb:function(S){
      if(S.choice==='call')return{v:'good read.',t:'The breakout alone is a signal. The volume confirms real participation behind it. The moving average confirms the broader trend is shifting too, not just one candle poking through a line. Three tools, one direction: that is confluence.'};
      if(S.choice==='put')return{v:'against three signals.',t:'A key level, a volume spike and a trend tool all pointed up on the same candle: a close above $52.50, on 1.9× volume, clearing the 50 MA.'};
      return{v:STAY,t:'Here three different tools agreed, though: a close above $52.50, a volume spike behind it, and price clearing the 50 MA on the same candle.'}}});

  pre=mk(90.0,[[89.2,.1,.25],[88.2,.2,.25],[87.3,.2,.2],[86.6,.2,.3],[87.4,.2,.2],[88.3,.2,.2],[88.9,.3,.2],[87.9,.2,.25],[86.9,.2,.2],[86.0,.2,.3],[86.05,.3,.3],[86.5,.25,.2],[87.0,.2,.2],[87.6,.2,.2],[88.4,.2,.2],[88.5,.7,.15],[87.0,.2,.25],[85.4,.2,.3],[83.8,.2,.3]]);
  add('bearish3',{type:'order',name:'a bearish case',panels:['macd'],ma:[50],hist:{pts:[92,91],n:25},
    title:'the other direction.',
    body:'Price is below its falling 50 MA: the broader trend is down. It was rejected at $89.20 again, has closed lower three days in a row, and MACD just crossed below its signal line. What does this favor?',
    pre:pre,post:mk(last(pre),[[83.2,.3,.3],[83.7,.3,.3],[82.5,.2,.2],[81.6,.2,.3]]),favor:'put',right:'put',
    lines:[{p:89.2,t:'resistance · $89.20'}],touch:[[6,'h'],[15,'h']],
    choices:[['call','a call','you expect a bounce'],['put','a put','three tools agree'],['none','neither yet','no order']],
    notes:[{i:15,at:'h',t:'rejected again'}],
    review:['confluence · example 2','#confluence'],
    fb:function(S){
      if(S.choice==='put')return{v:'good read.',t:'Three different tools pointed the same way: price was rejected at resistance, MACD crossed bearish, and the broader trend was already pointing down. Confluence does not only show up on bullish setups, and here it favored a put for the same reasons a bullish version would favor a call.'};
      if(S.choice==='call')return{v:'against three signals.',t:'A key level, an indicator and the overall trend all pointed down: a rejection at resistance, a bearish MACD crossover, and a broader trend that was already down.'};
      return{v:STAY,t:'Here three different tools agreed, though: a rejection at resistance, a bearish MACD crossover, and a broader trend that was already pointing down.'}}});
})();

/* ---------- sets ---------- */
var SETS=[
  {id:'basics',name:'chart basics',blurb:'candles, wicks, and waiting for the close.',levels:['hammer','star','marubozu','close']},
  {id:'levels',name:'key levels',blurb:'support, breakouts, the flip, the trend.',levels:['support','breakout','lowvol','flip','trend']},
  {id:'patterns',name:'patterns',blurb:'flags, tops, and the trigger that confirms them.',levels:['flag','dtop','hs','triangle']},
  {id:'indicators',name:'indicators',blurb:'volume, RSI, MACD, moving averages.',levels:['fade','rsi','macd','ma']},
  {id:'confluence',name:'confluence',blurb:'when signals agree, and when they do not.',levels:['partial','bullish3','bearish3']}
];

/* ---------- prepare every level ---------- */
Object.keys(L).forEach(function(id){var R=L[id];
  R.all=R.pre.concat(R.liveC?[R.liveC]:[],R.post);R.ask=R.pre.length;R.panels=R.panels||[];
  var lo=1e9,hi=-1e9;R.all.forEach(function(c){lo=Math.min(lo,c.l);hi=Math.max(hi,c.h)});
  var pad=(hi-lo)*.09;R.min=lo-pad*(R.padLo||1);R.max=hi+pad*1.5;
  var h=history(R.all[0].o,R.hist),cl=h.concat(R.all.map(function(c){return c.c})),n=h.length,cut=function(a){return a.slice(n)};
  var m=macd(cl);
  (R.ma||[]).forEach(function(k){var a=sma(cl,k).slice(n),lo2=Math.min.apply(null,a),hi2=Math.max.apply(null,a);
    if(lo2<R.min+pad*.4)R.min=lo2-pad*.6;if(hi2>R.max-pad*.4)R.max=hi2+pad*.6});
  R.ind={sma20:cut(sma(cl,20)),sma50:cut(sma(cl,50)),rsi:cut(rsi(cl,14)),macd:{m:cut(m.m),s:cut(m.s),h:cut(m.h)}};
  if(typeof R.answer==='function')R.answer=R.answer(R);
  if(typeof R.notes==='function')R.notes=R.notes(R);
});

var TA={SETS:SETS,LEVELS:L,opt:opt,_:{mk:mk,sma:sma,rsi:rsi,macd:macd,history:history}};
root.TA=TA;
if(typeof module!=='undefined'&&module.exports)module.exports=TA;
})(typeof window!=='undefined'?window:globalThis);
