/* Nhạc nền. Thử phát ngay khi mở trang; nếu trình duyệt chặn tiếng thì phát ở lần chạm đầu tiên. */
(() => {
'use strict';
const KEY = 'bkhc-nhac', VOL = .45;
const disc = document.getElementById('disc'), songs = [...document.querySelectorAll('#songs button')], toastEl = document.getElementById('toast');
const title = i => songs[i].firstElementChild.textContent, artist = i => songs[i].lastElementChild.textContent;
const saved = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const save = v => { try { localStorage.setItem(KEY, v); } catch { /* bỏ qua */ } };
const au = new Audio(); au.preload = 'auto';
let k = 0, wanted = saved() !== 'off', armed = false, greeted = false, fails = 0, fade;

function say(m) { toastEl.textContent = m; toastEl.classList.add('on'); setTimeout(() => toastEl.classList.remove('on'), 3200); }
function pick(i) { k = (i + songs.length) % songs.length; au.src = songs[k].dataset.src; }
function fadeTo(v, done) { clearInterval(fade); fade = setInterval(() => { const d = v - au.volume; if (Math.abs(d) < .03) { au.volume = v; clearInterval(fade); if (done) done(); } else au.volume += Math.sign(d) * .025; }, 60); }
function start() {
  if (au.paused) au.volume = 0; fadeTo(VOL);
  return au.play().then(() => { disarm(); return true; }, e => { if (e.name === 'NotAllowedError' && wanted) arm(); return false; });
}
function stop() { fadeTo(0, () => au.pause()); /* iPhone không cho chỉnh âm lượng */ setTimeout(() => { if (!wanted) au.pause(); }, 900); }

const EV = ['touchend', 'click', 'keydown'];
const first = e => { if (e.target.closest && e.target.closest('#disc,#songs')) return; const g = document.body.classList.contains('gate'); if (g && e.type === 'touchend') return; /* đợi click, tránh chạm xuyên sang nút bên dưới */ openUp(); if (wanted && au.paused) start(); };
function arm() { if (!armed) { armed = true; EV.forEach(t => document.addEventListener(t, first, { capture: true, passive: true })); } }
function disarm() { if (armed) { armed = false; EV.forEach(t => document.removeEventListener(t, first, { capture: true })); } }

/* Bị chặn tiếng ngay khi mở trang: hiện nút "Mở album", chạm là vào trang cùng nhạc */
const body = document.body;
function gate() { if (scrollY < innerHeight * .3 && !body.classList.contains('lock')) { body.classList.add('gate'); } }
function openUp() { if (body.classList.contains('gate')) { body.classList.remove('gate'); body.classList.add('opened'); } }

function paint() {
  const on = !au.paused && wanted;
  disc.setAttribute('aria-pressed', on); disc.title = on ? `Tắt nhạc (đang phát ${title(k)})` : 'Bật nhạc'; disc.setAttribute('aria-label', disc.title);
  songs.forEach((b, i) => { const c = on && i === k; b.classList.toggle('on', c); if (c) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
}
au.addEventListener('playing', () => {
  fails = 0; paint();
  if (!greeted) { greeted = true; say(`Đang phát: ${title(k)}, ${artist(k)}`); }
  if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: title(k), artist: artist(k), album: 'Album cưới Bảo Khang & Hồng Châu', artwork: [{ src: 'og2.jpg', sizes: '1200x630', type: 'image/jpeg' }] });
});
au.addEventListener('pause', paint);
const next = d => { pick(k + d); if (wanted) start(); };
au.addEventListener('ended', () => next(1));
au.addEventListener('error', () => { if (++fails < songs.length && wanted && !au.paused) next(1); else paint(); });
if ('mediaSession' in navigator) {
  const on = (a, f) => { try { navigator.mediaSession.setActionHandler(a, f); } catch { /* không hỗ trợ */ } };
  on('nexttrack', () => next(1)); on('previoustrack', () => next(-1));
  on('play', () => { wanted = true; save('on'); start(); }); on('pause', () => { wanted = false; save('off'); au.pause(); });
}

const failed = ok => { if (!ok) say('Chưa phát được nhạc. Kiểm tra mạng rồi bấm lại.'); };
disc.onclick = () => { if (!au.paused && wanted) { wanted = false; save('off'); disarm(); stop(); paint(); } else { wanted = true; save('on'); if (au.error) pick(k); start().then(failed); } };
songs.forEach((b, i) => b.onclick = () => { wanted = true; save('on'); if (i !== k || au.error) pick(i); else if (!au.paused) au.currentTime = 0; start().then(failed); });

disc.hidden = false; if (wanted) arm();
pick(0); paint();
if (wanted) start().then(ok => { if (!ok && armed) gate(); });
})();
