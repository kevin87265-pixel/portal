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

// 後台：用長連結開過一次就記在這支裝置，之後短連結也能進；自己人的裝置不算進使用數據
(function(){try{
  if(!/\/(hub|today|bills|points|buy|admin|shop_admin|members|stats|oa)\.html/.test(location.pathname))return;
  const m=location.hash.match(/(?:^#|[#&])k=([^&]+)/);
  if(m){localStorage.setItem("nk_k",m[1]);localStorage.setItem("nk_me","1")}
  else{const k=localStorage.getItem("nk_k");if(k)history.replaceState(null,"",location.pathname+location.search+"#k="+k)}
}catch(e){}})();
// 放在後台總站裡面時：藏掉各頁自己的標題，頁面之間的連結改成切換分頁
(function(){try{if(parent===window||typeof parent.GO!=="function")return;
  const c=document.createElement("style");c.textContent="header.bar{display:none!important}#bk{display:none!important}.wrap{padding-top:10px;padding-bottom:40px}";document.head.appendChild(c);
  document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("a[href]");if(!a)return;const m=(a.getAttribute("href")||"").match(/^([a-z_]+)\.html(#k=|$)/);if(!m)return;if(parent.GO(m[1]==="hub"?"today":m[1]))e.preventDefault()},true);
}catch(e){}})();
