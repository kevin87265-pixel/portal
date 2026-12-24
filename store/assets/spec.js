/* 把規格整理成「一步一步點」的選項。
   蝦皮的規格名稱是賣家自己打的（例如「【刷毛衣 男款】圓領 M(ML) 黑」），一層塞了 100 種。
   這裡把選項很多的那一層拆成 款式 → 顏色 → 尺寸。拆完會檢查：每個原本的規格都對得到唯一一組選項，
   對不上就不拆，照原本那一層顯示。客人最後看到、送出的仍是原本的規格名稱。 */
(function (root) {
  const half = s => String(s == null ? '' : s).replace(/[\uFF01-\uFF5E]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).replace(/\u3000/g, ' ');
  const SPLIT_OVER = 10;                       // 一層超過這麼多個選項才拆
  const CORE = '特加大|加大|一般|均碼|F碼|1[1-6]0(?:公分|cm)?|[2-6]?X{1,3}L|XXS|XS|SS|[2-6]L|LXL|ML|[SML]';
  const RNG = `(?:${CORE})(?:-(?:${CORE}))?`;
  const NOTE = `(?:\\s*\\(\\s*(?:${RNG}|Q|即2XL|偏小|偏大[^()]*)\\s*\\))?`;
  const SIZE_RE = new RegExp(`(^|[^A-Za-z0-9])(${RNG}${NOTE})(?![A-Za-z0-9款號])`);
  const MOD = '深|淺|鮮|暗|亮|酒|棗|梅|寶|藏|軍|墨|天|水|丈|奶茶|豆沙|莫蘭迪|紫羅蘭';
  const BASE = '黑|白|灰|藍|紅|紫|桃|粉|膚|綠|黃|橘|咖啡|卡其|杏|米|青|棕|駝';
  const COL = `(?:${MOD})*(?:${BASE})+色?`;
  const COLOR_TOK = new RegExp(`^(?:\\((${COL})\\)|(${COL})(?:\\((${COL})\\))?)(\\(.*)?$`);
  const SIZE_ORDER = ['XXS', 'XS', 'SS', 'S', 'M', 'M-L', 'ML', 'L', 'L-XL', 'LXL', 'XL', 'XL-XXL', '2XL', 'XXL', '2L', '3XL', 'XXXL', '3L', '4XL', '4L', '5XL', '5L', '6XL', '6L', '均碼', 'F碼', '一般', '加大', '特加大'];
  const sizeRank = k => { const m = k.match(/^(1[1-6]0)/); if (m) return +m[1]; const core = k.replace(/\(.*$/, '').replace(/(公分|cm)$/, ''); const i = SIZE_ORDER.indexOf(core); return i < 0 ? 500 : 200 + i; };

  function fixParens(s) {
    let out = '', depth = 0;
    for (const ch of s) { if (ch === '(') { depth++; out += ch; } else if (ch === ')') { if (depth) { depth--; out += ch; } } else out += ch; }
    return out + ')'.repeat(depth);
  }
  /* 一個選項名稱 → { style, color, size }；opt.noColor／opt.noSize：別層已經有顏色／尺寸，就不要在這層抓 */
  function parseLabel(raw, opt, vocab) {
    opt = opt || {};
    let s = fixParens(half(raw).replace(/[【】\[\]「」『』]/g, ' ').replace(/\(\(+/g, '(').replace(new RegExp(`\\((${RNG})適穿\\)`, 'g'), ' $1 ').replace(/\s+/g, ' ').trim());
    let size = '', color = '';
    if (!opt.noSize) { const m = s.match(SIZE_RE); if (m) { size = m[2].replace(/\s+/g, '').replace(/\)$/, ')'); s = (s.slice(0, m.index + m[1].length) + ' ' + s.slice(m.index + m[0].length)).replace(/\s+/g, ' ').trim(); } }
    let toks = s.split(' ').filter(Boolean);
    if (!opt.noColor) {
      // 黏在一起的字（例：磨毛保暖衣黑）：前半段在別的選項單獨出現過，後半段是顏色，就拆開
      if (vocab) toks = toks.flatMap(t => { if (COLOR_TOK.test(t)) return [t]; for (let i = 2; i < t.length; i++) { const a = t.slice(0, i), b = t.slice(i); if (vocab.has(a) && COLOR_TOK.test(b)) return [a, b]; } return [t]; });
      const i = toks.findIndex(t => COLOR_TOK.test(t));
      if (i >= 0) { const m = toks[i].match(COLOR_TOK); color = m[1] || (m[2] + (m[3] ? '(' + m[3] + ')' : '')); if (m[4] && size && /\d|腰/.test(m[4])) { size += m[4]; toks.splice(i, 1); } else if (m[4]) toks[i] = m[4]; else toks.splice(i, 1); }
    }
    const style = toks.join(' ').replace(/\(\s*\)/g, '').replace(/\s+/g, ' ').trim();
    return { style, color, size };
  }
  const styleKey = s => s.replace(/\s+/g, '').replace(/男款|男生/g, '男').replace(/女款|女生/g, '女');
  const colorKey = s => s.replace(/色(?=\(|$)/g, '');
  /* 一層選項 → 拆成最多三步；拆不乾淨回傳 null */
  function splitTier(options, opt, images) {
    const vocab = new Set(); options.forEach(o => half(o).replace(/[【】\[\]「」『』()]/g, ' ').split(/\s+/).forEach(t => t && vocab.add(t)));
    const P = options.map(o => parseLabel(o, opt, vocab));
    if (P.some(p => !p.style && !p.color && !p.size)) return null;
    const run = (sK, cK) => {
      const seen = new Set();
      for (const p of P) { const k = sK(p.style) + '|' + cK(p.color) + '|' + p.size; if (seen.has(k)) return null; seen.add(k); }
      const mk = (name, keyOf, labOf, sorter) => {
        const cnt = new Map(), first = new Map();
        P.forEach((p, i) => { const k = keyOf(p), l = labOf(p); if (!cnt.has(k)) { cnt.set(k, new Map()); first.set(k, i); } const m = cnt.get(k); m.set(l, (m.get(l) || 0) + 1); });
        let keys = [...cnt.keys()]; if (sorter) keys.sort((a, b) => sorter(a) - sorter(b) || first.get(a) - first.get(b));
        const label = k => [...cnt.get(k)].sort((a, b) => b[0].length - a[0].length || b[1] - a[1])[0][0];
        return { name, keys, options: keys.map(label), ixOf: p => keys.indexOf(keyOf(p)) };
      };
      const D = [mk('款式', p => sK(p.style), p => p.style), mk('顏色', p => cK(p.color), p => p.color), mk('尺寸', p => p.size, p => p.size, sizeRank)].filter(d => d.keys.length > 1);
      if (D.length < 2) return null;                                 // 拆完還是只有一步，沒有比較好
      if (Math.max(...D.map(d => d.keys.length)) >= options.length) return null;
      // 款式不能有的有名字、有的只剩括號備註或空白（不知道該叫什麼，就不拆）
      const st = D.find(d => d.name === '款式'); if (st && st.options.some(o => !o.replace(/\([^()]*\)/g, '').trim())) return null;
      // 同一條路上，不能有的有值、有的沒值（例如同款式有的有顏色有的沒有）
      for (let d = 0; d < D.length; d++) {
        const groups = new Map();
        P.forEach(p => { const pre = D.slice(0, d).map(x => x.ixOf(p)).join(','); if (!groups.has(pre)) groups.set(pre, new Set()); groups.get(pre).add(D[d].keys[D[d].ixOf(p)] === ''); });
        for (const g of groups.values()) if (g.size > 1) return null;
      }
      const path = P.map(p => D.map(d => d.ixOf(p)));
      // 每個選項的小圖：原本同一個選項底下的圖都一樣才放
      const imgs = D.map((d, di) => { if (!images || images.length !== options.length) return null; const arr = d.keys.map((_, oi) => { const set = new Set(path.map((pp, i) => pp[di] === oi ? images[i] : null).filter(Boolean)); return set.size === 1 ? [...set][0] : null; }); return arr.every(Boolean) ? arr : null; });
      return { dims: D.map((d, di) => ({ name: d.name, options: d.options, images: imgs[di] })), path };
    };
    return run(styleKey, colorKey) || run(x => x.replace(/\s+/g, ''), x => x);
  }
  /* 商品 → 步驟（dims）和每個規格走哪條路（paths[規格在 vs 裡的位置] = [第幾個選項, …]） */
  function build(tiers, vs) {
    tiers = (tiers || []).filter(t => t && t.options && t.options.length);
    if (!tiers.length) return { dims: [], paths: vs.map(() => []) };
    const isPure = (t, f) => t.options.every(o => { const p = parseLabel(o); return f(p); });
    const colorTier = tiers.findIndex(t => t.options.length > 1 && (t.name === '顏色' || isPure(t, p => p.color && !p.style && !p.size)));
    const sizeTier = tiers.findIndex(t => t.options.length > 1 && isPure(t, p => p.size && !p.style && !p.color));
    const dims = [], maps = [];
    tiers.forEach((t, k) => {
      let sp = null;
      if (t.options.length > SPLIT_OVER) sp = splitTier(t.options, { noColor: colorTier >= 0 && colorTier !== k, noSize: sizeTier >= 0 && sizeTier !== k }, t.images);
      if (sp) { maps.push({ at: dims.length, path: sp.path }); sp.dims.forEach(d => dims.push({ name: d.name, options: d.options.slice(), images: d.images || null, from: k })); }
      else { maps.push({ at: dims.length, path: t.options.map((_, i) => [i]) }); dims.push({ name: t.name, options: t.options.slice(), images: (t.images && t.images.length === t.options.length) ? t.images : null, note: t.note || '', from: k }); }
    });
    // 名稱撞到（例如兩個「款式」）：拆出來的那個改叫「類別」
    const used = new Set(); dims.forEach(d => { if (used.has(d.name)) d.name = d.name === '款式' ? '類別' : d.name + '２'; used.add(d.name); });
    const paths = vs.map(v => [].concat(...tiers.map((t, k) => maps[k].path[(v.ix || [])[k]] || [-1])));
    // 最後防線：每個規格都要有完整、互不重複的路
    const seen = new Set(); let ok = paths.every(p => p.length === dims.length && p.every(i => i >= 0) && !seen.has(p.join(',')) && seen.add(p.join(',')));
    if (!ok) { const d2 = tiers.map(t => ({ name: t.name, options: t.options.slice(), images: (t.images && t.images.length === t.options.length) ? t.images : null, note: t.note || '' })); return { dims: d2, paths: vs.map(v => (v.ix || []).slice(0, tiers.length)), fell: true }; }
    return { dims, paths };
  }
  root.STSPEC = { parseLabel, splitTier, build, half };
})(typeof window !== 'undefined' ? window : module.exports);
