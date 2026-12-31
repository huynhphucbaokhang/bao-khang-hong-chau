(() => {
'use strict';
const $ = s => document.querySelector(s), P = window.PHOTOS, N = P.length;
const CH = [
  [1,  '07:00', 'Cô dâu buổi sớm', 'Nắng vừa lên, Hồng Châu chờ giờ lành bên bàn thờ gia tiên và cổng hoa.'],
  [104,'07:50', 'Nhà gái sẵn sàng', 'Cả nhà quây quần cùng cô dâu, đội áo dài hồng đứng đợi trước cổng cưới.'],
  [159,'08:00', 'Nhà trai đến rước', 'Mâm quả phủ khăn đỏ, xe hoa, và chú rể cầm bó hoa đi vào hẻm nhà cô dâu.'],
  [259,'08:55', 'Lễ gia tiên', 'Trao nhẫn, thắp hương, nhận quà, và những cái ôm của hai bên gia đình.'],
  [606,'09:50', 'Lên xe hoa', 'Vài phút riêng bên phông hoa rồi hai đứa vẫy tay chào cả nhà.'],
  [664,'10:25', 'Đón khách', 'Chụp ảnh cùng họ hàng và bạn bè trước giờ vào tiệc.'],
  [785,'11:25', 'Tiệc cưới', 'Bước vào lễ đường, pháo sáng, rót rượu và cắt bánh.'],
  [921,'12:00', 'Nâng ly', 'Đi từng bàn, cụng ly với từng người.']
];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const iOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const pad = n => String(n).padStart(4, '0');
const full = n => `p/${pad(n)}.jpg`, thumb = n => `t/${pad(n)}.webp`;
const fname = n => `Bao-Khang-Hong-Chau-${pad(n)}.jpg`;
const chapOf = n => { let c = 0; while (c < 7 && CH[c + 1][0] <= n) c++; return c; };
const mb = list => { const m = list.reduce((s, n) => s + P[n - 1][3], 0) / 1024; return (m < 10 ? m.toFixed(1).replace('.', ',') : Math.round(m)) + ' MB'; };
const icon = i => `<svg aria-hidden="true"><use href="#i-${i}"/></svg>`;

/* ---------- Tim: lưu trên máy của từng người ---------- */
const KEY = 'bkhc-tim';
let fav = new Set();
const readFav = () => { try { fav = new Set((JSON.parse(localStorage.getItem(KEY)) || []).filter(n => n >= 1 && n <= N)); } catch { /* không có bộ nhớ */ } };
readFav();
const favList = () => [...fav].sort((a, b) => a - b);
function paintFav(n) {
  document.querySelectorAll(`.like[data-n="${n}"]`).forEach(b => { b.setAttribute('aria-pressed', fav.has(n)); b.setAttribute('aria-label', (fav.has(n) ? 'Bỏ tim ảnh ' : 'Thả tim ảnh ') + n); });
  if (cur === n) paintLbHeart();
  paintFavHead();
}
function paintFavHead() {
  $('#favN').textContent = fav.size;
  $('#favBtn').setAttribute('aria-label', `Ảnh đã thả tim: ${fav.size}`);
  $('#favText').textContent = fav.size ? `${fav.size} ảnh, lưu trên máy này.` : 'Chưa có ảnh nào. Bấm hình trái tim ở góc ảnh để giữ lại những ảnh bạn thích.';
  $('#favDl').hidden = !fav.size;
  $('#favDl').innerHTML = icon('down') + `Tải ${fav.size} ảnh (${mb(favList())})`;
}
function toggleFav(n, x, y, force) {
  if (fav.has(n) && !force) fav.delete(n); else { fav.add(n); burst(x, y); if (navigator.vibrate) navigator.vibrate(12); }
  try { localStorage.setItem(KEY, JSON.stringify([...fav])); } catch { toast('Trình duyệt đang chặn lưu trữ, tim sẽ mất khi đóng trang'); }
  paintFav(n);
}
const centre = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

/* ---------- Dựng album ---------- */
function tile(n) {
  const [w, h, c, , t] = P[n - 1], d = document.createElement('div');
  d.className = 'ph'; d.dataset.n = n; d.style.cssText = `--ar:${(w / h).toFixed(4)};--c:#${c}`;
  d.innerHTML = `<a href="${full(n)}" aria-label="Xem ảnh ${n}, ${CH[chapOf(n)][2]}"><img src="${thumb(n)}" alt="" loading="lazy" decoding="async"></a><span class="tick">${icon('check')}</span><button class="like" data-n="${n}" aria-pressed="${fav.has(n)}" aria-label="${fav.has(n) ? 'Bỏ' : 'Thả'} tim ảnh ${n}">${icon('heart')}</button>`;
  return d;
}
document.addEventListener('load', e => { if (e.target.tagName === 'IMG') e.target.classList.add('ok'); }, true);
const root = $('#chapters'), tiles = {};
CH.forEach(([a, time, title, text], c) => {
  const end = c < 7 ? CH[c + 1][0] : N + 1, ids = Array.from({ length: end - a }, (_, i) => a + i);
  const s = document.createElement('section');
  s.className = 'chap'; s.id = 'chuong-' + (c + 1);
  s.innerHTML = `<header><time>${time}</time><div><h2>${title}</h2><p>${text}</p></div><button class="dl" aria-label="Tải ${ids.length} ảnh của chặng ${title}">${icon('down')}${ids.length} ảnh (${mb(ids)})</button></header>`;
  const g = document.createElement('div'); g.className = 'grid';
  ids.forEach(n => g.append(tiles[n] = tile(n)));
  s.append(g); root.append(s);
  s.querySelector('.dl').onclick = () => zipDown(ids, `Bao-Khang-Hong-Chau-${c + 1}`);
  $('#hours').insertAdjacentHTML('beforeend', `<a href="#${s.id}"><b>${time}</b>${title}</a>`);
});
const strip = $('#strip');
window.HIGHLIGHTS.forEach(n => strip.append(tile(n)));
document.querySelectorAll('.ph img').forEach(i => { if (i.complete && i.naturalWidth) i.classList.add('ok'); });
$('#pkPrev').onclick = () => strip.scrollBy({ left: -innerWidth * .7, behavior: 'smooth' });
$('#pkNext').onclick = () => strip.scrollBy({ left: innerWidth * .7, behavior: 'smooth' });

let selecting = false; const picked = new Set();
document.addEventListener('click', e => {
  const like = e.target.closest('.like');
  if (like) { const [x, y] = centre(like); toggleFav(+like.dataset.n, x, y); return; }
  const a = e.target.closest('.ph a');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  const el = a.parentElement, n = +el.dataset.n, inStrip = el.parentElement === strip;
  if (selecting && !inStrip) { picked.has(n) ? picked.delete(n) : picked.add(n); el.classList.toggle('sel', picked.has(n)); a.setAttribute('aria-pressed', picked.has(n)); paintSel(); return; }
  openLb(n, inStrip ? window.HIGHLIGHTS : favMode ? favList() : null, el);
});

/* ---------- Thanh giờ ---------- */
const links = [...$('#hours').children], secs = [...root.children];
let on = -1, tick = false;
function spy() {
  tick = false;
  if (!calm && scrollY < innerHeight) { const i = $('.hero-photo img'); i.style.transform = `translateY(${scrollY * .18}px)`; $('.hero-text').style.transform = `translateY(${scrollY * .35}px)`; }
  let k = -1; secs.forEach((s, i) => { if (!s.hidden && s.getBoundingClientRect().top < innerHeight * .4) k = i; });
  if (k !== on) {
    if (links[on]) { links[on].classList.remove('on'); links[on].removeAttribute('aria-current'); }
    on = k; const l = links[k];
    if (l) { l.classList.add('on'); l.setAttribute('aria-current', 'true'); $('#hours').scrollTo({ left: l.offsetLeft - $('#hours').offsetLeft - 60, behavior: calm ? 'auto' : 'smooth' }); }
  }
}
addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(spy); } }, { passive: true });

