/* =====================================================================
   TRÌNH PHÁT NHẠC NỀN BẢO TÀNG (index.html)
   - Dùng chung kho nhạc window.MUSEUM_DATA.musicTracks với trang VR 3D
   - Tự động phát khi vào web (kèm fallback mở khóa âm thanh ở cú chạm đầu tiên)
   - Tự động tạm dừng nhạc nền khi người dùng bấm phát video tư liệu
   - Lưu trạng thái bài đang chọn & âm lượng trong localStorage
   ===================================================================== */

(function () {
  const TRACKS = (window.MUSEUM_DATA && window.MUSEUM_DATA.musicTracks) || [];
  if (!TRACKS.length) return;

  const STORAGE_KEY = 'csdt_music_state_v1';
  const saved = (() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {}; } catch (_) { return {}; }
  })();

  let trackIndex = Number.isInteger(saved.trackIndex) && saved.trackIndex >= 0 && saved.trackIndex < TRACKS.length
    ? saved.trackIndex : 0;
  let volume = typeof saved.volume === 'number' && saved.volume >= 0 && saved.volume <= 1 ? saved.volume : 0.34;
  let userPaused = Boolean(saved.userPaused);
  let pausedByVideo = false;
  let panelOpen = false;
  let unlockArmed = false;

  const audio = new Audio();
  audio.preload = 'metadata';
  audio.volume = volume;
  audio.src = TRACKS[trackIndex].src;

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ trackIndex, volume, userPaused }));
    } catch (_) {}
  }

  function fmtTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // Tạo UI nhỏ gọn ở góc trái dưới (không đè AI btn bên phải & Mobile Dock bên dưới)
  const root = document.createElement('div');
  root.id = 'museumMusicWidget';
  root.className = 'no-print';
  root.innerHTML = `
    <div id="museumMusicPanel" class="music-panel hidden" role="dialog" aria-label="Bảng chọn nhạc nền Bảo tàng">
      <div class="music-panel-head">
        <div class="min-w-0">
          <span class="music-badge">Âm nhạc truyền thống CAND</span>
          <p id="mmNowTitle" class="music-now-title truncate"></p>
          <p id="mmNowArtist" class="music-now-artist truncate"></p>
        </div>
        <button id="mmCloseBtn" type="button" class="music-icon-x" aria-label="Thu gọn bảng nhạc">✕</button>
      </div>

      <div class="music-progress-wrap">
        <input id="mmSeek" type="range" min="0" max="100" value="0" aria-label="Tua bài hát" class="music-range" />
        <div class="music-time-row">
          <span id="mmCurTime">0:00</span>
          <span id="mmDurTime">0:00</span>
        </div>
      </div>

      <div class="music-controls">
        <button id="mmPrevBtn" type="button" class="music-ctrl-btn" title="Bài trước" aria-label="Bài trước">⏮</button>
        <button id="mmPlayBtn" type="button" class="music-ctrl-btn is-play" title="Phát / Tạm dừng" aria-label="Phát hoặc tạm dừng">▶</button>
        <button id="mmNextBtn" type="button" class="music-ctrl-btn" title="Bài tiếp theo" aria-label="Bài tiếp theo">⏭</button>
        <div class="music-vol-wrap">
          <span aria-hidden="true" class="text-xs">🔈</span>
          <input id="mmVol" type="range" min="0" max="1" step="0.02" value="${volume}" aria-label="Âm lượng nhạc nền" class="music-range" />
        </div>
      </div>

      <ul id="mmTrackList" class="music-track-list"></ul>
      <p id="mmAutoHint" class="music-hint hidden">Chạm bất kỳ đâu hoặc bấm ▶ để bật nhạc nền tự động.</p>
    </div>

    <button id="mmTogglePill" type="button" class="music-fab" aria-expanded="false" aria-label="Bật/tắt bảng chọn nhạc nền">
      <span class="music-eq" aria-hidden="true"><span></span><span></span><span></span></span>
      <span class="music-fab-label" id="mmFabLabel">Nhạc nền</span>
    </button>
  `;
  document.body.appendChild(root);

  const panel = document.getElementById('museumMusicPanel');
  const pill = document.getElementById('mmTogglePill');
  const fabLabel = document.getElementById('mmFabLabel');
  const nowTitle = document.getElementById('mmNowTitle');
  const nowArtist = document.getElementById('mmNowArtist');
  const playBtn = document.getElementById('mmPlayBtn');
  const seekEl = document.getElementById('mmSeek');
  const curTimeEl = document.getElementById('mmCurTime');
  const durTimeEl = document.getElementById('mmDurTime');
  const volEl = document.getElementById('mmVol');
  const trackListEl = document.getElementById('mmTrackList');
  const hintEl = document.getElementById('mmAutoHint');

  function renderTracks() {
    trackListEl.innerHTML = TRACKS.map((t, i) => `
      <li>
        <button type="button" data-mm-idx="${i}" class="music-track-btn ${i === trackIndex ? 'is-active' : ''}">
          <span class="music-track-num">${i === trackIndex && !audio.paused ? '♫' : String(i + 1).padStart(2, '0')}</span>
          <span class="min-w-0 flex-1 text-left">
            <span class="block truncate font-semibold">${esc(t.title)}</span>
            <span class="block truncate text-[10px] opacity-75">${esc(t.artist)}</span>
          </span>
          <span class="text-[10px] opacity-80 shrink-0">${esc(t.duration)}</span>
        </button>
      </li>
    `).join('');
    trackListEl.querySelectorAll('[data-mm-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        loadTrack(Number(btn.dataset.mmIdx), true);
      });
    });
  }

  function syncUI() {
    const t = TRACKS[trackIndex];
    const playing = !audio.paused;
    nowTitle.textContent = t.title;
    nowArtist.textContent = t.artist;
    durTimeEl.textContent = Number.isFinite(audio.duration) ? fmtTime(audio.duration) : t.duration;
    playBtn.textContent = playing ? '⏸' : '▶';
    pill.classList.toggle('is-playing', playing);
    pill.classList.toggle('needs-tap', !playing && !userPaused && !pausedByVideo);
    fabLabel.textContent = playing ? t.title : 'Nhạc nền';
    renderTracks();
  }

  function tryPlay(isUserGesture) {
    if (isUserGesture) {
      userPaused = false;
      pausedByVideo = false;
      persist();
    }
    const p = audio.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        hintEl.classList.add('hidden');
        syncUI();
      }).catch(() => {
        if (!userPaused && !pausedByVideo) {
          hintEl.classList.remove('hidden');
          armGestureUnlock();
        }
        syncUI();
      });
    }
  }

  function loadTrack(idx, autoPlay) {
    trackIndex = (idx + TRACKS.length) % TRACKS.length;
    audio.src = TRACKS[trackIndex].src;
    audio.currentTime = 0;
    seekEl.value = '0';
    curTimeEl.textContent = '0:00';
    persist();
    if (autoPlay) tryPlay(true);
    else syncUI();
  }

  function armGestureUnlock() {
    if (unlockArmed) return;
    unlockArmed = true;
    const unlock = e => {
      // Không tự bật nhạc khi người dùng bấm trực tiếp vào nút pause nhạc hoặc thẻ <video>
      if (e.target && e.target.closest && (e.target.closest('#museumMusicWidget') || e.target.closest('video'))) return;
      if (userPaused || pausedByVideo) return;
      tryPlay(false);
      ['pointerdown', 'keydown'].forEach(ev => window.removeEventListener(ev, unlock));
      unlockArmed = false;
    };
    ['pointerdown', 'keydown'].forEach(ev => window.addEventListener(ev, unlock, { passive: true }));
  }

  // Events
  pill.addEventListener('click', () => {
    panelOpen = !panelOpen;
    panel.classList.toggle('hidden', !panelOpen);
    pill.setAttribute('aria-expanded', String(panelOpen));
  });
  document.getElementById('mmCloseBtn').addEventListener('click', () => {
    panelOpen = false;
    panel.classList.add('hidden');
    pill.setAttribute('aria-expanded', 'false');
  });
  playBtn.addEventListener('click', () => {
    if (audio.paused) tryPlay(true);
    else {
      userPaused = true;
      audio.pause();
      persist();
      syncUI();
    }
  });
  document.getElementById('mmPrevBtn').addEventListener('click', () => loadTrack(trackIndex - 1, true));
  document.getElementById('mmNextBtn').addEventListener('click', () => loadTrack(trackIndex + 1, true));
  volEl.addEventListener('input', () => {
    volume = Number(volEl.value);
    audio.volume = volume;
    persist();
  });
  seekEl.addEventListener('input', () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      curTimeEl.textContent = fmtTime((Number(seekEl.value) / 100) * audio.duration);
    }
  });
  seekEl.addEventListener('change', () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = (Number(seekEl.value) / 100) * audio.duration;
    }
  });

  audio.addEventListener('timeupdate', () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      seekEl.value = String((audio.currentTime / audio.duration) * 100);
      curTimeEl.textContent = fmtTime(audio.currentTime);
    }
  });
  audio.addEventListener('loadedmetadata', syncUI);
  audio.addEventListener('play', syncUI);
  audio.addEventListener('pause', syncUI);
  audio.addEventListener('ended', () => loadTrack(trackIndex + 1, true));

  // Tự động tạm dừng nhạc nền khi phát bất kỳ video tư liệu nào trong trang
  function bindVideoCoordination() {
    document.querySelectorAll('video').forEach(v => {
      v.addEventListener('play', () => {
        if (!audio.paused) {
          pausedByVideo = true;
          audio.pause();
          syncUI();
        }
      });
    });
  }

  syncUI();
  bindVideoCoordination();

  // Cố gắng tự phát nhạc ngay khi vào web tư liệu (chỉ sau khi đã mở khóa mật khẩu)
  if (!userPaused) {
    if (window.__SITE_LOCKED__) {
      window.addEventListener('csdt-site-unlocked', () => {
        if (!userPaused) tryPlay(false);
      }, { once: true });
    } else {
      tryPlay(false);
    }
  }
})();
