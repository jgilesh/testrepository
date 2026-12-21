/* Options 101 · 05 Trade Planning · practice module.
   Source: ../../maps/planning.md and the knowledge base entries it cites. Read ../README.md first.
   Dominique's approach is the default. Where Leila or Sheereen teach it another way, the judge accepts it and says whose it is.
   Not in here on purpose (the map says the program does not teach them): a fixed risk-to-reward minimum, a VIX number,
   zero-day contracts as a place to start, stop-limit orders on options, rolling or doubling down on a loser. */
(function(P){
'use strict';
var usd=P.usd;
function u2(n){return P.usd(n,2)}
function tm(m){var h=Math.floor(m/60),mm=m%60,ap=h>=12?'pm':'am',h12=h%12===0?12:h%12;return h12+':'+(mm<10?'0':'')+mm+' '+ap}
function plural(n,w){return n+' '+w+(n===1?'':'s')}
function isNum(v){return typeof v==='number'&&isFinite(v)}
function pc(x){var v=Math.round(x*1000)/10;return(v%1?v.toFixed(1):v.toFixed(0))+'%'}
// every candle opens where the one before closed, and its wicks cover its body
function relink(cs){for(var i=0;i<cs.length;i++){var c=cs[i];if(i)c.o=cs[i-1].c;c.h=Math.max(c.h,c.o,c.c);c.l=Math.min(c.l,c.o,c.c)}return cs}
// mirror a chart around a price, so one generator serves calls and puts
function flip(cs,p){return cs.map(function(c){return{o:2*p-c.o,c:2*p-c.c,h:2*p-c.l,l:2*p-c.h,v:c.v}})}
function list(a){return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1]}

P.module({
  key:'planning', num:'05', name:'trade planning',
  back:'/options-101/trade-planning/',
  anchor:'write the exit before the entry.',
  blurb:'You build the plan the way the experts do: the reason, the size, the contract and the exit, on a fresh situation every time. Then you do it on your own chart and your own account.',
  sections:[{id:'idea',name:'idea'},{id:'context',name:'context'},{id:'validate',name:'validate'},{id:'style',name:'style'},{id:'execute',name:'execute'}],
  rules:{title:'my rules',lead:'Write the rules you will follow when it is real money: your size limit, how far you chase, and what gets you out.',placeholder:'If ..., then I ...'},
  skills:[

  /* 1 · idea · say why: only what is on her own chart can go in the one-sentence reason */
  {id:'planning-say-why',section:'idea',name:'say why',goal:'Keep only the reasons that come from your own chart.',review:'#idea',
   rule:{t:'The reason for a trade is what your chart shows, said in one plain sentence. Never "because someone said so" or "someone else bought it".',who:'Dominique'},
   gen:function(r,lvl){
     var side=r.pick(['call','put']),up=side==='call',lv=r.num(14,240,.5),n=r.int(2,3),wk=r.int(2,5),rsi=up?r.int(42,56):r.int(46,60),mem=r.int(2,5);
     var good=[
       {id:'level',label:'Price is back at '+usd(lv)+', '+(up?'support':'resistance')+' that has held '+n+' times',s:'the level'},
       {id:'trend',label:(up?'Higher lows':'Lower highs')+' on the daily chart for '+wk+' weeks',s:'the trend'},
       {id:'rsi',label:'RSI is at '+rsi+', in the middle zone, and turning '+(up?'up':'down'),s:'RSI'},
       {id:'vol',label:'Volume is rising on the '+(up?'up':'down')+' candles',s:'volume'},
       {id:'close',label:'The last 4-hour candle closed back '+(up?'above ':'below ')+usd(lv),s:'the candle close'}];
     var bad=[
       {id:'group',label:mem+' members in the chat bought '+side+'s on it this morning',s:'What the chat bought',why:'someone else\u2019s trade'},
       {id:'class',label:'Dominique brought it up in class',s:'A mention in class',why:'"because Dominique said so", which she calls never the right answer'},
       {id:'news',label:'It was all over the news today',s:'The news',why:'buzz, not evidence'},
       {id:'story',label:'She read that the company\u2019s sales are '+(up?'growing fast':'slowing down'),s:'The sales story',why:'an idea with no level on the chart'}];
     if(lvl>=1)bad.push({id:'due',label:'It has '+(up?'fallen':'climbed')+' for two weeks, so it is due for a '+(up?'bounce':'drop'),s:'"It is due"',why:'a hope about what comes next, not something price has done'});
     if(lvl===2)bad.push({id:'tip',label:'A trader she follows online posted the same idea',s:'The online post',why:'someone else\u2019s trade'});
     var total=lvl===0?4:lvl===1?5:6,k=lvl===0?r.int(1,2):lvl===1?r.pick([0,1,2,2,3]):r.pick([0,1,2,3,3]);
     var opts=r.shuffle(r.shuffle(good).slice(0,k).concat(r.shuffle(bad).slice(0,total-k)));
     var isGood={};good.forEach(function(g){isGood[g.id]=g});
     var on=opts.filter(function(o){return isGood[o.id]}).map(function(o){return o.id});
     var firstBad=opts.filter(function(o){return !isGood[o.id]})[0];
     return{ask:'She is writing her one-sentence reason for this trade. Switch on only the lines that can go in it.',
       sub:'A '+side+' idea on a made-up stock. These are her notes.',
       hint:'Ask of each line: can I point to it on my own chart? A level, a trend, RSI, volume, a candle close: yes. What someone else said or did: no.',
       view:{type:'none'},
       input:{type:'multi',options:opts.map(function(o){return{id:o.id,label:o.label}})},
       reveal:{on:on},solution:on,wrong:on.length?opts.map(function(o){return o.id}):[firstBad.id],
       judge:function(a){a=a||[];var ok=a.length===on.length&&on.every(function(x){return a.indexOf(x)>=0});
         var took=opts.filter(function(o){return !isGood[o.id]&&a.indexOf(o.id)>=0})[0],missed=opts.filter(function(o){return isGood[o.id]&&a.indexOf(o.id)<0})[0];
         var base=on.length?'On the chart here: '+list(on.map(function(x){return isGood[x].s}))+'. '+(on.length>1?'Several pieces of evidence together are what make a reason.':'One piece is a start. Dominique looks for several before she calls it a reason.')
           :'None of these lines is on the chart, so she has no reason yet. No reason means no trade idea: she keeps looking.';
         if(ok)return{ok:true,t:base};
         return{ok:false,t:(took?took.s+' is '+took.why+'. ':'')+(missed?'You left out '+missed.s+', and that one is on the chart. ':'')+base}}}},
   real:function(r){return{ask:'Do it for a stock you are watching right now.',
     view:{type:'real',title:'your own one-sentence reason',steps:['Open the chart of one stock on your list.','Say out loud, in one sentence, why it has your attention today.','Count the separate things on the chart that sentence rests on: a level, the trend, RSI, volume, a candle close.','Type the level and the count here.']},
     input:{type:'fields',fields:[{id:'level',label:'the level your idea is built on (stock price)',unit:'$'},{id:'count',label:'separate things on the chart that support it',help:'a level, the trend, RSI, volume, a candle close'},{id:'own',label:'the honesty check',type:'check',text:'I would look at this trade even if nobody else had mentioned the stock'}]},
     solution:{level:48.5,count:3,own:true},wrong:{level:48.5,count:0,own:false},
     judge:function(a){var f={level:isNum(a.level)&&a.level>0,count:isNum(a.count)&&a.count>=2,own:a.own===true},ok=f.level&&f.count&&f.own;
       return{ok:ok,fields:f,t:ok?'A level at '+u2(a.level)+' and '+a.count+' things on the chart behind it. That is a reason you can say plainly. Write the sentence in your trade planner.'
         :!f.own?'If the idea only exists because someone else mentioned it, it is not yours yet. Find the level and the evidence on your own chart first, or keep looking.'
         :!f.count?'One thing on the chart is a start, not a reason. Look for more that agree: the trend, RSI, volume, a candle close. If you cannot find them, keep looking.'
         :'Name the level first. A setup needs a place on the chart.'}}}}},

  /* 2 · context · the news clock: 15 minutes either side of a red folder, on short trades */
  {id:'planning-news-clock',section:'context',name:'the news clock',goal:'Work out how long a red folder keeps you out of a short trade.',review:'#context',
   rule:{t:'On a scalp or a day trade: nothing new in, nothing out, from 15 minutes before a red-folder release to 15 minutes after it.',who:'Dominique'},
   gen:function(r,lvl){
     var k=r.pick(lvl===0?['before','before','after','clearB','clearA']:lvl===1?['before','before','after','after','clearB','clearA','orange']:['before','after','clearB','clearA','orange','double','double','open']);
     var style=r.pick(['scalp','day trade']),side=r.pick(['call','put']);
     var AM=[['consumer confidence',600],['ISM services',600],['job openings (JOLTS)',600]],PM=[['Fed rate decision (FOMC)',840]];
     var pre=r.pick(['CPI','jobs report','PPI','retail sales']),evs=[],R=0,d=0,now=0,wait=0,O=null,ev;
     if(k==='before'||k==='after'||k==='clearB'||k==='clearA'){
       ev=k==='clearB'?PM[0]:r.pick(AM.concat(PM));R=ev[1];evs.push({t:R,name:ev[0],red:true});
       if(k==='before'){d=r.int(1,14);now=R-d;wait=d+15}
       else if(k==='after'){d=r.int(1,12);now=R+d;wait=15-d}
       else if(k==='clearB'){d=r.int(20,110);now=R-d;wait=0}
       else{d=r.int(17,95);now=R+d;wait=0}
       if(lvl>=1&&r.chance(.6))evs.push({t:510,name:pre,red:true})}
     else if(k==='orange'){O=r.pick([['crude oil inventories',630],['new home sales',600],['natural gas storage',630]]);
       evs.push({t:510,name:pre,red:true});evs.push({t:O[1],name:O[0],red:false});now=O[1]+r.pick([-1,1])*r.int(2,12);wait=0}
     else if(k==='double'){evs.push({t:840,name:'Fed rate decision (FOMC)',red:true});evs.push({t:870,name:'Fed chair press conference',red:true});now=r.int(826,882);wait=885-now}
     else{evs.push({t:510,name:pre,red:true});now=570+r.int(1,13);wait=585-now}
     evs.sort(function(a,b){return a.t-b.t});
     var cal={title:'today · USD calendar',rows:evs.map(function(e){return[tm(e.t),e.name+' · '+(e.red?'red folder':'orange folder'),e.red?'dn':'soft']})};
     if(lvl===0)cal.note='Blocked for short trades: '+tm(R-15)+' to '+tm(R+15)+'.';
     var ok1=function(v){return P.near(v,wait,1)};
     return{ask:'She wants to open this '+style+' right now. How many minutes does she wait first?',
       sub:'Type 0 if nothing is in her way.',
       hint:'Only red folders count. Block 15 minutes before and 15 minutes after each one. If the time now is inside a block, she waits until the block ends.',
       view:{type:'facts',cards:[cal,{title:'right now',rows:[['time (Eastern)',tm(now)],['she wants to open','a '+side+' '+style]]}]},
       input:{type:'number',unit:'min',label:'minutes to wait'},
       solution:wait,wrong:(wait>0&&k!=='open')?0:wait+20,
       judge:function(v){
         if(k==='open'){var why='The 8:30 am release is long past, so the calendar is clear. The open is the issue: the first 15 minutes after 9:30 often run one way and then turn around.';
           if(ok1(v))return{ok:true,t:why+' Dominique and Leila have newer traders watch that part, not trade it: '+plural(wait,'minute')+', to about 9:45 am.'};
           if(P.near(v,0,.5))return{ok:true,v:'Sheereen\u2019s way.',t:'Accepted as Sheereen\u2019s approach: she likes the first 15 minutes, once you have experience with the open. Dominique and Leila have newer traders wait until about 9:45 am, '+plural(wait,'minute')+' from now.'};
           return{ok:false,t:why+' Dominique and Leila have newer traders wait until about 9:45 am: '+plural(wait,'minute')+'. Sheereen trades the open herself, so 0 is her answer.'}}
         if(k==='before'){var eb='The '+tm(R)+' release is a red folder, so '+tm(R-15)+' to '+tm(R+15)+' is blocked for short trades. It is '+tm(now)+': '+plural(d,'minute')+' to the release plus 15 after makes '+wait+'.';
           return ok1(v)?{ok:true,t:eb+' If the setup is gone by then, there is no trade.'}
             :{ok:false,t:(P.near(v,d,1)?'That takes her to the release itself, the wildest minute of the day. ':v<wait?'Too soon. ':'')+eb}}
         if(k==='after'){var ea='The number came out '+plural(d,'minute')+' ago, and the 15 minutes after a red folder are blocked too. '+plural(wait,'more minute')+', to '+tm(R+15)+'.';
           return ok1(v)?{ok:true,t:ea}:{ok:false,t:(P.near(v,0,.5)?'Not yet. ':'')+ea}}
         if(k==='clearB')return ok1(v)?{ok:true,t:'The next red folder is at '+tm(R)+', so the block only starts at '+tm(R-15)+'. At '+tm(now)+' the calendar is not in her way. The rule covers exits too, so she plans to be done before '+tm(R-15)+', or thinks about taking her profit ahead of the release.'}
           :{ok:false,t:'Nothing red is within 15 minutes of '+tm(now)+'. The block for the '+tm(R)+' release only starts at '+tm(R-15)+'. The answer is 0, and she plans to be done before that block begins.'};
         if(k==='clearA')return ok1(v)?{ok:true,t:'The '+tm(R)+' release is '+d+' minutes old and its block ended at '+tm(R+15)+'. The calendar is clear. The chart still has to give her the setup.'}
           :{ok:false,t:'The block ended at '+tm(R+15)+', 15 minutes after the release. At '+tm(now)+' the answer is 0.'};
         if(k==='orange')return ok1(v)?{ok:true,t:'The '+tm(O[1])+' item is an orange folder. The 15-minute rule is for red folders, and today\u2019s red one came out at 8:30 am. Nothing to wait for.'}
           :{ok:false,t:'The item at '+tm(O[1])+' is orange, not red. The 15-minute rule is for red folders, and today\u2019s red one came out at 8:30 am. The answer is 0.'};
         var e2='Two red folders, 30 minutes apart. '+tm(840)+' blocks 1:45 to 2:15, and '+tm(870)+' blocks 2:15 to 2:45. The blocks join, so she waits until 2:45 pm: '+plural(wait,'minute')+'.';
         return ok1(v)?{ok:true,t:e2}:{ok:false,t:(now<855&&P.near(v,855-now,1)?'At 2:15 the second block has already started. ':'')+e2}}}},
   real:function(r){return{ask:'Check today\u2019s calendar before your next short trade.',
     view:{type:'real',title:'your own news clock',steps:['Open the economic calendar you use (in class it is Forex Factory) and filter it to USD.','Count the red folders still to come today.','Type the time of the next one here. You get back the window to stay out of.']},
     input:{type:'fields',fields:[{id:'n',label:'red folders still to come today',help:'0 if there are none'},{id:'hh',label:'next one: hour (1 to 12)',optional:true},{id:'mm',label:'next one: minutes',optional:true},{id:'ap',label:'am or pm',type:'choice',options:[{id:'am',label:'am'},{id:'pm',label:'pm'}],optional:true}]},
     solution:{n:1,hh:2,mm:0,ap:'pm'},wrong:{n:2},
     judge:function(a){if(!isNum(a.n)||a.n<0)return{ok:false,fields:{n:false},t:'Type how many red folders are still to come today. 0 is a fine answer.'};
       if(a.n===0)return{ok:true,t:'No red folder left today, so the calendar is clear. That covers planned news only. Unplanned headlines still happen, and the chart still has to give you the setup.'};
       var f={hh:isNum(a.hh)&&a.hh>=1&&a.hh<=12,mm:isNum(a.mm)&&a.mm>=0&&a.mm<=59,ap:a.ap==='am'||a.ap==='pm'};
       if(!(f.hh&&f.mm&&f.ap))return{ok:false,fields:f,t:'Type the time of the next red folder: the hour, the minutes, and am or pm.'};
       var t=(a.hh%12)*60+a.mm+(a.ap==='pm'?720:0);
       return{ok:true,t:'Your window for scalps and day trades: nothing new in and nothing out from '+tm(t-15)+' to '+tm(t+15)+'. If you are holding a profit before that, think about taking it ahead of the release.'}}}}},

  /* 3 · context · earnings ahead: notice the date, then decide on purpose */
  {id:'planning-earnings-ahead',section:'context',name:'earnings ahead',goal:'Notice the earnings date, then decide on purpose.',review:'#context',
   rule:{t:'Check the earnings date before you enter. A report can gap the stock past every level on the chart.',who:'Dominique'},
   gen:function(r,lvl){
     var k=r.pick(['out','out','done','in4','in4','short','short','short']),side=r.pick(['call','put']),N=r.int(5,14),M=0,ago=0,dte,dl,lowDelta=false;
     if(k==='out'){M=2*N+r.int(3,30);dte=r.int(30,45);dl=r.num(.45,.56,.01)}
     else if(k==='done'){ago=r.int(1,4);dte=r.int(30,45);dl=r.num(.45,.56,.01)}
     else if(k==='in4'){M=r.int(2,N-1);dte=r.int(30,45);dl=r.num(.48,.55,.01)}
     else{M=r.int(2,N-1);if(lvl===2&&r.chance(.4)){lowDelta=true;dte=r.int(30,45);dl=r.num(.2,.32,.01)}else{dte=r.int(7,21);dl=r.num(.45,.58,.01)}}
     var inside=k==='in4'||k==='short',dtx=P.delta(side==='put'?-dl:dl);
     var er=k==='done'?['earnings','reported '+plural(ago,'day')+' ago, next in about 3 months']:['next earnings report','in '+M+' days, after the close'];
     if(lvl===0&&inside)er.push('dn');
     var rest=[['she expects the move to take','about '+N+' days'],er,['contract',dte+' days out, delta '+dtx],['red folders today','none']];
     if(lvl>=1)rest=r.shuffle(rest);
     var right=inside?(k==='in4'?['after','through']:['after']):['go'];
     var sol=k==='in4'?r.pick(['after','through']):right[0];
     return{ask:'She is ready to enter today. What does a good plan do?',
       hint:'Find the earnings date and compare it with the time the trade needs. If the report lands inside the trade, entering "as planned" is holding through it by accident.',
       view:{type:'facts',title:'her plan',rows:[['idea','a '+side+' swing, planned on the daily chart']].concat(rest)},
       input:{type:'choice',options:[{id:'go',label:'enter as planned',sub:'nothing on the calendar touches this trade'},{id:'after',label:'wait',sub:'trade it after the report',tone:'wait'},{id:'through',label:'enter and hold through the report',sub:'on purpose, knowing it can gap'}]},
       reveal:{choice:right},solution:sol,wrong:inside?'go':'through',
       judge:function(a){
         if(k==='out')return a==='go'?{ok:true,t:'The report is '+M+' days away and the trade needs about '+N+'. Even at double the time, she is out before it. She writes the date in the plan anyway, so a slow trade does not carry her into it.'}
           :{ok:false,t:'The report is '+M+' days away and the trade needs about '+N+'. It is outside this trade, so there is nothing to wait for and nothing to hold through. She enters as planned and writes the date down.'};
         if(k==='done')return a==='go'?{ok:true,t:'The report came out '+plural(ago,'day')+' ago and the next one is about three months off. Trading after the report is exactly where Sheereen likes to be. Nothing on the calendar touches this trade.'}
           :{ok:false,t:'She looked, and that is the habit. But the report came out '+plural(ago,'day')+' ago and the next is about three months off, so there is no report to wait for or hold through.'};
         var lead='The report lands in '+M+' days, inside the '+N+' days this trade needs. ';
         if(a==='go')return{ok:false,v:'she missed the date.',t:lead+'"As planned" would mean holding through earnings by accident, and a report can gap the stock past her levels. She waits and trades it after, or holds through as a choice she made.'};
         if(a==='after')return{ok:true,t:lead+'Waiting and trading it after the report is Sheereen\u2019s rule, after too many bad outcomes holding through.'+(k==='in4'?' Holding through on purpose would also pass here, because the contract has '+dte+' days and a delta near .50.':'')};
         if(k==='in4')return{ok:true,t:lead+'Holding through is the highest-risk way to trade it, so it has to be a choice. The approach taught for it is Dominique\u2019s: at least four weeks of expiration and a delta near .50. This contract has '+dte+' days and a delta of '+dtx+', so it qualifies. It can still gap against her.'};
         return{ok:false,t:lead+'Holding through is the highest-risk way, and the approach taught for it is at least four weeks of expiration and a delta near .50. This contract has '+(lowDelta?'a delta of '+dtx:'only '+dte+' days')+'. She waits and trades it after the report.'}}}},
   real:function(r){return{ask:'Look up the next earnings date of a stock you are watching.',
     view:{type:'real',title:'your own earnings check',steps:['Open the stock in your broker or on your chart and find the next earnings date.','Count the days from today to that date.','Decide how many days your trade idea needs, and what you will do about the report.']},
     input:{type:'fields',fields:[{id:'e',label:'days until the next earnings report',unit:'days'},{id:'hold',label:'days you expect the trade to take',unit:'days'},{id:'plan',label:'your plan for the report',type:'choice',options:[{id:'before',label:'out before it'},{id:'after',label:'wait, trade after'},{id:'through',label:'hold through, on purpose'}]}]},
     solution:{e:23,hold:8,plan:'before'},wrong:{e:4,hold:10,plan:'before'},
     judge:function(a){if(!(isNum(a.e)&&a.e>=0&&isNum(a.hold)&&a.hold>=0))return{ok:false,t:'Type both day counts as numbers.'};
       if(a.plan==='before'&&a.e<=a.hold)return{ok:false,fields:{plan:false},t:'Your trade needs about '+a.hold+' days and the report is in '+a.e+'. "Out before it" does not fit those two numbers. Wait and trade it after, or hold through as a choice.'};
       return{ok:true,t:a.plan==='before'?'The report is in '+a.e+' days and your trade needs about '+a.hold+'. Write the date in your plan so a slow trade does not carry you into it.'
         :a.plan==='after'?'Waiting for the report is Sheereen\u2019s rule. Set a reminder for the day after, then read the chart fresh.'
         :'Holding through is the highest-risk way, and you are choosing it with your eyes open. The approach taught for it: at least four weeks of expiration and a delta near .50. Size it as money you could lose.'}}}}},

  /* 4 · validate · wrong chart, or a broken plan: judge on the plan's own chart, and on a close */
  {id:'planning-wrong-chart',section:'validate',name:'wrong chart, or broken plan?',goal:'Judge the plan on its own chart, and on a close.',review:'#validate',
   rule:{t:'A swing is judged on the daily and the 4-hour, not on a 3-minute chart. And the plan is broken when a candle closes past the level, not when a wick touches it.',who:'Leila'},
   gen:function(r,lvl){
     var up=lvl===0?true:r.chance(.5),side=up?'call':'put',Lv=P.round(r.num(18,240),.05),u=Lv*r.num(.006,.009),days=r.int(6,15);
     var k=r.pick(lvl===0?['small','closed','closed','wick']:lvl===1?['small','small','closed','closed','wick','scalpClosed','scalpWick']:['small','belowNow','belowNow','closed','wick','scalpClosed','scalpClosed']);
     var scalp=k.indexOf('scalp')===0,fast=k==='small'||k==='belowNow',tf=fast?r.pick(['3 min','5 min','1 min']):scalp?'1 min':'daily',planTf=scalp?'1 min':'daily',cs,mark=null;
     if(fast){
       cs=P.walk(r,{start:Lv+u*7,unit:u,legs:[{to:Lv+u*r.num(8.5,9.5),n:6,noise:.5},{to:Lv+u*r.num(8,9),n:5,noise:.4},{to:Lv+u*(k==='small'?r.num(1.4,2.4):-r.num(.7,1.5)),n:5,noise:.25,vol:[1.4,2]},{by:u*(k==='small'?.3:-.2),n:2,noise:.15}]});
       var sh=0;if(k==='small'){var lo=P.lo(cs);if(lo<Lv+u*.5)sh=Lv+u*.5-lo}else{var lc=cs[cs.length-1].c;if(lc>Lv-u*.4)sh=Lv-u*.4-lc}
       if(sh)cs.forEach(function(c){c.o+=sh;c.c+=sh;c.h+=sh;c.l+=sh});
       mark=11}
     else{
       cs=P.walk(r,{start:Lv+u*3,unit:u,legs:[{to:Lv+u*6,n:4},{to:Lv+u*.9,n:4,noise:.3},{to:Lv+u*5.5,n:4},{to:Lv+u*1,n:4,noise:.3},{to:Lv+u*4,n:3},{to:Lv+u*1.3,n:3,noise:.3}]});
       cs.forEach(function(c){c.c=Math.max(c.c,Lv+u*.35);c.l=Math.max(c.l,Lv+u*.05)});relink(cs);
       var o=cs[cs.length-1].c,cl;
       if(k==='closed'||k==='scalpClosed'){cl=Lv-u*r.num(.6,1.5);cs.push({o:o,c:cl,l:cl-u*r.num(.1,.3),h:o+u*.2,v:1.7})}
       else{cl=Lv+u*r.num(.3,.8);cs.push({o:o,c:cl,l:Lv-u*r.num(.6,1.4),h:o+u*.15,v:1.5})}}
     if(!up)cs=flip(cs,Lv);P.tidy(cs);
     var n=cs.length,T=cs[n-1],px=T.c,ext=up?T.l:T.h,below=up?'below':'above',sig=up?'sell':'buy';
     var right=(k==='closed'||k==='scalpClosed')?'exit':'hold';
     var note=k==='small'?tf+' noise':k==='belowNow'?'daily candle still open':right==='exit'?'closed '+below:'wick only';
     return{ask:'She is in the trade and this chart worries her. Is her plan broken?',
       sub:(scalp?'Her plan: a '+side+' scalp, planned on the 1 min chart. ':'Her plan: a '+side+' swing, planned on the daily chart, expected to take about '+days+' days. ')+'She is wrong if a '+planTf+' candle closes '+below+' '+u2(Lv)+'. '+(fast?'It is the middle of the trading day. She has the '+tf+' chart open, and a '+sig+' signal just printed.':'The last '+tf+' candle just closed.'),
       hint:'Two checks. Is this the chart her plan was built on? And did a candle on that chart close past her level, or only touch it?',
       view:{type:'chart',tf:tf,candles:cs,lines:[{p:Lv,t:'her "wrong" level · '+u2(Lv)}],marks:mark!=null?[{i:mark,at:up?'h':'l',t:sig,tone:sig}]:null,panels:['vol']},
       input:{type:'choice',options:[{id:'exit',label:'yes, get out',sub:'what she wrote down has happened'},{id:'hold',label:'no, stay with the plan',sub:'what she wrote down has not happened'}]},
       reveal:{choice:right,notes:[{i:n-1,at:up?'l':'h',t:note}]},
       solution:right,wrong:right==='exit'?'hold':'exit',
       judge:function(a){var ok=a===right;
         if(k==='small')return ok?{ok:true,t:'This is a '+tf+' chart, and her plan is a swing built on the daily. You cannot see structure at that speed (Leila). Price is at '+u2(px)+', still '+(up?'above':'below')+' her '+u2(Lv)+' level, so nothing she wrote down has happened.'}
           :{ok:false,v:'wrong chart.',t:'A '+tf+' '+sig+' signal is noise to a swing. Her plan is judged on the daily chart, on a close '+below+' '+u2(Lv)+'. Price is at '+u2(px)+', still '+(up?'above':'below')+' it. Nothing she wrote down has happened.'};
         if(k==='belowNow')return ok?{ok:true,t:'Price is '+below+' '+u2(Lv)+' right now, but her plan says a daily candle has to close there, and today\u2019s candle is still open. A move past the level during the day is a touch, not a close (Leila). She checks again at the close. If it closes '+below+' '+u2(Lv)+', the plan is broken and she is out.'}
           :{ok:false,v:'not yet.',t:'Price is at '+u2(px)+', past her level, but on a '+tf+' chart. Her plan says a daily candle has to close '+below+' '+u2(Lv)+', and today\u2019s candle is still open. She checks again at the close, and gets out then if it closed there.'};
         if(right==='exit')return ok?{ok:true,t:'The '+tf+' candle closed at '+u2(px)+', '+below+' '+u2(Lv)+'. That is the chart her plan was built on and the exact thing she wrote down. The plan is broken, so she gets out. She does not move the level or rename the trade.'}
           :{ok:false,t:'The '+tf+' candle closed at '+u2(px)+', '+below+' her '+u2(Lv)+' level, on the chart her plan was built on. That is what she wrote down as being wrong. Staying in now is hope, not the plan.'};
         return ok?{ok:true,t:'Price reached '+u2(ext)+', past her level, but the candle closed at '+u2(px)+', back on the right side of '+u2(Lv)+'. The plan is broken on a close, not on a wick (Leila).'}
           :{ok:false,v:'a wick, not a close.',t:'Price reached '+u2(ext)+' but the candle closed at '+u2(px)+', back on the right side of '+u2(Lv)+'. Her plan says closes. A wick is a touch, so the plan still stands.'}}}},
   real:function(r){return{ask:'Match your chart to your trade.',
     view:{type:'real',title:'the chart that judges your plan',steps:['Take a trade idea you are watching, or a trade you are in.','Name its style: how long should it take to reach the target?','Write the stock price where you are wrong, and which chart you will judge it on.']},
     input:{type:'fields',fields:[{id:'style',label:'the style',type:'choice',options:[{id:'scalp',label:'scalp'},{id:'day',label:'day trade'},{id:'swing',label:'swing'}]},{id:'tf',label:'the chart you judge it on',type:'choice',options:[{id:'m',label:'1 to 15 min'},{id:'h',label:'30 min to 2 hour'},{id:'d',label:'4 hour or daily'},{id:'w',label:'weekly'}]},{id:'level',label:'the stock price where you are wrong',unit:'$'},{id:'close',label:'how you judge it',type:'check',text:'on a candle close past the level, not on a touch'}]},
     solution:{style:'swing',tf:'d',level:48.5,close:true},wrong:{style:'swing',tf:'m',level:48.5,close:true},
     judge:function(a){var fit={scalp:{m:1},day:{m:1,h:1},swing:{h:1,d:1,w:1}};
       var f={tf:!!(fit[a.style]&&fit[a.style][a.tf]),level:isNum(a.level)&&a.level>0,close:a.close===true},ok=f.tf&&f.level&&f.close;
       return{ok:ok,fields:f,t:ok?'Your chart fits your style, and you have one stock price that says you are wrong: a close past '+u2(a.level)+'. Write that line in your plan before you enter.'
         :!f.tf?(a.style==='swing'?'A swing cannot be judged on a chart that fast. Dominique plans swings on the daily and weekly, Leila on the daily and 4-hour, down to the 1-hour for timing.':'A '+(a.style==='day'?'day trade':'scalp')+' is over before a chart that slow prints a candle. Dominique reads the 1-minute for scalps and day trades.')
         :!f.level?'Write the stock price where you are wrong. Without it, there is nothing for the chart to judge.'
         :'Decide now that it takes a candle close past the level. A wick is a touch (Leila).'}}}}},

  /* 5 · validate · it already ran: the trigger is a close, and the chase limit is set before */
  {id:'planning-already-ran',section:'validate',name:'it already ran',goal:'Enter only on the trigger, and only inside your chase limit.',review:'#validate',
   rule:{t:'Decide how far past the planned entry you will still get in before price starts to run. Inside the limit you enter. Past it you let it go.',who:'Leila'},
   gen:function(r,lvl){
     var up=r.chance(.5),side=up?'call':'put',sg=up?1:-1,E=P.round(r.num(18,240),.05),u=E*r.num(.006,.008),tf=r.pick(['1 hour','4 hour','30 min','15 min']);
     var C=E<40?r.pick([.25,.3,.5]):E<120?r.pick([.5,.75,1]):r.pick([1,1.5,2]);
     var k=r.pick(lvl===0?['in','ran','wick']:['in','in','ran','ran','wick','below']);
     var cs=P.walk(r,{start:E-u*3,unit:u,legs:[{to:E-u*.7,n:3,noise:.4},{to:E-u*4,n:3,noise:.4},{to:E-u*.9,n:3,noise:.4},{to:E-u*3.4,n:3,noise:.4},{to:E-u*1.1,n:3,noise:.3}]});
     cs.forEach(function(c){c.c=Math.min(c.c,E-u*.3);c.h=Math.min(c.h,E-u*.1)});relink(cs);
     var last=cs[cs.length-1].c,X,m;
     if(k==='in'){X=P.cents(Math.min(E+Math.max(.03,C*r.num(.2,.85)),E+C-.02));cs.push({o:last,c:X,h:X+u*r.num(.05,.15),l:last-u*.2,v:1.6})}
     else if(k==='ran'){X=P.cents(E+C*r.num(1.25,2.6));m=E+C*r.num(.3,.7);cs.push({o:last,c:m,h:m+u*.2,l:last-u*.2,v:1.7});cs.push({o:m,c:X,h:X+u*.2,l:m-u*.15,v:1.5})}
     else if(k==='wick'){X=P.cents(E-Math.max(.03,u*r.num(.25,.7)));cs.push({o:last,c:X,h:E+Math.max(.04,u*r.num(.5,1.1)),l:last-u*.2,v:1.4})}
     else{X=P.cents(E-Math.max(.05,u*r.num(.5,.9)));cs.push({o:last,c:X,h:Math.min(X+u*.15,E-.03),l:last-u*.25,v:1})}
     if(!up)cs=flip(cs,E);P.tidy(cs);
     var n=cs.length,T=cs[n-1],px=T.c,ext=up?T.h:T.l,maxIn=P.cents(E+sg*C),dist=P.cents(sg*(px-E)),above=up?'above':'below';
     var go=k==='in'?'enter':k==='ran'?'skip':'wait';
     var lines=[{p:E,t:'planned entry · '+u2(E)}];if(lvl===0)lines.push({p:maxIn,t:'chase limit · '+u2(maxIn)});
     return{ask:'She was away from the screen. Can she still take this entry?',
       sub:'Her plan: '+side+'s when a '+tf+' candle closes '+above+' '+u2(E)+'. Chase limit: '+u2(C)+' past the entry. The candle that just closed: '+(up?'high ':'low ')+u2(ext)+', close '+u2(px)+'.',
       hint:'First the limit: the entry '+(up?'plus':'minus')+' her chase amount. Then the candle. Did it close '+above+' the entry? If yes, is that close still inside the limit?',
       view:{type:'chart',tf:tf,candles:cs,lines:lines},
       input:{type:'fields',fields:[{id:'max',label:'the last price she may still enter at',unit:'$',help:'stock price'},{id:'go',label:'what she does now',type:'choice',options:[{id:'enter',label:'enter'},{id:'wait',label:'wait for the trigger'},{id:'skip',label:'let it go'}]}]},
       reveal:{lines:lvl===0?[]:[{p:maxIn,t:'chase limit · '+u2(maxIn)}],notes:[{i:n-1,at:up?'h':'l',t:k==='in'?'inside the limit':k==='ran'?'past the limit':k==='wick'?'wick only':'no trigger yet'}]},
       solution:{max:maxIn,go:go},wrong:{max:P.cents(E-sg*C),go:go==='enter'?'skip':'enter'},
       judge:function(a){var f={max:isNum(a.max)&&P.near(a.max,maxIn,.03),go:a.go===go},ok=f.max&&f.go;
         var t1=(f.max?'':isNum(a.max)&&P.near(a.max,E-sg*C,.03)?'For '+side+'s the chase runs '+(up?'up':'down')+' from the entry. ':isNum(a.max)&&P.near(a.max,C,.03)?'That is the chase amount. The limit is a stock price. ':'')+'Limit: '+u2(E)+(up?' + ':' \u2212 ')+u2(C)+' = '+u2(maxIn)+'. ';
         var t2=k==='in'?'The candle closed at '+u2(px)+', '+above+' the entry and '+u2(dist)+' past it, inside her '+u2(C)+' limit. The trigger hit and the price is still hers, so she enters.'+(a.go==='skip'?' This is what the limit is for.':a.go==='wait'?' The close past the entry was the trigger, and it already happened.':'')
           :k==='ran'?'The close is '+u2(px)+', which is '+u2(dist)+' past the entry, and her limit was '+u2(C)+'. She lets it go. Not chasing a move that ran away is a win, and there is always another setup (Leila).'+(a.go==='enter'?' Getting in here is chasing.':a.go==='wait'?' The trigger already hit, so there is nothing left to wait for on this entry.':'')
           :k==='wick'?'Price reached '+u2(ext)+' but the candle closed at '+u2(px)+', back '+(up?'under':'over')+' '+u2(E)+'. A wick is not a close, so the trigger has not hit. She waits.'
           :'The last close is '+u2(px)+'. Price has not closed '+above+' '+u2(E)+' yet. If the trigger never hits, there is no trade (Leila). She waits.';
         return{ok:ok,fields:f,t:t1+t2}}}},
   real:function(r){return{ask:'Set your own chase limit before price runs.',
     view:{type:'real',title:'your chase limit',steps:['Take a trade idea you are watching and write the planned entry as a stock price.','Decide how far past it you would still get in. There is no universal number. Leila\u2019s example is 75 cents to a dollar.','Type the stock price now, and see what your own rule says.']},
     input:{type:'fields',fields:[{id:'side',label:'the idea',type:'choice',options:[{id:'call',label:'a call'},{id:'put',label:'a put'}]},{id:'entry',label:'planned entry (stock price)',unit:'$'},{id:'chase',label:'how far past it you will still enter',unit:'$'},{id:'now',label:'stock price now',unit:'$'}]},
     solution:{side:'call',entry:50,chase:.75,now:50.4},wrong:{side:'call',entry:50,chase:0,now:50.4},
     judge:function(a){var f={entry:isNum(a.entry)&&a.entry>0,chase:isNum(a.chase)&&a.chase>0&&a.chase<a.entry,now:isNum(a.now)&&a.now>0},ok=f.entry&&f.chase&&f.now;
       if(!ok)return{ok:false,fields:f,t:!f.chase?'Give the chase limit a real number, in dollars of stock price. The point is to decide it now, before you are watching price run away.':'Type the entry and the price now as stock prices.'};
       var sg=a.side==='put'?-1:1,lim=P.cents(a.entry+sg*a.chase),d=sg*(a.now-a.entry);
       return{ok:true,t:'Your limit is '+u2(lim)+'. '+(d<0?'Price has not reached your entry yet, so there is no trigger. If it never hits, there is no trade.':d<=a.chase+1e-9?'Price is '+u2(d)+' past your entry, inside the limit. If your trigger has hit, your rule says you may still enter.':'Price is '+u2(d)+' past your entry and your limit is '+u2(a.chase)+'. Your rule says let this one go. There is always another setup.')}}}}},

  /* 6 · style · expected time: name the style, then buy more time than the move needs */
  {id:'planning-expected-time',section:'style',name:'how much time to buy',goal:'Turn the time you expect into a style and an expiration.',review:'#style',
   rule:{t:'About a month of expiration at least, even on a day trade. And if the move itself needs weeks, double the time you expect.',who:'Dominique, Leila'},
   gen:function(r,lvl){
     var S=[['about 15 minutes','scalp',0],['about 30 minutes','scalp',0],['under an hour','scalp',0],
            ['about 4 hours, out before the close','day',0],['most of today, out before the close','day',0],
            ['about 3 days','swing',3],['about 5 days','swing',5],['about 1 week','swing',7],['about 10 days','swing',10],['about 2 weeks','swing',14],
            ['about 3 weeks','swing',21],['about 4 weeks','swing',28],['about 5 weeks','swing',35],['about 6 weeks','swing',42]];
     var g=r.pick(lvl===0?['short','long','long','fast']:['fast','fast','short','long','long','long']);
     var e=g==='fast'?r.pick(S.slice(0,5)):g==='short'?r.pick(S.slice(5,10)):r.pick(S.slice(10));
     var style=e[1],days=e[2],need=Math.max(30,days*2),side=r.pick(['call','put']),px=r.num(18,240,.01),tgt=P.cents(px*(side==='call'?1:-1)*r.num(.012,.06)+px);
     var wkTxt=days>=14?plural(days/7,'week'):plural(days,'day');
     var rows=[['idea','a '+side+' on a made-up stock at '+u2(px)],['target (stock price)',u2(tgt)],['she expects it to take',e[0]]];
     if(lvl>=1)rows.push(['the cheapest contract on the chain','expires in '+r.int(2,6)+' days']);
     if(lvl===2)rows.push(['she says','"It is cheap, and I only need it for '+(style==='swing'?'a little while':'today')+'."']);
     var names={scalp:'a scalp',day:'a day trade',swing:'a swing'};
     return{ask:'Name the style. Then say the least time to expiration that fits this plan.',
       hint:'Minutes is a scalp, out the same day is a day trade, at least one night is a swing. For the expiration, take the bigger of two numbers: about a month, or double the time she expects.',
       view:{type:'facts',title:'her read of the chart',rows:rows},
       input:{type:'fields',fields:[{id:'style',label:'the style',type:'choice',options:[{id:'scalp',label:'scalp'},{id:'day',label:'day trade'},{id:'swing',label:'swing'}]},{id:'dte',label:'expiration: at least how many days out',unit:'days'}]},
       solution:{style:style,dte:need},wrong:{style:style==='swing'?'scalp':'swing',dte:Math.max(1,Math.round(days/2))},
       judge:function(a){var f={style:a.style===style,dte:isNum(a.dte)&&a.dte>=need-2&&a.dte<=need*2},ok=f.style&&f.dte;
         var t1=f.style?'':'The style is '+names[style]+': '+(style==='scalp'?'in and out within the hour or so':style==='day'?'in and out the same day':'held at least one night')+'. ';
         var t2=style!=='swing'?'Dominique keeps about a month of expiration even on a day trade, so the floor is about 30 days. The time is cheap protection if the move is slower than she thinks.'
           :days*2<=30?'She expects '+wkTxt+'. Leila buys double the time she expects, and Dominique\u2019s floor is about a month. The bigger number wins: about 30 days.'
           :'She expects '+wkTxt+'. Leila buys double the time she expects, because moves take longer than planned: '+plural(days*2/7,'week')+', '+need+' days or more. A month is the floor, not the answer, when the move itself needs '+wkTxt+'.';
         var t3=f.dte?'':isNum(a.dte)&&a.dte>need*2?' More time is never wrong for the plan, it only costs more. The floor here is about '+need+' days.'
           :isNum(a.dte)&&a.dte<=3&&style!=='swing'?' Sheereen uses 0 to 3 days for her own scalps, but that is not taught here as a place to start: the trade has hours to work, not days.'
           :' A contract that short can lose money even when the direction is right.';
         var t4=ok&&style==='swing'?' And a trade that needs '+wkTxt+' gets one look a day, not one every 5 minutes.':'';
         return{ok:ok,fields:f,t:t1+t2+t3+t4}}}},
   real:function(r){return{ask:'Do it for a trade idea you are watching.',
     view:{type:'real',title:'your own time check',steps:['On your chart, decide how many days the move should take to reach your target. Use 0 for a same-day trade.','Open the chain and find the expiration you would pick.','Type both numbers here.']},
     input:{type:'fields',fields:[{id:'days',label:'days you expect the move to take',unit:'days',help:'0 for a same-day trade'},{id:'dte',label:'days to expiration of the contract you would pick',unit:'days'}]},
     solution:{days:10,dte:37},wrong:{days:10,dte:9},
     judge:function(a){if(!(isNum(a.days)&&a.days>=0&&isNum(a.dte)&&a.dte>=0))return{ok:false,t:'Type both as numbers of days.'};
       var need=Math.max(30,a.days*2),ok=a.dte>=need-2;
       return{ok:ok,fields:{dte:ok},t:ok?a.dte+' days of expiration for a move you expect to take '+plural(a.days,'day')+'. That gives the trade room to be slow.'
         :'For a move of '+plural(a.days,'day')+', look for about '+need+' days or more: a month at least (Dominique), and double the time you expect (Leila). Go back to the chain and look further out.'}}}}},

  /* 7 · style · the stalled scalp: the written plan decides, not the mood */
  {id:'planning-stalled-scalp',section:'style',name:'the stalled scalp',goal:'Do what the written plan says, and keep the style you entered with.',review:'#style',
   rule:{t:'Any plan can be right. Changing it in the middle of the trade is where the money goes.',who:'Leila'},
   gen:function(r,lvl){
     var up=r.chance(.5),side=up?'call':'put',sg=up?1:-1,day=r.chance(.3),k=r.pick(['stall','stall','broke','target','early','early','early']);
     var E=r.num(18,240,.01),u=E*r.num(.003,.005),T=P.cents(E+sg*u*r.num(2,3.5)),W=P.cents(E-sg*u*r.num(1.3,2)),tfc=day?r.pick(['5 min','15 min']):r.pick(['1 min','5 min']);
     var limit=r.pick([20,30,45]),mins=0,clock=0,px,chg,says,below=up?'below':'above';
     if(k==='stall'){px=P.cents(E-sg*u*r.num(.1,.6));chg=-r.int(9,22);if(lvl===2&&r.chance(.4)){px=P.cents(E+sg*u*r.num(.1,.3));chg=r.int(1,4)}
       mins=limit+r.int(8,25);clock=r.int(938,955);says=day?'"I will hold it overnight. It can be a swing."':'"I will just swing it. It needs more time."'}
     else if(k==='broke'){px=P.cents(W-sg*u*r.num(.3,1));chg=-r.int(22,40);mins=r.int(5,limit-3);clock=r.int(620,900);says='"It will come back. I can hold it a few days."'}
     else if(k==='target'){px=P.cents(T+sg*u*r.num(0,.4));chg=r.int(18,45);mins=r.int(4,limit-2);clock=r.int(620,900);says='"It is running. I will keep it overnight for more."'}
     else{px=P.cents(E-sg*u*r.num(.2,.9));chg=-(lvl===2?r.int(14,26):r.int(6,14));mins=r.int(3,Math.floor(limit*.5));clock=r.int(630,780);
       says=r.pick(['"It is red. I should get out before it gets worse."','"Maybe I will just hold it as a swing instead."'])}
     var right=k==='early'?'hold':'exit',chgTxt=(chg<0?'down ':'up ')+Math.abs(chg)+'%',name=day?'day trade':'scalp';
     var plan={title:'her written plan',rows:[['style','a '+side+' '+name],['entry','stock at '+u2(E)],['target','stock at '+u2(T)],['wrong if','a '+tfc+' candle closes '+below+' '+u2(W)],['give it',day?'today only, out before the close':limit+' minutes at most']]};
     var nowRows=[[day?'time now (Eastern)':'in the trade for',day?tm(clock):mins+' minutes'],['stock, last '+tfc+' close',u2(px)],['contract',chgTxt,chg<0?'dn':'up'],['she says',says]];
     if(lvl===0){if(k==='stall')nowRows[0].push('dn');if(k==='broke'||k==='target')nowRows[1].push(k==='broke'?'dn':'up')}
     var checks='Her target of '+u2(T)+' has not hit, no candle has closed '+below+' '+u2(W)+', and '+(day?'there are hours left before the close':'she has used '+mins+' of her '+limit+' minutes')+'.';
     return{ask:'She is in the trade. What does she do now?',
       hint:'Read her written plan line by line. Has the target hit? Has a candle closed past her wrong level? Is her time up? One yes means the plan says out. No yes means the plan says stay. A new style is not on the list.',
       view:{type:'facts',cards:[plan,{title:'now',rows:nowRows}]},
       input:{type:'choice',options:[{id:'exit',label:'close the trade',sub:'sell the contract now'},{id:'hold',label:'stay in',sub:'same plan, nothing changes',tone:'wait'},{id:'swing',label:'turn it into a swing',sub:'give it a few days'}]},
       reveal:{choice:right},solution:right,wrong:right==='exit'?'swing':'exit',
       judge:function(a){var ok=a===right;
         if(k==='stall'){var st=day?'Her plan said today only, and it is '+tm(clock)+'. The close is minutes away, so the written exit says close it.':'She gave this scalp '+limit+' minutes and it has had '+mins+'. Her time is up, so the written exit says close it.';
           return ok?{ok:true,t:st+' A '+name+' that stalls does not become a swing: the contract, the size and the chart were all chosen for '+(day?'a trade that ends today':'a quick move')+'.'}
             :a==='swing'?{ok:false,v:'that is the switch.',t:'This is the switch that costs money (Leila): in as a '+name+', it stalls, and hope renames it a swing. '+st+' If a swing setup shows up later, it gets its own plan.'}
             :{ok:false,t:'No level has hit, but her plan also set a clock. '+st}}
         if(k==='broke')return ok?{ok:true,t:'A '+tfc+' candle closed at '+u2(px)+', '+below+' her '+u2(W)+' level. That is the line she wrote for being wrong, so she is out. "A few days" would be a new trade made on hope.'}
           :{ok:false,t:'A '+tfc+' candle closed at '+u2(px)+', '+below+' her '+u2(W)+' level. She wrote that line herself, before her money was in. The plan says out'+(a==='swing'?', and a broken '+name+' is not a swing.':'.')};
         if(k==='target')return ok?{ok:true,t:'The stock is at '+u2(px)+' and her target was '+u2(T)+'. Take the win you planned for (Dominique). Keeping a '+name+' overnight for more is a different trade, and it has no plan.'}
           :{ok:false,t:'The stock is at '+u2(px)+' and her target was '+u2(T)+'. The plan has done its job: take the win you planned for (Dominique). Holding a '+name+' overnight for more is a different trade with no plan behind it.'};
         return ok?{ok:true,t:checks+' Nothing she wrote has happened, so the plan says stay. The contract being '+chgTxt.replace('down ','')+' red is not on her list: her exits are stock levels.'}
           :a==='exit'?{ok:false,v:'the plan says stay.',t:'The red number is loud, but it is not in her plan. '+checks+(day?' Selling at the first dip with hours left hands money to the market (Dominique).':' She stays with what she wrote.')}
           :{ok:false,v:'that is the switch.',t:'A new style in the middle of a trade is not a plan. '+checks+' She stays in as the '+name+' she wrote down.'}}}},
   real:function(r){return{ask:'Write the exit of your next short trade before you are in it.',
     view:{type:'real',title:'your own written exit',steps:['Take a short-term idea you are watching. Do not place it.','Write three lines: the target, the stock price where you are wrong, and how many minutes you will give it.','Type them here with the stock price now.']},
     input:{type:'fields',fields:[{id:'side',label:'the idea',type:'choice',options:[{id:'call',label:'a call'},{id:'put',label:'a put'}]},{id:'now',label:'stock price now',unit:'$'},{id:'target',label:'target (stock price)',unit:'$'},{id:'wrong',label:'wrong if a candle closes past (stock price)',unit:'$'},{id:'mins',label:'minutes you give it',unit:'min'}]},
     solution:{side:'call',now:50,target:50.6,wrong:49.7,mins:30},wrong:{side:'call',now:50,target:49.5,wrong:50.4,mins:30},
     judge:function(a){var sg=a.side==='put'?-1:1,num=isNum(a.now)&&isNum(a.target)&&isNum(a.wrong);
       var f={target:num&&sg*(a.target-a.now)>0,wrong:num&&sg*(a.now-a.wrong)>0,mins:isNum(a.mins)&&a.mins>0},ok=f.target&&f.wrong&&f.mins;
       return{ok:ok,fields:f,t:ok?'Target '+u2(a.target)+', wrong at '+u2(a.wrong)+', '+a.mins+' minutes. '+(a.mins>390?'That is longer than one session, so this is a swing. Name it that now, and pick the contract and the chart for a swing.':a.mins>120?'By Dominique\u2019s definition that is a day trade, not a scalp: a scalp is out within an hour or a couple of hours at most.':'That is a scalp with an exit you can follow.')+' Whatever happens, these three lines decide, not the mood.'
         :!f.mins?'Give it a number of minutes. A stalled trade with no clock is how a scalp becomes a hope.'
         :'For a '+(sg>0?'call':'put')+' the target is '+(sg>0?'above':'below')+' the price now and the wrong level is '+(sg>0?'below':'above')+' it. Check which is which.'}}}}},

  /* 8 · execute · size it: the limit first, then the contracts, or skip */
  {id:'planning-size-it',section:'execute',name:'size it',goal:'Set the dollar limit first, then count the contracts, or skip.',review:'#execute',
   rule:{t:'3 to 5% of the account per trade, 10% at the very most, and only an account of $1,000 or less stretches past 5%. Leila caps the loss instead: 1 to 2% of the account per trade.',who:'Dominique, Leila'},
   gen:function(r,lvl){
     var k=r.pick(lvl===0?['one','one','many','skip','stretch']:['one','two','many','skip','gray','gray','stretch']);
     var A=k==='stretch'?r.pick([600,800,1000]):k==='gray'?r.pick([1500,2400,3200,5000,8000,12000]):k==='many'?r.pick([2400,3200,5000,8000,12000,15000,25000]):r.pick([600,800,1000,1500,2400,3200,5000,8000,12000,15000]);
     var fr=k==='one'?r.num(.027,.048):k==='two'?r.num(.018,.024):k==='many'?r.num(.004,.0155):k==='skip'?r.num(.11,.3):r.num(.056,.095);
     var prem=Math.max(.05,P.cents(A*fr/100)),cost=P.cents(prem*100),small=A<=1000,c5=A*.05,c10=A*.1,share=cost/A;
     var n5=Math.floor(c5/cost+1e-9),nmax=n5>=1?n5:(small&&cost<=c10+1e-9?1:0),tol=Math.max(1,A*.001);
     var rows=[['account',usd(A)],['contract ask',u2(prem)+' per share']];
     if(lvl===0)rows.push(['5% of the account',usd(c5)]);
     var flavor=lvl===2?r.pick(['She is very sure about this one.','Her last two trades lost and she wants to win it back.','A friend bought 10 of these.']):'';
     return{ask:'How big can this trade be? Her dollar limit, then how many contracts.',
       sub:(flavor?flavor+' ':'')+'Type 0 contracts if the answer is to skip it.',
       hint:'The limit comes first: 3 to 5% of the account. One contract costs the ask times 100. If one contract is over the limit, the answer is 0. Only an account of $1,000 or less may stretch to 10%, and only to get a single contract.',
       view:{type:'facts',title:'the trade',rows:rows},
       input:{type:'fields',fields:[{id:'limit',label:'her limit for this trade',unit:'$'},{id:'n',label:'contracts',help:'0 = skip it, or find a cheaper contract'}]},
       solution:{limit:c5,n:nmax?1:0},wrong:{limit:A*.25,n:nmax+2},
       judge:function(a){var lim=a.limit,n=a.n,whole=isNum(n)&&n>=0&&n===Math.round(n);
         var fl=isNum(lim)&&lim>=A*.01-tol&&lim<=(small?c10:c5)+tol;
         var fn=whole&&(nmax===0?n===0:(n>=1&&n<=nmax)||(n===0&&fl&&cost>lim+tol));
         var t='3 to 5% of '+usd(A)+' is '+usd(A*.03)+' to '+usd(c5)+'. One contract is '+u2(prem)+' × 100 = '+usd(cost)+', which is '+pc(share)+' of the account. ';
         if(!fl&&isNum(lim))t=(lim>c5+tol&&!small?'Her limit is too high: 10% is the outer wall, and the stretch past 5% is only for accounts of $1,000 or less. ':lim>c10+tol?'Her limit is too high: 10% is the outer wall. ':'Her limit is lower than it needs to be. ')+t;
         else if(fl&&lim<=A*.022)t='Your '+usd(lim)+' is Leila\u2019s kind of number: she caps the loss at 1 to 2% per trade. Dominique caps the premium paid. Both are taught. '+t;
         if(nmax===0)t+=(share<=.1?'That is over 5%, and the stretch to 10% is only for accounts of $1,000 or less. ':'That is over even the 10% wall. ')+'The answer is 0: skip it or find a cheaper contract. Never stretch the size to make a trade fit.';
         else if(n5===0)t+='That is over 5%, but an account of $1,000 or less may stretch to 10% ('+usd(c10)+') to get a single contract in place. So 1, and no more.';
         else t+=(nmax===1?'One fits and two do not.':'Up to '+nmax+' fit inside '+usd(c5)+'.')+' Dominique: one contract until getting in and out is second nature.'+(nmax>=3?' Sheereen buys at least three so she can sell along the way, and Leila sizes for three.':'');
         if(!fn&&whole&&n>nmax&&nmax>0)t+=' Your '+n+' would cost '+usd(n*cost)+', '+pc(n*cost/A)+' of the account.';
         if(!fn&&whole&&n===0&&nmax>0)t+=' One fits, so there is no need to skip it for size.';
         return{ok:fl&&fn,fields:{limit:fl,n:fn},t:t}}}},
   real:function(r){return{ask:'Do it on your own account.',
     view:{type:'real',title:'your own size limit',steps:['Open your broker and find your account value.','Decide your limit for one trade: 3 to 5% of it.','Find a contract you are watching and read its ask. Do not buy it.','Type the numbers here.']},
     input:{type:'fields',fields:[{id:'acct',label:'account value',unit:'$'},{id:'limit',label:'your limit for one trade',unit:'$'},{id:'prem',label:'ask of the contract, per share',unit:'$'},{id:'n',label:'contracts that fit',help:'0 = skip it'}]},
     solution:{acct:2000,limit:100,prem:.85,n:1},wrong:{acct:2000,limit:1000,prem:.85,n:5},
     judge:function(a){if(!(isNum(a.acct)&&a.acct>0&&isNum(a.limit)&&isNum(a.prem)&&a.prem>0&&isNum(a.n)&&a.n>=0))return{ok:false,t:'Type all four as numbers.'};
       var small=a.acct<=1000,tol=Math.max(1,a.acct*.002),c5=a.acct*.05,c10=a.acct*.1,cost=a.prem*100*a.n;
       var fl=a.limit>=a.acct*.01-tol&&a.limit<=(small?c10:c5)+tol,fn=a.n===0||cost<=c5+tol||(small&&a.n===1&&cost<=c10+tol);
       return{ok:fl&&fn,fields:{limit:fl,n:fn},t:fl&&fn?(a.n===0?'Your limit is '+usd(a.limit)+' and you are passing on this contract. Skipping for size is a decision, and a good one.':plural(a.n,'contract')+' at '+u2(a.prem)+' is '+usd(cost)+', '+pc(cost/a.acct)+' of your account. That fits. It is also the most this trade can lose, so ask Dominique\u2019s question: is this money I can lose?')
         :!fl?'3 to 5% of '+usd(a.acct)+' is '+usd(a.acct*.03)+' to '+usd(c5)+(small?', and an account of $1,000 or less may stretch to '+usd(c10)+' for a single contract.':'. 10% is the outer wall, and the stretch past 5% is only for accounts of $1,000 or less.')
         :plural(a.n,'contract')+' at '+u2(a.prem)+' is '+usd(cost)+', '+pc(cost/a.acct)+' of your account. That is over the limit. Fewer contracts, a cheaper contract, or skip it.'}}}}},

  /* 9 · execute · pick the contract for the plan: time, delta, theta, cost */
  {id:'planning-pick-contract',section:'execute',name:'pick the contract for the plan',goal:'Find the contract that fits the time, the delta, the theta and the limit.',review:'#execute',
   rule:{t:'About a month or more, and double the time you expect. Delta near .50, in a .40 to .60 range. Theta no more than half of delta.',who:'Dominique, Leila'},
   gen:function(r,lvl){
     var side=r.pick(['call','put']),k=r.pick(lvl===0?['time','time','theta']:['time','theta','plan','plan']);
     var build=function(q,k){
       var spot,iv,dtes,need=28,exp;
       if(k==='theta'){spot=q.num(180,320,.01);iv=q.num(.55,.8);dtes=[q.int(7,12),q.int(29,34),q.int(58,66),q.int(88,96)];exp=q.pick(['about 3 days','about 1 week','about 10 days'])}
       else if(k==='plan'){spot=q.num(16,260,.01);iv=q.num(.26,.4);var wks=q.pick([3,4]);need=wks*14;dtes=[q.int(8,13),q.int(30,37),need+q.int(1,9),need+q.int(20,35)];exp='about '+wks+' weeks'}
       else{spot=q.num(16,260,.01);iv=q.num(.26,.4);dtes=[q.int(2,5),q.int(8,13),q.int(19,24)];dtes.splice(q.int(0,2),1);dtes.push(q.int(30,38),q.int(44,60));exp=q.pick(['about 3 days','about 1 week','about 10 days','about 2 weeks'])}
       var exps=dtes.map(function(d){var rows=P.chain(q,{spot:spot,dte:d,side:side,iv:iv,n:4});rows.forEach(function(x){x.theta=+x.theta.toFixed(2)});return{dte:d,label:d+' days',rows:rows}});
       var thOk=function(x){return Math.abs(x.theta)<=Math.abs(x.delta)*.5+1e-9},inBand=function(x){var d=Math.abs(x.delta);return d>=.4-1e-9&&d<=.6+1e-9};
       var best=null,bestAt=null;exps.forEach(function(x,e){if(best||x.dte<need)return;x.rows.forEach(function(q2,i){if(inBand(q2)&&thOk(q2)&&(!best||Math.abs(Math.abs(q2.delta)-.5)<Math.abs(Math.abs(best.delta)-.5))){best=q2;bestAt={e:e,i:i}}})});
       if(!best||exps[0].dte>=28)return null;
       if(k==='theta'&&!exps.some(function(x){return x.dte>=28&&x.dte<=40&&x.rows.some(function(q2){return inBand(q2)&&!thOk(q2)})}))return null;
       var budget=Math.ceil(best.ask*100*q.num(1.1,1.5)/10)*10;
       var why=function(e,i){var x=exps[e],c=x.rows[i];return x.dte<28?'short':x.dte<need?'plan':Math.abs(c.delta)<.4-1e-9?'delta':!thOk(c)?'theta':c.ask*100>budget+1e-9?'cost':''};
       var good=[];exps.forEach(function(x,e){x.rows.forEach(function(c,i){if(!why(e,i))good.push({e:e,i:i})})});
       if(!good.length)return null;
       return{ask:'Pick the contract that fits this plan.',
         sub:'The plan: '+side+'s, and she expects the move to take '+exp+'. Her limit for this trade is '+usd(budget)+'. The chain opened on the nearest date.',
         hint:'Time first: about a month or more, and at least double the time she expects. Then a delta of .40 to .60. Then check that theta is no more than half of delta, and that the ask times 100 is inside her limit.',
         view:{type:'chain',spot:spot,side:side,exps:exps,open:0},
         input:{type:'row'},reveal:{rows:good},
         solution:bestAt,wrong:{e:0,i:0},
         judge:function(a){var x=exps[a.e],c=x&&x.rows[a.i];if(!c)return{ok:false,t:'Tap a contract on the chain.'};
           var w=why(a.e,a.i),d=P.delta(c.delta),th=Math.abs(c.theta).toFixed(2).replace(/^0/,''),ct=usd(P.cents(c.ask*100));
           if(!w)return{ok:true,t:x.dte+' days out, delta '+d+', theta '+th+' (half of delta or less), and '+ct+' is inside her '+usd(budget)+' limit.'+(Math.abs(c.delta)>.6?' A delta above .60 is Sheereen\u2019s way: as high as you can afford. Dominique\u2019s default is near .50.':'')};
           return{ok:false,t:w==='short'?'That contract expires in '+x.dte+' days. Dominique keeps about a month even on a day trade: a short contract can lose on a correct direction. Start with the date, then choose the strike.'
             :w==='plan'?'She expects the move to take '+exp+'. Leila buys double the time she expects: '+need+' days or more. '+x.dte+' days is past the one-month floor but not enough for this plan.'
             :w==='delta'?'That delta is '+d+'. Dominique looks near .50, in a .40 to .60 range, and goes lower only when the budget forces it. Here a contract in the range fits her limit.'
             :w==='theta'?'Delta '+d+' with theta '+th+': theta is more than half of delta, so a flat day takes back most of what a good day gives. Dominique\u2019s limit is half. Look further out, where theta is smaller.'
             :'The time and the Greeks fit, but the ask times 100 is '+ct+', over her '+usd(budget)+' limit. The size was decided first. The contract has to fit it, not the other way round.'}}}};
     return P.until(r,function(q){return build(q,k)},60)||P.until(r,function(q){return build(q,'time')},200)},
   real:function(r){return{ask:'Find one on your own chain. Do not buy it.',
     view:{type:'real',title:'a contract that fits the rules',steps:['Open the options chain of a stock on your list.','Choose an expiration about a month or more out.','Find the strike with a delta closest to .50 and read its theta.','Type the three numbers here.']},
     input:{type:'fields',fields:[{id:'dte',label:'days to expiration',unit:'days'},{id:'delta',label:'delta',help:'as shown, for example .52'},{id:'theta',label:'theta',help:'as shown, the minus sign does not matter'}]},
     solution:{dte:37,delta:.52,theta:-.06},wrong:{dte:9,delta:.52,theta:-.3},
     judge:function(a){if(!(isNum(a.dte)&&isNum(a.delta)&&isNum(a.theta)))return{ok:false,t:'Type all three numbers.'};
       var d=Math.abs(a.delta);if(d>1)d=d/100;var th=Math.abs(a.theta),f={dte:a.dte>=28,delta:d>=.4-1e-9&&d<=1,theta:th<=d*.5+1e-9},ok=f.dte&&f.delta&&f.theta;
       return{ok:ok,fields:f,t:ok?a.dte+' days, delta '+P.delta(d)+', theta '+P.delta(th)+'. Time, delta and theta all fit.'+(d>.6?' A delta above .60 is Sheereen\u2019s way: as high as you can afford. Dominique\u2019s default is near .50.':'')+' Check the ask times 100 against your size limit before it goes in a plan.'
         :!f.dte?a.dte+' days is too short. Look about a month or more out (Dominique), and double the time you expect the move to take (Leila).'
         :!f.delta?'A delta of '+P.delta(d)+' is far from the money. Look near .50, in a .40 to .60 range, and go lower only if your budget forces it.'
         :'Theta '+P.delta(th)+' is more than half of delta '+P.delta(d)+'. Look at a later expiration, where theta is smaller.'}}}}},

  /* 10 · execute · write the exit first: entry, stop, first target and chase limit, all as stock prices */
  {id:'planning-write-exit',section:'execute',name:'write the exit first',goal:'Write entry, stop, first target and chase limit as stock prices.',review:'#execute',
   rule:{t:'Entry, stop, target and chase limit are written before the order, and all four are stock prices. The stop is the other end of the trigger candle.',who:'Leila'},
   gen:function(r,lvl){
     var up=r.chance(.5),side=up?'call':'put',sg=up?1:-1,hi=P.round(r.num(18,240),.05),u=hi*r.num(.006,.009),lo=hi-u*r.num(4,5.5),tf=r.pick(['4 hour','1 hour','30 min']);
     var cs=P.walk(r,{start:lo+u*1.5,unit:u,legs:[{to:hi-u*.5,n:3,noise:.4},{to:lo+u*.6,n:3,noise:.4},{to:hi-u*.4,n:3,noise:.4},{to:lo+u*.8,n:3,noise:.4},{to:hi-u*.6,n:2,noise:.3}]});
     cs.forEach(function(c){c.c=Math.min(c.c,hi-u*.15);c.h=Math.min(c.h,hi-u*.03);c.l=Math.max(c.l,lo-u*.3)});relink(cs);
     var brk=P.walk(r,{start:cs[cs.length-1].c,unit:u,legs:[{to:hi+u*r.num(1.4,1.9),n:2,noise:.2,vol:[1.3,1.8]},{to:hi+u*r.num(.2,.35),n:2,noise:.15}]});
     brk.forEach(function(c,i){if(i>=2)c.l=Math.max(c.l,hi-u*.12)});
     var o=brk[brk.length-1].c,tc=o+u*r.num(1,1.5);
     var all=cs.concat(brk,[{o:o,c:tc,h:tc+u*r.num(.1,.3),l:o-u*r.num(.05,.18),v:r.num(1.2,1.6)}]);
     if(!up)all=flip(all,hi);P.tidy(all);
     var n=all.length,T=all[n-1],entry=up?T.h:T.l,stop=up?T.l:T.h;
     var tps=[r.num(2.2,3.2),r.num(4.6,6),r.num(8,10)].map(function(m){return P.cents(entry+sg*u*m)});
     var ch=Math.max(.05,P.round(Math.min(u*r.num(.8,1.6),Math.abs(tps[0]-entry)*.6),.05)),maxIn=P.cents(entry+sg*ch);
     var step=P.strikeStep(entry),K=P.round(entry,step);if(Math.abs(K-entry)<.1)K=P.round(K+step,step);
     var prem=Math.max(.05,P.cents(P.opt(side,T.c,K,35,.34).p));
     var lines=lvl===0?tps.map(function(p,i){return{p:p,t:'TP'+(i+1)+' · '+u2(p)}}):r.shuffle(tps).map(function(p){return{p:p,t:'take profit · '+u2(p)}});
     var zone=up?{lo:P.cents(lo),hi:hi,t:'the range'}:{lo:hi,hi:P.cents(2*hi-lo),t:'the range'};
     var far=up?'high':'low',near=up?'low':'high';
     return{ask:'Write the exit before the entry. Fill in her plan as stock prices.',
       sub:lvl<2?'She wants '+side+'s. Price broke out of the range, came back to it and held. The trigger candle is marked: high '+u2(T.h)+', low '+u2(T.l)+'. Her chase rule: up to '+u2(ch)+' past the entry.'
         :'She wants '+side+'s on the '+usd(K)+' strike, priced at '+u2(prem)+'. Trigger candle: open '+u2(T.o)+', high '+u2(T.h)+', low '+u2(T.l)+', close '+u2(T.c)+'. Her chase rule: up to '+u2(ch)+' past the entry.',
       hint:'For '+side+'s she gets in when price breaks the trigger candle\u2019s '+far+'. She is wrong at the other end of that same candle. The first target is the nearest take-profit level. The chase limit is the entry '+(up?'plus':'minus')+' her chase amount.',
       view:{type:'chart',tf:tf,candles:all,lines:lines,zones:[zone],marks:[{i:n-1,at:up?'l':'h',t:'trigger'}]},
       input:{type:'fields',style:'ticket',title:'her plan · stock prices',fields:[{id:'entry',label:'entry',unit:'$'},{id:'stop',label:'wrong at (stop)',unit:'$'},{id:'target',label:'first target',unit:'$'},{id:'chase',label:'do not enter past',unit:'$'}]},
       reveal:{lines:[{p:entry,t:'entry'},{p:stop,t:'stop'},{p:maxIn}]},
       solution:{entry:entry,stop:stop,target:tps[0],chase:maxIn},wrong:{entry:stop,stop:entry,target:tps[2],chase:entry},
       judge:function(a){var tol=.03,eq=function(v,p){return isNum(v)&&P.near(v,p,tol)};
         var f={entry:eq(a.entry,entry),stop:eq(a.stop,stop),target:eq(a.target,tps[0]),chase:eq(a.chase,maxIn)},ok=f.entry&&f.stop&&f.target&&f.chase,lead='';
         if(!ok){
           if(eq(a.entry,K)||eq(a.entry,prem)||eq(a.target,prem)||eq(a.stop,prem))lead='That is the contract talking: its strike or its premium. Every line of the plan is a stock price. ';
           else if(eq(a.entry,stop)&&eq(a.stop,entry))lead='You have the two ends of the candle the wrong way round for '+side+'s. ';
           else if(eq(a.target,tps[1])||eq(a.target,tps[2]))lead='That target is a reach. The first one is the nearest level. ';
           else if(eq(a.chase,ch))lead='That is the chase amount. The limit is a stock price. ';
           else if(eq(a.chase,entry-sg*ch))lead='For '+side+'s the chase runs '+(up?'up':'down')+' from the entry. '}
         return{ok:ok,fields:f,t:lead+(up?'Calls':'Puts')+': in when price breaks the trigger candle\u2019s '+far+', '+u2(entry)+'. Wrong at the other end of that candle, the '+near+', '+u2(stop)+'. First target: the nearest level, '+u2(tps[0])+' (the first one is the likely one, the second a reach). Chase limit: '+u2(entry)+(up?' + ':' \u2212 ')+u2(ch)+' = '+u2(maxIn)+'.'}}}},
   real:function(r){return{ask:'Write a full plan for a trade idea you are watching. Do not place it.',
     view:{type:'real',title:'your plan, in stock prices',steps:['Open the chart of the idea and find your trigger candle.','Write the entry, the stop at the other end of that candle, the first target, and how far you would chase.','Type all four as stock prices, not option prices.']},
     input:{type:'fields',style:'ticket',title:'your plan · stock prices',fields:[{id:'side',label:'the idea',type:'choice',options:[{id:'call',label:'a call'},{id:'put',label:'a put'}]},{id:'entry',label:'entry',unit:'$'},{id:'stop',label:'wrong at (stop)',unit:'$'},{id:'target',label:'first target',unit:'$'},{id:'chase',label:'do not enter past',unit:'$'}]},
     solution:{side:'call',entry:50,stop:49.2,target:52.5,chase:50.75},wrong:{side:'call',entry:50,stop:51,target:49,chase:50.75},
     judge:function(a){var sg=a.side==='put'?-1:1,num=isNum(a.entry)&&isNum(a.stop)&&isNum(a.target)&&isNum(a.chase),up=sg>0;
       var f={stop:num&&sg*(a.entry-a.stop)>0,target:num&&sg*(a.target-a.entry)>0,chase:num&&sg*(a.chase-a.entry)>0&&sg*(a.target-a.chase)>0},ok=f.stop&&f.target&&f.chase;
       return{ok:ok,fields:f,t:ok?'In at '+u2(a.entry)+', wrong at '+u2(a.stop)+', first target '+u2(a.target)+', no entry past '+u2(a.chase)+'. The four lines agree with each other. Copy them into your trade planner, then turn the target into a sell price for the contract.'
         :!f.stop?'For a '+(up?'call':'put')+' the stop sits '+(up?'below':'above')+' the entry: it is the other end of the trigger candle.'
         :!f.target?'For a '+(up?'call':'put')+' the first target sits '+(up?'above':'below')+' the entry.'
         :'The chase limit sits between the entry and the first target: a little past the entry, and well before the target.'}}}}},

  /* 11 · execute · from stock target to the contract's sell price */
  {id:'planning-sell-price',section:'execute',name:'the sell price on the contract',goal:'Turn a stock target into the price you type on the sell order.',review:'#execute',
   rule:{t:'Name the exit before you buy, and enter it the minute the order fills. The target is a stock price. The order needs the contract\u2019s price.',who:'Dominique'},
   gen:function(r,lvl){
     var side=r.pick(['call','put']),up=side==='call',sg=up?1:-1,S=r.num(20,300,.01),iv=r.num(.28,.42),dte=r.int(30,45),step=P.strikeStep(S),K=P.round(P.round(S,step)+r.pick([-1,0,0,1])*step,step);
     var q=P.opt(side,S,K,dte,iv),prem=Math.max(.1,P.cents(q.p)),dl=+Math.abs(q.d).toFixed(2),flat=lvl>0&&r.chance(.25),nC=r.int(2,5);
     var move=P.cents(S*r.num(.02,.05)),T=P.cents(S+sg*move),gain=P.cents(move*dl),est=P.cents(prem+gain),sim=Math.max(est,P.opt(side,T,K,dte,iv).p),g20=P.cents(prem*.2),f20=P.cents(prem+g20);
     var rows=[['contract',usd(K)+' '+side+' · '+dte+' days'],['she paid',u2(prem)+' per share'],['delta',P.delta(up?dl:-dl)],['stock now',u2(S)]];
     if(flat)rows.push(['her exit plan','a flat 20% on the contract']);else rows.push(['her target (stock price)',u2(T)]);
     if(lvl===2){rows.splice(2,0,['contracts',String(nC)],['total paid',usd(P.cents(prem*100*nC))])}
     var lo=flat?f20-Math.max(.03,f20*.03):est-Math.max(.03,est*.03),hi=flat?f20+Math.max(.03,f20*.03):sim+Math.max(.03,sim*.03);
     return{ask:'Her order just filled. What sell price does she type for the contract?',
       sub:flat?'Today she uses the simple plan Leila started with: take 20%.':'No simulator at hand. Work it out with delta.',
       hint:flat?'20% on top of what she paid. If she paid $1.00, the sell order goes in at $1.20.':'How far does the stock have to travel to the target? Multiply that by delta. Add it to what she paid.',
       view:{type:'facts',title:'her position',rows:rows},
       input:{type:'number',unit:'$',label:'sell limit, per share',help:'the price of the contract, not the stock'},
       solution:flat?f20:est,wrong:flat?g20:T,
       judge:function(v){var ok=v>=lo-1e-9&&v<=hi+1e-9,nr=function(p,t){return P.near(v,p,Math.max(.03,p*(t||.03)))};
         if(flat){var e20='20% of '+u2(prem)+' is '+u2(g20)+'. '+u2(prem)+' + '+u2(g20)+' = '+u2(f20)+'. That is the limit on her sell order.';
           return ok?{ok:true,t:e20+' A flat percentage is the simplest exit there is. Leila used it when she was starting.'}
             :{ok:false,t:(nr(g20)?'That is only the gain. Add it to what she paid. ':nr(f20*100)||nr(f20*100*nC)?'That is a dollar total. The limit is typed per share, like the premium. ':nr(S*1.2)||nr(S)?'That is from the stock price. The 20% is on the contract. ':'')+e20}}
         var ex='The stock has '+u2(move)+' to travel, from '+u2(S)+' to '+u2(T)+'. '+u2(move)+' × '+P.delta(dl)+' = about '+u2(gain)+'. Add what she paid: '+u2(prem)+' + '+u2(gain)+' = about '+u2(est)+'.';
         return ok?{ok:true,t:ex+' A broker\u2019s simulator does this same math for you (Dominique), and may show a little more.'}
           :{ok:false,t:(nr(T,.01)?'That is the stock target. The sell order needs the contract\u2019s price. ':nr(prem+move)?'You added the whole move. The contract gains about delta times the move. ':nr(gain)?'That is only the gain. Add it to what she paid. ':nr(est*100)||nr(est*100*nC)?'That is a dollar total. The limit is typed per share, like the premium. ':'')+ex}}}},
   real:function(r){return{ask:'Do it for a contract you own or are watching.',
     view:{type:'real',title:'your own sell price',steps:['Take your stock target from your chart.','Read the contract\u2019s price now and its delta. Use your broker\u2019s simulator if it has one, or the Options Calculator in the Hub.','Type the sell price you would set. Do not place an order for this.']},
     input:{type:'fields',fields:[{id:'now',label:'stock price now',unit:'$'},{id:'target',label:'your target (stock price)',unit:'$'},{id:'paid',label:'contract price now, per share',unit:'$'},{id:'delta',label:'delta',help:'as shown, for example .52'},{id:'sell',label:'your sell limit, per share',unit:'$'}]},
     solution:{now:50,target:53,paid:2,delta:.5,sell:3.5},wrong:{now:50,target:53,paid:2,delta:.5,sell:53},
     judge:function(a){if(!(isNum(a.now)&&isNum(a.target)&&isNum(a.paid)&&a.paid>0&&isNum(a.delta)&&isNum(a.sell)))return{ok:false,t:'Type all five numbers.'};
       var d=Math.abs(a.delta);if(d>1)d=d/100;var move=Math.abs(a.target-a.now),est=a.paid+move*d,ok=a.sell>=est*.85&&a.sell<=est*1.4&&a.sell>a.paid;
       return{ok:ok,fields:{sell:ok},t:ok?'By hand: '+u2(move)+' of stock move × '+P.delta(d)+' = about '+u2(move*d)+', plus '+u2(a.paid)+' is about '+u2(est)+'. Your '+u2(a.sell)+' agrees with that. That is the limit for the sell order, entered the minute the buy fills.'
         :'By hand: '+u2(move)+' of stock move × '+P.delta(d)+' = about '+u2(move*d)+', plus '+u2(a.paid)+' is about '+u2(est)+'. Your '+u2(a.sell)+' is far from that. '+(P.near(a.sell,a.target,a.target*.02)?'It looks like the stock target: the order needs the contract\u2019s price.':'Check it against the simulator.')}}}}}
  ]
});
})(typeof window!=='undefined'?window.Practice:require('../core/lib.js'));