/* ---------- Xem riêng ảnh đã thả tim ---------- */
let favMode = false;
function setFavMode(v, target) {
  favMode = v;
  $('#favBtn').setAttribute('aria-pressed', v); $('#favHead').hidden = !v;
  secs.forEach((s, c) => {
    let any = false;
    for (const el of s.querySelector('.grid').children) { const h = v && !fav.has(+el.dataset.n); el.hidden = h; if (!h) any = true; }
    s.hidden = !any; links[c].hidden = !any; s.querySelector('.dl').hidden = v;
  });
  (target || $('#album')).scrollIntoView({ behavior: 'auto' }); spy();
}
$('#favBtn').onclick = () => setFavMode(!favMode);
$('#favBack').onclick = () => setFavMode(false);
$('#favDl').onclick = () => zipDown(favList(), 'Bao-Khang-Hong-Chau-da-tha-tim');
paintFavHead();
addEventListener('storage', e => { if (e.key === KEY) { const old = fav; readFav(); new Set([...old, ...fav]).forEach(paintFav); } });

/* ---------- Chọn nhiều ảnh ---------- */
function paintSel() {
  const k = picked.size; $('#selText').textContent = k ? `${k} ảnh, ${mb([...picked])}` : 'Chạm vào ảnh để chọn'; $('#selDl').disabled = !k;
}
function setSel(v) {
  selecting = v; document.body.classList.toggle('selecting', v); $('#selbar').hidden = !v; $('#selBtn').setAttribute('aria-pressed', v); $('#selBtn').setAttribute('aria-label', v ? 'Hủy chọn ảnh' : 'Chọn ảnh');
  if (!v) { picked.forEach(n => { tiles[n].classList.remove('sel'); tiles[n].querySelector('a').removeAttribute('aria-pressed'); }); picked.clear(); }
  paintSel();
}
$('#selBtn').onclick = () => setSel(!selecting);
$('#selX').onclick = () => setSel(false);
$('#selDl').onclick = async () => { const l = [...picked].sort((a, b) => a - b); if (await (l.length === 1 ? saveOne(l[0]) : zipDown(l, 'Bao-Khang-Hong-Chau-anh-chon'))) setSel(false); };
setSel(false);

