/* ---------- Chat and paint plans: pricing page, upgrade prompt, "My Chat and paint Plan", payment return ----------
   Limits and entitlements live in Postgres (sp_* functions). Payments are created and verified by the
   plan-pay edge function with Paystack. Nothing here can switch Premium on: this file only asks the
   server and shows what it says. */
const OWPlans=(()=>{
  const rpc=async(n,a)=>{const r=await sb.rpc(n,a||{});if(r.error)throw r.error;return r.data;};
  const call=async body=>{
    try{const r=await sb.functions.invoke('plan-pay',{body});let d=r.data;
      if(r.error&&r.error.context&&r.error.context.json){try{d=await r.error.context.json();}catch(e){}}
      return d||{error:'network',message:'Could not connect. Check your internet and try again.'};
    }catch(e){return {error:'network',message:'Could not connect. Check your internet and try again.'};}
  };
  let PR=null;
  const prices=async force=>{if(PR&&!force)return PR;try{PR=await rpc('sp_prices_get');}catch(e){PR=PR||{session_kobo:500000,session20_kobo:1000000,upgrade_kobo:500000};}return PR;};
  const dt=s=>s?new Date(s).toLocaleDateString('en-NG',{day:'numeric',month:'short',year:'numeric'}):'';
  const isLimit=e=>!!(e&&/PLAN_LIMIT/.test((e.message||'')+''));

  /* what each plan includes; "soon" perks are shown honestly as coming later */
  const FEATS={
    free:[['Up to 4 painters on canvases, you included'],['Unlimited viewers'],['Shared live canvas'],['30-minute sessions'],['Painting reference pictures'],['Save, download in HD and share your artwork']],
    session:[['5 to 11 painters on canvases for that session'],['1 free Photo to artwork'],['Unlimited viewers'],['Pay once, no renewal'],['Co-host'],['Edit the neon sign words, space title and description, and change the background, chair and screen colours'],['Painting countdown and Fastest finisher award'],['Artwork voting in the gallery'],['Longer sessions, up to 2 hours']],
    session20:[['12 to 20 painters on canvases for that session'],['1 free Photo to artwork'],['Unlimited viewers'],['Pay once, no renewal'],['Co-host'],['Edit the neon sign words, space title and description, and change the background, chair and screen colours'],['Painting countdown and Fastest finisher award'],['Artwork voting in the gallery'],['Longer sessions, up to 2 hours']]
  };
  const feats=k=>h('ul',{class:'pl-feats'},...FEATS[k].map(([t,soon])=>h('li',null,icon('check'),h('span',null,t),soon?h('em',{class:'pl-soon'},'Coming soon'):null)));

  /* ---------- paying ---------- */
  function notConfigured(){
    sheet('Payment is not open yet',(b,c)=>{
      b.append(h('p',{class:'pl-p'},'Online payment has not been switched on yet. Nothing was charged and nothing was unlocked.'),
        h('button',{class:'btn light block',onclick:c},'OK'));
    });
  }
  /* when the wallet can cover the price, offer it next to Paystack; otherwise go straight to Paystack */
  async function payChoice(amountKobo,what,onWallet,onPaystack){
    let bal=0;try{const r=await sb.rpc('wallet_balance');bal=Number(r.data)||0;}catch(e){}
    if(!(bal>=amountKobo)){onPaystack();return;}
    sheet('How do you want to pay?',(b,c)=>{
      b.append(h('p',{class:'pl-p'},what+' costs '+fmtKobo(amountKobo)+'. Your wallet has '+fmtKobo(bal)+'.'),
        h('button',{class:'btn coral block',onclick:e=>{c();onWallet(e.currentTarget);}},'Pay from my wallet'),
        h('button',{class:'btn light block',onclick:()=>{c();onPaystack();}},'Pay with Paystack'),
        h('button',{class:'btn ghost block',onclick:c},'Cancel'));
    });
  }
  /* ---------- my wallet: balance, top up, history ---------- */
  async function walletSheet(){
    if(!needAuth('Sign in to use your wallet'))return;
    let bal=0,rows=[];
    try{const r=await sb.rpc('wallet_balance');bal=Number(r.data)||0;}catch(e){}
    try{const q=await sb.from('wallet_ledger').select('delta_kobo,kind,note,created_at').order('created_at',{ascending:false}).limit(30);rows=q.data||[];}catch(e){}
    const KIND={topup:'Top-up',spend:'Spent',refund:'Refund',migrate:'Added'};
    sheet('My wallet',(b,c)=>{
      b.append(h('div',{class:'pl-price'},h('b',null,fmtKobo(bal))),
        h('p',{class:'pl-small'},'Wallet money can only be spent inside OpenWalls: Photo to artwork, Premium Session and advert campaigns. It cannot be withdrawn. If something you pay for cannot be made, the money returns here.'),
        h('div',{style:{display:'flex',gap:'8px',flexWrap:'wrap',margin:'8px 0'}},...[2000,5000,10000].map(n=>h('button',{class:'btn coral small',onclick:()=>{c();OWPaint.walletTopup(n);}},'+ '+fmtKobo(n*100)))),
        h('div',{class:'f-label',style:{margin:'10px 0 4px'}},'History'),
        rows.length?h('div',{class:'list',style:{maxHeight:'236px',overflowY:'auto',overscrollBehavior:'contain',WebkitOverflowScrolling:'touch'}},...rows.map(r=>h('div',{style:{display:'flex',justifyContent:'space-between',gap:'8px',padding:'6px 0'}},
          h('span',{class:'grow'},(KIND[r.kind]||r.kind)+(r.note?' \u00b7 '+r.note:'')+' \u00b7 '+dt(r.created_at)),
          h('b',{style:{color:r.delta_kobo>0?'#2e9b5f':'inherit'}},(r.delta_kobo>0?'+':'\u2212')+fmtKobo(Math.abs(r.delta_kobo)))))):h('p',{class:'pl-small'},'Nothing yet.'),
        h('button',{class:'btn ghost block',onclick:c},'Close'));
    });
  }
  async function buy(kind,spaceId,btn){
    if(spaceId){
      const P=await prices();
      const amt=kind==='upgrade'?P.upgrade_kobo:kind==='session20'?P.session20_kobo:P.session_kobo;
      return payChoice(amt,kind==='upgrade'?'The upgrade':'Premium Session',async()=>{
        const d=await call({action:'wallet',kind,space_id:spaceId});
        if(d&&d.paid){result(d,{kind,space:spaceId},'');return;}
        toast((d&&d.message)||'Could not pay from your wallet.','err');
      },()=>buyPaystack(kind,spaceId,btn));
    }
    return buyPaystack(kind,spaceId,btn);
  }
  async function buyPaystack(kind,spaceId,btn){
    try{sessionStorage.setItem('ow_plan_ret',JSON.stringify({kind,space:spaceId||null}));}catch(e){}
    await guard(btn,async()=>{
      const d=await call({action:'init',kind,space_id:spaceId||undefined,callback_url:CFG.site+'?plan=1'});
      if(d.authorization_url){location.href=d.authorization_url;return;}
      if(d.error==='payments_not_configured'){notConfigured();return;}
      toast(d.message||'Payment could not be started.','err');
    });
  }
  async function pickSession(btn,kind){kind=kind||'session';
    if(!needAuth('Sign in to upgrade a session'))return;
    await guard(btn,async()=>{
      const [mine,plan]=await Promise.all([sb.from('spaces').select('id,title,status').eq('host_id',Auth.user.id).eq('category','sipandpaint').eq('solo',false).in('status',['live','scheduled']).order('created_at',{ascending:false}),rpc('sp_my_plan')]);
      const have=new Set((plan.sessions||[]).map(s=>s.space_id)),list=((mine.data)||[]).filter(s=>!have.has(s.id));
      if(!list.length){
        sheet('Start a session first',(b,c)=>b.append(h('p',{class:'pl-p'},'Premium Session upgrades one Chat and paint session you are hosting. Start or schedule one, then upgrade it from inside the room.'),h('button',{class:'btn coral block',onclick:()=>{c();go('#/discover');}},'Go to Chat and paint')));
        return;
      }
      if(list.length===1){await buy(kind,list[0].id);return;}
      sheet('Which session?',(b,c)=>b.append(h('div',{class:'list'},...list.map(s=>h('button',{onclick:()=>{c();buy(kind,s.id);}},h('span',{class:'grow'},s.title),h('span',{class:'tag'},s.status==='live'?'Live':'Scheduled'))))));
    });
  }

  /* ---------- pricing page ---------- */
  function card({name,price,per,k,btn,rec,note}){
    return h('div',{class:'pl-card'+(rec?' rec':'')},rec?h('span',{class:'pl-rib'},'Recommended'):null,h('h3',null,name),
      h('div',{class:'pl-price'},h('b',null,price),h('span',null,per)),note?h('p',{class:'pl-note'},note):null,feats(k),btn);
  }
  async function pricingPage(){
    const v=setView(false);drawNav('me');
    const bk=h('button',{class:'fm-back','aria-label':'Back',onclick:()=>{if(history.length>1&&App.hadRoute)history.back();else go('#/me');}},'‹');
    v.append(h('div',{class:'pg-head pl-head'},h('div',{class:'row-flex'},bk,h('div',{class:'brand'},h('b',null,'Plans')))),spinner());
    const P=await prices(true);
    const sessionBtn=h('button',{class:'btn light block',onclick:e=>pickSession(e.currentTarget,'session')},'Choose 5 to 11 people');
    const session20Btn=h('button',{class:'btn coral block',onclick:e=>pickSession(e.currentTarget,'session20')},'Choose 12 to 20 people');
    const freeBtn=h('button',{class:'btn light block',onclick:()=>go('#/discover')},'Get Started');
    v.replaceChildren(h('div',{class:'pg-head pl-head'},h('div',{class:'row-flex'},bk,h('div',{class:'brand'},h('b',null,'Plans')))),
      h('div',{class:'pl-wrap'},h('div',{class:'pl-hero'},h('h1',null,'Paint Together. Create More.'),h('p',null,'Choose how you want to host your Chat and paint sessions. Start free, or unlock more room for creativity with Premium.')),
        h('div',{class:'pl-cards'},
          card({name:'Free',price:'₦0',per:'forever',k:'free',btn:freeBtn}),
          card({name:'Premium · 5 to 11 people',price:fmtKobo(P.session_kobo),per:'one session',k:'session',btn:sessionBtn,note:'Pay once for one session. It never renews. Includes 1 free Photo to artwork.'}),
          card({name:'Premium · 12 to 20 people',price:fmtKobo(P.session20_kobo),per:'one session',k:'session20',btn:session20Btn,rec:true,note:'Pay once for one session. It never renews. Includes 1 free Photo to artwork.'})),
        h('p',{class:'pl-foot'},'Painting, saving, downloading and sharing your artwork stay free for everyone. Limits are checked on our servers.'),
        h('button',{class:'btn light',style:{margin:'4px auto 24px',display:'block'},onclick:()=>mySheet()},'My Chat and paint Plan')));
  }

  /* ---------- the prompt a Free host sees when seating a fifth painter ---------- */
  async function limitSheet(spaceId){
    const P=await prices();
    let cur=0;try{const m=await rpc('sp_my_plan');const x=(m.sessions||[]).find(z=>z.space_id===spaceId);cur=x?+x.limit||20:0;}catch(e){}
    sheet('Make Room for More Creativity',(b,c)=>{
      const opt=(title,sub,label,kind,cls)=>h('div',{class:'pl-opt'},h('div',null,h('b',null,title),h('span',null,sub)),h('button',{class:'btn '+cls,onclick:e=>buy(kind,spaceId,e.currentTarget)},label));
      if(cur&&cur<20){
        b.append(h('p',{class:'pl-p'},'This session has Premium for up to '+cur+' painters on canvases. Upgrade it to allow up to 20.'),
          opt('Upgrade to 12 to 20 people – '+fmtKobo(P.upgrade_kobo),'Pay only the difference. Up to 20 painters on canvases in this session.','Upgrade','upgrade','coral'));
      }else{
        b.append(h('p',{class:'pl-p'},'Your current plan has 4 canvases, you included. Upgrade this session to Premium to add more painters. Viewers and speakers are unlimited on every plan.'),
          opt('5 to 11 people – '+fmtKobo(P.session_kobo),'Up to 11 painters on canvases. Includes 1 free Photo to artwork.','Choose 5 to 11','session','light'),
          opt('12 to 20 people – '+fmtKobo(P.session20_kobo),'Up to 20 painters on canvases. Includes 1 free Photo to artwork.','Choose 12 to 20','session20','coral'));
      }
      b.append(h('p',{class:'pl-small'},'You will come back to this session after paying. Your invitations and painting stay as they are.'),
        h('button',{class:'btn ghost block',onclick:c},'Maybe Later'));
    });
  }

  /* ---------- coming back from Paystack ---------- */
  function result(d,ret,ref){
    const ok=d&&d.paid,st=d&&d.status;
    sheet(ok?'Payment received':st==='pending'?'Still checking':'Payment not completed',(b,c)=>{
      if(ok){
        const sess=d.kind==='session'||d.kind==='session20'||d.kind==='upgrade',lim=d.kind==='session'?11:20,free=d.kind!=='upgrade';
        b.append(h('div',{class:'pl-ok'},icon('check')),h('h3',{class:'pl-h'},'This session now has Premium'),
          h('p',{class:'pl-p'},sess?'You can have up to '+lim+' painters on canvases in this session.'+(free?' You also got 1 free Photo to artwork. Use it from the studio controls.':''):'Host as many sessions as you like, with up to 20 painters on canvases in each.'),
          h('button',{class:'btn coral block',onclick:()=>{c();if(sess&&(d.space_id||(ret&&ret.space)))go('#/space/'+(d.space_id||ret.space));else go('#/me');}},sess?'Back to my session':'Done'));
        return;
      }
      if(st==='pending'){
        b.append(h('p',{class:'pl-p'},'Your bank has not confirmed this payment yet. This can take a minute. You have not been charged twice.'),
          h('button',{class:'btn coral block',onclick:e=>guard(e.currentTarget,async()=>{const x=await call({action:'verify',reference:ref});c();result(x,ret,ref);})},'Check again'),h('button',{class:'btn ghost block',onclick:c},'Close'));
        return;
      }
      b.append(h('p',{class:'pl-p'},(d&&d.message)||'The payment did not go through, so you were not charged and nothing was unlocked.'),
        ret?h('button',{class:'btn coral block',onclick:e=>{c();buy(ret.kind,ret.space,e.currentTarget);}},'Try again'):null,h('button',{class:'btn ghost block',onclick:c},'Close'));
    });
  }
  async function checkReturn(){
    const p=new URLSearchParams(location.search),ref=p.get('reference')||p.get('trxref');
    if(!ref||!/^OWP[SM]-/.test(ref))return false;
    history.replaceState(null,'',location.pathname+(location.hash||'#/me'));
    let ret=null;try{ret=JSON.parse(sessionStorage.getItem('ow_plan_ret')||'null');}catch(e){}
    if(!Auth.user)await new Promise(r=>setTimeout(r,800));
    const d=await call({action:'verify',reference:ref});
    result(d,ret,ref);return true;
  }

  /* ---------- My Chat and paint Plan ---------- */
  async function mySheet(){
    if(!needAuth('Sign in to see your plan'))return;
    sheet('My Chat and paint Plan',async(b,c)=>{
      b.append(spinner());
      let m;try{m=await rpc('sp_my_plan');}catch(e){b.replaceChildren(h('p',{class:'err-t'},errMsg(e)));return;}
      const rows=[['Current plan','Free'],['Painters per session',String(m.limit)+', you included'],['Premium sessions open',String((m.sessions||[]).length)],['Free Photo to artwork',String(m.free_pictures||0)]];
      const el=[h('div',{class:'pl-me'},...rows.map(([k,v])=>h('div',{class:'pl-row'},h('span',null,k),h('b',null,v))))];
      if((m.sessions||[]).length){el.push(h('h4',{class:'pl-h4'},'Sessions with Premium'),h('div',{class:'list'},...m.sessions.map(s=>h('button',{onclick:()=>{c();go('#/space/'+s.space_id);}},h('span',{class:'grow'},s.title),h('span',{class:'tag'},(s.status==='live'?'Live':'Scheduled')+' \u00b7 up to '+(s.limit||20))))));
        m.sessions.filter(s=>(s.limit||20)<20).forEach(s=>el.push(h('button',{class:'btn light block',style:{marginTop:'8px'},onclick:()=>{c();buy('upgrade',s.space_id,null);}},'Upgrade \u201c'+s.title+'\u201d to 20 people \u00b7 '+fmtKobo((m.prices&&m.prices.upgrade_kobo)||500000))));}
      el.push(h('h4',{class:'pl-h4'},'Payments'));
      const pay=m.payments||[];
      el.push(pay.length?h('div',{class:'pl-pays'},...pay.map(p=>h('div',{class:'pl-pay'},h('div',null,h('b',null,'Premium Session'+' · '+fmtKobo(p.amount_kobo)),h('span',null,dt(p.created_at)+(p.space_title?' · '+p.space_title:''))),h('em',{class:'pl-st '+p.status},p.status)))):h('p',{class:'pl-small'},'No payments yet.'));
      const acts=[h('button',{class:'btn coral block',onclick:()=>{c();go('#/plans');}},'See plans')];
      el.push(h('div',{class:'stack',style:{marginTop:'14px'}},...acts));
      b.replaceChildren(...el);
    });
  }
  return{pricingPage,limitSheet,mySheet,checkReturn,isLimit,prices,payChoice,walletSheet};
})();
