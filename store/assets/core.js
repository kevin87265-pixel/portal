/* 妮琪 Nikki 官網：共用程式（連資料庫、購物車、滿額折扣、頁首頁尾） */
(() => {
  const CFG = {
    api: window.ST_API || 'https://plgrsxtlaznajzqgcuqr.supabase.co',
    key: 'sb_publishable_q4naGu7Q2X145rONg0yYow_EMEYci2D',
  };
  const CATS = [
    ['warm_top', '發熱衣'], ['warm_pants', '保暖褲'], ['m_boxer', '男平口褲'], ['m_brief', '男三角褲'],
    ['w_panty', '女內褲'], ['w_bra', '女內衣'], ['socks', '襪子手套'], ['top', '上衣背心'], ['pants', '長褲'], ['kids', '兒童'],
  ];
  const CAT_IC = {
    warm_top: 'M9 4.5c.7 1.3 5.3 1.3 6 0l4 1.6 2.5 9.4-2.7.9-1.8-5v8.1H7v-8.1l-1.8 5-2.7-.9L5 6.1z',
    warm_pants: 'M7.5 3.5h9l1 17h-3.6L12 9.5l-1.9 11H6.5zM7.4 6.3h9.2',
    m_boxer: 'M4 5.5h16l1.2 12h-7L12 11l-2.2 6.5h-7zM4.3 8.5h15.4',
    m_brief: 'M3.5 6.5h17V10c-3.8.6-6 3.4-6.5 7.5h-4C9.5 13.4 7.3 10.6 3.5 10zM3.5 9h17',
    w_panty: 'M3 7.5c3 1.2 15 1.2 18 0l-.6 3.3c-3.4.7-5.4 3-5.9 6.2h-5c-.5-3.2-2.5-5.5-5.9-6.2zM12 9.2v.01',
    w_bra: 'M3 8.5c.3 4.6 2.6 7 5.2 7 2.4 0 3.8-2 3.8-4 0 2 1.4 4 3.8 4 2.6 0 4.9-2.4 5.2-7M5.5 8.5V4M18.5 8.5V4M3 8.5h4.2M16.8 8.5H21',
    socks: 'M9.5 3.5H15v8.8l3.6 3.4a2.9 2.9 0 01-2 5H12a3.2 3.2 0 01-2.5-1.2zM9.5 6.8H15',
    top: 'M8.5 4.5c.8 1.4 6.2 1.4 7 0L20.5 7l-2 3.6-2-1v9.9h-9V9.6l-2 1L3.5 7z',
    pants: 'M6.5 3.5h11l1.5 17h-4.6L12 8.5l-2.4 12H5zM6.3 6.5h11.4',
    kids: 'M12 20a6.5 6.5 0 100-13 6.5 6.5 0 000 13zM6.8 8.2a2.3 2.3 0 113-3M17.2 8.2a2.3 2.3 0 10-3-3M9.8 13v.01M14.2 13v.01M10.5 16c1 .8 2 .8 3 0',
  };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => '$' + Number(n || 0).toLocaleString('en-US');
  const qs = k => new URLSearchParams(location.search).get(k);
  const half = s => String(s ?? '').replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 65248)).replace(/[－—–]/g, '-');
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } },
  };
  const ses = {
    get(k) { try { const v = JSON.parse(sessionStorage.getItem(k)); return v && Date.now() - v.at < 120000 ? v.d : null; } catch (e) { return null; } },
    set(k, d) { try { sessionStorage.setItem(k, JSON.stringify({ at: Date.now(), d })); } catch (e) { } },
  };
  async function rpc(fn, args = {}) {
    let r;
    try { r = await fetch(CFG.api + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CFG.key }, body: JSON.stringify(args) }); }
    catch (e) { throw new Error('連不上網路，請檢查網路後再試一次。'); }
    if (!r.ok) throw new Error('系統忙線中（' + r.status + '），請稍後再試。');
    return r.json();
  }
  /* 從哪個管道來：網址帶 ?f=代碼 就記下來，30 天內下單都算這個管道。記完把網址上的記號拿掉，客人再轉傳才不會算錯。 */
  (() => {
    let f = ''; try { f = (new URLSearchParams(location.search).get('f') || '').replace(/[^A-Za-z0-9_]/g, '').slice(0, 16).toLowerCase(); } catch (e) { }
    if (!f) return;
    const cur = store.get('st_src', null), live = cur && cur.c && Date.now() - cur.at < 30 * 864e5;
    if (!(f === 'sh' && live)) store.set('st_src', { c: f, at: Date.now() });   // 分享鍵的記號不蓋掉原本的管道
    try { const u = new URL(location.href); u.searchParams.delete('f'); history.replaceState(null, '', u.pathname + u.search + u.hash); } catch (e) { }
  })();
  const src = () => { const v = store.get('st_src', null); return v && v.c && Date.now() - v.at < 30 * 864e5 ? v.c : ''; };
  /* 記一次來訪：同一次逛只記一次；後台和自動檢查程式不記 */
  if (!/admin\.html$/.test(location.pathname) && !navigator.webdriver) {
    try { const c = src() || 'none'; if (sessionStorage.getItem('st_hit') !== c) { sessionStorage.setItem('st_hit', c); rpc('st_hit', { p_src: c }).catch(() => { }); } } catch (e) { }
  }
  /* 分享：連結帶「分享鍵」的記號；LINE 分享會直接打開 LINE 選要傳給誰 */
  const shareUrl = path => { const u = new URL(path || './', new URL('.', document.baseURI)); u.searchParams.set('f', 'sh'); return u.href; };
  const lineShare = (text, url) => 'https://social-plugins.line.me/lineit/share?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(text);
  const flying = {};
  /* 跟朋友一起買：把購物車包成一小段字放進連結。裡面只有商品和規格的代號、數量，沒有任何個人資料。 */
  const enc36 = id => { id = String(id); return /^[1-9]\d{0,14}$/.test(id) ? (+id).toString(36) : /^[A-Za-z0-9]{1,24}$/.test(id) ? '~' + id : null; };
  const dec36 = t => t[0] === '~' ? t.slice(1) : String(parseInt(t, 36));
  const PACK_MAX = 40;
  const packCart = items => items.slice(0, PACK_MAX).map(x => { const a = enc36(x.pid), b = enc36(x.v); return a && b ? a + '_' + b + '_' + Math.max(1, Math.min(99, x.q | 0)) : null; }).filter(Boolean).join('.');
  function unpackCart(str) {
    if (typeof str !== 'string' || !str || str.length > 2400) return null;
    const out = [];
    for (const part of str.split('.')) {
      const m = /^(~[A-Za-z0-9]{1,24}|[0-9a-z]{1,10})_(~[A-Za-z0-9]{1,24}|[0-9a-z]{1,10})_([1-9]\d?)$/.exec(part);
      if (!m || out.length >= PACK_MAX) return null;
      const it = { pid: dec36(m[1]), v: dec36(m[2]), q: +m[3] }, same = out.find(x => x.v === it.v);
      if (same) same.q = Math.min(99, same.q + it.q); else out.push(it);
    }
    return out.length ? out : null;
  }
  /* 規格在購物車裡顯示的名字和小圖（商品頁和「朋友傳來的」共用同一套） */
  const vNorm = n => String(n == null ? '' : n).replace(/[【】\[\]]/g, ' ').replace(/\s+/g, ' ').trim();
  const vLabel = (P, v) => { const T = P.tiers || []; return T.length === 2 ? T[0].options[v.ix[0]] + ' / ' + T[1].options[v.ix[1]] : (vNorm(v.n) || '單一規格'); };
  const vImg = (P, v) => { const T = P.tiers || []; return (T[0] && T[0].images && v.ix && T[0].images[v.ix[0]]) || thumb((P.imgs || [])[0]); };
  function cached(key, fn) {
    const c = ses.get(key); if (c) return Promise.resolve(c);
    if (!flying[key]) flying[key] = fn().then(d => { ses.set(key, d); delete flying[key]; return d; }, e => { delete flying[key]; throw e; });
    return flying[key];
  }
  const site = () => cached('st_site', () => rpc('st_site')).then(s => s || {});
  const list = () => cached('st_list', () => rpc('st_list')).then(l => l || []);
  site().catch(() => { }); list().catch(() => { });   // 一進頁面就先抓，不用等畫面排好
  const cats = s => (s && Array.isArray(s.cats) && s.cats.length ? s.cats.map(c => [c.k, c.name]) : CATS);
  const thumb = img => String(img || '').replace(/\/g\d+\.webp$/, '/t.webp');
  const catIcon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${CAT_IC[k] || CAT_IC.top}"/></svg>`;
  const lineUrl = s => s.line_url || (s.line_id ? 'https://line.me/ti/p/~' + encodeURIComponent(String(s.line_id).replace(/^@/, '')) : '');

  /* 滿額折扣：門檻看商品小計（折扣前），跟資料庫 st_calc 算法一樣 */
  const fold = pct => (pct % 10 === 0 ? pct / 10 : pct) + ' 折';
  const tiers = s => (Array.isArray(s.discounts) ? s.discounts : []).map(x => ({ at: +x.at, pct: +x.pct })).filter(x => x.at > 0 && x.pct >= 1 && x.pct <= 99).sort((a, b) => a.at - b.at);
  const baseFree = s => (s.free_ship_at != null && s.free_ship_at !== '' && +s.free_ship_at >= 0 ? +s.free_ship_at : null);
  /* 管道專屬免運（例：從 LINE 群組連結進來滿 $99 免運）。比全館門檻低才算；跟資料庫 st_calc(小計, 管道) 算法一樣 */
  const perk = s => { const c = src(), ch = c && Array.isArray(s.channels) ? s.channels.find(x => x.code === c) : null, g = baseFree(s);
    return ch && ch.free_at != null && ch.free_at !== '' && +ch.free_at >= 0 && (g == null || +ch.free_at < g) ? { name: ch.name, at: +ch.free_at } : null; };
  const freeAt = (s, base) => { const k = base ? null : perk(s); return k ? k.at : baseFree(s); };
  function calc(s, sub, base) {
    let pct = 100; for (const t of tiers(s)) if (sub >= t.at) pct = t.pct;
    const disc = sub - Math.round(sub * pct / 100), f = freeAt(s, base), g = baseFree(s), k = base ? null : perk(s), ship = (f != null && sub >= f) ? 0 : (+s.ship_fee || 0);
    return { pct, disc, ship, total: sub - disc + ship, by: k && sub >= k.at && (g == null || sub < g) ? k.name : '' };
  }
  /* 每一級門檻：{at, pct, free} */
  function promos(s, base) {
    const T = tiers(s), f = freeAt(s, base), at = [...new Set([...T.map(t => t.at), ...(f ? [f] : [])])].sort((a, b) => a - b);
    return at.map(a => ({ at: a, pct: calc(s, a, base).pct, free: f != null && a >= f }));
  }
  const promoWord = p => (p.pct < 100 ? '打 ' + fold(p.pct) : '') + (p.free ? (p.pct < 100 ? '再' : '') + '免運' : '');
  const nextWord = (P, n) => { const i = P.indexOf(n), prev = i > 0 ? P[i - 1] : null; if (prev && prev.pct === n.pct && n.free) return '免運'; if (prev && prev.free && n.pct < 100) return '打 ' + fold(n.pct); return promoWord(n); };
  /* 一句話講完全部門檻。免運只講一次；base=true 是不看管道優惠的版本（分享給朋友用） */
  const promoLine = (s, base) => { let said = false; const k = base ? null : perk(s);
    return promos(s, base).map((p, i, P) => { const same = i && P[i - 1].pct === p.pct; let w = same ? '' : (p.pct < 100 ? '打 ' + fold(p.pct) : '');
      if (p.free && !said) { w += (w || same ? '再' : '') + '免運' + (k ? `（${k.name}優惠）` : ''); said = true; }
      return `滿 ${money(p.at)} ${w}`; }).join('、'); };
  function goalHtml(s, sub) {
    const P = promos(s); if (!P.length) return '';
    const next = P.find(p => p.at > sub), top = P[P.length - 1], now = [...P].reverse().find(p => p.at <= sub);
    const w = Math.min(100, Math.round(sub / top.at * 100));
    const nw = next ? nextWord(P, next) : '';
    return `<div class="goal"><div>${next ? `再買 <span class="num" style="color:var(--accent)">${money(next.at - sub)}</span>，${nw === '免運' ? '這張單就免運' : '全部商品' + nw}` : `已經${promoWord(top)}了`}</div>
      <div class="bar"><i style="width:${w}%"></i></div><small>${next ? (now ? `目前${promoWord(now)}。` : '') : '結帳金額已經幫你算好。'}</small></div>`;
  }

  /* 購物車 */
  const cart = {
    all() { const c = store.get('st_cart', []); return Array.isArray(c) ? c : []; },
    save(c) { store.set('st_cart', c); document.dispatchEvent(new Event('st-cart')); },
    count() { return cart.all().reduce((a, x) => a + x.q, 0); },
    total() { return cart.all().reduce((a, x) => a + x.q * x.p, 0); },
    add(items) {
      const c = cart.all();
      for (const it of items) { const f = c.find(x => x.v === it.v); if (f) { f.q = Math.min(99, f.q + it.q); Object.assign(f, { p: it.p, t: it.t, n: it.n, img: it.img, pid: it.pid }); } else c.push({ ...it, q: Math.min(99, it.q) }); }
      cart.save(c);
    },
    setQty(v, q) { let c = cart.all(); const f = c.find(x => x.v === v); if (!f) return; if (q <= 0) c = c.filter(x => x.v !== v); else f.q = Math.min(99, q); cart.save(c); },
    clear() { cart.save([]); },
  };

  const IC = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2.5l2.2 11h10.6L20.5 7H7"/><circle cx="9.5" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  };
  function toast(msg, ms = 2200) {
    $$('.toast').forEach(t => t.remove());
    const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), ms);
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (e2) { } ta.remove(); return ok;
    }
  }
  /* 商品卡。rank 有給就顯示第幾名 */
  function card(p, rank) {
    const price = p.p0 === p.p1 ? money(p.p0) : money(p.p0) + '<small>起</small>';
    const tag = p.so ? '<span class="tag out">補貨中</span>' : rank ? `<span class="rk${rank <= 3 ? ' t' : ''}">No.${rank}</span>` : (p.tags || []).includes('多件組') ? '<span class="tag">多件組</span>' : '';
    return `<a class="pc${p.so ? ' so' : ''}" href="p.html?id=${encodeURIComponent(p.id)}"><div class="ph"><img src="${esc(thumb(p.img))}" alt="" loading="lazy" width="480" height="480">${tag}</div>
      <div class="bd"><div class="t">${esc(p.t)}</div><div class="s">${esc(p.st || '')}</div><div class="p">${price}</div></div></a>`;
  }

  /* 訂單明細文字、「把訂單傳給我們」區塊（結帳完成頁和查訂單頁共用） */
  function orderText(s, o) {
    return `【${s.name || '妮琪 Nikki'} 訂單】${o.no}\n${o.name}　${o.phone}\n` + o.items.map((x, i) => `${i + 1}. ${x.t}（${x.n}）${money(x.p)} × ${x.q}`).join('\n') +
      `\n商品小計 ${money(o.sub)}` + (o.disc ? `\n滿額折扣（${fold(o.pct)}）−${money(o.disc)}` : '') + `\n運費 ${o.ship ? money(o.ship) : '免運' + (o.free_by ? `（${o.free_by}優惠）` : '')}\n取貨時付 ${money(o.total)}`;
  }
  /* 下單後怎麼結帳：設定裡有 pay_url（賣貨便固定的「便利自填單」）→ 客人自己到賣貨便下單，不用等店家開連結；
     沒有 pay_url → 原本的做法：加 LINE 傳明細，店家開賣貨便連結。個別訂單後台有填連結時，查訂單頁會顯示那一條。 */
  const payName = o => (o.no + ' ' + String(o.name || '').replace(/[&()=;'"<>\\,]/g, ' ').replace(/\s+/g, ' ')).trim().slice(0, 40);
  function sendHtml(s, o) {
    const lu = lineUrl(s), f = freeAt(s), ship = o && o.ship === 0 ? '這張單免運' : `運費 ${money(+s.ship_fee || 0)}${f ? `（滿 ${money(f)} 免運）` : ''}`;
    if (s.pay_url) return `<ol class="steps"><li><div><b>按橘色按鈕，打開 7-11 賣貨便</b><span>訂單編號會先幫你複製好。</span></div></li>
      <li><div><b>照下面的表填三格</b><span>商品名稱長按貼上，單價和數量自己打。</span></div></li>
      <li><div><b>選取貨門市，送出</b><span>貨到門市會收到簡訊，取貨時付 ${money(o.total)}。</span></div></li></ol>
      <dl class="payfill"><dt>商品名稱</dt><dd><b>${esc(payName(o))}</b><button type="button" class="cp" data-cp="${esc(payName(o))}">複製</button></dd>
        <dt>單價</dt><dd><b class="num">${+o.total}</b><button type="button" class="cp" data-cp="${+o.total}">複製</button></dd>
        <dt>數量</dt><dd><b class="num">1</b></dd></dl>
      <div style="display:grid;gap:12px;margin-top:14px"><a class="btn pri block" id="opay" href="${esc(s.pay_url)}" target="_blank" rel="noopener">複製訂單編號，去賣貨便下單</a>
      <p class="muted small">金額已經含運費，賣貨便不會再另外加。已經在賣貨便下過單，就不用再下一次。</p>
      ${lu ? `<a class="btn block" href="${esc(lu)}" target="_blank" rel="noopener">有問題，加 LINE 問我們</a>` : ''}</div>
      <details class="acc" style="margin-top:14px"><summary>訂單明細</summary><div class="in"><div class="otext">${esc(orderText(s, o))}</div>
      <button type="button" class="btn block" id="ocopy" style="margin-top:10px">複製訂單明細</button></div></details>`;
    return `<ol class="steps"><li><div><b>${lu ? '按綠色按鈕' : '複製訂單明細'}</b><span>${lu ? '明細會自動複製好，並打開我們的 LINE。' : '按下面的按鈕，整段文字就複製好了。'}</span></div></li>
      <li><div><b>加好友，貼上傳給我們</b><span>在 LINE 聊天室長按、貼上、送出。</span></div></li>
      <li><div><b>收賣貨便連結下單</b><span>我們開 7-11 賣貨便給你，${ship}，取貨時付款。</span></div></li></ol>
      <div class="otext">${esc(orderText(s, o))}</div>
      <div style="display:grid;gap:12px;margin-top:14px">${lu ? `<a class="btn line block" id="oline" href="${esc(lu)}" target="_blank" rel="noopener">複製明細並加 LINE</a>` : ''}
      <button type="button" class="btn ${lu ? '' : 'pri '}block" id="ocopy">${lu ? '只複製明細' : '複製訂單明細'}</button></div>
      ${lu && s.line_id ? `<p class="muted small" style="margin-top:10px">按鈕打不開的話，在 LINE 搜尋 ID：<b>${esc(s.line_id)}</b></p>` : ''}`;
  }
  function sendBind(s, o) {
    const b = $('#ocopy'), l = $('#oline'), p = $('#opay'), txt = orderText(s, o);
    if (b) b.onclick = async () => { const ok = await copy(txt); toast(ok ? (p ? '已複製訂單明細' : '已複製，到 LINE 貼上就可以了') : '複製失敗，請長按文字自己複製'); };
    if (l) l.onclick = () => { copy(txt).then(ok => toast(ok ? '明細已複製，到 LINE 貼上傳給我們' : '沒複製成功，請回來按「只複製明細」', 4000)); };
    if (p) p.onclick = () => { copy(payName(o)).then(ok => toast(ok ? '訂單編號複製好了，到賣貨便的商品名稱長按貼上' : '沒複製成功，請回來按「複製」', 4500)); };
    $$('.payfill .cp').forEach(c => c.onclick = async () => toast((await copy(c.dataset.cp)) ? '已複製' : '複製失敗，請自己打'));
  }

  /* 頁首、頁尾、底部導覽 */
  async function mount(active) {
    const s = await site().catch(() => ({}));
    $$('[data-flow]').forEach(e => { e.hidden = (e.dataset.flow === 'pay') !== !!s.pay_url; });   // 「怎麼買」的步驟：有固定付款連結和沒有的兩種寫法
    const name = s.name || '妮琪 Nikki';
    const [zh, en] = name.includes(' ') ? [name.split(' ')[0], name.split(' ').slice(1).join(' ')] : [name, ''];
    const P = promos(s), f = freeAt(s), firstDisc = P.find(p => p.pct < 100), pk = perk(s);
    const tk = pk ? [`${pk.name}優惠：滿 ${money(pk.at)} 免運`, firstDisc && `滿 ${money(firstDisc.at)} 起享折扣`].filter(Boolean).join('，')
      : [firstDisc && `全館滿 ${money(firstDisc.at)} 起享折扣`, f ? `滿 ${money(f)} 免運` : ''].filter(Boolean).join('，');
    const top = document.createElement('div');
    top.innerHTML = (s.open ? '' : '<div class="preview">網站測試中，還沒正式開放下單。這裡下的單不會出貨。</div>') +
      (tk ? `<a class="tk" href="info.html#deal">${esc(tk)}</a>` : '') + (s.notice ? `<div class="notice">${esc(s.notice)}</div>` : '');
    const hd = document.createElement('header'); hd.className = 'hd';
    hd.innerHTML = `<div class="wrap"><a class="logo" href="index.html" aria-label="${esc(name)} 首頁">${esc(zh)}${en ? `<b>${esc(en)}</b>` : ''}</a>
      <nav aria-label="主選單"><a href="index.html" class="${active === 'home' ? 'on' : ''}">首頁</a><a href="list.html" class="${active === 'list' ? 'on' : ''}">全部商品</a><a href="order.html" class="${active === 'order' ? 'on' : ''}">查訂單</a><a href="info.html" class="${active === 'info' ? 'on' : ''}">購物須知</a></nav>
      <a class="icb" href="list.html?focus=1" aria-label="搜尋商品">${IC.search}</a>
      <a class="icb" href="cart.html" aria-label="購物車">${IC.cart}<span class="badge" data-cart></span></a></div>`;
    document.body.prepend(hd); document.body.prepend(top);
    const lu = lineUrl(s);
    const co = [s.company && `${esc(s.company)}`, s.tax_id && `統一編號 ${esc(s.tax_id)}`, s.owner && `負責人 ${esc(s.owner)}`, s.address && `${esc(s.address)}`].filter(Boolean).join('<br>');
    const ct = [lu && `<a href="${esc(lu)}" target="_blank" rel="noopener">LINE${s.line_id ? '（' + esc(s.line_id) + '）' : ' 聯絡我們'}</a>`, s.phone && `<a href="tel:${esc(s.phone)}">電話 ${esc(s.phone)}</a>`, s.email && `<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>`].filter(Boolean).join('');
    const ft = document.createElement('footer'); ft.className = 'ft';
    ft.innerHTML = `<div class="wrap"><div class="cols">
      <div><h3>買東西</h3><a href="list.html">全部商品</a><a href="cart.html">購物車</a><a href="order.html">查訂單</a></div>
      <div><h3>購物須知</h3><a href="info.html#how">怎麼買、怎麼付款</a><a href="info.html#ship">運費與取貨</a><a href="info.html#return">退換貨</a><a href="info.html#terms">服務條款</a><a href="info.html#privacy">隱私權政策</a></div>
      <div><h3>聯絡我們</h3>${ct || '<span>聯絡方式整理中</span>'}<div class="co" style="margin-top:8px">${co}</div></div>
      </div><div class="cp">© ${new Date().getFullYear()} ${esc(name)}</div></div>`;
    document.body.appendChild(ft);
    const tb = document.createElement('nav'); tb.className = 'tabbar'; tb.setAttribute('aria-label', '底部選單');
    tb.innerHTML = `<a href="index.html" class="${active === 'home' ? 'on' : ''}">${IC.home}首頁</a><a href="list.html" class="${active === 'list' ? 'on' : ''}">${IC.grid}全部商品</a>
      <a href="order.html" class="${active === 'order' ? 'on' : ''}">${IC.box}查訂單</a><a href="cart.html" class="${active === 'cart' ? 'on' : ''}">${IC.cart}購物車<span class="badge" data-cart></span></a>`;
    document.body.appendChild(tb);
    const upd = () => $$('[data-cart]').forEach(b => { const n = cart.count(); b.textContent = n ? (n > 99 ? '99+' : n) : ''; });
    upd(); document.addEventListener('st-cart', upd); window.addEventListener('storage', upd); window.addEventListener('pageshow', upd);
    if (!document.title.includes(name)) document.title += '｜' + name;
    return s;
  }
  /* 手機打字時，把正在填的那一格捲到畫面中間（鍵盤不會蓋住） */
  document.addEventListener('focusin', e => {
    if (e.target.matches && e.target.matches('input.inp,textarea.inp')) setTimeout(() => { try { e.target.closest('.fld,.search,div').scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (x) { } }, 280);
  });

  window.ST = { CFG, CATS, $, $$, esc, money, qs, half, store, rpc, src, shareUrl, lineShare, packCart, unpackCart, PACK_MAX, vLabel, vImg, payName, site, list, cats, thumb, catIcon, lineUrl, fold, tiers, calc, perk, promos, promoWord, nextWord, promoLine, goalHtml, cart, IC, toast, copy, card, orderText, sendHtml, sendBind, mount };
})();
