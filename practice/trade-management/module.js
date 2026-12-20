/* Options 101 · 06 Trade Management · practice
   One rep is a trade playing out: the plan, the stock chart, what the contract is worth, and the decisions in between.
   Calls only, made-up stocks. Sources: ../../maps/management.md and the knowledge base entries it cites. */
(function(P){
'use strict';
var usd=P.usd,cents=P.cents;
function u2(n){return usd(n,2)}
function pc(x){return Math.round(Math.abs(x)*100)+'%'}
function fl(p,s){return +(Math.floor(p/s+1e-9)*s).toFixed(2)}
function tick(S){return S>=150?1:S>=40?.5:.25}
function under(p,S){return fl(p,tick(S))}
function over(p,S){return +(fl(p,tick(S))+tick(S)).toFixed(2)}
function pl(n,w){return n+' '+w+(n===1?'':'s')}
function clock(m){var h=Math.floor(m/60),mm=m%60;return(h>12?h-12:h)+':'+(mm<10?'0':'')+mm}
function money(x){return(x<0?'-':'+')+usd(Math.abs(x))}
function last(a){return a[a.length-1]}
function near$(v,x){return P.near(v,x,Math.max(1,Math.abs(x)*.01))}

/* ---------- a made-up trade: one kind of stock, one call, priced with P.opt as the days pass ---------- */
var FAST=['a fast tech stock','a fast chip stock','a fast software stock'],SLOW=['a slow bank stock','a slow utility stock','a slow, steady drinks stock'];
function mkTrade(r,o){o=o||{};var fast=o.fast==null?r.chance(.6):!!o.fast,iv=fast?r.num(.5,.66,.01):r.num(.2,.27,.01),S0=fast?r.num(45,180,.01):r.num(30,85,.01);
  var dte=o.dte||r.int(28,42),K=P.round(S0,P.strikeStep(S0)),paid=cents(P.opt('call',S0,K,dte,iv).p),name=r.pick(fast?FAST:SLOW);
  return{fast:fast,name:name,kind:name.replace(/^a /,''),iv:iv,u:S0*(fast?.016:.007),S0:S0,K:K,dte:dte,paid:paid,n:o.n||1,label:usd(K)+' call',
    val:function(S,left){return Math.max(.01,cents(P.opt('call',S,K,left,iv).p))}}}
// the stock price at which the contract is worth a target price with a given number of days to go
function solveS(tr,left,target){var lo=tr.S0*.5,hi=tr.S0*1.8,i,m;for(i=0;i<44;i++){m=(lo+hi)/2;if(P.opt('call',m,tr.K,left,tr.iv).p<target)lo=m;else hi=m}return cents((lo+hi)/2)}
function chg(tr,now){return(now-tr.paid)/tr.paid}
function updn(tr,now){var c=chg(tr,now);return Math.round(Math.abs(c)*100)===0?'about flat':(c<0?'down ':'up ')+pc(c)}
function pctNum(tr,now){return Math.round(Math.abs(chg(tr,now))*1000)/10}
// candles: the days before the buy (the last one is the day of the buy), and a walk from one price to another
function lead(r,tr,n){var u=tr.u,a=tr.S0-u*r.num(3.2,4.8),h=Math.ceil(n/2);
  return P.tidy(P.walk(r,{start:a,unit:u,legs:[{to:a+u*r.num(1.6,2.6),n:h,noise:.5},{to:tr.S0,n:n-h,noise:.4}]}))}
function go(r,from,to,n,u,noise){return n>0?P.tidy(P.walk(r,{start:from,unit:u,legs:[{to:to,n:n,noise:noise==null?.45:noise}],wick:[.12,.5]})):[]}
function floorLows(cs,lvl,n){for(var i=0;i<(n==null?cs.length:n);i++)if(cs[i].l<lvl)cs[i].l=Math.min(lvl,cs[i].o,cs[i].c);return cs}
// "how far is it down": the same first step in several skills
function pctStep(tr,now,rows,sub,next){var p=pctNum(tr,now),d=cents(tr.paid-now),w=Math.round(d*100);if(P.near(w,p,2))w=p+14;
  return{ask:'First the number: how far is the contract down, in percent?',sub:sub,quick:true,
    hint:'What you paid, minus what it is worth now, divided by what you paid.',
    view:{type:'facts',title:'the contract',rows:rows},input:{type:'number',unit:'%',label:'down'},solution:p,wrong:w,
    judge:function(v){v=Math.abs(v);var calc=u2(tr.paid)+' minus '+u2(now)+' is '+u2(d)+'. '+u2(d)+' ÷ '+u2(tr.paid)+' = '+p+'%.';
      return P.near(v,p,1.6)?{ok:true,v:'down '+Math.round(p)+'%.',t:calc+' That number means nothing until you hold it next to the plan.'}
        :{ok:false,t:(P.near(v,d/now*100,1.6)?'You divided by today\u2019s price. Divide by what you paid. ':P.near(v,d*100,1.5)?'That is the dollars lost on one contract, not the percent. ':'')+calc}},
    then:function(){return next}}}

var WHY=[
 {why:'The company raised its sales outlook for the year.',gone:'The company cuts its sales outlook for the year.',noise:'A lawsuit from years ago is settled for a small amount.'},
 {why:'A new product launches in three weeks.',gone:'The company pushes the launch back to next year.',noise:'The chief executive of a rival company steps down.'},
 {why:'A large customer signed a multi-year contract.',gone:'The large customer cancels the contract.',noise:'A blogger calls the stock overpriced.'},
 {why:'Strong earnings: sales grew faster than expected.',gone:'The company corrects its earnings: sales were lower than first reported.',noise:'An analyst moves a price target by a few dollars.'}];

var S=[];

/* ===== 1 · the exit goes in when the buy fills (rule 1, stuck point: no exit order, then the winner turns) ===== */
S.push({id:'management-exit-order',section:'execute',name:'the exit goes in when the buy fills',
  goal:'Check the account right after the fill, and put the planned sell order in.',review:'#execute',
  rule:{t:'Choose the exit before you buy and enter it the moment the buy fills, as a good-till-cancelled limit order. An option never exits on its own.',who:'Dominique'},
  gen:function(r,lvl){
    var split=lvl>0&&r.chance(.4)?r.pick([[3,2],[5,3]]):null,n=split?split[0]:r.int(1,2),q=split?split[1]:n;
    var tr=mkTrade(r,{dte:r.int(24,45),n:n}),u=tr.u,g=r.pick([.3,.4,.5,.6]),G=Math.round(g*100)+'%',lim=cents(tr.paid*(1+g));
    var cs=r.pick(lvl===0?['none','none','day','ok']:['none','none','none','day','day','price','ok','ok','ok']);
    var bad=cents(tr.paid*(1+g+r.pick([.2,.3,.4]))),inv=under(tr.S0-u*r.num(3,4),tr.S0);
    var plan=[['bought',n+' × '+tr.label],['paid',u2(tr.paid)],['take profit','+'+G]];
    if(split)plan.push(['at the target','sell '+q+', keep '+(n-q)]);
    plan.push(['wrong if','daily close under '+usd(inv)]);
    var acct=[['position',n+' × '+tr.label],['expires in',tr.dte+' days']];
    if(cs==='none')acct.push(['open orders','none','soft']);
    else{acct.push(['open order','sell '+q+' at '+u2(cs==='price'?bad:lim)]);acct.push(['order lasts',cs==='day'?'today only':'until cancelled'])}
    var calc=u2(tr.paid)+' × '+(1+g).toFixed(1)+' = '+u2(lim);
    var TRUTH={none:'There is no sell order at all. An option never exits on its own: if the contract reaches '+u2(lim)+' while you are at work, nothing happens, and the gain can be gone by the time you look.',
      day:'The order is there, but it only lasts today. At the close it is cancelled, and tomorrow the position has no exit again. Good till cancelled keeps it working for up to 90 days.',
      price:'The plan says +'+G+' on '+u2(tr.paid)+': '+calc+'. The order sits at '+u2(bad)+'. A target moved up after the buy is how a planned win gets missed.',
      ok:'A sell order for '+q+' at '+u2(lim)+', good till cancelled ('+calc+'). That is the plan, entered before anything moved. Now you can close the app and live your day.'};
    // step 3: the days after. The contract touches the limit while she is away, then fades.
    var pre=lead(r,tr,8),t=r.int(2,4),Sx=solveS(tr,tr.dte-t,lim+.01),up=go(r,tr.S0,Sx-u*r.num(.9,1.3),t-1,u,.3),o=up.length?last(up).c:tr.S0,sc=Sx-u*r.num(.7,1.1);
    var spike={o:o,c:sc,h:Sx+u*r.num(.15,.3),l:Math.min(o,sc)-u*.2,v:1.6},fade=go(r,sc,tr.S0-u*r.num(.4,1.6),2,u,.3),cs2=P.tidy(pre.concat(up,[spike],fade));
    var end=tr.val(last(cs2).c,tr.dte-t-2),per=cents(lim-tr.paid),gain=cents(per*100*q),would=cents((end-tr.paid)*100*q);
    var s3={ask:'Day '+t+': the contract touched '+u2(lim)+' while you were away, and the order filled. What did it bank?',
      sub:'Sold '+q+' at '+u2(lim)+'. You paid '+u2(tr.paid)+'. Two days later the same contract is worth '+u2(end)+'.',quick:true,
      view:{type:'chart',tf:'daily',candles:cs2,from:8,lines:[{p:inv,t:'wrong below '+usd(inv)}],marks:[{i:7,at:'l',t:'buy',tone:'buy'},{i:7+t,at:'h',t:'sold '+u2(lim),tone:'sell'}]},
      input:{type:'number',unit:'$',label:'profit banked'},solution:gain,wrong:cents(per*q),
      judge:function(v){var c=u2(lim)+' minus '+u2(tr.paid)+' is '+u2(per)+' per share. × 100 × '+q+' = '+usd(gain)+'.';
        var w=' With no order waiting, '+(q===1?'that contract':'those '+q+' contracts')+' would show '+(would>=0?'only '+usd(would)+' of gain':'a loss of '+usd(-would))+' today. The order did the work while you were away.';
        return near$(v,gain)?{ok:true,v:usd(gain)+' banked.',t:c+w}
          :{ok:false,t:(P.near(v,per*q,.05)?'That is per share. One contract is 100 shares. ':q>1&&near$(v,gain/q)?'That is one contract. The order sold '+q+'. ':'')+c+w}}};
    var s2={ask:'Fix it now. Fill in the sell order your plan calls for.',sub:'The plan: take profit at +'+G+' on '+u2(tr.paid)+(split?', sell '+q+' of the '+n+' there.':'.'),quick:true,
      hint:'Limit price = what you paid × (1 + the planned gain). It is per share, like the premium.',
      view:{type:'facts',title:'the plan',rows:plan},
      input:{type:'fields',style:'ticket',title:'sell to close',fields:[{id:'qty',label:'contracts to sell'},{id:'price',label:'limit price',unit:'$',help:'per share, like the premium'},
        {id:'tif',label:'the order lasts',type:'choice',options:[{id:'day',label:'today only'},{id:'gtc',label:'good till cancelled'}]}]},
      solution:{qty:q,price:lim,tif:'gtc'},wrong:{qty:q,price:tr.paid,tif:'day'},
      judge:function(a){var f={qty:a.qty===q,price:P.near(a.price,lim,.03),tif:a.tif==='gtc'},ok=f.qty&&f.price&&f.tif,t='';
        if(!f.price)t+=(P.near(a.price,tr.paid*g,.03)?'You typed the gain alone. The order needs the full price. ':P.near(a.price,lim*100,3)?'Type the price per share, like the premium. ':'')+'Limit price: '+calc+'. ';
        if(!f.qty)t+='The plan sells '+q+(split?' of the '+n+' at this target and keeps '+(n-q)+' running. ':': the whole position. ');
        if(!f.tif)t+='An order for today only is cancelled at the close. Good till cancelled stays in for up to 90 days. ';
        if(ok)t='Sell '+q+' at '+u2(lim)+' ('+calc+'), good till cancelled. The exit is now in place before the price has moved, and it stays for up to 90 days.';
        return{ok:ok,fields:f,t:t}},
      then:function(){return s3}};
    return{ask:'The buy filled 20 minutes ago. Before you close the app: is the exit taken care of?',
      sub:'Read the plan, then read the account.',
      hint:'Three things to look for in the open orders: a sell order exists, it lasts until cancelled, and its price is the plan\u2019s price. Plan price: '+calc+'.',
      view:{type:'facts',cards:[{title:'the plan, written before the buy',rows:plan},{title:'your account right now',rows:acct}]},
      input:{type:'choice',options:[{id:'ok',label:'yes, the exit is in place'},{id:'none',label:'no, there is no sell order'},{id:'day',label:'no, the order dies at the close today'},{id:'price',label:'no, the sell price is not the plan\u2019s price'}]},
      reveal:{choice:cs},solution:cs,wrong:cs==='ok'?'none':'ok',
      judge:function(a){return a===cs?{ok:true,v:cs==='ok'?'in place.':'you caught it.',t:TRUTH[cs]}
        :{ok:false,v:cs==='ok'?'it was fine.':'look again.',t:(cs==='ok'?'Nothing is missing here. ':a==='ok'?'Not yet. ':'Something is off, but not that. ')+TRUTH[cs]}},
      then:function(){return cs==='ok'?s3:s2}}},
  real:function(r){return{ask:'Check it on your own last trade.',
    view:{type:'real',title:'was the exit in place?',steps:['Open your order history or your journal and find your last closed option trade.','Find what you paid and what you sold for, per share.','Look at the times. Was a sell order waiting before the price moved, or did you sell by hand?','Type it here. Look only: do not place or change any order for this.']},
    input:{type:'fields',fields:[{id:'paid',label:'what you paid, per share',unit:'$'},{id:'sold',label:'what you sold for, per share',unit:'$'},{id:'res',label:'result on one contract',unit:'$',help:'a loss is a minus number'},
      {id:'had',label:'a sell order was in place before the price moved',type:'choice',options:[{id:'yes',label:'yes'},{id:'no',label:'no'}]}]},
    solution:{paid:2,sold:2.6,res:60,had:'yes'},wrong:{paid:2,sold:2.6,res:.6,had:'yes'},
    judge:function(a){var res=cents((a.sold-a.paid)*100),ok=near$(a.res,res);
      return{ok:ok,fields:{res:ok},t:(ok?'':u2(a.sold)+' minus '+u2(a.paid)+', × 100 = '+money(res)+' on one contract. ')+(a.had==='yes'?'The exit was waiting before the price moved. That is the habit: keep it on every trade.':'No order was waiting, so the exit depended on you being there at the right minute. On the next trade, put the sell order in the minute the buy fills, good till cancelled.')}}}}});

/* ===== 2 · the 10-second check (rule 5; rule 2: the three legitimate exits) ===== */
S.push({id:'management-ten-second-check',section:'process',name:'the 10-second check',
  goal:'Before any action, name the written rule behind it. No rule, no action.',review:'#process',
  rule:{t:'Before you touch the button: which written rule am I following, did the facts change or only the price, and would I buy it again right now? If you cannot answer, you are not selling, you are reacting.',who:'Dominique'},
  gen:function(r,lvl){
    var cs=r.pick(lvl===0?['none','none','inval','gone','time']:['none','none','none','none','inval','inval','gone','gone','time','time']);
    var left=cs==='time'?r.int(6,8):r.int(16,34),passed=cs==='time'?r.int(6,9):r.int(3,6),tr=mkTrade(r,{fast:true,dte:left+passed}),u=tr.u;
    var W=r.pick(WHY),lim=cents(tr.paid*(1+r.pick([.4,.5,.6]))),pre=lead(r,tr,7),post,inv,noise=cs==='none'&&r.chance(.4);
    if(cs==='inval'){inv=under(tr.S0-u*r.num(2.2,3),tr.S0);post=go(r,tr.S0,inv+u*1.2,passed-1,u,.3);var o=last(post).c,c=inv-u*r.num(.35,.9);post.push({o:o,c:c,h:o+u*.2,l:c-u*.25,v:1.4});P.tidy(post)}
    else{post=go(r,tr.S0,tr.S0+u*(cs==='none'?-r.num(1.2,lvl===2?3:2.4):cs==='gone'?r.num(-.8,1.2):-r.num(.2,1)),passed,u,.45);inv=under(P.lo(post)-u*r.num(lvl===2?.4:.9,lvl===2?.8:1.6),tr.S0)}
    var St=last(post).c,now=tr.val(St,left),d=chg(tr,now);
    var today=cs==='none'?(noise?'No news. On the 1-minute chart the stock has dropped for ten minutes straight.':'The whole market is red today. No news about the company.')
      :cs==='inval'?'Today\u2019s daily candle closed at '+usd(St,2)+'.':cs==='gone'?'Headline: '+W.gone:'No news. Time has done most of this.';
    var thought={none:'"It is red again. Get out before it gets worse."',inval:'"It closed under my level. Maybe it bounces tomorrow."',gone:'"The price is still above my level, so I am fine. Right?"',time:'"'+left+' days is still some time. I can wait."'}[cs];
    var TXT={none:'No written rule has happened. The sell order at '+u2(lim)+' has not filled, the stock has not closed under '+usd(inv)+', the reason stands and '+left+' days are left. Only the price moved. Same reason, same level, a lower price: she would buy it again, so the urge to sell is fear.',
      inval:'The invalidation rule has happened: the daily candle closed at '+usd(St,2)+', under '+usd(inv)+'. That is a fact her plan named, not a feeling. And she would not buy a setup that has just broken its level.',
      gone:'The reason she wrote down is gone. The headline takes it away, and a price above '+usd(inv)+' does not bring it back. A reason that disappears is one of the three legitimate exits, and without it she would not buy this today.',
      time:'Her time rule has happened: '+left+' days are left, and her plan says out with about a week to go. Time left is a fact, and it changed. She would not buy a '+left+'-day contract to hold for days, so the answer to question 3 is no.'}[cs];
    var sol=cs==='none'?{rule:'none',what:'price',again:'yes'}:{rule:cs,what:'facts',again:'no'},need=cs==='none'?'leave':'sell';
    var aft=go(r,St,St+r.sign()*u*r.num(1.4,2.8),3,u,.4);
    var ACT={none:['No written rule, so no action. She closes the app and checks again at the planned time. Whatever the next days do, this was the plan carried out.','Nothing she wrote down has happened. Selling here is a reaction, and bailing in the red is the most common way a good plan loses money.'],
      inval:['The rule is written and it happened, so the decision was made before the buy. Options cannot be sold after the close, so the sell order goes in at the next open.','The level she named closed broken. Waiting one more day is hope, not a plan. The sell goes in at the next open.'],
      gone:['Reason gone, trade over. She sells and logs it as "reason gone", with the contract '+updn(tr,now)+'.','A price above the level is not the test here. The reason for the trade is gone, and that is an exit all by itself.'],
      time:['About a week left makes it a same-day trade (Dominique). She closes it today, and can get back in with more time if the setup is still there.','Her own rule says out with about a week left, and '+left+' days are left. From here time decay speeds up. She closes it today.']}[cs];
    var s2={ask:'So what does she do now?',sub:'The daily chart since the buy. Her level is '+usd(inv)+'.',quick:true,
      view:{type:'chart',tf:'daily',candles:pre.concat(post),from:pre.length,after:aft,lines:[{p:inv,t:'wrong on a close below '+usd(inv)}],marks:[{i:pre.length-1,at:'l',t:'buy',tone:'buy'}]},
      input:{type:'choice',options:[{id:'sell',label:'sell',sub:'a written rule says so'},{id:'leave',label:'leave it alone',sub:'no written rule has happened'},{id:'move',label:'change the plan',sub:'move the level or the target to fit today'}]},
      reveal:{choice:need},solution:need,wrong:need==='sell'?'leave':'sell',
      judge:function(a){return a===need?{ok:true,t:ACT[0]}:a==='move'?{ok:false,v:'that is the trap.',t:'Changing the plan to fit today is exactly what the check is there to stop. A level or a target only moves the way the plan said it could, written before the buy.'}
        :{ok:false,v:need==='leave'?'that was fear selling.':'the rule already decided.',t:ACT[1]}}};
    return{ask:'Run the 10-second check on this trade.',sub:'Day '+passed+' of the trade. She is thinking: '+thought,
      hint:'Go through her written rules one by one and ask of each: has this happened? If none has, only the price moved, and the honest answer to "would I buy it again?" is usually yes.',
      view:{type:'facts',cards:[{title:'her plan, written before the buy',rows:[['sell order waiting at',u2(lim)],['wrong if','daily close under '+usd(inv)],['with about a week left','close it that day']],note:'The reason, as she wrote it: '+W.why},
        {title:'right now',rows:[['days left',String(left)],['stock',usd(St,2)],['paid',u2(tr.paid)],['contract now',u2(now)+' ('+updn(tr,now)+')',d<0?'dn':'up']],note:today}]},
      input:{type:'fields',fields:[{id:'rule',label:'1 · Which written rule has happened?',type:'choice',options:[{id:'target',label:'target'},{id:'inval',label:'invalidation'},{id:'gone',label:'reason gone'},{id:'time',label:'time rule'},{id:'none',label:'none'}]},
        {id:'what',label:'2 · Did the facts change, or only the price?',type:'choice',options:[{id:'facts',label:'the facts'},{id:'price',label:'only the price'}]},
        {id:'again',label:'3 · Would she buy it again right now?',type:'choice',options:[{id:'yes',label:'yes'},{id:'no',label:'no'}]}]},
      solution:sol,wrong:cs==='none'?{rule:'inval',what:'facts',again:'no'}:{rule:'none',what:'price',again:'yes'},
      judge:function(a){var f={rule:a.rule===sol.rule,what:a.what===sol.what,again:a.again===sol.again},ok=f.rule&&f.what&&f.again;
        return{ok:ok,fields:f,v:ok?(cs==='none'?'no rule. only the price.':'a real rule.'):null,t:(ok?'':!f.rule&&a.rule==='target'?'The sell order at '+u2(lim)+' has not filled, so the target has not happened. ':'')+TXT}},
      then:function(){return s2}}},
  real:function(r){return{ask:'Run the check on a trade of your own.',
    view:{type:'real',title:'your plan, your three questions',steps:['Open one position you hold now, or the plan of your last trade.','Find the rules you wrote before the buy: the target, the point where the idea is wrong, the reason.','Check each rule against today, then answer here. Do not place or change any order for this.']},
    input:{type:'fields',fields:[{id:'rules',label:'I can find my written exit rules for this trade',type:'choice',options:[{id:'yes',label:'yes'},{id:'no',label:'no, they are in my head'}]},
      {id:'hit',label:'one of them has happened',type:'choice',options:[{id:'yes',label:'yes'},{id:'no',label:'no'}]},
      {id:'act',label:'so today I',type:'choice',options:[{id:'sell',label:'carry out the exit'},{id:'leave',label:'leave it alone'}]}]},
    solution:{rules:'yes',hit:'no',act:'leave'},wrong:{rules:'yes',hit:'no',act:'sell'},
    judge:function(a){var ok=a.rules==='yes'&&((a.hit==='yes')===(a.act==='sell'));
      return{ok:ok,t:a.rules!=='yes'?'Rules that live in your head change with the price. Before the next trade, write the target, the point where the idea is wrong and the reason. Then the check takes ten seconds.'
        :ok?(a.hit==='yes'?'A written rule happened, so the exit is the plan, not a feeling. Carry it out.':'No written rule has happened, so the action is no action. Check again at the planned time.')
        :a.hit==='yes'?'You said a written rule has happened. Then the decision was already made before the buy: carry it out.':'You said no written rule has happened. Then selling today would be a reaction. No rule, no action.'}}}}});

/* ===== 3 · red in the first minutes (stuck points: bailing in the first red, judging a daily plan on a 1-minute chart) ===== */
S.push({id:'management-first-red',section:'stay',name:'red in the first minutes',
  goal:'Judge the trade on the chart the plan was made on, at the time the plan said.',review:'#stay',
  rule:{t:'Taking a loss out of fear minutes after the buy is the most common mistake. A plan made on the daily chart is not judged on the 1-minute chart: go back to the timeframe the decision was made on.',who:'Dominique'},
  gen:function(r,lvl){
    var cs=r.pick(lvl===0?['hold','hold','scalp','daily']:['hold','hold','hold','wick','wick','scalp','scalp','scalp','daily','daily']);
    var scalp=cs==='scalp',intra=cs==='hold'||cs==='wick',tr=mkTrade(r,{fast:true,dte:scalp?r.int(7,14):r.int(24,40)}),u=tr.u,S0=tr.S0,t0=r.pick([575,590,600,605]);
    var St,inv,mins,pre,post,now,view,sub,s3=null,need=intra?'hold':'exit';
    if(intra){var drop=cs==='hold'?r.num(.2,.32):r.num(.25,.38);St=solveS(tr,tr.dte,tr.paid*(1-drop));var um=(S0-St)/9,n=r.int(15,20);mins=n;
      pre=go(r,S0-um*r.num(1,2.5),S0,6,um,.5);
      if(cs==='hold'){post=go(r,S0,St,n,um,.6);inv=under(P.lo(post)-(S0-St)*r.num(.5,1.1),S0)}
      else{inv=under(St-um*.6,S0);var a=Math.floor(n*.65);post=P.tidy(P.walk(r,{start:S0,unit:um,legs:[{to:inv-um*r.num(1.2,2.4),n:a,noise:.4},{to:St,n:n-a,noise:.4}],wick:[.12,.5]}))}
      now=tr.val(St,tr.dte);
      view={type:'chart',tf:'1 min',candles:pre.concat(post),lines:[{p:inv,t:'daily plan: wrong on a close below '+usd(inv)}],marks:[{i:5,at:'h',t:'buy',tone:'buy'}]};
      sub='A swing call, planned on the daily chart: wrong if the daily candle closes below '+usd(inv)+'. The plan checks once a day, after the close. It is '+clock(t0+mins)+', the stock is at '+usd(St,2)+' and the contract is down '+pc(chg(tr,now))+'.'+(cs==='wick'?' A few minutes ago the stock dipped under '+usd(inv)+'. It is back above it.':'')+' This is the 1-minute chart you are staring at.'}
    else if(scalp){var u5=S0*(tr.fast?.003:.0015),k=r.int(4,6);inv=fl(S0-u5*r.num(1.4,2.2),S0>=100?.25:.1);mins=k*5;
      pre=go(r,S0-u5*r.num(2,3.5),S0,7,u5,.5);post=go(r,S0,inv+u5*.6,k-1,u5,.3);floorLows(post,inv+u5*.05);
      var o=last(post).c,c=inv-u5*r.num(.35,.9);post.push({o:o,c:c,h:o+u5*.2,l:c-u5*.3,v:1.5});P.tidy(post);St=last(post).c;now=tr.val(St,tr.dte);
      view={type:'chart',tf:'5 min',candles:pre.concat(post),from:7,lines:[{p:inv,t:'scalp plan: out on a close below '+usd(inv)}],marks:[{i:6,at:'h',t:'buy',tone:'buy'}]};
      sub='A scalp, planned on the 5-minute chart: out if a 5-minute candle closes below '+usd(inv)+'. It is '+clock(t0+mins)+'. The last candle just closed at '+usd(St,2)+', and the contract is down '+pc(chg(tr,now))+'.'}
    else{inv=under(S0-u*r.num(1.6,2.4),S0);pre=lead(r,tr,8);var d1=go(r,S0,inv+u*r.num(.5,.9),1,u,.2);floorLows(d1,inv+u*.05);
      var c2=inv-u*r.num(.3,.8);post=P.tidy(d1.concat([{o:d1[0].c,c:c2,h:d1[0].c+u*.15,l:c2-u*.25,v:1.5}]));St=last(post).c;now=tr.val(St,tr.dte-2);
      view={type:'chart',tf:'daily',candles:pre.concat(post),from:8,lines:[{p:inv,t:'daily plan: wrong on a close below '+usd(inv)}],marks:[{i:7,at:'l',t:'buy',tone:'buy'}]};
      sub='A swing call, planned on the daily chart: wrong if the daily candle closes below '+usd(inv)+'. You bought two days ago. Yesterday\u2019s candle closed at '+usd(St,2)+'. It is 9:40 now, and the contract opens down '+pc(chg(tr,now))+'.'}
    var move={ok:false,v:'that rewrites the plan.',t:'Moving the level after the buy changes the plan to fit the price. A level only moves the way the plan said it could, written before the buy.'};
    var T={hold:['Your plan is a daily plan and the daily level is '+usd(inv)+'. The stock is at '+usd(St,2)+', above it, and no daily candle has closed. A 1-minute chart swings like this by design. Nothing you wrote down has happened: check after the close, as planned.',
        'The invalidation is a daily close below '+usd(inv)+'. It is '+clock(t0+(mins||0))+', the stock is at '+usd(St,2)+' and no daily candle has closed. Selling minutes after the buy because of the color is the mistake Dominique sees most. If the 1-minute chart stresses you, look at the chart the plan was made on.'],
      wick:['The stock dipped under '+usd(inv)+' for a few minutes, but your plan names the daily close, and the day is not over. Right now it is at '+usd(St,2)+', above the level. The check is after the close.',
        'A dip under the level during the day is not a daily close under it. The stock is back at '+usd(St,2)+' and the day is not over. Your plan checks after the close. Selling now is judging a daily plan on a 1-minute chart.'],
      scalp:['This plan lives on the 5-minute chart, and its condition just happened: a 5-minute close at '+usd(St,2)+', below '+usd(inv)+'. The same red on a daily plan would be a hold. Here the plan says out, so out.',
        'Different plan, different answer. This was a scalp with a 5-minute rule, and the candle closed at '+usd(St,2)+', below '+usd(inv)+'. Holding now turns a scalp into a hope.'],
      daily:['The condition happened yesterday: a daily close at '+usd(St,2)+', below '+usd(inv)+'. Options cannot be sold after the close, so the exit is now, at the open. Not because it is red. Because the plan said so.',
        'This is not a first-minutes wobble. The daily candle already closed at '+usd(St,2)+', below your level of '+usd(inv)+'. That is the condition you wrote, and the first chance to sell is this morning.']}[cs];
    if(intra){var dl=lead(r,tr,8),below=r.chance(.45),c3=below?inv-u*r.num(.25,.8):Math.max(inv+u*.25,St+(S0-St)*r.num(-.15,.6)),all=pre.concat(post);
      var td=P.tidy([{o:pre[0].o,c:c3,h:Math.max(P.hi(all),c3)+u*.03,l:Math.min(P.lo(all),c3-u*.05),v:1.3}])[0],v3=tr.val(td.c,tr.dte-1),dipped=td.l<inv,need3=below?'exit':'hold';
      var aft=go(r,td.c,td.c+r.sign()*u*r.num(1,2.2),2,u,.4);
      s3={ask:'After the close: the planned check. What does the plan say now?',
        sub:'Today\u2019s daily candle: low '+usd(td.l,2)+', close '+usd(td.c,2)+'. Your level is '+usd(inv)+'. The contract finished the day at '+u2(v3)+' ('+updn(tr,v3)+').',
        view:{type:'chart',tf:'daily',candles:dl.concat([td]),from:8,after:aft,lines:[{p:inv,t:'wrong on a close below '+usd(inv)}]},
        input:{type:'choice',options:[{id:'hold',label:'hold',sub:'the close is above the level'},{id:'exit',label:'exit at the next open',sub:'the close is below the level'},{id:'move',label:'lower the level',sub:'it came too close today'}]},
        reveal:{choice:need3},solution:need3,wrong:below?'hold':'exit',
        judge:function(a){if(a==='move')return move;
          if(below)return a==='exit'?{ok:true,t:'Now it is a fact your plan named: a daily close at '+usd(td.c,2)+', under '+usd(inv)+'. Options cannot be sold after 4 pm, so the sell goes in at the next open. Holding this morning was right and exiting now is right: the same plan both times.'}
            :{ok:false,t:'This morning nothing had happened. Now it has: the daily candle closed at '+usd(td.c,2)+', under '+usd(inv)+'. The plan says out, and the first chance is the next open.'};
          var why=(dipped?'The low went under the level, to '+usd(td.l,2)+', but the candle closed at '+usd(td.c,2)+', above it. Your plan named the close. ':'The candle closed at '+usd(td.c,2)+', above '+usd(inv)+'. ');
          return a==='hold'?{ok:true,t:why+'No condition has happened, so there is nothing to do until tomorrow\u2019s check. The contract being '+updn(tr,v3)+' is not a rule.'}
            :{ok:false,t:why+'The contract is '+updn(tr,v3)+', but being red is not the invalidation. Nothing to do until tomorrow\u2019s check.'}}}}
    var s2={ask:'The contract is red and your thumb is over the sell button. What does the plan say?',sub:sub,quick:!!s3,
      hint:'Find three things: which chart the plan was made on, what the plan called wrong, and whether that has happened on that chart. The color of the contract is not one of them.',
      view:view,input:{type:'choice',options:[{id:'hold',label:'hold',sub:'nothing in my plan has happened'},{id:'exit',label:'exit',sub:'my plan\u2019s condition has happened'},{id:'move',label:'give it room',sub:'move my level lower'}]},
      reveal:{choice:need},solution:need,wrong:need==='hold'?'exit':'hold',
      judge:function(a){return a==='move'?move:a===need?{ok:true,t:T[0]}:{ok:false,v:need==='hold'?'that is the bail.':'the plan says out.',t:T[1]}},
      then:function(){return s3}};
    return pctStep(tr,now,[['paid',u2(tr.paid)],['now',u2(now),'dn'],['bought',cs==='daily'?'two days ago':mins+' minutes ago']],cs==='daily'?'It is 9:40, ten minutes after the open.':'It is '+clock(t0+mins)+'. You bought at '+clock(t0)+'.',s2)},
  real:function(r){return{ask:'Look at how you watched your last red trade.',
    view:{type:'real',title:'plan chart against panic chart',steps:['Open your journal or order history and find the last trade that went red soon after you bought.','Which chart did you make the plan on?','Which chart were you watching when it was red?','Type it here. Nothing to place or change.']},
    input:{type:'fields',fields:[{id:'plan',label:'the plan was made on',type:'choice',options:[{id:'a',label:'1 to 5 minutes'},{id:'b',label:'15 minutes to 2 hours'},{id:'c',label:'daily or longer'}]},
      {id:'watch',label:'while it was red I watched',type:'choice',options:[{id:'a',label:'1 to 5 minutes'},{id:'b',label:'15 minutes to 2 hours'},{id:'c',label:'daily or longer'}]},
      {id:'mins',label:'minutes between the buy and the sell',help:'a guess is fine'}]},
    solution:{plan:'c',watch:'c',mins:2000},wrong:{plan:'c',watch:'a',mins:6},
    judge:function(a){var ok=a.plan===a.watch;return{ok:ok,t:ok?'You watched the chart the plan was made on. That is the whole skill: the same chart for the decision and for the check.'
      :'The plan was made on one chart and judged on another'+(a.mins<60?', and the trade lasted '+pl(Math.round(a.mins),'minute'):'')+'. Next time, when it goes red, open the chart you planned on first. If the faster chart stresses you, Dominique\u2019s fix is a longer timeframe, not a sale.'}}}}});

/* ===== 4 · profit before the target (rules 3 and 5; stuck point: holding a winner for more, riding it back down) ===== */
S.push({id:'management-profit-before-target',section:'winner',name:'profit before the target',
  goal:'With a profit and no target yet, bank it or hold it on purpose. Never raise the target.',review:'#winner',
  rule:{t:'Taking a profit early is always allowed. Reaching for more is how the gain already made gets lost, and Leila never raises a target mid-trade. The question that decides: would I get in right now?',who:'Dominique and Leila'},
  gen:function(r,lvl){
    var cs=r.pick(['yes','yes','week','news']),passed=r.int(4,6),left=cs==='week'?r.int(6,8):r.int(22,36),n=r.int(1,3),tr=mkTrade(r,{dte:left+passed,n:n}),u=tr.u;
    var gp=lvl===2?r.num(.12,.55):r.num(.25,.45),G=r.pick([.7,.8,1]);if(G<gp+.2)G=1;
    var lim=cents(tr.paid*(1+G)),St=solveS(tr,left,tr.paid*(1+gp)),pre=lead(r,tr,8);
    var post=P.tidy(P.walk(r,{start:tr.S0,unit:u,legs:[{to:St+u*r.num(.1,.5),n:passed-3,noise:.35},{to:St,n:3,noise:.22}],wick:[.12,.45]}));
    var now=tr.val(St,left),profit=cents((now-tr.paid)*100*n),inv=under(Math.min(P.lo(post),tr.S0)-u*r.num(1,1.7),tr.S0);
    var ev=r.pick(['the company reports earnings','a big jobs report','a central bank rate decision','a big inflation report']),up=pc(chg(tr,now));
    var aft=go(r,St,St+(r.chance(.5)?1:-1)*u*r.num(1.5,3),3,u,.4),okAlso=cs==='yes';
    var WHYNOT={week:'Would you buy a contract with '+left+' days left to hold it for days? Dominique treats a contract with about a week left as a same-day trade. '+usd(profit)+' is on the table: take it. If the setup is still there tomorrow, you can get back in with more time.',
      news:'Would you get in the evening before '+ev.replace(/^the company reports/,'the company reports its')+'? This is not a buy-and-hold position, and '+usd(profit)+' is on the table. Dominique: take what you have, you can always get in again after the market has made its move.'};
    var s2={ask:'The target has not been hit and the stock has stalled. What do you do, on purpose?',
      sub:'Up '+up+', '+usd(profit)+' open. The sell order waits at '+u2(lim)+'. '+left+' days left. The stock has gone nowhere for three days. '+(cs==='news'?'Tomorrow before the open: '+ev+'.':'No big report is due this week.'),
      hint:'Ask: would I get in right now, at this price, with this much time left and this calendar? If yes, the plan stands and the order does the waiting. If no, take the profit. Do not move the target up because the trade is working.',
      view:{type:'chart',tf:'daily',candles:pre.concat(post),from:8,after:aft,lines:[{p:inv,t:'wrong on a close below '+usd(inv)}],marks:[{i:7,at:'l',t:'buy',tone:'buy'}]},
      input:{type:'choice',options:[{id:'bank',label:'take the profit now',sub:'sell at about '+u2(now)},{id:'hold',label:'hold for the target',sub:'the sell order stays at '+u2(lim)},{id:'raise',label:'raise the target',sub:'it is working, ask for more'},{id:'off',label:'cancel the sell order',sub:'watch it and decide later'}]},
      reveal:{choice:okAlso?['hold','bank']:'bank'},solution:okAlso?'hold':'bank',wrong:'raise',
      judge:function(a){
        if(a==='raise')return{ok:false,v:'never up.',t:'Leila never raises a target mid-trade: I cannot be trusted with that decision in a live trade. And this stock is not on a run, it has stalled for three days. Dominique: take the win you planned for. The target stays at '+u2(lim)+', or you sell earlier.'};
        if(a==='off')return{ok:false,v:'now there is no exit.',t:'With the order cancelled, nothing sells this contract unless you are there at the right minute. That is how a good entry ends with the gain gone. The order stays, or you take the '+usd(profit)+' now.'};
        if(okAlso)return a==='hold'?{ok:true,t:'You would still get in here: '+left+' days left, no big report due, the stock above '+usd(inv)+'. So the plan stands and the order at '+u2(lim)+' does the waiting. Holding on purpose is different from holding for more.'}
          :{ok:true,v:'also fine.',t:'Taking a profit early is always allowed: Dominique and Sheereen say see profit, take profit, and it is the one change Leila lets herself make mid-trade. Know that it was a choice. With '+left+' days left and nothing due, the plan also allowed you to hold for '+u2(lim)+'.'};
        return a==='bank'?{ok:true,v:usd(profit)+' banked.',t:WHYNOT[cs]}:{ok:false,v:cs==='news'?'that is holding through the news.':'the clock changed the trade.',t:WHYNOT[cs]}}};
    return{ask:'First the number: how much profit is on the table right now?',sub:'Day '+passed+' of the trade.',quick:true,
      hint:'What it is worth now minus what you paid, × 100, × the number of contracts.',
      view:{type:'facts',title:'your position',rows:[['position',n+' × '+tr.label],['paid',u2(tr.paid)],['now',u2(now),'up'],['sell order waiting at',u2(lim)],['days left',String(left)]]},
      input:{type:'number',unit:'$',label:'open profit'},solution:profit,wrong:cents((now-tr.paid)*n),
      judge:function(v){var c=u2(now)+' minus '+u2(tr.paid)+' is '+u2(now-tr.paid)+' per share. × 100 × '+n+' = '+usd(profit)+'.';
        return near$(v,profit)?{ok:true,v:usd(profit)+' open.',t:c+' It is real only once it is sold. Now decide what to do with it.'}
          :{ok:false,t:(P.near(v,(now-tr.paid)*n,.05)?'That is per share. One contract is 100 shares. ':n>1&&near$(v,profit/n)?'That is one contract. You hold '+n+'. ':'')+c}},
      then:function(){return s2}}},
  real:function(r){return{ask:'Look at a winner of your own.',
    view:{type:'real',title:'what the profit did before you sold',steps:['Open your journal or order history and find a trade that was in profit at some point.','Find what you paid, the best price the contract reached while you held it, and what you sold for (per share).','Type them here. Nothing to place or change.']},
    input:{type:'fields',fields:[{id:'paid',label:'what you paid',unit:'$'},{id:'best',label:'the best price while you held it',unit:'$'},{id:'sold',label:'what you sold for',unit:'$'},{id:'gave',label:'given back on one contract, from the best price to the sale',unit:'$'}]},
    solution:{paid:2,best:3.1,sold:2.4,gave:70},wrong:{paid:2,best:3.1,sold:2.4,gave:.7},
    judge:function(a){var g=cents((a.best-a.sold)*100),ok=near$(a.gave,g);
      return{ok:ok,fields:{gave:ok},t:(ok?'':u2(a.best)+' minus '+u2(a.sold)+', × 100 = '+usd(g)+'. ')+(g<=1?'You sold at the best price it reached. ':'From the best price to your sale, '+usd(g)+' went back on each contract. ')+'Nobody sells the top. The question for the journal is only this: was a sell order waiting at a planned price, or were you waiting for more?'}}}}});

/* ===== 5 · sell part, trail the rest (rule 4) ===== */
function nextDay(r,prev,mid,u,kind){var o=prev.c+u*r.num(-.12,.2),c,h,l;
  if(kind==='below'){c=mid-u*r.num(.25,.8);if(o<c+u*.1)o=c+u*.3;h=o+u*r.num(.1,.3);l=c-u*r.num(.1,.3)}
  else if(kind==='wick'){c=mid+u*r.num(.3,.9);l=Math.min(mid-u*r.num(.3,.8),Math.min(o,c)-u*.05);h=Math.max(o,c)+u*.2}
  else{if(o<mid+u*.12)o=mid+u*.12;c=Math.max(o,mid)+u*r.num(.3,1.1);l=Math.max(mid+u*.06,o-u*r.num(.05,.25));h=c+u*r.num(.1,.3)}
  return P.tidy([{o:o,c:c,h:h,l:l,v:kind==='below'?1.4:1}])[0]}
S.push({id:'management-runner',section:'winner',name:'sell part, trail the rest',
  goal:'At the first target sell what the plan says, then trail what is left by the written rule.',review:'#winner',
  rule:{t:'With several contracts, sell part at the first target and manage the rest by a rule set before entry. Leila trails her runner by hand at the midpoint of the prior day\u2019s candle and is out on a close through it.',who:'Leila and Dominique'},
  gen:function(r,lvl){
    var pk=r.pick([[3,2,'Leila'],[3,2,'Leila'],[5,3,'Dominique'],[6,4,'Leila']]),n=pk[0],q=pk[1],keep=n-q,tr=mkTrade(r,{dte:r.int(28,42),n:n}),u=tr.u,g=r.pick([.3,.4,.5]),lim=cents(tr.paid*(1+g));
    var m=r.int(3,5),S1=solveS(tr,tr.dte-m,lim+.01),pre=lead(r,tr,7),rally=go(r,tr.S0,S1-u*r.num(.8,1.4),m-1,u,.35),o=last(rally).c,c=S1+u*r.num(-.2,.5);
    var T=P.tidy([{o:o,c:c,h:Math.max(c,S1)+u*r.num(.15,.4),l:o-u*r.num(.1,.4),v:1.5}])[0],cs=pre.concat(rally,[T]),mid=cents((T.h+T.l)/2),runner=keep===1?'the runner':'the '+keep+' runners';
    var planTxt='sell '+q+' of '+n+' at the first target (+'+Math.round(g*100)+'%, '+u2(lim)+'). Then trail the other '+keep+' at the midpoint of the prior day\u2019s candle, and exit on a daily close below it.';
    function dayStep(prev,cands,kind,day){var md=cents((prev.h+prev.l)/2),d=nextDay(r,prev,md,u,kind),all=cands.concat([d]),need=kind==='below'?'exit':'hold',calc='Trail: ('+usd(prev.h,2)+' + '+usd(prev.l,2)+') ÷ 2 = '+usd(md,2)+'. ';
      return{all:all,d:d,rep:{ask:'Day '+day+' after the target, after the close. What happens to '+runner+'?',
        sub:'Yesterday\u2019s candle: high '+usd(prev.h,2)+', low '+usd(prev.l,2)+'. Today: low '+usd(d.l,2)+', close '+usd(d.c,2)+'.'+(lvl===0?' The trail for today is '+usd(md,2)+'.':''),
        hint:'The trail is the middle of yesterday\u2019s candle. Compare it with today\u2019s close, not with today\u2019s low.',
        view:{type:'chart',tf:'daily',candles:all,from:cands.length,lines:lvl===0?[{p:md,t:'trail · '+usd(md,2)}]:[],marks:[{i:6,at:'l',t:'buy',tone:'buy'},{i:cs.length-1,at:'h',t:'sold '+q,tone:'sell'}]},
        input:{type:'choice',options:[{id:'exit',label:'sell '+runner,sub:'today closed below the trail'},{id:'hold',label:'hold, and move the trail up',sub:'today closed above the trail'},{id:'loose',label:'give it more room',sub:'trail at the candle low from now on'}]},
        reveal:{choice:need,lines:[{p:md,t:'trail · '+usd(md,2)}]},solution:need,wrong:need==='exit'?'hold':'exit',
        judge:function(a){if(a==='loose')return{ok:false,v:'that loosens the plan.',t:calc+'Changing the trail to stay in is rewriting the plan mid-trade. The rule was set before the buy so that this decision would not be made now.'};
          var fact=kind==='below'?'Today closed at '+usd(d.c,2)+', below it. ':kind==='wick'?'Today\u2019s low dipped to '+usd(d.l,2)+', under the trail, but the close is '+usd(d.c,2)+', above it. The plan named the close. ':'Today closed at '+usd(d.c,2)+', above it. ';
          var act=kind==='below'?'The rule says out: '+runner+' sold at the next open. The first '+q+' are already banked at '+u2(lim)+', so the trade ends well either way.':'So '+runner+' stay'+(keep===1?'s':'')+', and tomorrow the trail moves to the middle of today\u2019s candle: '+usd(cents((d.h+d.l)/2),2)+'.';
          return a===need?{ok:true,t:calc+fact+act}:{ok:false,v:need==='exit'?'the close went through it.':'the close held.',t:calc+fact+act}},
        then:function(){return null}}}}
    var k1=r.pick(lvl===0?['below','above','above']:['below','below','wick','wick','above']);
    var k2=r.pick(['below','below','above']),A=dayStep(T,cs,k1,1);
    if(k1!=='below'){var B=dayStep(A.d,A.all,k2,2);A.rep.then=function(){return B.rep};A.rep.quick=true}
    return{ask:'The first target is here. How many do you sell now, and where does the trail sit tomorrow?',
      sub:'The plan: '+planTxt+' Today the contract reached '+u2(lim)+'. Today\u2019s candle: high '+usd(T.h,2)+', low '+usd(T.l,2)+'.',quick:true,
      hint:'Sell what the plan says: not all of them, not none. Midpoint = (high + low) ÷ 2.',
      view:{type:'chart',tf:'daily',candles:cs,from:7,marks:[{i:6,at:'l',t:'buy',tone:'buy'},{i:cs.length-1,at:'h',t:'first target',tone:'sell'}]},
      input:{type:'fields',fields:[{id:'sell',label:'contracts to sell now'},{id:'trail',label:'tomorrow\u2019s trail level for the rest',unit:'$',help:'the midpoint of today\u2019s candle'}]},
      reveal:{lines:[{p:mid,t:'trail · '+usd(mid,2)}]},solution:{sell:q,trail:mid},wrong:{sell:n,trail:T.l},
      judge:function(a){var f={sell:a.sell===q,trail:P.near(a.trail,mid,Math.max(.03,(T.h-T.l)*.06))},ok=f.sell&&f.trail,t='';
        if(!f.sell)t+=(a.sell===n?'Selling all '+n+' is fear deciding. ':a.sell===0?'Selling none is greed deciding. ':'')+'The plan sells '+q+' of the '+n+' here and keeps '+keep+'. ';
        if(!f.trail)t+=(P.near(a.trail,T.l,.02)?'That is the low. The plan trails at the middle of the candle. ':'')+'Trail: ('+usd(T.h,2)+' + '+usd(T.l,2)+') ÷ 2 = '+usd(mid,2)+'. ';
        if(ok)t='Sell '+q+' at '+u2(lim)+' and keep '+keep+', as written ('+(pk[2]==='Dominique'?'Dominique: with five, sell three and let two run':'Leila: sell two of every three, keep a runner')+'). Trail: ('+usd(T.h,2)+' + '+usd(T.l,2)+') ÷ 2 = '+usd(mid,2)+'. A daily close below that tomorrow ends the trade.';
        return{ok:ok,fields:f,t:t}},
      then:function(){return A.rep}}},
  real:function(r){return{ask:'Find the trail level on a real chart.',
    view:{type:'real',title:'the midpoint of yesterday\u2019s candle',steps:['Open the daily chart of any stock you follow.','Put the cursor on yesterday\u2019s candle and read its high and its low.','Work out the midpoint. That is where Leila\u2019s manual trail would sit today.','Type it here. This is chart reading only: no order.']},
    input:{type:'fields',fields:[{id:'h',label:'yesterday\u2019s high',unit:'$'},{id:'l',label:'yesterday\u2019s low',unit:'$'},{id:'m',label:'the midpoint',unit:'$'}]},
    solution:{h:52.4,l:50.8,m:51.6},wrong:{h:52.4,l:50.8,m:50.8},
    judge:function(a){var m=cents((a.h+a.l)/2),ok=a.h>=a.l&&P.near(a.m,m,Math.max(.02,(a.h-a.l)*.05));
      return{ok:ok,fields:{m:ok},t:a.h<a.l?'The high has to be above the low. Check the two numbers again.':(ok?'':'('+usd(a.h,2)+' + '+usd(a.l,2)+') ÷ 2 = '+usd(m,2)+'. ')+'A daily close below '+usd(m,2)+' today would end a trade trailed this way. A dip below it during the day would not.'}}}}});

/* ===== 6 · cut it, or give it time? (rules 6 and 7) ===== */
var CUT={A:{fast:1,drop:[.3,.44],left:[25,40]},A2:{fast:1,drop:[.3,.42],left:[10,13]},B:{fast:0,drop:[.31,.42],left:[8,16]},C:{fast:1,drop:[.52,.58],left:[6,12]},D:{fast:0,drop:[.1,.18],left:[28,40]},E:{fast:1,drop:[.52,.58],left:[30,40]}};
function cutVerdict(st,tr,now,left,inv,Sx){var p=pc(chg(tr,now)),nm=tr.kind;
  var W={fastHold:['hold','On '+tr.name+' a drop of '+p+' is still routine: Dominique has seen tech options fall 50% and bounce right back. It is not past about 50%, the stock has not closed below '+usd(inv)+', and '+left+' days are left. Hold on purpose and check on schedule.','Being red is not a rule. Down '+p+' on '+tr.name+', with '+left+' days left and the level intact, is the normal swing of this kind of trade. If that swing is too much to sit through, the position was too big. The plan is not wrong.'],
    slowCut:['cut','Down '+p+' on '+tr.name+'. Dominique: on slower names, 30 to 40% down is the point to get out, because they rarely make it back in time. The same drop on a fast tech stock would be a hold.','This is '+tr.name+', not a fast one. Slow names seldom win back a drop of '+p+' with '+left+' days left. Dominique gets out of these at 30 to 40% down.'],
    fastCut:['cut','Down '+p+' with '+left+' days left. Dominique: past about 50%, cut, unless about a month is left. '+pl(left,'day')+' is not a month. Take back the '+u2(now)+' per share that is left.','It is past about 50% (down '+p+') and only '+left+' days are left. With about a month Dominique would give it time. Without it, she cuts and keeps the '+u2(now)+' per share that is left.'],
    slowHold:['hold','Down '+p+' with '+left+' days left: a small loss with about a month on the contract. Dominique would not close it. On a slow stock her line is 30 to 40% down, and this is not there.','A loss of '+p+' with '+left+' days left is small, and the stock has not closed below '+usd(inv)+'. Selling here is emotion, not data. On a slow stock the line is 30 to 40% down.'],
    inv:['cut','The stock closed at '+usd(Sx,2)+', below '+usd(inv)+'. That is the invalidation you wrote, and it outranks every percent rule. The exit goes in at the next open.','The percent is not the question any more. The stock closed at '+usd(Sx,2)+', below your level of '+usd(inv)+'. The plan says out, at the next open.']}[st];
  return{need:W[0],good:W[1],miss:W[2]}}
function cutStep(o){var tr=o.tr,E=o.st==='monthE',V=E?null:cutVerdict(o.st,tr,o.now,o.left,o.inv,o.Sx),need=E?'hold':V.need,p=pc(chg(tr,o.now));
  return{ask:o.ask,sub:o.sub,hint:o.hint,quick:o.quick,view:o.view,
    input:{type:'choice',options:[{id:'hold',label:'hold',sub:'check again on schedule'},{id:'cut',label:'cut it',sub:'take back what is left'},{id:'forget',label:'stop looking at it',sub:'it has until expiration'}]},
    reveal:{choice:E?['hold','cut']:need},solution:need,wrong:E?'forget':need==='hold'?'cut':'hold',
    judge:function(a){if(a==='forget')return{ok:false,v:'that is drifting.',t:'An option is never set and forget: time comes off it every day. Hold on purpose with a next check on the calendar, or cut. Leaving it to expiration is neither.'};
      if(E)return a==='hold'?{ok:true,t:'Dominique: past about 50% she cuts, unless about a month is left. Here '+o.left+' days are left and the stock has not closed below '+usd(o.inv)+', so she gives it the time she paid for. Sheereen would cut this one early if no catalyst is coming. Both are plans: choose yours before the buy.'}
        :{ok:true,v:'Sheereen\u2019s way.',t:'Cutting a losing 30-day contract early when no catalyst is coming is Sheereen\u2019s approach, and it keeps '+u2(o.now)+' per share. Dominique\u2019s default is different: past about 50% she cuts, unless about a month is left, and here '+o.left+' days are. Both are plans: choose yours before the buy.'};
      return a===need?{ok:true,t:V.good}:{ok:false,v:need==='hold'?'too early.':'this one is a cut.',t:V.miss}},
    then:function(){return o.next||null}}}
S.push({id:'management-cut-or-hold',section:'loser',name:'cut it, or give it time?',
  goal:'Weigh the kind of stock and the time left before cutting a losing contract.',review:'#loser',
  rule:{t:'Past about 50% down, cut, unless about a month is left. On slower stocks, 30 to 40% down is already the point to get out. If you have time, you paid for it: use it.',who:'Dominique'},
  gen:function(r,lvl){
    var C=r.pick(lvl===2?['A','A2','B','B','C','C','D','E','E']:['A','A','A2','A2','B','B','B','C','C','D','D']),sp=CUT[C],left=r.int(sp.left[0],sp.left[1]),passed=r.int(4,7);
    var drop=lvl===2&&C==='A'?r.num(.4,.48):lvl===2&&C==='B'?r.num(.3,.36):r.num(sp.drop[0],sp.drop[1]),tr=mkTrade(r,{fast:sp.fast,dte:left+passed}),u=tr.u;
    var S1=solveS(tr,left,tr.paid*(1-drop)),pre=lead(r,tr,7),post1=go(r,tr.S0,S1,passed,u,.45),now1=tr.val(S1,left),st1={A:'fastHold',A2:'fastHold',B:'slowCut',C:'fastCut',D:'slowHold',E:'monthE'}[C];
    var nx=null,post2=[],k=0,S2,inv,st2;
    if(C==='A')nx=r.pick(['inv','inv','still','still','still']);else if(C==='A2')nx=left<12?r.pick(['deep','deep','inv']):r.pick(['deep','deep','inv','still']);else if(C==='D')nx=r.pick(['slowcut','slowcut','still','still','inv']);
    if(nx==='inv'){k=r.int(2,4);inv=under(P.lo(post1)-u*r.num(.8,1.3),tr.S0);post2=go(r,S1,inv+u*.9,k-1,u,.25);floorLows(post2,inv+u*.05);var o=post2.length?last(post2).c:S1,c=inv-u*r.num(.3,.8);post2.push({o:o,c:c,h:o+u*.15,l:c-u*.25,v:1.4});P.tidy(post2);st2='inv'}
    else if(nx){var d2;if(nx==='deep'){k=left-r.int(6,8);d2=r.num(.52,.6);st2='fastCut'}else if(nx==='slowcut'){k=r.int(4,6);d2=r.num(.31,.4);st2='slowCut'}
      else if(C==='A2'){k=left-r.int(9,10);d2=r.num(.3,.44);st2='fastHold'}else if(C==='A'){k=r.int(3,5);d2=r.num(.3,.45);st2='fastHold'}else{k=r.int(3,5);d2=r.num(.12,.22);st2='slowHold'}
      post2=go(r,S1,solveS(tr,left-k,tr.paid*(1-d2)),k,u,.4)}
    if(nx!=='inv')inv=under(Math.min(P.lo(post1),post2.length?P.lo(post2):1e9)-u*r.num(.8,1.4),tr.S0);
    var c1=pre.concat(post1),line=[{p:inv,t:'wrong on a close below '+usd(inv)}],mk=[{i:6,at:'l',t:'buy',tone:'buy'}],s3=null;
    if(nx){S2=last(post2).c;var left2=left-k,now2=tr.val(S2,left2);
      s3=cutStep({tr:tr,st:st2,now:now2,left:left2,inv:inv,Sx:S2,ask:pl(k,'trading day')+' later. Same question: cut it, or give it time?',
        sub:'Now down '+pc(chg(tr,now2))+' ('+u2(now2)+'), with '+left2+' days left. '+(nx==='inv'?'Today the stock closed at '+usd(S2,2)+', below your level of '+usd(inv)+'.':'The stock has still not closed below '+usd(inv)+'.'),
        view:{type:'chart',tf:'daily',candles:c1.concat(post2),from:c1.length,lines:line,marks:mk}})}
    var s2=cutStep({tr:tr,st:st1,now:now1,left:left,inv:inv,Sx:S1,next:s3,quick:!!s3,ask:'Cut it, or give it time?',
      sub:'It is '+tr.name+'. The contract is down '+pc(chg(tr,now1))+' with '+left+' days left. The stock has not closed below your level, '+usd(inv)+'.',
      hint:'Two questions decide it: how fast is this stock, and how much time is left? Dominique: past about 50% down, cut, unless about a month is left. On a slow stock, 30 to 40% down is already the point to get out.',
      view:{type:'chart',tf:'daily',candles:c1,from:7,lines:line,marks:mk}});
    return pctStep(tr,now1,[['the stock',tr.kind],['paid',u2(tr.paid)],['now',u2(now1),'dn'],['days left',String(left)]],'Day '+passed+' of the trade.',s2)},
  real:function(r){return{ask:'Run the two questions on a loser of your own.',
    view:{type:'real',title:'how fast, and how much time?',steps:['Open a losing option you hold, or your last losing trade in the journal.','Find what you paid, what it is worth now (or what you sold for), and the days that are (or were) left.','Decide honestly: is the stock a fast one or a slow one?','Type it here. Nothing to place or change.']},
    input:{type:'fields',fields:[{id:'paid',label:'what you paid',unit:'$'},{id:'now',label:'worth now, or sold for',unit:'$'},{id:'pct',label:'so it is down',unit:'%'},{id:'left',label:'days left',help:'at that moment'},
      {id:'kind',label:'the stock is',type:'choice',options:[{id:'fast',label:'fast'},{id:'slow',label:'slow'}]}]},
    solution:{paid:2,now:1.2,pct:40,left:12,kind:'fast'},wrong:{paid:2,now:1.2,pct:80,left:12,kind:'fast'},
    judge:function(a){var p=a.paid>0?(a.paid-a.now)/a.paid*100:0,ok=a.paid>0&&P.near(Math.abs(a.pct),Math.abs(p),1.6),t=ok?'':'('+u2(a.paid)+' minus '+u2(a.now)+') ÷ '+u2(a.paid)+' = '+Math.round(p)+'%. ';
      t+=p<=0?'That one is not a loser. Pick a red one.':a.kind==='slow'?(p>=30?'Slow stock, down '+Math.round(p)+'%: that is the 30 to 40% zone where Dominique gets out.':'Slow stock, down '+Math.round(p)+'%: not yet at the 30 to 40% line. The level on the chart still decides.')
        :(p>50?(a.left>=25?'Fast stock, past 50%, but about a month is left: Dominique would give it the time. Sheereen would cut early if no catalyst is coming.':'Fast stock, past 50%, without a month left: Dominique cuts.'):'Fast stock, down '+Math.round(p)+'%: a routine swing for this kind of trade, as long as the level on the chart holds.');
      return{ok:ok,fields:{pct:ok},t:t}}}}});

/* ===== 7 · the countdown (rule 7; stuck point: deep losers near expiration, drifting between hope and selling) ===== */
var CD={long:{left:[18,24],drop:[.25,.4]},mid:{left:[11,14],drop:[.3,.42]},week:{left:[6,8],drop:[.36,.5]},end:{left:[1,2],drop:[.56,.72]},deep:{left:[2,3],drop:[.8,.93]}};
S.push({id:'management-countdown',section:'loser',name:'the countdown',
  goal:'Let the time left change the decision: hold early, decide at a week, salvage at the end.',review:'#loser',
  rule:{t:'A month left: give it the time you paid for. About a week left: treat it as a same-day trade. One or two days left: salvage what is left with a realistic limit and sell by hand before the last day. Do not hold to expiration.',who:'Dominique'},
  gen:function(r,lvl){
    var start=r.pick(lvl===0?['long','long','week','end']:['long','long','long','long','week','week','week','end','end','end']);
    var path=start==='long'?(lvl>0&&r.chance(.4)?['long','mid','week']:['long','week']):start==='week'?['week']:[lvl===2&&r.chance(.6)?'deep':'end'];
    var L0=r.int(CD[path[0]].left[0],CD[path[0]].left[1]),passed=start==='long'?r.int(3,5):start==='week'?r.int(13,22):r.int(18,26),tr=mkTrade(r,{fast:true,dte:L0+passed}),u=tr.u;
    function at(stage,left){var d=r.num(CD[stage].drop[0],CD[stage].drop[1]),Sx=solveS(tr,left,tr.paid*(1-d));return{stage:stage,left:left,S:Sx,now:tr.val(Sx,left)}}
    var st=[at(path[0],L0)];
    if(path[0]==='deep'&&st[0].S>tr.S0-u*1.6){path=['end'];L0=Math.min(L0,2);st=[at('end',L0)]}
    for(var i=1;i<path.length;i++)st.push(at(path[i],r.int(CD[path[i]].left[0],CD[path[i]].left[1])));
    var deep=path[0]==='deep',cand,from0,mk=[];
    if(passed<=6){cand=lead(r,tr,6).concat(go(r,tr.S0,st[0].S,passed,u,.45));from0=6;mk=[{i:5,at:'l',t:'buy',tone:'buy'}]}
    else cand=go(r,tr.S0+(st[0].S-tr.S0)*.3+u*r.num(-1,1),st[0].S,12,u,.5);
    var segs=[cand];for(i=1;i<st.length;i++)segs.push(go(r,st[i-1].S,st[i].S,st[i-1].left-st[i].left,u,.45));
    var lowAll=1e9;segs.forEach(function(g){lowAll=Math.min(lowAll,P.lo(g))});
    var inv=deep?under(Math.min(st[0].S+u*r.num(.5,1.1),tr.S0-u*.5),tr.S0):under(lowAll-u*r.num(.8,1.4),tr.S0),line=[{p:inv,t:(deep?'your level was ':'wrong on a close below ')+usd(inv)}];
    var OPT=[{id:'hold',label:'hold, and check on schedule',sub:'there is still time on this contract'},{id:'today',label:'make today the decision day',sub:'take the best exit today offers, and be out'},
      {id:'lotto',label:'call it a lottery ticket',sub:'decide to risk what is left, and stop watching'},{id:'drift',label:'wait for it to come back',sub:'no date, no level, just watch'}];
    // the last step for the short end: the salvage order
    var e=path[0]==='week'?at('end',r.int(1,2)):st[st.length-1],itm=e.S>tr.K,lo=cents(e.now*r.num(.78,.9)),hi=cents(e.now*r.num(1.12,1.3)),good=cents((e.now+hi)/2);
    var lim={quick:true,ask:(path[0]==='week'?'Say the exit did not happen. Now '+pl(e.left,'day')+(e.left===1?' is':' are')+' left':'Good. Now place it')+': what limit price has a real chance to fill?',
      sub:'The contract is at '+u2(e.now)+' ('+updn(tr,e.now)+'). Today it traded between '+u2(lo)+' and '+u2(hi)+'.',
      hint:'Pick a price the market has already shown today. The price that gets the whole loss back has not been seen for days.',
      view:{type:'facts',title:pl(e.left,'day')+' left',rows:[['paid',u2(tr.paid)],['now',u2(e.now),'dn'],['today\u2019s low',u2(lo)],['today\u2019s high',u2(hi)],['to get back to even',u2(tr.paid),'soft']]},
      input:{type:'fields',style:'ticket',title:'sell to close · good till cancelled',fields:[{id:'lim',label:'limit price',unit:'$'},
        {id:'then',label:'if it has not filled by the last morning',type:'choice',options:[{id:'hand',label:'sell it by hand'},{id:'wait',label:'leave the limit and wait'},{id:'exp',label:'let it expire'}]}]},
      solution:{lim:good,then:'hand'},wrong:{lim:tr.paid,then:'wait'},
      judge:function(a){var f={lim:a.lim<=hi+.005&&a.lim>=lo*.6,then:a.then==='hand'},ok=f.lim&&f.then,t='';
        if(!f.lim)t+=a.lim>hi?'A limit of '+u2(a.lim)+' is above anything it traded at today ('+u2(lo)+' to '+u2(hi)+'). With '+pl(e.left,'day')+' left, a price it has not shown is a wish. ':'That is far under where it is trading. You do not need to give it away: it traded between '+u2(lo)+' and '+u2(hi)+' today. ';
        else t+='It traded between '+u2(lo)+' and '+u2(hi)+' today, so '+u2(a.lim)+' is a price the market has already shown. You will not get the whole loss back, and that is not the job now. ';
        t+=f.then?'And if it has not filled by the last morning, you sell by hand. ':'If the limit has not filled by the last morning, sell by hand: waiting on it or letting it expire hands the rest away. ';
        t+=itm?'This call is in the money, so held into the last afternoon the broker would exercise it or close it for you.':'Never let the last day decide for you.';
        return{ok:ok,fields:f,t:t}}};
    function stageStep(i,next){var q=st[i],g=q.stage,p=pc(chg(tr,q.now)),need=g==='long'||g==='mid'?'hold':'today',cands=[].concat.apply([],segs.slice(0,i+1)),fr=i===0?from0:cands.length-segs[i].length,ago=passed+(L0-q.left);
      var W={long:'With '+q.left+' days left there is time on this contract. Down '+p+' on a fast stock is a routine swing, and the stock has not closed below '+usd(inv)+'. Give it the time you paid for, and put the next check on the calendar.',
        mid:q.left+' days left and down '+p+': on a fast stock that is still inside the routine, the level at '+usd(inv)+' is intact, and it is not yet the last week. Hold on purpose. The decision changes at about a week.',
        week:'About a week left changes the job. Dominique treats a contract with about a week left as a same-day trade: from here time decay speeds up, and a stock that only stands still costs you money. Take the best exit today offers: '+u2(q.now)+' per share is still there.',
        end:pl(q.left,'day')+' left and '+u2(q.now)+' of the '+u2(tr.paid)+' is still there. Dominique would not let it go to the last day: get out today or tomorrow, with a limit at a price it has really traded at.',
        deep:'Down '+p+' with '+pl(q.left,'day')+' left. Take the '+u2(q.now)+' per share that is left and use it on a stronger idea. The market does not owe this trade a recovery.'}[g];
      return{ask:i===0?'A losing call. What does the time left say?':'The clock moved. What does the time left say now?',
        sub:(g==='deep'?'The stock closed below your level and the contract was not sold. ':'')+'Bought '+ago+' days ago on '+tr.name+'. '+pl(q.left,'day')+' left. Paid '+u2(tr.paid)+', now '+u2(q.now)+' (down '+p+').'+(g==='deep'?' It is out of the money.':' The stock has not closed below your level, '+usd(inv)+'.'),
        hint:'Look at the days left first. A month: you paid for the time, use it. About a week: it is a same-day trade now. One or two days: salvage what is left.',quick:i>0,
        view:{type:'chart',tf:'daily',candles:cands,from:fr,lines:line,marks:mk},input:{type:'choice',options:OPT},
        reveal:{choice:g==='deep'?['today','lotto']:need},solution:need,wrong:need==='hold'?'drift':'hold',
        judge:function(a){
          if(a===need)return{ok:true,t:W};
          if(a==='lotto')return g==='deep'?{ok:true,v:'an honest exit too.',t:'Leila names two honest exits for a position this far gone: take back what is left, or decide on purpose to risk it and stop hoping. Dominique says the same: sell it for the small value left, or let it expire. This works only because the call is out of the money. What is not fine is drifting between the two.'}
            :{ok:false,v:'there is real money left.',t:u2(q.now)+' per share of the '+u2(tr.paid)+' you paid is still there. That is not a lottery ticket. '+W};
          if(a==='drift')return{ok:false,v:'that is the drift.',t:'Waiting for it to come back has no rule in it: no date, no level. '+(need==='hold'?'Holding is right here, but on purpose: '+W:W)};
          return a==='hold'?{ok:false,v:'the clock changed the trade.',t:W}:{ok:false,v:'too early.',t:W}},
        then:function(){return next||null}}}
    var rep=path[0]==='long'?null:lim;
    for(i=st.length-1;i>=0;i--)rep=stageStep(i,rep);
    return rep},
  real:function(r){return{ask:'Count the days on your own positions.',
    view:{type:'real',title:'which clock are you on?',steps:['Open your positions and look at each option you hold. No open options? Use the last one you held.','Find the one with the fewest days left and count them.','Decide which of the three clocks it is on.','Type it here. Look only: do not place or change any order for this.']},
    input:{type:'fields',fields:[{id:'days',label:'days left on the shortest one'},{id:'mode',label:'so the job is',type:'choice',options:[{id:'long',label:'use the time'},{id:'week',label:'same-day trade'},{id:'end',label:'salvage'}]},
      {id:'exit',label:'a sell order is waiting on it',type:'choice',options:[{id:'yes',label:'yes'},{id:'no',label:'no'}]}]},
    solution:{days:21,mode:'long',exit:'yes'},wrong:{days:2,mode:'long',exit:'no'},
    judge:function(a){var m=a.days>=10?'long':a.days>=4?'week':'end',ok=a.mode===m||(a.days>=9&&a.days<=11&&a.mode!=='end')||(a.days>=3&&a.days<=4&&a.mode!=='long');
      return{ok:ok,fields:{mode:ok},t:(m==='long'?pl(a.days,'day')+' left: there is time on it. Give it the time you paid for, and check on schedule.':m==='week'?pl(a.days,'day')+' left: about a week. Dominique treats that as a same-day trade: decide today, do not carry it for days.':pl(a.days,'day')+' left: salvage. A limit at a price it has really traded at, and out by hand before the last day.')+(a.exit==='no'?' And no sell order is waiting on it: that is the first thing to fix, yourself, in your broker.':'')}}}}});

/* ===== 8 · the roll button (rule 8) ===== */
S.push({id:'management-roll-offer',section:'loser',name:'the roll button',
  goal:'See a roll for what it is: close this trade, open a new one. Then judge the new one on its own.',review:'#loser',
  rule:{t:'Rolling is not a rescue. It is selling this contract, which locks in the loss, and buying another one. Leila: no difference between closing it and opening a new one, and taking a roll.',who:'Dominique and Leila'},
  gen:function(r,lvl){
    var cs=r.pick(['dead','time','fresh']),left=cs==='dead'?r.int(8,20):cs==='time'?r.int(24,35):r.int(4,6),passed=r.int(4,7),n=r.int(1,3),tr=mkTrade(r,{fast:true,dte:left+passed,n:n}),u=tr.u,pre=lead(r,tr,7),post,inv,St;
    if(cs==='dead'){inv=under(tr.S0-u*r.num(1.8,2.8),tr.S0);post=go(r,tr.S0,inv+u*.9,passed-1,u,.3);floorLows(post,inv+u*.05);var o=last(post).c,c=inv-u*r.num(.3,.9);post.push({o:o,c:c,h:o+u*.15,l:c-u*.25,v:1.4});P.tidy(post);St=last(post).c}
    else{St=solveS(tr,left,tr.paid*(1-(cs==='time'?r.num(.3,.45):r.num(.4,.52))));post=go(r,tr.S0,St,passed,u,.45);inv=under(P.lo(post)-u*r.num(.7,1.3),tr.S0)}
    var now=tr.val(St,left),add=r.pick([28,35]),newP=cents(P.opt('call',St,tr.K,left+add,tr.iv).p),net=cents(newP-now),lock=cents((tr.paid-now)*100*n),risk=cents(newP*100*n),p=pc(chg(tr,now));
    var need={dead:'close',time:'keep',fresh:'new'}[cs];
    var W={dead:'The stock closed at '+usd(St,2)+', below your level of '+usd(inv)+'. The idea is wrong, so this trade is over: sell and take the '+usd(lock)+' loss. A new contract on the same broken idea fails the first question of any plan.',
      time:'Nothing here needs fixing. The stock has not closed below '+usd(inv)+', '+left+' days are left, and down '+p+' on a fast stock is a routine swing. A roll would lock in '+usd(lock)+' and put '+usd(risk)+' into the same idea, to buy time you already have.',
      fresh:'The idea still holds: the stock has not closed below '+usd(inv)+'. But only '+left+' days are left, and about a week or less is a same-day trade. Close this one. The '+(left+add)+'-day contract is then a brand-new trade: '+usd(risk)+' at risk, its own target, its own level. Take it only if you would open it today with nothing to win back.'}[cs];
    var s2={ask:'Now the decision. What do you do with this position?',
      sub:'A roll is two orders: close this trade, open a new one. The old contract is down '+p+' with '+left+' days left. '+(cs==='dead'?'Today the stock closed at '+usd(St,2)+', below your level of '+usd(inv)+'.':'The stock has not closed below your level, '+usd(inv)+'.'),
      hint:'Split it in two. First: does the plan say this trade is over, by the level or by the clock? Then: would you open the new contract today as a fresh trade, with its own plan?',
      view:{type:'chart',tf:'daily',candles:pre.concat(post),from:7,lines:[{p:inv,t:'wrong on a close below '+usd(inv)}],marks:[{i:6,at:'l',t:'buy',tone:'buy'}]},
      input:{type:'choice',options:[{id:'roll',label:'tap roll',sub:'more time will fix it'},{id:'close',label:'close it and stop',sub:'this idea is done'},{id:'new',label:'close it, then plan a new trade',sub:'the later contract must pass its own plan'},{id:'keep',label:'do neither',sub:'this contract still has its time and its plan'}]},
      reveal:{choice:cs==='fresh'?['new','close']:need},solution:need,wrong:'roll',
      judge:function(a){if(a===need)return{ok:true,t:W};
        if(a==='roll')return{ok:false,v:'not a rescue.',t:'The button sells the old contract and buys a new one, and it skips the only question that matters: would you open that new trade today? '+W};
        if(cs==='fresh'&&a==='close')return{ok:true,v:'also fine.',t:'Closing and stopping keeps your money and your attention for the next setup, and that is never wrong. The other honest path: plan the '+(left+add)+'-day contract as a brand-new trade and take it only if it passes on its own.'};
        return{ok:false,t:W}}};
    return{ask:'The app offers a "roll". Before any decision: what would one tap really do to your money?',
      sub:'You hold '+pl(n,'contract')+', bought at '+u2(tr.paid)+'.',quick:true,
      hint:'Selling the old contract makes the loss real: (paid minus the sale price) × 100 × contracts. The new contract costs its full price, not the "net cost" on the screen.',
      view:{type:'facts',cards:[{title:'your position',rows:[['position',n+' × '+tr.label],['paid',u2(tr.paid)],['days left',String(left)]]},
        {title:'the roll screen',rows:[['sell to close · '+left+' days',u2(now)],['buy to open · '+(left+add)+' days',u2(newP)],['net cost, per share',u2(net)]]}]},
      input:{type:'fields',fields:[{id:'lock',label:'loss locked in on the old '+(n===1?'contract':'contracts'),unit:'$'},{id:'risk',label:'money now riding on the new '+(n===1?'contract':'contracts'),unit:'$'}]},
      solution:{lock:lock,risk:risk},wrong:{lock:0,risk:cents(net*100*n)},
      judge:function(a){var f={lock:near$(Math.abs(a.lock),lock),risk:near$(a.risk,risk)},ok=f.lock&&f.risk;
        return{ok:ok,fields:f,t:(f.lock?'':a.lock===0?'The loss does not wait for later. ':'')+'Selling at '+u2(now)+' what you bought at '+u2(tr.paid)+' locks in '+u2(tr.paid-now)+' per share: '+usd(lock)+' on '+pl(n,'contract')+'. '
          +(f.risk?'':near$(a.risk,net*100*n)?'The net cost is only the extra cash. ':'')+'The new contract costs '+u2(newP)+' per share, so '+usd(risk)+' is at risk in it, not the '+u2(net)+' shown as net cost. Two orders: one closes a losing trade, one opens a new trade.'}},
      then:function(){return s2}}},
  real:function(r){return{ask:'Work out what a roll would do on a position of your own.',
    view:{type:'real',title:'the two orders inside a roll',steps:['Pick one option you hold now, or your last one from the journal.','Find what you paid and what it is worth now, per share.','Look up the price of the same strike about a month later in the chain.','Type them here. Look only: do not open or confirm a roll.']},
    input:{type:'fields',fields:[{id:'paid',label:'what you paid',unit:'$'},{id:'now',label:'worth now',unit:'$'},{id:'later',label:'the later contract costs',unit:'$'},{id:'res',label:'result locked in on one contract by closing',unit:'$',help:'a loss is a minus number'},{id:'risk',label:'at risk in one new contract',unit:'$'}]},
    solution:{paid:3,now:1.8,later:3.4,res:-120,risk:340},wrong:{paid:3,now:1.8,later:3.4,res:0,risk:160},
    judge:function(a){var res=cents((a.now-a.paid)*100),risk=cents(a.later*100),f={res:near$(a.res,res),risk:near$(a.risk,risk)};
      return{ok:f.res&&f.risk,fields:f,t:'Closing makes '+money(res)+' real on each contract. The new contract puts '+usd(risk)+' at risk. Those are two separate trades. The second one needs its own reason, target and level before it deserves the money.'}}}}});

/* ===== 9 · the reason is gone (rule 2), then log it or name the path ===== */
S.push({id:'management-reason-gone',section:'loser',name:'the reason is gone',
  goal:'Tell a headline that breaks the reason for the trade from one that is only noise.',review:'#loser',
  rule:{t:'Three legitimate exits: the target fills, the invalidation level is reached, or the reason for the trade disappears, such as a sudden headline reversing the setup.',who:'Dominique'},
  gen:function(r,lvl){
    var cs=r.pick(lvl===0?['gone','gone','noise','noise']:['gone','gone','gone','gone','noise','noise','noise','market','market']),W=r.pick(WHY),n=r.int(1,3),passed=r.int(3,6),left=r.int(18,34),tr=mkTrade(r,{fast:true,dte:left+passed,n:n}),u=tr.u;
    var pre=lead(r,tr,7),post=go(r,tr.S0,tr.S0+u*(cs==='market'?-r.num(1,2):r.num(-1,1.4)),passed,u,.45),St=last(post).c,now=tr.val(St,left),tgt=over(Math.max(P.hi(post),tr.S0)+u*r.num(2.5,4),tr.S0);
    var head=cs==='gone'?W.gone:cs==='noise'?W.noise:'The whole market is down today after a weak economic report.',gone=cs==='gone',res=cents((now-tr.paid)*100*n);
    var out=gone?null:r.pick(lvl===0?['win','lose','hold']:['win','lose','hold','wick']),k=r.int(3,5),post2=[],inv,i;
    if(out==='lose'){inv=under(P.lo(post)-u*r.num(.8,1.3),tr.S0);post2=go(r,St,inv+u*.9,k-1,u,.25);floorLows(post2,inv+u*.05);var o=last(post2).c,c=inv-u*r.num(.3,.8);post2.push({o:o,c:c,h:o+u*.15,l:c-u*.25,v:1.4})}
    else if(out==='win'){post2=go(r,St,tgt-u*.9,k-1,u,.3);for(i=0;i<post2.length;i++)post2[i].h=Math.min(post2[i].h,Math.max(post2[i].o,post2[i].c,tgt-u*.1));var o2=last(post2).c;post2.push({o:o2,c:tgt-u*r.num(-.3,.5),h:tgt+u*r.num(.12,.5),l:o2-u*.2,v:1.5})}
    else if(out)post2=go(r,St,St+u*r.num(-1,1),k,u,.4);
    P.tidy(post2);
    if(out!=='lose'){inv=under(Math.min(P.lo(post),post2.length?P.lo(post2):1e9)-u*r.num(.8,1.4),tr.S0);if(out==='wick'){var w=last(post2);w.l=cents(inv-u*r.num(.25,.6))}}
    var e=post2.length?last(post2):null,all=pre.concat(post),need2=out==='win'?'win':out==='lose'?'lose':'hold';
    var PATH=[{id:'win',label:'manage a winner',sub:'the target condition has happened'},{id:'lose',label:'manage a loser',sub:'the invalidation condition has happened'},{id:'hold',label:'stay with the trade',sub:'neither has happened'}];
    var sPath=out?{quick:true,ask:pl(k,'day')+' later. Which path is this trade on now?',
      sub:'The plan: take profit if the stock reaches '+usd(tgt)+', wrong on a daily close below '+usd(inv)+'. Today: high '+usd(e.h,2)+', low '+usd(e.l,2)+', close '+usd(e.c,2)+'.',
      view:{type:'chart',tf:'daily',candles:all.concat(post2),from:all.length,lines:[{p:tgt,t:'target '+usd(tgt)},{p:inv,t:'wrong on a close below '+usd(inv)}],marks:[{i:6,at:'l',t:'buy',tone:'buy'}]},
      input:{type:'choice',options:PATH},reveal:{choice:need2},solution:need2,wrong:need2==='hold'?'lose':'hold',
      judge:function(a){var t=out==='win'?'Today\u2019s high was '+usd(e.h,2)+': the stock reached '+usd(tgt)+'. The target condition has happened, so the planned exit is carried out. No waiting for more, no new target.'
          :out==='lose'?'Today closed at '+usd(e.c,2)+', below '+usd(inv)+'. The invalidation condition has happened: exit at the next open and log it.'
          :out==='wick'?'The low went under the level, to '+usd(e.l,2)+', but the close is '+usd(e.c,2)+', above '+usd(inv)+'. The plan named the close. And '+usd(tgt)+' has not been reached. Neither condition has happened: nothing to do.'
          :'The stock has not reached '+usd(tgt)+' and has not closed below '+usd(inv)+'. Neither condition has happened, so there is nothing to carry out. Check again tomorrow.';
        return a===need2?{ok:true,t:t}:{ok:false,v:out==='wick'&&a==='lose'?'a wick is not a close.':null,t:t}}}:null;
    var sLog={quick:true,ask:'She sold at '+u2(now)+'. Now the journal: what is the exit reason, and the result?',sub:'She held '+pl(n,'contract')+', paid '+u2(tr.paid)+'.',
      view:{type:'facts',title:'the trade',rows:[['contracts',String(n)],['paid',u2(tr.paid)],['sold',u2(now),now>=tr.paid?'up':'dn']]},
      input:{type:'fields',fields:[{id:'why',label:'exit reason',type:'choice',options:[{id:'target',label:'target'},{id:'inval',label:'invalidation'},{id:'gone',label:'reason gone'},{id:'fear',label:'got nervous'}]},{id:'res',label:'result',unit:'$',help:'a loss is a minus number'}]},
      solution:{why:'gone',res:res},wrong:{why:'fear',res:cents((now-tr.paid)*n)},
      judge:function(a){var f={why:a.why==='gone',res:near$(a.res,res)},ok=f.why&&f.res;
        return{ok:ok,fields:f,t:(f.why?'':'Not nerves, and not the level: the stock never closed below '+usd(inv)+'. She sold because the written reason disappeared. ')+'Exit reason: reason gone. Result: ('+u2(now)+' minus '+u2(tr.paid)+') × 100 × '+n+' = '+money(res)+'. '
          +(res<0?'A loss that followed the plan is a cost of doing business. ':'A gain, and it followed the plan. ')+'Logged the same day, this trade can teach you something later.'}}};
    var JT={gone:'The reason she wrote down was "'+W.why+'" This headline takes it away. The stock is at '+usd(St,2)+', still above '+usd(inv)+', but that level tests a different thing. A reason that disappears is one of the three legitimate exits: she sells, '+updn(tr,now)+', and logs it.',
      noise:'Her reason was "'+W.why+'" This headline does not touch it. The stock is above '+usd(inv)+' and the target has not been reached. Headlines are useful for a scalp and a distraction in a held position (Leila). The plan is intact.',
      market:'Her reason was about the company, and nothing about the company changed. A red day for the whole market is what Dominique calls a today problem, not a trend. The stock is above '+usd(inv)+', so the plan is intact.'}[cs];
    return{ask:'A headline just hit. What does she do with the trade?',sub:'Day '+passed+' of the trade. The stock has not closed below her level.',
      hint:'Hold the headline next to the reason she wrote down. If it takes that reason away, the trade is over even with the price above the level. If it does not touch the reason, it is noise.',
      view:{type:'facts',cards:[{title:'her plan, written before the buy',rows:[['take profit','stock at '+usd(tgt)],['wrong if','daily close under '+usd(inv)]],note:'The reason: '+W.why},
        {title:'right now',rows:[['stock',usd(St,2)],['paid',u2(tr.paid)],['contract now',u2(now)+' ('+updn(tr,now)+')',now<tr.paid?'dn':'up'],['days left',String(left)]],note:'This morning\u2019s headline: '+head}]},
      input:{type:'choice',options:[{id:'exit',label:'exit now',sub:'the reason she wrote down is gone'},{id:'hold',label:'hold',sub:'the reason and the level are both intact'},{id:'hedge',label:'keep it and buy a put',sub:'protect it until things are clearer'},{id:'move',label:'lower the level',sub:'give it room for the news'}]},
      reveal:{choice:gone?'exit':'hold'},solution:gone?'exit':'hold',wrong:gone?'hold':'exit',
      judge:function(a){if(a==='hedge')return{ok:false,v:'now there are two trades.',t:'Buying a put against a call does not protect it. Dominique: it leaves you double-exposed, paying for both sides. '+JT};
        if(a==='move')return{ok:false,v:'that rewrites the plan.',t:'A level only moves the way the plan said it could, written before the buy. '+JT};
        return(a==='exit')===gone?{ok:true,t:JT}:{ok:false,v:gone?'the price is not the test here.':'that headline is noise.',t:JT}},
      then:function(){return gone?sLog:sPath}}},
  real:function(r){return{ask:'Check your own plan for the third exit.',
    view:{type:'real',title:'is the reason written down?',steps:['Open the plan of a trade you hold now, or of your last trade.','Look for the reason you took it, in one sentence.','Ask: if that reason disappeared tomorrow with the price still above my level, what does my plan tell me to do?','Answer here. Nothing to place or change.']},
    input:{type:'fields',fields:[{id:'has',label:'the reason is written down',type:'choice',options:[{id:'yes',label:'yes'},{id:'no',label:'no'}]},
      {id:'says',label:'if the reason goes, my plan says',type:'choice',options:[{id:'exit',label:'exit'},{id:'hold',label:'hold until the level breaks'},{id:'none',label:'it does not say'}]}]},
    solution:{has:'yes',says:'exit'},wrong:{has:'no',says:'none'},
    judge:function(a){var ok=a.has==='yes'&&a.says==='exit';return{ok:ok,t:ok?'Then all three exits are in your plan: the target, the level, and the reason. When a headline comes you will know which one to check.'
      :a.has!=='yes'?'Without a written reason, no headline can ever be checked against it, and every headline feels like a signal. Write the reason in one sentence on your next plan.':'Add one line to your plan: if the reason for the trade is gone, I exit, even above my level. That is the third legitimate exit.'}}}}});

/* ===== 10 · a scalp stays a scalp (stuck point: changing the trade type mid-flight) ===== */
S.push({id:'management-scalp-stays-scalp',section:'stay',name:'a scalp stays a scalp',
  goal:'When a scalp stalls, end it by its own rules. Do not let it become a swing on hope.',review:'#stay',
  rule:{t:'In as a scalp, it stalls, and it becomes a swing on hope: that is the poison. Any plan can be right. Abandoning it mid-trade is what costs the money and the trust in yourself.',who:'Leila'},
  gen:function(r,lvl){
    var cs=r.pick(lvl===0?['stallShort','level','inside','inside']:['stallShort','stallShort','stallShort','stallLong','stallLong','level','level','inside','inside','inside','inside']);
    var far=cs==='stallLong'||(cs==='inside'&&lvl>0&&r.chance(.35)),tr=mkTrade(r,{fast:true,dte:far?r.int(21,28):r.int(3,7)}),S0=tr.S0,u5=S0*.003,lv=fl(S0-u5*r.num(1.5,2.3),S0>=100?.25:.1);
    var g=r.pick([.15,.2,.25]),lim=cents(tr.paid*(1+g)),t0=r.pick([590,605,620,815]),win=r.pick([45,60]),dl=t0+win,nC=win/5,D=under(S0*(1-r.num(.03,.05)),S0);
    var pre=go(r,S0-u5*r.num(2,3.5),S0,8,u5,.5),line=[{p:lv,t:'out on a 5-minute close below '+usd(lv)}],mk=[{i:7,at:'h',t:'buy',tone:'buy'}];
    function drift(from,n){return floorLows(go(r,from,S0-u5*r.num(.2,.9),n,u5,.4),lv+u5*.04)}
    function breakDown(from,n){var a=floorLows(go(r,from,lv+u5*.6,n-1,u5,.3),lv+u5*.04),o=a.length?last(a).c:from,c=lv-u5*r.num(.35,.9);a.push({o:o,c:c,h:o+u5*.2,l:c-u5*.3,v:1.5});return P.tidy(a)}
    var OPT=[{id:'exit',label:'close it',sub:'the scalp plan says out'},{id:'hold',label:'hold',sub:'the scalp plan is still running'},{id:'hope',label:'keep it as a swing',sub:'it has days left, it will come back'},{id:'convert',label:'zoom out and write a new plan first',sub:'new level, new target, enough time: keep it only if it passes'}];
    function step(cands,from,trig,mins,next,first){var St=last(cands).c,now=tr.val(St,tr.dte),tm=clock(t0+mins),need=trig?'exit':'hold',ud=updn(tr,now),dd=pl(tr.dte,'day');
      var planS='The plan: scalp. Sell order waiting at '+u2(lim)+' (+'+Math.round(g*100)+'%). Out if a 5-minute candle closes below '+usd(lv)+', or at '+clock(dl)+' if the target has not come.';
      var W=trig==='time'?'The plan gave it until '+clock(dl)+' and the target did not come. That is a written condition, so the scalp is over: close it, '+ud+'.'
        :trig==='level'?'A 5-minute candle closed at '+usd(St,2)+', below '+usd(lv)+'. That is the scalp\u2019s own exit: close it, '+ud+'.'
        :'It is '+tm+'. The plan gave it until '+clock(dl)+', no 5-minute candle has closed below '+usd(lv)+', and the sell order is waiting at '+u2(lim)+'. Nothing has happened, so there is nothing to do. The contract being '+ud+' is not a rule.';
      return{ask:first?'The scalp is red and going nowhere. What now?':'More candles. What now?',
        sub:planS+' It is '+tm+'. Paid '+u2(tr.paid)+', now '+u2(now)+' ('+ud+'). The contract has '+dd+' left.'+(far&&trig?' On the daily chart the stock is in an uptrend, above support at '+usd(D)+'.':''),quick:!first,
        hint:'A scalp has two written exits besides the target: the level and the clock. If one has happened, it is over. If neither has, it is still a scalp. It never turns into a swing just because it is red.',
        view:{type:'chart',tf:'5 min',candles:cands,from:from,lines:line,marks:mk},input:{type:'choice',options:OPT},
        reveal:{choice:trig&&far?['exit','convert']:need},solution:need,wrong:trig?'hope':'exit',
        judge:function(a){
          if(a===need)return{ok:true,t:W+(trig&&far?' Leila does one other thing on purpose in this spot: she zooms out and writes a new plan first. That is possible here only because '+dd+' are left.':'')};
          if(a==='hope')return{ok:false,v:'that is the poison.',t:'In as a scalp, it stalls, and it becomes a swing on hope: no new level, no new target, just "it will come back". Leila calls that the poison. '+W};
          if(a==='convert'){if(trig&&far)return{ok:true,v:'Leila\u2019s way.',t:'Leila sometimes converts a stalled scalp on purpose: she zooms out from the monthly to the daily chart, marks the levels and asks if a longer target exists. She buys three to four weeks out so that this is possible, and '+dd+' are left here. It only counts with the new level and target written down first. Closing it now, as the scalp plan said, is just as right.'};
            return{ok:false,t:trig?'Zooming out only works when the contract has the time, and this one has '+dd+' left. Dominique treats about a week or less as a same-day trade. '+W:'There is nothing to convert. '+W}}
          return a==='exit'?{ok:false,v:'too early.',t:'No written condition has happened yet. '+W}:{ok:false,v:'the plan says out.',t:(trig==='time'?'The clock is as real an exit as the level. ':'')+W}},
        then:function(){return next||null}}}
    var k,p1,s2=null;
    if(cs==='inside'){k=r.int(4,nC-4);p1=drift(S0,k);var nx=r.pick(['time','time','time','level','still','still']),j,p2;
      if(nx==='time'){j=nC-k;p2=drift(last(p1).c,j)}else if(nx==='level'){j=r.int(2,nC-k-1);p2=breakDown(last(p1).c,j)}else{j=r.int(2,nC-k-2);p2=drift(last(p1).c,j)}
      var c1=pre.concat(p1);s2=step(c1.concat(p2),c1.length,nx==='still'?null:nx,(k+j)*5,null,false);return step(c1,8,null,k*5,s2,true)}
    if(cs==='level'){k=r.int(3,nC-2);return step(pre.concat(breakDown(S0,k)),8,'level',k*5,null,true)}
    return step(pre.concat(drift(S0,nC)),8,'time',win,null,true)},
  real:function(r){return{ask:'Check whether your short trades stayed short.',
    view:{type:'real',title:'planned as, ended as',steps:['Open your journal or order history and find your last trade that was meant to be quick.','What did you plan it as when you bought?','How did it actually end?','Answer here. Nothing to place or change.']},
    input:{type:'fields',fields:[{id:'plan',label:'I planned it as a',type:'choice',options:[{id:'scalp',label:'scalp'},{id:'day',label:'day trade'},{id:'swing',label:'swing'}]},
      {id:'end',label:'it ended as a',type:'choice',options:[{id:'scalp',label:'scalp'},{id:'day',label:'day trade'},{id:'swing',label:'swing'}]},
      {id:'new',label:'if it changed, I wrote a new level and target first',type:'choice',options:[{id:'yes',label:'yes'},{id:'no',label:'no'},{id:'na',label:'it did not change'}]}]},
    solution:{plan:'scalp',end:'scalp','new':'na'},wrong:{plan:'scalp',end:'swing','new':'no'},
    judge:function(a){var same=a.plan===a.end,ok=same||a['new']==='yes';
      return{ok:ok,t:same?'It ended as the kind of trade you planned. That is what makes your results mean something.':ok?'You changed it on purpose, with a new level and target written first. That is Leila\u2019s conversion, and it needs enough time on the contract to work.':'Planned as one kind of trade, ended as another, with no new plan in between. That is the pattern Leila calls the poison. On the next quick trade, write the time you will be out by before you buy.'}}}}});

/* ===== 11 · after a loss (rule 11) ===== */
S.push({id:'management-after-a-loss',section:'execute',name:'after a loss',
  goal:'Add up the realized losses, check them against the limits, and decide if a new trade is allowed.',review:'#execute',
  rule:{t:'A planned loss is a cost of doing business. It cannot be won back, and going back in to try is a revenge trade. Daily and weekly limits count only realized losses: when one is reached, no new entries.',who:'Leila'},
  gen:function(r,lvl){
    var cs=r.pick(['day','week','revenge','fine']),A=r.pick([2500,4000,5000,8000,10000,15000,20000]),dp=r.pick([3,4]),wp=r.pick([6,8]),dL=A*dp/100,wL=A*wp/100,rd=function(x){return Math.max(5,Math.round(x/5)*5)},T,E;
    if(cs==='day'){T=rd(dL*r.num(1,1.2));if(T<dL)T+=5;E=wL*.9-T>15?rd(Math.min(wL*.9-T-5,dL*r.num(.2,.7))):0}
    else if(cs==='week'){T=Math.min(rd(dL*r.num(.4,.85)),dL-5);E=rd(wL*r.num(1,1.12)-T);if(T+E<wL)E+=5}
    else{T=Math.min(rd(dL*r.num(.3,.7)),dL-5);E=r.chance(.6)?Math.min(rd(dL*r.num(.2,.6)),Math.floor((wL*.8-T)/5)*5):0;if(E<5)E=0}
    var two=T>=20&&r.chance(.5),t1=two?rd(T*r.num(.35,.6)):T,t2=T-t1,U=rd(dL*r.num(.3,.9)),wk=T+E,showU=lvl>0;
    var rows=[];if(E)rows.push([r.pick(['Monday','Tuesday'])+' · call sold at a loss','-'+usd(E),'dn']);
    if(two)rows.push(['today, 9:50 · call sold at a loss','-'+usd(t2),'dn']);rows.push(['today, 10:40 · call sold at its invalidation','-'+usd(t1),'dn']);
    var cards=[{title:'the account and her written limits',rows:[['account',usd(A)],['daily loss limit',dp+'%'],['weekly loss limit',wp+'%']]},{title:'closed this week',rows:rows}];
    if(showU)cards.push({title:'still open',rows:[['one call, not sold','-'+usd(U)+' on paper','soft']]});
    var idea=cs==='revenge'?'The same stock is bouncing. No plan is written. The thought: twice the usual size, and the morning\u2019s loss is back by the close.'
      :'A stock from her watchlist breaks out the way her written entry rules describe. She has the plan ready: entry, target, the level where it is wrong, her usual size.';
    var need={day:'day',week:'week',revenge:'skip',fine:'take'}[cs];
    var W={day:'Today\u2019s realized losses are '+usd(T)+' and her daily limit is '+usd(dL)+' ('+dp+'% of '+usd(A)+'). The limit is reached, so there are no new entries today, however good the setup looks. The week is at '+usd(wk)+' of '+usd(wL)+', so tomorrow she can trade again.',
      week:'This week\u2019s realized losses are '+usd(wk)+' and her weekly limit is '+usd(wL)+' ('+wp+'% of '+usd(A)+'). Leila: when that happens I close my laptop, I am done for the week. It stops new entries only. What is still open stays managed by its own plan.',
      revenge:'The limits would allow a trade: '+usd(T)+' of '+usd(dL)+' today, '+usd(wk)+' of '+usd(wL)+' this week. But this is not a trade, it is a way to win the loss back: no plan, double size. The loss was a cost of doing business. It cannot be won back.',
      fine:'The limits allow it: '+usd(T)+' of '+usd(dL)+' today, '+usd(wk)+' of '+usd(wL)+' this week. And this trade stands on its own plan, at her usual size, with no loss to win back. A loss does not ban the next good trade. It only bans the revenge one.'}[cs];
    var s2={ask:'An hour later a new idea shows up. What does she do?',sub:'Her limits count realized losses only: positions already closed.',
      hint:'Check the two limits first. If both leave room, ask what the trade is for: its own plan, or winning the loss back?',
      view:{type:'facts',cards:[{title:'where she stands',rows:[['lost today',usd(T)],['daily limit',usd(dL)],['lost this week',usd(wk)],['weekly limit',usd(wL)]]},{title:'the new idea',note:idea}]},
      input:{type:'choice',options:[{id:'take',label:'take the trade',sub:'the limits allow it and it has its own plan'},{id:'skip',label:'no trade',sub:'it is only there to win the money back'},{id:'day',label:'done for today',sub:'the daily loss limit is reached'},{id:'week',label:'done for the week',sub:'the weekly loss limit is reached'}]},
      reveal:{choice:need},solution:need,wrong:need==='take'?'day':'take',
      judge:function(a){return a===need?{ok:true,t:W}:{ok:false,v:a==='take'?(cs==='revenge'?'that is a revenge trade.':'the limit says no.'):null,t:W}}};
    var sol={dlim:dL,today:T,week:wk};
    return{ask:'She just closed a loser at its invalidation. Before anything else: where does she stand?',
      sub:'Her limits are a share of the account. They count what is already closed.',quick:true,
      hint:'Daily limit = account × the daily percent. Then add up only the trades that are closed'+(showU?': the open one is not a realized loss.':'.'),
      view:{type:'facts',cards:cards},
      input:{type:'fields',fields:[{id:'dlim',label:'her daily limit, in dollars',unit:'$'},{id:'today',label:'realized losses today',unit:'$'},{id:'week',label:'realized losses this week',unit:'$',help:'today included'}]},
      solution:sol,wrong:{dlim:dL,today:T+U,week:wk+U},
      judge:function(a){var f={dlim:near$(a.dlim,dL),today:near$(Math.abs(a.today),T),week:near$(Math.abs(a.week),wk)},ok=f.dlim&&f.today&&f.week,t='';
        if(!f.dlim)t+=dp+'% of '+usd(A)+' is '+usd(dL)+'. ';
        if(!f.today)t+=(showU&&near$(Math.abs(a.today),T+U)?'The open call is not sold, so its '+usd(U)+' is not a realized loss. ':'')+'Closed today: '+(two?usd(t2)+' + '+usd(t1)+' = ':'')+usd(T)+'. ';
        if(!f.week)t+=(showU&&near$(Math.abs(a.week),wk+U)?'Leave the open position out. ':'')+'Closed this week: '+(E?usd(E)+' + '+usd(T)+' = ':'')+usd(wk)+'. ';
        if(ok)t='Daily limit: '+dp+'% of '+usd(A)+' = '+usd(dL)+'. Realized today: '+usd(T)+'. This week: '+usd(wk)+', against a weekly limit of '+usd(wL)+'.'+(showU?' The open call does not count until it is sold.':'');
        return{ok:ok,fields:f,t:t}},
      then:function(){return s2}}},
  real:function(r){return{ask:'Set your own two limits.',
    view:{type:'real',title:'your daily and weekly loss limits',steps:['Open your broker and find the value of your trading account.','Choose a daily and a weekly loss limit as a percent. Leila uses 3 to 4% a day and 6 to 8% a week.','Work both out in dollars and type them here.','Then write them where you will see them before the next trade.']},
    input:{type:'fields',fields:[{id:'acct',label:'trading account',unit:'$'},{id:'dp',label:'my daily limit',unit:'%'},{id:'d',label:'that is',unit:'$'},{id:'wp',label:'my weekly limit',unit:'%'},{id:'w',label:'that is',unit:'$'}]},
    solution:{acct:5000,dp:3,d:150,wp:6,w:300},wrong:{acct:5000,dp:3,d:1500,wp:6,w:300},
    judge:function(a){var d=a.acct*a.dp/100,w=a.acct*a.wp/100,f={d:near$(a.d,d),w:near$(a.w,w)},ok=f.d&&f.w&&a.wp>=a.dp;
      return{ok:ok,fields:f,t:a.wp<a.dp?'The weekly limit should be larger than the daily one. Leila uses 3 to 4% a day and 6 to 8% a week.':(ok?'':'Check the sums: ')+a.dp+'% of '+usd(a.acct)+' is '+usd(d)+' a day, and '+a.wp+'% is '+usd(w)+' a week. They count realized losses only. When one is reached: no new entries, and no winning it back.'}}}}});

/* ===== 12 · sort the journal (rule 12) ===== */
var MIS={late:{fix:'exit at the next open when the level closes broken',name:'held past the level'},bail:{fix:'no selling in the first minutes without a plan condition',name:'bailed in the first red'},
  noexit:{fix:'put the sell order in the minute the buy fills',name:'no sell order placed'},raise:{fix:'leave the target where the plan put it',name:'moved the target up'},type:{fix:'a scalp ends as a scalp',name:'turned a scalp into a swing'}};
function jTrade(r,kind){var a=function(lo,hi){return r.int(lo/5,hi/5)*5};
  if(kind==='target')return{ok:true,res:a(90,260),t:'Sold at the planned target.'};
  if(kind==='inval')return{ok:true,res:-a(60,150),t:'Daily close below the level. Sold at the next open.'};
  if(kind==='gone')return{ok:true,res:r.chance(.5)?-a(40,120):a(20,60),t:'A headline broke the reason. Sold that day, logged "reason gone".'};
  if(kind==='late')return r.chance(.3)?{ok:false,k:kind,res:a(30,90),t:'Daily close below the level. Held anyway. It bounced and she sold green.'}:{ok:false,k:kind,res:-a(280,520),t:'Daily close below the level. Held on. Sold '+r.int(3,6)+' days later.'};
  if(kind==='bail')return{ok:false,k:kind,res:-a(40,110),t:'Sold '+r.int(4,12)+' minutes after the buy, in the first red. No plan condition had happened.'};
  if(kind==='noexit')return{ok:false,k:kind,res:-a(60,200),t:'No sell order placed. It touched the target at lunch. Sold two days later.'};
  if(kind==='raise')return{ok:false,k:kind,res:r.chance(.6)?a(10,50):-a(30,90),t:'The target was reached. Moved it up for more. Sold later, lower.'};
  return{ok:false,k:kind,res:-a(150,320),t:'Planned as a scalp. It stalled, kept it "as a swing" with no new plan.'}}
S.push({id:'management-journal-sort',section:'execute',name:'sort the journal',
  goal:'Sort closed trades by whether the plan was followed, then pick one pattern to work on.',review:'#execute',
  rule:{t:'Log every trade: what was planned and what was done. Review the batch, then change one thing. Win rate is the wrong scoreboard: nine wins in ten can still lose money.',who:'Leila'},
  gen:function(r,lvl){
    var keys=r.shuffle(['late','bail','noexit','raise','type']),pat=keys[0],oth=keys[1],absent=keys[2],N=lvl===0?4:5,np=N===4?2:r.pick([2,3]),list=[],i;
    for(i=0;i<np;i++)list.push(jTrade(r,pat));
    if(N===5&&np===2)list.push(jTrade(r,oth));
    var good=r.shuffle(['target','target','inval','gone']);while(list.length<N)list.push(jTrade(r,good[list.length%4]));
    list=r.shuffle(list);
    var hasOth=list.some(function(x){return x.k===oth}),net=0,wins=0,box=[0,0,0,0],sol={};
    list.forEach(function(x,j){net+=x.res;if(x.res>0)wins++;box[(x.ok?0:2)+(x.res>0?0:1)]++;sol['t'+(j+1)]=x.ok?'y':'n'});
    var cards=list.map(function(x,j){return{title:'trade '+(j+1),rows:[['result',money(x.res),x.res>0?'up':'dn']],note:x.t}});
    var wrong={};list.forEach(function(x,j){wrong['t'+(j+1)]=x.res>0?'y':'n'});if(JSON.stringify(wrong)===JSON.stringify(sol))wrong.t1=sol.t1==='y'?'n':'y';
    var trap=list.map(function(x,j){return!x.ok&&x.res>0?j+1:0}).filter(Boolean),fair=list.map(function(x,j){return x.ok&&x.res<0?j+1:0}).filter(Boolean);
    var fixes=r.shuffle([pat,oth,absent]).map(function(k){return{id:k,label:MIS[k].fix}});fixes.push({id:'all',label:'new targets, new levels and a smaller size, all at once'});
    var s3={quick:true,ask:'One thing to change for the next batch. Which one?',sub:'The same '+N+' trades. Look for what repeats.',
      hint:'Count how often each mistake shows up. Once is a bad day. Twice or more is a pattern, and a pattern is the one thing to change.',
      view:{type:'facts',cards:cards},input:{type:'choice',options:fixes},reveal:{choice:pat},solution:pat,wrong:'all',
      judge:function(a){var base='"'+MIS[pat].name+'" shows up '+np+' times in '+N+' trades. That is the pattern, and the one rule to work on is: '+MIS[pat].fix+'. Keep everything else the same, so the next batch can show if it helped.';
        return a===pat?{ok:true,t:base+' Leila reviews her log every month and changes one thing.'}
          :a==='all'?{ok:false,v:'one thing.',t:'Change everything at once and the next batch cannot tell you what helped. '+base}
          :{ok:false,v:'not the pattern.',t:(a===oth&&hasOth?'"'+MIS[a].name+'" happened once. One time is not a pattern yet. ':'That one does not show up in these trades. ')+base}}};
    var s2={ask:wins+' of the '+N+' trades made money. What did the batch make or lose in total?',sub:'Add up the results. A loss is a minus number.',quick:true,
      view:{type:'facts',title:'the results',rows:list.map(function(x,j){return['trade '+(j+1),money(x.res),x.res>0?'up':'dn']})},
      input:{type:'number',unit:'$',label:'net result'},solution:net,wrong:net===0?100:-net,
      judge:function(v){var c=list.map(function(x){return money(x.res)}).join(' ')+' = '+money(net)+'.';
        return near$(v,net)?{ok:true,v:money(net)+'.',t:c+' '+(net<0&&wins*2>N?'More winners than losers, and the batch still lost money. Win rate is the wrong scoreboard: Leila once won nine trades in ten and lost money, because the losers ran.':'The total is one number. How it was made is the part you can change.')}
          :{ok:false,t:(near$(v,-net)&&net!==0?'Check the sign. ':'')+c}},
      then:function(){return s3}};
    return{ask:'Open the journal. For each of these '+N+' trades: was the plan followed?',
      sub:'Judge what she did, not what it made.',
      hint:'Cover the result with your thumb and read only what she did. A green trade can break the plan, and a red one can follow it perfectly.',
      view:{type:'facts',cards:cards},
      input:{type:'fields',fields:list.map(function(x,j){return{id:'t'+(j+1),label:'trade '+(j+1),type:'choice',options:[{id:'y',label:'followed the plan'},{id:'n',label:'did not'}]}})},
      solution:sol,wrong:wrong,
      judge:function(a){var f={},ok=true;list.forEach(function(x,j){var id='t'+(j+1);f[id]=a[id]===sol[id];if(!f[id])ok=false});
        return{ok:ok,fields:f,t:'Followed and won: '+box[0]+'. Followed and lost: '+box[1]+'. Did not follow and won: '+box[2]+'. Did not follow and lost: '+box[3]+'. '
          +(trap.length?'Trade '+trap[0]+' made money and still broke the plan: that is the dangerous box, because it teaches the wrong lesson. ':'')+(fair.length?'Trade '+fair[0]+' lost money and was done right: a planned loss, a cost of doing business. ':'')+'The result says what happened to the money. The other column says what she did.'}},
      then:function(){return s2}}},
  real:function(r){return{ask:'Sort your own last five trades.',
    view:{type:'real',title:'the four boxes',steps:['Open your journal or order history and take your last five closed trades.','For each one: did it make or lose money, and did you follow what you had planned?','Count how many land in each box and type the counts here.','No journal yet? Then this is the day it starts: log the next trade the same day it closes.']},
    input:{type:'fields',fields:[{id:'a',label:'followed the plan and won'},{id:'b',label:'followed the plan and lost'},{id:'c',label:'did not follow and won'},{id:'d',label:'did not follow and lost'}]},
    solution:{a:2,b:1,c:1,d:1},wrong:{a:2,b:1,c:1,d:3},
    judge:function(a){var n=a.a+a.b+a.c+a.d,ok=n===5&&Math.min(a.a,a.b,a.c,a.d)>=0,off=a.c+a.d;
      return{ok:ok,t:!ok?'The four boxes should add up to your five trades. They add up to '+n+'.':off===0?'All five followed the plan. Now the results belong to the plan, and you can judge it fairly after a bigger batch.':off+' of 5 did not follow the plan'+(a.c?', and '+a.c+' of those still made money: the box that teaches the wrong lesson':'')+'. Find what those trades have in common and pick that one thing to change. Only one.'}}}}});

P.module({
  key:'management',num:'06',name:'trade management',back:'/options-101/trade-management/',
  anchor:'the plan decides. you carry it out.',
  blurb:'A trade plays out day by day and you manage it: put the exit in, hold through the noise, take the profit, cut the loser. Every rep is a new trade, so the right move changes.',
  sections:[{id:'process',name:'the process'},{id:'winner',name:'manage a winner'},{id:'loser',name:'manage a loser'},{id:'stay',name:'stay with the trade'},{id:'execute',name:'execute and evaluate'}],
  rules:{title:'my rules',lead:'Write the rules you will follow when the trade is live and the money is real. One line each: what you see, then what you do.',placeholder:'If ..., then I ...'},
  skills:S
});
})(typeof window!=='undefined'?window.Practice:require('../core/lib.js'));
