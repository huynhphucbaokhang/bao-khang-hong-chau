/* Nhạc nền bằng trình phát YouTube chính thức. Thử tự phát ngay; nếu trình duyệt chặn thì phát ở lần chạm đầu tiên. */
(() => {
'use strict';
const ID = 'b8H_llTOxoI', KEY = 'bkhc-nhac', VOL = 45;
const disc = document.getElementById('disc'), songs = [...document.querySelectorAll('#songs button')], toastEl = document.getElementById('toast');
const saved = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const save = v => { try { localStorage.setItem(KEY, v); } catch { /* bỏ qua */ } };
let yt = null, ready = false, playing = false, wanted = saved() !== 'off', armed = false, greeted = false, fade, clock, check;

const EV = ['pointerup', 'touchend', 'click', 'keydown'];
const first = e => { if (e.target.closest && e.target.closest('#disc,#songs')) return; if (wanted && ready && !playing) start(); };
function arm() { if (!armed) { armed = true; EV.forEach(t => document.addEventListener(t, first, { capture: true, passive: true })); } }
function disarm() { if (armed) { armed = false; EV.forEach(t => document.removeEventListener(t, first, { capture: true })); } }

function start(t) {
  yt.unMute(); if (t !== undefined) yt.seekTo(t, true); yt.playVideo();
}
function fadeIn() { clearInterval(fade); let v = 0; yt.setVolume(0); fade = setInterval(() => { v += 3; yt.setVolume(Math.min(v, VOL)); if (v >= VOL) clearInterval(fade); }, 120); }
function song() { const t = yt.getCurrentTime ? yt.getCurrentTime() : 0; let k = 0; songs.forEach((b, i) => { if (+b.dataset.t <= t + .5) k = i; }); return k; }
function paint() {
  disc.setAttribute('aria-pressed', playing);
  const k = playing ? song() : -1, name = k < 0 ? '' : songs[k].firstChild.textContent;
  songs.forEach((b, i) => { b.classList.toggle('on', i === k); if (i === k) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  const l = playing ? `Tắt nhạc (đang phát ${name})` : 'Bật nhạc'; disc.setAttribute('aria-label', l); disc.title = l;
  return name;
}
function state(e) {
  const was = playing;
  if (e.data === 1) playing = true; else if (e.data === 2 || e.data === 0 || e.data === 5) playing = false; else return;
  clearInterval(clock); if (playing) { clearTimeout(check); disarm(); clock = setInterval(paint, 1000); if (!was) fadeIn(); }
  const name = paint();
  if (playing && !greeted && toastEl) { greeted = true; toastEl.textContent = `Đang phát: ${name}, Vũ Thịnh`; toastEl.classList.add('on'); setTimeout(() => toastEl.classList.remove('on'), 3200); }
}
function broken() { disc.hidden = true; disarm(); }
/* Có máy chỉ cho phát khi chạm thẳng vào trình phát: đưa người xem tới đó */
function verify() { clearTimeout(check); check = setTimeout(() => { if (!playing && wanted && !document.body.classList.contains('lock')) document.getElementById('nhac').scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 3500); }

disc.onclick = () => { if (!ready) return; if (playing) { wanted = false; save('off'); disarm(); clearInterval(fade); yt.pauseVideo(); } else { wanted = true; save('on'); start(); verify(); } };
songs.forEach(b => b.onclick = () => { if (!ready) return; wanted = true; save('on'); start(+b.dataset.t); verify(); });

window.onYouTubeIframeAPIReady = () => {
  yt = new YT.Player('yt', {
    videoId: ID, host: 'https://www.youtube-nocookie.com', width: '100%', height: '100%',
    playerVars: { autoplay: 0, controls: 1, loop: 1, playlist: ID, playsinline: 1, rel: 0, origin: location.origin },
    events: { onReady() { ready = true; disc.hidden = false; const f = yt.getIframe(); f.title = 'Trình phát nhạc cưới của Vũ Thịnh'; if (wanted) { arm(); start(); } }, onStateChange: state, onError: broken }
  });
};
const load = () => { const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = broken; document.head.append(s); };
document.readyState === 'complete' ? load() : addEventListener('load', load);
})();