/* ---------- Tải về ---------- */
function saveBlob(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
async function getPhoto(n, signal) { const r = await fetch(full(n), { signal }); if (!r.ok) throw new Error(r.status); return r.blob(); }
async function saveOne(n) {
  try {
    const b = await getPhoto(n), f = new File([b], fname(n), { type: 'image/jpeg' });
    if (iOS && navigator.canShare && navigator.canShare({ files: [f] })) {
      try { await navigator.share({ files: [f] }); return true; } catch (e) { if (e.name === 'AbortError') return false; }
    }
    saveBlob(b, fname(n)); toast('Đã tải ảnh về máy'); return true;
  } catch { toast('Chưa tải được ảnh. Kiểm tra mạng rồi bấm Tải về lần nữa.'); return false; }
}
const CRC = new Uint32Array(256).map((_, i) => { for (let k = 0; k < 8; k++) i = i & 1 ? 0xEDB88320 ^ (i >>> 1) : i >>> 1; return i; });
const crc32 = u => { let c = -1; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
function zipHead(name, crc, size, off) { // off === undefined: đầu mục; ngược lại: mục lục
  const nb = new TextEncoder().encode(name), c = off !== undefined, b = new DataView(new ArrayBuffer(c ? 46 : 30)); let p = 0;
  const u2 = v => { b.setUint16(p, v, true); p += 2; }, u4 = v => { b.setUint32(p, v, true); p += 4; };
  u4(c ? 0x02014b50 : 0x04034b50); if (c) u2(20); u2(20); u2(0); u2(0); u2(0x6000); u2((46 << 9) | (12 << 5) | 24); u4(crc); u4(size); u4(size); u2(nb.length); u2(0);
  if (c) { u2(0); u2(0); u2(0); u4(0); u4(off); }
  return [b.buffer, nb];
}
let job = null;
async function zipDown(list, name) {
  if (job) { toast('Đang tải một nhóm ảnh rồi, bạn đợi xong nhé'); return false; }
  job = new AbortController(); const { signal } = job; const got = new Array(list.length); let done = 0, next = 0;
  $('#job').hidden = false; $('#selbar').hidden = true;
  const show = () => { $('#jobText').textContent = `Đang gom ${done}/${list.length} ảnh`; $('#jobBar').style.width = done / list.length * 100 + '%'; };
  show();
  try {
    await Promise.all(Array.from({ length: 5 }, async () => {
      while (next < list.length) {
        const i = next++; let b;
        for (let k = 0; ; k++) { try { b = await getPhoto(list[i], signal); break; } catch (e) { if (signal.aborted || k > 1) throw e; await new Promise(r => setTimeout(r, 600)); } }
        got[i] = [b, crc32(new Uint8Array(await b.arrayBuffer()))]; done++; show();
      }
    }));
    const body = [], dir = []; let off = 0, dl = 0;
    got.forEach(([b, crc], i) => { const f = fname(list[i]), h = zipHead(f, crc, b.size), d = zipHead(f, crc, b.size, off); body.push(...h, b); dir.push(...d); off += 30 + f.length + b.size; dl += 46 + f.length; });
    const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, list.length, true); e.setUint16(10, list.length, true); e.setUint32(12, dl, true); e.setUint32(16, off, true);
    saveBlob(new Blob([...body, ...dir, e.buffer], { type: 'application/zip' }), name + '.zip');
    toast(`Đã tải ${list.length} ảnh trong một tệp zip`); return true;
  } catch { const stop = signal.aborted; job.abort(); toast(stop ? 'Đã dừng tải' : 'Mạng bị ngắt giữa chừng. Bấm tải lần nữa để thử lại.'); return false; }
  finally { job = null; $('#job').hidden = true; $('#selbar').hidden = !selecting; }
}
$('#jobX').onclick = () => job && job.abort();

/* ---------- Chia sẻ, thông báo ---------- */
async function share(url, title) {
  if (navigator.share) { try { await navigator.share({ title, url }); } catch { /* người xem tự đóng */ } return; }
  try { await navigator.clipboard.writeText(url); toast('Đã chép link, bạn dán vào Zalo hoặc Messenger nhé'); } catch { prompt('Chép link này:', url); }
}
const base = () => location.href.split('#')[0];
$('#shareSite').onclick = () => share(base(), 'Album cưới Bảo Khang & Hồng Châu');
let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3200); }

