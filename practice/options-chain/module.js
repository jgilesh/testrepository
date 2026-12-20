/* Options 101 · 03 the options chain · practice module.
   Content source: ../../maps/chain.md and the knowledge base entries it cites.
   Dominique and Leila are the default. Sheereen's wider limits (delta .25 or higher, two weeks or more)
   are accepted where the map says so, and the feedback names whose approach it is.
   Every number comes from the seed. Rows from P.chain are edited where a rep needs a thin, wide or cheap
   contract, and the rows called "fitting" are always found by code, never assumed. */
(function(P){
'use strict';
var usd=P.usd,dl=P.delta;

/* ---------- small local helpers ---------- */
function c2(n){return usd(n,2)}                                   // always with cents
function K(k){return'$'+(k%1?k.toFixed(1):k)}                     // a strike, written the way the chain shows it
function ct(x){var c=Math.round(x*100);return c+(c===1?' cent':' cents')}
function gap(s){return s<.995?ct(s):c2(s)}                           // a spread in words: 8 cents, $1.32
function list(a){return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1]}
function p1(x){return(x*100).toFixed(1).replace(/\.0$/,'')+'%'}   // x is a fraction
function days(d){return d===1?'1 day':d+' days'}
function ad(q){return Math.abs(q.delta)}                          // delta without its sign
function th(q){return Math.abs(q.theta).toFixed(2)}
function sp(q){return P.cents(q.ask-q.bid)}                       // spread in dollars
function spp(q){return sp(q)/q.ask}                               // spread as a share of the ask
function inRange(q){return ad(q)>=.40&&ad(q)<=.60}
// a chain whose theta is exactly what the screen shows (two decimals)
function chain(r,o){var rows=P.chain(r,o);rows.forEach(function(q){q.theta=Math.min(0,+q.theta.toFixed(2))||0});return rows}
// make the spread an even number of cents, so the mark is a whole cent
function even(q){if(Math.round((q.ask-q.bid)*100)%2)q.ask=P.cents(q.ask+.01);q.mark=P.cents((q.bid+q.ask)/2);return q}
// set the spread to about `frac` of the mark, keeping the mark where it is
function setSpread(q,frac){var m=q.mark,s=Math.max(.02,Math.round(m*frac*50)/50);q.bid=P.cents(Math.max(.01,m-s/2));q.ask=P.cents(q.bid+s);q.mark=P.cents((q.bid+q.ask)/2);return q}
// index of the row whose delta is closest to .50
function nearest(rows){var b=0;rows.forEach(function(q,i){if(Math.abs(ad(q)-.5)<Math.abs(ad(rows[b])-.5)-1e-9)b=i});return b}
// P.until with a second run of seeds, so a generator never comes back empty
function must(r,make,tries){return P.until(r,make,tries||300)||P.until(P.rng((r.seed||1)*977+13),make,900)}
function spreadWord(p){return p<.05?'Under 5% is a clean spread.':p<=.10?'Between 5% and 10% sits in the middle: not clean, not yet thin.':'Over 10% is a thin market.'}

P.module({
  key:'chain', num:'03', name:'the options chain', back:'/options-101/options-chain/',
  anchor:'find the contract. then check the price.',
  blurb:'Here you work on chains the way they look in your broker: pick the date, find the delta, check the spread and the volume, and set a limit that fills. Every chain is new, so there is nothing to memorize.',
  sections:[{id:'terms',name:'learn the terms'},{id:'moneyness',name:'moneyness'},{id:'chain',name:'the chain'}],
  rules:{title:'my chain rules',lead:'Write the rules you will follow when the chain is real and the money is yours.',placeholder:'If the chain opens on a date a few days out, then I ...'},
  skills:[

  /* ============================== learn the terms ============================== */

  /* 1 · read one row: mark, cost at the ask, spread in dollars and in percent */
  {id:'chain-read-row',section:'terms',name:'read one row',goal:'Turn one line of the chain into the mark, the cost and the spread.',review:'#terms',
   rule:{t:'The mark is the midpoint of bid and ask. The premium × 100 is the cost of one contract. Spread ÷ ask: under 5% is clean, over 10% is a thin market.',who:'Dominique'},
   gen:function(r,lvl){
     var side=r.pick(['call','put']),spot=r.num(18,320,.01),dte=r.int(30,50);
     var rows=chain(r,{spot:spot,dte:dte,side:side,n:3,iv:r.num(.26,.5),wide:lvl===2?r.num(.05,.13):r.num(.02,.07)}).map(even);
     var cand=[];rows.forEach(function(q,i){if(lvl===2?(q.bid>=.08&&q.mark<1.5):q.bid>=.3)cand.push(i)});
     var i=lvl===0||!cand.length?nearest(rows):r.pick(cand),q=rows[i],n=lvl===0?1:r.int(1,4);
     var mark=q.mark,cost=P.cents(q.ask*100*n),s=sp(q),pct=s/q.ask*100,tol=Math.max(.5,pct*.06);
     return{ask:'Read the '+K(q.k)+' '+side+(n>1?', for an order of '+n+' contracts.':'.'),
       sub:'Work out the mark, what the ask would cost, and the spread.',
       hint:'The mark sits halfway between bid and ask. The cost is the ask × 100. The spread is ask minus bid, and its percent is the spread divided by the ask.',
       view:{type:'chain',spot:spot,side:side,exps:[{dte:dte,label:days(dte),rows:rows}]},
       input:{type:'fields',fields:[{id:'mark',label:'the mark',unit:'$',help:'per share'},
         {id:'cost',label:(n>1?n+' contracts':'one contract')+' at the ask',unit:'$'},
         {id:'sp',label:'the spread',unit:'$',help:'ask minus bid, per share'},
         {id:'pct',label:'the spread as a percent of the ask',unit:'%'}]},
       solution:{mark:mark,cost:cost,sp:s,pct:+pct.toFixed(1)},wrong:{mark:q.bid,cost:P.cents(q.ask*n),sp:s,pct:+pct.toFixed(1)},
       judge:function(a){var f={mark:P.near(a.mark,mark,.006),cost:P.near(a.cost,cost,1),sp:P.near(a.sp,s,.0051)||P.near(a.sp,s*100,.51),pct:P.near(a.pct,pct,tol)},ok=f.mark&&f.cost&&f.sp&&f.pct,t='';
         if(ok)t='Mark '+c2(mark)+', '+usd(cost)+' at the ask, and a spread of '+ct(s)+', which is '+p1(s/q.ask)+' of the ask. ';
         if(!f.mark)t+=(P.near(a.mark,q.ask,.006)?'You typed the ask. ':P.near(a.mark,q.bid,.006)?'You typed the bid. ':'')+'The mark is the midpoint: ('+c2(q.bid)+' + '+c2(q.ask)+') ÷ 2 = '+c2(mark)+'. ';
         if(!f.cost)t+=(P.near(a.cost,q.ask*n,.02)?'You left out the × 100. ':n>1&&P.near(a.cost,q.ask*100,1)?'That is one contract, and the order is for '+n+'. ':P.near(a.cost,mark*100*n,1)?'That is the cost at the mark. The question was the ask. ':'')+'At the ask: '+c2(q.ask)+' × 100'+(n>1?' × '+n:'')+' = '+usd(cost)+'. ';
         if(!f.sp)t+='The spread is ask minus bid: '+c2(q.ask)+' − '+c2(q.bid)+' = '+c2(s)+'. ';
         if(!f.pct)t+='As a percent, divide by the ask: '+c2(s)+' ÷ '+c2(q.ask)+' = '+p1(s/q.ask)+'. ';
         t+=spreadWord(s/q.ask)+(s/q.ask>.10&&s<=.10?' '+ct(s)+' sounds small, but on a '+c2(q.ask)+' contract it is a big share of the price.':'');
         return{ok:ok,fields:f,t:t}}}},
   real:function(r){return{ask:'Read one row on your own broker.',
     view:{type:'real',title:'one row, your screen',steps:['Open the options chain for a stock you follow and pick an expiration 30 or more days out.','Choose any one strike and read its bid and its ask.','Work out the mark and the spread as a percent of the ask, and type all four here.']},
     input:{type:'fields',fields:[{id:'bid',label:'bid',unit:'$'},{id:'ask',label:'ask',unit:'$'},{id:'mark',label:'the mark you worked out',unit:'$'},{id:'pct',label:'the spread as a percent of the ask',unit:'%'}]},
     solution:{bid:1.18,ask:1.3,mark:1.24,pct:9.2},wrong:{bid:1.18,ask:1.3,mark:1.3,pct:9.2},
     judge:function(a){if(!(a.ask>a.bid&&a.bid>=0))return{ok:false,t:'The ask is always above the bid. Read the two columns again and type them as they are.'};
       var m=(a.bid+a.ask)/2,s=a.ask-a.bid,pc=s/a.ask*100,f={mark:P.near(a.mark,m,.006),pct:P.near(a.pct,pc,Math.max(.5,pc*.06))},ok=f.mark&&f.pct;
       return{ok:ok,fields:f,t:(ok?'Your numbers hold up: ':'On your numbers: ')+'the mark is '+c2(m)+' and the spread is '+c2(s)+', which is '+p1(s/a.ask)+' of the ask. '+spreadWord(s/a.ask)}}}}},

  /* 2 · the spread check: percent against cents, on a cheap contract and an expensive one */
  {id:'chain-spread-check',section:'terms',name:'the spread check',goal:'Work out two spreads as a percent and say which market is thin.',review:'#terms',
   rule:{t:'Under 5% of the ask is clean, over 10% is a thin market. A few cents on a cheap contract can be a big percent, so check the percent as well as the cents.',who:'Dominique and Leila'},
   gen:function(r,lvl){
     var u=r.f(),kase=u<.38?'cheap':u<.62?'exp':u<.87?'none':'both';
     function mk(kind,thin){for(var t=0;t<80;t++){var ask=kind==='cheap'?r.num(.25,.95,.01):r.num(3.5,9.5,.05),
         pc=thin?(lvl===2?r.num(.104,.14):r.num(.11,.2)):(lvl===2?r.num(.03,.048):r.num(.012,.045)),s=Math.max(.01,Math.round(ask*pc*100)/100),p=s/ask;
         if(thin?p>.104:p<.0485)return{thin:thin,ask:ask,bid:P.cents(ask-s),s:s,p:p}}
       var a0=kind==='cheap'?.5:5,s0=P.cents(a0*(thin?.14:.04));return{thin:thin,ask:a0,bid:P.cents(a0-s0),s:s0,p:s0/a0}}
     var cheap=mk('cheap',kase==='cheap'||kase==='both'),exp=mk('exp',kase==='exp'||kase==='both'),pair=r.chance(.5)?[cheap,exp]:[exp,cheap],A=pair[0],B=pair[1];
     var pick=A.thin&&B.thin?'both':A.thin?'a':B.thin?'b':'none',pa=A.p*100,pb=B.p*100;
     var card=function(nm,c){var rows=[['bid',c2(c.bid)],['ask',c2(c.ask)]];if(lvl===0)rows.push(['spread',ct(c.s)]);return{title:'contract '+nm,rows:rows}};
     var line=function(nm,c){return nm+': '+gap(c.s)+' ÷ '+c2(c.ask)+' = '+p1(c.p)+', '+(c.thin?'a thin market':'clean')+'. '};
     var lesson='';[['A',A],['B',B]].forEach(function(z){var nm=z[0],c=z[1];if(lesson)return;
       if(c.thin&&c.s<=.10)lesson='On '+nm+', '+ct(c.s)+' looks like nothing, and it passes a quick "under 10 cents" look. On a cheap contract the percent tells the truth.'});
     if(!lesson)[['A',A],['B',B]].forEach(function(z){var nm=z[0],c=z[1];if(lesson)return;
       if(!c.thin&&c.s>.10)lesson='On '+nm+', '+ct(c.s)+' is wider than Leila\u2019s 10 cents, yet a small share of the price. When the two checks disagree, look closer, and more so in a small account.';
       else if(c.thin)lesson='On '+nm+' the gap is '+gap(c.s)+', far past Leila\u2019s 10 cents. A contract like that is hard to get into and hard to get out of.'});
     if(!lesson)lesson='Both are clean by percent, and both are inside Leila\u2019s 10 cents.';
     return{ask:'Two contracts. Work out each spread as a percent of the ask, then say which one is a thin market.',
       hint:'Spread = ask minus bid. Divide it by the ask. Under 5% is clean, over 10% is thin.',
       view:{type:'facts',cards:[card('A',A),card('B',B)]},
       input:{type:'fields',fields:[{id:'pa',label:'A: spread as a percent of the ask',unit:'%'},{id:'pb',label:'B: spread as a percent of the ask',unit:'%'},
         {id:'pick',label:'a thin market?',type:'choice',options:[{id:'a',label:'A'},{id:'b',label:'B'},{id:'both',label:'both'},{id:'none',label:'neither'}]}]},
       solution:{pa:+pa.toFixed(1),pb:+pb.toFixed(1),pick:pick},wrong:{pa:+pa.toFixed(1),pb:+pb.toFixed(1),pick:pick==='a'?'b':'a'},
       judge:function(a){var f={pa:P.near(a.pa,pa,Math.max(.5,pa*.06)),pb:P.near(a.pb,pb,Math.max(.5,pb*.06)),pick:a.pick===pick},ok=f.pa&&f.pb&&f.pick,res;
         res={ok:ok,fields:f,t:line('A',A)+line('B',B)+(!f.pa||!f.pb?'Divide the spread by the ask, not by the bid. ':'')+lesson};
         if(!ok)res.v=f.pa&&f.pb?'the percents are right, the verdict is not.':'check the division.';
         return res}}},
   real:function(r){return{ask:'Run the spread check on a contract you would actually consider.',
     view:{type:'real',title:'the spread on your screen',steps:['Open the chain for a stock you follow, 30 or more days out.','Find the strike nearest .50 delta and read its bid and ask.','Work out the spread as a percent of the ask and give your verdict.']},
     input:{type:'fields',fields:[{id:'bid',label:'bid',unit:'$'},{id:'ask',label:'ask',unit:'$'},
       {id:'v',label:'your verdict',type:'choice',options:[{id:'clean',label:'clean'},{id:'mid',label:'in between'},{id:'thin',label:'thin'}]}]},
     solution:{bid:2.4,ask:2.46,v:'clean'},wrong:{bid:2.4,ask:2.46,v:'thin'},
     judge:function(a){if(!(a.ask>a.bid&&a.bid>=0))return{ok:false,t:'The ask is always above the bid. Read the two columns again.'};
       var s=a.ask-a.bid,p=s/a.ask*100,band=p<5?'clean':p<=10?'mid':'thin',ok=a.v===band||(Math.abs(p-5)<.4&&a.v!=='thin')||(Math.abs(p-10)<.4&&a.v!=='clean');
       return{ok:ok,t:c2(s)+' ÷ '+c2(a.ask)+' = '+p1(s/a.ask)+'. '+spreadWord(s/a.ask)+(s>.105?' It is also wider than Leila\u2019s 10 cents, which matters more in a small account.':' In cents it is '+ct(s)+', inside Leila\u2019s 10 cents.')}}}}},

  /* 3 · theta against delta: the share, then the verdict for her plan (hold, or in and out today) */
  {id:'chain-theta-delta',section:'terms',name:'theta against delta',goal:'Work out theta as a share of delta and judge it against her plan.',review:'#terms',
   rule:{t:'Theta is ideally about a quarter of delta, and half at the most. It is an overnight fee, so it hardly matters on a same-day trade.',who:'Dominique'},
   gen:function(r,lvl){
     var side=r.pick(['call','put']),u=r.f(),kase=u<.25?'low':u<.42?'mid':u<.75?'hot':'day',hot=kase==='hot'||kase==='day',day=kase==='day',fits=kase!=='hot';
     var x=must(r,function(q){var S=q.num(60,420,.01),d=hot?(q.chance(.75)?q.int(3,10):q.int(30,40)):q.int(30,55),
         rt=kase==='low'?q.num(.08,.24):kase==='mid'?(lvl===2?q.num(.39,.46):q.num(.33,.45)):(lvl===2?q.num(.56,.7):q.num(.62,1.1)),iv=rt*Math.sqrt(d)/(.0201*S);
       if(iv<.18||iv>.8)return null;
       var rows=chain(q,{spot:S,dte:d,side:side,n:2,iv:iv}),w=rows[nearest(rows)];if(!inRange(w)||!w.theta)return null;
       var ratio=Math.abs(w.theta)/ad(w);
       if(kase==='low'?ratio>.27:kase==='mid'?(ratio<.31||ratio>.46):ratio<.55)return null;
       return{S:S,d:d,rows:rows,w:w,ratio:ratio}});
     var w=x.w,R=x.ratio*100,tol=Math.max(2,R*.08),plan=day?'in and out today, before the close':'hold it for '+(x.d<=10?'a few days':r.pick(['a few days','several days','about a week']));
     return{ask:'Check theta against delta on the '+K(w.k)+' '+side+'.',sub:'Her plan: '+plan+'.',
       hint:'Divide theta by delta and leave out the minus signs. About a quarter is the goal, half is the most. On a same-day trade theta hardly matters.',
       view:{type:'chain',spot:x.S,side:side,exps:[{dte:x.d,label:days(x.d),rows:x.rows}]},
       input:{type:'fields',fields:[{id:'ratio',label:'theta as a percent of delta',unit:'%',help:'leave out the minus signs'},
         {id:'fit',label:'for her plan, theta is',type:'choice',options:[{id:'yes',label:'fine'},{id:'no',label:'too much'}]}]},
       solution:{ratio:Math.round(R),fit:fits?'yes':'no'},wrong:{ratio:Math.round(R),fit:fits?'no':'yes'},
       judge:function(a){var okR=P.near(a.ratio,R,tol)||P.near(a.ratio*100,R,tol),okF=(a.fit==='yes')===fits,ok=okR&&okF,t='',res;
         if(!okR&&P.near(a.ratio,ad(w)/Math.abs(w.theta)*100,Math.max(3,ad(w)/Math.abs(w.theta)*8)))t+='You divided delta by theta. Theta goes on top. ';
         t+='Theta '+th(w)+' ÷ delta '+dl(ad(w))+' = '+Math.round(R)+'%. ';
         if(day)t+='That is over half of delta, too much to hold overnight. But she is out before the close, and theta is an overnight fee: on a same-day trade it hardly matters. If she ends up holding, it matters at once.';
         else if(kase==='hot')t+='Half of delta is the most Dominique allows. Here one day of waiting costs about '+usd(Math.abs(w.theta)*100)+' per contract, while a $1 move her way earns about '+usd(ad(w)*100)+'. One flat day can wipe out a good one. '+(x.d<30?'More time lowers theta: look further out.':'Look for a strike or a date where theta is a smaller share of delta.');
         else if(kase==='mid')t+='Above the ideal quarter, and under the half that is the most Dominique allows. It passes, without much room.';
         else t+='About a quarter of delta or less is the goal, so this passes easily.';
         res={ok:ok,fields:{ratio:okR,fit:okF},t:t};
         if(!ok)res.v=!okR?'check the division.':day?'same day: it hardly matters.':fits?'it passes.':'too much for a hold.';
         return res}}},
   real:function(r){return{ask:'Check theta against delta on a real contract.',
     view:{type:'real',title:'theta against delta, your screen',steps:['Open the chain for a stock you follow and pick an expiration 30 or more days out.','Find the strike nearest .50 delta. If you do not see theta, add the column or tap the contract to open its details.','Type the delta and the theta as your broker shows them, then say where theta lands.']},
     input:{type:'fields',fields:[{id:'delta',label:'delta'},{id:'theta',label:'theta'},
       {id:'band',label:'theta against delta',type:'choice',options:[{id:'q',label:'a quarter or less'},{id:'h',label:'up to half'},{id:'o',label:'over half'}]}]},
     solution:{delta:.52,theta:-.12,band:'q'},wrong:{delta:.52,theta:-.12,band:'o'},
     judge:function(a){var d=Math.abs(a.delta),t=Math.abs(a.theta);
       if(!(d>0&&d<=1))return{ok:false,t:'Delta sits between 0 and 1, or 0 and −1 for a put. Type it the way your broker shows it, for example .52.'};
       var R=t/d*100,band=R<=25?'q':R<=50?'h':'o',ok=a.band===band||(Math.abs(R-25)<2.5&&a.band!=='o')||(Math.abs(R-50)<2.5&&a.band!=='q');
       return{ok:ok,t:'Theta '+t.toFixed(2)+' ÷ delta '+dl(d)+' = '+Math.round(R)+'%. '+(band==='q'?'About a quarter or less: that is the goal.':band==='h'?'Between a quarter and a half: allowed, with half as the most Dominique accepts.':'Over half of delta. For a trade held more than a day, look further out or at another strike.')}}}}},

  /* 4 · liquidity: among the strikes near .50, the one with the most volume and open interest */
  {id:'chain-liquidity',section:'terms',name:'where the traders are',goal:'Among the strikes near .50 delta, find the one with real volume and open interest.',review:'#terms',
   rule:{t:'Volume and open interest both over about 500. Then, among the nearby strikes, go where the numbers are highest.',who:'Leila'},
   gen:function(r,lvl){
     var side=r.pick(['call','put']);
     var x=must(r,function(q){var S=q.num(20,300,.01),d=q.int(30,48),rows=chain(q,{spot:S,dte:d,side:side,n:4,iv:q.num(.28,.5),liq:q.int(700,1400)}),c=[];
       rows.forEach(function(w,i){if(inRange(w))c.push(i)});return c.length>=2?{S:S,d:d,rows:rows,c:c}:null});
     var rows=x.rows,c=x.c,nr=nearest(rows),pool=lvl===2?c.filter(function(i){return i!==nr}):c,win=r.pick(pool),W=rows[win];
     W.vol=r.int(900,4200);W.oi=Math.round(W.vol*r.num(1.8,4));
     c.forEach(function(i){if(i===win)return;var w=rows[i];w.vol=r.int(8,240);w.oi=r.int(40,460);setSpread(w,r.num(.07,.13))});
     var far=side==='call'?rows.length-1:0,F=rows[far],crowd=lvl>0&&c.indexOf(far)<0;
     if(crowd){F.vol=Math.round(W.vol*r.num(1.3,2.4));F.oi=Math.round(W.oi*r.num(1.2,2))}
     var fits=function(i){return inRange(rows[i])&&rows[i].vol>=500&&rows[i].oi>=500},good=[];rows.forEach(function(w,i){if(fits(i))good.push({e:0,i:i})});
     var other=c[0]===win?c[1]:c[0],O=rows[other];
     return{ask:'Stay near .50 delta (.40 to .60). Tap the strike with the most traders in it.',sub:'Both numbers count: volume and open interest.',
       hint:'First find the strikes whose delta is between .40 and .60. Then compare their volume and open interest: both over about 500, and the highest of the group.',
       view:{type:'chain',spot:x.S,side:side,exps:[{dte:x.d,label:days(x.d),rows:rows}]},
       input:{type:'row'},reveal:{rows:good},solution:{e:0,i:win},wrong:{e:0,i:other},
       judge:function(a){var q=rows[a.i];
         if(fits(a.i))return{ok:true,t:'Volume '+P.n(q.vol)+' and open interest '+P.n(q.oi)+': well over 500, and the highest of the strikes near .50. That many traders means someone is there when you want to sell. Next to it, the '+K(O.k)+' has only '+P.n(O.vol)+' and '+P.n(O.oi)+'.'};
         if(inRange(q))return{ok:false,v:'right delta, thin strike.',t:'Its delta fits ('+dl(q.delta)+'), but volume is '+P.n(q.vol)+' and open interest '+P.n(q.oi)+'. Leila wants both over about 500, and then the highest among the nearby strikes. The '+K(W.k)+' has '+P.n(W.vol)+' and '+P.n(W.oi)+'.'};
         if(crowd&&a.i===far)return{ok:false,v:'a crowd, far from the money.',t:'The biggest numbers on the screen, but its delta is '+dl(q.delta)+'. Cheap strikes far from the price always draw a crowd, and they barely move with the stock. Stay near .50 first, then compare: the '+K(W.k)+' has '+P.n(W.vol)+' and '+P.n(W.oi)+'.'};
         return{ok:false,v:'check the delta first.',t:'That delta is '+dl(q.delta)+', outside .40 to .60. Stay near .50 first, then compare volume and open interest. The '+K(W.k)+' has '+P.n(W.vol)+' and '+P.n(W.oi)+'.'}}}},
   real:function(r){return{ask:'Check the liquidity on a strike you would consider.',
     view:{type:'real',title:'volume and open interest, your screen',steps:['Open the chain for a stock you follow, 30 or more days out. Do this while the market is open.','Find the strike nearest .50 delta. Add the volume and open interest columns if you do not see them.','Read that strike, and the busiest of the two strikes right next to it.']},
     input:{type:'fields',fields:[{id:'vol',label:'volume on your strike'},{id:'oi',label:'open interest on your strike'},{id:'nb',label:'highest volume on the two strikes next to it'},
       {id:'pass',label:'does your strike pass?',type:'choice',options:[{id:'yes',label:'yes'},{id:'no',label:'no'}]}]},
     solution:{vol:1200,oi:5400,nb:900,pass:'yes'},wrong:{vol:1200,oi:5400,nb:900,pass:'no'},
     judge:function(a){var pass=a.vol>=500&&a.oi>=500,ok=(a.pass==='yes')===pass;
       return{ok:ok,t:'Volume '+P.n(a.vol)+' and open interest '+P.n(a.oi)+'. '+(pass?'Both are over about 500, so it passes.':'Leila wants both over about 500, so this one does not pass on the numbers. On a very large company a quiet strike a month out is not a no by itself: check the spread too.')+(a.nb>a.vol*1.5?' The strike next to it is busier ('+P.n(a.nb)+' against '+P.n(a.vol)+'). If its delta is still near .50, that is where Leila would look.':'')}}}}},

  /* 5 · earnings inside the window: which expirations carry the report, then does her plan hold up */
  {id:'chain-earnings',section:'terms',name:'earnings in the window',goal:'Spot a report that lands before expiration and decide what the plan needs.',review:'#terms',
   rule:{t:'Earnings are optional. If you hold through a report, use only money you are ready to lose completely, and choose an expiration well out.',who:'Dominique'},
   gen:function(r,lvl){
     var ds=[r.int(3,6),r.int(10,16)];if(lvl===2||r.chance(.4))ds.push(r.int(19,25));ds.push(r.int(30,36));ds.push(r.int(44,62));
     var L=ds.length,nIn=r.int(lvl===0?1:0,L),lo=nIn===L?2:ds[L-nIn-1]+1,hi=nIn===0?ds[L-1]+r.int(4,14):ds[L-nIn]-1,X=r.int(lo,Math.max(lo,hi));
     var on=[],inT=[],outT=[];ds.forEach(function(d,i){if(d>X){on.push('e'+i);inT.push(d+'-day')}else outT.push(d+'-day')});
     var u=r.f(),kase=nIn===0?'after':u<.22?'hold':u<.44?'out':u<.72?'time':'size';if(kase==='out'&&X<5)kase='hold';
     var E=kase==='after'?ds[r.int(L-2,L-1)]:kase==='time'?X+r.int(1,5):Math.max(r.int(30,38),X+(kase==='out'?r.int(8,40):r.int(26,55))),H=kase==='out'?r.int(2,X-2):0;
     var right=kase==='time'?'time':kase==='size'?'size':'fits';
     var plan=kase==='out'?'sell within '+H+' days, before the report':kase==='after'?'hold for a week or two':'hold through the report';
     var money=kase==='hold'||kase==='time'?'a small amount she is ready to lose completely':kase==='size'?r.pick(['most of her trading account','money she needs back next month','far more than she has ever put in one trade']):'inside her usual limit for one trade';
     var step2={ask:'Now her own trade. Does the plan fit what the program teaches about earnings?',
       view:{type:'facts',title:'her trade',rows:[['earnings report','in '+days(X)],['her contract','expires in '+days(E)],['her plan',plan],['the money in it',money]]},
       input:{type:'choice',options:[{id:'fits',label:'it fits',sub:'nothing to change'},{id:'time',label:'not enough time',sub:'holding through needs an expiration well past the report'},{id:'size',label:'too much at stake',sub:'be out before the report, or skip this one'}]},
       reveal:{choice:right},solution:right,wrong:right==='fits'?'size':'fits',
       judge:function(a){var ok=a===right,t;
         if(kase==='after')t='The contract expires in '+days(E)+' and the report is '+days(X)+' away. The report is not inside this trade, so nothing changes.';
         else if(kase==='out')t='She plans to be out in '+H+' days and the report is '+days(X)+' away, so the earnings swing is not part of this trade. Earnings are optional: nobody has to hold through them.';
         else if(kase==='hold')t='Holding through a report is allowed, with real caution. Both of Dominique\u2019s conditions are met: money she is ready to lose completely, and an expiration well out ('+(E-X)+' days past the report). It is still a coin flip. A strong report can send a stock down.';
         else if(kase==='time')t=(a==='fits'?'The contract has '+days(E)+', but the report takes '+X+' of them. ':'')+'It ends only '+days(E-X)+' after the report. If the stock swings the wrong way, there is no time to recover. If you hold through earnings, Dominique says choose an expiration well out.';
         else t=(a==='fits'?'Thirty days or more does not protect her from a report. ':'')+'A report can swing a stock hard in either direction, even on good numbers. Dominique\u2019s first condition for holding through is money you are fully ready to lose, and this is '+money+'. Earnings are optional: be out before the report, or skip it.';
         if(!ok&&right==='fits')t=(a==='time'?'Time is not the problem here. ':'The amount is not the problem here. ')+t;
         return{ok:ok,t:t}}};
     return{ask:'The company reports earnings in '+days(X)+'. Switch on every expiration that has the report inside it.',
       sub:'A contract carries the report if the report comes before it expires.',quick:true,
       hint:'Compare the days. An expiration further away than the report carries it. One that ends before the report does not.',
       view:{type:'facts',title:'the calendar',rows:[['earnings report','in '+days(X)],['expirations on the chain',ds.map(function(d){return d+' days'}).join(' · ')]]},
       input:{type:'multi',options:ds.map(function(d,i){return{id:'e'+i,label:'the '+d+'-day expiration'}})},
       reveal:{on:on},solution:on,wrong:on.length?on.slice(1):['e0'],
       judge:function(a){var ok=a.length===on.length&&on.every(function(id){return a.indexOf(id)>=0});
         return{ok:ok,t:'The report is '+days(X)+' away. '+(inT.length?'Every contract that expires after that carries it: the '+list(inT)+'. ':'Every one of these expires before that, so none of them carries it. ')+(outT.length&&inT.length?'The '+list(outT)+(outT.length>1?' are':' is')+' gone before it lands. ':'')+'More days does not get you past a report. It only means the report is inside the trade.'}},
       then:function(){return step2}}},
   real:function(r){return{ask:'Check the earnings date against an expiration you would choose.',
     view:{type:'real',title:'the report and your date',steps:['Pick a stock you follow and look up its next earnings date. Your broker shows it on the stock page.','Open the chain and choose the expiration you would use, 30 or more days out.','Count the days to each and type them here.']},
     input:{type:'fields',fields:[{id:'rep',label:'days until the earnings report'},{id:'exp',label:'days until your expiration'},
       {id:'inside',label:'is the report inside your contract?',type:'choice',options:[{id:'yes',label:'yes'},{id:'no',label:'no'}]}]},
     solution:{rep:12,exp:35,inside:'yes'},wrong:{rep:12,exp:35,inside:'no'},
     judge:function(a){var inside=a.rep<=a.exp,ok=(a.inside==='yes')===inside;
       return{ok:ok,t:inside?'The report lands '+days(Math.round(a.exp-a.rep))+' before this contract ends, so it is part of the trade. Your choices: skip it, plan to be out before the report, or hold through only with money you are ready to lose completely and an expiration well out.':'This contract ends before the report, so earnings are not part of it.'}}}}},

  /* ============================== moneyness ============================== */

  /* 6 · label strikes for calls and for puts (puts feel backwards) */
  {id:'chain-moneyness',section:'moneyness',name:'in or out of the money',goal:'Label each strike for a call or a put. Puts are the mirror image.',review:'#moneyness',
   rule:{t:'A call is in the money when the strike is below the stock price. A put is in the money when the strike is above it. It is a label, not a profit.',who:'Dominique'},
   gen:function(r,lvl){
     var side=r.chance(.62)?'put':'call',S0=r.num(25,330,.01),step=P.strikeStep(S0),atm=+(Math.round(S0/step)*step).toFixed(2),atmCase=lvl>0&&r.chance(lvl===2?.5:.3);
     var S=atmCase?P.cents(atm+r.pick([0,0,.02,-.03,.05,-.04])):P.cents(atm+step*r.num(.35,.65)*r.sign()),n=lvl===2?5:4;
     var offs=must(r,function(q){var o=q.shuffle([-3,-2,-1,0,1,2,3]).slice(0,n).sort(function(a,b){return a-b});
       var ks=o.map(function(i){return atm+i*step});
       return ks[0]<S&&ks[n-1]>S&&ks[0]>0&&(!atmCase||o.indexOf(0)>=0)?o:null});
     var ks=offs.map(function(i){return +(atm+i*step).toFixed(2)});
     var tech=function(k){return k===S?'atm':(side==='call')===(k<S)?'itm':'otm'},close=function(k){return Math.abs(k-S)/S<=.012};
     var sol={},wrong={},itm=[],otm=[],at=[];
     ks.forEach(function(k,j){var t=tech(k),a=atmCase&&Math.abs(k-S)/S<=.002;sol['s'+j]=a?'atm':t;wrong['s'+j]=t==='itm'?'otm':'itm';(a?at:t==='itm'?itm:otm).push(K(k))});
     var rows=[['type',side],['stock price',usd(S,2)]];if(lvl===0)rows.push(['in the money when',side==='put'?'the strike is above the stock price':'the strike is below the stock price']);
     return{ask:'Label each '+side+' strike.',sub:'In the money, at the money, or out of the money.',
       hint:side==='put'?'A put is the right to sell at the strike. It already has value when the strike is above the stock price.':'A call is the right to buy at the strike. It already has value when the strike is below the stock price.',
       view:{type:'facts',rows:rows},
       input:{type:'fields',fields:ks.map(function(k,j){return{id:'s'+j,label:K(k)+' '+side,type:'choice',options:[{id:'itm',label:'in'},{id:'atm',label:'at'},{id:'otm',label:'out'}]}})},
       solution:sol,wrong:wrong,
       judge:function(a){var f={},ok=true,flip=0,far=0;
         ks.forEach(function(k,j){var t=tech(k),v=a['s'+j],good=v===t||(v==='atm'&&close(k));if(k===S)good=v==='atm';f['s'+j]=good;ok=ok&&good;
           if(!close(k)){far++;if(v&&v!=='atm'&&v!==t)flip++}});
         var t=far&&flip===far?(side==='put'?'You labelled these the way calls work. Puts are the mirror image. ':'You labelled these the way puts work. Calls are the mirror image. '):'';
         t+=side==='put'?'A put is the right to sell at the strike, so it is in the money when the strike is above the stock price ('+usd(S,2)+')':'A call is the right to buy at the strike, so it is in the money when the strike is below the stock price ('+usd(S,2)+')';
         t+=(itm.length?': '+list(itm)+'. ':'. ')+(otm.length?'Out of the money: '+list(otm)+'. ':'')+(at.length?list(at)+' sits right at the stock price: at the money. ':'');
         t+='The label only says where the strike sits. It does not say the trade is winning.';
         return{ok:ok,fields:f,t:t}}}},
   real:function(r){return{ask:'Find the line between in and out of the money on a real put chain.',
     view:{type:'real',title:'puts on your screen',steps:['Open the chain for a stock you follow and switch from calls to puts.','Find the stock price. Most brokers shade the in-the-money rows or draw a line at the price.','Type the stock price, one put strike that is in the money and one that is out of the money.']},
     input:{type:'fields',fields:[{id:'price',label:'stock price',unit:'$'},{id:'itm',label:'a put strike that is in the money',unit:'$'},{id:'otm',label:'a put strike that is out of the money',unit:'$'}]},
     solution:{price:50,itm:55,otm:45},wrong:{price:50,itm:45,otm:55},
     judge:function(a){var f={itm:a.itm>a.price,otm:a.otm<a.price},ok=f.itm&&f.otm;
       return{ok:ok,fields:f,t:(ok?'Right: ':!f.itm&&!f.otm?'That is how calls work. For puts it flips: ':'')+'with the stock at '+usd(a.price,2)+', a put is in the money when its strike is above that, and out of the money when its strike is below it. On puts the delta also carries a minus sign. Read the number without it.'}}}}},

  /* 7 · in the money is not in profit: where the strike sits, and whether the premium is above what she paid */
  {id:'chain-itm-profit',section:'moneyness',name:'in the money is not in profit',goal:'Keep two questions apart: where the strike sits, and whether she is ahead.',review:'#moneyness',
   rule:{t:'You are in profit when the premium is above what you paid. In the money only says where the strike sits, and the stock never has to reach the strike.',who:'Dominique'},
   gen:function(r,lvl){
     var side=r.pick(['call','put']),u=r.f(),kase=u<.3?'itmDown':u<.6?'otmUp':u<.8?'itmUp':'otmDown',itm=kase.indexOf('itm')===0,up=/Up$/.test(kase),n=lvl===0?1:r.int(1,4),call=side==='call';
     var x=must(r,function(q){var S0=q.num(25,300,.01),step=P.strikeStep(S0),iv=q.num(.28,.5),d0=q.int(30,50),held=q.int(2,8);
       var S1=P.cents(S0+S0*q.num(.02,.06)*(up?1:-1)*(call?1:-1)),lo=Math.min(S0,S1),hi=Math.max(S0,S1),below=Math.floor((lo-S0*.012)/step)*step,above=Math.ceil((hi+S0*.012)/step)*step;
       var k=+((call?itm:!itm)?below:above).toFixed(2);if(k<=0)return null;
       var a=P.cents(P.opt(side,S0,k,d0,iv).p),b=P.cents(P.opt(side,S1,k,d0-held,iv).p);
       if(a<.25||b<.05)return null;if(up?(b<a*1.06||b-a<.05):(b>a*.94||a-b<.05))return null;
       return{S0:S0,S1:S1,k:k,p0:a,p1:b,held:held}});
     var diff=P.cents(Math.abs(x.p1-x.p0)),amt=P.cents(diff*100*n);
     return{ask:'Where does this trade stand right now?',sub:lvl===0?'Two separate questions: where the strike sits, and whether she is ahead.':'She bought '+days(x.held)+' ago.',
       hint:'In or out of the money: compare the strike with the stock price now. Ahead or behind: compare the premium now with the premium she paid, × 100.',
       view:{type:'facts',title:'her position',rows:[['contract',n+' × '+K(x.k)+' '+side],['stock when she bought',usd(x.S0,2)],['stock now',usd(x.S1,2)],['premium she paid',c2(x.p0)],['premium now',c2(x.p1),up?'up':'dn']]},
       input:{type:'fields',fields:[{id:'money',label:'the contract is',type:'choice',options:[{id:'itm',label:'in the money'},{id:'otm',label:'out of the money'}]},
         {id:'pl',label:'the trade is',type:'choice',options:[{id:'up',label:'ahead'},{id:'dn',label:'behind'}]},
         {id:'amt',label:'by how much, in total',unit:'$'}]},
       solution:{money:itm?'itm':'otm',pl:up?'up':'dn',amt:amt},wrong:{money:itm?'itm':'otm',pl:up?'dn':'up',amt:amt},
       judge:function(a){var f={money:a.money===(itm?'itm':'otm'),pl:a.pl===(up?'up':'dn'),amt:P.near(Math.abs(a.amt),amt,1)},ok=f.money&&f.pl&&f.amt,t='';
         if(!f.amt)t+=P.near(Math.abs(a.amt),diff*n,.02)?'You left out the × 100. ':n>1&&P.near(Math.abs(a.amt),diff*100,1)?'That is one contract, and she holds '+n+'. ':'';
         t+='Paid '+c2(x.p0)+', now '+c2(x.p1)+': '+(up?'up ':'down ')+c2(diff)+' per share × 100'+(n>1?' × '+n:'')+' = '+usd(amt)+(up?' ahead. ':' behind. ');
         if(!f.money)t+=(call?'For a call, in the money means the strike is below the stock price. ':'For a put, in the money means the strike is above the stock price. ');
         if(kase==='itmDown')t+='It is still in the money, because the stock ('+usd(x.S1,2)+') is '+(call?'above':'below')+' the '+K(x.k)+' strike. That did not protect her: in the money only says where the strike sits.';
         else if(kase==='otmUp')t+='The stock never reached the '+K(x.k)+' strike, and it does not have to. The premium rose as the stock moved her way, and the premium is where the profit is.';
         else if(kase==='itmUp')t+='In the money and ahead, for two different reasons: the strike sits '+(call?'below':'above')+' the stock, and the premium is above what she paid.';
         else t+='Out of the money and behind. The loss comes from the premium falling, not from the label.';
         return{ok:ok,fields:f,t:t}}}}},

  /* ============================== the chain ============================== */

  /* 8 · the wrong expiration tab: the chain opens on a date a few days out */
  {id:'chain-exp-tab',section:'chain',name:'the wrong expiration tab',goal:'Switch to a date with enough time before you look at any strike.',review:'#chain',
   rule:{t:'Choose the expiration first: at least 30 days when you are starting out. It gives the trade time to recover if it dips. The app opens on the nearest date, not the right one.',who:'Dominique'},
   gen:function(r,lvl){
     var side=r.pick(['call','put']);
     var x=must(r,function(q){var S=q.num(18,260,.01),iv=q.num(.28,.5),ds=[q.int(1,3)];
       if(q.chance(.6))ds.push(q.int(6,10));if(q.chance(lvl===2?.8:.45))ds.push(q.int(14,24));ds.push(q.int(30,38));if(q.chance(.7))ds.push(q.int(44,62));
       var exps=ds.map(function(d){return{dte:d,label:d===1?'tomorrow':d+' days',rows:chain(q,{spot:S,dte:d,side:side,iv:iv,liq:d<14?q.int(1500,4000):q.int(700,1300)})}}),good=[];
       exps.forEach(function(e,ei){if(e.dte>=30)e.rows.forEach(function(w,i){if(inRange(w))good.push({e:ei,i:i})})});
       return good.length?{S:S,exps:exps,good:good}:null});
     var exps=x.exps,shortTabs=[];exps.forEach(function(e,i){if(e.dte<14)shortTabs.push(i)});
     var open=lvl===2?r.pick(shortTabs):0,d0=exps[open].dte,hold=r.pick(['a few days','several days','a week or so']);
     var kind=function(e,i){var d=exps[e].dte,w=exps[e].rows[i];return d<14?'short':!inRange(w)?'delta':d>=30?'fit':'alt'};
     return{ask:'Tap a '+side+' with enough time and a delta near .50.',sub:'She plans to hold for '+hold+'.',
       hint:'The app opens on the nearest date, not the right one. Switch to 30 days or more first. Then look for the delta closest to .50, between .40 and .60.',
       view:{type:'chain',spot:x.S,side:side,exps:exps,open:open},
       input:{type:'row'},reveal:{rows:x.good},solution:x.good[0],wrong:{e:open,i:nearest(exps[open].rows)},
       judge:function(a){var e=exps[a.e],w=e.rows[a.i],k=kind(a.e,a.i),d=e.dte;
         if(k==='fit')return{ok:true,t:d+' days out with a delta of '+dl(w.delta)+'. Enough time for the trade to recover from a dip, and close to the money. The date the app opened on had only '+days(d0)+' left.'};
         if(k==='alt')return{ok:true,v:'Sheereen\u2019s floor.',t:d+' days is inside Sheereen\u2019s rule of two weeks or more, so it counts, and the delta of '+dl(w.delta)+' is near the money. Dominique\u2019s floor for new traders is 30 days: the extra time is what lets a trade recover from a dip.'};
         if(k==='short')return{ok:false,v:'check the date first.',t:(d===1?'That contract expires tomorrow. ':'That contract expires in '+d+' days. ')+(a.e===open?'The chain opened there because it is the nearest date, not because it fits. ':'')+'It is cheap only because '+(d<=4?'almost no':'so little')+' time is left: one dip, and the trade has no room to recover. She wants to hold for '+hold+', so switch to 30 days or more before you look at any strike.'};
         return{ok:false,v:'right date, wrong strike.',t:'The date works ('+d+' days). The delta is '+dl(w.delta)+'. '+(ad(w)<.40?'That far from the money, the contract barely moves when the stock does. ':'That is deeper in the money than this practice asks for. Dominique does like in-the-money contracts when the budget allows, but they cost more. ')+'Look for the strike closest to .50, between .40 and .60.'}}}},
   real:function(r){return{ask:'See which date your own app opens on.',
     view:{type:'real',title:'the first tab, your screen',steps:['Open the options chain for a stock you follow.','Before you touch anything, note which expiration the app opened on and how many days it has left.','Switch to an expiration 30 or more days out and find the strike nearest .50 delta.']},
     input:{type:'fields',fields:[{id:'first',label:'days left on the date the app opened on'},{id:'mine',label:'days left on the date you switched to'},{id:'delta',label:'delta of the strike you found'}]},
     solution:{first:3,mine:35,delta:.51},wrong:{first:3,mine:3,delta:.51},
     judge:function(a){var d=Math.abs(a.delta),f={mine:a.mine>=14,delta:d>=.40&&d<=.60},ok=f.mine&&f.delta,t='';
       t+=a.first<14?'Your app opened on a date with '+days(a.first)+' left. That is the trap: a contract bought there has almost no time to recover from a dip. ':'Your app opened on a date with '+days(a.first)+' left. ';
       t+=a.mine>=30?days(a.mine)+' gives the trade time. ':a.mine>=14?days(a.mine)+' is inside Sheereen\u2019s two weeks or more. Dominique\u2019s floor for new traders is 30. ':days(a.mine)+' is too close. Switch to 30 days or more. ';
       t+=f.delta?'A delta of '+dl(d)+' is near the money.':'A delta of '+dl(d)+' is outside .40 to .60. Look for the strike closest to .50.';
       return{ok:ok,fields:f,t:t}}}}},

  /* 9 · find the delta (on puts, read it without the minus sign), then what a stock move does to the contract */
  {id:'chain-find-delta',section:'chain',name:'find the delta',goal:'Find the strike nearest .50 delta, then say what a move in the stock does to it.',review:'#terms',
   rule:{t:'Look for a delta around .50, between .40 and .60. On puts the delta is negative: read the number without the minus sign.',who:'Dominique'},
   gen:function(r,lvl){
     var side=r.chance(.6)?'put':'call';
     var x=must(r,function(q){var S=q.num(18,300,.01),d=q.int(30,60),rows=chain(q,{spot:S,dte:d,side:side,n:lvl===0?4:5,iv:q.num(.26,.5)}),b=nearest(rows),g0=Math.abs(ad(rows[b])-.5);
       if(!inRange(rows[b]))return null;
       for(var i=0;i<rows.length;i++)if(i!==b&&Math.abs(ad(rows[i])-.5)-g0<.011)return null;   // no tie for the closest
       return{S:S,d:d,rows:rows,b:b}});
     var rows=x.rows,b=x.b,B=rows[b],worst=0;rows.forEach(function(w,i){if(Math.abs(ad(w)-.5)>Math.abs(ad(rows[worst])-.5))worst=i});
     var M=x.S<40?1:r.pick([1,2,3]),upMove=r.chance(.5),gains=(side==='call')===upMove,amt=P.cents(ad(B)*M*100);
     var step2={ask:'The stock '+(upMove?'rises':'falls')+' '+usd(M)+'. About what happens to one '+K(B.k)+' '+side+'?',quick:true,
       view:{type:'facts',rows:[['contract',K(B.k)+' '+side],['delta',dl(B.delta)],['the stock moves',(upMove?'up ':'down ')+usd(M),upMove?'up':'dn']]},
       input:{type:'fields',fields:[{id:'dir',label:'the contract',type:'choice',options:[{id:'gain',label:'gains'},{id:'lose',label:'loses'}]},{id:'amt',label:'about how much, for one contract',unit:'$'}]},
       solution:{dir:gains?'gain':'lose',amt:amt},wrong:{dir:gains?'lose':'gain',amt:amt},
       judge:function(a){var v=Math.abs(a.amt),f={dir:(a.dir==='gain')===gains,amt:P.near(v,amt,Math.max(2,amt*.12))},ok=f.dir&&f.amt,t='';
         if(!f.amt)t+=P.near(v,ad(B)*M,.03)?'That is per share. One contract is 100 shares. ':P.near(v,M*100,1)?'That would be a delta of 1.00. This one moves about half as much as the stock. ':'';
         t+='Delta '+dl(B.delta)+' means about '+ct(ad(B))+' per share for each $1 in the stock: '+dl(ad(B))+' × '+usd(M)+' × 100 = about '+usd(amt)+'. ';
         t+=side==='put'?(gains?'The stock fell, and a put gains when the stock falls. That is all the minus sign says.':'The stock rose, so the put loses. The minus sign on its delta says it moves against the stock.'):(gains?'The stock rose, so the call gains.':'The stock fell, so the call loses.');
         return{ok:ok,fields:f,t:t+' It is an estimate: delta itself shifts as the stock moves.'}}};
     return{ask:'Tap the '+side+' whose delta is closest to .50.',
       hint:side==='put'?'On puts every delta has a minus sign. Leave it out and look for the number closest to .50.':'Run down the delta column and look for the number closest to .50.',
       view:{type:'chain',spot:x.S,side:side,exps:[{dte:x.d,label:days(x.d),rows:rows}]},
       input:{type:'row'},reveal:{rows:[{e:0,i:b}]},solution:{e:0,i:b},wrong:{e:0,i:worst},
       judge:function(a){var w=rows[a.i];
         if(a.i===b)return{ok:true,t:'Delta '+dl(w.delta)+(side==='put'?': leave out the minus sign and it is':': that is')+' the closest to .50 on this chain. It sits near the money, where the contract answers to the stock without costing too much.'};
         if(inRange(w))return{ok:true,v:'inside the range.',t:'A delta of '+dl(w.delta)+' is inside .40 to .60, so it works. The closest to .50 is the '+K(B.k)+' at '+dl(B.delta)+'.'};
         return{ok:false,t:(side==='put'?'On puts every delta has a minus sign. It only says the contract gains when the stock falls. Read the number without it: this one is '+dl(ad(w))+'. ':'That delta is '+dl(w.delta)+'. ')+(ad(w)>.60?'That is deep in the money: it moves almost like the stock and costs much more. ':'That is far from the money: it barely moves when the stock does. ')+'The closest to .50 is the '+K(B.k)+' at '+dl(B.delta)+'.'}},
       then:function(){return step2}}},
   real:function(r){return{ask:'Find the .50 delta on a real put chain.',
     view:{type:'real',title:'delta on puts, your screen',steps:['Open the chain for a stock you follow, 30 or more days out, and switch to puts.','Find the put whose delta is closest to .50. Your broker shows it with a minus sign.','Type the delta as shown, and the price of that put (the mark, or the middle of bid and ask).']},
     input:{type:'fields',fields:[{id:'delta',label:'delta, as your broker shows it'},{id:'mark',label:'price of that put, per share',unit:'$'}]},
     solution:{delta:-.48,mark:2.1},wrong:{delta:-.85,mark:2.1},
     judge:function(a){var d=Math.abs(a.delta),ok=d>=.40&&d<=.60;
       return{ok:ok,t:(a.delta>0?'Most brokers show a put delta with a minus sign. Either way, the number is what counts: ':'Without the minus sign: ')+dl(d)+'. '+(ok?'That is near the money. For each $1 the stock falls, this put gains about '+usd(d*100)+' per contract, and one contract costs about '+usd(a.mark*100)+'.':d>.60&&d<=1?'That is deep in the money. Move toward lower strikes until the number is close to .50.':d<.40?'That is far from the money. Move toward higher strikes until the number is close to .50.':'A delta sits between 0 and 1. Read the column again.')}}}}},

  /* 10 · budget against delta: the .50 strike may cost more than her limit */
  {id:'chain-budget',section:'chain',name:'budget against delta',goal:'When the .50 strike costs too much: step down and know what you give up, or skip.',review:'#chain',
   rule:{t:'At most 5% of your cash in one trade. A cheaper, lower-delta contract is fine for a small budget. It simply earns less for each $1 the stock moves.',who:'Dominique'},
   gen:function(r,lvl){
     var side=r.pick(['call','put']),u=r.f(),kase=u<.34?'fits':u<.67?'down':'skip';
     var x=must(r,function(q){var S=kase==='fits'?q.num(20,90,.01):q.num(20,220,.01),d=q.int(30,45),rows=chain(q,{spot:S,dte:d,side:side,n:5,iv:q.num(.28,.5)}).map(even),b=nearest(rows);if(!inRange(rows[b]))return null;
       var cost=function(i){return P.cents(rows[i].mark*100)},lower=[],lim,t=-1;
       rows.forEach(function(w,i){if(ad(w)<ad(rows[b])&&ad(w)>=.25)lower.push(i)});lower.sort(function(i,j){return ad(rows[j])-ad(rows[i])});
       if(kase==='fits')lim=cost(b)*q.num(1.12,1.9);
       else{if(!lower.length)return null;
         if(kase==='down'){var j=q.int(0,lower.length-1),above=j===0?cost(b):cost(lower[j-1]);t=lower[j];if(above*.94<=cost(t)*1.06)return null;lim=cost(t)*1.06+(above*.94-cost(t)*1.06)*q.f()}
         else lim=cost(lower[lower.length-1])*q.num(.45,.88)}
       var acct=P.round(lim/.05,lim>200?500:lim>50?100:50);lim=acct*.05;if(acct<300)return null;
       var best=-1,cheapest=-1;rows.forEach(function(w,i){if(cost(i)<=lim){if(ad(w)>=.25&&(best<0||ad(w)>ad(rows[best])))best=i;if(cheapest<0||ad(w)>ad(rows[cheapest]))cheapest=i}});
       if(kase==='fits'&&!(rows[b].ask*100<=lim*.97))return null;
       if(kase==='down'&&!(best===t&&cost(b)>=lim*1.05&&cost(t)<=lim*.98))return null;
       if(kase==='skip'){if(best>=0)return null;for(var i=0;i<rows.length;i++)if(ad(rows[i])>=.25&&cost(i)<lim*1.08)return null}
       return{S:S,d:d,rows:rows,b:b,t:t,lim:lim,acct:acct,cost:cost,low:lower[lower.length-1],cheapest:cheapest}});
     var rows=x.rows,b=x.b,B=rows[b],lim=x.lim,cB=x.cost(b),askB=P.cents(B.ask*100),view={type:'chain',spot:x.S,side:side,exps:[{dte:x.d,label:days(x.d),rows:rows}],cols:['k','bid','ask','mark','delta','theta']};
     var T=x.t>=0?rows[x.t]:null,right=kase==='fits'?'fit':kase;
     var step3=T?{ask:'Tap the strike she steps down to: the most delta her '+usd(lim)+' limit allows.',quick:true,view:view,
       input:{type:'row'},reveal:{rows:[{e:0,i:x.t}]},solution:{e:0,i:x.t},wrong:{e:0,i:b},
       judge:function(a){var w=rows[a.i],c=x.cost(a.i);
         if(a.i===x.t)return{ok:true,t:'The '+K(T.k)+' costs '+usd(c)+', inside her limit, with a delta of '+dl(T.delta)+'. When the stock moves $1 her way it gains about '+usd(ad(T)*100)+', where the .50 strike would gain about '+usd(ad(B)*100)+'. Less per dollar, and still a real trade.'+(ad(T)<=.355?' Sheereen herself trades around .25 to .35.':'')};
         if(c>lim)return{ok:false,v:'over the limit.',t:'The '+K(w.k)+' costs '+c2(w.mark)+' × 100 = '+usd(c)+', more than her '+usd(lim)+'. The '+K(T.k)+' at '+usd(x.cost(x.t))+' is the most delta that fits.'};
         if(ad(w)<.25)return{ok:false,v:'too far out.',t:'It fits the limit, but a delta of '+dl(w.delta)+' is under Sheereen\u2019s floor of .25: it barely moves when the stock does. The '+K(T.k)+' also fits, with a delta of '+dl(T.delta)+'.'};
         return{ok:false,v:'it fits, but there is more.',t:'It fits the limit. So does the '+K(T.k)+', and it has more delta: '+dl(T.delta)+' against '+dl(w.delta)+'. Take the most delta the limit allows.'}}}:null;
     var step2={ask:'One contract costs '+usd(cB)+' and her limit is '+usd(lim)+'. What now?',view:view,
       input:{type:'choice',options:[{id:'fit',label:'it fits',sub:'the .50 strike is inside her limit'},{id:'down',label:'step down',sub:'a cheaper strike with a lower delta'},{id:'skip',label:'skip this one',sub:'nothing sensible fits her limit'},{id:'stretch',label:'take it anyway',sub:'the delta is right, the limit can bend this once'}]},
       reveal:{choice:kase==='down'?['down','skip']:right},solution:right,wrong:'stretch',
       judge:function(a){
         if(kase==='fits')return a==='fit'?{ok:true,t:usd(cB)+' is inside her '+usd(lim)+' limit. The price is no reason to change strikes here.'}
           :{ok:false,v:'it fits.',t:(a==='stretch'?'Nothing has to bend: ':'')+usd(cB)+' is inside her '+usd(lim)+' limit, so the strike nearest .50 works as it is.'};
         if(kase==='down'){
           if(a==='down')return{ok:true,t:'The .50 strike costs '+usd(cB)+' against a limit of '+usd(lim)+'. Dominique: a cheaper, lower-delta contract is fine for a small budget. It simply earns less for each $1 the stock moves.'};
           if(a==='skip')return{ok:true,v:'also fine.',t:'Passing is always allowed. There was also a way to stay in: the '+K(T.k)+' costs '+usd(x.cost(x.t))+', inside her limit, with a delta of '+dl(T.delta)+'. It earns less per $1 than the .50 strike.'};
           return{ok:false,v:a==='fit'?'over the limit.':'the limit does not bend.',t:usd(cB)+' is more than her '+usd(lim)+' limit. The limit is what keeps one bad trade from hurting the account, so it does not stretch to fit a contract. Step down to a cheaper strike with a lower delta, or skip.'}}
         var L=rows[x.low],why='Even the '+K(L.k)+', with a delta of '+dl(L.delta)+', costs '+usd(x.cost(x.low))+'. '+(x.cheapest>=0?'What her '+usd(lim)+' does reach has a delta under .25, Sheereen\u2019s floor: those barely move with the stock. ':'Nothing on this chain is inside her '+usd(lim)+'. ');
         return a==='skip'?{ok:true,t:why+'The good decision is no trade on this stock.'}
           :{ok:false,v:a==='down'?'look at what the limit buys.':a==='fit'?'over the limit.':'the limit does not bend.',t:why+'So there is nothing sensible to step down to. The good decision is no trade on this stock.'}},
       then:function(a){return kase==='down'&&a!=='skip'?step3:null}};
     return{ask:'She wants a '+side+' near .50 delta. First the two numbers: her limit, and what that contract costs.',sub:'Account: '+usd(x.acct)+'. Her rule: at most 5% of it in one trade.',quick:true,
       hint:'5% of the account is her limit. For the cost, find the delta closest to .50 and multiply its mark by 100.',
       view:view,
       input:{type:'fields',fields:[{id:'lim',label:'her limit for this trade',unit:'$'},{id:'cost',label:'one contract of the strike nearest .50 delta',unit:'$',help:'at the mark'}]},
       solution:{lim:lim,cost:cB},wrong:{lim:x.acct*.5,cost:P.cents(B.mark)},
       judge:function(a){var f={lim:P.near(a.lim,lim,1),cost:a.cost>=cB-1&&a.cost<=askB+1},ok=f.lim&&f.cost,t='Her limit: 5% of '+usd(x.acct)+' = '+usd(lim)+'. ',o=-1;
         if(!f.cost){rows.forEach(function(w,i){if(i!==b&&P.near(a.cost,x.cost(i),1))o=i});
           t+=P.near(a.cost,B.mark,.02)?'You left out the × 100. ':o>=0?'That is the '+K(rows[o].k)+', with a delta of '+dl(rows[o].delta)+'. ':''}
         t+='The strike nearest .50 is the '+K(B.k)+' (delta '+dl(B.delta)+'): '+c2(B.mark)+' × 100 = '+usd(cB)+'.'+(f.cost&&a.cost>cB+1?' You used the ask. With a limit at the mark it is '+usd(cB)+'.':'');
         return{ok:ok,fields:f,t:t}},
       then:function(){return step2}}},
   real:function(r){return{ask:'Check one real contract against your own limit.',
     view:{type:'real',title:'your limit, your chain',steps:['Open your broker and find your available cash. Work out 5% of it.','Open the chain for a stock you follow, 30 or more days out, and find the strike nearest .50 delta.','Type your cash, that contract\u2019s price per share, and whether one contract fits.']},
     input:{type:'fields',fields:[{id:'cash',label:'your available cash',unit:'$'},{id:'mark',label:'price of the contract, per share',unit:'$'},
       {id:'fits',label:'one contract is',type:'choice',options:[{id:'yes',label:'inside 5%'},{id:'no',label:'over 5%'}]}]},
     solution:{cash:3000,mark:1.2,fits:'yes'},wrong:{cash:3000,mark:1.2,fits:'no'},
     judge:function(a){var lim=a.cash*.05,cost=a.mark*100,fits=cost<=lim,ok=(a.fits==='yes')===fits;
       return{ok:ok,t:'5% of '+usd(a.cash)+' is '+usd(lim)+'. One contract is '+c2(a.mark)+' × 100 = '+usd(cost)+'. '+(fits?'It fits.':'That is over your limit. Step down to a lower delta, knowing it earns less for each $1 the stock moves, or skip this stock. The limit does not stretch.')}}}}},

  /* 11 · natural or mark: the red she sees the moment the order fills */
  {id:'chain-natural-mark',section:'chain',name:'natural or mark',goal:'See what the ticket is about to pay, and set the limit at the mark.',review:'#chain',
   rule:{t:'Natural buys at the ask and sells at the bid. Set the price to mark, the midpoint, and enter with a limit at or below it.',who:'Dominique'},
   gen:function(r,lvl){
     var side=r.pick(['call','put']),nat=r.chance(lvl===0?.8:.62),n=r.int(1,lvl===0?2:5);
     var mark=r.num(.6,9,.05),half=Math.max(.01,Math.round(mark*(r.chance(.4)?r.num(.06,.14):r.num(.02,.05))*50)/100),bid=P.cents(mark-half),ask=P.cents(mark+half),tp=nat?ask:mark,over=P.cents((tp-mark)*100*n);
     var rows=[['buy to open',n+' '+side+(n>1?'s':'')],['bid',c2(bid)],['ask',c2(ask)],['limit price on the ticket',c2(tp)]];if(lvl===0)rows.unshift(['price setting',nat?'Natural':'Mark']);
     return{ask:'Before she sends this: what is the ticket about to pay, and where should the limit be?',
       hint:'Work out the mark first: halfway between bid and ask. Then compare it with the price on the ticket. Natural fills a buy at the ask.',
       view:{type:'facts',title:'order ticket',rows:rows,note:'The app filled in the price. She has not sent the order.'},
       input:{type:'fields',style:'ticket',title:'check the ticket',fields:[{id:'mark',label:'the mark',unit:'$',help:'midpoint of bid and ask'},
         {id:'over',label:'what this ticket pays above the mark, in total',unit:'$',help:'type 0 if nothing'},{id:'lim',label:'the limit she should set',unit:'$',help:'per share'}]},
       solution:{mark:mark,over:over,lim:mark},wrong:{mark:mark,over:nat?0:P.cents(half*100*n),lim:ask},
       judge:function(a){var f={mark:P.near(a.mark,mark,.006),over:P.near(a.over,over,.5),lim:a.lim>=bid-.001&&a.lim<=mark+.005},ok=f.mark&&f.over&&f.lim,t='';
         if(!f.over&&nat)t+=P.near(a.over,half*200*n,.5)?'You counted the whole spread. Against the mark it is half of it. ':n>1&&P.near(a.over,half*100,.5)?'That is for one contract, and the order is for '+n+'. ':P.near(a.over,half,.006)?'That is per share. ':a.over===0?'It is not zero: this ticket is not at the mark. ':'';
         if(!f.over&&!nat)t+='Nothing is paid above the mark here. ';
         if(!f.lim)t+=a.lim>mark?'A limit of '+c2(a.lim)+' is above the mark: she would pay more than the contract is worth right now. ':'A limit of '+c2(a.lim)+' is under the bid, so nobody would sell to her. ';
         if(nat)t+='The ticket is priced at the ask, '+c2(ask)+'. That is the Natural setting: a buy fills at the ask. The mark is '+c2(mark)+', so she would pay '+ct(half)+' × 100'+(n>1?' × '+n:'')+' = '+usd(over)+' more than the contract is worth, and see it in red the moment the order fills. Switch the setting to mark and enter a limit at or just under '+c2(mark)+'.';
         else t+='This ticket is already at the mark: ('+c2(bid)+' + '+c2(ask)+') ÷ 2 = '+c2(mark)+'. Nothing extra to pay. Keep the limit at the mark or just under it.';
         if(ok&&a.lim<bid+half*.3)t+=' A limit that close to the bid may wait a long time.';
         return{ok:ok,fields:f,t:t}}}},
   real:function(r){return{ask:'Find out what your own order ticket fills in.',
     view:{type:'real',title:'the price setting, your screen',steps:['Open an order ticket to buy any contract on your broker. Do not send it.','Look for the price setting. Some apps call it Natural or Mark. Others just fill in a price.','Type the bid, the ask and the price the ticket filled in.']},
     input:{type:'fields',fields:[{id:'bid',label:'bid',unit:'$'},{id:'ask',label:'ask',unit:'$'},{id:'pre',label:'price the ticket filled in',unit:'$'},{id:'over',label:'what that is above the mark, for one contract',unit:'$',help:'type 0 if nothing'}]},
     solution:{bid:4.5,ask:4.8,pre:4.8,over:15},wrong:{bid:4.5,ask:4.8,pre:4.8,over:0},
     judge:function(a){if(!(a.ask>a.bid&&a.bid>=0))return{ok:false,t:'The ask is always above the bid. Read the two numbers again.'};
       var m=(a.bid+a.ask)/2,ov=Math.max(0,(a.pre-m)*100),ok=P.near(a.over,ov,1);
       return{ok:ok,t:'The mark is ('+c2(a.bid)+' + '+c2(a.ask)+') ÷ 2 = '+c2(m)+'. '+(a.pre>=a.ask-.005?'Your ticket fills in the ask. That is Natural pricing: about '+usd(ov)+' per contract above the mark, lost the moment it fills. Find the setting and switch it to mark.':Math.abs(a.pre-m)<=.011?'Your ticket fills in the mark. It is already set the way Dominique sets hers.':a.pre<m?'Your ticket fills in a price under the mark. Nothing extra to pay, but it may take longer to fill.':'Your ticket fills in a price between the mark and the ask: about '+usd(ov)+' per contract above the mark. Bring it down to '+c2(m)+'.')}}}}},

  /* 12 · will it fill: a limit far from the market sits, a limit at the ask overpays */
  {id:'chain-will-fill',section:'chain',name:'will it fill?',goal:'Predict what a limit order will do, and put the limit where it belongs.',review:'#chain',
   rule:{t:'A limit fills only at or near the current price. Enter at the mark or just under it, nudge toward the mark if you must, and do not chase the price.',who:'Dominique and Leila'},
   gen:function(r,lvl){
     var side=r.pick(['call','put']),sell=lvl===2&&r.chance(.4),u=r.f(),kase=u<.4?'sit':u<.7?'fill':'bad';
     var mark=r.num(.8,9,.05),half=Math.max(.01,Math.round(mark*r.num(.015,.05)*100)/100),bid=P.cents(mark-half),ask=P.cents(mark+half),lim,dir=sell?-1:1;
     // a buy sits when the limit is far under the bid, and overpays at the ask or above. A sell is the mirror image.
     if(kase==='sit')lim=sell?Math.max(ask+.05,mark*(1+r.num(.08,.2))):Math.min(bid-.05,mark*(1-r.num(.08,.2)));
     else if(kase==='fill')lim=mark-dir*(half>=.03?r.pick([0,0,.01]):0);
     else lim=sell?Math.max(.01,bid-r.pick([0,0,.05,.1])):ask+r.pick([0,0,.05,.1]);
     lim=P.cents(Math.max(.01,lim));
     var lo=sell?mark-.005:bid-.001,hi=sell?ask+.001:mark+.005,rows=[['order',(sell?'sell to close':'buy to open')+' · 1 '+side],['bid',c2(bid)],['ask',c2(ask)],['her limit',c2(lim)]];
     if(lvl===0)rows.splice(3,0,['mark',c2(mark)]);
     var why;
     if(!sell)why=kase==='sit'?'The contract trades around '+c2(mark)+', and buyers are already bidding '+c2(bid)+'. Nobody sells to her for '+c2(lim)+', so the order sits. Move the limit up toward the mark, '+c2(mark)+', and no higher. If it still does not fill and the price runs away, let it go. Do not chase it.'
       :kase==='fill'?'Her limit is '+(lim===mark?'at':'a cent under')+' the mark of '+c2(mark)+'. That is the fair middle: a good chance to fill, and nothing extra paid. Leave it there.'
       :'Her limit of '+c2(lim)+' is '+(lim>ask?'above':'at')+' the ask. It fills at once, and she pays about '+usd(P.cents((ask-mark)*100))+' more than the mark on one contract: red from the first second. Pull the limit back to '+c2(mark)+'.';
     else why=kase==='sit'?'She is asking '+c2(lim)+' for a contract buyers can get at '+c2(ask)+'. Nobody pays more than the ask, so the order sits. Bring the limit down toward the mark, '+c2(mark)+'.'
       :kase==='fill'?'Her limit is '+(lim===mark?'at':'a cent over')+' the mark of '+c2(mark)+'. That is the fair middle: a good chance to fill without giving anything away.'
       :'A sell limit of '+c2(lim)+' is '+(lim<bid?'under':'at')+' the bid. It fills at once and gives away about '+usd(P.cents((mark-bid)*100))+' on one contract against the mark. Set it at '+c2(mark)+'.';
     return{ask:'She is about to send this limit order. What will happen, and where should the limit be?',
       hint:sell?'Compare her limit with the bid, the mark and the ask. Far above the ask: nobody buys. At the bid or under: it fills, and she gives money away. The mark is the fair middle.':'Compare her limit with the bid, the mark and the ask. Far under the bid: nobody sells. At the ask or above: it fills, and she overpays. The mark is the fair middle.',
       view:{type:'facts',title:'the order',rows:rows},
       input:{type:'fields',fields:[{id:'what',label:'this order will most likely',type:'choice',options:[{id:'sit',label:'sit unfilled'},{id:'fill',label:'fill at a fair price'},{id:'bad',label:'fill at a bad price'}]},
         {id:'lim',label:'the limit you would have on it',unit:'$',help:'per share'}]},
       solution:{what:kase,lim:mark},wrong:{what:kase==='sit'?'fill':'sit',lim:mark},
       judge:function(a){var f={what:a.what===kase,lim:a.lim>=lo&&a.lim<=hi},ok=f.what&&f.lim,t='';
         if(!f.lim)t=sell?(a.lim<lo?'Your limit of '+c2(a.lim)+' is under the mark: it gives away part of the price. ':'Your limit of '+c2(a.lim)+' is above the ask, so it would sit. ')
           :(a.lim>hi?'Your limit of '+c2(a.lim)+' is above the mark. That is chasing: paying more than the contract is worth right now. ':'Your limit of '+c2(a.lim)+' is under the bid, so it would sit. ');
         var res={ok:ok,fields:f,t:t+why};if(!f.what)res.v=kase==='sit'?'this one sits.':kase==='fill'?'this one is fine.':'it fills, at a bad price.';
         return res}}},
   real:function(r){return{ask:'Place a limit on a real ticket, without sending it.',
     view:{type:'real',title:'a limit that can fill',steps:['Open an order ticket to buy any contract on your broker. Do not send it.','Read the bid and the ask.','Decide the limit you would type, and type the three numbers here.']},
     input:{type:'fields',fields:[{id:'bid',label:'bid',unit:'$'},{id:'ask',label:'ask',unit:'$'},{id:'lim',label:'the limit you would set',unit:'$'}]},
     solution:{bid:2.3,ask:2.5,lim:2.4},wrong:{bid:2.3,ask:2.5,lim:2.05},
     judge:function(a){if(!(a.ask>a.bid&&a.bid>=0))return{ok:false,t:'The ask is always above the bid. Read the two numbers again.'};
       var m=(a.bid+a.ask)/2,ok=a.lim>=a.bid-.001&&a.lim<=m+.005;
       return{ok:ok,t:'The mark is '+c2(m)+'. '+(a.lim>m+.005?'Your limit of '+c2(a.lim)+' is above it'+(a.lim>=a.ask?', at the ask or higher. It would fill at once and start the trade in the red.':'. Bring it down to the mark.'):a.lim<a.bid-.001?'Your limit of '+c2(a.lim)+' is under the bid of '+c2(a.bid)+'. Nobody sells there, so it would sit. Move it toward the mark.':a.lim<a.bid+(m-a.bid)*.35?'Your limit of '+c2(a.lim)+' sits close to the bid. That is a low chance to fill: fine on a slow day, but it may never fill if the stock is moving.':'Your limit of '+c2(a.lim)+' sits at or just under it: a fair price with a good chance to fill.')}}}}},

  /* 13 · quiet or dead: low volume a month out is not a no by itself */
  {id:'chain-quiet-dead',section:'chain',name:'quiet, or dead?',goal:'Tell a quiet strike you can still trade from a chain she could get stuck in.',review:'#terms',
   rule:{t:'Low volume a month out is not a no by itself, least of all on a very large company. Few expiration dates, no volume and a wide spread together are a no.',who:'Dominique and Leila'},
   gen:function(r,lvl){
     var side=r.pick(['call','put']),u=r.f(),kase=u<.3?'big':u<.5?'near':u<.78?'dead':'thin',go=kase==='big'||kase==='near',S,ds,open,name,iv=r.num(.3,.55);
     if(kase==='big'){S=r.num(150,420,.01);ds=[r.int(2,4),r.int(8,11),r.int(15,18),r.int(30,36),r.int(43,50),r.int(64,80)];open=3;name='a very large company'}
     else if(kase==='near'){S=r.num(30,200,.01);ds=[r.int(2,4),r.int(9,12),r.int(30,36),r.int(44,58)];open=2;name=r.pick(['a mid-size company','a small company'])}
     else if(kase==='dead'){S=r.num(18,60,.01);ds=[r.int(31,45),r.int(110,160)];open=0;name='a small company'}
     else{S=r.num(20,120,.01);ds=[r.int(3,5),r.int(10,14),r.int(30,36),r.int(45,60)];open=2;name=r.pick(['a small company','a mid-size company'])}
     var exps=ds.map(function(d){var far=d>=28,o={spot:S,dte:d,side:side,iv:iv};
       if(go){o.liq=far?r.int(150,370):r.int(2500,7000);o.wide=kase==='big'?r.num(.012,.028):r.num(.015,.035)}
       else if(kase==='dead'){o.liq=0;o.wide=r.num(.25,.45)}
       else{o.liq=lvl===2?r.int(60,220):r.int(15,70);o.wide=r.num(.13,.24)}
       var rows=chain(r,o);
       if(kase==='dead')rows.forEach(function(w){w.oi=r.chance(.5)?0:r.int(1,40);if(r.chance(.12))w.vol=r.int(1,3);if(w.mark<.2){w.bid=0;w.mark=P.cents(w.ask/2)}});
       if(kase==='thin')rows.forEach(function(w){w.oi=Math.min(w.oi,r.int(20,190))});
       return{dte:d,label:days(d),rows:rows}});
     var i=nearest(exps[open].rows),q=exps[open].rows[i],d=ds[open],v0=exps[0].rows[i].vol,zero=exps[open].rows.some(function(w){return w.bid===0}),s=sp(q),t;
     if(kase==='big')t='Volume is only '+P.n(q.vol)+', but look at the rest: a very large company, '+ds.length+' expiration dates, and a spread of '+p1(spp(q))+' of the ask. Dominique: on the biggest companies volume matters much less, because so many people trade them. A quiet strike a month out is no reason to pass.';
     else if(kase==='near')t='On the '+d+'-day date the volume is '+P.n(q.vol)+'. Now tap the '+ds[0]+'-day date: the same strike shows '+P.n(v0)+'. Leila: a month out always shows lower numbers than the near dates, and that does not make it hard to get out. The spread agrees: '+p1(spp(q))+' of the ask.';
     else if(kase==='dead')t='Only '+ds.length+' expiration dates, volume of 0 on almost every strike, and a spread of '+c2(s)+' on the '+K(q.k)+', which is '+p1(spp(q))+' of the ask. '+(zero?'Some bids are $0.00: no buyers at all. ':'')+'Dominique\u2019s answer to a chain like this is no. She could get stuck holding it.';
     else t='Volume '+P.n(q.vol)+', open interest '+P.n(q.oi)+', and the spread is '+gap(s)+' wide: '+p1(spp(q))+' of the ask, a thin market. The nearer dates are just as quiet. Getting in would cost her the spread, and getting out could be harder still.';
     return{ask:'She likes the '+K(q.k)+' '+side+', '+d+' days out, but the numbers look quiet. Liquid enough, or pass?',sub:'This is '+name+'.',
       hint:'Low volume a month out is not a no by itself. Look at the rest: how big the company is, how many expiration dates there are, how tight the spread is, whether the bids are above $0.00, and how busy the nearer dates are.',
       view:{type:'chain',spot:S,side:side,name:name,exps:exps,open:open},
       input:{type:'choice',options:[{id:'go',label:'liquid enough',sub:'go on to the other checks'},{id:'skip',label:'pass on it',sub:'she could get stuck in this contract'}]},
       reveal:{choice:go?'go':'skip'},solution:go?'go':'skip',wrong:go?'skip':'go',
       judge:function(a){var ok=(a==='go')===go;return ok?{ok:true,t:t}:{ok:false,v:go?'no need to pass.':'she could get stuck.',t:t}}}},
   real:function(r){return{ask:'Read the liquidity of a real chain from more than one number.',
     view:{type:'real',title:'quiet or dead, your screen',steps:['Open the chain for a stock you follow while the market is open.','Count roughly how many expiration dates it offers, then switch to one 30 or more days out.','On the strike nearest .50 delta, read the volume, the bid and the ask. Then give your verdict.']},
     input:{type:'fields',fields:[{id:'dates',label:'expiration dates on offer'},{id:'vol',label:'volume on the strike'},{id:'bid',label:'bid',unit:'$'},{id:'ask',label:'ask',unit:'$'},
       {id:'v',label:'your verdict',type:'choice',options:[{id:'go',label:'liquid enough'},{id:'skip',label:'pass'}]}]},
     solution:{dates:12,vol:240,bid:2.1,ask:2.16,v:'go'},wrong:{dates:12,vol:240,bid:2.1,ask:2.16,v:'skip'},
     judge:function(a){if(!(a.ask>a.bid&&a.bid>=0))return{ok:false,t:'The ask is always above the bid. Read the two numbers again.'};
       var p=(a.ask-a.bid)/a.ask,skip=a.bid===0||p>.10||(a.dates<=3&&a.vol===0),ok=(a.v==='skip')===skip;
       return{ok:ok,t:(a.bid===0?'A bid of $0.00 means no buyers at all. ':'')+'The spread is '+p1(p)+' of the ask. '+spreadWord(p)+' '+(a.dates<=3&&a.vol===0?'Few expiration dates and no volume: Dominique\u2019s answer is no, you could get stuck. ':a.vol<500&&!skip?'Volume of '+P.n(a.vol)+' is under 500, but a month out that is not a no by itself, least of all on a very large company. ':'')+(skip?'This one is a pass.':'Liquid enough to go on to the other checks.')}}}}},

  /* 14 · stale prices: outside market hours the chain still shows the last close */
  {id:'chain-stale-price',section:'chain',name:'stale prices',goal:'Know when the price on the chain is old, and what the contract is really worth.',review:'#chain',
   rule:{t:'Before the open the chain still shows yesterday\u2019s prices. Do not type a limit from it. Check the price again when the market is open.',who:'Dominique'},
   gen:function(r,lvl){
     var side=r.pick(['call','put']),sell=r.chance(.35),live=r.chance(.35),eve=!live&&lvl===2&&r.chance(.4);
     var S0=r.num(25,300,.01),step=P.strikeStep(S0),k=+(Math.round(S0/step)*step).toFixed(2),d=r.int(28,45),iv=r.num(.28,.5),S1=P.cents(S0*(1+r.num(.02,.06)*r.sign()));
     var o0=P.opt(side,S0,k,d+1,iv),o1=P.opt(side,S1,k,d,iv),p0=P.cents(o0.p),pNow=P.cents(o1.p),dOld=+o0.d.toFixed(2),dNow=+o1.d.toFixed(2),mv=S1-S0;
     var eff=dOld*mv,est=P.cents(Math.max(.05,p0+eff)),tol=Math.max(.05,Math.abs(eff)*.15),lo=Math.min(est,pNow)-tol,hi=Math.max(est,pNow)+tol;
     var shown=live?pNow:p0,dShown=live?dNow:dOld,clock=live?r.pick(['10:20 am','11:45 am','1:30 pm','2:50 pm'])+' · the market is open':eve?r.pick(['6:30 pm','9:15 pm'])+' · the market closed at 4:00':r.pick(['7:55 am','8:40 am','9:05 am'])+' · the market opens at 9:30';
     var more=est>p0,stockUp=mv>0,cons;
     if(!sell)cons=more?'A buy limit typed at '+c2(p0)+' would sit under the market and likely never fill.':'A buy limit typed at '+c2(p0)+' would be far above what the contract is worth now, and outside market hours spreads are wide: easy to overpay.';
     else cons=more?'A sell limit typed at '+c2(p0)+' would hand over about '+usd(P.cents((est-p0)*100))+' on one contract. An order placed off-hours fills at the price you typed.':'A sell limit typed at '+c2(p0)+' would sit above the market and not fill.';
     var f1=function(a){return live?a.stale==='live':a.stale==='old'},f2=function(a){return live?P.near(a.est,pNow,Math.max(.03,pNow*.03)):a.est>=lo&&a.est<=hi};
     return{ask:'She is about to type a limit from the price on the chain. Is that price current, and what is the contract worth about now?',
       hint:'First the clock: is the market open? If not, the chain shows the last close. Then use delta: the stock\u2019s move × delta is about how far the contract has moved.',
       view:{type:'facts',rows:[['time',clock],[eve?'stock at today\u2019s close':'stock at yesterday\u2019s close',usd(S0,2)],['stock right now',usd(S1,2),stockUp?'up':'dn'],['on the chain: '+K(k)+' '+side,c2(shown)],['delta',dl(dShown)],['she wants to',sell?'sell this contract':'buy this contract']]},
       input:{type:'fields',fields:[{id:'stale',label:'the price on the chain is',type:'choice',options:[{id:'live',label:'current'},{id:'old',label:'from the last close'}]},
         {id:'est',label:'about what the contract is worth now',unit:'$',help:'per share'}]},
       solution:live?{stale:'live',est:pNow}:{stale:'old',est:est},wrong:live?{stale:'old',est:P.cents(pNow+dNow*mv)}:{stale:'live',est:p0},
       judge:function(a){var f={stale:f1(a),est:f2(a)},ok=f.stale&&f.est,t='';
         if(live){if(!f.est&&P.near(a.est,pNow+dNow*mv,Math.max(.05,Math.abs(dNow*mv)*.2)))t='You added the stock\u2019s move on top, but a live price already has it. ';
           t+='The market is open, so the chain is live: '+c2(pNow)+' already includes today\u2019s move in the stock. Nothing to add. The stale-price trap is only outside market hours.'}
         else{if(!f.est)t=P.near(a.est,p0,.02)?'That is the old price itself. ':P.near(a.est,p0-eff,tol)?'You moved it the wrong way. '+(side==='put'?'A put gains when the stock falls and loses when it rises. ':''):'';
           t+='Outside market hours the chain still shows the last close, '+c2(p0)+'. Since then the stock moved '+(stockUp?'up ':'down ')+usd(Math.abs(mv),2)+'. With a delta of '+dl(dOld)+' that is about '+c2(Math.abs(eff))+' per share '+(more?'more':'less')+', so the contract is worth roughly '+c2(est)+'. '+cons+' Check the price again once the market is open.'}
         return{ok:ok,fields:f,t:t}}}},
   real:function(r){return{ask:'Catch a stale price on your own chain.',
     view:{type:'real',title:'before the open, your screen',steps:['Do this before the market opens, or in the evening after it closes.','Note the stock\u2019s last close and where it is trading right now.','On the chain, read the price and the delta of one contract near .50 delta. Then estimate what it is worth now.']},
     input:{type:'fields',fields:[{id:'close',label:'stock at the last close',unit:'$'},{id:'now',label:'stock right now',unit:'$'},{id:'price',label:'contract price on the chain',unit:'$'},{id:'delta',label:'its delta, as shown',help:'keep the minus sign on a put'},{id:'est',label:'your estimate of the contract now',unit:'$'}]},
     solution:{close:100,now:103,price:4,delta:.5,est:5.5},wrong:{close:100,now:103,price:4,delta:.5,est:4},
     judge:function(a){var eff=a.delta*(a.now-a.close),e=Math.max(.01,a.price+eff),ok=P.near(a.est,e,Math.max(.05,Math.abs(eff)*.2+.02));
       return{ok:ok,t:'The stock moved '+usd(Math.abs(a.now-a.close),2)+(a.now>=a.close?' up':' down')+' since the close. Times a delta of '+dl(a.delta)+', that is about '+c2(Math.abs(eff))+' per share, so the contract is worth roughly '+c2(e)+', not the '+c2(a.price)+' on the chain. Look at the real price after the open: the gap is what a stale limit would have missed or given away.'}}}}},

  /* 15 · the whole chain: the one contract that passes every check */
  {id:'chain-full-pick',section:'chain',name:'the one that passes',goal:'Go through a whole chain and find the one contract that passes every check.',review:'#chain',
   rule:{t:'30 days or more. Delta .40 to .60. A clean spread. Volume and open interest over about 500. Theta no more than half of delta.',who:'Dominique and Leila'},
   gen:function(r,lvl){
     var side=r.pick(['call','put']);
     var fit=function(e,w){return e.dte>=30&&inRange(w)&&w.bid>0&&spp(w)<=.10&&w.vol>=500&&w.oi>=500&&Math.abs(w.theta)<=ad(w)*.5};
     var x=must(r,function(q){var S=q.num(20,220,.01),iv=q.num(.26,.45),ds=[q.int(1,4),q.int(8,13),q.int(30,38),q.int(44,60)];
       var exps=ds.map(function(d){return{dte:d,label:d===1?'tomorrow':d+' days',rows:chain(q,{spot:S,dte:d,side:side,iv:iv,liq:q.int(900,2500)})}});
       var wt=q.chance(.5)?2:3,ot=wt===2?3:2,rows=exps[wt].rows,c=[],nr=nearest(rows);
       var fault=function(w,kind){if(kind==='thin'){w.vol=q.int(5,140);w.oi=q.int(20,420)}else setSpread(w,q.num(.13,.2))};
       exps[ot].rows.forEach(function(w){if(ad(w)>=.36&&ad(w)<=.64)fault(w,q.pick(['thin','thin','wide']))});
       rows.forEach(function(w,i){if(inRange(w))c.push(i)});if(c.length<2)return null;
       var pool=lvl===2?c.filter(function(i){return i!==nr}):c,win=q.pick(pool);
       c.forEach(function(i){var w=rows[i];if(i===win){w.vol=Math.max(w.vol,q.int(700,3000));w.oi=Math.max(w.oi,w.vol*2);setSpread(w,q.num(.02,.04))}else fault(w,q.pick(['thin','wide']))});
       var good=[];exps.forEach(function(e,ei){e.rows.forEach(function(w,i){if(fit(e,w))good.push({e:ei,i:i})})});
       if(good.length!==1||good[0].e!==wt||good[0].i!==win||spp(rows[win])>=.05)return null;
       for(var i=0;i<c.length;i++){var w=rows[c[i]];if(c[i]!==win&&spp(w)>.05&&spp(w)<.11)return null}
       return{S:S,exps:exps,good:good,wt:wt,win:win,nr:nr}});
     var exps=x.exps,W=exps[x.wt].rows[x.win],N=exps[x.wt].rows[x.nr];
     return{ask:'Go through the chain and tap the one '+side+' that passes every check.',sub:lvl===2?'The chain opened on the nearest date.':'Time, delta, spread, volume and open interest, theta.',
       hint:'In this order: 30 days or more. Delta .40 to .60. Spread under 5% of the ask is clean, over 10% is thin. Volume and open interest over about 500. Theta no more than half of delta.',
       view:{type:'chain',spot:x.S,side:side,exps:exps,open:0},
       input:{type:'row'},reveal:{rows:x.good},solution:x.good[0],wrong:{e:0,i:nearest(exps[0].rows)},
       judge:function(a){var e=exps[a.e],w=e.rows[a.i],d=e.dte;
         if(fit(e,w))return{ok:true,t:d+' days. Delta '+dl(w.delta)+'. Spread '+ct(sp(w))+', '+p1(spp(w))+' of the ask. Volume '+P.n(w.vol)+' and open interest '+P.n(w.oi)+'. Theta '+th(w)+', about '+Math.round(Math.abs(w.theta)/ad(w)*100)+'% of delta. Every check passes.'+(x.nr!==x.win?' The '+K(N.k)+' is closer to .50, but '+(spp(N)>.10?'its spread is '+p1(spp(N))+'.':'it has volume of only '+P.n(N.vol)+'.'):'')};
         if(d<30)return{ok:false,v:'time comes first.',t:(d===1?'It expires tomorrow. ':'It expires in '+d+' days. ')+'The numbers on the near dates always look good: busy, tight, cheap. But time comes first: 30 days or more, before any other column.'};
         if(!inRange(w))return{ok:false,v:'check the delta.',t:'The date works ('+d+' days), but the delta is '+dl(w.delta)+'. Stay between .40 and .60, then run the other checks.'};
         if(spp(w)>.10)return{ok:false,v:'look at the spread.',t:'Bid '+c2(w.bid)+', ask '+c2(w.ask)+': a spread of '+ct(sp(w))+', '+p1(spp(w))+' of the ask. Over 10% is a thin market. She would pay that gap going in and again coming out.'};
         return{ok:false,v:'look at the volume.',t:'Volume '+P.n(w.vol)+' and open interest '+P.n(w.oi)+'. Both should be over about 500, so that someone is there when she wants to sell. One contract on this chain passes everything: keep looking.'}}}},
   real:function(r){return{ask:'Run every check on one real contract.',
     view:{type:'real',title:'the whole checklist, your screen',steps:['Open the chain for a stock you follow. Do not place an order.','Switch to an expiration 30 or more days out and find the strike nearest .50 delta.','Type what your broker shows for that one contract.']},
     input:{type:'fields',fields:[{id:'dte',label:'days to expiration'},{id:'delta',label:'delta'},{id:'theta',label:'theta'},{id:'bid',label:'bid',unit:'$'},{id:'ask',label:'ask',unit:'$'},{id:'vol',label:'volume'},{id:'oi',label:'open interest'}]},
     solution:{dte:35,delta:.51,theta:-.05,bid:2.4,ask:2.46,vol:1200,oi:5400},wrong:{dte:3,delta:.51,theta:-.05,bid:2.4,ask:2.46,vol:1200,oi:5400},
     judge:function(a){if(!(a.ask>a.bid&&a.bid>=0))return{ok:false,t:'The ask is always above the bid. Read the two numbers again.'};
       var d=Math.abs(a.delta),tt=Math.abs(a.theta),p=(a.ask-a.bid)/a.ask,R=d>0?tt/d:9;
       var f={dte:a.dte>=30,delta:d>=.40&&d<=.60,theta:R<=.5,bid:a.bid>0&&p<=.10,ask:a.bid>0&&p<=.10,vol:a.vol>=500,oi:a.oi>=500},ok=f.dte&&f.delta&&f.theta&&f.bid&&f.vol&&f.oi;
       var t='Time: '+days(a.dte)+(f.dte?', passes. ':', too close. ')+'Delta '+dl(d)+(f.delta?', passes. ':', outside .40 to .60. ')+'Spread '+p1(p)+' of the ask'+(p<.05?', clean. ':p<=.10?', in the middle. ':', a thin market. ')+'Volume '+P.n(a.vol)+' and open interest '+P.n(a.oi)+(f.vol&&f.oi?', pass. ':', under about 500. ')+'Theta is '+Math.round(R*100)+'% of delta'+(f.theta?', passes.':', over half.');
       return{ok:ok,fields:f,t:t+(ok?' This contract passes every check.':' A failed check is the chain telling you something, not a mistake of yours. Try the next strike, another date or another stock.')}}}}}
  ]
});
})(typeof window!=='undefined'?window.Practice:require('../core/lib.js'));
