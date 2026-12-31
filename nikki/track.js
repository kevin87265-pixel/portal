// 使用紀錄：只記「看了哪篇、放了什麼、有沒有送出」，不記密碼、電話。自己人（開過後台的裝置）不記。
(function(){
  const PG=/shop\.html/.test(location.pathname)?'shop':'order';
  const ls=(k,v)=>{try{if(v!==undefined)localStorage.setItem(k,v);return localStorage.getItem(k)}catch(e){return null}};
  if(ls('nk_me')==='1'||navigator.webdriver&&!window.TKTEST||/demo/.test(location.search))return;
  let vid=ls('nk_vid');if(!/^[a-z0-9]{8,24}$/.test(vid||'')){vid=(Math.random().toString(36).slice(2,10)+Date.now().toString(36)).slice(0,20);ls('nk_vid',vid)}
  let q=[],t=null,who='',logged=false,mute=0;const seen={};
  function send(){clearTimeout(t);t=null;if(!q.length)return;const evs=q.splice(0,30);
    try{fetch(SB+'dg_track',{method:'POST',keepalive:true,headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({p_page:PG,p_vid:vid,p_name:who||null,p_evs:evs})}).catch(()=>{})}catch(e){}
    if(q.length)t=setTimeout(send,500)}
  function tk(e,v,once){if(once){const k=e+'|'+v;if(seen[k])return;seen[k]=1}q.push({e:e,v:v==null?null:String(v).slice(0,300)});if(!t)t=setTimeout(send,3000)}
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')send()});window.addEventListener('pagehide',send);
  const ua=navigator.userAgent;const dev=/ Line\//i.test(ua)?'LINE 裡打開':/iPhone|iPad/.test(ua)?'iPhone':/Android/.test(ua)?'Android 手機':'電腦';
  tk('open',dev);
  const snap=()=>{try{return Object.entries(CART).map(([k,n])=>k.split('|')[0]+'*'+n).join(',')}catch(e){return ''}};
  const _rpc=window.rpc;
  window.rpc=async function(fn,a){let r;
    try{r=await _rpc(fn,a)}catch(e){tk('err',fn+' '+(e&&e.message||''),1);throw e}
    try{const s=r&&r.s;
      if(/^dg_(shop_login|open2?)$/.test(fn)&&a.p_pin){
        if(s==='ok'){who=r.name||a.p_name;if(!logged){logged=true;tk('in',PG);if(PG==='shop')setTimeout(()=>{const c=snap();if(c)tk('cart',c);try{if(PV)tk('post',PV,1)}catch(e){}},1200)}}
        else tk('fail',s==='wrong'?'密碼打錯':s==='locked'?'密碼錯太多次鎖住':'登入沒成功')}
      if(fn==='dg_shop_order'){if(s==='ok'){mute=Date.now();if((r.got||[]).length)tk('order',r.got.reduce((x,y)=>x+y.qty,0)+' 件');(r.bad||[]).forEach(b=>tk('bad',b.code+' '+(b.title||'')+'：'+b.why));setTimeout(()=>tk('cart',snap()),1500)}else tk('bad','送出失敗 '+s)}
      if(s==='ok'){if(fn==='dg_shop_bill_request')tk('bill',a.p_grp);if(fn==='dg_shop_redeem')tk('redeem',a.p_pts+' 點');if(fn==='dg_shop_line_bind')tk('bind')}
    }catch(e){}
    return r};
  window.addEventListener('error',e=>{if(e.message)tk('err',String(e.message).slice(0,120),1)});
  if(PG!=='shop')return;
  document.addEventListener('DOMContentLoaded',()=>{
    const _op=window.openPost;window.openPost=function(n,p){tk('post',n,1);return _op(n,p)};
    let prev={},ct;setTimeout(()=>{try{prev=Object.assign({},CART)}catch(e){}},0);
    const _k=window.keep;window.keep=function(){const r=_k();try{if(Date.now()-mute>2000){Object.keys(CART).forEach(k=>{if(CART[k]>(prev[k]||0))tk('add',k,1)});clearTimeout(ct);ct=setTimeout(()=>tk('cart',snap()),4000)}prev=Object.assign({},CART)}catch(e){}return r};
    let st;document.addEventListener('input',e=>{if(e.target.id!=='q')return;clearTimeout(st);const v=e.target.value.trim();if(!v)return;st=setTimeout(()=>tk(document.querySelector('#list .empty')?'search0':'search',v.slice(0,40),1),1500)});
    document.addEventListener('click',e=>{const c=e.target.closest;if(!c)return;const sm=e.target.closest('details.psec>summary');if(sm&&!sm.parentNode.open)tk('sec',sm.querySelector('b').textContent,1);
      const b=e.target.closest('.brs button');if(b&&b.dataset.b!=='全部')tk('brand',b.dataset.b,1);if(e.target.closest('#go'))tk('view',null,1)},true)});
})();
