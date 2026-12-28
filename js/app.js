/* =====================================================================
   LOGIC GIAO DIỆN CHÍNH – BẢO TÀNG LỊCH SỬ 75 NĂM (index.html)
   Tất cả dữ liệu lấy từ window.MUSEUM_DATA & window.MUSEUM_CONFIG.
   Sử dụng window.MuseumAI dùng chung với trang ai-huong-dan.html.
   ===================================================================== */

(function () {
  const CFG = window.MUSEUM_CONFIG;
  const DATA = window.MUSEUM_DATA;
  const AI = window.MuseumAI;
  const esc = AI.escapeHtml;

  // State
  let currentTimelineFilter = 'all';
  let currentChapterIndex = 0;
  let isBookSpeaking = false;
  let currentArchiveCategory = 'all';
  let currentCardTab = 'achievements'; // 'achievements' | 'leadership'
  let galleryImgMode = 'dual'; // 'dual' | 'real' | 'poster'
  let lightboxKind = 'poster'; // 'poster' | 'real'
  let bookImgKind = 'auto'; // 'auto' | 'poster' | 'real'
  let localPreviewMode = false;
  const customGalleryImages = {};
  let currentLightboxIndex = 0;
  let chatController = null;

  // -------------------- TIỆN ÍCH CHUNG --------------------
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('hidden');
    el.classList.add('flex');
    document.body.classList.add('overflow-hidden');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('hidden');
    el.classList.remove('flex');
    if (id === 'aiModal' && chatController) {
      chatController.stopSpeech();
    }
    const anyOpen = document.querySelectorAll('.modal-backdrop.flex').length > 0;
    if (!anyOpen) document.body.classList.remove('overflow-hidden');
  }

  function isAnyModalOpen() {
    return document.querySelectorAll('.modal-backdrop.flex').length > 0;
  }

  // Fallback ảnh sang nền gradient + trống đồng Đông Sơn nếu thiếu file ảnh
  function bindImageFallback(imgEl, badgeText, titleText) {
    if (!imgEl) return;
    imgEl.addEventListener('error', () => {
      const parent = imgEl.parentElement;
      if (!parent || imgEl.dataset.fallbackApplied === 'true') return;
      imgEl.dataset.fallbackApplied = 'true';
      imgEl.classList.add('hidden');
      const box = document.createElement('div');
      box.className = 'img-fallback-box w-full h-full flex flex-col items-center justify-center text-center p-4 text-white';
      box.innerHTML = `
        <span class="relative z-10 px-2.5 py-0.5 rounded-full bg-cand-gold/25 border border-cand-gold/50 text-cand-gold-light text-[10px] font-bold uppercase tracking-wider">${esc(badgeText || 'Tư liệu')}</span>
        <p class="relative z-10 font-serif font-bold text-sm sm:text-base mt-2 line-clamp-2">${esc(titleText || 'Bảo tàng Lịch sử 75 năm')}</p>
      `;
      parent.insertBefore(box, imgEl);
    }, { once: true });
  }

  // Dựng ảnh tư liệu thực tế KHÔNG bị cắt mặt/đầu/huy hiệu
  function renderRealImgInner(src, alt, fitMode, badge, title, extraClass) {
    if (fitMode === 'contain') {
      return `
        <img src="${esc(src)}" alt="" aria-hidden="true" loading="lazy" class="dual-blur-bg" />
        <img src="${esc(src)}" alt="${esc(alt)}" loading="lazy"
          data-fb-badge="${esc(badge)}" data-fb-title="${esc(title)}"
          class="dual-fg-contain ${extraClass || ''}" />
      `;
    }
    if (fitMode === 'contain-navy') {
      return `
        <div class="absolute inset-0 bg-cand-navy-dark"></div>
        <img src="${esc(src)}" alt="${esc(alt)}" loading="lazy"
          data-fb-badge="${esc(badge)}" data-fb-title="${esc(title)}"
          class="dual-fg-contain p-1.5 ${extraClass || ''}" />
      `;
    }
    return `
      <img src="${esc(src)}" alt="${esc(alt)}" loading="lazy"
        data-fb-badge="${esc(badge)}" data-fb-title="${esc(title)}"
        class="w-full h-full object-cover ${extraClass || ''}" />
    `;
  }

  function bindAllFallbackImages(container) {
    container.querySelectorAll('img[data-fb-title]').forEach(img => {
      bindImageFallback(img, img.dataset.fbBadge || '', img.dataset.fbTitle || '');
    });
  }

  // -------------------- ĐIỀU HƯỚNG, SCROLLSPY & HIỆU ỨNG --------------------
  function initNavigation() {
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    if (mobileBtn && mobileMenu) {
      mobileBtn.addEventListener('click', () => {
        const isHidden = mobileMenu.classList.toggle('hidden');
        mobileBtn.setAttribute('aria-expanded', String(!isHidden));
      });
      mobileMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
          mobileMenu.classList.add('hidden');
          mobileBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // Nút mở VR 3D & AI từ navbar / hero / footer
    document.querySelectorAll('[data-open-vr-direct]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (mobileMenu) mobileMenu.classList.add('hidden');
        openVRDirect();
      });
    });
    document.querySelectorAll('[data-open-vr-config]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (mobileMenu) mobileMenu.classList.add('hidden');
        openVRModal();
      });
    });
    document.querySelectorAll('[data-open-ai]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (mobileMenu) mobileMenu.classList.add('hidden');
        openAIChat();
      });
    });

    // Nút đóng modal
    document.querySelectorAll('[data-close-modal]').forEach(btn => {
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });
    document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
      backdrop.addEventListener('click', e => {
        if (e.target === backdrop) closeModal(backdrop.id);
      });
    });

    // Scrollspy đánh dấu mục đang xem (Desktop Navbar + Mobile Quick Dock)
    const navLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"], .mobile-dock-item[href^="#"]'));
    const sectionIds = [...new Set(navLinks.map(a => a.getAttribute('href')))];
    const sections = sectionIds.map(id => document.querySelector(id)).filter(Boolean);

    if ('IntersectionObserver' in window && sections.length > 0) {
      const spy = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const id = '#' + entry.target.id;
            navLinks.forEach(a => {
              a.classList.toggle('is-active', a.getAttribute('href') === id);
            });
          }
        });
      }, { rootMargin: '-28% 0px -60% 0px', threshold: 0 });

      sections.forEach(sec => spy.observe(sec));
    }

    // Hiệu ứng xuất hiện khi cuộn (tôn trọng prefers-reduced-motion)
    const reveals = document.querySelectorAll('.reveal');
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      reveals.forEach(el => el.classList.add('is-visible'));
    } else {
      const ro = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            ro.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
      reveals.forEach(el => ro.observe(el));
    }

    // Nút lên đầu trang (không đè lên nút gọi AI)
    const backBtn = document.getElementById('backToTopBtn');
    if (backBtn) {
      window.addEventListener('scroll', () => {
        backBtn.classList.toggle('is-visible', window.scrollY > 420);
      }, { passive: true });
      backBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
      });
    }
  }

  // -------------------- PHÂN KHU I: BIÊN NIÊN LỊCH SỬ --------------------
  function initTimeline() {
    document.querySelectorAll('.timeline-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => filterTimeline(btn.dataset.filter || 'all'));
    });
    filterTimeline('all');
  }

  function filterTimeline(period) {
    currentTimelineFilter = period;
    document.querySelectorAll('.timeline-filter-btn').forEach(btn => {
      const active = btn.dataset.filter === period;
      btn.className = active
        ? 'timeline-filter-btn px-4 py-2 rounded-full text-sm font-semibold bg-cand-navy text-white shadow transition'
        : 'timeline-filter-btn px-4 py-2 rounded-full text-sm font-semibold bg-white text-slate-700 border border-slate-200 hover:border-cand-gold transition';
    });

    const list = period === 'all'
      ? DATA.timelineData
      : DATA.timelineData.filter(item => item.period === period);

    const container = document.getElementById('timelineContainer');
    if (!container) return;

    container.innerHTML = list.map((item, idx) => {
      const isLeft = idx % 2 === 0;
      const altDelay = (idx * 0.55).toFixed(2);
      const cardHtml = `
        <article data-timeline-id="${item.id}" tabindex="0" role="button" aria-label="Xem chi tiết mốc ${esc(item.year)}: ${esc(item.title)}"
          class="museum-paper-card group rounded-2xl border border-cand-gold/30 hover:border-cand-gold transition cursor-pointer overflow-hidden flex flex-col">
          <div class="dual-slide-wrap aspect-video" style="--alt-delay: ${altDelay}s">
            <!-- Lớp 1: Áp phích bảo tàng thiết kế -->
            <div class="dual-slide-layer">
              <img src="${esc(item.image)}" alt="${esc(item.caption || item.title)}" loading="lazy"
                data-fb-badge="${esc(item.year)}" data-fb-title="${esc(item.title)}"
                class="w-full h-full object-cover" />
            </div>
            <!-- Lớp 2: Ảnh tư liệu thực tế thay phiên mượt (không cắt) -->
            ${item.realImage ? `
              <div class="dual-slide-layer dual-slide-real">
                ${renderRealImgInner(item.realImage, item.realCaption || item.title, item.realFit, 'Ảnh tư liệu', item.title, '')}
              </div>
              <span class="dual-slide-badge-poster absolute bottom-2.5 left-2.5 z-10 px-2.5 py-0.5 rounded-full bg-cand-gold/95 text-cand-navy-dark text-[10px] font-extrabold shadow">Áp phích</span>
              <span class="dual-slide-badge-real absolute bottom-2.5 left-2.5 z-10 px-2.5 py-0.5 rounded-full bg-sky-500/95 text-white text-[10px] font-extrabold shadow">Ảnh thật</span>
            ` : ''}
            <span class="absolute top-3 left-3 z-10 px-3 py-1 rounded-full bg-cand-red/95 border border-cand-gold/60 text-cand-gold-light font-extrabold text-xs shadow">
              ${esc(item.year)}
            </span>
            <span class="absolute bottom-2.5 right-2.5 z-10 px-2.5 py-0.5 rounded-full bg-cand-navy-dark/85 text-white text-[11px] font-semibold">
              ${esc(item.tag)}
            </span>
          </div>
          <div class="p-5 flex-1 flex flex-col justify-between">
            <div>
              <h3 class="font-bold text-base sm:text-lg text-cand-navy group-hover:text-cand-red transition leading-snug">${esc(item.title)}</h3>
              <p class="text-sm text-slate-600 mt-2 leading-relaxed">${esc(item.short)}</p>
              <p class="text-[11px] text-slate-400 italic mt-2">${esc(item.realCaption || item.caption)}</p>
            </div>
            <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-cand-gold">
              <span>Xem cả ảnh thật &amp; áp phích</span>
              <span class="group-hover:translate-x-1 transition">→</span>
            </div>
          </div>
        </article>
      `;

      return `
        <div class="relative pl-8 sm:pl-10 lg:pl-0 timeline-row timeline-item-reveal" style="transition-delay: ${Math.min(idx * 55, 220)}ms">
          <div class="hidden lg:flex lg:justify-center lg:col-start-2 lg:row-start-1"><span class="timeline-dot" aria-hidden="true"></span></div>
          <span class="timeline-dot lg:hidden" aria-hidden="true"></span>
          <div class="lg:row-start-1 ${isLeft ? 'lg:col-start-1 lg:pr-4' : 'lg:col-start-3 lg:pl-4'}">${cardHtml}</div>
        </div>
      `;
    }).join('');

    bindAllFallbackImages(container);
    observeTimelineItems(container);
    updateTimelineAxisProgress();
    container.querySelectorAll('article[data-timeline-id]').forEach(el => {
      const open = () => openTimelineModal(Number(el.dataset.timelineId));
      el.addEventListener('click', open);
      el.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function openTimelineModal(id) {
    const item = DATA.timelineData.find(t => t.id === id);
    if (!item) return;
    document.getElementById('tmYear').textContent = `${item.year} • ${item.tag}`;
    document.getElementById('tmTitle').textContent = item.title;
    document.getElementById('tmEvent').textContent = item.event;
    document.getElementById('tmImpact').textContent = item.impact;

    // Xây dựng slider đa ảnh tư liệu (02–06 ảnh thật + 01 áp phích bảo tàng)
    const slides = [];
    if (Array.isArray(item.realGallery) && item.realGallery.length > 0) {
      item.realGallery.forEach((g, idx) => {
        slides.push({
          src: g.src,
          fit: g.fit || '',
          label: idx === 0 ? 'Ảnh tư liệu chính' : `Ảnh tư liệu phụ ${idx}`,
          badgeCls: 'bg-sky-600/95 text-white',
          caption: g.caption || item.title
        });
      });
    } else if (item.realImage) {
      slides.push({
        src: item.realImage,
        fit: item.realFit || '',
        label: 'Ảnh tư liệu thực tế',
        badgeCls: 'bg-sky-600/95 text-white',
        caption: item.realCaption || item.title
      });
    }
    slides.push({
      src: item.image,
      fit: '',
      label: 'Áp phích bảo tàng',
      badgeCls: 'bg-cand-gold/95 text-cand-navy-dark',
      caption: item.caption || item.title
    });

    let activeIdx = 0;
    const imgWrap = document.getElementById('tmImageWrap');
    const captionEl = document.getElementById('tmCaption');

    function renderSlide() {
      const s = slides[activeIdx];
      if (!imgWrap) return;
      imgWrap.innerHTML = `
        <div class="relative aspect-video rounded-xl overflow-hidden border border-cand-gold/45 bg-cand-navy-dark shadow-md">
          ${renderRealImgInner(s.src, s.caption, s.fit, item.year, item.title, '')}
          <span class="absolute top-2.5 left-2.5 z-10 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold shadow ${s.badgeCls}">${esc(s.label)}</span>
          <span class="absolute top-2.5 right-2.5 z-10 px-2 py-0.5 rounded-full bg-black/65 text-white text-[10px] font-bold">${activeIdx + 1} / ${slides.length}</span>
          ${slides.length > 1 ? `
            <button type="button" data-tm-prev aria-label="Ảnh trước" class="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-black/55 hover:bg-cand-red text-white font-bold flex items-center justify-center transition">‹</button>
            <button type="button" data-tm-next aria-label="Ảnh tiếp theo" class="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-black/55 hover:bg-cand-red text-white font-bold flex items-center justify-center transition">›</button>
          ` : ''}
        </div>
        ${slides.length > 1 ? `
          <div class="flex flex-wrap items-center justify-center gap-1.5 mt-2">
            ${slides.map((sl, i) => `
              <button type="button" data-tm-dot="${i}" title="${esc(sl.label)}"
                class="h-2 rounded-full transition-all ${i === activeIdx ? 'w-6 bg-cand-red' : 'w-2 bg-slate-300 hover:bg-cand-gold'}"></button>
            `).join('')}
          </div>
        ` : ''}
      `;
      if (captionEl) captionEl.textContent = s.caption;
      bindAllFallbackImages(imgWrap);
      imgWrap.querySelector('[data-tm-prev]')?.addEventListener('click', () => {
        activeIdx = (activeIdx - 1 + slides.length) % slides.length;
        renderSlide();
      });
      imgWrap.querySelector('[data-tm-next]')?.addEventListener('click', () => {
        activeIdx = (activeIdx + 1) % slides.length;
        renderSlide();
      });
      imgWrap.querySelectorAll('[data-tm-dot]').forEach(btn => {
        btn.addEventListener('click', () => {
          activeIdx = Number(btn.dataset.tmDot);
          renderSlide();
        });
      });
    }

    renderSlide();

    const askBtn = document.getElementById('tmAskAiBtn');
    if (askBtn) {
      askBtn.onclick = () => {
        closeModal('timelineModal');
        openAIChat(`Hãy thuyết minh chi tiết về mốc lịch sử ${item.year}: ${item.title}`);
      };
    }

    openModal('timelineModal');
  }

  // -------------------- PHÂN KHU II: SÁCH ẢNH 6 CHƯƠNG --------------------
  function initPhotobook() {
    const prevBtn = document.getElementById('prevChapterBtn');
    const nextBtn = document.getElementById('nextChapterBtn');
    const speakBtn = document.getElementById('bookSpeakBtn');
    const askBtn = document.getElementById('bookAskAiBtn');
    const bookFrame = document.getElementById('photobookFrame');

    if (prevBtn) prevBtn.addEventListener('click', () => changeBookChapter(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => changeBookChapter(1));
    if (speakBtn) speakBtn.addEventListener('click', toggleBookSpeech);
    if (askBtn) {
      askBtn.addEventListener('click', () => {
        const ch = DATA.bookChapters[currentChapterIndex];
        openAIChat(`Hãy giới thiệu chi tiết về Chương ${ch.num} Sách ảnh: ${ch.title}`);
      });
    }

    // Vuốt ngang trên mobile để lật chương
    if (bookFrame) {
      let startX = 0;
      let startY = 0;
      bookFrame.addEventListener('touchstart', e => {
        startX = e.changedTouches[0].clientX;
        startY = e.changedTouches[0].clientY;
      }, { passive: true });
      bookFrame.addEventListener('touchend', e => {
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          changeBookChapter(dx < 0 ? 1 : -1);
        }
      }, { passive: true });
    }

    document.addEventListener('csdt-speech-stopped', () => {
      isBookSpeaking = false;
      const t = document.getElementById('bookSpeakText');
      if (t) t.textContent = 'Nghe thuyết minh';
    });

    renderBook();
  }

  function renderBook() {
    AI.stopAllSpeech();
    const total = DATA.bookChapters.length;
    const ch = DATA.bookChapters[currentChapterIndex];

    document.getElementById('bookChapterBadge').textContent = `CHƯƠNG ${ch.num}`;
    document.getElementById('bookHeaderTitle').textContent = ch.title;
    document.getElementById('bookPageIndicator').textContent = `Chương ${ch.num} / ${total}`;
    document.getElementById('prevChapterBtn').disabled = currentChapterIndex === 0;
    document.getElementById('nextChapterBtn').disabled = currentChapterIndex === total - 1;

    // Thanh tiến trình đọc (1–6)
    const pct = Math.round(((currentChapterIndex + 1) / total) * 100);
    const bar = document.getElementById('bookProgressBar');
    if (bar) bar.style.width = `${pct}%`;

    // Mục lục nhảy nhanh
    const toc = document.getElementById('bookToc');
    toc.innerHTML = DATA.bookChapters.map((c, idx) => `
      <button type="button" data-chapter-idx="${idx}" class="px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition ${
        idx === currentChapterIndex
          ? 'bg-cand-red text-white shadow'
          : 'bg-white text-cand-navy border border-cand-gold/40 hover:bg-cand-gold/15'
      }">Chương ${c.num}</button>
    `).join('');
    toc.querySelectorAll('button[data-chapter-idx]').forEach(btn => {
      btn.addEventListener('click', () => goToChapter(Number(btn.dataset.chapterIdx)));
    });

    // Trang trái: Áp phích bảo tàng & Ảnh tư liệu thật thay phiên mượt (hoặc chọn giữ cố định)
    const isAutoBook = bookImgKind === 'auto' && Boolean(ch.realImage);
    const activeBookCap = (bookImgKind === 'real' && ch.realImage) ? ch.realCaption : (ch.realImage ? `${ch.caption} | ${ch.realCaption}` : ch.caption);
    const leftPage = document.getElementById('bookLeftPage');
    leftPage.classList.remove('book-page-animate');
    void leftPage.offsetWidth;
    leftPage.classList.add('book-page-animate');
    leftPage.innerHTML = `
      <div>
        <div class="dual-slide-wrap aspect-[4/3] rounded-xl border border-cand-gold/40 shadow-md" style="--alt-delay: 0s">
          ${bookImgKind === 'real' && ch.realImage
            ? renderRealImgInner(ch.realImage, ch.realCaption || ch.title, ch.realFit, `Chương ${ch.num}`, ch.title, '')
            : `
              <div class="dual-slide-layer">
                <img src="${esc(ch.image)}" alt="${esc(ch.caption)}" loading="lazy"
                  data-fb-badge="Chương ${ch.num} • ${esc(ch.badge)}" data-fb-title="${esc(ch.title)}"
                  class="w-full h-full object-cover" />
              </div>
              ${isAutoBook ? `
                <div class="dual-slide-layer dual-slide-real">
                  ${renderRealImgInner(ch.realImage, ch.realCaption || ch.title, ch.realFit, `Chương ${ch.num}`, ch.title, '')}
                </div>
                <span class="dual-slide-badge-poster absolute bottom-2.5 left-2.5 z-10 px-2.5 py-0.5 rounded-full bg-cand-gold/95 text-cand-navy-dark text-[10px] font-extrabold shadow">Áp phích bảo tàng</span>
                <span class="dual-slide-badge-real absolute bottom-2.5 left-2.5 z-10 px-2.5 py-0.5 rounded-full bg-sky-500/95 text-white text-[10px] font-extrabold shadow">Ảnh tư liệu thật</span>
              ` : ''}
            `
          }
          <span class="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full bg-cand-navy/90 border border-cand-gold/60 text-cand-gold-light font-bold text-[11px]">
            ${esc(ch.badge)}
          </span>
        </div>
        ${ch.realImage ? `
          <div class="mt-2.5 flex flex-wrap gap-1.5">
            <button type="button" data-book-kind="auto" class="flex-1 min-w-[92px] py-1.5 px-2.5 rounded-lg border text-[11px] font-bold transition ${bookImgKind === 'auto' ? 'border-cand-gold bg-cand-gold text-cand-navy-dark shadow-sm' : 'border-slate-200 bg-white text-slate-600 hover:border-cand-gold'}">↻ Thay phiên</button>
            <button type="button" data-book-kind="poster" class="flex-1 min-w-[92px] py-1.5 px-2.5 rounded-lg border text-[11px] font-bold transition ${bookImgKind === 'poster' ? 'border-cand-gold bg-cand-red text-white shadow-sm' : 'border-slate-200 bg-white text-cand-red hover:border-cand-gold'}">Áp phích</button>
            <button type="button" data-book-kind="real" class="flex-1 min-w-[92px] py-1.5 px-2.5 rounded-lg border text-[11px] font-bold transition ${bookImgKind === 'real' ? 'border-cand-gold bg-cand-navy text-white shadow-sm' : 'border-slate-200 bg-white text-cand-navy hover:border-cand-gold'}">Ảnh thật</button>
          </div>
        ` : ''}
        <p class="text-[11px] text-slate-500 italic mt-2">${esc(activeBookCap)}</p>
        <div class="mt-3 rounded-xl bg-gradient-to-br from-cand-navy to-cand-red-dark p-4 text-white border border-cand-gold/40">
          <p class="text-[11px] uppercase tracking-wider text-cand-gold-light font-bold mb-2">Điểm nhấn tư liệu chương ${ch.num}</p>
          <ul class="space-y-1.5 text-xs sm:text-sm text-slate-100">
            ${ch.highlights.map(h => `<li class="flex items-start gap-2"><span class="text-cand-gold-light font-bold">✦</span><span>${esc(h)}</span></li>`).join('')}
          </ul>
        </div>
      </div>
      <p class="text-[11px] text-slate-400 mt-4">Trang ${ch.num * 2 - 1} • Biên niên sử bằng hình ảnh (Khổ A3 số hóa)</p>
    `;
    bindAllFallbackImages(leftPage);
    leftPage.querySelectorAll('[data-book-kind]').forEach(btn => {
      btn.addEventListener('click', () => {
        bookImgKind = btn.dataset.bookKind;
        renderBook();
      });
    });

    // Trang phải: Tiêu đề + bài viết tư liệu + trích dẫn
    const rightPage = document.getElementById('bookRightPage');
    rightPage.classList.remove('book-page-animate');
    void rightPage.offsetWidth;
    rightPage.classList.add('book-page-animate');
    rightPage.innerHTML = `
      <div>
        <p class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Nội dung biên niên</p>
        <h3 class="font-serif text-2xl sm:text-[26px] font-bold text-cand-navy leading-snug">${esc(ch.title)}</h3>
        <p class="text-sm font-semibold text-cand-red mt-1 mb-4">${esc(ch.subtitle)}</p>
        <p class="text-sm sm:text-base text-slate-700 leading-relaxed text-justify">${esc(ch.content)}</p>
        <blockquote class="quote-elegant mt-6 p-4 rounded-xl bg-cand-cream border-l-4 border-cand-gold text-sm italic text-cand-navy font-medium">
          ${esc(ch.quote)}
        </blockquote>
      </div>
      <div class="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-400">
        <span>Trang ${ch.num * 2} • Bảo tàng Lịch sử 75 năm</span>
        <span class="hidden sm:inline">Dùng phím ← / → hoặc vuốt ngang</span>
      </div>
    `;
  }

  function goToChapter(idx, shouldScroll) {
    if (idx < 0 || idx >= DATA.bookChapters.length) return;
    currentChapterIndex = idx;
    renderBook();
    if (shouldScroll) {
      const sec = document.getElementById('photobook');
      if (sec) sec.scrollIntoView({ behavior: 'smooth' });
    }
  }

  function changeBookChapter(delta) {
    const next = currentChapterIndex + delta;
    if (next >= 0 && next < DATA.bookChapters.length) {
      currentChapterIndex = next;
      renderBook();
    }
  }

  function toggleBookSpeech() {
    if (!('speechSynthesis' in window)) {
      showToast('Trình duyệt của bạn chưa hỗ trợ giọng đọc tự động.');
      return;
    }
    if (isBookSpeaking) {
      AI.stopAllSpeech();
      return;
    }
    const ch = DATA.bookChapters[currentChapterIndex];
    const text = `Chương ${ch.num}: ${ch.title}. ${ch.content} ${ch.quote}`;
    AI.speakVietnamese(
      text,
      () => {
        isBookSpeaking = true;
        document.getElementById('bookSpeakText').textContent = 'Dừng đọc';
      },
      () => {
        isBookSpeaking = false;
        document.getElementById('bookSpeakText').textContent = 'Nghe thuyết minh';
      }
    );
  }

  // -------------------- PHÂN KHU III: KHO TƯ LIỆU (TÌM KHÔNG DẤU + CHỐNG XSS) --------------------
  function initArchive() {
    const searchInput = document.getElementById('archiveSearch');
    if (searchInput) searchInput.addEventListener('input', renderArchive);

    document.querySelectorAll('.archive-cat-btn').forEach(btn => {
      btn.addEventListener('click', () => setArchiveCategory(btn.dataset.cat || 'all'));
    });

    renderArchive();
  }

  function setArchiveCategory(cat) {
    currentArchiveCategory = cat;
    document.querySelectorAll('.archive-cat-btn').forEach(btn => {
      const active = btn.dataset.cat === cat;
      btn.className = active
        ? 'archive-cat-btn px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-cand-navy text-white shadow transition'
        : 'archive-cat-btn px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-white border border-slate-200 text-slate-700 hover:border-cand-gold transition';
    });
    renderArchive();
  }

  function renderArchive() {
    const rawQuery = (document.getElementById('archiveSearch').value || '').trim();
    const normQuery = AI.normalizeVi(rawQuery);

    const filtered = DATA.archiveData.filter(item => {
      const matchCat = currentArchiveCategory === 'all' || item.cat === currentArchiveCategory;
      if (!matchCat) return false;
      if (!normQuery) return true;
      const haystack = AI.normalizeVi(`${item.title} ${item.desc} ${item.badge} ${item.date} ${item.source || ''}`);
      return haystack.includes(normQuery);
    });

    const countEl = document.getElementById('archiveCount');
    if (countEl) {
      countEl.textContent = `Hiển thị ${filtered.length} / ${DATA.archiveData.length} tư liệu`;
    }

    const grid = document.getElementById('archiveGrid');
    if (!filtered.length) {
      grid.innerHTML = `<div class="col-span-full text-center py-12 px-4 rounded-2xl bg-white border border-slate-200 text-slate-500 text-sm">Không tìm thấy tư liệu phù hợp với từ khóa “<strong class="text-cand-navy">${esc(rawQuery)}</strong>”. Hãy thử gõ không dấu như: <em>to lam</em>, <em>chuyen doi so</em>, <em>250/cp</em>, <em>1951</em>.</div>`;
      return;
    }

    grid.innerHTML = filtered.map(item => {
      const badgeClass =
        item.cat === 'article' ? 'bg-sky-100 text-sky-800'
        : item.cat === 'legal' ? 'bg-cand-navy/10 text-cand-navy'
        : 'bg-cand-red/10 text-cand-red';

      const topBarCls =
        item.cat === 'article' ? 'museum-paper-card-sky'
        : item.cat === 'legal' ? 'museum-paper-card'
        : 'museum-paper-card-red';
      return `
        <article class="${topBarCls} rounded-2xl p-5 border border-slate-200/80 transition hover:shadow-lg flex flex-col justify-between">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <span class="px-2.5 py-0.5 rounded-md text-xs font-bold ${badgeClass}">${esc(item.badge)}</span>
              <span class="text-xs text-slate-500 font-medium">${esc(item.date)}</span>
            </div>
            <h3 class="font-bold text-base text-cand-navy leading-snug">${esc(item.title)}</h3>
            <p class="text-sm text-slate-600 mt-2 leading-relaxed">${esc(item.desc)}</p>
          </div>
          <div class="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <span class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
              <span class="w-1.5 h-1.5 rounded-full bg-cand-gold" aria-hidden="true"></span>
              Nguồn: ${esc(item.source || item.date)}
            </span>
            ${item.url ? `
              <a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-xs font-bold text-cand-tech hover:underline">
                <span>Đọc bài báo gốc</span>
                <span aria-hidden="true">↗</span>
              </a>
            ` : ''}
          </div>
        </article>
      `;
    }).join('');
  }

  // -------------------- PHÂN KHU IV: THẺ CHIẾN CÔNG, HUY HIỆU SVG & THƯ VIỆN --------------------
  function initAchievements() {
    document.querySelectorAll('.card-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        currentCardTab = btn.dataset.cardTab || 'achievements';
        document.querySelectorAll('.card-tab-btn').forEach(b => {
          const active = b.dataset.cardTab === currentCardTab;
          b.className = active
            ? 'card-tab-btn px-5 py-2.5 rounded-xl text-sm font-bold bg-cand-gold text-cand-navy-dark shadow transition'
            : 'card-tab-btn px-5 py-2.5 rounded-xl text-sm font-semibold bg-white/10 text-slate-200 border border-white/20 hover:bg-white/20 transition';
        });
        renderFlipCards();
      });
    });

    renderFlipCards();
    renderAwards();
    initGallery();
  }

  function renderFlipCards() {
    const grid = document.getElementById('flipCardsGrid');
    if (!grid) return;
    const list = currentCardTab === 'leadership' ? DATA.leadershipCardsData : DATA.flipCardsData;
    const prefix = currentCardTab === 'leadership' ? 'Dấu ấn' : 'Thẻ';

    grid.innerHTML = list.map((card, i) => `
      <div class="flip-card h-80" data-card-id="${card.id}" tabindex="0" role="button" aria-label="Lật thẻ ${esc(card.title)}">
        <div class="flip-card-inner">
          <!-- Mặt trước -->
          <div class="flip-card-front bg-cand-navy-dark border-2 border-cand-gold/60 flex flex-col justify-between shadow-xl">
            <img src="${esc(card.image)}" alt="${esc(card.title)}" loading="lazy"
              data-fb-badge="${esc(card.badge)}" data-fb-title="${esc(card.title)}"
              class="absolute inset-0 w-full h-full object-cover opacity-35" />
            <div class="absolute inset-0 bg-gradient-to-t from-cand-navy-dark via-[#5E1418]/75 to-cand-navy-dark/80 pointer-events-none"></div>
            <div class="relative z-10 p-6 flex flex-col justify-between h-full">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2.5 py-1 rounded bg-cand-gold/25 border border-cand-gold/40 text-cand-gold-light text-xs font-bold">${esc(card.badge)}</span>
                <span class="text-xs font-bold text-slate-200">${prefix} #0${i + 1}</span>
              </div>
              <div class="my-auto text-center py-3">
                <div class="w-14 h-14 mx-auto mb-3 rounded-full bg-cand-gold/20 border border-cand-gold/60 flex items-center justify-center text-2xl text-cand-gold-light shadow">★</div>
                <h3 class="font-serif text-xl font-bold text-white leading-snug">${esc(card.title)}</h3>
                <p class="text-sm text-cand-gold-light font-semibold mt-1.5">${esc(card.time)}</p>
              </div>
              <p class="text-center text-xs text-slate-200 border-t border-white/20 pt-3">Chạm để lật mặt sau xem chi tiết ↻</p>
            </div>
          </div>

          <!-- Mặt sau có họa tiết trống đồng chìm -->
          <div class="flip-card-back dong-son-bg-card bg-cand-cream text-slate-800 border-2 border-cand-gold p-5 flex flex-col justify-between shadow-xl overflow-y-auto">
            <div class="relative z-10 space-y-2 text-xs leading-relaxed">
              <h4 class="font-bold text-sm text-cand-red border-b border-cand-gold/35 pb-1.5">${esc(card.title)}</h4>
              <p><strong class="text-cand-navy">Bối cảnh:</strong> ${esc(card.context)}</p>
              <p><strong class="text-cand-navy">Diễn biến:</strong> ${esc(card.process)}</p>
              <p><strong class="text-cand-navy">Kết quả:</strong> ${esc(card.result)}</p>
              <p><strong class="text-cand-red">Ý nghĩa:</strong> ${esc(card.meaning)}</p>
            </div>
            <p class="relative z-10 text-[11px] text-slate-500 text-right mt-2 font-medium">Chạm để lật lại ↺</p>
          </div>
        </div>
      </div>
    `).join('');

    bindAllFallbackImages(grid);
    grid.querySelectorAll('.flip-card').forEach(cardEl => {
      const toggle = () => cardEl.classList.toggle('is-flipped');
      cardEl.addEventListener('click', toggle);
      cardEl.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle();
        }
      });
    });
  }

  function createAwardSvg(id) {
    if (id === 'ho-chi-minh') {
      return `
        <svg viewBox="0 0 88 88" class="w-20 h-20 mx-auto drop-shadow-lg" aria-hidden="true">
          <defs>
            <linearGradient id="gGold1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#FCE79C"/><stop offset="50%" stop-color="#C59B27"/><stop offset="100%" stop-color="#8C6A10"/>
            </linearGradient>
          </defs>
          <polygon points="30,6 58,6 52,32 36,32" fill="#991B1B" stroke="url(#gGold1)" stroke-width="2"/>
          <line x1="40" y1="6" x2="40" y2="32" stroke="#E5C466" stroke-width="2"/>
          <line x1="48" y1="6" x2="48" y2="32" stroke="#E5C466" stroke-width="2"/>
          <circle cx="44" cy="54" r="28" fill="url(#gGold1)"/>
          <circle cx="44" cy="54" r="22" fill="#8B1E24" stroke="#FCE79C" stroke-width="1.5"/>
          <path d="M44 37 L48.8 48.2 L61 49.2 L51.7 57.2 L54.5 69 L44 62.6 L33.5 69 L36.3 57.2 L27 49.2 L39.2 48.2 Z" fill="url(#gGold1)"/>
          <circle cx="44" cy="54" r="4" fill="#FCE79C"/>
        </svg>
      `;
    }
    if (id === 'anh-hung') {
      return `
        <svg viewBox="0 0 88 88" class="w-20 h-20 mx-auto drop-shadow-lg" aria-hidden="true">
          <defs>
            <linearGradient id="gGold2" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#FFF0B3"/><stop offset="55%" stop-color="#C59B27"/><stop offset="100%" stop-color="#7D5D0A"/>
            </linearGradient>
          </defs>
          <rect x="27" y="8" width="34" height="18" rx="2" fill="#991B1B" stroke="url(#gGold2)" stroke-width="2"/>
          <rect x="41" y="8" width="6" height="18" fill="#E5C466"/>
          <path d="M44 26 L53 45 L74 47 L58 61 L63 81 L44 70 L25 81 L30 61 L14 47 L35 45 Z" fill="url(#gGold2)" stroke="#FFF0B3" stroke-width="1.2"/>
          <path d="M44 36 L49 48 L62 49 L52 57.5 L55 70 L44 63 L33 70 L36 57.5 L26 49 L39 48 Z" fill="#8B1E24"/>
        </svg>
      `;
    }
    if (id === 'quan-cong') {
      return `
        <svg viewBox="0 0 88 88" class="w-20 h-20 mx-auto drop-shadow-lg" aria-hidden="true">
          <defs>
            <linearGradient id="gGold3" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#FCE79C"/><stop offset="100%" stop-color="#B08618"/>
            </linearGradient>
          </defs>
          <polygon points="28,8 60,8 55,28 33,28" fill="#1B365D" stroke="url(#gGold3)" stroke-width="2"/>
          <line x1="44" y1="8" x2="44" y2="28" stroke="#E5C466" stroke-width="3"/>
          <path d="M44 28 L66 38 L66 58 Q66 74 44 82 Q22 74 22 58 L22 38 Z" fill="url(#gGold3)"/>
          <path d="M44 34 L60 42 L60 57 Q60 69 44 76 Q28 69 28 57 L28 42 Z" fill="#8B1E24"/>
          <path d="M44 43 L47.5 51.5 L56.5 52.2 L49.6 58 L51.7 66.8 L44 62 L36.3 66.8 L38.4 58 L31.5 52.2 L40.5 51.5 Z" fill="#FCE79C"/>
        </svg>
      `;
    }
    return `
      <svg viewBox="0 0 88 88" class="w-20 h-20 mx-auto drop-shadow-lg" aria-hidden="true">
        <defs>
          <linearGradient id="gGold4" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FCE79C"/><stop offset="100%" stop-color="#C59B27"/>
          </linearGradient>
        </defs>
        <rect x="20" y="10" width="4" height="68" rx="2" fill="url(#gGold4)"/>
        <circle cx="22" cy="10" r="4.5" fill="#FCE79C"/>
        <path d="M24 16 L72 16 L60 32 L72 48 L24 48 Z" fill="#991B1B" stroke="url(#gGold4)" stroke-width="2.5"/>
        <path d="M44 22 L47 29.5 L55 30 L49 35 L50.8 42.5 L44 38.2 L37.2 42.5 L39 35 L33 30 L41 29.5 Z" fill="#FCE79C"/>
        <path d="M34 58 L64 58 L64 74 L34 74 Z" fill="#FAF8F5" stroke="url(#gGold4)" stroke-width="2"/>
        <path d="M34 58 L49 67 L64 58" fill="none" stroke="#8B1E24" stroke-width="2"/>
      </svg>
    `;
  }

  function renderAwards() {
    const grid = document.getElementById('awardsGrid');
    if (!grid) return;
    grid.innerHTML = DATA.awardsData.map(a => `
      <div class="award-card tilt-card bg-black/25 rounded-2xl p-5 border border-cand-gold/35 text-center flex flex-col items-center overflow-hidden">
        <span class="card-glare" aria-hidden="true"></span>
        <div class="mb-3 relative z-10">${createAwardSvg(a.id)}</div>
        <div class="relative z-10 text-2xl font-extrabold text-cand-gold-light mb-1">${esc(a.year)}</div>
        <p class="relative z-10 font-bold text-white text-sm sm:text-base">${esc(a.title)}</p>
        <p class="relative z-10 text-xs text-slate-200 mt-1.5 leading-relaxed">${esc(a.desc)}</p>
      </div>
    `).join('');
    bindTiltCards(grid);
  }

  // -------------------- THƯ VIỆN ẢNH 06 KHU + LIGHTBOX --------------------
  function initGallery() {
    document.querySelectorAll('.img-mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        galleryImgMode = btn.dataset.imgMode || 'dual';
        lightboxKind = galleryImgMode === 'poster' ? 'poster' : 'real';
        document.querySelectorAll('.img-mode-btn').forEach(b => {
          const active = b.dataset.imgMode === galleryImgMode;
          b.className = active
            ? 'img-mode-btn px-4 py-2 rounded-full text-xs font-bold bg-cand-gold text-cand-navy-dark shadow transition'
            : 'img-mode-btn px-4 py-2 rounded-full text-xs font-semibold bg-white/10 text-slate-200 border border-white/20 hover:bg-white/20 transition';
        });
        renderGallery();
      });
    });

    document.querySelectorAll('#lightboxSwitch [data-lb-kind]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        lightboxKind = btn.dataset.lbKind || 'real';
        renderLightbox();
      });
    });

    const previewToggle = document.getElementById('localPreviewToggle');
    if (previewToggle) {
      previewToggle.addEventListener('change', () => {
        localPreviewMode = previewToggle.checked;
        renderGallery();
        showToast(localPreviewMode
          ? 'Đã bật chế độ xem trước ảnh cục bộ từ thiết bị.'
          : 'Đã ẩn nút tải ảnh cục bộ (chế độ khách tham quan).');
      });
    }

    const prevBtn = document.getElementById('lightboxPrevBtn');
    const nextBtn = document.getElementById('lightboxNextBtn');
    if (prevBtn) prevBtn.addEventListener('click', e => { e.stopPropagation(); stepLightbox(-1); });
    if (nextBtn) nextBtn.addEventListener('click', e => { e.stopPropagation(); stepLightbox(1); });

    // Vuốt ngang trong Lightbox
    const lbPanel = document.getElementById('lightboxPanel');
    if (lbPanel) {
      let sx = 0;
      let sy = 0;
      lbPanel.addEventListener('touchstart', e => {
        sx = e.changedTouches[0].clientX;
        sy = e.changedTouches[0].clientY;
      }, { passive: true });
      lbPanel.addEventListener('touchend', e => {
        const dx = e.changedTouches[0].clientX - sx;
        const dy = e.changedTouches[0].clientY - sy;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          stepLightbox(dx < 0 ? 1 : -1);
        }
      }, { passive: true });
    }

    renderGallery();
  }

  function renderGallery() {
    const grid = document.getElementById('galleryGrid');
    if (!grid) return;

    grid.innerHTML = DATA.galleryData.map((g, idx) => {
      const custom = customGalleryImages[g.id];
      const isAlt = !custom && g.realImage && galleryImgMode === 'dual';
      const onlyReal = !custom && g.realImage && galleryImgMode === 'real';
      const altDelay = (idx * 0.6).toFixed(2);
      return `
        <div class="tilt-card rounded-2xl bg-white/10 border border-white/15 overflow-hidden flex flex-col hover:border-cand-gold/60 transition">
          <span class="card-glare" aria-hidden="true"></span>
          <div data-lightbox-idx="${idx}" tabindex="0" role="button" aria-label="Phóng to ${esc(g.zone)}: ${esc(g.title)}"
            class="dual-slide-wrap aspect-[4/3] cursor-pointer group" style="--alt-delay: ${altDelay}s">
            ${custom
              ? `<img src="${esc(custom)}" alt="${esc(g.zone)} – ${esc(g.title)}" class="w-full h-full object-cover" />`
              : onlyReal
                ? renderRealImgInner(g.realImage, g.realCaption || g.title, g.realFit, g.zone, g.title, 'group-hover:scale-105 transition duration-500')
                : `
                  <div class="dual-slide-layer">
                    <img src="${esc(g.image)}" alt="${esc(g.zone)} – ${esc(g.title)}" loading="lazy"
                      data-fb-badge="${esc(g.zone)}" data-fb-title="${esc(g.title)}"
                      class="w-full h-full object-cover" />
                  </div>
                  ${isAlt ? `
                    <div class="dual-slide-layer dual-slide-real">
                      ${renderRealImgInner(g.realImage, g.realCaption || g.title, g.realFit, g.zone, g.title, '')}
                    </div>
                    <span class="dual-slide-badge-poster absolute bottom-2.5 left-2.5 z-10 px-2.5 py-0.5 rounded-full bg-cand-gold/95 text-cand-navy-dark text-[10px] font-extrabold shadow">Áp phích</span>
                    <span class="dual-slide-badge-real absolute bottom-2.5 left-2.5 z-10 px-2.5 py-0.5 rounded-full bg-sky-500/95 text-white text-[10px] font-extrabold shadow">Ảnh thật</span>
                  ` : ''}
                `
            }
            <span class="absolute top-2.5 left-2.5 z-10 px-2.5 py-0.5 rounded-full bg-cand-navy-dark/85 border border-cand-gold/50 text-cand-gold-light text-[11px] font-bold">
              ${esc(g.zone)}
            </span>
            <span class="absolute top-2.5 right-2.5 z-10 px-2.5 py-1 rounded bg-black/55 text-[11px] text-white opacity-90 group-hover:bg-cand-gold group-hover:text-cand-navy-dark transition font-semibold">
              Phóng to
            </span>
          </div>
          <div class="p-4 flex-1 flex flex-col justify-between bg-cand-navy-dark/85">
            <div>
              <h4 class="text-sm font-bold text-white leading-snug">${esc(g.zone)}: ${esc(g.title)}</h4>
              <p class="text-xs text-slate-300 mt-1.5 leading-relaxed">${esc(g.desc)}</p>
            </div>
            ${localPreviewMode ? `
              <div class="mt-3 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                <span class="text-[11px] text-cand-gold-light/90">Xem thử ảnh từ máy:</span>
                <label class="shrink-0 px-3 py-1.5 rounded-lg bg-cand-gold/20 hover:bg-cand-gold hover:text-cand-navy-dark text-cand-gold-light text-[11px] font-bold cursor-pointer transition">
                  Chọn ảnh
                  <input type="file" accept="image/*" class="hidden" data-upload-id="${g.id}" />
                </label>
              </div>
            ` : ''}
          </div>
        </div>
      `;
    }).join('');

    bindAllFallbackImages(grid);
    bindTiltCards(grid);
    grid.querySelectorAll('[data-lightbox-idx]').forEach(el => {
      const open = () => openLightbox(Number(el.dataset.lightboxIdx));
      el.addEventListener('click', open);
      el.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
    grid.querySelectorAll('input[data-upload-id]').forEach(inp => {
      inp.addEventListener('change', e => uploadGalleryImage(e, Number(inp.dataset.uploadId)));
    });
  }

  function uploadGalleryImage(event, id) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
      customGalleryImages[id] = e.target.result;
      renderGallery();
      showToast('Đã tải ảnh xem trước cục bộ vào khung trưng bày!');
    };
    reader.readAsDataURL(file);
  }

  function openLightbox(idx) {
    currentLightboxIndex = (idx + DATA.galleryData.length) % DATA.galleryData.length;
    renderLightbox();
    openModal('lightboxModal');
  }

  function stepLightbox(delta) {
    currentLightboxIndex = (currentLightboxIndex + delta + DATA.galleryData.length) % DATA.galleryData.length;
    renderLightbox();
  }

  function renderLightbox() {
    const g = DATA.galleryData[currentLightboxIndex];
    if (!g) return;
    const custom = customGalleryImages[g.id];
    const showReal = !custom && g.realImage && lightboxKind === 'real';
    const src = custom || (showReal ? g.realImage : g.image);

    document.querySelectorAll('#lightboxSwitch [data-lb-kind]').forEach(btn => {
      const active = (btn.dataset.lbKind === 'real') === showReal;
      btn.className = active
        ? 'px-2.5 py-1 bg-cand-gold text-cand-navy-dark transition'
        : 'px-2.5 py-1 bg-white/10 text-slate-200 hover:bg-white/20 transition';
    });

    document.getElementById('lightboxCaption').textContent = `${g.zone} – ${g.title} (${currentLightboxIndex + 1}/${DATA.galleryData.length})`;
    document.getElementById('lightboxDesc').textContent = showReal && g.realCaption ? `${g.desc} — ${g.realCaption}` : g.desc;

    const body = document.getElementById('lightboxBody');
    body.innerHTML = `
      <div class="w-full max-w-3xl aspect-[4/3] rounded-xl overflow-hidden bg-cand-navy-dark flex items-center justify-center">
        <img src="${esc(src)}" alt="${esc(g.zone)} – ${esc(g.title)}"
          data-fb-badge="${esc(g.zone)}" data-fb-title="${esc(g.title)}"
          class="w-full h-full object-contain" />
      </div>
    `;
    bindAllFallbackImages(body);
  }

  // -------------------- BẢO TÀNG VR 3D (MẶC ĐỊNH ./vr.html HOẶC OPENVGAL) --------------------
  function isValidVrUrl(url) {
    return /^https?:\/\//i.test(url) || /^\.\//i.test(url);
  }

  function getEffectiveVrUrl() {
    try {
      const override = (localStorage.getItem(CFG.STORAGE_KEYS.vrUrl) || '').trim();
      return override || (CFG.VR_DEFAULT_URL || './vr.html').trim();
    } catch (_) {
      return (CFG.VR_DEFAULT_URL || './vr.html').trim();
    }
  }

  function navigateToVr(url) {
    if (/^\.\//i.test(url)) {
      window.location.href = url;
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }

  function openVRDirect() {
    const url = getEffectiveVrUrl();
    if (url && isValidVrUrl(url)) {
      navigateToVr(url);
      return;
    }
    openVRModal();
  }

  function openVRModal() {
    const inp = document.getElementById('vrUrlInput');
    if (inp) inp.value = getEffectiveVrUrl();
    openModal('vrModal');
  }

  function initVR() {
    const saveOpenBtn = document.getElementById('vrSaveOpenBtn');
    const saveBtn = document.getElementById('vrSaveBtn');
    const resetBtn = document.getElementById('vrResetBtn');
    const inp = document.getElementById('vrUrlInput');

    if (saveOpenBtn) {
      saveOpenBtn.addEventListener('click', () => {
        const url = (inp.value || '').trim();
        if (!url || !isValidVrUrl(url)) {
          showToast('Vui lòng nhập đường dẫn hợp lệ (./vr.html hoặc https://...).');
          return;
        }
        try {
          if (url === (CFG.VR_DEFAULT_URL || './vr.html')) {
            localStorage.removeItem(CFG.STORAGE_KEYS.vrUrl);
          } else {
            localStorage.setItem(CFG.STORAGE_KEYS.vrUrl, url);
          }
        } catch (_) {}
        navigateToVr(url);
      });
    }
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        const url = (inp.value || '').trim();
        try {
          if (url && isValidVrUrl(url)) localStorage.setItem(CFG.STORAGE_KEYS.vrUrl, url);
          else localStorage.removeItem(CFG.STORAGE_KEYS.vrUrl);
        } catch (_) {}
        showToast(url ? 'Đã lưu đường dẫn VR 3D tạm trên trình duyệt!' : 'Đã xóa đường dẫn VR 3D tạm.');
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        try { localStorage.removeItem(CFG.STORAGE_KEYS.vrUrl); } catch (_) {}
        inp.value = CFG.VR_DEFAULT_URL || './vr.html';
        showToast('Đã khôi phục về Bảo tàng VR 3D mặc định (./vr.html).');
      });
    }
  }

  // -------------------- NHÂN VẬT AI HƯỚNG DẪN (MODAL) --------------------
  function initAIModal() {
    // Gắn fallback cho avatar trên header modal
    const modalAvatar = document.getElementById('aiModalAvatar');
    if (modalAvatar) {
      modalAvatar.addEventListener('error', () => {
        const wrap = modalAvatar.parentElement;
        if (wrap) wrap.innerHTML = window.createDaiUySvg('w-full h-full');
      }, { once: true });
    }

    chatController = AI.createChatController({
      messagesEl: document.getElementById('aiMessages'),
      chipsEl: document.getElementById('aiChips'),
      formEl: document.getElementById('aiForm'),
      inputEl: document.getElementById('aiInput'),
      sendBtnEl: document.getElementById('aiSendBtn'),
      voiceToggleEl: document.getElementById('aiVoiceToggle'),
      voiceLabelEl: document.getElementById('aiVoiceLabel'),
      waveEl: document.getElementById('aiWave'),
      micBtnEl: document.getElementById('aiMicBtn'),
      resetBtnEl: document.getElementById('aiResetBtn'),
      settingsBtnEl: document.getElementById('aiSettingsBtn'),
      settingsPanelEl: document.getElementById('aiSettingsPanel'),
      apiKeyInputEl: document.getElementById('aiApiKeyInput'),
      modelInputEl: document.getElementById('aiModelInput'),
      saveSettingsBtnEl: document.getElementById('aiSaveSettingsBtn'),
      clearKeyBtnEl: document.getElementById('aiClearKeyBtn'),
      engineBadgeEl: document.getElementById('aiEngineBadge'),
      onAction: handleAIAction,
      onToast: showToast
    });
  }

  function openAIChat(initialQuestion) {
    if (chatController) chatController.reloadHistory();
    openModal('aiModal');
    const input = document.getElementById('aiInput');
    if (initialQuestion && chatController) {
      setTimeout(() => chatController.ask(initialQuestion), 120);
    } else if (input) {
      setTimeout(() => input.focus(), 120);
    }
  }

  function handleAIAction(act) {
    if (!act) return;
    closeModal('aiModal');
    if (act.type === 'timeline') {
      openTimelineModal(Number(act.target));
    } else if (act.type === 'chapter') {
      goToChapter(Number(act.target), true);
    } else if (act.type === 'vr') {
      openVRDirect();
    } else if (act.type === 'gallery') {
      openLightbox(Number(act.target));
    } else if (act.type === 'tab') {
      const btn = document.querySelector(`.card-tab-btn[data-card-tab="${act.target}"]`);
      if (btn) btn.click();
      document.getElementById('achievements')?.scrollIntoView({ behavior: 'smooth' });
    } else if (act.type === 'card') {
      const achBtn = document.querySelector('.card-tab-btn[data-card-tab="achievements"]');
      if (achBtn) achBtn.click();
      const cardEl = document.querySelector(`.flip-card[data-card-id="${act.target}"]`);
      if (cardEl) {
        cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => cardEl.classList.add('is-flipped'), 450);
      }
    } else if (act.type === 'section' && act.target) {
      const targetEl = document.querySelector(act.target);
      if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
    }
  }

  // -------------------- PHÍM TẮT TOÀN TRANG --------------------
  function initKeyboardShortcuts() {
    document.addEventListener('keydown', e => {
      const tag = (document.activeElement?.tagName || '').toLowerCase();
      const typing = tag === 'input' || tag === 'textarea';

      if (e.key === 'Escape') {
        ['lightboxModal', 'timelineModal', 'vrModal', 'aiModal'].forEach(id => {
          const el = document.getElementById(id);
          if (el && el.classList.contains('flex')) closeModal(id);
        });
        return;
      }

      if (typing) return;

      // Lightbox đang mở -> phím mũi tên trái/phải đổi ảnh
      const lb = document.getElementById('lightboxModal');
      if (lb && lb.classList.contains('flex')) {
        if (e.key === 'ArrowLeft') stepLightbox(-1);
        if (e.key === 'ArrowRight') stepLightbox(1);
        return;
      }

      // Không mở modal -> phím mũi tên trái/phải lật chương sách ảnh
      if (!isAnyModalOpen()) {
        if (e.key === 'ArrowLeft') changeBookChapter(-1);
        if (e.key === 'ArrowRight') changeBookChapter(1);
      }
    });
  }

  // -------------------- HIỆU ỨNG THẨM MỸ & VI TƯƠNG TÁC --------------------
  const prefersReducedMotion = () =>
    Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function initReadingProgress() {
    const bar = document.getElementById('readingProgressBar');
    if (!bar) return;
    const update = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      bar.style.width = `${pct.toFixed(1)}%`;
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  }

  function updateTimelineAxisProgress() {
    const wrap = document.getElementById('timelineAxisWrap');
    const prog = document.getElementById('timelineAxisProgress');
    if (!wrap || !prog) return;
    const rect = wrap.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    const start = vh * 0.72;
    const raw = (start - rect.top) / Math.max(1, rect.height - 60);
    const ratio = Math.max(0, Math.min(1, raw));
    const isDesktop = window.innerWidth >= 1024;
    prog.style.transform = isDesktop
      ? `translateX(-50%) scaleY(${ratio.toFixed(3)})`
      : `scaleY(${ratio.toFixed(3)})`;
  }

  function initTimelineProgress() {
    window.addEventListener('scroll', updateTimelineAxisProgress, { passive: true });
    window.addEventListener('resize', updateTimelineAxisProgress, { passive: true });
    updateTimelineAxisProgress();
  }

  function observeTimelineItems(container) {
    const items = container.querySelectorAll('.timeline-item-reveal');
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      items.forEach(el => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    items.forEach(el => io.observe(el));
  }

  function initHeroDust() {
    const canvas = document.getElementById('heroDustCanvas');
    if (!canvas || prefersReducedMotion()) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    const particles = [];
    const count = 30;

    function resize() {
      const parent = canvas.parentElement;
      if (!parent) return;
      w = canvas.width = parent.clientWidth;
      h = canvas.height = parent.clientHeight;
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * (w || 1200),
        y: Math.random() * (h || 600),
        r: 1.0 + Math.random() * 2.1,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -0.15 - Math.random() * 0.32,
        a: 0.2 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        gold: Math.random() > 0.25
      });
    }

    function draw(now) {
      ctx.clearRect(0, 0, w, h);
      const t = now * 0.0012;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -8) { p.y = h + 8; p.x = Math.random() * w; }
        if (p.x < -8) p.x = w + 8;
        if (p.x > w + 8) p.x = -8;
        const alpha = p.a * (0.6 + 0.4 * Math.sin(t + p.phase));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.gold
          ? `rgba(229, 196, 102, ${alpha.toFixed(3)})`
          : `rgba(255, 255, 255, ${(alpha * 0.75).toFixed(3)})`;
        ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  function initCounters() {
    const els = document.querySelectorAll('[data-count-to]');
    if (!els.length || prefersReducedMotion()) return;
    els.forEach(el => {
      const target = Number(el.dataset.countTo || 0);
      const pad = el.dataset.countPad === 'true';
      const duration = 1150;
      const start = performance.now();
      const tick = now => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = Math.round(eased * target);
        el.textContent = pad && val < 10 ? `0${val}` : String(val);
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  function bindTiltCards(container) {
    if (prefersReducedMotion()) return;
    const canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!canHover) return;

    container.querySelectorAll('.tilt-card').forEach(card => {
      const glare = card.querySelector('.card-glare');
      card.addEventListener('pointermove', e => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / Math.max(1, rect.width);
        const py = (e.clientY - rect.top) / Math.max(1, rect.height);
        const rx = (0.5 - py) * 7;
        const ry = (px - 0.5) * 7;
        card.style.transform = `perspective(700px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
        if (glare) {
          glare.style.background = `radial-gradient(circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(255, 243, 196, 0.24) 0%, transparent 62%)`;
        }
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  function initButtonRipples() {
    if (prefersReducedMotion()) return;
    document.querySelectorAll('.btn-sheen').forEach(btn => {
      btn.addEventListener('pointerdown', e => {
        const rect = btn.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const span = document.createElement('span');
        span.className = 'ripple-effect';
        span.style.width = span.style.height = `${size}px`;
        span.style.left = `${e.clientX - rect.left - size / 2}px`;
        span.style.top = `${e.clientY - rect.top - size / 2}px`;
        btn.appendChild(span);
        setTimeout(() => span.remove(), 650);
      });
    });
  }

  // -------------------- KHỞI TẠO TOÀN BỘ ỨNG DỤNG --------------------
  window.addEventListener('DOMContentLoaded', () => {
    const heroImg = document.getElementById('heroBgImg');
    if (heroImg) {
      heroImg.addEventListener('error', () => heroImg.classList.add('hidden'), { once: true });
    }

    initNavigation();
    initReadingProgress();
    initHeroDust();
    initCounters();
    initTimeline();
    initTimelineProgress();
    initPhotobook();
    initArchive();
    initAchievements();
    initVR();
    initAIModal();
    initKeyboardShortcuts();
    initButtonRipples();

    // Hỗ trợ mở thẳng phân khu từ trang ai-huong-dan.html hoặc vr.html (#timeline, #photobook, #ai...)
    const params = new URLSearchParams(window.location.search);
    const presetQ = (params.get('q') || '').trim();
    if (window.location.hash === '#ai' || presetQ) {
      openAIChat(presetQ || undefined);
    } else if (window.location.hash) {
      const target = document.querySelector(window.location.hash);
      if (target) setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 150);
    }
  });
})();
