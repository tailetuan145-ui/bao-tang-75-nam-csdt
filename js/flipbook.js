/* =====================================================================
   SÁCH ẢNH LẬT TRANG 3D (56 TRANG – BIÊN NIÊN HÌNH ẢNH 75 NĂM)
   - Thuần HTML5 + CSS3 3D perspective + Vanilla JS (không cần build/CDN)
   - Hỗ trợ bấm mép trái/phải, nút Trước/Sau, thanh kéo 1–56, phím mũi tên,
     vuốt ngang trên điện thoại & chế độ phóng to toàn màn hình
   - Tải trước thông minh (preload -1/+1/+2/+3) chống chớp trắng
   ===================================================================== */

(function () {
  const TOTAL_PAGES = 56;
  const IMG_DIR = './assets/images/sach-anh';

  // Mục lục nhảy nhanh chuẩn theo đúng trang bìa từng chương đã kiểm tra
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

  function reducedMotion() {
    // Tôn trọng nút "Hiệu ứng: Bật/Tắt" trên website; thao tác bấm lật sách chủ động của người dùng luôn chạy mượt
    return document.body.classList.contains('reduce-motion');
  }

  const preloaded = new Set();
  function preloadPage(num) {
    if (num < 1 || num > TOTAL_PAGES || preloaded.has(num)) return;
    preloaded.add(num);
    const img = new Image();
    img.decoding = 'async';
    img.src = pageSrc(num);
  }

  function preloadAround(num) {
    preloadPage(num);
    preloadPage(num + 1);
    preloadPage(num + 2);
    preloadPage(num + 3);
    preloadPage(num - 1);
  }

  function createFlipbookInstance(opts) {
    const {
      stageEl,
      baseImgEl,
      leafEl,
      leafFrontImg,
      leafBackImg,
      underShadowEl,
      prevBtn,
      nextBtn,
      rangeEl,
      indicatorEl,
      chapterLabelEl,
      tocEl,
      onChange
    } = opts;

    let current = opts.initialPage || 1;
    let animating = false;
    let animTimer = null;

    function syncUI() {
      const ch = findChapter(current);
      if (indicatorEl) indicatorEl.textContent = `Trang ${current} / ${TOTAL_PAGES}`;
      if (rangeEl) rangeEl.value = String(current);
      if (chapterLabelEl) chapterLabelEl.textContent = ch.label;
      if (prevBtn) prevBtn.disabled = current <= 1;
      if (nextBtn) nextBtn.disabled = current >= TOTAL_PAGES;
      if (stageEl) {
        stageEl.classList.toggle('at-start', current <= 1);
        stageEl.classList.toggle('at-end', current >= TOTAL_PAGES);
      }
      if (tocEl) {
        tocEl.querySelectorAll('[data-fb-jump]').forEach(btn => {
          const p = Number(btn.dataset.fbJump);
          const item = CHAPTER_JUMPS.find(c => c.page === p);
          const active = item && current >= item.page && current <= item.end;
          btn.classList.toggle('is-active', Boolean(active));
        });
      }
      preloadAround(current);
      if (typeof onChange === 'function') onChange(current);
    }

    function setInstant(page) {
      const clamped = Math.max(1, Math.min(TOTAL_PAGES, page));
      if (animTimer) {
        clearTimeout(animTimer);
        animTimer = null;
      }
      animating = false;
      current = clamped;
      if (leafEl) {
        leafEl.classList.remove('is-flipping-next', 'is-flipping-prev', 'is-visible');
      }
      if (underShadowEl) underShadowEl.classList.remove('is-active', 'is-prev');
      if (baseImgEl) {
        baseImgEl.src = pageSrc(current);
        baseImgEl.alt = `Sách ảnh 75 năm – Trang ${current} / ${TOTAL_PAGES}`;
      }
      syncUI();
    }

    function goTo(target, skipAnim) {
      const clamped = Math.max(1, Math.min(TOTAL_PAGES, target));
      if (clamped === current && !animating) return;
      if (animating) {
        setInstant(clamped);
        return;
      }
      if (skipAnim || reducedMotion() || !leafEl || !leafFrontImg || !leafBackImg) {
        setInstant(clamped);
        return;
      }

      const dir = clamped > current ? 'next' : 'prev';
      const fromPage = current;
      const toPage = clamped;
      current = toPage;
      animating = true;

      // Chuẩn bị 2 mặt tờ giấy đang lật
      if (dir === 'next') {
        // Mặt trước tờ lật = trang cũ (rời đi), trang nền dưới = trang mới (lộ ra)
        leafFrontImg.src = pageSrc(fromPage);
        leafBackImg.src = pageSrc(toPage);
        baseImgEl.src = pageSrc(toPage);
        baseImgEl.alt = `Sách ảnh 75 năm – Trang ${toPage} / ${TOTAL_PAGES}`;

        leafEl.classList.remove('is-flipping-prev', 'is-flipping-next');
        void leafEl.offsetWidth;
        leafEl.classList.add('is-visible', 'is-flipping-next');
        if (underShadowEl) {
          underShadowEl.classList.remove('is-prev');
          void underShadowEl.offsetWidth;
          underShadowEl.classList.add('is-active');
        }
      } else {
        // Lật ngược: tờ lật gập từ trái sang phải (mặt sau = trang cũ, mặt trước = trang mới)
        leafFrontImg.src = pageSrc(toPage);
        leafBackImg.src = pageSrc(fromPage);
        baseImgEl.src = pageSrc(fromPage);
        baseImgEl.alt = `Sách ảnh 75 năm – Trang ${toPage} / ${TOTAL_PAGES}`;

        leafEl.classList.remove('is-flipping-prev', 'is-flipping-next');
        void leafEl.offsetWidth;
        leafEl.classList.add('is-visible', 'is-flipping-prev');
        if (underShadowEl) {
          underShadowEl.classList.add('is-prev');
          void underShadowEl.offsetWidth;
          underShadowEl.classList.add('is-active');
        }
      }

      syncUI();

      animTimer = setTimeout(() => {
        if (dir === 'prev' && baseImgEl) {
          baseImgEl.src = pageSrc(toPage);
        }
        leafEl.classList.remove('is-flipping-next', 'is-flipping-prev', 'is-visible');
        if (underShadowEl) underShadowEl.classList.remove('is-active', 'is-prev');
        animating = false;
        animTimer = null;
      }, 640);
    }

    // Dựng mục lục nhảy chương
    if (tocEl) {
      tocEl.innerHTML = CHAPTER_JUMPS.map(ch => `
        <button type="button" data-fb-jump="${ch.page}" class="flip-toc-pill">
          ${ch.short}
          <span class="flip-toc-pg">${ch.page === ch.end ? ch.page : `${ch.page}–${ch.end}`}</span>
        </button>
      `).join('');
      tocEl.querySelectorAll('[data-fb-jump]').forEach(btn => {
        btn.addEventListener('click', () => goTo(Number(btn.dataset.fbJump)));
      });
    }

    // Nút điều hướng
    prevBtn?.addEventListener('click', () => goTo(current - 1));
    nextBtn?.addEventListener('click', () => goTo(current + 1));
    rangeEl?.addEventListener('input', () => setInstant(Number(rangeEl.value)));

    // Bấm nửa trái / nửa phải trên trang sách để lật & vuốt ngang trên điện thoại
    if (stageEl) {
      let touchX = null;
      let touchY = null;
      let swiped = false;

      stageEl.addEventListener('touchstart', e => {
        if (e.touches.length !== 1) return;
        touchX = e.touches[0].clientX;
        touchY = e.touches[0].clientY;
        swiped = false;
      }, { passive: true });

      stageEl.addEventListener('touchend', e => {
        if (touchX === null || !e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - touchX;
        const dy = e.changedTouches[0].clientY - touchY;
        touchX = null;
        touchY = null;
        if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          swiped = true;
          if (dx < 0) goTo(current + 1);
          else goTo(current - 1);
        }
      }, { passive: true });

      stageEl.addEventListener('click', e => {
        if (swiped) {
          swiped = false;
          return;
        }
        if (e.target.closest('button')) return;
        const rect = stageEl.getBoundingClientRect();
        const ratio = (e.clientX - rect.left) / rect.width;
        if (ratio < 0.35) goTo(current - 1);
        else if (ratio > 0.65) goTo(current + 1);
      });
    }

    setInstant(current);
    return {
      getPage: () => current,
      goTo,
      setInstant
    };
  }

  function init() {
    const inlineRoot = document.getElementById('sachAnhFlipbook');
    if (!inlineRoot) return;

    const inlineBook = createFlipbookInstance({
      stageEl: document.getElementById('fbStage'),
      baseImgEl: document.getElementById('fbBaseImg'),
      leafEl: document.getElementById('fbLeaf'),
      leafFrontImg: document.getElementById('fbLeafFrontImg'),
      leafBackImg: document.getElementById('fbLeafBackImg'),
      underShadowEl: document.getElementById('fbUnderShadow'),
      prevBtn: document.getElementById('fbPrevPageBtn'),
      nextBtn: document.getElementById('fbNextPageBtn'),
      rangeEl: document.getElementById('fbPageRange'),
      indicatorEl: document.getElementById('fbPageIndicator'),
      chapterLabelEl: document.getElementById('fbChapterLabel'),
      tocEl: document.getElementById('fbToc')
    });

    // Chế độ phóng to toàn màn hình (Fullscreen Flipbook Lightbox)
    const fsOverlay = document.getElementById('fbFullscreenModal');
    const fsOpenBtn = document.getElementById('fbOpenFullscreenBtn');
    const fsCloseBtn = document.getElementById('fbCloseFullscreenBtn');
    let fsBook = null;

    if (fsOverlay && fsOpenBtn) {
      fsBook = createFlipbookInstance({
        stageEl: document.getElementById('fbFsStage'),
        baseImgEl: document.getElementById('fbFsBaseImg'),
        leafEl: document.getElementById('fbFsLeaf'),
        leafFrontImg: document.getElementById('fbFsLeafFrontImg'),
        leafBackImg: document.getElementById('fbFsLeafBackImg'),
        underShadowEl: document.getElementById('fbFsUnderShadow'),
        prevBtn: document.getElementById('fbFsPrevBtn'),
        nextBtn: document.getElementById('fbFsNextBtn'),
        rangeEl: document.getElementById('fbFsRange'),
        indicatorEl: document.getElementById('fbFsIndicator'),
        chapterLabelEl: document.getElementById('fbFsChapterLabel'),
        tocEl: null,
        onChange: pg => {
          if (fsOverlay && !fsOverlay.classList.contains('hidden')) {
            inlineBook.setInstant(pg);
          }
        }
      });

      const openFs = () => {
        fsBook.setInstant(inlineBook.getPage());
        fsOverlay.classList.remove('hidden');
        fsOverlay.classList.add('flex');
        document.body.style.overflow = 'hidden';
      };

      const closeFs = () => {
        fsOverlay.classList.add('hidden');
        fsOverlay.classList.remove('flex');
        document.body.style.overflow = '';
      };

      fsOpenBtn.addEventListener('click', openFs);
      fsCloseBtn?.addEventListener('click', closeFs);
      fsOverlay.addEventListener('click', e => {
        if (e.target === fsOverlay) closeFs();
      });

      document.addEventListener('keydown', e => {
        const isFsOpen = !fsOverlay.classList.contains('hidden');
        if (isFsOpen) {
          if (e.key === 'Escape') { closeFs(); return; }
          if (e.key === 'ArrowRight') { e.preventDefault(); fsBook.goTo(fsBook.getPage() + 1); }
          if (e.key === 'ArrowLeft') { e.preventDefault(); fsBook.goTo(fsBook.getPage() - 1); }
          return;
        }
        // Khi không mở fullscreen/modal khác và đang focus hoặc thấy sách ảnh trên màn hình
        if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
        const anyModal = document.querySelector('.modal-backdrop:not(.hidden), #fbFullscreenModal:not(.hidden), #presentationOverlay:not(.hidden), #cardLightboxModal:not(.hidden)');
        if (anyModal) return;
        const rect = inlineRoot.getBoundingClientRect();
        const inView = rect.top < window.innerHeight * 0.7 && rect.bottom > window.innerHeight * 0.3;
        if (inView && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
          if (e.target.closest && e.target.closest('#photobookFrame')) return;
          e.preventDefault();
          if (e.key === 'ArrowRight') inlineBook.goTo(inlineBook.getPage() + 1);
          else inlineBook.goTo(inlineBook.getPage() - 1);
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
