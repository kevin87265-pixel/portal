const SB="https://plgrsxtlaznajzqgcuqr.supabase.co/rest/v1/rpc/";
const KEY="sb_publishable_q4naGu7Q2X145rONg0yYow_EMEYci2D";
async function rpc(fn,args){
  const r=await fetch(SB+fn,{method:"POST",headers:{"apikey":KEY,"Content-Type":"application/json"},body:JSON.stringify(args)});
  if(!r.ok) throw new Error("連線失敗（"+r.status+"）");
  return r.json();
}
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
function money(n){return "$"+Number(n||0).toLocaleString("en-US");}
function imgOf(it){
  const box=el("div","pic");
  if(it.img && (/^img\//.test(it.img)||/^https:\/\//.test(it.img))){
    const im=new Image();im.loading="lazy";im.alt="";im.src=it.img;
    im.onerror=()=>{box.textContent=it.code||"";box.classList.add("noimg");im.remove();};
    box.appendChild(im);
  } else {box.textContent=it.code||"";box.classList.add("noimg");}
  return box;
}
function itemRow(it){
  const row=el("div","item st-"+(it.state==="已買"?"done":it.state==="沒買到"?"miss":it.state==="已結"?"settled":"wait"));
  row.appendChild(imgOf(it));
  const mid=el("div","mid");
  const top=el("div","top");
  top.appendChild(el("span","code",it.code||""));
  top.appendChild(el("span","tag",it.state));
  if(it.grp&&it.grp!=="12/11–18 東京"&&window.SHOWGRP) top.appendChild(el("span","tag gtag",it.grp));
  mid.appendChild(top);
  mid.appendChild(el("div","title",it.title||""));
  mid.appendChild(el("div","unit",money(it.price)+" / 個"));
  row.appendChild(mid);
  const right=el("div","right");
  if(it.qty>1){right.appendChild(el("div","qty big","×"+it.qty));}
  else right.appendChild(el("div","qty","×1"));
  right.appendChild(el("div","sub",it.state==="沒買到"?"不收":it.state==="已結"?"已結":money(it.qty*it.price)));
  row.appendChild(right);
  return row;
}
function fmtTime(t){if(!t)return "—";const d=new Date(t);return (d.getMonth()+1)+"/"+d.getDate()+" "+String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");}
// 欄位被點時捲到可見中央
document.addEventListener("focusin",e=>{const t=e.target;if(t.matches("input,textarea")){setTimeout(()=>{(t.closest(".field")||t).scrollIntoView({block:"center",behavior:"smooth"});},300);}});

// 賣貨便訂單卡
const OST={"還沒出貨":"還沒寄出","待取貨":"到店待取","已取貨":"已取貨","已出貨":"已寄出","已完成":"已完成","取消":"已取消","退回":"退回"};
function orderCard(o,admin){
  const bad=o.status==="取消"||o.status==="退回";
  const d=el("div","ocard"+(bad?" ocancel":""));
  const h=el("div","oh");
  h.appendChild(el("span","on",(o.no&&/^\d+$/.test(o.no)?"訂單 …"+o.no:(o.no||"訂單"))));
  h.appendChild(el("span","ost s-"+(bad?"bad":/取貨|完成/.test(o.status||"")&&o.status!=="待取貨"?"done":"open"),OST[o.status]||o.status||""));
  h.appendChild(el("span","oa",money(o.amount)));
  d.appendChild(h);
  d.appendChild(el("div","om",[o.date,o.grp,admin?o.account:null,admin&&o.rcv?"收件 "+o.rcv:null].filter(Boolean).join("｜")));
  const its=o.items||[];
  const guess=/推定|待 ?K ?確認|還沒確認/.test((o.note||"")+its.map(x=>x.title||"").join(" "));
  if(guess&&!admin) d.appendChild(el("div","oi oe","明細確認中，有問題請問 Jacky"));
  else if(its.length) its.forEach(x=>d.appendChild(el("div","oi",((x.code&&!(x.title||"").startsWith(x.code))?x.code+" ":"")+(x.title||"")+" ×"+(x.qty||1)+(x.price?" "+money(x.price*(x.qty||1)):""))));
  else d.appendChild(el("div","oi oe",admin&&o.spec?"明細：「"+o.spec+"」":"這張單只有金額紀錄，明細請問 Jacky"));
  if(admin&&o.note) d.appendChild(el("div","oi oe","備註："+o.note));
  if(admin&&guess) d.appendChild(el("div","oi ow","⚠ 品項是推定的，客人那邊先顯示「明細確認中」"));
  if(admin&&o.unsure) d.appendChild(el("div","oi ow","⚠ "+o.unsure));
  return d;
}
function orderSum(os){const ok=(os||[]).filter(o=>o.status!=="取消"&&o.status!=="退回");return {n:ok.length,sum:ok.reduce((s,o)=>s+(+o.amount||0),0)};}

// 後台：鑰匙確認是對的才記在這支裝置，之後短連結也能進；打錯的連結不會蓋掉原本記住的。自己人的裝置不算進使用數據
(function(){try{
  if(!/\/(hub|today|bills|points|buy|admin|shop_admin|members|stats|oa)\.html/.test(location.pathname))return;
  const G=k=>{try{return localStorage.getItem(k)||""}catch(e){return ""}},S=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
  const old=G("nk_k"),m=location.hash.match(/(?:^#|[#&])k=([^&]+)/);let k=m?m[1]:"";
  const put=x=>history.replaceState(null,"",location.pathname+location.search+"#k="+x);
  if(!k&&old){k=old;put(k)}
  if(window!==parent)return; // 放在總站裡的頁面由總站確認
  if(k&&G("nk_ok")===k){if(old!==k)S("nk_k",k);return}
  const ok=x=>rpc("dg_admin_stats",{p_key:decodeURIComponent(x),p_days:1}).then(r=>r.s==="ok");
  const keep=x=>{S("nk_k",x);S("nk_ok",x);S("nk_me","1")};
  const go=x=>{put(x);location.reload()};
  const ask=()=>{const c=document.createElement("div");c.id="nkask";c.style.cssText="position:fixed;inset:0;z-index:9999;background:#eef3fb;color:#16264a;padding:max(56px,12vh) 24px 24px;overflow:auto;text-align:center";
    const t=el("div",null,"這支手機／瀏覽器還沒認得你");t.style.cssText="font-size:23px;font-weight:900;margin-bottom:12px";
    const d=el("div",null,"系統沒有壞。把完整的後台連結貼在下面，認一次就好，之後直接開就能進。");d.style.cssText="font-size:16px;line-height:1.7;color:#4b5a78;max-width:340px;margin:0 auto 20px";
    const i=document.createElement("input");i.type="text";i.placeholder="貼上完整的後台連結";i.autocomplete="off";i.style.cssText="display:block;width:100%;max-width:360px;margin:0 auto;font-size:17px;padding:14px;border:2px solid #b9c8e6;border-radius:12px;background:#fff;color:#16264a;box-sizing:border-box";
    const b=el("button",null,"確認進入");b.style.cssText="display:block;width:100%;max-width:360px;margin:14px auto 0;font-size:18px;font-weight:900;padding:14px;border:0;border-radius:12px;background:#1d4fa0;color:#fff";
    const e=el("div",null,"");e.style.cssText="min-height:26px;margin-top:12px;font-size:15px;font-weight:700;color:#c92a2a";
    b.onclick=async()=>{const v=i.value.trim(),q=v.match(/k=([^&\s]+)/),x=q?q[1]:(/^[^\s\/:]{12,}$/.test(v)?v:"");if(!x){e.textContent="這串不是完整的後台連結，請整段複製";return}
      b.disabled=true;e.textContent="確認中…";try{if(await ok(x)){keep(x);go(x);return}e.textContent="這個連結不對，可能沒有複製完整"}catch(z){e.textContent="連線失敗，再按一次"}b.disabled=false};
    [t,d,i,b,e].forEach(n=>c.appendChild(n));document.body.appendChild(c)};
  const run=async()=>{try{
    if(k&&await ok(k)){keep(k);return}
    if(old&&old!==k&&await ok(old)){keep(old);go(old);return}
    ask()}catch(e){}}; // 連線失敗時不擋畫面
  document.body?run():document.addEventListener("DOMContentLoaded",run);
}catch(e){}})();
// 放在後台總站裡面時：藏掉各頁自己的標題，頁面之間的連結改成切換分頁
(function(){try{if(parent===window||typeof parent.GO!=="function")return;
  const c=document.createElement("style");c.textContent="header.bar{display:none!important}#bk{display:none!important}.wrap{padding-top:10px;padding-bottom:40px}";document.head.appendChild(c);
  document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("a[href]");if(!a)return;const m=(a.getAttribute("href")||"").match(/^([a-z_]+)\.html(#k=|$)/);if(!m)return;if(parent.GO(m[1]==="hub"?"today":m[1]))e.preventDefault()},true);
}catch(e){}})();
