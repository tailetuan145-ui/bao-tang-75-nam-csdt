/* =====================================================================
   SÁCH ẢNH LẬT TRANG KIỂU FLIPHTML5 (StPageFlip – 56 TRANG A4 NGANG)
   - Kéo giữ góc giấy bằng chuột / ngón tay để uốn cong & lật trang thật
   - Bìa trước & Bìa sau cứng (hard), ruột sách giấy mềm (soft) uốn cong
   - Desktop: sách mở 2 trang đối xứng (spread) | Mobile: tự về 1 trang
   - Tích hợp âm thanh lật giấy nhẹ (Web Audio API, bật/tắt tùy ý)
   - Chế độ Phóng to toàn màn hình dùng cùng công nghệ lật cong
   ===================================================================== */

(function () {
  const TOTAL_PAGES = 56;
  const IMG_DIR = './assets/images/sach-anh';

  // Mục lục chương chuẩn theo đúng trang bìa từng chương
  const CHAPTER_JUMPS = [
    { label: 'Bìa trước', short: 'Bìa', page: 1, end: 1 },
    { label: 'Lời mở đầu', short: 'Mở đầu', page: 2, end: 2 },
    { label: 'Chương 1: Cội nguồn lịch sử', short: 'Chương 1', page: 3, end: 12 },
    { label: 'Chương 2: Xây dựng & trưởng thành', short: 'Chương 2', page: 13, end: 22 },
    { label: 'Chương 3: Chiến công tiêu biểu', short: 'Chương 3', page: 23, end: 38 },
    { label: 'Chương 4: Dấu ấn & sự kiện', short: 'Chương 4', page: 39, end: 47 },
    { label: 'Chương 5: Tiếp nối tương lai', short: 'Chương 5', page: 48, end: 55 },
    { label: 'Bìa sau', short: 'Bìa sau', page: 56, end: 56 }
  ];

  function pageSrc(num) {
    return `${IMG_DIR}/trang-${String(num).padStart(2, '0')}.webp`;
  }

  function findChapter(page) {
    return CHAPTER_JUMPS.find(c => page >= c.page && page <= c.end) || CHAPTER_JUMPS[0];
  }

  // -------------------- ÂM THANH LẬT GIẤY NHẸ (WEB AUDIO API) --------------------
  let soundEnabled = false;
  let audioCtx = null;
  function playPageFlipSound() {
    if (!soundEnabled) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const dur = 0.22;
      const sampleRate = audioCtx.sampleRate;
      const buf = audioCtx.createBuffer(1, Math.floor(sampleRate * dur), sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        const t = i / data.length;
        const env = Math.sin(Math.PI * t) * Math.pow(1 - t, 0.7);
        data[i] = (Math.random() * 2 - 1) * env * 0.28;
      }
      const src = audioCtx.createBufferSource();
      src.buffer = buf;

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1600, audioCtx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(620, audioCtx.currentTime + dur);
      filter.Q.value = 0.85;

      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.45, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      src.start();
    } catch (_) { /* bỏ qua nếu trình duyệt chặn audio */ }
  }

  // Tải trước ảnh các trang lân cận để lật không bao giờ chớp trắng
  function ensureNeighborImages(container, pageNum) {
    if (!container) return;
    const min = Math.max(1, pageNum - 3);
    const max = Math.min(TOTAL_PAGES, pageNum + 4);
    for (let p = min; p <= max; p++) {
      const img = container.querySelector(`img[data-pg="${p}"]`);
      if (img && img.dataset.src && !img.getAttribute('src')) {
        img.setAttribute('src', img.dataset.src);
      }
    }
  }

  function buildPagesMarkup() {
    let html = '';
    for (let p = 1; p <= TOTAL_PAGES; p++) {
      const isHard = p === 1 || p === TOTAL_PAGES;
      const density = isHard ? 'hard' : 'soft';
      const coverCls = p === 1 ? 'fb-cover-front' : (p === TOTAL_PAGES ? 'fb-cover-back' : (p % 2 === 0 ? 'fb-page-left' : 'fb-page-right'));
      const eager = p <= 6 || p >= TOTAL_PAGES - 1;
      const srcAttr = eager ? `src="${pageSrc(p)}"` : '';
      html += `
        <div class="fb-sheet ${coverCls}" data-density="${density}">
          <div class="fb-sheet-inner">
            <img ${srcAttr} data-src="${pageSrc(p)}" data-pg="${p}" alt="Sách ảnh 75 năm – Trang ${p} / ${TOTAL_PAGES}" decoding="async" draggable="false" />
            ${isHard ? '' : `<span class="fb-sheet-num ${p % 2 === 0 ? 'is-left' : 'is-right'}">${p}</span>`}
          </div>
        </div>
      `;
    }
    return html;
  }

  function mountFlipBook(container, ui, opts) {
    if (!container || !window.St || !window.St.PageFlip) return null;

    container.innerHTML = buildPagesMarkup();

    const isFs = Boolean(opts && opts.isFullscreen);
    const pageFlip = new window.St.PageFlip(container, {
      width: 560,
      height: 396, // đúng tỷ lệ 2000×1414 (1.414:1)
      size: 'stretch',
      minWidth: 250,
      maxWidth: isFs ? 900 : 620,
      minHeight: 177,
      maxHeight: isFs ? 636 : 438,
      maxShadowOpacity: 0.58,
      showCover: true,
      usePortrait: true, // tự chuyển 1 trang trên màn hình hẹp / điện thoại
      mobileScrollSupport: false,
      drawShadow: true,
      flippingTime: 780,
      startPage: (opts && opts.startPage) ? opts.startPage - 1 : 0,
      autoSize: true,
      clickEventForward: true,
      useMouseEvents: true,
      swipeDistance: 22,
      showPageCorners: true,
      disableFlipByClick: false
    });

    pageFlip.loadFromHTML(container.querySelectorAll('.fb-sheet'));

    let currentPage = (opts && opts.startPage) ? opts.startPage : 1;
    let isPortrait = false;

    function formatIndicator(page1) {
      if (isPortrait || page1 === 1 || page1 === TOTAL_PAGES) {
        return `Trang ${page1} / ${TOTAL_PAGES}`;
      }
      const left = page1 % 2 === 0 ? page1 : page1 - 1;
      const right = Math.min(TOTAL_PAGES, left + 1);
      return left === right ? `Trang ${left} / ${TOTAL_PAGES}` : `Trang ${left}–${right} / ${TOTAL_PAGES}`;
    }

    function syncUI(page1) {
      currentPage = Math.max(1, Math.min(TOTAL_PAGES, page1));
      const ch = findChapter(currentPage);
      if (ui.indicatorEl) ui.indicatorEl.textContent = formatIndicator(currentPage);
      if (ui.rangeEl) ui.rangeEl.value = String(currentPage);
      if (ui.chapterLabelEl) ui.chapterLabelEl.textContent = ch.label;
      if (ui.prevBtn) ui.prevBtn.disabled = currentPage <= 1;
      if (ui.nextBtn) ui.nextBtn.disabled = currentPage >= TOTAL_PAGES;
      if (ui.tocEl) {
        ui.tocEl.querySelectorAll('[data-fb-jump]').forEach(btn => {
          const p = Number(btn.dataset.fbJump);
          const item = CHAPTER_JUMPS.find(c => c.page === p);
          const active = item && currentPage >= item.page && currentPage <= item.end;
          btn.classList.toggle('is-active', Boolean(active));
        });
      }
      ensureNeighborImages(container, currentPage);
      if (opts && typeof opts.onPageChange === 'function') opts.onPageChange(currentPage);
    }

    pageFlip.on('flip', e => {
      playPageFlipSound();
      syncUI(e.data + 1);
    });

    pageFlip.on('changeOrientation', e => {
      isPortrait = e.data === 'portrait';
      syncUI(pageFlip.getCurrentPageIndex() + 1);
    });

    pageFlip.on('init', e => {
      isPortrait = e.data.mode === 'portrait';
      syncUI(e.data.page + 1);
    });

    // Fallback sync nếu event init chạy đồng bộ trước listener
    setTimeout(() => {
      try {
        isPortrait = pageFlip.getOrientation() === 'portrait';
        syncUI(pageFlip.getCurrentPageIndex() + 1);
      } catch (_) {}
    }, 80);

    // Mục lục nhảy chương
    if (ui.tocEl) {
      ui.tocEl.innerHTML = CHAPTER_JUMPS.map(ch => `
        <button type="button" data-fb-jump="${ch.page}" class="flip-toc-pill">
          ${ch.short}
          <span class="flip-toc-pg">${ch.page === ch.end ? ch.page : `${ch.page}–${ch.end}`}</span>
        </button>
      `).join('');
      ui.tocEl.querySelectorAll('[data-fb-jump]').forEach(btn => {
        btn.addEventListener('click', () => {
          const target = Number(btn.dataset.fbJump);
          ensureNeighborImages(container, target);
          pageFlip.flip(target - 1, target > currentPage ? 'top' : 'bottom');
        });
      });
    }

    ui.prevBtn?.addEventListener('click', () => {
      ensureNeighborImages(container, currentPage - 2);
      pageFlip.flipPrev('top');
    });
    ui.nextBtn?.addEventListener('click', () => {
      ensureNeighborImages(container, currentPage + 2);
      pageFlip.flipNext('top');
    });
    ui.rangeEl?.addEventListener('change', () => {
      const target = Math.max(1, Math.min(TOTAL_PAGES, Number(ui.rangeEl.value)));
      ensureNeighborImages(container, target);
      pageFlip.turnToPage(target - 1);
      syncUI(target);
    });
    ui.rangeEl?.addEventListener('input', () => {
      const target = Math.max(1, Math.min(TOTAL_PAGES, Number(ui.rangeEl.value)));
      if (ui.indicatorEl) ui.indicatorEl.textContent = formatIndicator(target);
      if (ui.chapterLabelEl) ui.chapterLabelEl.textContent = findChapter(target).label;
    });

    return {
      api: pageFlip,
      getPage: () => currentPage,
      goTo: p => {
        const clamped = Math.max(1, Math.min(TOTAL_PAGES, p));
        ensureNeighborImages(container, clamped);
        pageFlip.turnToPage(clamped - 1);
        syncUI(clamped);
      },
      flipTo: p => {
        const clamped = Math.max(1, Math.min(TOTAL_PAGES, p));
        ensureNeighborImages(container, clamped);
        pageFlip.flip(clamped - 1, 'top');
      },
      next: () => pageFlip.flipNext('top'),
      prev: () => pageFlip.flipPrev('top')
    };
  }

  function init() {
    const inlineRoot = document.getElementById('sachAnhFlipbook');
    const inlineMount = document.getElementById('fbBookMount');
    if (!inlineRoot || !inlineMount) return;

    const inlineBook = mountFlipBook(inlineMount, {
      tocEl: document.getElementById('fbToc'),
      prevBtn: document.getElementById('fbPrevPageBtn'),
      nextBtn: document.getElementById('fbNextPageBtn'),
      rangeEl: document.getElementById('fbPageRange'),
      indicatorEl: document.getElementById('fbPageIndicator'),
      chapterLabelEl: document.getElementById('fbChapterLabel')
    }, { isFullscreen: false });

    // Nút bật/tắt âm thanh lật giấy
    const soundBtns = [
      document.getElementById('fbSoundToggleBtn'),
      document.getElementById('fbFsSoundBtn')
    ].filter(Boolean);
    function syncSoundBtns() {
      soundBtns.forEach(b => {
        b.textContent = soundEnabled ? '🔊 Âm lật: Bật' : '🔇 Âm lật';
        b.setAttribute('aria-pressed', String(soundEnabled));
      });
    }
    soundBtns.forEach(b => {
      b.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        syncSoundBtns();
        if (soundEnabled) playPageFlipSound();
      });
    });

    // Chế độ Phóng to toàn màn hình (Fullscreen FlipHTML5)
    const fsOverlay = document.getElementById('fbFullscreenModal');
    const fsOpenBtn = document.getElementById('fbOpenFullscreenBtn');
    const fsCloseBtn = document.getElementById('fbCloseFullscreenBtn');
    const fsMount = document.getElementById('fbFsBookMount');
    let fsBook = null;

    const openFs = () => {
      if (!fsOverlay || !fsMount || !inlineBook) return;
      fsOverlay.classList.remove('hidden');
      fsOverlay.classList.add('flex');
      document.body.style.overflow = 'hidden';
      const startPg = inlineBook.getPage();
      // Khởi tạo lazy lần đầu khi modal thực sự hiển thị để StPageFlip đo đúng kích thước
      setTimeout(() => {
        if (!fsBook) {
          fsBook = mountFlipBook(fsMount, {
            tocEl: null,
            prevBtn: document.getElementById('fbFsPrevBtn'),
            nextBtn: document.getElementById('fbFsNextBtn'),
            rangeEl: document.getElementById('fbFsRange'),
            indicatorEl: document.getElementById('fbFsIndicator'),
            chapterLabelEl: document.getElementById('fbFsChapterLabel')
          }, {
            isFullscreen: true,
            startPage: startPg,
            onPageChange: pg => {
              if (!fsOverlay.classList.contains('hidden')) {
                inlineBook.goTo(pg);
              }
            }
          });
        } else {
          fsBook.api.update();
          fsBook.goTo(startPg);
        }
      }, 60);
    };

    const closeFs = () => {
      if (!fsOverlay) return;
      fsOverlay.classList.add('hidden');
      fsOverlay.classList.remove('flex');
      document.body.style.overflow = '';
    };

    fsOpenBtn?.addEventListener('click', openFs);
    fsCloseBtn?.addEventListener('click', closeFs);
    fsOverlay?.addEventListener('click', e => {
      if (e.target === fsOverlay) closeFs();
    });

    document.addEventListener('keydown', e => {
      if (fsOverlay && !fsOverlay.classList.contains('hidden') && fsBook) {
        if (e.key === 'Escape') { closeFs(); return; }
        if (e.key === 'ArrowRight') { e.preventDefault(); fsBook.next(); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); fsBook.prev(); }
        return;
      }
      if (!inlineBook || ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      const anyModal = document.querySelector('.modal-backdrop:not(.hidden), #fbFullscreenModal:not(.hidden), #presentationOverlay:not(.hidden), #cardLightboxModal:not(.hidden)');
      if (anyModal) return;
      const rect = inlineRoot.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.7 && rect.bottom > window.innerHeight * 0.3;
      if (inView && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        if (e.target.closest && e.target.closest('#photobookFrame')) return;
        e.preventDefault();
        if (e.key === 'ArrowRight') inlineBook.next();
        else inlineBook.prev();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
