/* 出貨明細：一張圖（給員工包貨）＋有價格的文字。後台和員工出貨頁共用。
   圖的樣子是 K 12/24 看過同意的：大字客人名字、官網訂單編號、每項商品圖＋規格＋單價＋貨號＋×數量、小計／折扣／取貨付。 */
(() => {
  const { money, fold, toast, copy, esc } = ST;
  const shipWord = o => o.ship ? '運費 ' + money(o.ship) : '免運';
  const count = o => o.items.reduce((a, x) => a + x.q, 0);
  function text(o) {
    return `【官網出貨】${o.name}\n官網訂單 ${o.no}\n` +
      o.items.map((x, i) => `${i + 1}. ${x.t}｜${x.n || '單一規格'}｜${money(x.p)} ×${x.q}${x.sku ? '｜貨號 ' + x.sku : ''}`).join('\n') +
      `\n共 ${count(o)} 件｜小計 ${money(o.sub)}\n` + (o.disc ? `滿額 ${fold(o.pct)} −${money(o.disc)}｜` : '') + shipWord(o) +
      `\n取貨付 ${money(o.total)}` + (o.note ? `\n客人備註：${o.note}` : '');
  }
  const loadImg = src => new Promise(res => { if (!src) return res(null); const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
  async function draw(o) {
    const W = 780, PAD = 32, ROW = 236, HEAD = 250, items = o.items, FOOT = o.note ? 262 : 210, H = HEAD + ROW * items.length + FOOT;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const FF = getComputedStyle(document.body).fontFamily || 'sans-serif', f = (w, s) => `${w} ${s}px ${FF}`;
    const fit = (t, w, s, max, min = 22) => { g.font = f(w, s); while (g.measureText(t).width > max && s > min) { s -= 2; g.font = f(w, s); } };
    const box = (x, y, w, h, r, fill) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); g.fillStyle = fill; g.fill(); };
    g.textBaseline = 'alphabetic';
    g.fillStyle = '#FFF8F0'; g.fillRect(0, 0, W, H); g.fillStyle = '#24357A'; g.fillRect(0, 0, W, HEAD - 24);
    g.fillStyle = '#C9D3FF'; g.font = f(700, 30); g.fillText('官網出貨明細', PAD, 60);
    const nt = `共 ${count(o)} 件`; g.font = f(700, 44); const tw = g.measureText(nt).width;
    box(W - PAD - tw - 36, 84, tw + 36, 80, 22, '#F0541E'); g.fillStyle = '#fff'; g.fillText(nt, W - PAD - tw - 18, 140);
    g.fillStyle = '#fff'; fit(o.name, 700, 78, W - PAD * 2 - tw - 60, 40); g.fillText(o.name, PAD, 148);
    g.fillStyle = '#FFD9C7'; g.font = f(700, 34); g.fillText('官網訂單 ' + o.no, PAD, 208);
    const imgs = await Promise.all(items.map(x => loadImg(x.img)));
    let y = HEAD;
    items.forEach((x, i) => {
      box(PAD - 12, y, W - PAD * 2 + 24, ROW - 16, 22, '#fff');
      if (imgs[i]) { g.save(); g.beginPath(); if (g.roundRect) g.roundRect(PAD + 4, y + 20, 180, 180, 16); else g.rect(PAD + 4, y + 20, 180, 180); g.clip(); g.drawImage(imgs[i], PAD + 4, y + 20, 180, 180); g.restore(); }
      const tx = PAD + 204, big = x.q > 1; g.font = f(700, big ? 72 : 64); const q = '×' + x.q, qw = g.measureText(q).width, mw = W - PAD - tx - qw - (big ? 56 : 30);
      g.fillStyle = '#1F2A4D'; fit(x.t, 700, 32, W - PAD - tx - 8); g.fillText(x.t, tx, y + 52);
      // 規格是包貨最重要的字：一行放不下就分兩行，不要縮到看不清楚
      const nm = x.n || '單一規格'; g.fillStyle = '#24357A'; fit(nm, 700, 44, mw, 34);
      if (g.measureText(nm).width <= mw) g.fillText(nm, tx, y + 112);
      else { g.font = f(700, 34); let cut = nm.length; while (cut > 1 && g.measureText(nm.slice(0, cut)).width > mw) cut--; const sp = nm.lastIndexOf(' ', cut); if (sp > cut * 0.5) cut = sp;
        const l2 = nm.slice(cut).trim(); g.fillText(nm.slice(0, cut).trim(), tx, y + 100); fit(l2, 700, 34, mw, 24); g.fillText(l2, tx, y + 142); }
      g.fillStyle = '#F0541E'; g.font = f(700, 34); const pr = money(x.p); g.fillText(pr, tx, y + 190); const pw = g.measureText(pr).width;
      if (x.sku) { g.fillStyle = '#5B6584'; fit('貨號 ' + x.sku, 400, 28, W - PAD - tx - pw - 24); g.fillText('貨號 ' + x.sku, tx + pw + 16, y + 188); }
      g.font = f(700, big ? 72 : 64);
      if (big) box(W - PAD - qw - 30, y + 60, qw + 34, 92, 16, '#FFE1D3');     // 數量不是 1 的用底色框起來
      g.fillStyle = '#F0541E'; g.fillText(q, W - PAD - qw - (big ? 13 : 8), y + (big ? 132 : 128));
      y += ROW;
    });
    g.fillStyle = '#DDC9B6'; g.fillRect(PAD, y + 8, W - PAD * 2, 2);
    g.fillStyle = '#5B6584'; g.font = f(400, 30); g.fillText([`小計 ${money(o.sub)}`, o.disc ? `滿額 ${fold(o.pct)} −${money(o.disc)}` : '', shipWord(o)].filter(Boolean).join('　'), PAD, y + 58);
    g.fillStyle = '#1F2A4D'; g.font = f(700, 40); g.fillText('取貨付', PAD, y + 122); const lw = g.measureText('取貨付 ').width;
    g.fillStyle = '#F0541E'; g.font = f(700, 60); g.fillText(money(o.total), PAD + lw + 4, y + 124);
    g.fillStyle = '#5B6584'; g.font = f(400, 28); g.fillText(`下單 ${o.at || ''}`, PAD, y + 176);
    if (o.note) { g.fillStyle = '#C7400F'; fit('客人備註：' + o.note, 700, 28, W - PAD * 2); g.fillText('客人備註：' + o.note, PAD, y + 226); }
    return c;
  }
  /* 打開出貨明細：圖可以長按存下來或直接分享，文字可以一鍵複製 */
  async function open(o) {
    document.querySelectorAll('.shipbox').forEach(x => x.remove());
    const d = document.createElement('div'); d.className = 'shipbox';
    d.innerHTML = `<div class="in"><div class="top"><b>出貨明細</b><button type="button" data-x aria-label="關閉">×</button></div>
      ${o.status === 'new' || o.status === 'link' ? '<div class="callout warm">這張還在等客人到賣貨便下單。賣貨便有單、金額也對了，再出貨。</div>' : ''}
      <div id="shipPic"><p class="muted">圖片產生中…</p></div>
      <div class="btnrow"><button type="button" class="btn pri sm" data-share hidden>傳給員工</button><a class="btn sm" data-dl hidden>存圖片</a><button type="button" class="btn sm" data-copy>複製文字明細</button></div>
      <p class="muted small">手機長按圖片也可以存起來或轉傳。</p><pre>${esc(text(o))}</pre></div>`;
    document.body.appendChild(d);
    d.addEventListener('click', async e => {
      if (e.target === d || e.target.closest('[data-x]')) { d.remove(); return; }
      if (e.target.closest('[data-copy]')) toast((await copy(text(o))) ? '已複製文字明細' : '複製失敗');
    });
    try {
      const c = await draw(o), blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.9)), url = URL.createObjectURL(blob), name = `出貨明細_${o.name}_${o.no}.jpg`.replace(/[\\/:*?"<>|]/g, '');
      d.querySelector('#shipPic').innerHTML = `<img src="${url}" alt="出貨明細圖" width="${c.width}" height="${c.height}">`;
      const dl = d.querySelector('[data-dl]'); dl.href = url; dl.download = name; dl.hidden = false;
      const file = new File([blob], name, { type: 'image/jpeg' }), sh = d.querySelector('[data-share]');
      if (navigator.canShare && navigator.canShare({ files: [file] })) { sh.hidden = false; sh.onclick = () => navigator.share({ files: [file] }).catch(() => { }); }
    } catch (e) { d.querySelector('#shipPic').innerHTML = '<p class="muted">圖片做不出來，先用下面的文字明細。</p>'; }
  }
  window.STSHIP = { text, draw, open };
})();
