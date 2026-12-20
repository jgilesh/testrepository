/* Options 101 · 02 Introduction to Options · practice module.
   Source: ../../maps/intro.md and the knowledge base entries it cites. Dominique and Leila are the default.
   Every rep is built from the seed: the case is drawn first, then the numbers around it. */
(function(P){
'use strict';
var usd=P.usd,near=P.near,cents=P.cents;
function s(n){return n===1?'':'s'}
function atm(S){var st=P.strikeStep(S);return +(Math.round(S/st)*st).toFixed(2)}
// keep trying seeds until the numbers really show the case that was drawn
function need(r,make,tries){var v=P.until(r,make,tries||300);if(!v)throw new Error('no case found');return v}
function whole(v){return Math.round(v)}

/* ---------- call or put: one small chart per kind of view ---------- */
function sideCase(r,kind){
  var base=r.num(18,220,.5),u=base*r.num(.007,.01),stp=base>=100?1:.5,lv=null,cs,o,k,dir=null,say,line=null,was='',sg;
  function cap(top){cs.forEach(function(c){if(top){if(c.h>lv-u*.1)c.h=Math.max(c.o,c.c,lv-u*.1)}else if(c.l<lv+u*.1)c.l=Math.min(c.o,c.c,lv+u*.1)})}
  if(kind==='breakout'){lv=P.round(base+u*7,stp);
    cs=P.walk(r,{start:lv-u*7,unit:u,legs:[{to:lv-u*.7,n:4,noise:.4},{to:lv-u*4,n:3,noise:.4},{to:lv-u*.6,n:3,noise:.4},{to:lv-u*2.6,n:2,noise:.3},{to:lv-u*.9,n:2,noise:.3}]});cap(true);
    o=cs[cs.length-1].c;k={o:o,c:lv+u*r.num(1.2,1.8),v:1.6};k.h=k.c+u*.2;k.l=o-u*.2;cs.push(k);
    dir='call';line={p:lv,t:'resistance · '+usd(lv)};
    say=r.pick(['It closed above '+usd(lv)+' after failing there twice. I think it keeps climbing over the next few weeks.','Buyers finally pushed it through '+usd(lv)+'. I think there is more room above.','That close over '+usd(lv)+' is what I was waiting for. I think it runs from here.'])}
  else if(kind==='breakdown'){lv=P.round(base-u*7,stp);
    cs=P.walk(r,{start:lv+u*7,unit:u,legs:[{to:lv+u*.7,n:4,noise:.4},{to:lv+u*4,n:3,noise:.4},{to:lv+u*.6,n:3,noise:.4},{to:lv+u*2.6,n:2,noise:.3},{to:lv+u*.9,n:2,noise:.3}]});cap(false);
    o=cs[cs.length-1].c;k={o:o,c:lv-u*r.num(1.2,1.8),v:1.6};k.l=k.c-u*.2;k.h=o+u*.2;cs.push(k);
    dir='put';line={p:lv,t:'support · '+usd(lv)};
    say=r.pick(['It closed below '+usd(lv)+', the floor that held twice. I think it keeps falling.','Sellers broke '+usd(lv)+'. I think it slides further in the next few weeks.','That close under '+usd(lv)+' changes it for me. I think there is more room below.'])}
  else if(kind==='bounce'){lv=P.round(base-u*8,stp);was='falling';
    cs=P.walk(r,{start:lv+u*8,unit:u,legs:[{to:lv+u*.6,n:4,noise:.4},{to:lv+u*5,n:4,noise:.4},{to:lv+u*1,n:5,noise:.4}]});cap(false);cs[3].l=lv+u*.05;
    o=cs[cs.length-1].c;cs.push({o:o,c:o+u*.35,h:o+u*.5,l:lv+u*.02,v:1.4});
    dir='call';line={p:lv,t:'support · '+usd(lv)};
    say=r.pick(['It dropped back to '+usd(lv)+', where buyers stepped in before. I think it bounces from here.','It is sitting on '+usd(lv)+' again and buyers showed up today. I think the next move is up.','Same floor as last time, '+usd(lv)+'. I think it turns here and climbs for a few weeks.'])}
  else if(kind==='reject'){lv=P.round(base+u*8,stp);was='rising';
    cs=P.walk(r,{start:lv-u*8,unit:u,legs:[{to:lv-u*.6,n:4,noise:.4},{to:lv-u*5,n:4,noise:.4},{to:lv-u*1,n:5,noise:.4}]});cap(true);cs[3].h=lv-u*.05;
    o=cs[cs.length-1].c;cs.push({o:o,c:o-u*.35,l:o-u*.5,h:lv-u*.02,v:1.4});
    dir='put';line={p:lv,t:'resistance · '+usd(lv)};
    say=r.pick(['It climbed back to '+usd(lv)+' and got pushed away again. I think it falls from here.','Sellers showed up at '+usd(lv)+' again today. I think the next move is down.','Same ceiling as last time, '+usd(lv)+'. I think it turns here and slides for a few weeks.'])}
  else if(kind==='uptrend'){
    cs=P.walk(r,{start:base,unit:u,legs:[{by:u*4,n:4,noise:.35},{by:-u*1.6,n:2,noise:.3},{by:u*4,n:4,noise:.35},{by:-u*1.6,n:2,noise:.3},{by:u*3.2,n:3,noise:.35}]});
    dir='call';say=r.pick(['Higher highs and higher lows for weeks. I think the climb continues.','Every dip gets bought. I think it is higher a month from now.','Buyers have been in control for weeks. I do not see that changing this month.'])}
  else if(kind==='downtrend'){
    cs=P.walk(r,{start:base,unit:u,legs:[{by:-u*4,n:4,noise:.35},{by:u*1.6,n:2,noise:.3},{by:-u*4,n:4,noise:.35},{by:u*1.6,n:2,noise:.3},{by:-u*3.2,n:3,noise:.35}]});
    dir='put';say=r.pick(['Lower highs and lower lows for weeks. I think the slide continues.','Every bounce gets sold. I think it is lower a month from now.','Sellers have been in control for weeks. I do not see that changing this month.'])}
  else{sg=r.sign();
    cs=P.walk(r,{start:base,unit:u,legs:[{by:sg*u*2.5,n:3,noise:.6},{by:-sg*u*3,n:3,noise:.6},{by:sg*u*2.8,n:3,noise:.6},{by:-sg*u*2.3,n:3,noise:.6},{by:sg*u*.8,n:2,noise:.5}]});
    say=r.pick(['I have no idea where it goes next. I just do not want to miss out.','Someone said it is a good one. I could not tell you why, or by when.','It has to move at some point, right? I just want to be in something.'])}
  var end=cs[cs.length-1].c,after=dir?P.walk(r,{start:end,unit:u,legs:[{by:(dir==='call'?1:-1)*u*r.num(4,6),n:5,noise:.5}]})
    :P.walk(r,{start:end,unit:u,legs:[{by:sg*u*1.5,n:2,noise:.5},{by:-sg*u*2,n:2,noise:.5},{by:sg*u*.6,n:1}]});
  return{kind:kind,dir:dir,say:say,lv:lv,line:line,was:was,cs:P.tidy(cs),after:P.tidy(after)}}

P.module({
  key:'intro', num:'02', name:'intro to options', back:'/options-101/introduction/',
  anchor:'know the buttons and the numbers before the money is real.',
  blurb:'You choose the side, read a position, size it, price the ticket and press the right button, on situations that never repeat. Then you find the same things on your own broker screen, without placing an order.',
  sections:[{id:'option',name:'what is an option'},{id:'why',name:'why trade options'},{id:'cost',name:'contracts & cost'}],
  rules:{title:'my rules',lead:'Write the rules you will follow when it is real money.',placeholder:'If the ticket opens on Natural, then I ...'},
  skills:[

  /* 1 · call or put for a one-line view (chart + choice + practice contract) */
  {id:'intro-call-or-put',section:'option',name:'call or put?',goal:'Match the contract to where she thinks the stock goes next.',review:'#option',
   rule:{t:'Call up, put down. With both, you want the same thing: the premium to go up. No view, no order.',who:'Dominique'},
   gen:function(r,lvl){
     var kind=lvl===0?r.pick(['breakout','breakdown','uptrend','downtrend','bounce','reject'])
       :r.chance(lvl===2?.24:.18)?'noview'
       :r.pick(lvl===2?['bounce','reject','bounce','reject','breakout','breakdown','uptrend','downtrend']:['breakout','breakdown','uptrend','downtrend','bounce','reject']);
     var c=sideCase(r,kind),dir=c.dir,want=dir||'none',lvTxt=c.lv!=null?usd(c.lv):'';
     var opts=lvl===0?[{id:'call',label:'buy a call',sub:'for a move up',tone:'call'},{id:'put',label:'buy a put',sub:'for a move down',tone:'put'},{id:'none',label:'neither yet',sub:'no clear view',tone:'wait'}]
       :[{id:'call',label:'buy a call',sub:'the right to buy at the strike',tone:'call'},{id:'put',label:'buy a put',sub:'the right to sell at the strike',tone:'put'},{id:'none',label:'neither yet',sub:'no order',tone:'wait'}];
     var rep={ask:'Read her view of this stock. Which contract matches it?',sub:'Her view: "'+c.say+'"',
       view:{type:'chart',tf:'daily',candles:c.cs,after:c.after,lines:c.line?[c.line]:null},
       input:{type:'choice',options:opts},reveal:{choice:want},
       solution:want,wrong:dir==='call'?'put':'call',
       judge:function(a){
         if(!dir)return a==='none'?{ok:true,v:'no view, no order.',t:'She cannot say her reason in one plain sentence, so there is no side to choose yet. An option needs a view and a timeframe. Until she has both, the answer is no order.'}
           :{ok:false,v:'no view, no order.',t:'She has no view of where the stock goes, or by when. A '+a+' needs both. If you cannot say the reason for a trade in one plain sentence, there is no order yet.'};
         var down=dir==='put',tail=c.was?' The chart had been '+c.was+' before today. The side follows where she thinks it goes next, not where it has been.':'';
         if(a===dir)return{ok:true,t:(down?'She expects the stock to fall, so she buys a put. A put is the right to sell at the strike, and that right is worth more as the stock drops. Just like with a call, she wants the premium to go up.'
           :'She expects the stock to rise, so she buys a call. A call is the right to buy at the strike, and that right is worth more as the stock climbs.')+tail+' Here the stock moved her way. It will not always.'};
         if(a==='none')return{ok:false,v:'she does have a view.',t:'She said where she thinks it goes: '+(down?'down':'up')+(lvTxt?' from '+lvTxt:'')+', over the next few weeks. That is a view with a timeframe. Call up, put down: this one is a '+dir+'.'};
         return{ok:false,v:down?'her view is down.':'her view is up.',t:(down?'She expects the stock to fall. A call gains when the stock rises, so it works against her view. Buying a put is how you act on a view down: its premium rises as the stock falls.'
           :'She expects the stock to rise. A put gains when the stock falls, so it works against her view. Call up, put down: this one is a call.')+tail}}};
     if(lvl===0)rep.hint='Call up, put down. Go by where she thinks the stock goes next, not by where it has been.';
     if(dir)rep.contract={favor:dir,days:35};
     return rep},
   real:function(r){return{ask:'Do it on a chart you follow.',
     view:{type:'real',title:'one plain sentence, then the side',steps:['Open the chart of any stock you follow.','Say your view out loud in one plain sentence: where you think it goes, and by when. If you cannot, that is your answer.','Pick what matches it here. This is practice. Do not place an order.']},
     input:{type:'fields',fields:[{id:'view',label:'my view of it',type:'choice',options:[{id:'up',label:'up'},{id:'down',label:'down'},{id:'none',label:'no clear view'}]},
       {id:'side',label:'what matches it',type:'choice',options:[{id:'call',label:'a call'},{id:'put',label:'a put'},{id:'none',label:'no order'}]}]},
     solution:{view:'down',side:'put'},wrong:{view:'down',side:'call'},
     judge:function(a){var want=a.view==='up'?'call':a.view==='down'?'put':'none',ok=a.side===want;
       return{ok:ok,t:a.view==='none'?(ok?'No clear view, no order. That is a real answer, and often the right one.':'With no clear view there is nothing to buy yet. No view, no order.')
         :(ok?'A view '+a.view+' is a '+want+'. Call up, put down.':'A view '+a.view+' is a '+want+'. Call up, put down. With both, you want the premium to rise.')}}}}},

  /* 2 · up or down is the premium; in or out of the money is the stock against the strike */
  {id:'intro-up-or-down',section:'option',name:'is she up or down?',goal:'Judge the trade by the premium, and the moneyness by the strike.',review:'#option',
   rule:{t:'A bought option is in profit once the premium is above what you paid. In or out of the money is a different question: the stock against the strike.',who:'Dominique and Leila'},
   gen:function(r,lvl){
     var side=r.chance(lvl===0?.65:.5)?'call':'put',mixed=r.chance(lvl===0?.5:.7),itm=r.chance(.5),up=mixed?!itm:itm,n=lvl===0?1:lvl===1?r.pick([1,1,2]):r.int(1,4);
     var q=need(r,function(g){var S0=g.num(18,260,.01),st=P.strikeStep(S0),K=+(atm(S0)+g.int(-2,2)*st).toFixed(2),d0=g.int(30,45),el=g.int(3,14),S1=cents(S0*(1+g.num(-.08,.08)));
       var paid=cents(P.opt(side,S0,K,d0).p),now=cents(P.opt(side,S1,K,d0-el).p),in1=side==='call'?S1>K:S1<K;
       if(in1!==itm||(now>paid)!==up||paid<.4||now<.05)return null;
       if(Math.abs(now-paid)<Math.max(.05,paid*.05)||Math.abs(S1-K)<K*(lvl===2?.003:.008)||Math.abs(S1-S0)<S0*.004)return null;
       return{S0:S0,S1:S1,K:K,left:d0-el,paid:paid,now:now}});
     var diff=cents(Math.abs(q.now-q.paid)),amt=whole(diff*100*n),above=q.S1>q.K;
     var rows=[['contract',n+' '+side+s(n)+' · '+usd(q.K)+' strike'],['days left',String(q.left)]];
     if(lvl>0)rows.push(['stock when she bought',usd(q.S0,2)]);
     rows.push(['stock now',usd(q.S1,2)],['she paid',usd(q.paid,2)+' per share'],['contract now',usd(q.now,2)+' per share',lvl===0?(up?'up':'dn'):'']);
     var says=lvl===2&&mixed?(itm?' She says: "It is in the money, so I must be up."':' She says: "The stock never got to my strike, so I cannot be up."'):'';
     var rep={ask:'Where does this '+side+' stand right now?',sub:'Three lines, each answered on its own.'+says,
       view:{type:'facts',title:'her position',rows:rows,note:lvl===0?'Two separate questions. In or out of the money: the stock against the strike. Up or down: the contract now against what she paid.':null},
       input:{type:'fields',fields:[{id:'itm',label:'the contract is',type:'choice',options:[{id:'in',label:'in the money'},{id:'out',label:'out of the money'}]},
         {id:'pl',label:'the trade is',type:'choice',options:[{id:'up',label:'up'},{id:'dn',label:'down'}]},
         {id:'amt',label:'by how many dollars',unit:'$',help:n>1?'for all '+n+' contracts, no minus sign':'no minus sign'}]},
       solution:{itm:itm?'in':'out',pl:up?'up':'dn',amt:amt},wrong:{itm:itm?'out':'in',pl:up?'dn':'up',amt:amt},
       judge:function(a){var f={itm:a.itm===(itm?'in':'out'),pl:a.pl===(up?'up':'dn'),amt:near(a.amt,amt,1)},ok=f.itm&&f.pl&&f.amt;
         var t=(side==='call'?'A call is in the money when the stock is above the strike. ':'A put is in the money when the stock is below the strike. ')+'The stock is '+usd(q.S1,2)+' and the strike is '+usd(q.K)+', so this one is '+(itm?'in':'out of')+' the money. ';
         t+='She paid '+usd(q.paid,2)+' and the contract is '+usd(q.now,2)+' now, so the trade is '+(up?'up ':'down ')+usd(amt)+(n>1?' on '+n+' contracts':'')+'.';
         if(!f.pl&&(a.pl==='up')===itm)t+=itm?' In the money is not the same as in profit: she paid more than it is worth now.':' Out of the money is not the same as losing: the premium is above what she paid.';
         else if(f.pl&&f.itm&&mixed)t+=itm?' In the money and still red. The two answers do not have to agree.':' Out of the money and still green. The stock never has to reach the strike.';
         if(!f.amt&&f.pl){if(near(a.amt,diff*n,.011))t+=' For the dollars, remember the × 100: the premium is quoted per share.';else if(n>1&&near(a.amt,diff*100,1))t+=' She holds '+n+' contracts, so multiply by '+n+' as well.';else t+=' The dollars: '+usd(diff,2)+' × 100'+(n>1?' × '+n:'')+' = '+usd(amt)+'.'}
         return{ok:ok,fields:f,v:ok?(mixed?'two questions, both right.':'good read.'):(!f.pl?'go by the premium.':!f.itm?'check the strike again.':'right read, wrong dollars.'),t:t}}};
     if(lvl===0)rep.hint='For in or out of the money, compare the stock with the strike'+(side==='put'?' (a put is in the money when the stock is below it)':'')+'. For up or down, compare the contract now with what she paid. Nothing else.';
     return rep},
   real:function(r){return{ask:'Read one contract on your own chain.',
     view:{type:'real',title:'in or out of the money, on your screen',steps:['Open the option chain for any stock you follow.','Pick any call or put. Note its strike and the stock price right now.','Type them here and say if that contract is in or out of the money. Do not buy anything.']},
     input:{type:'fields',fields:[{id:'side',label:'I picked a',type:'choice',options:[{id:'call',label:'call'},{id:'put',label:'put'}]},{id:'k',label:'its strike',unit:'$'},{id:'st',label:'stock price now',unit:'$'},
       {id:'itm',label:'so it is',type:'choice',options:[{id:'in',label:'in the money'},{id:'out',label:'out of the money'}]}]},
     solution:{side:'call',k:50,st:53,itm:'in'},wrong:{side:'call',k:50,st:53,itm:'out'},
     judge:function(a){var in1=a.side==='call'?a.st>a.k:a.st<a.k,ok=(a.itm==='in')===in1;
       return{ok:ok,t:'A '+a.side+' is in the money when the stock is '+(a.side==='call'?'above':'below')+' the strike. Stock '+usd(a.st,2)+', strike '+usd(a.k,2)+': '+(in1?'in':'out of')+' the money. Whether a trade in it is up or down is a separate question. That one is only the premium paid against the premium now.'}}}}},

  /* 3 · the break-even trap */
  {id:'intro-break-even',section:'option',name:'the break-even trap',goal:'Read the break-even on the screen without waiting for it.',review:'#option',
   rule:{t:'Break-even is the strike plus the premium. It only matters if you exercise. If you sell the contract, you are in profit as soon as the premium is above what you paid.',who:'Dominique'},
   gen:function(r,lvl){
     var plan=r.chance(lvl===0?.25:.35)?'ex':'sell',cse=plan==='ex'?r.pick(['trap','trap','above']):lvl===0?r.pick(['trap','trap','trap','down','above']):r.pick(['trap','trap','down','above']);
     var n=plan==='ex'||lvl<2?1:r.int(1,3);
     var q=need(r,function(g){var S0=g.num(18,260,.01),st=P.strikeStep(S0),K=+(atm(S0)+g.int(-1,1)*st).toFixed(2),d0=g.int(31,45),el=g.int(4,15),S1=cents(S0*(1+g.num(-.06,.13)));
       var paid=cents(P.opt('call',S0,K,d0).p),now=cents(P.opt('call',S1,K,d0-el).p),be=cents(K+paid),up=now>paid,gap=Math.max(.15,K*.003);
       if(paid<.5||Math.abs(now-paid)<Math.max(.05,paid*.06))return null;
       if(cse==='trap'&&!(up&&S1<be-gap&&(plan==='sell'||S1>K+gap)))return null;
       if(cse==='down'&&(up||S1>be-gap))return null;
       if(cse==='above'&&!(up&&S1>be+gap))return null;
       return{S1:S1,K:K,left:d0-el,paid:paid,now:now,be:be,up:up}});
     var diff=cents(Math.abs(q.now-q.paid)),amt=whole(diff*100*n),under=q.S1<q.be,up=q.up,cash=q.K*100;
     var sub=plan==='sell'?'Her plan: sell the contract to close before expiration.':'Her plan: exercise and keep the 100 shares for the long run. She has the '+usd(cash)+' to pay for them.';
     if(lvl===2&&cse==='trap'&&plan==='sell')sub+=' She says: "I am not in profit until the stock passes my break-even."';
     var rep={ask:'Her broker shows a break-even. Read her position.',sub:sub,
       view:{type:'facts',title:'what her broker shows',rows:[['position',n+' call'+s(n)+' · '+usd(q.K)+' strike · '+q.left+' days left'],['average cost',usd(q.paid,2)],['break-even',usd(q.be,2)],['stock price',usd(q.S1,2)],['contract price now',usd(q.now,2)]],
         note:lvl===0?'Break-even here is the strike plus the premium she paid: '+usd(q.K)+' + '+usd(q.paid,2)+' = '+usd(q.be,2)+'.':null},
       input:{type:'fields',fields:[{id:'pl',label:'if she sold to close right now, it would be',type:'choice',options:[{id:'up',label:'a profit'},{id:'dn',label:'a loss'}]},
         {id:'amt',label:'of how many dollars',unit:'$',help:'no minus sign'},
         {id:'be',label:'for her plan, the break-even',type:'choice',options:[{id:'yes',label:'matters'},{id:'no',label:'does not matter'}]}]},
       solution:{pl:up?'up':'dn',amt:amt,be:plan==='ex'?'yes':'no'},wrong:{pl:up?'dn':'up',amt:amt,be:plan==='ex'?'no':'yes'},
       judge:function(a){var f={pl:a.pl===(up?'up':'dn'),amt:near(a.amt,amt,1),be:a.be===(plan==='ex'?'yes':'no')},ok=f.pl&&f.amt&&f.be;
         var t=(!f.pl&&up&&under?'You went by the break-even. ':'')+'She paid '+usd(q.paid,2)+' and the contract is '+usd(q.now,2)+' now: a '+(up?'profit':'loss')+' of '+usd(amt)+' if she sells to close'+(n>1?' all '+n:'')+'. ';
         if(plan==='sell')t+='The stock at '+usd(q.S1,2)+' is '+(under?'under':'over')+' the '+usd(q.be,2)+' break-even, and for her plan that does not matter. She is selling the contract, not exercising it. Her profit is the premium against what she paid.';
         else t+='She plans to exercise, so here the break-even is her real cost per share: '+usd(q.K)+' + '+usd(q.paid,2)+' = '+usd(q.be,2)+'. '+(under?'The stock is '+usd(q.S1,2)+', so today the shares would cost her more that way than in the market.':'The stock is '+usd(q.S1,2)+', above that cost.');
         if(!f.amt&&f.pl&&near(a.amt,diff*n,.011))t+=' For the dollars, remember the × 100.';
         return{ok:ok,fields:f,v:ok?(under&&up&&plan==='sell'?'you did not wait for it.':'good read.'):(!f.pl?'go by the premium.':!f.be?(plan==='ex'?'here it does matter.':'only if she exercises.'):'right read, wrong dollars.'),t:t}}};
     if(lvl===0)rep.hint='Profit on a contract she sells is only the premium now against the premium paid. The break-even line is about exercising.';
     return rep},
   real:function(r){return{ask:'Find the break-even on your own broker.',
     view:{type:'real',title:'where your broker shows break-even',steps:['Open the option chain for any stock you follow and tap any call.','Find the break-even your broker shows for it. Some show it in the contract details, some on the order ticket.','Type the strike, the premium and the break-even you see. Then close the ticket without sending anything.']},
     input:{type:'fields',fields:[{id:'k',label:'strike',unit:'$'},{id:'prem',label:'premium shown',unit:'$',help:'per share'},{id:'be',label:'break-even shown',unit:'$'}]},
     solution:{k:100,prem:2.5,be:102.5},wrong:{k:100,prem:2.5,be:250},
     judge:function(a){var e=a.k+a.prem,ok=near(a.be,e,Math.max(.1,a.prem*.12));
       return{ok:ok,t:ok?'Strike '+usd(a.k,2)+' + premium '+usd(a.prem,2)+' = '+usd(e,2)+'. That is the number your broker calls break-even. It only matters if you exercise. If you sell the contract, you only watch the premium.'
         :'Strike plus premium would be '+usd(e,2)+', and you typed '+usd(a.be,2)+'. Check that it is a call, and which price your broker uses for the premium (bid, ask or mark). Either way, the break-even only matters if you exercise.'}}}}},

  /* 4 · expiration day */
  {id:'intro-expiration',section:'option',name:'expiration day',goal:'Say what happens to a contract that is simply held to the end.',review:'#option',
   rule:{t:'Do not hold to expiration. Out of the money expires worthless. In the money is exercised or closed by the broker, often 30 to 45 minutes before the close.',who:'Dominique'},
   gen:function(r,lvl){
     var side=r.chance(.6)?'call':'put',cse=lvl>0&&r.chance(.2)?'later':r.pick(['otm','itm']),n=lvl===2?r.int(1,3):1;
     var S=r.num(15,240,.01),K=atm(S),gap=K*(lvl===2?r.num(.002,.012):r.num(.012,.05)),days=cse==='later'?r.int(1,9):0;
     var itm=cse==='later'?r.chance(.5):cse==='itm',S1=cents(side==='call'?(itm?K+gap:K-gap):(itm?K-gap:K+gap));
     if(Math.abs(S1-K)<.03)S1=cents(S1+(S1>=K?.03:-.03));
     var paid=r.num(.6,4.5,.05),now=cse==='later'?Math.max(.05,cents(P.opt(side,S1,K,days).p)):itm?cents(Math.abs(S1-K)+r.num(0,.03,.01)):r.pick([0,.01,.02,.03]);
     var time=r.pick(lvl===2?['2:40 p.m.','3:05 p.m.','3:20 p.m.']:['11:30 a.m.','1:15 p.m.','2:10 p.m.','2:50 p.m.']),needCash=K*100*n,covers=r.chance(.25);
     var cash=covers?P.round(needCash*r.num(1.1,1.8),100):P.round(needCash*r.num(.08,.6),50),loss=whole(paid*100*n);
     var want=cse==='later'?'alive':itm?'broker':'worthless',where='Stock '+usd(S1,2)+', strike '+usd(K)+': this '+side+' is '+(itm?'in':'out of')+' the money';
     var step2=null;
     if(cse==='otm')step2={ask:'It expires worthless. How much has she lost in total?',quick:true,
       view:{type:'facts',rows:[['she paid',usd(paid,2)+' per share'],['contracts',String(n)]]},input:{type:'number',unit:'$',label:'total loss'},
       solution:loss,wrong:cents(paid*n),
       judge:function(v){return near(v,loss,1)?{ok:true,t:usd(paid,2)+' × 100'+(n>1?' × '+n:'')+' = '+usd(loss)+'. That is everything she paid, and it is the most a bought option can lose. She knew that number before she entered.'}
         :{ok:false,t:(near(v,paid*n,.011)?'That is without the × 100. ':'')+'Worthless means all of it: '+usd(paid,2)+' × 100'+(n>1?' × '+n:'')+' = '+usd(loss)+'. The premium paid is the most a bought option can lose.'}}};
     if(cse==='itm'&&side==='call')step2={ask:'If it is exercised, she buys 100 shares per contract at the strike. How much cash is that?',quick:true,
       view:{type:'facts',rows:[['strike',usd(K)],['contracts',String(n)],['cash in the account',usd(cash)]]},input:{type:'number',unit:'$',label:'cash to take the shares'},
       solution:needCash,wrong:K*n,
       judge:function(v){var end=cash<needCash?'She has '+usd(cash)+', so the account cannot cover it. The broker closes the position for her instead, often 30 to 45 minutes before the close, at whatever price is there.':'She has '+usd(cash)+', so it can go through. She would own '+(100*n)+' shares at '+usd(K)+', whether she planned to or not.';
         return near(v,needCash,1)?{ok:true,t:usd(K)+' × 100'+(n>1?' × '+n:'')+' = '+usd(needCash)+'. '+end}:{ok:false,t:'One contract is 100 shares: '+usd(K)+' × 100'+(n>1?' × '+n:'')+' = '+usd(needCash)+'. '+end}}};
     var rep={ask:'She does nothing and holds through the close. What happens to this '+side+'?',
       view:{type:'facts',title:cse==='later'?'her position today':'expiration day',rows:[['contract',n+' '+side+s(n)+' · '+usd(K)+' strike'],['expires',cse==='later'?'in '+days+' day'+s(days):'today at the close, 4:00 p.m.'],['time now',time],['stock price',usd(S1,2)],
         ['she paid',usd(paid,2)+' per share'],['contract now',usd(now,2)+(now===0?' · no buyers':'')],['cash in the account',usd(cash)]],
         note:lvl===0?(side==='call'?'A call is in the money when the stock is above the strike.':'A put is in the money when the stock is below the strike.'):null},
       input:{type:'choice',options:[{id:'worthless',label:'it expires worthless',sub:'the premium is gone'},{id:'broker',label:'it is exercised or closed for her',sub:'the broker steps in'},{id:'alive',label:'nothing today',sub:'it is still open tomorrow'}]},
       reveal:{choice:want},solution:want,wrong:want==='worthless'?'broker':'worthless',
       judge:function(a){var ok=a===want,t;
         if(cse==='later')t=(ok?'':'Check the expiration line. ')+'It expires in '+days+' day'+s(days)+', not today, so it is still open tomorrow. '+(days<=2?'But with '+days+' day'+s(days)+' left there is almost no time for the trade to recover. Contracts this close to the end are the most common beginner mistake.':'The clock keeps running, and there is no extending an option. The plan is to be out before the last day, not on it.');
         else if(!itm)t=where+'. Out of the money at expiration, it just expires worthless. Nothing else happens.'+(a==='broker'?' The broker only steps in on contracts that are in the money.':a==='alive'?' It ends today. There is no extending an option.':'')+(now===0?' With a bid of zero there is no buyer left to sell it to.':' The plan is to be out before this day comes.');
         else t=where+'. In the money and held into the close, it is exercised or closed by the broker, often 30 to 45 minutes before the bell.'+(a==='worthless'?' Only out-of-the-money contracts expire worthless.':a==='alive'?' It ends today. There is no extending an option.':'')+' That is why the plan is to sell to close well before this.';
         return{ok:ok,v:ok?null:(cse==='later'?'not today.':itm?'it is in the money.':'it is out of the money.'),t:t}}};
     if(lvl===0)rep.hint='First: does it expire today? Then: is it in or out of the money? Out of the money ends worthless. In the money is not left alone.';
     if(step2)rep.then=function(){return step2};
     return rep},
   real:function(r){return{ask:'Find the dates on your own chain.',
     view:{type:'real',title:'days left, before anything else',steps:['Open the option chain for any stock you follow.','Find the nearest expiration and count the days left. Then find the first expiration that is 30 days or more away.','Type both. This is the first thing to check on every contract, before the price.']},
     input:{type:'fields',fields:[{id:'near',label:'nearest expiration',unit:'days'},{id:'far',label:'first one at 30 days or more',unit:'days'}]},
     solution:{near:2,far:33},wrong:{near:2,far:9},
     judge:function(a){var ok=a.far>=30&&a.near<=a.far;
       return{ok:ok,t:ok?'The '+a.near+'-day contract is the cheap one, and the one that hurts: no time to recover from a dip. The place to start looking is the '+a.far+'-day one.':a.far<30?a.far+' days is under 30. Keep moving along the dates until you reach one that is 30 days or more away.':'The nearest expiration cannot be further away than the 30-day one. Check both dates again.'}}}}},

  /* 5 · stock or option for a goal: first the two price tags, then the decision */
  {id:'intro-stock-or-option',section:'why',name:'stock or option?',goal:'Price both ways in, then pick the one that fits the goal.',review:'#why',
   rule:{t:'Simply bullish? Buy the stock. An option needs a thesis and a timeframe, and a premium you can afford to lose. Options are not ownership.',who:'Dominique and Leila'},
   gen:function(r,lvl){
     var x=r.f(),want=lvl===0?(x<.45?'stock':x<.85?'option':'wait'):(x<.4?'stock':x<.75?'option':'wait');
     var S=r.num(12,320,.01),K=atm(S),days=r.int(30,40),prem=P.round(Math.max(.25,P.opt('call',S,K,days).p),.05),shares=cents(S*100),con=cents(prem*100);
     var st=S>=100?1:.5,weeks=r.int(2,5),lv=P.round(S*.985,st),tgt=P.round(S*(1+r.num(.05,.09)),st),top=P.round(S*1.012,st),goal,why,who='Dominique';
     if(want==='stock'){var g=lvl===2?r.int(3,4):r.int(0,2);
       if(g===0){goal='She wants to own a piece of this business and keep it for years. She has no date in mind.';why='No date in mind means no expiration date fits. Every option ends, and there is no extending it. Owning for years is what shares are for.'}
       else if(g===1){goal='She wants the dividend this company pays every quarter.';why='Options are not ownership, so they pay no dividends. Only shares do.';who='Leila'}
       else if(g===2){goal='She is simply bullish. "Good company. It will be higher someday."';why='"Someday" is not a timeframe. Someone who is simply bullish is better served by shares. An option needs a thesis and a date.'}
       else if(g===3){goal='She wants to hold this company for the long run and collect its dividend. But 100 shares cost '+usd(shares)+' and one call is only '+usd(con)+', so the call looks like the smart way in.';why='Cheaper is not the same thing. The call gives no ownership and no dividend, and it ends in '+days+' days. Her goal is ownership, and that is shares.';who='Leila'}
       else{goal='She has no view on the next few weeks. She believes in the company for the next ten years, and the '+usd(con)+' call is all she wants to spend.';why='Ten years is not something a '+days+'-day contract can hold. With no view on the next few weeks there is no thesis for an option. A long belief is a reason for shares.'}}
     else if(want==='option'){var o=lvl===2?r.int(1,2):r.int(0,1);
       if(o===0){goal='She has a view with a date: it closed above '+usd(lv)+' and she expects a move toward '+usd(tgt)+' within '+weeks+' weeks. She can afford to lose the '+usd(con)+'.';why='A thesis, a timeframe, and a premium she can afford to lose. That is what an option is for. The '+usd(con)+' is the most she can lose.'}
       else if(o===1){goal='She thinks it was pushed back at '+usd(top)+' and falls over the next '+weeks+' weeks. She wants a small, fixed risk on that view.';why='A view down with a timeframe is a put she buys, with the premium as the most she can lose. Buying shares does not fit a view down.'}
       else{goal='She already owns shares for the long run. Separately, after the close above '+usd(lv)+' she expects a quick move toward '+usd(tgt)+' in the next '+weeks+' weeks, and has '+usd(con)+' she can afford to lose.';why='The long-run part is already in shares. This second idea has a thesis, a date and a premium she can afford to lose, and that is what an option is for.'}}
     else{var w=lvl===2?r.int(0,2):r.int(0,1);
       if(w===0){goal='She has a view for the next '+weeks+' weeks and the call is only '+usd(con)+'. But she has never sold an option and is not sure how to get out of one.';why='Do not buy anything if you do not know how to get out of it. First learn the exit, on paper if needed. Then one contract.'}
       else if(w===1){goal='She is sure it jumps in the next '+weeks+' weeks. The '+usd(con)+' for the call would come out of this month\u2019s rent.';why='The premium is the most she can lose, and she has to be able to lose it. Money she needs is not money for a premium, however sure she feels.'}
       else{goal='She cannot say why this stock, or by when. A friend made money on calls last week and this contract is only '+usd(con)+'.';why='If she cannot say her reason in one plain sentence, there is no trade yet. Cheap is not a reason.'}}
     var opts=lvl===0?[{id:'stock',label:'buy shares',sub:'ownership, no deadline'},{id:'option',label:'buy an option',sub:'a view with a date'},{id:'wait',label:'neither yet',sub:'something is missing',tone:'wait'}]
       :[{id:'stock',label:'buy shares'},{id:'option',label:'buy an option',sub:'a call or a put'},{id:'wait',label:'neither yet',tone:'wait'}];
     var step2={ask:'Now her goal. What fits it?',sub:goal,
       view:{type:'facts',title:'the two ways in',rows:[['100 shares',usd(shares)],['one call contract',usd(con)],['the call ends in',days+' days']]},
       input:{type:'choice',options:opts},reveal:{choice:want},solution:want,wrong:want==='stock'?'option':'stock',rule:{t:why,who:who},
       judge:function(a){if(a===want)return{ok:true,t:why};
         var pre=want==='stock'?(a==='option'?'The low price is the pull here. ':'Nothing is missing for her to own it. '):want==='option'?(a==='stock'?'Shares would fit if she simply wanted to own it. Here she has a view with a date. ':'Nothing is missing here. '):(a==='option'?'Not yet. ':'Shares are not what she is asking about, and something is still missing. ');
         return{ok:false,v:want==='stock'?'this goal is ownership.':want==='option'?'this one has a thesis and a date.':'not yet.',t:pre+why}}};
     if(lvl===0)step2.hint='Ask two things. Does she want to own it, with no date? That is shares. Does she have a reason, a timeframe and money she can afford to lose? That is an option. If something is missing, neither yet.';
     var rep={ask:'First the two price tags. What does each one cost?',quick:true,
       view:{type:'facts',title:'same stock, two ways in',rows:[['stock price',usd(S,2)+' per share'],['call · '+usd(K)+' strike · '+days+' days',usd(prem,2)+' per share']],note:lvl===0?'One contract covers 100 shares, so both prices are multiplied by 100.':null},
       input:{type:'fields',fields:[{id:'shares',label:'buying 100 shares',unit:'$'},{id:'con',label:'buying one call contract',unit:'$'}]},
       solution:{shares:shares,con:con},wrong:{shares:shares,con:prem},
       judge:function(a){var f={shares:near(a.shares,shares,1),con:near(a.con,con,1)},ok=f.shares&&f.con;
         return{ok:ok,fields:f,t:(!f.con&&near(a.con,prem,.011)?'The '+usd(prem,2)+' is quoted per share. ':'')+'Shares: '+usd(S,2)+' × 100 = '+usd(shares)+'. Contract: '+usd(prem,2)+' × 100 = '+usd(con)+'. The contract controls the same 100 shares for far less, but it is not ownership: no dividends, and it ends in '+days+' days.'}},
       then:function(){return step2}};
     if(lvl===0)rep.hint='Both prices are per share. Multiply each by 100.';
     return rep},
   real:function(r){return{ask:'Price both ways in on a stock you follow.',
     view:{type:'real',title:'two price tags, same stock',steps:['Pick a stock you follow and note its price.','Open its option chain. Find a call about a month out, near the money, and note its premium.','Work out the cost of 100 shares and the cost of that one contract. Do not buy anything.']},
     input:{type:'fields',fields:[{id:'st',label:'stock price',unit:'$'},{id:'p',label:'call premium',unit:'$',help:'per share'},{id:'shares',label:'100 shares cost',unit:'$'},{id:'con',label:'one contract costs',unit:'$'}]},
     solution:{st:40,p:1.3,shares:4000,con:130},wrong:{st:40,p:1.3,shares:4000,con:1.3},
     judge:function(a){var ok=near(a.shares,a.st*100,1)&&near(a.con,a.p*100,1);
       return{ok:ok,t:'Shares: '+usd(a.st,2)+' × 100 = '+usd(a.st*100)+'. Contract: '+usd(a.p,2)+' × 100 = '+usd(a.p*100)+'. Which one fits depends on the goal: ownership with no date is shares, a view with a date is an option.'}}}}},

  /* 6 · cost, the most it can lose, and whether it fits the account */
  {id:'intro-cost-and-size',section:'why',name:'cost it and size it',goal:'Turn the premium into dollars and check it against the account.',review:'#why',
   rule:{t:'Premium × 100 × contracts is the cost, and the most a bought option can lose. Keep it to about 5% of the account, 10% at most.',who:'Dominique'},
   gen:function(r,lvl){
     var x=r.f(),zone=x<.36?'fits':x<.66?'stretch':'over',side=r.pick(['call','put']);
     var q=need(r,function(g){var acct=g.pick([500,800,1000,1500,2000,3000,5000,8000,12000,20000]),n=lvl===0?1:lvl===1?g.pick([1,1,2,3]):g.int(1,5);
       var target=zone==='fits'?g.num(.012,.047):zone==='stretch'?g.num(.056,.095):g.num(.115,.3),prem=P.round(acct*target/(100*n),.05);
       if(prem<.15||prem>40)return null;var cost=cents(prem*100*n),pct=cost/acct*100;
       if(zone==='fits'?pct>4.7:zone==='stretch'?(pct<5.4||pct>9.6):pct<10.6)return null;
       return{acct:acct,n:n,prem:prem,cost:cost,pct:pct}});
     var acct=q.acct,n=q.n,prem=q.prem,cost=q.cost,pct=q.pct,p1=P.n(pct,1)+'%',one=prem*100,onePct=one/acct*100;
     var rows=[['account value',usd(acct)],['order','buy '+n+' '+side+s(n)],['limit price',usd(prem,2)+' per share']];
     if(lvl===2){var S=P.round(prem*r.num(22,35),.5);rows.splice(1,0,['stock price',usd(S,2)],['strike',usd(atm(S))])}
     var zt=zone==='fits'?'That is inside the 5% guide.'
       :zone==='stretch'?(acct<=1000&&n===1?'That is over 5% and under the 10% ceiling. On an account of $1,000 or less, the guidance Leila relayed allows 5 to 10% when that is what one contract costs. It is a stretch, not a habit.'
         :n>1&&onePct<=5?'That is over the 5% guide and under the 10% ceiling. Fewer contracts would bring it back: one costs '+usd(one)+', which is '+P.n(onePct,1)+'%.'
         :'That is over the 5% guide and under the 10% ceiling. A cheaper contract, often on a cheaper stock, would bring it back toward 5%.')
       :(n>1&&onePct<=10?'That is over 10%, the most for one trade. One contract would be '+usd(one)+', or '+P.n(onePct,1)+'%.':'That is over 10%, the most for one trade. Skip it or find a cheaper contract. Never stretch the size to make a trade fit.');
     var rep={ask:'Before she sends this order: what does it cost, and does it fit her account?',
       view:{type:'facts',title:'the order she is about to send',rows:rows,note:lvl===0?'5% of '+usd(acct)+' is '+usd(acct*.05)+'. 10% is '+usd(acct*.1)+'.':null},
       input:{type:'fields',fields:[{id:'cost',label:'cost of this order',unit:'$'},{id:'max',label:'the most this order can lose',unit:'$'},{id:'pct',label:'share of the account',unit:'%'},
         {id:'fit',label:'for this account it',type:'choice',options:[{id:'fits',label:'fits'},{id:'stretch',label:'is a stretch'},{id:'over',label:'is too big'}],help:lvl===0?'5% or less · between 5 and 10% · over 10%':null}]},
       solution:{cost:cost,max:cost,pct:+pct.toFixed(1),fit:zone},wrong:{cost:cents(prem*n),max:cost,pct:+pct.toFixed(1),fit:zone==='fits'?'over':'fits'},
       judge:function(a){var f={cost:near(a.cost,cost,1),max:near(a.max,cost,1),pct:near(a.pct,pct,.6),fit:a.fit===zone},ok=f.cost&&f.max&&f.pct&&f.fit;
         var t=(!f.cost?(near(a.cost,prem*n,.011)?'You left out the × 100: the premium is per share. ':n>1&&near(a.cost,prem*100,1)?'That is one contract. She is buying '+n+'. ':''):'')+usd(prem,2)+' × 100'+(n>1?' × '+n:'')+' = '+usd(cost)+'. ';
         t+=f.max?'That is also the most the order can lose. ':'A bought option can lose all of its cost and never more, so the most it can lose is the same '+usd(cost)+'. ';
         t+=usd(cost)+' is '+p1+' of '+usd(acct)+'. '+zt;
         return{ok:ok,fields:f,v:ok?(zone==='fits'?'sized.':zone==='stretch'?'you saw the stretch.':'you caught it.'):(!f.cost?'check the dollars.':!f.fit?(zone==='over'?'too big for this account.':zone==='stretch'?'over the 5% guide.':'this one fits.'):'close.'),t:t}}};
     if(lvl===0)rep.hint='Premium × 100 × contracts gives the dollars. Then divide by the account. About 5% is the guide, 10% the most.';
     return rep},
   real:function(r){return{ask:'Do it on your own account.',
     view:{type:'real',title:'your own limit per trade',steps:['Open your broker and find your account value.','Work out 5% and 10% of it.','Look at the premium of any one contract on a chain and type it. Nothing is sent anywhere, and nothing is bought.']},
     input:{type:'fields',fields:[{id:'acct',label:'account value',unit:'$'},{id:'five',label:'your 5%',unit:'$'},{id:'ten',label:'your 10% (the most)',unit:'$'},{id:'prem',label:'premium of one contract you looked at',unit:'$',help:'per share'}]},
     solution:{acct:2000,five:100,ten:200,prem:.8},wrong:{acct:2000,five:1000,ten:200,prem:.8},
     judge:function(a){var tol=Math.max(1,a.acct*.002),ok=near(a.five,a.acct*.05,tol)&&near(a.ten,a.acct*.1,tol),c=a.prem*100,p=a.acct>0?c/a.acct*100:0;
       return{ok:ok,t:(ok?'Your guide per trade is '+usd(a.acct*.05)+', and '+usd(a.acct*.1)+' is the most. ':'5% of '+usd(a.acct)+' is '+usd(a.acct*.05)+', and 10% is '+usd(a.acct*.1)+'. ')+'The contract you looked at costs '+usd(a.prem,2)+' × 100 = '+usd(c)+', which is '+P.n(p,1)+'% of your account: '+(p<=5?'inside the guide.':p<=10?'a stretch.':'too big for now. Cheaper contracts come from cheaper stocks.')}}}}},

  /* 7 · price the ticket: mark, not Natural */
  {id:'intro-price-ticket',section:'cost',name:'price the ticket',goal:'Take the ticket off Natural and type a limit at the mark.',review:'#cost',
   rule:{t:'Set the price to mark, not Natural. Natural fills a buy at the ask and a sell at the bid, so the trade starts in the red.',who:'Dominique'},
   gen:function(r,lvl){
     var sell=lvl===2&&r.chance(.3),wide=r.chance(.45),n=lvl===0?1:r.int(1,lvl===2?4:2),side=r.pick(['call','put']),days=r.int(30,45);
     var sp=wide?r.pick([.2,.3,.4,.5,.6,.8,1]):r.pick([.02,.02,.03,.04]),bid=wide?r.num(Math.max(1.2,sp*2.5),9,.05):r.num(.5,9,.05),ask=cents(bid+sp),mid=(bid+ask)/2,mark=cents(mid);
     var lo=sell?mid-.0051:bid-1e-9,hi=sell?ask+1e-9:mid+.0051,spTxt=sp<1?Math.round(sp*100)+' cents':usd(sp,2);
     var spread=wide?'The spread is '+spTxt+'. That is wide: a thin contract, hard to get into and hard to get out of. Prefer spreads of cents.':'A spread of '+spTxt+' is pennies, so little is lost either way. The habit still holds: mark, not Natural.';
     var gap=sell?(mid-bid)*100*n:whole((ask-bid)*100*n);
     var step2=sell?{ask:'On Natural she would sell at the bid. How many dollars less than the mark is that on this order?',quick:true,
         view:{type:'facts',rows:[['bid',usd(bid,2)],['mark',usd(mark,2)],['contracts',String(n)]]},input:{type:'number',unit:'$',label:'given away on Natural'},solution:cents(gap),wrong:cents(gap/100),
         judge:function(v){return near(v,gap,.6)?{ok:true,t:'('+usd(mark,2)+' − '+usd(bid,2)+') × 100'+(n>1?' × '+n:'')+' is about '+usd(gap,2)+'. Natural hands that to the buyer. A sell limit at the mark keeps it.'}
           :{ok:false,t:'Mark minus bid, per share, then × 100'+(n>1?' × '+n:'')+': about '+usd(gap,2)+'. That is what Natural gives away on the way out.'}}}
       :{ask:'Suppose she had left it on Natural. She pays the ask, and could only sell back at the bid. How many dollars does this order start behind?',quick:true,
         view:{type:'facts',rows:[['bid',usd(bid,2)],['ask',usd(ask,2)],['contracts',String(n)]]},input:{type:'number',unit:'$',label:'the gap on this order'},solution:gap,wrong:cents(gap/100),
         judge:function(v){return near(v,gap,.6)?{ok:true,t:'('+usd(ask,2)+' − '+usd(bid,2)+') × 100'+(n>1?' × '+n:'')+' = '+usd(gap)+'. That is the red members see right after the fill. Nothing happened to the stock. It is the spread.'}
           :{ok:false,t:(near(v,gap/100,.011)||near(v,sp,.011)?'That is per share. ':'')+'Ask minus bid is '+usd(sp,2)+' per share, × 100'+(n>1?' × '+n:'')+' = '+usd(gap)+'. That is the red members see right after the fill, before the stock has moved at all.'}}};
     var rep={ask:sell?'Her contract reached her target and she is selling to close. Fix the ticket before it goes.':'She is about to buy. Fix the ticket before it goes.',sub:'The ticket opened on Natural.',
       view:{type:'facts',cards:[{title:'the quote',rows:[['contract',side+' · '+days+' days out'],['bid',usd(bid,2)],['ask',usd(ask,2)]].concat(lvl===0?[['mark',usd(mark,2),'soft']]:[])},
         {title:'the ticket as it opened',rows:[['order',(sell?'Sell to Close':'Buy to Open')+' · '+n+' contract'+s(n)],['price type','Natural'],['limit price',usd(sell?bid:ask,2)]],note:lvl===0?(sell?'Natural pre-fills the bid on a sell.':'Natural pre-fills the ask on a buy.'):null}]},
       input:{type:'fields',style:'ticket',title:'your ticket',fields:[{id:'ptype',label:'price type',type:'choice',options:[{id:'natural',label:'Natural'},{id:'mark',label:'Mark'}]},
         {id:'limit',label:'limit price',unit:'$',help:'per share'},{id:'wide',label:'the spread is',type:'choice',options:[{id:'tight',label:'pennies'},{id:'wide',label:'wide'}]}]},
       solution:{ptype:'mark',limit:sell?Math.ceil(mid*100-1e-6)/100:Math.floor(mid*100+1e-6)/100,wide:wide?'wide':'tight'},wrong:{ptype:'natural',limit:sell?bid:ask,wide:wide?'tight':'wide'},
       judge:function(a){var L=a.limit,f={ptype:a.ptype==='mark',limit:L>=lo&&L<=hi,wide:a.wide===(wide?'wide':'tight')},ok=f.ptype&&f.limit&&f.wide;
         var t='The mark is halfway between '+usd(bid,2)+' and '+usd(ask,2)+': '+usd(mark,2)+'. ';
         if(sell)t+=f.limit?'A sell limit of '+usd(L,2)+', at the mark or a little above, gets her fair value. ':L<lo&&L>=bid-.001?'You typed the bid, or close to it. That is what Natural does on a sell: it gives away '+usd((mid-L)*100*n,2)+' against the mark. ':L<lo?usd(L,2)+' is under the bid. She would be handing the contract over for less than buyers already offer. ':usd(L,2)+' is above the ask, so it will sit there without filling while her target is already here. ';
         else t+=f.limit?(wide&&L<bid+sp*.17?'Your '+usd(L,2)+' sits close to the bid, so it may fill slowly or not at all. Moving up toward the mark raises the odds. ':'A limit of '+usd(L,2)+', at the mark or a little under, starts the trade at fair value. ')
           :L>=ask-.001?'You typed the ask, or more. That is what Natural does: she pays '+usd((L-mid)*100*n,2)+' over the mark and starts in the red. ':L>hi?usd(L,2)+' is above the mark. She would be paying more than the contract is worth right now. ':usd(L,2)+' is under the bid. Buyers are already offering more than that, so it will not fill. ';
         if(!f.ptype)t+=sell?'Leave the price type on Natural and the sell goes at the bid. ':'Leave the price type on Natural and the buy goes at the ask. ';
         return{ok:ok,fields:f,v:ok?'priced at the mark.':(!f.limit?'check the limit.':!f.ptype?'still on Natural.':'look at the spread.'),t:t+spread}},
       then:function(){return step2}};
     if(lvl===0)rep.hint='The mark is the midpoint: (bid + ask) ÷ 2. Set the price type to Mark and type a limit at the mark'+(sell?'.':', or a little under it.');
     return rep},
   real:function(r){return{ask:'Find the price type on your own ticket.',
     view:{type:'real',title:'bid, ask, mark on your broker',steps:['Open the option chain for any stock and tap any call about a month out.','Open the order ticket. Find where the price type is set. Brokers call it Natural, Mark, Mid or Market price.','Type the bid, the ask and the mark you see. Then close the ticket without sending it.']},
     input:{type:'fields',fields:[{id:'bid',label:'bid',unit:'$'},{id:'ask',label:'ask',unit:'$'},{id:'mark',label:'mark',unit:'$'},{id:'found',label:'the price type setting',type:'check',text:'I found where it is set'}]},
     solution:{bid:2.3,ask:2.4,mark:2.35,found:true},wrong:{bid:2.3,ask:2.4,mark:2.4,found:true},
     judge:function(a){var m=(a.bid+a.ask)/2,sp=a.ask-a.bid,okM=sp>0&&near(a.mark,m,Math.max(.02,sp*.26)),ok=okM&&a.found===true;
       var t=sp>0?'Your spread is '+usd(sp,2)+', and halfway is '+usd(m,2)+'. ':'The ask should be above the bid. Check which column is which. ';
       t+=okM?'That matches the mark you typed. ':sp>0?'The mark you typed is '+usd(a.mark,2)+', which is not the midpoint. Look again for the column called mark or mid. ':'';
       t+=a.found===true?(sp>.1?'More than a few cents wide: on a contract like this, a limit near the mark matters most.':'Pennies wide. Keep the habit anyway: mark, not Natural.'):'Find the price type before your first real order. It is the setting that decides whether you start in the red.';
       return{ok:ok,t:t}}}}},

  /* 8 · which button: a mock order ticket */
  {id:'intro-which-button',section:'cost',name:'which button?',goal:'Set every line of the order ticket for what she wants to do.',review:'#cost',
   rule:{t:'Buy to Open to enter. Sell to Close to exit. The same for calls and puts. Sell to Open and Buy to Close belong to selling strategies that come later.',who:'Dominique'},
   gen:function(r,lvl){
     var enter=r.chance(.5),kind=r.chance(.5)?'call':'put',S=r.num(15,240,.01),K=atm(S),days=r.int(30,45);
     var own=enter?0:(lvl===0?1:r.int(1,4)),part=!enter&&lvl===2&&own>1&&r.chance(.5),qty=enter?(lvl===2&&r.chance(.3)?2:1):part?r.int(1,own-1):own;
     var bought=r.num(.6,6,.05),nowP=P.round(bought*r.num(1.15,1.6),.05),friend=!enter&&lvl>0&&r.chance(.45);
     var open=enter?r.pick(kind==='put'?[['sell','open'],['sell','open'],['buy','open'],['sell','close']]:[['buy','open'],['sell','open'],['sell','close'],['buy','close']])
       :r.pick([['buy','open'],['buy','open'],['sell','close'],['buy','close'],['sell','open']]);
     var openKind=r.chance(.75)?kind:(kind==='call'?'put':'call'),openQty=r.chance(.6)?qty:r.pick([1,2,5,10].filter(function(v){return v!==qty}));
     var lab={buy:'Buy',sell:'Sell',open:'to Open',close:'to Close'},wa=enter?'buy':'sell',we=enter?'open':'close',openOk=open[0]===wa&&open[1]===we&&openKind===kind&&openQty===qty;
     var sit=enter?[['her view',kind==='call'?'up over the next few weeks':'down over the next few weeks'],['she wants',qty+' '+kind+s(qty)+' · '+usd(K)+' strike · '+days+' days out'],['she owns','nothing in this stock yet']]
       :[['she owns',own+' '+kind+s(own)+' · '+usd(K)+' strike · bought at '+usd(bought,2)],['contract now',usd(nowP,2)],['she wants',part?'to take the profit on '+qty+' and keep '+(own-qty):own>1?'to take the profit on all '+own:'to take the profit']];
     var fields=[{id:'act',label:'action',type:'choice',options:[{id:'buy',label:'Buy'},{id:'sell',label:'Sell'}]},{id:'eff',label:'position effect',type:'choice',options:[{id:'open',label:'to Open'},{id:'close',label:'to Close'}]},
       {id:'kind',label:'contract',type:'choice',options:[{id:'call',label:'call'},{id:'put',label:'put'}]},{id:'qty',label:'contracts',unit:''}];
     if(!enter)fields.unshift({id:'how',label:'to take her money out, she',type:'choice',options:[{id:'sell',label:'sells the contract'},{id:'ex',label:'exercises it'}]});
     var sol={act:wa,eff:we,kind:kind,qty:qty},bad={act:enter?'sell':'buy',eff:'open',kind:kind,qty:qty};if(!enter){sol.how='sell';bad.how='sell'}
     var rep={ask:enter?'She wants in. Set every line of the ticket.':'She wants out. Set every line of the ticket.',
       sub:enter?(kind==='put'?'She thinks the stock is going down.':'She thinks the stock is going up.'):friend?'A friend told her: "Just hit Exercise to cash out."':(kind==='put'?'The stock fell, and her put is worth more than she paid.':'The stock rose, and her call is worth more than she paid.'),
       view:{type:'facts',cards:[{title:'the situation',rows:sit},{title:'the ticket as it opened',rows:[['action',lab[open[0]]],['position effect',lab[open[1]]],['contract',openKind],['contracts',String(openQty)]],note:lvl===0?'Brokers remember the last thing you did. Check every line.':null}]},
       input:{type:'fields',style:'ticket',title:'your ticket',fields:fields},
       solution:sol,wrong:bad,
       judge:function(a){var f={act:a.act===wa,eff:a.eff===we,kind:a.kind===kind,qty:near(a.qty,qty,.001)},t='';if(!enter)f.how=a.how==='sell';
         var ok=f.act&&f.eff&&f.kind&&f.qty&&f.how!==false;
         if(f.how===false)t+=kind==='call'?'Exercising a call does not cash it out. It buys 100 shares per contract at the strike: '+usd(K*100*qty)+' here. To take the money, she sells the contract. '
           :'Exercising a put does not cash it out. It sells 100 shares per contract at the strike. To take the money, she sells the contract itself. ';
         if(a.act==='sell'&&a.eff==='open')t+='Sell to Open sells a contract she does not own. That is a selling strategy with a different kind of risk, and it comes later in the program. ';
         else if(!enter&&a.act==='buy'&&a.eff==='open')t+='Buy to Open would add a new position. It does not close the one she has. ';
         else if(!enter&&a.act==='buy'&&a.eff==='close')t+='Buy to Close ends a position that was opened by selling. Hers was bought. ';
         else if(enter&&a.act==='buy'&&a.eff==='close')t+='There is nothing to close yet. She owns nothing in this stock. ';
         else if(enter&&a.act==='sell'&&a.eff==='close')t+='Sell to Close is the exit, and she has nothing to exit yet. ';
         t+=enter?'To enter, she buys: Buy to Open, '+qty+' '+kind+s(qty)+'.'+(kind==='put'?' Expecting a fall does not mean pressing Sell. She buys a put and wants its premium to rise.':'')
           :'She bought '+(own>1?'these':'this')+', so she gets out with Sell to Close, '+qty+' '+kind+s(qty)+'.'+(kind==='put'?' A put is closed exactly like a call.':'');
         if(!f.kind)t+=' The contract type is on the ticket too: '+(enter?'she wants a ':'she owns a ')+kind+'.';
         if(!f.qty)t+=' The number of contracts is '+qty+(part?': she is closing '+qty+' of her '+own:'')+'.';
         if(ok)t+=openOk?' The ticket opened right this time. You still check every line.':' The ticket opened on "'+lab[open[0]]+' '+lab[open[1]]+' · '+openQty+' '+openKind+s(openQty)+'", and you caught it.';
         return{ok:ok,fields:f,v:ok?(enter?'buy to open.':'sell to close.'):(f.how===false?'exiting is not exercising.':!f.act||!f.eff?(enter?'to enter: buy to open.':'to exit: sell to close.'):'check every line.'),t:t}}};
     if(lvl===0)rep.hint='Getting in is Buy to Open. Getting out is Sell to Close. It is the same for a call and for a put.';
     return rep},
   real:function(r){return{ask:'Find the way in and the way out on your own broker.',
     view:{type:'real',title:'know the exit before the entry',steps:['Open an order ticket for any call. Find the words your broker uses for entering: "Buy to Open", or simply "Buy".','Now find the way out. On a position you own (a paper trade counts), find the taps that lead to Sell to Close. On many brokers: the position, then the option itself, then Trade, then Sell.','Close everything without sending. Do not place an order for this.']},
     input:{type:'fields',fields:[{id:'entry',label:'the way in',type:'check',text:'I found Buy to Open (or Buy) on the ticket'},{id:'exit',label:'the way out',type:'check',text:'I know the taps that lead to Sell to Close'},
       {id:'lab',label:'my broker labels the exit',type:'choice',options:[{id:'stc',label:'Sell to Close'},{id:'sell',label:'Sell'},{id:'unsure',label:'not sure yet'}]}]},
     solution:{entry:true,exit:true,lab:'stc'},wrong:{entry:true,exit:false,lab:'unsure'},
     judge:function(a){var ok=a.entry===true&&a.exit===true&&a.lab!=='unsure';
       return{ok:ok,t:ok?'That is the safety rule: do not buy anything until you know how to get out of it. You exit a bought option by selling it to close, never by exercising.':'Keep looking before any real order. The rule is: do not buy anything until you know how to get out of it. Your broker has a how-to for selling an option, and a paper trade is a safe place to find the taps.'}}}}},

  /* 9 · choose the contract from a short chain */
  {id:'intro-pick-contract',section:'cost',name:'choose the contract',goal:'Find a contract with enough time, near the money, inside the budget.',review:'#cost',
   rule:{t:'At least 30 days out, near the money with a delta around .50, and a cost inside about 5% of the account. No next-day contracts.',who:'Dominique'},
   gen:function(r,lvl){
     var side=r.chance(.6)?'call':'put',tight=r.chance(lvl===0?.3:.55);
     return need(r,function(g){
       var spot=g.num(12,140,.01),d=lvl===2?[g.int(1,2),g.int(7,14),g.int(21,27),g.int(30,36),g.int(44,60)]:[g.int(1,3),g.int(7,14),g.int(30,36),g.int(44,60)];
       var exps=d.map(function(x){return{dte:x,label:x+(x===1?' day':' days'),rows:P.chain(g,{spot:spot,dte:x,side:side,n:4})}});
       var e30=0;while(exps[e30].dte<30)e30++;
       var ab=function(q){return Math.abs(q.delta)},byMark=function(a,b){return a.mark-b.mark};
       var cand=(tight?exps[e30].rows.filter(function(q){return ab(q)>=.40&&ab(q)<=.56}):exps[exps.length-1].rows.filter(function(q){return ab(q)>=.47})).sort(byMark);
       if(!cand.length)return null;
       var budget=Math.ceil(cand[0].mark*100*g.num(1.03,tight?1.12:1.4)/5)*5,acct=budget*20,clash=false,good=[];
       exps.forEach(function(x,e){x.rows.forEach(function(q,i){if(x.dte>=30&&Math.abs(q.mark*100-budget)<2)clash=true;if(x.dte>=30&&ab(q)>=.395&&q.mark*100<=budget)good.push({e:e,i:i})})});
       if(clash||!good.length||acct<400)return null;
       var rep={ask:'She wants one '+side+'. Tap a contract that fits the rules and her account.',
         sub:'Account: '+usd(acct)+'. She keeps one trade to 5%'+(lvl===0?', which is '+usd(budget):'')+'. The chain opened on the nearest date.',
         view:{type:'chain',spot:spot,side:side,exps:exps,open:0,cols:['k','bid','ask','mark','delta','theta','vol']},
         input:{type:'row'},reveal:{rows:good},solution:good[0],wrong:{e:0,i:4},
         judge:function(a){var x=exps[a.e],q=x.rows[a.i],dl=ab(q),c=q.mark*100,what=x.dte+' days out, delta '+P.delta(q.delta)+', and '+usd(q.mark,2)+' × 100 = '+usd(c)+' at the mark';
           if(x.dte<30)return{ok:false,v:x.dte<=3?'almost no time left.':'not enough time.',t:x.dte<=3?'That contract expires in '+x.dte+' day'+s(x.dte)+'. It is cheap because there is no time for the trade to recover from a dip. Buying these is the most common beginner mistake. Start at 30 days or more.'
             :'That contract expires in '+x.dte+' days. '+(x.dte>=21?'Close, but the standard is at least 30, so a move against her has time to recover.':'Start at 30 days or more, then choose the strike.')};
           if(c>budget)return{ok:false,v:'over her budget.',t:'The date works: '+x.dte+' days. But '+usd(q.mark,2)+' × 100 = '+usd(c)+', and 5% of '+usd(acct)+' is '+usd(budget)+'. Look for a strike that still sits near the money and fits, or a nearer date that is still 30 days or more.'};
           if(dl<.245)return{ok:false,v:'too far from the money.',t:'It has time and it is cheap, but the delta is '+P.delta(q.delta)+'. That far out of the money it barely responds until the stock gets close. Look near the money, around .50.'};
           if(dl<.395)return{ok:true,v:'that is Sheereen\u2019s way.',t:x.dte+' days out and inside the budget, with a delta of '+P.delta(q.delta)+'. Sheereen buys two or three strikes out of the money, around .25 to .35. The program default, from Dominique and Leila, is nearer the money, around .50, where the contract moves more with each dollar of the stock.'};
           return{ok:true,t:what+', inside her '+usd(budget)+'. Enough time, near the money, and sized.'+(dl>.65?' In the money is fine as far as the budget allows.':'')}}};
       if(lvl===0)rep.hint='Date first: 30 days or more. Then a delta near .50. Then the price: mark × 100 has to fit inside her 5%.';
       return rep},400)},
   real:function(r){return{ask:'Find one on a real chain. Look only.',
     view:{type:'real',title:'30 days, near .50, on your own chain',steps:['Open the option chain for a stock you follow.','Go to an expiration 30 days or more away. Find the strike whose delta is closest to .50.','Type the days left, the delta and the premium. Do not buy it.']},
     input:{type:'fields',fields:[{id:'dte',label:'days to expiration',unit:'days'},{id:'delta',label:'delta',help:'for example .52'},{id:'prem',label:'premium',unit:'$',help:'per share'}]},
     solution:{dte:33,delta:.5,prem:2.1},wrong:{dte:3,delta:.5,prem:.4},
     judge:function(a){var d=Math.abs(a.delta);if(d>1)d=d/100;var ok=a.dte>=30&&d>=.395&&d<=.655,c=a.prem*100;
       return{ok:ok,t:ok?a.dte+' days out at a '+P.delta(d)+' delta. One contract would cost '+usd(a.prem,2)+' × 100 = '+usd(c)+'. Check that against 5% of your account before anything else.'
         :a.dte<30?a.dte+' days is under 30. Move along the dates first, then look for the delta near .50.':'A delta of '+P.delta(d)+' is '+(d<.395?'further out of the money than the default. Look for the strike closest to .50.':'deep in the money, and it will cost more. Look for the strike closest to .50.')}}}}},

  /* 10 · exit math: profit or loss, and the credit on the sell ticket */
  {id:'intro-exit-math',section:'cost',name:'exit math',goal:'Work out what a sell to close gives back, before sending it.',review:'#cost',
   rule:{t:'Profit or loss = (sell price − buy price) × 100 × contracts. The estimated total credit is what comes back: what you paid plus the profit, or minus the loss.',who:'Dominique'},
   gen:function(r,lvl){
     var side=r.pick(['call','put']),win=r.chance(lvl===0?.7:.58),own=lvl===0?1:r.int(1,lvl===2?5:3),part=lvl===2&&own>1&&r.chance(.4),n=part?r.int(1,own-1):own;
     var buy=r.num(.5,7.5,.05),sell=P.round(buy*(1+(win?r.num(.12,.6):-r.num(.12,.55))),.05);
     if(win&&sell<buy+.05)sell=cents(buy+.05);if(!win&&sell>buy-.05)sell=cents(buy-.05);
     var cost=whole(buy*100*n),credit=whole(sell*100*n),amt=Math.abs(credit-cost),diff=cents(Math.abs(sell-buy)),moved=(side==='call')===win?'rose':'fell';
     var rows=[['position',own+' '+side+s(own)+' · bought at '+usd(buy,2)],['closing',part?n+' of '+own+' contracts':n+' contract'+s(n)],['limit price',usd(sell,2)]];
     if(lvl>0)rows.push(['the stock since she bought',moved]);if(lvl===2)rows.push(['time in force','good for day']);
     var rep={ask:'Before she sends it: what will this exit give her?',
       view:{type:'facts',title:'sell to close ticket',rows:rows,note:lvl===0?'Estimated total credit is the cash that comes back to the account when the order fills.':null},
       input:{type:'fields',fields:[{id:'credit',label:'estimated total credit',unit:'$'},{id:'dir',label:'the trade ends with a',type:'choice',options:[{id:'win',label:'profit'},{id:'loss',label:'loss'}]},{id:'amt',label:'of how many dollars',unit:'$',help:'no minus sign'}]},
       solution:{credit:credit,dir:win?'win':'loss',amt:amt},wrong:{credit:cost,dir:win?'loss':'win',amt:amt},
       judge:function(a){var f={credit:near(a.credit,credit,1),dir:a.dir===(win?'win':'loss'),amt:near(a.amt,amt,1)},ok=f.credit&&f.dir&&f.amt,x=' × 100'+(n>1?' × '+n:'');
         var t=(!f.credit?(near(a.credit,cost,1)?'You typed what she paid. The credit is what comes back. ':near(a.credit,amt,1)?'You typed only the '+(win?'profit':'loss')+'. The credit is everything that comes back. ':near(a.credit,sell*n,.011)?'You left out the × 100. ':''):'');
         t+='Credit: '+usd(sell,2)+x+' = '+usd(credit)+'. She paid '+usd(buy,2)+x+' = '+usd(cost)+(part?' for those '+n:'')+', so the '+(win?'profit':'loss')+' is '+usd(amt)+'.';
         if(!f.amt&&f.dir){if(near(a.amt,diff*n,.011))t+=' For the dollars, remember the × 100.';else if(n>1&&near(a.amt,diff*100,1))t+=' She is closing '+n+' contracts, so multiply by '+n+' too.'}
         if(side==='put'&&win)t+=' A put is sold for more than it cost, just like a call. The stock fell, and its premium rose.';
         else if(!f.dir)t+=win?' She sells for more than she paid, so it is a profit.':' She sells for less than she paid, so it is a loss.';
         if(lvl===2)t+=' "Good for day" is about this order only: if it does not fill today the order ends, and the position stays.';
         return{ok:ok,fields:f,v:ok?null:(!f.credit?'the credit is what comes back.':!f.dir?'compare sell with buy.':'check the dollars.'),t:t}}};
     if(lvl===0)rep.hint='Credit = sell price × 100 × contracts. Profit or loss = (sell − buy) × 100 × contracts.';
     return rep},
   real:function(r){return{ask:'Run the exit math on a contract you can see.',
     view:{type:'real',title:'plan an exit in numbers',steps:['Open the option chain for any stock and pick any contract. Note its mark.','Pretend you bought one contract at that mark. Choose a sell price for your exit, above the mark.','Work out the profit for one contract and type all three. No order.']},
     input:{type:'fields',fields:[{id:'buy',label:'the mark (your pretend buy)',unit:'$'},{id:'sell',label:'your sell price',unit:'$'},{id:'pl',label:'profit on one contract',unit:'$'}]},
     solution:{buy:2,sell:2.5,pl:50},wrong:{buy:2,sell:2.5,pl:.5},
     judge:function(a){var e=(a.sell-a.buy)*100,ok=a.sell>a.buy&&near(a.pl,e,1);
       return{ok:ok,t:a.sell>a.buy?'('+usd(a.sell,2)+' − '+usd(a.buy,2)+') × 100 = '+usd(e)+'. The credit on that exit would be '+usd(a.sell,2)+' × 100 = '+usd(a.sell*100)+': your cost back, plus the profit.'
         :'For a profit the sell price has to be above what you paid. That is true for a call and for a put. Pick a sell price above '+usd(a.buy,2)+' and try again.'}}}}}
  ]
});
})(typeof window!=='undefined'?window.Practice:require('../core/lib.js'));
