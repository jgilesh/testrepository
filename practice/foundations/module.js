/* demystified practice · 01 foundations
   Content source: ../../maps/foundations.md and the knowledge base entries it cites.
   Every number is generated from the seed. Companies, funds and symbols are made up. */
(function(P){
'use strict';
var usd=P.usd,near=P.near;

/* ---------- small local helpers ---------- */
function tolD(v){return Math.max(1,Math.abs(v)*.005)}                 // money: rounding to the dollar, or half a percent
function pc(v){return String(Math.round(v))+'%'}
function sg(v){return(v>0?'+':'')+v+'%'}                               // signed percent, whole numbers
function ord(n){var t=n%100;if(t>=11&&t<=13)return n+'th';return n+(n%10===1?'st':n%10===2?'nd':n%10===3?'rd':'th')}
function shares(m){return m>=1000?String(+(m/1000).toFixed(2))+' billion':m+' million'}   // m = millions of shares
function bn(v){var s=+v.toFixed(2);return'$'+(s>=1000?P.n(s):String(s))+' billion'}
function mil(m){return m>=1000?'$'+(m/1000).toFixed(2)+' billion':'$'+m+' million'}
function join(a){return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1]}
function short(name){return name.replace('Company ','')}
var CO=['Company North','Company Vale','Company Harbor','Company Cedar','Company Quill','Company Ember','Company Slate','Company Marlow'];

P.module({
  key:'foundations', num:'01', name:'foundations', back:'/options-101/foundations/',
  anchor:'know the number before the screen shows it.',
  blurb:'You work out what your screen will say before you look: what is spendable, what one contract really costs, how much of your money sits in one place. Fresh numbers every time, so nothing can be memorized.',
  sections:[{id:'stock',name:'what\u2019s a stock'},{id:'etf',name:'what\u2019s an ETF'},{id:'brokerage',name:'brokerage accounts'},{id:'market',name:'reading the market'}],
  rules:{title:'my money rules',lead:'Write the rules you will follow when it is real money.',placeholder:'If ..., then I ...'},
  skills:[

  /* ================= what's a stock ================= */

  /* 1 · dividend against total return, then income and the ex-dividend date */
  {id:'foundations-total-return',section:'stock',name:'dividend against total return',goal:'Add the price change and the dividends before you compare two stocks.',review:'#stock',
   rule:{t:'Total return matters more than yield: the price change plus the dividends.',who:'Dominique'},
   gen:function(r,lvl){
     var nm=r.shuffle(CO).slice(0,2),yrs=r.pick([3,5]),growWins=r.chance(.6);
     var pa=r.pick([20,25,40,50,80]),ca=r.int(-15,8),da=r.int(12,30);
     var pb=r.pick([20,40,50,100,200]),cb=growWins?r.int(35,160):r.int(-30,6),db=r.int(0,5);
     var ta=ca+da;
     if(growWins&&cb+db<=ta+3)cb=ta-db+r.int(8,40);
     if(!growWins&&cb+db>=ta-3)cb=ta-db-r.int(5,20);
     var tb=cb+db,first=r.chance(.5);
     var S=[{name:nm[0],p0:pa,c:ca,d:da,t:ta,payer:true},{name:nm[1],p0:pb,c:cb,d:db,t:tb,payer:false}];
     if(!first)S.reverse();
     var posAt=lvl===2?r.int(0,1):-1,inv=r.pick([1000,2000,5000]);
     var cards=S.map(function(s,i){var rows;
       if(i===posAt)rows=[['she put in, '+yrs+' years ago',usd(inv)],['the shares are worth today',usd(inv*(1+s.c/100))],['dividends she was paid',usd(inv*s.d/100)]];
       else rows=[['bought '+yrs+' years ago at',usd(s.p0,2)],['price today',usd(P.cents(s.p0*(1+s.c/100)),2)],['dividends collected, per share',usd(P.cents(s.p0*s.d/100),2)]];
       if(lvl===0)rows.push(['price change',sg(s.c),s.c<0?'dn':'up']);
       if(lvl===2)rows.push(['dividend yield',(s.d/yrs).toFixed(1)+'% a year','soft']);
       return{title:s.name,rows:rows,note:lvl===0&&i===1?'Total return = (price today - price paid + dividends) ÷ price paid.':null}});
     var A=S[0],B=S[1],payer=A.payer?A:B;
     /* step 2: income and the ex-dividend date, on the dividend payer */
     var n=lvl===2?r.pick([2.5,7.5,12.5,22.5,37.5]):r.int(8,120),f=r.pick([4,4,12]),q=f===12?r.num(.05,.4,.01):r.num(.15,1.2,.01);
     var px=P.cents(payer.p0*(1+payer.c/100)),invd=n*px,inc=P.cents(n*q*f);
     var ex=r.int(9,24),before=r.chance(.5),buy=before?ex-r.int(1,5):ex+r.int(1,4);
     var step2={ask:'How much dividend income is that in a year? And do the shares she adds on the '+ord(buy)+' get the next payment?',
       hint:'Income is shares times the dividend per share, times the payments in a year. For the date, compare the day she buys with the ex-dividend date.',
       view:{type:'facts',title:payer.name,rows:[['shares she owns',String(n)],['share price',usd(px,2)],['dividend, per share',usd(q,2)+(f===4?' every quarter':' every month')],['next ex-dividend date','the '+ord(ex)],['she adds shares on','the '+ord(buy)]],
         note:lvl===0?'Income = shares × dividend per share × payments in a year.':null},
       input:{type:'fields',fields:[{id:'inc',label:'dividend income per year, on the shares she owns now',unit:'$'},{id:'paid',label:'the shares added on the '+ord(buy),type:'choice',options:[{id:'yes',label:'get this payment'},{id:'no',label:'wait for the next one'}]}]},
       rule:{t:'Dividend income is the number of shares times the dividend per share. Own the shares before the ex-dividend date to get the next payment.',who:'Leila and Dominique'},
       solution:{inc:inc,paid:before?'yes':'no'},wrong:{inc:P.cents(n*q),paid:before?'no':'yes'},
       judge:function(a){var tol=Math.max(1,inc*.01),fl={inc:near(a.inc,inc,tol),paid:a.paid===(before?'yes':'no')},ok=fl.inc&&fl.paid,pre='';
         if(!fl.inc){if(near(a.inc,n*q,Math.max(.5,n*q*.01)))pre='That is one payment. It pays '+f+' times a year. ';
           else if(near(a.inc,invd*q*f,invd*q*f*.01)||near(a.inc,invd*q,invd*q*.01))pre='Dividends are paid per share, not per dollar invested. '}
         else if(!fl.paid)pre=before?'The '+ord(buy)+' comes before the ex-dividend date, so those shares are in time. ':'The '+ord(buy)+' comes after the ex-dividend date, so those shares miss this one. ';
         return{ok:ok,fields:fl,t:pre+n+' shares × '+usd(q,2)+' × '+f+' payments = '+usd(inc,2)+' a year. To be paid she has to own the shares before the ex-dividend date, the '+ord(ex)+'. Bought on the '+ord(buy)+', the new shares '+(before?'get this payment.':'wait for the next one.')}}};
     return{ask:'Two stocks, held for '+yrs+' years. What was the total return of each?',
       sub:lvl===2?'One pays the bigger dividend. One is shown as her whole position, the other per share.':'One pays the bigger dividend. Work out both before you compare.',
       hint:'Add the price change and the dividends, then divide by what was paid. A big dividend on a falling price can still be a small return.',
       view:{type:'facts',cards:cards},
       input:{type:'fields',fields:[{id:'a',label:A.name+' · total return',unit:'%',help:'type a minus sign for a loss'},{id:'b',label:B.name+' · total return',unit:'%'}]},
       solution:{a:A.t,b:B.t},wrong:{a:A.t+A.d+9,b:B.t-B.d-9},
       judge:function(x){var fl={a:near(x.a,A.t,1),b:near(x.b,B.t,1)},ok=fl.a&&fl.b,pre='';
         [[A,x.a,fl.a],[B,x.b,fl.b]].forEach(function(z){var s=z[0];if(z[2]||pre)return;
           if(s.d>=2&&near(z[1],s.c,1))pre='For '+s.name+' you left out the dividends. ';
           else if(near(z[1],s.d,1))pre='For '+s.name+' that is only the dividend part. The price moved too. '});
         var win=A.t>B.t?A:B;
         return{ok:ok,fields:fl,t:pre+A.name+': price '+sg(A.c)+' plus dividends '+sg(A.d)+' = '+sg(A.t)+'. '+B.name+': price '+sg(B.c)+' plus dividends '+sg(B.d)+' = '+sg(B.t)+'. '+
           (win.payer?'This time the dividend payer came out ahead, and you still had to add both parts to see it.':'The bigger dividend did not make the bigger return.')}},
       then:function(){return step2}}},
   real:function(r){return{ask:'Work out the income on a dividend payer you own or follow.',
     view:{type:'real',title:'your own dividend income',steps:['Open your broker and pick one stock or fund that pays a dividend. Looking is enough.','Find the dividend per share for one payment, and how many times a year it pays.','Use the shares you own. If you own none, use 10.','Work out the income for a year and type it here. Nothing is sent anywhere.']},
     input:{type:'fields',fields:[{id:'sh',label:'shares',unit:''},{id:'div',label:'dividend per share, one payment',unit:'$'},{id:'per',label:'payments in a year',unit:''},{id:'inc',label:'your income for a year',unit:'$'}]},
     solution:{sh:40,div:.5,per:4,inc:80},wrong:{sh:40,div:.5,per:4,inc:20},
     judge:function(a){var want=a.sh*a.div*a.per,ok=want>0&&near(a.inc,want,Math.max(1,want*.01));
       return{ok:ok,t:!(want>0)?'Type the shares, the dividend per share and the payments in a year, all above zero.':ok?a.sh+' shares × '+usd(a.div,2)+' × '+a.per+' payments = '+usd(want,2)+' a year. It is paid per share, so it only grows when the share count or the dividend grows.':
         (near(a.inc,a.sh*a.div,Math.max(.5,a.sh*a.div*.01))?'That is one payment. ':'')+a.sh+' shares × '+usd(a.div,2)+' × '+a.per+' payments = '+usd(want,2)+' a year.'}}}}},

  /* 2 · the earnings morning: read the report, then admit what it cannot tell you */
  {id:'foundations-earnings',section:'stock',name:'the earnings morning',goal:'Read the report, then say what it can and cannot tell you.',review:'#stock',
   rule:{t:'The run-up already prices in the hype, and the outlook can outweigh the results, so a beat can fall. No position on the beat alone.',who:'Dominique'},
   gen:function(r,lvl){
     var nm=r.pick(CO),p0=r.pick([20,25,40,50,80,100,120,150,200,250]),run=r.chance(.5)?r.int(11,20):r.int(4,9),p1=P.cents(p0*(1+run/100));
     var est=r.num(.4,4,.01),beatE=r.chance(.6),repE=P.cents(est*(1+(beatE?1:-1)*r.num(.02,.15)));
     if(beatE?repE<=est:repE>=est)repE=P.cents(est+(beatE?.01:-.01));
     var estR=r.num(300,9000,10),beatR=lvl===2?(r.chance(.6)?!beatE:beatE):(r.chance(.75)?beatE:!beatE),repR=Math.round(estR*(1+(beatR?1:-1)*r.num(.012,.06)));
     if(beatR?repR<estR+10:repR>estR-10)repR=estR+(beatR?10:-10);
     var ol=r.pick(['up','flat','down']),olQ=ol==='up'?'"We are raising our forecast."':ol==='flat'?'"Our forecast is unchanged."':'"We expect slower growth ahead."',olW=ol==='up'?'raised':ol==='flat'?'unchanged':'cautious';
     var score=(beatE?1:-1)+(beatR?.5:-.5)+(ol==='up'?1.5:ol==='down'?-1.5:0)-(run-8)/8+r.num(-1.6,1.6),up=score>0,mv=r.num(2,11,.1);
     var cards=[{title:nm+' · the four weeks before',rows:[['price four weeks ago',usd(p0,2)],['price at yesterday\u2019s close',usd(p1,2)]]},
       {title:'the report, out before the open',rows:[['earnings per share · expected',usd(est,2)],['earnings per share · reported',usd(repE,2),lvl===0?(beatE?'up':'dn'):null],['revenue · expected',mil(estR)],['revenue · reported',mil(repR),lvl===0?(beatR?'up':'dn'):null],['outlook',olQ]],
        note:lvl===0?'Beat means the reported number came in above the estimate.':null}];
     if(lvl===2)cards.push({title:'the noise',rows:[['headline',r.pick(['"Blowout quarter"','"Shares set to soar"','"Numbers disappoint"','"Wall Street is not impressed"']),'soft'],['in a group chat',r.pick(['"easy calls at the open"','"puts are free money today"','"this only goes one way"']),'soft']]});
     var sol={run:run,eps:beatE?'beat':'miss',rev:beatR?'beat':'miss',open:'none'};
     var why=beatE&&!up?(ol==='down'?'A cautious outlook can outweigh good results.':run>10?'The run-up had already priced in good news.':'A modest beat can disappoint when the market wanted more.'):
       !beatE&&up?(ol==='up'?'Weak results with a bright outlook can rally.':'Even a miss can rally, which is why nobody can call it.'):'This time the move matched the headline. It still was not knowable beforehand.';
     return{ask:nm+' reported before the open. Read it, then say what it tells her about the open.',
       sub:'She has no position yet.',
       hint:'First the facts: how far it ran, beat or miss. Then ask yourself honestly whether any of it tells you the direction.',
       view:{type:'facts',cards:cards},
       input:{type:'fields',fields:[{id:'run',label:'the run-up into the report',unit:'%'},
         {id:'eps',label:'earnings per share',type:'choice',options:[{id:'beat',label:'beat'},{id:'miss',label:'missed'}]},
         {id:'rev',label:'revenue',type:'choice',options:[{id:'beat',label:'beat'},{id:'miss',label:'missed'}]},
         {id:'open',label:'from this report alone, the stock opens',type:'choice',options:[{id:'up',label:'higher'},{id:'down',label:'lower'},{id:'none',label:'it cannot tell her'}]}]},
       solution:sol,wrong:{run:run+7,eps:beatE?'miss':'beat',rev:beatR?'miss':'beat',open:beatE?'up':'down'},
       judge:function(a){var fl={run:near(a.run,run,.6),eps:a.eps===sol.eps,rev:a.rev===sol.rev,open:a.open==='none'},ok=fl.run&&fl.eps&&fl.rev&&fl.open,pre='';
         if(!fl.open)pre=(a.open==='up')===up?'It did open '+(up?'higher':'lower')+' this time, but nothing in the report could tell her that beforehand. ':'The report could not tell her the direction, and this time it went the other way. ';
         else if(!fl.eps||!fl.rev)pre='Beat means the reported number came in above the estimate. ';
         else if(!fl.run)pre=near(a.run,(p1-p0)/p1*100,.6)?'Divide the gain by the starting price, '+usd(p0)+', not the ending one. ':'The run-up is the gain divided by the starting price: '+usd(P.cents(p1-p0),2)+' on '+usd(p0)+'. ';
         return{ok:ok,fields:fl,t:pre+'It ran '+run+'% into the report. Earnings '+(beatE?'beat':'missed')+' ('+usd(repE,2)+' against '+usd(est,2)+'), revenue '+(beatR?'beat':'missed')+', and the outlook was '+olW+'. In this rep the stock opened '+mv.toFixed(1)+'% '+(up?'higher':'lower')+'. '+why}}}},
   real:function(r){return{ask:'Look up one earnings report that is already out, and what the stock did next.',
     view:{type:'real',title:'a real earnings morning',steps:['Pick a company you follow that has already reported. Your broker or its news tab shows the numbers.','Find the earnings per share that were expected and what was reported.','Find how the stock moved the next trading day, in percent. Type a minus sign if it fell.','Type them here. Nothing is sent anywhere. This is looking only.']},
     input:{type:'fields',fields:[{id:'est',label:'earnings per share, expected',unit:'$'},{id:'rep',label:'earnings per share, reported',unit:'$'},{id:'move',label:'the stock the next day',unit:'%'},
       {id:'told',label:'could the report alone have told you that move?',type:'choice',options:[{id:'yes',label:'yes'},{id:'no',label:'no'}]}]},
     solution:{est:1.2,rep:1.31,move:-4.5,told:'no'},wrong:{est:1.2,rep:1.31,move:-4.5,told:'yes'},
     judge:function(a){var beat=a.rep>a.est,up=a.move>0,ok=a.told==='no';
       var what='It '+(beat?'beat':a.rep<a.est?'missed':'matched')+' and the stock '+(up?'rose ':a.move<0?'fell ':'moved ')+Math.abs(a.move)+'%. ';
       return{ok:ok,t:what+(beat!==up?'That is the case that costs people a trade: the headline said one thing and the price did the other. ':'This time the move matched the headline. ')+(ok?'Either way, the report alone was not a signal. The chart comes first.':'Even when the move matches, the report alone could not tell you beforehand. Hype is priced in during the run-up, and the outlook can outweigh the results.')}}}}},

  /* ================= what's an ETF ================= */

  /* 3 · the overlap audit: tech hidden across accounts, then what new money would do to it */
  {id:'foundations-overlap',section:'etf',name:'the overlap audit',goal:'Total one sector across every account, funds included.',review:'#etf',
   rule:{t:'Diversification is measured across every account you own, the 401(k) included. Look inside each fund before you call it diversified.',who:'Dominique'},
   gen:function(r,lvl){
     var FUNDS=[['Broad Market Fund',[25,30,35]],['Growth Fund A',[45,50,55,60]],['Tech Fund A',[90,100]],['Large Company Fund',[30,35]],['Target Date Fund',[15,20,25]],['Dividend Fund',[5,10]],['International Fund',[10,15]],['Bond Fund',[0]]];
     var STOCKS=[['Company North','a tech company',100],['Company Vale','a tech company',100],['Company Harbor','a utility',0],['Company Cedar','a bank',0],['Company Quill','a tech company',100]];
     var nH=lvl===0?4:lvl===1?5:r.int(6,7),coreF=r.shuffle([0,1,3]),restF=r.shuffle([2,4,5,6,7]),techS=r.shuffle([0,1,4]),otherS=r.shuffle([2,3]);
     var plan=[[0,'f',coreF[0]],[0,'f',restF[0]],[1,'f',coreF[1]],[2,'s',techS[0]]];
     if(nH>=5)plan.push(r.chance(.5)?[2,'s',otherS[0]]:[2,'f',restF[1]]);
     if(nH>=6)plan.push([1,'f',restF[2]]);
     if(nH>=7)plan.push([2,'s',techS[1]]);
     var acct=[{t:'401(k) at work',h:[]},{t:'Roth IRA',h:[]},{t:'brokerage app',h:[]}],all=[];
     plan.forEach(function(p){var isF=p[1]==='f',d=isF?FUNDS[p[2]]:STOCKS[p[2]],w=isF?r.pick(d[1]):d[2];
       var val=p[0]===0?r.pick([4000,5000,6000,8000,10000,12000,15000]):r.pick([1000,1500,2000,2500,3000,4000,5000,6000]);
       var h={name:d[0],kind:isF?'fund':d[1],w:w,val:val,tech:val*w/100,ac:p[0],obvious:!isF&&w===100||d[0]==='Tech Fund A'};acct[p[0]].h.push(h);all.push(h)});
     var total=0,tech=0,named=0,brok=0;all.forEach(function(h){total+=h.val;tech+=h.tech;if(h.obvious)named+=h.tech;if(h.ac===2)brok+=h.tech});
     var share=tech/total*100;
     var cards=acct.map(function(a){return{title:a.t,rows:a.h.map(function(h){var isF=h.kind==='fund';
       return[isF?h.name:h.name+', '+h.kind,usd(h.val)+(isF||lvl===0?' · '+h.w+'% tech':'')+(lvl===0?' = '+usd(h.tech):'')]})}});
     if(lvl===0)cards[2].note='A fund\u2019s tech dollars = its value × its tech weight. A single tech company is 100% tech.';
     /* step 2: what would new money do to the share? */
     var add=r.num(100,800,50),S=Math.round(share),ws=[],guard=0;
     while(ws.length<3&&guard++<80){var low=r.chance(.5),w=low?5*r.int(0,Math.max(0,Math.floor((S-6)/5))):5*r.int(Math.ceil((S+6)/5),20);
       if(Math.abs(w-share)<4||ws.indexOf(w)>=0)continue;ws.push(w)}
     if(ws.length<3)ws=[0,100,S>50?20:80];
     var cands=ws.map(function(w,i){return{id:'c'+i,w:w,label:w===100?'A single tech company (100% tech)':w===0?'A fund with no tech in it (0%)':'A fund that is '+w+'% tech'}});
     var on=cands.filter(function(c){return c.w<share}).map(function(c){return c.id}),off=cands.filter(function(c){return c.w>=share}).map(function(c){return c.id});
     var nameOf=function(ids){return join(cands.filter(function(c){return ids.indexOf(c.id)>=0}).map(function(c){return c.w+'%'}))};
     var step2={ask:'She adds '+usd(add)+' a month. Which of these would bring her tech share down from '+pc(share)+'?',
       sub:'This is only the arithmetic of her share. It is not a tip on what to buy.',
       hint:'Compare each one with the share she already has. Less tech than that pulls the share down, more pushes it up.',
       view:{type:'facts',title:'all her accounts together',rows:[['everything she owns',usd(total)],['of that, in tech',usd(tech)],['tech share',pc(share)]]},
       input:{type:'multi',options:cands.map(function(c){return{id:c.id,label:c.label}})},
       reveal:{on:on},solution:on,wrong:on.length===3?[]:off,
       judge:function(a){var ok=a.length===on.length&&on.every(function(x){return a.indexOf(x)>=0});
         return{ok:ok,t:'Her tech share is '+pc(share)+'. New money with less tech than that pulls the share down, and new money with more pushes it up. '+
           (on.length?'So '+nameOf(on)+' would lower it':'None of these would lower it')+(off.length?', and '+nameOf(off)+' would raise it.':'.')+' Steering new money is enough. She does not have to sell what she holds.'}}};
     var parts=all.filter(function(h){return h.tech>0}).map(function(h){return short(h.name)+' '+usd(h.tech)});
     return{ask:'How much of her money is in tech? Count all three accounts.',
       sub:'Count what sits inside the funds too.',
       hint:'Go fund by fund: value times its tech weight. Add the single tech companies in full. Then divide by everything she owns.',
       view:{type:'facts',cards:cards},
       input:{type:'fields',fields:[{id:'tech',label:'dollars in tech, all accounts',unit:'$'},{id:'share',label:'tech share of everything she owns',unit:'%'}]},
       solution:{tech:tech,share:P.cents(share)},wrong:{tech:total,share:100},
       judge:function(a){var fl={tech:near(a.tech,tech,Math.max(25,tech*.01)),share:near(a.share,share,1.5)},ok=fl.tech&&fl.share,pre='';
         if(!fl.tech){if(named!==tech&&near(a.tech,named,25))pre='You counted only the holdings that say tech. The other funds hold tech too. ';
           else if(brok!==tech&&near(a.tech,brok,25))pre='That is only the brokerage app. The count covers every account. '}
         else if(!fl.share)pre='Divide the tech dollars by everything she owns, '+usd(total)+'. ';
         return{ok:ok,fields:fl,t:pre+parts.join(' + ')+' = '+usd(tech)+' in tech, out of '+usd(total)+'. That is '+pc(share)+', and no single screen showed it to her.'}},
       then:function(){return step2}}},
   real:function(r){return{ask:'Run the audit on your own accounts.',
     view:{type:'real',title:'your own overlap audit',steps:['Open every account you have, the 401(k) or other retirement plan included. List what each one holds.','For each fund, open its holdings or sector breakdown and note the share that is technology.','Add up the dollars in tech across all accounts, and the total of everything.','Type the totals here. Nothing is sent anywhere, and nothing here asks you to buy or sell.']},
     input:{type:'fields',fields:[{id:'total',label:'everything, all accounts',unit:'$'},{id:'tech',label:'of that, in tech',unit:'$'},{id:'share',label:'your tech share',unit:'%'}]},
     solution:{total:20000,tech:7000,share:35},wrong:{total:20000,tech:7000,share:7},
     judge:function(a){var s=a.total>0?a.tech/a.total*100:-1,ok=s>=0&&s<=100&&near(a.share,s,1.5);
       return{ok:ok,t:s<0||s>100?'The tech dollars have to be part of the total. Check the two amounts.':ok?'About '+pc(s)+' of your money is in tech across every account. The program gives no pass mark for this number. The point is that you know it now, and can steer new money with it in mind.':
         usd(a.tech)+' out of '+usd(a.total)+' is '+pc(s)+'. Divide the tech dollars by the total of every account.'}}}}},

  /* ================= brokerage accounts ================= */

  /* 4 · where does this money go? */
  {id:'foundations-money-home',section:'brokerage',name:'where does this money go?',goal:'Give new money a home before any of it reaches a trade.',review:'#brokerage',
   rule:{t:'Keep the emergency fund separate, never trade money you need soon, and only trade what you could lose completely.',who:'Dominique'},
   gen:function(r,lvl){
     var kase=r.pick(['short','part','part','free','free']);
     var src=r.pick(['left over from this paycheck','a work bonus','a tax refund','money from a side job']);
     var inc=r.num(600,3600,50),hasBill=r.chance(lvl===0?.5:.7),bill=hasBill?r.num(100,Math.min(900,inc*.4),25):0;
     var billName=lvl===2?r.pick(['the deposit for her move in three weeks','a trip she has already booked for next month','her share of a family bill, due soon']):r.pick(['car insurance, due in two weeks','a school payment, due next month','rent, due on the 1st','a car repair that is already booked']);
     var left=inc-bill,gap=kase==='short'?left+r.num(100,2500,50):kase==='part'?Math.max(50,P.round(left*r.num(.2,.7),50)):0;
     var has=r.num(500,9000,100),goal=has+gap,ef=Math.min(gap,left),rest=left-ef;
     var lose=rest>0?(r.chance(.6)?Math.max(25,P.round(rest*r.num(.2,.8),25)):rest+r.num(50,600,50)):r.num(100,500,50);
     var trade=Math.min(rest,lose),core=rest-trade;
     var rows=[[src,usd(inc)],hasBill?[billName,usd(bill)]:['needed soon from this money','nothing'],['emergency fund · her own goal is '+usd(goal),usd(has)]];
     if(lvl===0)rows.push(['still missing from the emergency fund',usd(gap)]);
     rows.push(['she could lose completely without it hurting',usd(lose)]);
     if(lvl===2)rows.push(r.pick([['a group chat says','"this one doubles by Friday"','soft'],['her trading money this month','down '+usd(r.num(60,400,10)),'dn'],['what she feels like putting in a trade','all of it','soft']]));
     return{ask:'Where does this money go? It just arrived: first how much goes to the emergency fund, then the most that can go to trading.',
       sub:null,
       hint:'Take out what she needs soon. Then fill the emergency fund. From what is left, trading gets only what she could lose completely.',
       view:{type:'facts',title:'this month',rows:rows},
       input:{type:'fields',fields:[{id:'ef',label:'to the emergency fund',unit:'$'},{id:'trade',label:'the most that can go to trading',unit:'$'}]},
       solution:{ef:ef,trade:trade},wrong:{ef:ef+inc,trade:inc+lose},
       judge:function(a){var fl={ef:near(a.ef,ef,tolD(ef)),trade:near(a.trade,trade,tolD(trade))},ok=fl.ef&&fl.trade,pre='';
         if(!fl.trade){if(rest===0&&a.trade>0)pre='The emergency fund is still short, so nothing goes to trading yet. ';
           else if(near(a.trade,inc,1))pre='You sent all of it to trading. ';
           else if(a.trade>rest+1)pre='That is more than what is left after '+(hasBill?'the money she needs soon and ':'')+'the emergency fund. ';
           else if(lose<rest&&near(a.trade,rest,1))pre='What is left over is not the limit. The limit is what she could lose completely. ';
           else if(a.trade<trade)pre='Putting in less is always allowed. The question asks for the most. '}
         else if(!fl.ef)pre=a.ef>ef&&gap>left?'The fund needs more than that, but the money she needs soon is already spoken for. ':'Fill the fund up to her goal, no further. ';
         return{ok:ok,fields:fl,t:pre+usd(inc)+(hasBill?' minus '+usd(bill)+' she needs soon leaves '+usd(left)+'. ':', and none of it is needed soon. ')+
           (gap>0?'The emergency fund is '+usd(gap)+' short, so it takes '+usd(ef)+'. ':'The emergency fund is at her goal, so it takes nothing. ')+
           (rest>0?'That leaves '+usd(rest)+', and she could lose '+usd(lose)+' completely, so trading gets '+usd(trade)+' at most.'+(core>0?' The other '+usd(core)+' belongs in the long-term core.':''):'Nothing is left, so trading gets $0 this time.')}}}},
   real:function(r){return{ask:'Give your own new money a home.',
     view:{type:'real',title:'your own money, this month',steps:['Write down the money you plan to add to your broker this month.','Write down what you need soon out of it: bills, rent, anything with a date on it.','Write down how far your emergency fund is from your own goal. Type 0 if it is there.','Decide the amount you could lose completely without it changing your month.','Type them here with the amount you plan to trade. Nothing is sent anywhere.']},
     input:{type:'fields',fields:[{id:'add',label:'money you plan to add',unit:'$'},{id:'soon',label:'needed soon',unit:'$'},{id:'gap',label:'missing from your emergency fund',unit:'$'},{id:'lose',label:'what you could lose completely',unit:'$'},{id:'trade',label:'what you plan to put in trading',unit:'$'}]},
     solution:{add:1000,soon:200,gap:300,lose:250,trade:250},wrong:{add:1000,soon:200,gap:300,lose:250,trade:1000},
     judge:function(a){var rest=Math.max(0,a.add-a.soon-a.gap),max=Math.max(0,Math.min(rest,a.lose)),ok=a.trade>=0&&a.trade<=max+1;
       return{ok:ok,t:usd(a.add)+' minus '+usd(a.soon)+' needed soon and '+usd(a.gap)+' for the emergency fund leaves '+usd(rest)+'. You could lose '+usd(a.lose)+' completely, so your limit for trading is '+usd(max)+'. '+
         (ok?'Your '+usd(a.trade)+' is inside it.':'Your '+usd(a.trade)+' is above it. If you cannot afford to lose all of it, it does not go in a trade.')}}}}},

  /* 5 · check the split */
  {id:'foundations-split',section:'brokerage',name:'check the split',goal:'Work out the active share of the whole portfolio, then decide calmly.',review:'#brokerage',
   rule:{t:'About 80 percent long-term core and 20 percent active. Anywhere from 10 to 30 percent active is the comfortable range.',who:'Dominique'},
   gen:function(r,lvl){
     var total=r.num(8000,60000,500),inR=r.chance(.5),tgt=lvl===2?(inR?r.int(22,29):r.int(32,40)):(inR?r.int(11,28):r.int(34,62));
     var active=P.round(total*tgt/100,100),core=total-active,share=active/total*100,add=r.num(200,1500,50);inR=share<=30;
     var k401=P.round(core*r.num(.35,.6),100),ira=lvl===2?P.round((core-k401)*r.num(.3,.6),100):0,hold=core-k401-ira,cards;
     if(lvl===0)cards=[{title:'her portfolio',rows:[['long-term core · funds and long holds',usd(core)],['active money · options and short trades',usd(active)],['total',usd(total)]],note:'Active share = active money ÷ total.'}];
     else if(lvl===1)cards=[{title:'everything she owns',rows:r.shuffle([['401(k) at work · funds',usd(k401)],['brokerage · long-term holds',usd(hold)],['brokerage · options and short trades',usd(active)]]).concat([['new money each month',usd(add),'soft']])}];
     else cards=[{title:'at her broker',rows:r.shuffle([['long-term holds',usd(hold)],['options and short trades',usd(active)]]).concat([['new money each month',usd(add),'soft']])},{title:'elsewhere',rows:[['401(k) at work · funds',usd(k401)],['IRA · a broad market fund',usd(ira)]]}];
     var want=inR?'keep':'core',noRet=active/(total-k401-ira)*100;
     return{ask:'Is her split right? Work out what share of everything she owns is active money, then choose what she does next.',
       sub:lvl===0?null:'Options and short trades are the active money. Everything held for the long term is the core.',
       hint:'Divide the active money by everything she owns. Dominique\u2019s guide is about 20 percent active, and 10 to 30 percent is the comfortable range.',
       view:{type:'facts',cards:cards},
       input:{type:'fields',fields:[{id:'share',label:'active share of the whole portfolio',unit:'%'},{id:'next',label:'what now?',type:'choice',options:[{id:'keep',label:'keep her plan'},{id:'core',label:'new money to the core'},{id:'sell',label:'sell the trades today'}]}]},
       solution:{share:P.cents(share),next:want},wrong:{share:P.cents(100-share),next:'sell'},
       judge:function(a){var fl={share:near(a.share,share,1.2),next:a.next===want},ok=fl.share&&fl.next,pre='';
         if(!fl.share){if(near(a.share,100-share,1.2))pre='That is the core share. The question is the active share. ';
           else if(near(a.share,active/core*100,1.2))pre='You divided by the core. Divide by the whole portfolio. ';
           else if(lvl>0&&near(a.share,noRet,1.2))pre='You left out the retirement money. The split counts every account. '}
         else if(!fl.next)pre=a.next==='sell'?'Selling the trades today is a panic move, and nothing here calls for it. ':a.next==='keep'?'It is not inside the range. ':'It is already inside the range, so there is nothing to steer. ';
         return{ok:ok,fields:fl,t:pre+'Active money is '+usd(active)+' of '+usd(total)+', which is '+pc(share)+'. '+
           (inR?'That sits inside the 10 to 30 percent range, so she keeps her plan.':'That is above the 10 to 30 percent range. The calm fix is to point new money, her '+usd(add)+' a month, at the long-term core until the share comes back down.')}}}},
   real:function(r){return{ask:'Check your own split.',
     view:{type:'real',title:'your own split',steps:['Add up everything you hold for the long term, in every account. The 401(k) counts.','Add up your active money: options and short trades.','Work out the active share: active ÷ (core + active).','Type them here. Nothing is sent anywhere, and nothing here asks you to sell.']},
     input:{type:'fields',fields:[{id:'core',label:'long-term core',unit:'$'},{id:'active',label:'active money',unit:'$'},{id:'share',label:'your active share',unit:'%'}]},
     solution:{core:16000,active:4000,share:20},wrong:{core:16000,active:4000,share:25},
     judge:function(a){var tot=a.core+a.active,s=tot>0?a.active/tot*100:-1,ok=s>=0&&near(a.share,s,1.5);
       return{ok:ok,t:s<0?'Type what you hold. The two amounts cannot both be zero.':(ok?'Your active share is '+pc(s)+'. ':usd(a.active)+' out of '+usd(tot)+' is '+pc(s)+'. Divide by the whole portfolio, not by the core. ')+
         (s>30?'That is above the 10 to 30 percent range. Dominique\u2019s calm fix is to point new money at the core. No panic selling.':s<10?'That is under the range, a calm place to be while you are learning. Dominique: if trading is a struggle, let the core do more of the work.':'That sits inside the 10 to 30 percent range.')}}}}},

  /* 6 · settlement: what can she spend right now? */
  {id:'foundations-settlement',section:'brokerage',name:'what can she spend right now?',goal:'Predict the cash she can use today after a sale, in a cash or a margin account.',review:'#brokerage',
   rule:{t:'Cash account: sale money waits for settlement. Margin account: it is ready at once, but options are still bought with your own cash only. Dominique moves most students to margin, Leila prefers cash while learning. Both work.',who:'Dominique and Leila'},
   gen:function(r,lvl){
     var margin=r.chance(.5),kind=lvl===0?'sale':r.pick(lvl===2?['round','round','sale']:['sale','round']);
     var C=r.num(150,2500,10),M=r.pick([1000,2000,3000,5000]);
     var A=kind==='round'?Math.max(50,P.round(C*r.num(.4,.95),10)):0,S=kind==='round'?Math.max(20,Math.round(A*r.num(.93,1.08))):r.num(200,3000,10);
     var later=C-A+S,now=margin?later:C-A;
     var acRows=[['account type',margin?'margin account':'cash account'],['settled cash this morning',usd(C)]];
     if(margin)acRows.push(['margin she could borrow',usd(M)]);
     if(lvl===2)acRows.push(margin?['stock buying power shown',usd(later+M),'soft']:['account value',usd(C+r.num(1500,9000,100)),'soft']);
     var day=kind==='round'?[['9:40 a.m.','bought shares for '+usd(A)],['11:15 a.m.','sold those shares for '+usd(S)]]:[['10:00 a.m.','sold shares she held for '+usd(S)]];
     var cards=[{title:'her account',rows:acRows},{title:'today',rows:day,note:lvl===0?(margin?'In a margin account, money from a sale is ready at once. The margin itself is borrowed money, a separate thing.':'In a cash account, money from a sale waits until the trade settles, usually the next trading day.'):null}];
     /* step 2: is the money for one contract there today? */
     var canNow=now>=40&&r.chance(.5),gapHi=margin?M:later-now;
     var Y=canNow?Math.max(15,Math.round(now*r.num(.3,.95))):now+Math.max(5,Math.round(gapHi*r.num(.15,.85))),want=canNow?'yes':'no';
     var rows2=[['account type',margin?'margin account':'cash account'],['her own cash, usable for options now',usd(now)]];
     if(margin)rows2.push(['margin she could borrow',usd(M)]);else rows2.push(['after today\u2019s sale settles',usd(later)]);
     rows2.push(['the contract she is looking at',usd(Y)]);
     var step2={ask:'A contract she is looking at costs '+usd(Y)+'. Is the money for it there today?',
       sub:'Only the money question. Whether the trade is any good is the chart\u2019s job.',
       hint:'Compare the cost with her own cash that is usable right now. Borrowed margin does not count for options.',
       view:{type:'facts',rows:rows2},
       input:{type:'choice',options:[{id:'yes',label:'yes, the cash is there today'},{id:'no',label:'not today',sub:margin?'she needs more of her own cash first':'wait for the sale to settle, or add cash'},{id:'margin',label:'yes, with margin',sub:'borrow the gap from the broker'}]},
       reveal:{choice:want},solution:want,wrong:canNow?'no':'margin',
       judge:function(a){var ok=a===want,pre=ok?'':a==='margin'?'You cannot use margin to buy options. ':a==='yes'?'The cash is not there yet. ':'The cash is there. ';
         return{ok:ok,t:pre+(canNow?usd(Y)+' is inside the '+usd(now)+' of her own cash she can use for options today.':
           margin?usd(Y)+' is more than her own '+usd(now)+'. The '+usd(M)+' of margin cannot fill the gap, because options are bought with cash only. She adds cash or passes.':
           usd(Y)+' is more than the '+usd(now)+' that is settled. She waits for the '+usd(S)+' to settle, or adds cash. Dominique: until you are comfortable with margin, you wait until tomorrow or add more cash.')}}};
     return{ask:'What can she spend right now? It is noon, and she sold something today. Find what can go into an option now, and once that sale settles.',
       sub:(margin?'A margin account.':'A cash account.')+' Predict the number before the screen shows it.',
       hint:margin?'On margin, sale money does not wait. But the borrowed part never buys options.':'In a cash account, only settled cash is spendable. Today\u2019s sale has not settled yet.',
       view:{type:'facts',cards:cards},
       input:{type:'fields',fields:[{id:'now',label:'usable for an option right now',unit:'$'},{id:'later',label:'once today\u2019s sale has settled',unit:'$'}]},
       solution:{now:now,later:later},wrong:{now:later+M,later:later+M+C},
       judge:function(a){var fl={now:near(a.now,now,tolD(now)),later:near(a.later,later,tolD(later))},ok=fl.now&&fl.later,pre='';
         if(!fl.now){if(!margin&&near(a.now,later,1))pre='You counted the sale money as ready today. ';
           else if(margin&&near(a.now,now+M,1))pre='You added the margin. Borrowed money cannot buy options. ';
           else if(margin&&near(a.now,C-A,1))pre='In a margin account the sale money does not wait. ';
           else if(kind==='round'&&near(a.now,C,1))pre='The '+usd(A)+' she spent on the shares already left her cash. '}
         else if(!fl.later)pre=near(a.later,later+M,1)?'Settlement adds the sale money, not the margin. ':'After settlement she has her starting cash, less what she spent, plus the sale. ';
         var t=!margin&&kind==='sale'?'In a cash account the '+usd(S)+' from the sale waits until the trade settles, usually the next trading day. Right now she has '+usd(now)+'. After it settles she has '+usd(later)+'.':
           !margin?'She started with '+usd(C)+' and spent '+usd(A)+' on the shares, so '+usd(now)+' is usable now. The '+usd(S)+' from the sale is still settling, which is why buying power seems to shrink after a quick in and out. Once it settles she has '+usd(later)+'.':
           (kind==='round'?'She started with '+usd(C)+', spent '+usd(A)+' and got '+usd(S)+' back. ':'')+'In a margin account sale money is ready at once, so she has '+usd(now)+' now and the same after settlement. The '+usd(M)+' of margin is borrowed, and it cannot buy options.';
         return{ok:ok,fields:fl,t:pre+t}},
       then:function(){return step2}}},
   real:function(r){return{ask:'Find these numbers on your own broker screen.',
     view:{type:'real',title:'your own cash, right now',steps:['Open your broker and find your account type: cash or margin. It is usually under account settings.','Find your cash. If your broker shows a sweep or money market line, add it in.','Find your option buying power. Some brokers call it cash available to trade.','Type them here. Nothing is sent anywhere.']},
     input:{type:'fields',fields:[{id:'type',label:'your account type',type:'choice',options:[{id:'cash',label:'cash'},{id:'margin',label:'margin'},{id:'unsure',label:'could not find it'}]},{id:'cash',label:'your cash',unit:'$'},{id:'obp',label:'your option buying power',unit:'$'}]},
     solution:{type:'cash',cash:800,obp:650},wrong:{type:'cash',cash:800,obp:2400},
     judge:function(a){var ok=a.obp<=a.cash*1.002+1,diff=a.cash-a.obp;
       var view=a.type==='cash'?' A cash account is what Leila prefers while you are learning. Plan for the wait after a sale.':a.type==='margin'?' A margin account is where Dominique moves most students. Sale money is ready at once, and only your own cash buys options.':' Keep looking for the account type. It decides whether sale money waits or is ready at once.';
       return{ok:ok,t:(ok?(diff>1?'Your option buying power is '+usd(diff)+' below your cash. The usual reason is a sale or a deposit that has not settled yet.':'Your option buying power matches your cash. Nothing is waiting to settle.'):
         'Option buying power cannot be more than your own cash, because options are bought with cash only. Look again: you may have copied the stock buying power, or left out a sweep line.')+view}}}}},

  /* 7 · the margin screen, then a deposit or a share purchase */
  {id:'foundations-margin-screen',section:'brokerage',name:'read the margin screen',goal:'Say the option buying power and the stock buying power, then predict them after a deposit or a purchase.',review:'#brokerage',
   rule:{t:'You cannot use margin to buy options, only the cash you have. Margin can buy shares, which is why the two buying powers differ.',who:'Dominique'},
   gen:function(r,lvl){
     var usedCase=r.chance(.5),lim=r.pick([1000,1500,2000,2500,3000,4000,5000]);
     var cash=usedCase?0:r.num(150,3200,10),used=usedCase?r.num(100,lim*.8,10):0,avail=lim-used,stock=cash+avail;
     var rows=[['cash',usd(cash)],['margin limit',usd(lim)],['margin used',usd(used)]];
     if(lvl===0)rows.push(['margin available',usd(avail)]);
     if(lvl===2){var sh=r.num(2000,15000,100)+used;rows.unshift(['shares she holds',usd(sh),'soft']);rows.unshift(['account value',usd(sh+cash-used),'soft'])}
     /* step 2 */
     var ev=usedCase?r.pick(['dep','dep','buy']):r.pick(['dep','buy','buy']),D=0,X=0,used2,cash2;
     if(ev==='dep'){D=usedCase?(r.chance(.5)?Math.max(50,P.round(used*r.num(.2,.9),50)):P.round(used+r.num(50,1500),50)):r.num(100,2000,50);used2=Math.max(0,used-D);cash2=cash+Math.max(0,D-used)}
     else{X=usedCase?Math.max(50,P.round(avail*r.num(.15,.9),10)):(r.chance(.5)?Math.max(20,P.round(cash*r.num(.2,.9),10)):cash+Math.max(50,P.round(avail*r.num(.1,.8),10)));
       var fromCash=Math.min(X,cash);used2=used+X-fromCash;cash2=cash-fromCash}
     var step2={ask:ev==='dep'?'She deposits '+usd(D)+' so she can buy a contract. Once it lands, how much margin is she using, and what is her option buying power?':
         'She buys '+usd(X)+' of shares. Afterwards, how much margin is she using, and what is her option buying power?',
       hint:ev==='dep'?'A deposit pays down the margin balance first. Only what is left over becomes cash.':'Shares use her cash first. Margin is only touched for the part her cash cannot cover.',
       view:{type:'facts',title:'her screen, before',rows:[['cash',usd(cash)],['margin limit',usd(lim)],['margin used',usd(used)],[ev==='dep'?'the deposit':'the share purchase',usd(ev==='dep'?D:X),'soft']]},
       input:{type:'fields',fields:[{id:'used2',label:'margin used, afterwards',unit:'$'},{id:'opt2',label:'option buying power, afterwards',unit:'$'}]},
       rule:{t:'A deposit pays a margin balance down before it becomes option buying power. Margin is borrowed: Dominique uses it as a tool once you are comfortable, Leila prefers a cash account while you are learning.',who:'Dominique and Leila'},
       solution:{used2:used2,opt2:cash2},wrong:{used2:used2+lim+10,opt2:cash2+lim+70},
       judge:function(a){var fl={used2:near(a.used2,used2,tolD(used2)),opt2:near(a.opt2,cash2,tolD(cash2))},ok=fl.used2&&fl.opt2,pre='',t;
         if(ev==='dep'){if(!fl.opt2&&used>0&&near(a.opt2,cash+D,1))pre='The deposit did not all become cash. It paid the margin balance first. ';
           else if(!fl.used2&&used>0&&near(a.used2,used,1))pre='The margin balance does not stay where it was. The deposit goes there first. ';
           t=used>0?'A deposit pays the margin balance first. '+usd(D)+' against '+usd(used)+' of margin leaves '+usd(used2)+' in use and '+usd(cash2)+' in cash, and option buying power is the cash.'+(cash2===0?' That is how a deposit can seem to vanish.':''):
             'There is no margin balance to pay down, so the whole '+usd(D)+' becomes cash: '+usd(cash)+' + '+usd(D)+' = '+usd(cash2)+'. Margin used stays at $0.'}
         else{if(!fl.used2&&cash>0&&near(a.used2,used+X,1))pre='You put the whole purchase on margin. Shares use her cash first. ';
           else if(!fl.opt2&&cash2!==cash&&near(a.opt2,cash,1))pre='Buying shares used up cash, and cash is what buys options. ';
           t=usedCase?'Her cash was already at $0, so all '+usd(X)+' goes on margin: '+usd(used)+' + '+usd(X)+' = '+usd(used2)+'. Option buying power stays at $0.':
             X<=cash?'Shares use cash first. '+usd(X)+' came out of her '+usd(cash)+' of cash, so '+usd(cash2)+' is left for options and margin used stays at $0.':
             'Shares use cash first: '+usd(cash)+' from cash, then the last '+usd(X-cash)+' from margin. Cash is now $0, so option buying power is $0 until she sells or deposits.'}
         return{ok:ok,fields:fl,t:pre+t}}};
     return{ask:'Margin is switched on. What is her buying power for options, and for stocks?',
       sub:'Brokers lay this screen out in different ways. The idea is the same.',
       hint:'Options only get the cash. Stocks get the cash plus the margin she has not used yet.',
       view:{type:'facts',title:'her screen',rows:rows,note:lvl===0?'Margin available = margin limit - margin used.':null},
       input:{type:'fields',fields:[{id:'opt',label:'option buying power',unit:'$'},{id:'stock',label:'stock buying power',unit:'$'}]},
       solution:{opt:cash,stock:stock},wrong:{opt:stock,stock:stock+lim},
       judge:function(a){var fl={opt:near(a.opt,cash,tolD(cash)),stock:near(a.stock,stock,tolD(stock))},ok=fl.opt&&fl.stock,pre='';
         if(!fl.opt)pre=near(a.opt,stock,1)?'That is the stock number. Options only get the cash. ':near(a.opt,avail,1)?'Margin available is borrowed money. It cannot buy options. ':'';
         else if(!fl.stock)pre=used>0&&near(a.stock,cash+lim,1)?'You added the whole limit, but '+usd(used)+' of it is already in use. ':near(a.stock,cash,1)?'For shares she can also use the margin she has left. ':'';
         return{ok:ok,fields:fl,t:pre+'Option buying power is her cash and nothing else: '+usd(cash)+'. Stock buying power adds the margin she has left: '+usd(cash)+' + '+usd(avail)+' = '+usd(stock)+'.'+
           (usedCase?' Her cash is at $0 because shares use cash first, and she is already '+usd(used)+' into margin.':'')}},
       then:function(){return step2}}},
   real:function(r){return{ask:'Read your own buying power screen.',
     view:{type:'real',title:'your own buying power',steps:['Open your broker and find the buying power breakdown. On many apps it is on the main account screen.','Copy your cash, your option buying power and your stock buying power.','If margin is switched on, copy the margin used as well. If it is off, or you have a cash account, type 0.','Type them here. Nothing is sent anywhere.']},
     input:{type:'fields',fields:[{id:'cash',label:'cash',unit:'$'},{id:'used',label:'margin used',unit:'$'},{id:'obp',label:'option buying power',unit:'$'},{id:'sbp',label:'stock buying power',unit:'$'}]},
     solution:{cash:900,used:0,obp:900,sbp:2900},wrong:{cash:900,used:0,obp:2900,sbp:2900},
     judge:function(a){var ok=a.obp<=a.cash*1.002+1&&a.sbp>=a.obp-1,gap=a.sbp-a.obp;
       if(!ok)return{ok:false,t:a.obp>a.cash*1.002+1?'Option buying power cannot be more than your cash, because margin never buys options. Check which line you copied.':'Stock buying power is never smaller than option buying power. Check which line is which.'};
       return{ok:true,t:(gap>1?'Your stock buying power is '+usd(gap)+' bigger than your option buying power. That gap is margin: borrowed money that can buy shares, never options.':'Your two buying powers match, so no margin is on offer in this account. That is how a cash account looks, and it is what Leila prefers while you are learning.')+
         (a.used>0?' You are using '+usd(a.used)+' of margin, so your next deposit pays that down before it becomes option buying power.':'')+(a.cash-a.obp>1?' Your option buying power is below your cash, which usually means something has not settled yet.':'')}}}}},

  /* 8 · does one contract fit? */
  {id:'foundations-one-contract',section:'brokerage',name:'does one contract fit?',goal:'Turn the premium into dollars, find the size limit for this account, and say if it fits.',review:'#brokerage',
   rule:{t:'3 to 5 percent of the account per position. 5 to 10 percent only when the account is $1,000 or less. Never stretch the size to make a trade fit.',who:'Dominique'},
   gen:function(r,lvl){
     var fits=r.chance(.5),acct,small,cap,prem,cost,done=false,i,lo,hi;
     for(i=0;i<60&&!done;i++){small=r.chance(.45);acct=small?r.pick([400,500,600,750,800,1000]):r.pick([1200,1500,2000,2500,3000,4000,5000]);cap=acct*(small?.10:.05);
       if(fits){lo=lvl===2?cap*.85:Math.max(40,cap*.35);hi=cap}else{lo=acct*(lvl===2?.105:.115);hi=lvl===2?acct*.135:Math.min(600,acct*.45)}
       if(lo>hi)continue;
       prem=P.clamp(P.round(r.num(lo,hi)/100,.05),.4,6);cost=P.cents(prem*100);done=fits?cost<=cap+.001:cost>acct*.10+.001}
     if(!done){small=false;acct=2000;cap=100;prem=fits?.85:2.6;cost=prem*100}
     var want=fits?'fits':'skip',rows=[['account',usd(acct)],['premium, per share',usd(prem,2)]];
     if(lvl===0)rows.push(['one contract','100 shares']);
     if(lvl===2){rows.push(['the stock trades at',usd(prem<2?r.num(9,95,.01):r.num(60,420,.01),2),'soft']);rows.push(['she tells herself',r.pick(['"it is only one trade"','"I will size down next time"','"this one feels different"']),'soft'])}
     var range=small?'5 to 10 percent, because the account is $1,000 or less: '+usd(acct*.05)+' to '+usd(cap):'3 to 5 percent: '+usd(acct*.03)+' to '+usd(cap);
     return{ask:'Does one contract fit? Work out what it costs and the most one position should cost on this account, then say if it fits.',
       hint:'The premium is per share and a contract is 100 shares. The size range depends on the account: 3 to 5 percent, or 5 to 10 percent when the account is $1,000 or less.',
       view:{type:'facts',rows:rows},
       input:{type:'fields',fields:[{id:'cost',label:'one contract costs',unit:'$'},{id:'cap',label:'the most one position should cost here',unit:'$'},
         {id:'fit',label:'so this contract',type:'choice',options:[{id:'fits',label:'fits'},{id:'skip',label:'skip, or find another'},{id:'stretch',label:'is close enough'}]}]},
       solution:{cost:cost,cap:cap,fit:want},wrong:{cost:prem,cap:acct,fit:fits?'skip':'stretch'},
       judge:function(a){var outer=!small&&near(a.cap,acct*.10,1),fl={cost:near(a.cost,cost,1),cap:near(a.cap,cap,1)||outer,fit:a.fit===want},ok=fl.cost&&fl.cap&&fl.fit,pre='';
         if(!fl.cost)pre=near(a.cost,prem,.011)?'The premium is quoted per share, and one contract is 100 shares. ':'';
         else if(!fl.cap)pre=small?'With $1,000 or less in the account the range widens to 5 to 10 percent. ':'Above $1,000 the range is 3 to 5 percent of the account. ';
         else if(!fl.fit)pre=a.fit==='stretch'?'Close enough is how the size creeps up. Never stretch it to make a trade fit. ':a.fit==='fits'?'It is over her limit. ':'It is inside her limit. ';
         return{ok:ok,fields:fl,t:pre+usd(prem,2)+' × 100 = '+usd(cost)+'. Her range is '+range+'. '+
           (fits?'It fits. Size is only the first gate, and whether the trade is any good is the chart\u2019s job.':'It does not fit. She skips it, looks for a contract that fits on a stock that still moves, or paper trades.')+
           (outer&&ok?' You used 10 percent, which is Dominique\u2019s outer limit. Her slide keeps an account this size at 3 to 5 percent.':'')}}}},
   real:function(r){return{ask:'Size one contract against your own account.',
     view:{type:'real',title:'your own size limit',steps:['Open your broker and find your account value.','Open the option chain of a stock you follow and read the premium of one contract. Looking only. Do not go to the order screen.','Work out what that one contract costs.','Type them here. Nothing is sent anywhere.']},
     input:{type:'fields',fields:[{id:'acct',label:'your account value',unit:'$'},{id:'prem',label:'the premium, per share',unit:'$'},{id:'cost',label:'one contract costs',unit:'$'}]},
     solution:{acct:2000,prem:.85,cost:85},wrong:{acct:2000,prem:.85,cost:.85},
     judge:function(a){var cost=a.prem*100,small=a.acct<=1000,top=a.acct*(small?.10:.05),ok=cost>0&&a.acct>0&&near(a.cost,cost,1);
       if(!ok)return{ok:false,t:!(cost>0&&a.acct>0)?'Type your account value and a premium, both above zero.':usd(a.prem,2)+' × 100 = '+usd(cost)+'. The premium is per share, and one contract is 100 shares.'};
       return{ok:true,t:usd(a.prem,2)+' × 100 = '+usd(cost)+'. On '+usd(a.acct)+' your range is '+(small?'5 to 10 percent':'3 to 5 percent')+', so '+usd(top)+' at the top. '+
         (cost<=top+.001?'This contract is inside it. Size is only the first gate.':'This contract is over it. Skip it, look for one that fits on a stock that still moves, or paper trade. Never stretch the size.')}}}}},

  /* ================= reading the market ================= */

  /* 9 · which company is bigger? then a split */
  {id:'foundations-market-cap',section:'market',name:'which company is bigger?',goal:'Judge size by market cap, not by the share price.',review:'#market',
   rule:{t:'Price tells you what you pay. Market cap tells you what you are buying: the share price times all the shares.',who:'Dominique'},
   gen:function(r,lvl){
     var nm=r.shuffle(CO).slice(0,2),lowBig=r.chance(.5);
     var LOWP=[8,10,12,15,18,20,24,25,30,36,40,45],HIGHP=[120,150,160,180,200,240,250,300,320,360,400,450,480],SH=[20,25,30,40,50,60,75,80,120,150,200,250,300,400,500,600,750,800,1200,1500,2000,2500,3000,4000,5000];
     var pl,ph,sl,sh,cl,ch,good=false,i,q;
     for(i=0;i<400&&!good;i++){pl=r.pick(LOWP);ph=r.pick(HIGHP);sl=r.pick(SH);sh=r.pick(SH);cl=pl*sl/1000;ch=ph*sh/1000;q=Math.min(cl,ch)/Math.max(cl,ch);
       good=((cl>ch)===lowBig)&&(lvl===2?q>=.55&&q<=.92:q>=.08&&q<=.7)&&Math.min(cl,ch)>=1}
     if(!good){pl=20;sl=lowBig?5000:50;ph=300;sh=lowBig?10:400;cl=pl*sl/1000;ch=ph*sh/1000}
     var lowC={name:nm[0],p:pl,s:sl,cap:cl},highC={name:nm[1],p:ph,s:sh,cap:ch},flip=r.chance(.5),A=flip?highC:lowC,B=flip?lowC:highC,big=cl>ch?lowC:highC,sm=big===lowC?highC:lowC;
     var card=function(c){var rows=[['share price',usd(c.p)],['shares in total',shares(c.s)]];
       if(lvl===2)rows.push(['this year',c===sm?'+'+r.int(25,90)+'%':(r.chance(.5)?'+':'-')+r.int(2,14)+'%','soft']);return{title:c.name,rows:rows}};
     var cards=[card(A),card(B)];if(lvl===0)cards[1].note='Market cap = share price × shares in total.';
     var tb=function(v){return Math.max(.06,v*.02)};
     /* step 2: the split, on the higher-priced company */
     var ks=[2,3,4,5,10].filter(function(k){return ph%k===0}),k=r.pick(ks),n=lvl===2?r.pick([.5,2.5,7.5,12.5]):r.int(2,40),p2=ph/k,n2=n*k,val=n*ph;
     var rows2=[['share price',usd(ph)],['shares she owns',String(n)],['market cap',bn(ch)]];if(lvl===0)rows2.splice(2,0,['her position',usd(val)]);
     var step2={ask:highC.name+' announces a '+k+'-for-1 split. She owns '+n+' shares. What does she have afterwards?',
       hint:'Each share becomes '+k+', and the price is divided by '+k+'. Then multiply the two again.',
       view:{type:'facts',title:highC.name+' · before the split',rows:rows2},
       input:{type:'fields',fields:[{id:'n2',label:'shares she owns',unit:''},{id:'p2',label:'price per share',unit:'$'},{id:'val',label:'her position is worth',unit:'$'}]},
       rule:{t:'A split changes the share count and the price, not the value of what you own.',who:'Leila'},
       solution:{n2:n2,p2:p2,val:val},wrong:{n2:n,p2:ph,val:n2*ph},
       judge:function(a){var fl={n2:near(a.n2,n2,.01),p2:near(a.p2,p2,.011),val:near(a.val,val,tolD(val))},ok=fl.n2&&fl.p2&&fl.val,pre='';
         if(!fl.val&&near(a.val,n2*ph,1))pre='You used the new share count with the old price. ';
         else if(!fl.val&&near(a.val,n*p2,1))pre='You used the new price with the old share count. ';
         else if(!fl.n2&&near(a.n2,n,.01))pre='The share count changes: each share becomes '+k+'. ';
         return{ok:ok,fields:fl,t:pre+'Each share becomes '+k+': '+n+' shares turn into '+n2+', and the price goes from '+usd(ph)+' to '+usd(p2)+'. '+n2+' × '+usd(p2)+' = '+usd(val)+', exactly what she had before. The company is still worth '+bn(ch)+'.'}}};
     return{ask:'Which of these two is the bigger company? Work out both market caps first.',
       hint:'Multiply the share price by the shares in total. The share price alone says nothing about size.',
       view:{type:'facts',cards:cards},
       input:{type:'fields',fields:[{id:'a',label:A.name+' · market cap, in billions',unit:'$',help:'type 12.5 for $12.5 billion'},{id:'b',label:B.name+' · market cap, in billions',unit:'$'},
         {id:'big',label:'the bigger company',type:'choice',options:[{id:'a',label:short(A.name)},{id:'b',label:short(B.name)}]}]},
       solution:{a:A.cap,b:B.cap,big:big===A?'a':'b'},wrong:{a:A.p,b:B.p,big:big===A?'b':'a'},
       judge:function(x){var fl={a:near(x.a,A.cap,tb(A.cap)),b:near(x.b,B.cap,tb(B.cap)),big:x.big===(big===A?'a':'b')},ok=fl.a&&fl.b&&fl.big,pre='';
         if(!fl.a&&near(x.a,A.cap*1000,A.cap*20)||!fl.b&&near(x.b,B.cap*1000,B.cap*20))pre='That looks like millions. Type the market cap in billions. ';
         else if(!fl.big)pre=sm.p>big.p?'You went with the higher share price. ':'Compare the two totals, not the prices. ';
         return{ok:ok,fields:fl,t:pre+A.name+': '+usd(A.p)+' × '+shares(A.s)+' shares = '+bn(A.cap)+'. '+B.name+': '+usd(B.p)+' × '+shares(B.s)+' shares = '+bn(B.cap)+'. '+big.name+' is the bigger company'+
           (lowBig?', and it has the lower share price.':'. This time the higher price goes with the bigger company, but it was the total that told you, not the price.')}},
       then:function(){return step2}}},
   real:function(r){return{ask:'Compare two real companies by size.',
     view:{type:'real',title:'price against market cap',steps:['Pick two companies you know. Before you look, guess which one is bigger.','Open each one in your broker or chart app and find its share price and its market cap. Market cap is usually under stats or key data.','Type them here, market cap in billions. Nothing is sent anywhere.']},
     input:{type:'fields',fields:[{id:'pa',label:'first company · share price',unit:'$'},{id:'ca',label:'first company · market cap, in billions',unit:'$'},{id:'pb',label:'second company · share price',unit:'$'},{id:'cb',label:'second company · market cap, in billions',unit:'$'}]},
     solution:{pa:42,ca:180,pb:510,cb:35},wrong:{pa:0,ca:0,pb:0,cb:0},
     judge:function(a){var ok=a.pa>0&&a.ca>0&&a.pb>0&&a.cb>0;if(!ok)return{ok:false,t:'Type a share price and a market cap for both companies, all above zero.'};
       var firstBig=a.ca>=a.cb,priceAgrees=(a.pa>=a.pb)===firstBig;
       return{ok:true,t:'By market cap the '+(firstBig?'first':'second')+' company is the bigger one: '+bn(Math.max(a.ca,a.cb))+' against '+bn(Math.min(a.ca,a.cb))+'. '+
         (priceAgrees?'Here the higher share price happens to go with the bigger company. That is chance, not a rule.':'The one with the higher share price is the smaller company. The price alone said nothing about size.')}}}}},

  /* 10 · the tip: what is this symbol, and what is her next move? */
  {id:'foundations-tip',section:'market',name:'the tip',goal:'Check what the symbol is before you read its number, and never act on the message.',review:'#market',
   rule:{t:'Every trade starts with a chart, not with a posted win or a tip. Check what the symbol is before you read its numbers.',who:'Dominique'},
   gen:function(r,lvl){
     var STK=[['QZNV','Quillon Nova Robotics Inc.','QZNW','Quillon West Energy Corp.'],['VXQO','Vexo Quarry Outdoor Co.','VXQD','Vexa Quad Data Inc.'],['ZKWQ','Zenkwell Foods Co.','ZKWP','Zenk Water Partners Inc.'],['QJXR','Quijax Rail Systems Inc.','QJXB','Quijax Biolabs Inc.']];
     var FND=[['QBMX','Quorum Broad Market ETF'],['ZTFX','Zenith Tech Leaders ETF'],['VDVQ','Vexo Dividend Growers ETF']];
     var IDX=[['QX100','Quorum 100 Index','QX1!','Quorum 100 Index Futures','Quorum 100 · front month'],['QVOL','Quorum Volatility Index','QV1!','Quorum Volatility Index Futures','Quorum Volatility · front month']];
     var kase=r.pick(['same','look','fut','fut','fund','index']),s=r.pick(STK),f=r.pick(FND),x=r.pick(IDX),pct=r.num(3,14,.1).toFixed(1);
     var sym,desc,tag,what,next,held,where,msg,t;
     if(kase==='same'||kase==='look'){sym=s[0];desc=s[1];tag='stock';what='stock';next=kase==='same'?'chart':'right';
       held=kase==='same'?['on her watchlist',s[0]+' · '+s[1]]:['on her watchlist',s[2]+' · '+s[3]];
       where=r.pick(['a group chat','a video in her feed']);msg=r.pick(['"'+sym+' is about to run. Get in now!!"','"'+sym+' calls are printing. Who is in?"','"Loading up on '+sym+' before it pops."']);
       t=kase==='same'?sym+' is '+desc+', the stock she watches. The message is a reason to open the chart and read it herself, nothing more. By the time a move is being posted, the run has often already happened.':
         'The message is about '+sym+', '+desc+'. She watches '+s[2]+', '+s[3]+'. One letter apart and a different company, so she switches to her own symbol before she reads anything.'}
     else if(kase==='fut'){sym=x[2];desc=lvl===2?x[4]:x[3];tag='futures';what='fut';next='right';held=['she holds','options on '+x[0]+', the '+x[1]];
       where='a screenshot, 4:10 a.m.';msg=r.pick(['"'+sym+' up '+pct+'% overnight. Sell everything!"','"'+sym+' is flying. Calls at the open!"','"Look at '+sym+'. Get out now."']);
       t='The "!" marks a futures contract. Futures trade almost around the clock and carry their own numbers, so '+sym+' is not the '+x[1]+' her options follow. She leaves the futures chart alone and pulls up '+x[0]+' itself.'}
     else if(kase==='fund'){sym=f[0];desc=f[1];tag='fund (ETF)';what='fund';next='chart';held=['she owns shares of',f[0]+' · '+f[1]];
       where=r.pick(['a group chat','a video in her feed']);msg=r.pick(['"'+sym+' is about to run. Get in now!!"','"Everyone is piling into '+sym+' today."']);
       t=sym+' is a fund, a basket of many companies, and it is the one she owns. The message is still only a reason to open the chart and read it herself.'}
     else{sym=x[0];desc=x[1];tag='index';what='index';next='chart';held=['she holds','options on '+x[0]+', the '+x[1]];
       where=r.pick(['a group chat','a post in her feed']);msg=r.pick(['"'+sym+' is breaking out. Calls now!"','"'+sym+' is about to drop. Puts, quick."']);
       t=sym+' is the index itself, the same one her options follow. It is the right symbol, and the message is still only a reason to open the chart, not a reason to trade.'}
     var cards=[{title:'the message',rows:[[where,msg]].concat(lvl===2?[['reactions',r.int(40,900)+' likes','soft']]:[])},
       {title:'what the symbol search shows',rows:[['symbol',sym],['name',desc]].concat(lvl===0?[['type',tag]]:[]),note:lvl===0?'A symbol that ends in "!" is a futures contract.':null},
       {title:'her side',rows:[held]}];
     return{ask:'This just landed on her phone. What is that symbol, and what is her next move?',
       sub:'Read the name before the number.',
       hint:'First, what kind of thing is it: a stock, a fund, an index or a futures contract? Then, is it the thing she actually holds or watches? The message itself is never the reason.',
       view:{type:'facts',cards:cards},
       input:{type:'fields',fields:[{id:'what',label:'the symbol in the message is',type:'choice',options:[{id:'stock',label:'a stock'},{id:'fund',label:'a fund'},{id:'index',label:'an index'},{id:'fut',label:'futures'}]},
         {id:'next',label:'her next move',type:'choice',options:[{id:'act',label:'act on it now'},{id:'chart',label:'open this chart'},{id:'right',label:'wrong symbol, switch'}]}]},
       solution:{what:what,next:next},wrong:{what:what==='stock'?'fund':'stock',next:'act'},
       judge:function(a){var fl={what:a.what===what,next:a.next===next},ok=fl.what&&fl.next,pre='';
         if(a.next==='act')pre='Acting on the message is the one move that is never right. ';
         else if(!fl.next)pre=next==='right'?'It is not the thing she holds or watches. ':'It is the right symbol, so there is nothing to switch. ';
         else if(!fl.what)pre='Read the name again: it is '+(what==='fut'?'a futures contract':what==='fund'?'a fund':what==='index'?'an index':'a single stock')+'. ';
         return{ok:ok,fields:fl,t:pre+t}}}},
   real:function(r){return{ask:'Check a symbol the way you would check a tip.',
     view:{type:'real',title:'read the name first',steps:['Open the chart app or broker you use and type a symbol you follow into the search.','Before you look at the price, read the full name and the type: stock, fund, index or something else.','Open its chart yourself and look at it for a minute.','Tick what you did. Nothing is sent anywhere, and there is nothing to buy or sell here.']},
     input:{type:'fields',fields:[{id:'kind',label:'the type it showed',type:'choice',options:[{id:'stock',label:'stock'},{id:'fund',label:'fund'},{id:'index',label:'index'},{id:'other',label:'something else'}]},
       {id:'name',label:'the name',type:'check',text:'I read the full name, and it is the one I meant'},{id:'chart',label:'the chart',type:'check',text:'I opened the chart myself'}]},
     solution:{kind:'stock',name:true,chart:true},wrong:{kind:'stock',name:false,chart:false},
     judge:function(a){var ok=a.name===true&&a.chart===true;
       return{ok:ok,t:ok?'That is the whole habit: name first, then the chart, and the message never decides.'+(a.kind==='other'?' If the type was futures, Dominique\u2019s advice to new members is to leave those charts alone.':''):
         'Do both steps before you tick them: read the full name, then open the chart yourself. A tip is only a reason to look.'}}}}}
  ]
});
})(typeof window!=='undefined'?window.Practice:require('../core/lib.js'));