/* ---------- Xem ảnh lớn ---------- */
const lb = $('#lb'), track = $('#track');
let cur = 0, list = null, pushed = false, back = null, busy = false;
let z = 1, zx = 0, zy = 0;
const seq = () => list || null;
const step = (n, d) => { const l = seq(); if (!l) return (n - 1 + d + N) % N + 1; const i = l.indexOf(n); return l[((i < 0 ? 0 : i) + d + l.length) % l.length]; };
const fit = n => { const [w, h] = P[n - 1], r = w / h, W = innerWidth, H = innerHeight, m = W < 700 ? [0, 120] : [24, 132]; const mw = W - m[0], mh = H - m[1]; return mw / mh > r ? [mh * r, mh] : [mw, mw / r]; };
function fill(fig, n, now) {
  if (+fig.dataset.n !== n || !fig.firstChild) {
    fig.dataset.n = n; fig.innerHTML = '';
    const d = document.createElement('div'); d.className = 'pic'; d.style.background = `#${P[n - 1][2]} url(${thumb(n)}) center/100% 100%`;
    const im = new Image(); im.alt = `Ảnh ${n}, ${CH[chapOf(n)][2]}`; im.draggable = false; if (now) im.fetchPriority = 'high'; im.src = full(n);
    d.append(im); fig.append(d);
  }
  const [w, h] = fit(n), s = fig.firstChild.style; s.width = w + 'px'; s.height = h + 'px'; s.transform = '';
}
const pic = () => track.children[1].firstChild;
function render() {
  z = 1; zx = zy = 0; track.style.transform = '';
  const f = track.children; fill(f[1], cur, true); fill(f[0], step(cur, -1)); fill(f[2], step(cur, 1));
  const l = seq(), i = l ? l.indexOf(cur) + 1 : cur;
  $('#lbInfo').innerHTML = `<b>${i}/${l ? l.length : N}</b>${CH[chapOf(cur)][2]}, ${P[cur - 1][4]}`;
  paintLbHeart();
}
function paintLbHeart() { const h = $('#lbHeart'), v = fav.has(cur); h.setAttribute('aria-pressed', v); h.lastChild.textContent = v ? 'Đã thả tim' : 'Thả tim'; }
function openLb(n, l, el) {
  list = l && l.length ? [...l] : null; cur = n; back = document.activeElement; lb.hidden = false; document.body.classList.add('lock');
  [...document.body.children].forEach(c => { if (['MAIN', 'HEADER', 'FOOTER'].includes(c.tagName)) c.inert = true; });
  render(); history.pushState({ lb: 1 }, '', '#anh-' + pad(n)); pushed = true; $('#lbX').focus({ preventScroll: true });
  if (el && !calm) {
    const a = el.getBoundingClientRect(), b = pic().getBoundingClientRect();
    pic().animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width})` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
    lb.animate([{ backgroundColor: 'transparent' }, {}], 300);
  }
}
function closeLb() {
  if (lb.hidden) return; play(false);
  const n = cur, el = tiles[n], p = pic(), a0 = p.getBoundingClientRect();
  const fin = () => { lb.hidden = true; for (const f of track.children) { f.innerHTML = ''; f.dataset.n = ''; } };
  document.body.classList.remove('lock'); [...document.body.children].forEach(c => c.inert = false); cur = 0;
  if (favMode) setFavModeKeep();
  if (el && !el.hidden && !(list && list.length === window.HIGHLIGHTS.length && strip.getBoundingClientRect().bottom > 0)) {
    const r = el.getBoundingClientRect(); if (r.bottom < 80 || r.top > innerHeight - 40) el.scrollIntoView({ block: 'center', behavior: 'instant' });
    const b = el.getBoundingClientRect();
    if (!calm) { track.style.transform = ''; p.style.transform = '';
      const c = p.getBoundingClientRect(), k = r => `translate(${r.left + r.width / 2 - c.left - c.width / 2}px,${r.top + r.height / 2 - c.top - c.height / 2}px) scale(${r.width / c.width})`;
      lb.animate([{}, { backgroundColor: 'transparent' }], { duration: 300, fill: 'none' });
      p.animate([{ transform: k(a0) }, { transform: k(b) }], { duration: 300, easing: 'cubic-bezier(.3,.7,.2,1)' }).onfinish = fin;
    } else fin();
  } else fin();
  if (back && back.isConnected) back.focus({ preventScroll: true });
}
function setFavModeKeep() { const y = scrollY; for (const n in tiles) if (!tiles[n].hidden && !fav.has(+n)) tiles[n].hidden = true; secs.forEach((s, c) => { s.hidden = links[c].hidden = ![...s.querySelector('.grid').children].some(e => !e.hidden); }); scrollTo(0, y); }
const askClose = () => { if (pushed) { pushed = false; history.back(); } else { history.replaceState(null, '', base()); closeLb(); } };
addEventListener('popstate', () => { const m = hashN(); if (m) { if (lb.hidden) direct(m); } else { pushed = false; closeLb(); } });
const hashN = () => { const m = /^#anh-(\d{4})$/.exec(location.hash); return m && +m[1] >= 1 && +m[1] <= N ? +m[1] : 0; };
function direct(n) { history.replaceState(null, '', base()); openLb(n, null, null); }

function go(d, fade) {
  if (busy || lb.hidden) return; busy = true;
  const end = () => {
    cur = step(cur, d); const f = track.children;
    if (d > 0) track.append(f[0]); else track.prepend(f[2]);
    render(); history.replaceState({ lb: 1 }, '', '#anh-' + pad(cur)); busy = false; if (playing) arm();
  };
  if (calm) return end();
  if (fade) { track.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: 'forwards' }).onfinish = e => { end(); e.target.cancel(); track.animate([{ opacity: 0 }, { opacity: 1 }], 600); }; return; }
  const from = track.style.transform || 'translateX(0)';
  track.animate([{ transform: from }, { transform: `translateX(${-d * 104}%)` }], { duration: 300, easing: 'cubic-bezier(.2,.7,.2,1)' }).onfinish = end;
}
$('#lbPrev').onclick = () => go(-1); $('#lbNext').onclick = () => go(1); $('#lbX').onclick = askClose;
$('#lbHeart').onclick = e => { const [x, y] = centre(e.currentTarget.firstElementChild); toggleFav(cur, x, y); };
$('#lbDl').onclick = () => saveOne(cur);
$('#lbShare').onclick = () => share(base() + '#anh-' + pad(cur), 'Ảnh cưới Bảo Khang & Hồng Châu');
addEventListener('resize', () => { if (!lb.hidden) render(); });
addEventListener('keydown', e => {
  if (lb.hidden) { if (e.key === 'Escape' && selecting) setSel(false); return; }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (k === 'arrowright') go(1); else if (k === 'arrowleft') go(-1); else if (k === 'escape') askClose();
  else if (k === 'h') toggleFav(cur, innerWidth / 2, innerHeight / 2); else if (k === 'd') saveOne(cur);
  else if (k === ' ' && !e.target.closest('button')) { e.preventDefault(); play(!playing); }
  else if (k === 'tab') { const b = [...lb.querySelectorAll('button')].filter(x => x.offsetParent), i = b.indexOf(document.activeElement); e.preventDefault(); b[(i + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus(); }
});

/* Cử chỉ: vuốt ngang, kéo xuống để đóng, chụm để phóng to, chạm hai lần để thả tim */
const pts = new Map(); let g = null, lastTap = 0, tapT;
const applyZ = () => { const p = pic(), mx = Math.max(0, (p.offsetWidth * z - innerWidth) / 2 + 20), my = Math.max(0, (p.offsetHeight * z - innerHeight) / 2 + 20); zx = Math.max(-mx, Math.min(mx, zx)); zy = Math.max(-my, Math.min(my, zy)); p.style.transform = z > 1 ? `translate(${zx}px,${zy}px) scale(${z})` : ''; };
function zoomAt(x, y, k) { const nz = Math.max(1, Math.min(5, k)), cx = x - innerWidth / 2, cy = y - innerHeight / 2; zx = cx - (cx - zx) * nz / z; zy = cy - (cy - zy) * nz / z; z = nz; if (z === 1) zx = zy = 0; applyZ(); }
track.addEventListener('pointerdown', e => {
  if (busy || (e.pointerType === 'mouse' && e.button)) return; if (playing) return wake();
  try { track.setPointerCapture(e.pointerId); } catch { /* bỏ qua */ }
  pts.set(e.pointerId, [e.clientX, e.clientY]);
  if (pts.size === 1) g = { x: e.clientX, y: e.clientY, zx, zy, t: Date.now(), m: '' };
  else if (pts.size === 2) { const [a, b] = [...pts.values()]; g = { m: 'pinch', d: Math.hypot(a[0] - b[0], a[1] - b[1]), z }; track.style.transform = ''; }
});
track.addEventListener('pointermove', e => {
  if (!g || !pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
  if (g.m === 'pinch') { if (pts.size < 2) return; const [a, b] = [...pts.values()]; zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, g.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / g.d); return; }
  const dx = e.clientX - g.x, dy = e.clientY - g.y;
  if (!g.m && Math.hypot(dx, dy) > 8) g.m = z > 1 ? 'pan' : Math.abs(dx) > Math.abs(dy) ? 'x' : dy > 0 ? 'y' : 'none';
  if (g.m === 'pan') { zx = g.zx + dx; zy = g.zy + dy; applyZ(); }
  else if (g.m === 'x') track.style.transform = `translateX(${dx}px)`;
  else if (g.m === 'y') { track.style.transform = `translateY(${Math.max(0, dy)}px) scale(${1 - Math.min(.25, Math.max(0, dy) / 1600)})`; }
});
const settle = () => { const f = track.style.transform; track.style.transform = ''; if (f && !calm) track.animate([{ transform: f }, { transform: 'none' }], { duration: 250, easing: 'ease-out' }); };
function up(e) {
  if (!pts.delete(e.pointerId) || !g) return;
  if (g.m === 'pinch') { if (!pts.size) { if (z < 1.05) { z = 1; applyZ(); } g = null; } return; }
  const dx = e.clientX - g.x, dy = e.clientY - g.y, v = Math.abs(dx) / (Date.now() - g.t), m = g.m; g = null;
  if (e.type === 'pointercancel') return settle();
  if (m === 'x') { if (Math.abs(dx) > innerWidth * .22 || (v > .4 && Math.abs(dx) > 30)) go(dx < 0 ? 1 : -1); else settle(); }
  else if (m === 'y') { if (dy > 110) askClose(); else settle(); }
  else if (!m) {
    const t = Date.now(), { clientX: x, clientY: y } = e;
    if (e.pointerType === 'mouse') { if (!e.target.closest('.pic')) return askClose(); clearTimeout(tapT); if (t - lastTap < 300) { lastTap = 0; toggleFav(cur, x, y, true); } else { lastTap = t; tapT = setTimeout(() => zoomAt(x, y, z > 1 ? 1 : 2.4), 300); } }
    else if (t - lastTap < 320) { lastTap = 0; if (z > 1) { z = 1; zx = zy = 0; applyZ(); } else toggleFav(cur, x, y, true); } else lastTap = t;
  }
}
track.addEventListener('pointerup', up); track.addEventListener('pointercancel', up);
lb.addEventListener('wheel', e => { e.preventDefault(); if (!playing && !busy) zoomAt(e.clientX, e.clientY, z * Math.exp(-e.deltaY * .003)); }, { passive: false });

/* ---------- Trình chiếu ---------- */
let playing = false, pt, wt, lock = null;
function arm() { clearTimeout(pt); const im = pic().querySelector('img'), s = () => { pt = setTimeout(() => playing && go(1, true), 4500); }; im.complete ? s() : (im.onload = im.onerror = s); }
function wake() { lb.classList.add('wake'); clearTimeout(wt); wt = setTimeout(() => lb.classList.remove('wake'), 2500); }
async function play(v) {
  if (v === playing) return; playing = v; lb.classList.toggle('show', v); clearTimeout(pt);
  $('#lbPlay use').setAttribute('href', v ? '#i-pause' : '#i-play'); $('#lbPlay').setAttribute('aria-label', v ? 'Dừng trình chiếu' : 'Trình chiếu');
  if (v) { z = 1; zx = zy = 0; applyZ(); wake(); arm(); try { lock = await navigator.wakeLock.request('screen'); if (!playing) { lock.release(); lock = null; } } catch { /* không hỗ trợ */ } }
  else { if (lock) { lock.release().catch(() => {}); lock = null; } if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
}
lb.addEventListener('pointermove', () => playing && wake());
$('#lbPlay').onclick = () => play(!playing);
$('#playAll').onclick = () => { openLb(window.HIGHLIGHTS[0], window.HIGHLIGHTS); if (lb.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); play(true); };
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && playing) play(false); });

/* ---------- Cánh hoa ---------- */
const cv = $('#petals'), cx = cv.getContext('2d'); let W, H, dpr, ps = [], raf = 0, last = 0, seen = new Set();
const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; };
size(); addEventListener('resize', size);
const HUES = [['#fbd7e4', '#ee8fb2'], ['#ffeaf1', '#f5b3ca'], ['#fff0a8', '#f3bf26'], ['#ffffff', '#e7dcf0']];
const sprites = HUES.map(([a, b]) => { const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), gr = q.createLinearGradient(32, 4, 32, 60); gr.addColorStop(0, a); gr.addColorStop(1, b); q.fillStyle = gr; q.beginPath(); q.moveTo(32, 61); q.bezierCurveTo(4, 44, 6, 10, 25, 5); q.quadraticCurveTo(31, 5, 32, 11); q.quadraticCurveTo(33, 5, 39, 5); q.bezierCurveTo(58, 10, 60, 44, 32, 61); q.fill(); q.strokeStyle = b + '88'; q.lineWidth = 1.2; q.beginPath(); q.moveTo(32, 56); q.quadraticCurveTo(30, 34, 32, 18); q.stroke(); return c; });
const R = (a, b) => a + Math.random() * (b - a);
const petal = (x, y, vx, vy, life) => ({ x, y, vx, vy, life, age: 0, s: R(11, 24), r: R(0, 6.3), vr: R(-1.6, 1.6), f: R(0, 6.3), vf: R(1.2, 3), k: Math.random() * 4 | 0 });
function burst(x, y) { if (calm) return; for (let i = 0; i < 18; i++) { const a = R(-Math.PI, 0) , v = R(120, 420); ps.push(petal(x, y, Math.cos(a) * v, Math.sin(a) * v - 60, R(1.3, 2.3))); } run(); }
let mx = -1e3, my = -1e3, wind = 0;
addEventListener('pointermove', e => { wind = Math.max(-1, Math.min(1, (e.clientX - mx) / 40)); mx = e.clientX; my = e.clientY; }, { passive: true });
function frame(t) {
  const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
  const amb = seen.size && lb.hidden, want = W < 700 ? 16 : 34;
  if (amb && ps.length < want && Math.random() < dt * 5) ps.push(petal(R(-60, W), -30, R(8, 45), R(35, 80), 0));
  ps = ps.filter(p => {
    p.age += dt; p.r += p.vr * dt; p.f += p.vf * dt;
    if (p.life) { p.vy += 420 * dt; p.vx *= 1 - 1.6 * dt; p.vy *= 1 - 1.4 * dt; }
    else { const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy); if (d < 130) { p.x += (wind * 160 + dx) * dt * (1 - d / 130) * 3; p.y += dy * dt * (1 - d / 130) * 2; } p.x += Math.sin(p.f) * 18 * dt; }
    p.x += p.vx * dt; p.y += p.vy * dt;
    cx.globalAlpha = p.life ? Math.max(0, Math.min(1, (p.life - p.age) * 2)) : Math.min(1, p.age * 2) * (amb ? .92 : Math.max(0, (p.out = (p.out ?? .92) - dt * 1.5)));
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.scale(.35 + .65 * Math.abs(Math.cos(p.f)), 1); cx.drawImage(sprites[p.k], -p.s / 2, -p.s / 2, p.s, p.s); cx.restore();
    if (amb) p.out = undefined;
    return p.y < H + 40 && p.x < W + 60 && (p.life ? p.age < p.life : p.out === undefined || p.out > 0);
  });
  wind *= 1 - 2 * dt;
  raf = ps.length || amb ? requestAnimationFrame(frame) : 0; if (!raf) cx.clearRect(0, 0, W, H);
}
function run() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
if (!calm) { const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); if (seen.size) run(); }, { threshold: .15 }); io.observe($('.hero')); io.observe($('.bye')); }

if (hashN()) direct(hashN());
spy();
})();
