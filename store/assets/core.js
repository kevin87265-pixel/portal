/* 妮琪 Nikki 官網：共用程式（連資料庫、購物車、頁首頁尾） */
(() => {
  const CFG = {
    api: window.ST_API || 'https://plgrsxtlaznajzqgcuqr.supabase.co',
    key: 'sb_publishable_q4naGu7Q2X145rONg0yYow_EMEYci2D',
  };
  const CATS = [
    ['warm_top', '發熱衣'], ['warm_pants', '保暖褲'], ['m_boxer', '男平口褲'], ['m_brief', '男三角褲'],
    ['w_panty', '女內褲'], ['w_bra', '女內衣'], ['socks', '襪子手套'], ['top', '上衣背心'], ['pants', '長褲'], ['kids', '兒童'],
  ];
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => '$' + Number(n || 0).toLocaleString('en-US');
  const qs = k => new URLSearchParams(location.search).get(k);
  const half = s => String(s ?? '').replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 65248)).replace(/[－—–]/g, '-');
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { } },
  };
  const ses = {
    get(k) { try { const v = JSON.parse(sessionStorage.getItem(k)); return v && Date.now() - v.at < 120000 ? v.d : null; } catch (e) { return null; } },
    set(k, d) { try { sessionStorage.setItem(k, JSON.stringify({ at: Date.now(), d })); } catch (e) { } },
  };

  async function rpc(fn, args = {}) {
    let r;
    try {
      r = await fetch(CFG.api + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: CFG.key }, body: JSON.stringify(args) });
    } catch (e) { throw new Error('連不上網路，請檢查網路後再試一次。'); }
    if (!r.ok) throw new Error('系統忙線中（' + r.status + '），請稍後再試。');
    return r.json();
  }
  async function cached(key, fn) {
    const c = ses.get(key); if (c) return c;
    const d = await fn(); ses.set(key, d); return d;
  }
  const site = () => cached('st_site', () => rpc('st_site')).then(s => s || {});
  const list = () => cached('st_list', () => rpc('st_list')).then(l => l || []);
  const cats = s => (s && Array.isArray(s.cats) && s.cats.length ? s.cats.map(c => [c.k, c.name]) : CATS);
  const thumb = img => String(img || '').replace(/\/g\d+\.webp$/, '/t.webp');

  /* 購物車 */
  const cart = {
    all() { const c = store.get('st_cart', []); return Array.isArray(c) ? c : []; },
    save(c) { store.set('st_cart', c); document.dispatchEvent(new Event('st-cart')); },
    count() { return cart.all().reduce((a, x) => a + x.q, 0); },
    total() { return cart.all().reduce((a, x) => a + x.q * x.p, 0); },
    add(items) {
      const c = cart.all();
      for (const it of items) {
        const f = c.find(x => x.v === it.v);
        if (f) { f.q = Math.min(99, f.q + it.q); Object.assign(f, { p: it.p, t: it.t, n: it.n, img: it.img, pid: it.pid }); }
        else c.push({ ...it, q: Math.min(99, it.q) });
      }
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
  function card(p, rank) {
    const price = p.p0 === p.p1 ? money(p.p0) : money(p.p0) + '<small>起</small>';
    const tag = p.so ? '<span class="tag out">補貨中</span>' : (rank ? '' : (p.tags || []).includes('多件組') ? '<span class="tag">多件組</span>' : '');
    return `<a class="pc${p.so ? ' so' : ''}" href="p.html?id=${encodeURIComponent(p.id)}"><div class="ph"><img src="${esc(thumb(p.img))}" alt="" loading="lazy" width="480" height="480">${tag}</div>
      <div class="bd"><div class="t">${esc(p.t)}</div><div class="s">${esc(p.st || '')}</div><div class="p">${price}</div></div></a>`;
  }

  /* 頁首、頁尾、底部導覽 */
  async function mount(active) {
    const s = await site().catch(() => ({}));
    const name = s.name || '妮琪 Nikki';
    const [zh, en] = name.includes(' ') ? [name.split(' ')[0], name.split(' ').slice(1).join(' ')] : [name, ''];
    const top = document.createElement('div');
    top.innerHTML = (s.open ? '' : '<div class="preview">網站測試中，還沒正式開放下單。這裡下的單不會出貨。</div>') +
      (s.notice ? `<div class="notice">${esc(s.notice)}</div>` : '');
    const hd = document.createElement('header'); hd.className = 'hd';
    hd.innerHTML = `<div class="wrap"><a class="logo" href="index.html" aria-label="${esc(name)} 首頁">${esc(zh)}${en ? `<b>${esc(en)}</b>` : ''}</a>
      <nav aria-label="主選單"><a href="index.html" class="${active === 'home' ? 'on' : ''}">首頁</a><a href="list.html" class="${active === 'list' ? 'on' : ''}">全部商品</a><a href="order.html" class="${active === 'order' ? 'on' : ''}">查訂單</a><a href="info.html" class="${active === 'info' ? 'on' : ''}">購物須知</a></nav>
      <a class="icb" href="list.html?focus=1" aria-label="搜尋商品">${IC.search}</a>
      <a class="icb" href="cart.html" aria-label="購物車">${IC.cart}<span class="badge" data-cart></span></a></div>`;
    document.body.prepend(hd); document.body.prepend(top);
    const co = [s.company && `${esc(s.company)}`, s.tax_id && `統一編號 ${esc(s.tax_id)}`, s.owner && `負責人 ${esc(s.owner)}`, s.address && `${esc(s.address)}`].filter(Boolean).join('<br>');
    const ct = [s.line_url && `<a href="${esc(s.line_url)}" rel="noopener">LINE 客服${s.line_id ? '（' + esc(s.line_id) + '）' : ''}</a>`, s.phone && `<a href="tel:${esc(s.phone)}">電話 ${esc(s.phone)}</a>`, s.email && `<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>`].filter(Boolean).join('');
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

  window.ST = { CFG, CATS, $, $$, esc, money, qs, half, store, rpc, site, list, cats, thumb, cart, IC, toast, copy, card, mount };
})();
