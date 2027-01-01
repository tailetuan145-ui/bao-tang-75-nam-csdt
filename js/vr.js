/* =====================================================================
   BẢO TÀNG THỰC TẾ ẢO VR 3D – THREE.JS (KHÔNG CẦN BUILD / NPM)
   Đồng bộ hoàn toàn với window.MUSEUM_DATA trong js/data.js
   - Tự fallback CanvasTexture khi thiếu ảnh
   - Tự fallback chế độ 2D Carousel khi không có WebGL / CDN lỗi
   - Escape HTML toàn diện chống XSS
   ===================================================================== */

const DATA = window.MUSEUM_DATA || {};
const ROOM = { W: 20, D: 26, H: 6, halfW: 10, halfD: 13 };
const BOUND = { x: 8.6, z: 11.4, plinthRadius: 3.35 };
const EYE_HEIGHT = 1.66;

const PALETTE = {
  red: '#8B1E24',
  redDark: '#661217',
  navy: '#1B365D',
  navyDark: '#102340',
  gold: '#C59B27',
  goldLight: '#E5C466',
  tech: '#0EA5E9',
  cream: '#FAF8F5'
};

// -------------------- TIỆN ÍCH AN TOÀN & GIỌNG ĐỌC --------------------
function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getAiLink(question) {
  return `./ai-huong-dan.html?q=${encodeURIComponent(question || '')}`;
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('vrToast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 3000);
}

let cachedViVoice = null;
let isSpeaking = false;
function loadViVoice() {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  if (!voices.length) return cachedViVoice;
  cachedViVoice =
    voices.find(v => v.lang && v.lang.toLowerCase() === 'vi-vn') ||
    voices.find(v => v.lang && v.lang.toLowerCase().startsWith('vi')) ||
    voices.find(v => v.name && /vietnamese|tiếng việt|linh|hoaimy|namminh/i.test(v.name)) ||
    null;
  return cachedViVoice;
}

if ('speechSynthesis' in window) {
  loadViVoice();
  if (typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
    window.speechSynthesis.onvoiceschanged = loadViVoice;
  }
}

let tourAudioEl = null;
function stopSpeech() {
  if ('speechSynthesis' in window) {
    try { window.speechSynthesis.cancel(); } catch (_) {}
  }
  if (tourAudioEl) {
    try { tourAudioEl.pause(); tourAudioEl.currentTime = 0; } catch (_) {}
  }
  isSpeaking = false;
  const lbl = document.getElementById('exhibitSpeakLabel');
  if (lbl) lbl.textContent = 'Nghe thuyết minh';
  const fbBtn = document.getElementById('fbSpeakBtn');
  if (fbBtn) fbBtn.textContent = '🔊 Nghe thuyết minh';
  const guidedSpeakBtn = document.getElementById('guidedSpeakBtn');
  if (guidedSpeakBtn) {
    guidedSpeakBtn.textContent = '🔊 Nghe';
    guidedSpeakBtn.classList.remove('is-on');
  }
}

function speakText(text, onStart, onEnd) {
  if (!('speechSynthesis' in window)) {
    showToast('Trình duyệt chưa hỗ trợ giọng đọc tự động.');
    return;
  }
  stopSpeech();
  const utter = new SpeechSynthesisUtterance(String(text || ''));
  utter.lang = 'vi-VN';
  utter.rate = 0.98;
  const v = loadViVoice();
  if (v) utter.voice = v;
  utter.onstart = () => { isSpeaking = true; if (onStart) onStart(); };
  utter.onend = () => { isSpeaking = false; if (onEnd) onEnd(); };
  utter.onerror = () => { isSpeaking = false; if (onEnd) onEnd(); };
  try {
    window.speechSynthesis.speak(utter);
  } catch (_) {
    isSpeaking = false;
    if (onEnd) onEnd();
  }
}

// -------------------- TỔNG HỢP DANH MỤC HIỆN VẬT TƯƠNG TÁC --------------------
function buildExhibitCatalog() {
  const g = DATA.galleryData || [];
  const b = DATA.bookChapters || [];
  const a = DATA.awardsData || [];
  const t = DATA.timelineData || [];

  const zoneMeta = [
    {
      period: '1945 – 1954',
      aiPrompt: 'Kể chi tiết về cội nguồn lịch sử và Ngày truyền thống 31/12/1951',
      highlights: [
        '19/08/1945: Sở Liêm phóng, Sở Trinh sát, Quốc gia Tự vệ cuộc.',
        '31/12/1951: Thành lập Phòng Chấp pháp – Ngày truyền thống lực lượng.',
        'Khám phá các vụ án gián điệp, góp phần Chiến thắng Điện Biên Phủ (1954).'
      ],
      companions: [
        { img: './assets/images/photos/chuong-01-dbp.jpg', badge: 'Điện Biên Phủ 1954', title: 'Ảnh tư liệu lịch sử', sub: 'Kháng chiến chống thực dân Pháp.' },
        { img: './assets/images/photos/moc-02-1951.jpg', badge: 'Chủ tịch Hồ Chí Minh', title: 'Chân dung lịch sử 1946', sub: 'Người sáng lập & rèn luyện lực lượng CAND.' }
      ],
      x: -9.82, z: 7.0, rotY: Math.PI / 2,
      viewPos: { x: -4.4, z: 7.0 }, lookAt: { x: -9.82, y: 2.35, z: 7.0 }
    },
    {
      period: '1953 – 2015',
      aiPrompt: 'Nghị định 250/CP năm 1981 và Pháp lệnh 23/2004 có ý nghĩa gì?',
      highlights: [
        'Sắc lệnh 141-SL (16/2/1953) & Cục Chấp pháp (29/9/1961).',
        'Nghị định 250/CP (12/6/1981): tách 2 hệ thống Điều tra 3 cấp.',
        'Pháp lệnh 23/2004 (01/10/2004): thành lập Văn phòng Cơ quan CSĐT.'
      ],
      companions: [
        { img: './assets/images/photos/moc-05-law.jpg', badge: 'Hành lang pháp lý', title: 'Nhà Quốc hội Việt Nam', sub: 'Nền tảng tổ chức 1953 – 2015.' },
        { img: './assets/images/photos/moc-07-bca.jpg', badge: '01/10/2004', title: 'Công an hiệu CAND', sub: t[6]?.short || '' }
      ],
      x: -9.82, z: 0.0, rotY: Math.PI / 2,
      viewPos: { x: -4.6, z: 0.0 }, lookAt: { x: -9.82, y: 2.35, z: 0.0 }
    },
    {
      period: '2001 – 2026',
      aiPrompt: 'Kể tên các chuyên án, đại án và chiến công tiêu biểu của lực lượng',
      highlights: [
        'Chuyên án Năm Cam (Z5.01) xét xử 155 bị cáo năm 2003.',
        'Đại án PVN/PVC, FLC, Vạn Thịnh Phát – SCB, Việt Á, Cục Đăng kiểm.',
        'Loạt vụ án chống hàng giả thực phẩm năm 2025 bảo vệ người tiêu dùng.'
      ],
      companions: [
        { img: './assets/images/real-cards/chien-cong/09-front.webp', badge: 'Thẻ #09', title: 'Chuyên án Năm Cam (Z5.01)', sub: 'Xóa sổ băng nhóm tội phạm lớn nhất VN.' },
        { img: './assets/images/real-cards/chien-cong/19-front.webp', badge: 'Thẻ #19', title: 'Đại án PVN/PVC', sub: 'Đinh La Thăng, Trịnh Xuân Thanh.' }
      ],
      x: -9.82, z: -7.0, rotY: Math.PI / 2,
      viewPos: { x: -4.4, z: -7.0 }, lookAt: { x: -9.82, y: 2.35, z: -7.0 }
    },
    {
      period: '2025 – 2026',
      aiPrompt: 'Quyết định 422/QĐ-TTg về chuyển đổi số trong tố tụng hình sự có nội dung gì?',
      highlights: [
        'Phương án 01/PA-BCA-C01 (18/02/2025) & Hướng dẫn 30/HD-BCA-C01 (22/06/2025).',
        'QĐ 422/QĐ-TTg (10/03/2026) & QĐ 2323/QĐ-TTg (26/11/2026).',
        'Làm chủ dữ liệu lớn, truy vết dòng tiền và tài sản số.'
      ],
      companions: [
        { img: './assets/images/photos/moc-08-interpol.jpg', badge: 'Interpol', title: 'Hợp tác quốc tế', sub: 'Đấu tranh tội phạm xuyên quốc gia.' },
        { img: './assets/images/book/chuong-06.jpg', badge: 'QĐ 422', title: 'Chuyển đổi số TTHS', sub: 'Hiện đại hóa lực lượng trước năm 2030.' }
      ],
      x: 9.82, z: -7.0, rotY: -Math.PI / 2,
      viewPos: { x: 4.4, z: -7.0 }, lookAt: { x: 9.82, y: 2.35, z: -7.0 }
    },
    {
      period: 'Tầm nhìn 2027 – 2030',
      aiPrompt: 'Tổng Bí thư, Chủ tịch nước Tô Lâm giao 05 nhiệm vụ trọng tâm nào ngày 20/12/2026?',
      highlights: [
        'Vị thế “trái tim”, “đầu não”, “hệ thần kinh trung ương” công tác điều tra.',
        'Nòng cốt xây dựng “xã hội không tội phạm” (lộ trình 2027 – 2030).',
        '05 nhiệm vụ chiến lược gắn điều tra với kiến tạo phát triển.'
      ],
      companions: [
        { img: './assets/images/real-cards/lanh-dao/14-back.webp', badge: '20/12/2026', title: 'Chỉ đạo Tổng Bí thư Tô Lâm', sub: 'Chủ động nhận diện, đi trước tội phạm.' },
        { img: './assets/images/real-cards/lanh-dao/01-back.webp', badge: '11/03/1948', title: 'Sáu điều Bác Hồ dạy CAND', sub: 'Thư gửi Công an Khu XII.' }
      ],
      x: 9.82, z: 0.0, rotY: -Math.PI / 2,
      viewPos: { x: 4.6, z: 0.0 }, lookAt: { x: 9.82, y: 2.35, z: 0.0 }
    },
    {
      period: 'Học viện CSND',
      aiPrompt: 'Thế hệ học viên Học viện CSND rèn luyện 04 phẩm chất nào để tiếp bước truyền thống?',
      highlights: [
        'Sản phẩm dự thi của Học viện Cảnh sát nhân dân.',
        'Rèn luyện 04 phẩm chất: Bản lĩnh chính trị – Thể lực tinh nhuệ – Trí tuệ sắc bén – Làm chủ công nghệ.',
        'Kết nối trải nghiệm số: VR 3D & AI Đại úy Nguyễn Phan Hiền Anh.'
      ],
      companions: [
        { img: './assets/images/real-cards/chien-cong/36-front.webp', badge: 'Thẻ #36', title: 'Sữa giả Rance Pharma – Hacofood', sub: 'Bảo vệ sức khỏe người tiêu dùng.' },
        { img: './assets/images/photos/khu-06-hvcsnd.jpg', badge: 'Học viện CSND', title: 'Biểu trưng nhà trường', sub: 'Bản lĩnh – Thể lực – Trí tuệ – Công nghệ.' }
      ],
      x: 9.82, z: 7.0, rotY: -Math.PI / 2,
      viewPos: { x: 4.4, z: 7.0 }, lookAt: { x: 9.82, y: 2.35, z: 7.0 }
    }
  ];

  const exhibits = [];
  for (let i = 0; i < 6; i++) {
    const item = g[i] || { zone: `Khu ${i + 1}`, title: `Khu trưng bày ${i + 1}`, desc: '', image: `./assets/images/gallery/khu-0${i + 1}.jpg`, color: PALETTE.navy };
    const meta = zoneMeta[i];
    exhibits.push({
      id: `khu-${i + 1}`,
      kind: 'zone',
      zoneIndex: i,
      badge: item.zone || `Khu ${i + 1}`,
      title: item.title,
      period: meta.period,
      desc: item.desc,
      highlights: meta.highlights,
      image: item.image,
      color: item.color || PALETTE.navy,
      aiPrompt: meta.aiPrompt,
      companions: meta.companions,
      placement: meta
    });
  }

  // 02 vị trí trưng bày Sách ảnh 56 trang (trên bục lục giác & bàn trưng bày đỏ)
  [
    { id: 'sach-1', badge: 'Sách ảnh 56 trang', title: 'Biên niên Hình ảnh 75 năm (1951 – 2026)', period: '1951 – 2026' },
    { id: 'sach-2', badge: 'Sách ảnh 56 trang', title: 'Biên niên Hình ảnh 75 năm (1951 – 2026)', period: '1951 – 2026' }
  ].forEach(bk => {
    exhibits.push({
      id: bk.id,
      kind: 'book',
      badge: bk.badge,
      title: bk.title,
      period: bk.period,
      desc: 'Ấn phẩm Sách ảnh 56 trang hoàn chỉnh. Chạm để mở lật từng trang giống sách thật (FlipHTML5) hoặc xem hiệu ứng lật cong 3D ngay trong Kính VR.',
      highlights: [],
      image: './assets/images/sach-anh/trang-01.webp',
      color: PALETTE.redDark,
      aiPrompt: 'Tóm tắt các chương chính của Sách ảnh Biên niên Hình ảnh 75 năm Văn phòng Cơ quan CSĐT'
    });
  });

  // 04 Phần thưởng cao quý quanh bục lục giác
  a.forEach((aw, idx) => {
    exhibits.push({
      id: `thuong-${idx + 1}`,
      kind: 'award',
      badge: 'Phần thưởng cao quý',
      title: aw.title,
      period: aw.year,
      desc: aw.desc,
      highlights: [
        'Ghi nhận của Đảng, Nhà nước, Chính phủ và Bộ Công an.',
        'Đỉnh cao truyền thống 75 năm Văn phòng Cơ quan CSĐT (1951 – 2026).'
      ],
      image: idx <= 1 ? './assets/images/timeline/moc-09.jpg' : './assets/images/gallery/khu-03.jpg',
      color: PALETTE.red,
      aiPrompt: `Cho biết ý nghĩa của phần thưởng ${aw.title} trao tặng lực lượng Văn phòng Cơ quan CSĐT`
    });
  });

  return exhibits;
}

const EXHIBITS = buildExhibitCatalog();
const ZONE_EXHIBITS = EXHIBITS.filter(e => e.kind === 'zone');

// -------------------- CẤU HÌNH SÁCH ẢNH 56 TRANG (CHUNG 2D & 3D VR) --------------------
const BOOK_TOTAL_PAGES = 56;
const BOOK_IMG_DIR = './assets/images/sach-anh';
const BOOK_CHAPTERS = [
  { label: 'Bìa trước', short: 'Bìa', page: 1, end: 1 },
  { label: 'Lời mở đầu', short: 'Mở đầu', page: 2, end: 2 },
  { label: 'Chương 1: Cội nguồn lịch sử', short: 'Ch.1', page: 3, end: 12 },
  { label: 'Chương 2: Xây dựng & trưởng thành', short: 'Ch.2', page: 13, end: 22 },
  { label: 'Chương 3: Chiến công tiêu biểu', short: 'Ch.3', page: 23, end: 38 },
  { label: 'Chương 4: Dấu ấn & sự kiện', short: 'Ch.4', page: 39, end: 47 },
  { label: 'Chương 5: Tiếp nối tương lai', short: 'Ch.5', page: 48, end: 55 },
  { label: 'Bìa sau', short: 'Bìa sau', page: 56, end: 56 }
];

function bookPageSrc(num) {
  return `${BOOK_IMG_DIR}/trang-${String(Math.max(1, Math.min(BOOK_TOTAL_PAGES, num))).padStart(2, '0')}.webp`;
}

function findBookChapter(page1) {
  return BOOK_CHAPTERS.find(c => page1 >= c.page && page1 <= c.end) || BOOK_CHAPTERS[0];
}

function formatSpreadLabel(page1) {
  const p = Math.max(1, Math.min(BOOK_TOTAL_PAGES, page1));
  if (p === 1 || p === BOOK_TOTAL_PAGES) return `Trang ${p} / ${BOOK_TOTAL_PAGES}`;
  const left = p % 2 === 0 ? p : p - 1;
  const right = Math.min(BOOK_TOTAL_PAGES, left + 1);
  return left === right ? `Trang ${left} / ${BOOK_TOTAL_PAGES}` : `Trang ${left}–${right} / ${BOOK_TOTAL_PAGES}`;
}

function pageToSpread(page1) {
  const p = Math.max(1, Math.min(BOOK_TOTAL_PAGES, page1));
  if (p <= 1) return 0;
  if (p >= BOOK_TOTAL_PAGES) return Math.floor(BOOK_TOTAL_PAGES / 2);
  return Math.floor(p / 2);
}

function spreadLeftPage(spread) {
  if (spread <= 0) return null;
  if (spread >= Math.floor(BOOK_TOTAL_PAGES / 2)) return BOOK_TOTAL_PAGES;
  return spread * 2;
}

function spreadRightPage(spread) {
  if (spread <= 0) return 1;
  if (spread >= Math.floor(BOOK_TOTAL_PAGES / 2)) return null;
  return spread * 2 + 1;
}

function spreadToFirstPage(spread) {
  const l = spreadLeftPage(spread);
  if (l) return l;
  return spreadRightPage(spread) || 1;
}

// Âm thanh lật giấy nhẹ bằng Web Audio API
let vrBookSoundEnabled = false;
let vrAudioCtx = null;
function playVrFlipSound() {
  if (!vrBookSoundEnabled) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!vrAudioCtx) vrAudioCtx = new AC();
    if (vrAudioCtx.state === 'suspended') vrAudioCtx.resume();
    const dur = 0.22;
    const sr = vrAudioCtx.sampleRate;
    const buf = vrAudioCtx.createBuffer(1, Math.floor(sr * dur), sr);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      data[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * t) * Math.pow(1 - t, 0.7) * 0.28;
    }
    const src = vrAudioCtx.createBufferSource();
    src.buffer = buf;
    const filter = vrAudioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, vrAudioCtx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(620, vrAudioCtx.currentTime + dur);
    filter.Q.value = 0.85;
    const gain = vrAudioCtx.createGain();
    gain.gain.setValueAtTime(0.45, vrAudioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, vrAudioCtx.currentTime + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(vrAudioCtx.destination);
    src.start();
  } catch (_) {}
}

function syncVrSoundButtons() {
  const b2d = document.getElementById('vrBookSoundBtn');
  if (b2d) {
    b2d.textContent = vrBookSoundEnabled ? '🔊 Âm lật: Bật' : '🔇 Âm lật';
    b2d.setAttribute('aria-pressed', String(vrBookSoundEnabled));
  }
  const b3d = document.getElementById('vr3DBookSoundBtn');
  if (b3d) {
    b3d.textContent = vrBookSoundEnabled ? '🔊' : '🔇';
    b3d.setAttribute('aria-pressed', String(vrBookSoundEnabled));
  }
}

// Trình đọc FlipHTML5 (StPageFlip) trong modal vr.html
let vrLastBookPage = 1;
let vrFlipBookApi = null;
let onRequestSwitch3DBook = null;

function ensureVrModalNeighborImages(container, page1) {
  if (!container) return;
  const min = Math.max(1, page1 - 3);
  const max = Math.min(BOOK_TOTAL_PAGES, page1 + 4);
  for (let p = min; p <= max; p++) {
    const img = container.querySelector(`img[data-pg="${p}"]`);
    if (img && img.dataset.src && !img.getAttribute('src')) {
      img.setAttribute('src', img.dataset.src);
    }
  }
}

function isVrBookModalOpen() {
  const m = document.getElementById('vrBookModal');
  return Boolean(m && m.classList.contains('is-open'));
}

function closeVrBookModal() {
  const m = document.getElementById('vrBookModal');
  if (m) m.classList.remove('is-open');
}

function openVrBookModal(startPage) {
  const modal = document.getElementById('vrBookModal');
  const mount = document.getElementById('vrBookMount');
  if (!modal || !mount) return;
  const targetPage = Math.max(1, Math.min(BOOK_TOTAL_PAGES, startPage || vrLastBookPage || 1));
  vrLastBookPage = targetPage;

  if (!window.St || !window.St.PageFlip) {
    if (typeof onRequestSwitch3DBook === 'function') {
      onRequestSwitch3DBook(targetPage);
    } else {
      showToast('Không tải được thư viện lật trang StPageFlip.');
    }
    return;
  }

  closeExhibitModal();
  modal.classList.add('is-open');

  const tocEl = document.getElementById('vrBookToc');
  const indicatorEl = document.getElementById('vrBookIndicator');
  const chapterEl = document.getElementById('vrBookChapterLabel');
  const rangeEl = document.getElementById('vrBookRange');
  const prevBtn = document.getElementById('vrBookPrevBtn');
  const nextBtn = document.getElementById('vrBookNextBtn');

  const syncUI = page1 => {
    vrLastBookPage = Math.max(1, Math.min(BOOK_TOTAL_PAGES, page1));
    const ch = findBookChapter(vrLastBookPage);
    let isPortrait = false;
    try {
      isPortrait = vrFlipBookApi && vrFlipBookApi.getOrientation() === 'portrait';
    } catch (_) {}
    if (indicatorEl) {
      indicatorEl.textContent = (isPortrait || vrLastBookPage === 1 || vrLastBookPage === BOOK_TOTAL_PAGES)
        ? `Trang ${vrLastBookPage} / ${BOOK_TOTAL_PAGES}`
        : formatSpreadLabel(vrLastBookPage);
    }
    if (chapterEl) chapterEl.textContent = ch.label;
    if (rangeEl) rangeEl.value = String(vrLastBookPage);
    if (prevBtn) prevBtn.disabled = vrLastBookPage <= 1;
    if (nextBtn) nextBtn.disabled = vrLastBookPage >= BOOK_TOTAL_PAGES;
    if (tocEl) {
      tocEl.querySelectorAll('[data-vrb-jump]').forEach(btn => {
        const p = Number(btn.dataset.vrbJump);
        const item = BOOK_CHAPTERS.find(c => c.page === p);
        btn.classList.toggle('is-active', Boolean(item && vrLastBookPage >= item.page && vrLastBookPage <= item.end));
      });
    }
    ensureVrModalNeighborImages(mount, vrLastBookPage);
  };

  // Chờ 1 nhịp nhỏ để modal display:flex -> StPageFlip đo đúng kích thước khung
  setTimeout(() => {
    if (!vrFlipBookApi) {
      let html = '';
      for (let p = 1; p <= BOOK_TOTAL_PAGES; p++) {
        const isHard = p === 1 || p === BOOK_TOTAL_PAGES;
        const density = isHard ? 'hard' : 'soft';
        const coverCls = p === 1 ? 'fb-cover-front' : (p === BOOK_TOTAL_PAGES ? 'fb-cover-back' : (p % 2 === 0 ? 'fb-page-left' : 'fb-page-right'));
        const eager = p <= 6 || p >= BOOK_TOTAL_PAGES - 1 || Math.abs(p - targetPage) <= 4;
        const srcAttr = eager ? `src="${bookPageSrc(p)}"` : '';
        html += `
          <div class="fb-sheet ${coverCls}" data-density="${density}">
            <div class="fb-sheet-inner">
              <img ${srcAttr} data-src="${bookPageSrc(p)}" data-pg="${p}" alt="Sách ảnh 75 năm – Trang ${p} / ${BOOK_TOTAL_PAGES}" decoding="async" draggable="false" />
              ${isHard ? '' : `<span class="fb-sheet-num ${p % 2 === 0 ? 'is-left' : 'is-right'}">${p}</span>`}
            </div>
          </div>
        `;
      }
      mount.innerHTML = html;

      vrFlipBookApi = new window.St.PageFlip(mount, {
        width: 560,
        height: 396,
        size: 'stretch',
        minWidth: 240,
        maxWidth: 880,
        minHeight: 170,
        maxHeight: 622,
        maxShadowOpacity: 0.58,
        showCover: true,
        usePortrait: true,
        mobileScrollSupport: false,
        drawShadow: true,
        flippingTime: 760,
        startPage: targetPage - 1,
        autoSize: true,
        clickEventForward: true,
        useMouseEvents: true,
        swipeDistance: 22,
        showPageCorners: true,
        disableFlipByClick: false
      });
      vrFlipBookApi.loadFromHTML(mount.querySelectorAll('.fb-sheet'));
      vrFlipBookApi.on('flip', e => {
        playVrFlipSound();
        syncUI(e.data + 1);
      });
      vrFlipBookApi.on('changeOrientation', () => {
        try { syncUI(vrFlipBookApi.getCurrentPageIndex() + 1); } catch (_) {}
      });

      if (tocEl) {
        tocEl.innerHTML = BOOK_CHAPTERS.map(ch => `
          <button type="button" data-vrb-jump="${ch.page}" class="vr-toc-pill">${escapeHtml(ch.short)}</button>
        `).join('');
        tocEl.querySelectorAll('[data-vrb-jump]').forEach(btn => {
          btn.addEventListener('click', () => {
            const p = Number(btn.dataset.vrbJump);
            ensureVrModalNeighborImages(mount, p);
            vrFlipBookApi.flip(p - 1, p > vrLastBookPage ? 'top' : 'bottom');
          });
        });
      }

      prevBtn?.addEventListener('click', () => {
        ensureVrModalNeighborImages(mount, vrLastBookPage - 2);
        vrFlipBookApi.flipPrev('top');
      });
      nextBtn?.addEventListener('click', () => {
        ensureVrModalNeighborImages(mount, vrLastBookPage + 2);
        vrFlipBookApi.flipNext('top');
      });
      rangeEl?.addEventListener('input', () => {
        const p = Math.max(1, Math.min(BOOK_TOTAL_PAGES, Number(rangeEl.value)));
        if (indicatorEl) indicatorEl.textContent = formatSpreadLabel(p);
        if (chapterEl) chapterEl.textContent = findBookChapter(p).label;
      });
      rangeEl?.addEventListener('change', () => {
        const p = Math.max(1, Math.min(BOOK_TOTAL_PAGES, Number(rangeEl.value)));
        ensureVrModalNeighborImages(mount, p);
        vrFlipBookApi.turnToPage(p - 1);
        syncUI(p);
      });
      document.getElementById('vrBookSoundBtn')?.addEventListener('click', () => {
        vrBookSoundEnabled = !vrBookSoundEnabled;
        syncVrSoundButtons();
        if (vrBookSoundEnabled) playVrFlipSound();
      });
      document.getElementById('vrBookCloseBtn')?.addEventListener('click', closeVrBookModal);
      document.getElementById('vrBookSwitch3DBtn')?.addEventListener('click', () => {
        closeVrBookModal();
        if (typeof onRequestSwitch3DBook === 'function') {
          onRequestSwitch3DBook(vrLastBookPage);
        }
      });
    } else {
      try {
        vrFlipBookApi.update();
        ensureVrModalNeighborImages(mount, targetPage);
        vrFlipBookApi.turnToPage(targetPage - 1);
      } catch (_) {}
    }
    syncUI(targetPage);
  }, 55);
}

// -------------------- VẼ CANVAS TEXTURE (ĐÔNG SƠN / ĐÁ / TRANH DỰ PHÒNG) --------------------
function drawDongSonOnCtx(ctx, cx, cy, radius, strokeStyle) {
  ctx.save();
  ctx.strokeStyle = strokeStyle;
  ctx.fillStyle = strokeStyle;

  const rings = [
    [1.0, 4], [0.95, 1.5], [0.87, 3], [0.78, 1.5],
    [0.68, 3], [0.58, 1.5], [0.46, 3], [0.34, 1.5]
  ];
  rings.forEach(([frac, lw]) => {
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * frac, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Ngôi sao 12 cánh trung tâm trống đồng
  ctx.beginPath();
  for (let i = 0; i < 24; i++) {
    const ang = -Math.PI / 2 + i * (Math.PI / 12);
    const rr = i % 2 === 0 ? radius * 0.28 : radius * 0.11;
    const x = cx + Math.cos(ang) * rr;
    const y = cy + Math.sin(ang) * rr;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.globalAlpha = 0.35;
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.lineWidth = 2;
  ctx.stroke();

  // 16 chấm tròn
  for (let i = 0; i < 16; i++) {
    const ang = i * ((Math.PI * 2) / 16);
    ctx.beginPath();
    ctx.arc(cx + Math.cos(ang) * radius * 0.91, cy + Math.sin(ang) * radius * 0.91, radius * 0.014, 0, Math.PI * 2);
    ctx.fill();
  }

  // 24 vạch hướng
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 24; i++) {
    const ang = i * ((Math.PI * 2) / 24);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * radius * 0.68, cy + Math.sin(ang) * radius * 0.68);
    ctx.lineTo(cx + Math.cos(ang) * radius * 0.78, cy + Math.sin(ang) * radius * 0.78);
    ctx.stroke();
  }

  ctx.restore();
}

function wrapLines(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (ctx.measureText(test).width <= maxWidth || !cur) {
      cur = test;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function makeFloorMarbleCanvas() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#EFECE5';
  ctx.fillRect(0, 0, 512, 512);

  // Vân đá cẩm thạch nhẹ
  ctx.strokeStyle = 'rgba(27,54,93,0.045)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 18; i++) {
    ctx.beginPath();
    const y0 = Math.random() * 512;
    ctx.moveTo(0, y0);
    ctx.bezierCurveTo(170, y0 + (Math.random() - 0.5) * 80, 340, y0 + (Math.random() - 0.5) * 80, 512, y0 + (Math.random() - 0.5) * 40);
    ctx.stroke();
  }

  // Đường ron gạch đá 2×2
  ctx.strokeStyle = 'rgba(139,120,86,0.18)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 254, 254);
  ctx.strokeRect(257, 1, 254, 254);
  ctx.strokeRect(1, 257, 254, 254);
  ctx.strokeRect(257, 257, 254, 254);
  return c;
}

function makeDongSonFloorCanvas() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');

  // Nền tròn màu đỏ đô – navy viền vàng đồng
  const grad = ctx.createRadialGradient(512, 512, 80, 512, 512, 490);
  grad.addColorStop(0, '#5E151A');
  grad.addColorStop(0.55, '#1B365D');
  grad.addColorStop(1, '#102340');
  ctx.beginPath();
  ctx.arc(512, 512, 496, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.lineWidth = 14;
  ctx.strokeStyle = PALETTE.goldLight;
  ctx.stroke();

  drawDongSonOnCtx(ctx, 512, 512, 445, 'rgba(229,196,102,0.72)');
  return c;
}

function makeExhibitFallbackCanvas(opts) {
  const w = opts.width || 1024;
  const h = opts.height || 768;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, PALETTE.navyDark);
  bg.addColorStop(0.55, opts.color || PALETTE.navy);
  bg.addColorStop(1, PALETTE.redDark);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  drawDongSonOnCtx(ctx, w * 0.5, h * 0.5, Math.min(w, h) * 0.44, 'rgba(229,196,102,0.16)');

  // Khung vàng kép
  ctx.strokeStyle = 'rgba(229,196,102,0.78)';
  ctx.lineWidth = 5;
  ctx.strokeRect(26, 26, w - 52, h - 52);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(229,196,102,0.38)';
  ctx.strokeRect(38, 38, w - 76, h - 76);

  // Badge
  ctx.textAlign = 'center';
  const badge = String(opts.badge || 'TƯ LIỆU').toUpperCase();
  ctx.font = 'bold 28px "Be Vietnam Pro", Arial, sans-serif';
  const bw = Math.min(w - 140, ctx.measureText(badge).width + 58);
  const bx = (w - bw) / 2;
  const by = h * 0.16;
  ctx.fillStyle = PALETTE.red;
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(bx, by, bw, 52, 26) : ctx.rect(bx, by, bw, 52);
  ctx.fill();
  ctx.strokeStyle = PALETTE.goldLight;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.goldLight;
  ctx.textBaseline = 'middle';
  ctx.fillText(badge, w / 2, by + 27);

  // Tiêu đề
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 50px "Playfair Display", Georgia, serif';
  const tLines = wrapLines(ctx, opts.title || '', w - 150).slice(0, 3);
  let y = h * 0.40;
  tLines.forEach(line => {
    ctx.fillText(line, w / 2, y);
    y += 62;
  });

  // Đường kẻ vàng
  ctx.strokeStyle = PALETTE.goldLight;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 110, y + 6);
  ctx.lineTo(w / 2 + 110, y + 6);
  ctx.stroke();

  // Mô tả ngắn
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '26px "Be Vietnam Pro", Arial, sans-serif';
  const dLines = wrapLines(ctx, opts.sub || '', w - 170).slice(0, 3);
  y += 50;
  dLines.forEach(line => {
    ctx.fillText(line, w / 2, y);
    y += 38;
  });

  // Footer
  ctx.fillStyle = PALETTE.goldLight;
  ctx.font = 'bold 20px "Be Vietnam Pro", Arial, sans-serif';
  ctx.fillText('BẢO TÀNG LỊCH SỬ 75 NĂM • VĂN PHÒNG CƠ QUAN CSĐT (1951 – 2026)', w / 2, h - 62);
  return c;
}

function makeHeaderSignCanvas(zone, title) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 180;
  const ctx = c.getContext('2d');
  ctx.fillStyle = PALETTE.navyDark;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = PALETTE.goldLight;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, c.width - 16, c.height - 16);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.goldLight;
  ctx.font = 'bold 34px "Be Vietnam Pro", Arial, sans-serif';
  ctx.fillText(String(zone || '').toUpperCase(), 512, 58);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 40px "Playfair Display", Georgia, serif';
  ctx.fillText(String(title || '').slice(0, 44), 512, 118);
  return c;
}

function makeHonorWallCanvas() {
  const c = document.createElement('canvas');
  c.width = 1600;
  c.height = 680;
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 1600, 680);
  g.addColorStop(0, PALETTE.navyDark);
  g.addColorStop(0.5, PALETTE.redDark);
  g.addColorStop(1, PALETTE.navyDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1600, 680);

  drawDongSonOnCtx(ctx, 800, 340, 290, 'rgba(229,196,102,0.14)');

  ctx.strokeStyle = PALETTE.goldLight;
  ctx.lineWidth = 8;
  ctx.strokeRect(24, 24, 1552, 632);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(229,196,102,0.45)';
  ctx.strokeRect(42, 42, 1516, 596);

  // Ngôi sao vàng
  ctx.fillStyle = PALETTE.goldLight;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + i * (Math.PI / 5);
    const rr = i % 2 === 0 ? 44 : 18;
    const x = 800 + Math.cos(ang) * rr;
    const y = 128 + Math.sin(ang) * rr;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.goldLight;
  ctx.font = 'bold 30px "Be Vietnam Pro", Arial, sans-serif';
  ctx.fillText('HỌC VIỆN CẢNH SÁT NHÂN DÂN', 800, 212);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 66px "Playfair Display", Georgia, serif';
  ctx.fillText('BẢO TÀNG LỊCH SỬ 75 NĂM', 800, 304);

  ctx.font = 'bold 42px "Be Vietnam Pro", Arial, sans-serif';
  ctx.fillStyle = '#F8FAFC';
  ctx.fillText('VĂN PHÒNG CƠ QUAN CẢNH SÁT ĐIỀU TRA', 800, 386);

  ctx.font = 'bold 36px "Be Vietnam Pro", Arial, sans-serif';
  ctx.fillStyle = PALETTE.goldLight;
  ctx.fillText('31/12/1951  –  31/12/2026', 800, 464);

  ctx.font = 'italic 28px "Be Vietnam Pro", Arial, sans-serif';
  ctx.fillStyle = '#E2E8F0';
  ctx.fillText('“Truyền thống – Bản lĩnh – Cống hiến – Đổi mới – Phát triển”', 800, 548);
  return c;
}

function makeCenter75CrestCanvas() {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 384;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 768, 384);
  g.addColorStop(0, PALETTE.redDark);
  g.addColorStop(0.5, PALETTE.red);
  g.addColorStop(1, PALETTE.navyDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 768, 384);

  ctx.strokeStyle = PALETTE.goldLight;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 748, 364);
  drawDongSonOnCtx(ctx, 384, 192, 160, 'rgba(229,196,102,0.18)');

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.goldLight;
  ctx.font = 'bold 124px "Playfair Display", Georgia, serif';
  ctx.fillText('75 NĂM', 384, 145);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 38px "Be Vietnam Pro", Arial, sans-serif';
  ctx.fillText('1951 – 2026', 384, 248);

  ctx.fillStyle = PALETTE.goldLight;
  ctx.font = 'bold 22px "Be Vietnam Pro", Arial, sans-serif';
  ctx.fillText('VĂN PHÒNG CƠ QUAN CẢNH SÁT ĐIỀU TRA', 384, 308);
  return c;
}

function makeFloorArrowCanvas(label) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  ctx.fillStyle = 'rgba(197,155,39,0.52)';
  ctx.beginPath();
  ctx.moveTo(128, 22);
  ctx.lineTo(220, 130);
  ctx.lineTo(168, 130);
  ctx.lineTo(168, 226);
  ctx.lineTo(88, 226);
  ctx.lineTo(88, 130);
  ctx.lineTo(36, 130);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 4;
  ctx.stroke();

  if (label) {
    ctx.fillStyle = PALETTE.navyDark;
    ctx.font = 'bold 34px "Be Vietnam Pro", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 128, 152);
  }
  return c;
}

// -------------------- CHẾ ĐỘ DỰ PHÒNG 2D CAROUSEL --------------------
let fallbackIndex = 0;
function activate2DFallback(reasonMsg) {
  const landing = document.getElementById('vrLanding');
  if (landing) landing.classList.add('is-hidden');
  const stage = document.getElementById('vrStage');
  if (stage) stage.classList.add('hidden');
  ['vrTopBar', 'miniMapBox', 'vrDock', 'joystickZone', 'vr3DBookHud'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  });

  const fb = document.getElementById('fallback2D');
  const notice = document.getElementById('fallbackNotice');
  if (notice && reasonMsg) notice.textContent = reasonMsg;
  fb.classList.add('is-active');

  const slides = ZONE_EXHIBITS
    .concat(EXHIBITS.filter(e => e.kind === 'book').slice(0, 1))
    .concat(EXHIBITS.filter(e => e.kind === 'award').slice(0, 2));
  const dotsWrap = document.getElementById('fbDots');

  function renderSlide(idx) {
    stopSpeech();
    fallbackIndex = (idx + slides.length) % slides.length;
    const item = slides[fallbackIndex];
    const img = document.getElementById('fbImg');
    img.src = item.image;
    img.alt = item.title;
    img.onerror = () => {
      const cvs = makeExhibitFallbackCanvas({ badge: item.badge, title: item.title, sub: item.desc, color: item.color });
      img.onerror = null;
      img.src = cvs.toDataURL('image/jpeg', 0.85);
    };
    document.getElementById('fbBadge').textContent = `${item.badge} • ${item.period || ''}`;
    document.getElementById('fbTitle').textContent = item.title;
    document.getElementById('fbDesc').textContent = item.desc;
    document.getElementById('fbCounter').textContent = `${fallbackIndex + 1} / ${slides.length}`;
    document.getElementById('fbAiLink').href = getAiLink(item.aiPrompt);

    dotsWrap.innerHTML = slides.map((s, i) => `
      <button type="button" data-fb-i="${i}" class="px-3 py-1 rounded-full text-xs font-bold transition ${
        i === fallbackIndex ? 'bg-cand-gold text-cand-navy-dark' : 'bg-white/15 text-slate-200 hover:bg-white/25'
      }">${escapeHtml(s.badge.replace('Phần thưởng cao quý', 'Phần thưởng'))}</button>
    `).join('');
    dotsWrap.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => renderSlide(Number(btn.dataset.fbI)));
    });
  }

  document.getElementById('fbPrevBtn').addEventListener('click', () => renderSlide(fallbackIndex - 1));
  document.getElementById('fbNextBtn').addEventListener('click', () => renderSlide(fallbackIndex + 1));
  document.getElementById('fbSpeakBtn').addEventListener('click', () => {
    if (isSpeaking) { stopSpeech(); return; }
    const item = slides[fallbackIndex];
    speakText(
      `${item.badge}: ${item.title}. ${item.desc}`,
      () => { document.getElementById('fbSpeakBtn').textContent = '⏹ Dừng đọc'; },
      () => { document.getElementById('fbSpeakBtn').textContent = '🔊 Nghe thuyết minh'; }
    );
  });

  document.getElementById('fbRetry3DBtn')?.addEventListener('click', () => {
    window.location.reload();
  });

  renderSlide(0);
}

// -------------------- MODAL CHI TIẾT HIỆN VẬT (CHUNG) --------------------
let activeExhibitIndex = 0;
function openExhibitModal(exhibitId) {
  const idx = EXHIBITS.findIndex(e => e.id === exhibitId);
  if (idx < 0) return;
  activeExhibitIndex = idx;
  renderExhibitModal();
  document.getElementById('exhibitModal').classList.add('is-open');
}

function closeExhibitModal() {
  stopSpeech();
  document.getElementById('exhibitModal').classList.remove('is-open');
}

function stepExhibitModal(delta) {
  stopSpeech();
  activeExhibitIndex = (activeExhibitIndex + delta + EXHIBITS.length) % EXHIBITS.length;
  renderExhibitModal();
}

function renderExhibitModal() {
  const item = EXHIBITS[activeExhibitIndex];
  if (!item) return;

  document.getElementById('exhibitBadge').textContent = item.badge;
  document.getElementById('exhibitTitle').textContent = item.title;
  document.getElementById('exhibitPeriod').textContent = `Giai đoạn / Dấu mốc: ${item.period || '1951 – 2026'}`;
  document.getElementById('exhibitCounter').textContent = `Hiện vật ${activeExhibitIndex + 1} / ${EXHIBITS.length}`;
  document.getElementById('exhibitDesc').textContent = item.desc;
  document.getElementById('exhibitAskAiBtn').href = getAiLink(item.aiPrompt);

  const img = document.getElementById('exhibitImg');
  img.alt = item.title;
  img.onerror = () => {
    const cvs = makeExhibitFallbackCanvas({ badge: item.badge, title: item.title, sub: item.desc, color: item.color });
    img.onerror = null;
    img.src = cvs.toDataURL('image/jpeg', 0.85);
  };
  img.src = item.image;

  const hlBox = document.getElementById('exhibitHighlights');
  if (Array.isArray(item.highlights) && item.highlights.length > 0) {
    hlBox.innerHTML = `<p class="text-[11px] font-bold uppercase tracking-wider text-cand-navy mb-1.5">Điểm nhấn tư liệu</p>` +
      item.highlights.map(h => `<div class="flex items-start gap-2"><span class="text-cand-gold font-bold">✦</span><span>${escapeHtml(h)}</span></div>`).join('');
    hlBox.classList.remove('hidden');
  } else {
    hlBox.classList.add('hidden');
  }
}

// -------------------- KHỞI TẠO CẢNH 3D THREE.JS --------------------
function createResilientRenderer(THREE, canvas) {
  const attempts = [
    { antialias: true, powerPreference: 'default', failIfMajorPerformanceCaveat: false },
    { antialias: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: false },
    { antialias: false, failIfMajorPerformanceCaveat: false }
  ];
  let lastErr = null;
  for (const opts of attempts) {
    try {
      const r = new THREE.WebGLRenderer({ canvas, ...opts });
      if (r && r.getContext && r.getContext()) return r;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('WebGL context unavailable');
}

async function init3D() {
  const bar = document.getElementById('vrLoadingBar');
  const status = document.getElementById('vrLoadingStatus');
  const startBtn = document.getElementById('startVrBtn');

  const setProgress = (pct, msg) => {
    if (bar) bar.style.width = `${pct}%`;
    if (status && msg) status.textContent = msg;
  };

  if (!window.WebGLRenderingContext) {
    activate2DFallback('Trình duyệt hiện tại không hỗ trợ WebGLRenderingContext. Vui lòng cập nhật Microsoft Edge / Chrome hoặc bật tăng tốc đồ họa.');
    return;
  }

  let THREE;
  setProgress(18, 'Đang nạp thư viện đồ họa Three.js...');
  try {
    THREE = await Promise.race([
      import('three'),
      new Promise((_, reject) => setTimeout(() => reject(new Error('CDN timeout')), 15000))
    ]);
  } catch (_) {
    activate2DFallback('Không thể nạp thư viện Three.js từ CDN (có thể do mất mạng hoặc bị chặn). Hệ thống đã chuyển sang chế độ tham quan trượt 2D.');
    return;
  }

  setProgress(42, 'Đang dựng kiến trúc sảnh Bảo tàng 20×26m...');

  const canvas = document.getElementById('vrCanvas');
  let renderer;
  try {
    renderer = createResilientRenderer(THREE, canvas);
  } catch (err) {
    const reason = err && err.message ? ` (${err.message})` : '';
    activate2DFallback(`Không thể khởi tạo ngữ cảnh WebGL 3D trên trình duyệt này${reason}. Vui lòng bật tăng tốc phần cứng trong cài đặt Edge/Chrome hoặc đóng bớt tab khác rồi bấm “Thử lại 3D”.`);
    return;
  }

  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    showToast('Kết nối đồ họa 3D tạm gián đoạn — đang cố gắng khôi phục...');
  }, false);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.xr.enabled = true;
  renderer.xr.setReferenceSpaceType('local-floor');

  const maxAniso = 1; // Tối ưu VRAM & chống lag/đen texture trên mobile & Edge/Chrome
  const textureLoader = new THREE.TextureLoader();

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#CBE0F4');
  scene.fog = new THREE.Fog('#DCE8F4', 28, 58);

  // CameraRig bọc camera để tương thích hoàn toàn 6DoF WebXR trên Meta Quest 2
  const cameraRig = new THREE.Group();
  scene.add(cameraRig);

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 60);
  camera.rotation.order = 'YXZ';
  cameraRig.add(camera);

  const tmpWorldPos = new THREE.Vector3();
  const tmpWorldDir = new THREE.Vector3();
  const tmpRightDir = new THREE.Vector3();
  const tmpQuat = new THREE.Quaternion();
  const tmpRayOrigin = new THREE.Vector3();
  const tmpRayDir = new THREE.Vector3();

  // Camera trạng thái
  const state = {
    x: 0, z: 9.2, yaw: 0, pitch: -0.02,
    isDragging: false, dragMoved: 0, lastX: 0, lastY: 0,
    keys: {},
    joyX: 0, joyY: 0,
    started: false,
    sbsMode: false,
    inXR: false,
    autoTour: false,
    tourIndex: 0,
    tourHold: 0,
    tween: null,
    xrSession: null,
    snapTurnReady: true
  };

  // -------------------- ÁNH SÁNG BẢO TÀNG NHẸ, SÁNG ĐỀU (CHỈ 3 ĐÈN -> CHỐNG LAG & ĐEN SHADER!) --------------------
  scene.add(new THREE.HemisphereLight('#FFFDF8', '#9CA3AF', 1.45));
  scene.add(new THREE.AmbientLight('#FFF9F0', 0.72));
  const keyDir = new THREE.DirectionalLight('#FFF6E6', 0.95);
  keyDir.position.set(12, 18, 16);
  scene.add(keyDir);

  // Helper tạo texture thông minh: CanvasTexture ngay lập tức -> thay bằng ảnh thật (giữ nguyên tỷ lệ, không kéo dãn/cắt mặt)
  function createSmartTexture(imagePath, fallbackOpts, targetMat) {
    const fw = fallbackOpts.width || 1024;
    const fh = fallbackOpts.height || 768;
    const fbCanvas = makeExhibitFallbackCanvas(fallbackOpts);
    const fbTex = new THREE.CanvasTexture(fbCanvas);
    fbTex.colorSpace = THREE.SRGBColorSpace;
    fbTex.minFilter = THREE.LinearFilter;
    fbTex.magFilter = THREE.LinearFilter;
    fbTex.generateMipmaps = false;
    targetMat.map = fbTex;
    targetMat.needsUpdate = true;

    if (imagePath) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const iw = img.naturalWidth || img.width;
        const ih = img.naturalHeight || img.height;
        const targetRatio = fw / fh;
        const imgRatio = iw / Math.max(1, ih);

        // Nếu tỷ lệ gần khớp -> nạp trực tiếp; khác tỷ lệ -> lồng nền navy/mờ + contain không cắt đầu/mặt
        if (Math.abs(imgRatio - targetRatio) <= 0.14) {
          const direct = new THREE.Texture(img);
          direct.colorSpace = THREE.SRGBColorSpace;
          direct.anisotropy = maxAniso;
          direct.needsUpdate = true;
          targetMat.map = direct;
          targetMat.needsUpdate = true;
          return;
        }

        const c = document.createElement('canvas');
        c.width = fw;
        c.height = fh;
        const ctx = c.getContext('2d');
        ctx.fillStyle = PALETTE.navyDark;
        ctx.fillRect(0, 0, fw, fh);

        // Nền mờ dịu từ chính ảnh đó
        ctx.save();
        ctx.filter = 'blur(18px) brightness(0.45)';
        const coverScale = Math.max(fw / iw, fh / ih) * 1.1;
        ctx.drawImage(img, (fw - iw * coverScale) / 2, (fh - ih * coverScale) / 2, iw * coverScale, ih * coverScale);
        ctx.restore();

        // Ảnh chính vừa khít hoàn toàn (contain)
        const fitScale = Math.min((fw - 28) / iw, (fh - 28) / ih);
        const dw = iw * fitScale;
        const dh = ih * fitScale;
        ctx.drawImage(img, (fw - dw) / 2, (fh - dh) / 2, dw, dh);

        ctx.strokeStyle = 'rgba(229,196,102,0.55)';
        ctx.lineWidth = 4;
        ctx.strokeRect((fw - dw) / 2, (fh - dh) / 2, dw, dh);

        const fitTex = new THREE.CanvasTexture(c);
        fitTex.colorSpace = THREE.SRGBColorSpace;
        fitTex.anisotropy = maxAniso;
        targetMat.map = fitTex;
        targetMat.needsUpdate = true;
      };
      img.onerror = () => {
        // Giữ CanvasTexture dự phòng sắc nét, không lỗi
      };
      img.src = imagePath;
    }
  }

  // -------------------- VẬT LIỆU KIẾN TRÚC --------------------
  const marbleTex = new THREE.CanvasTexture(makeFloorMarbleCanvas());
  marbleTex.wrapS = marbleTex.wrapT = THREE.RepeatWrapping;
  marbleTex.repeat.set(6, 8);
  marbleTex.colorSpace = THREE.SRGBColorSpace;
  marbleTex.anisotropy = maxAniso;

  const matFloor = new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.42, metalness: 0.06 });
  const matWall = new THREE.MeshStandardMaterial({ color: '#FAF8F5', roughness: 0.88, metalness: 0.0 });
  const matWainscot = new THREE.MeshStandardMaterial({ color: PALETTE.navyDark, roughness: 0.65, metalness: 0.08 });
  const matGold = new THREE.MeshStandardMaterial({ color: PALETTE.gold, roughness: 0.36, metalness: 0.32, emissive: '#3B2B06', emissiveIntensity: 0.24 });
  const matGoldLight = new THREE.MeshStandardMaterial({ color: PALETTE.goldLight, roughness: 0.30, metalness: 0.28, emissive: '#4F3908', emissiveIntensity: 0.26 });
  const matCrimson = new THREE.MeshStandardMaterial({ color: PALETTE.red, roughness: 0.55, metalness: 0.08 });
  const matNavy = new THREE.MeshStandardMaterial({ color: PALETTE.navy, roughness: 0.6, metalness: 0.1 });
  const matCeiling = new THREE.MeshStandardMaterial({ color: '#F3EFE6', roughness: 0.92, metalness: 0.0 });
  const matWood = new THREE.MeshStandardMaterial({ color: '#5A3A24', roughness: 0.52, metalness: 0.08 });

  // -------------------- SÀN, TRẦN & 4 TƯỜNG --------------------
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.W, ROOM.D), matFloor);
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.W, ROOM.D), matCeiling);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = ROOM.H;
  scene.add(ceiling);

  // Dải thảm đường dẫn màu đỏ đô quanh sảnh
  const matCarpet = new THREE.MeshStandardMaterial({ color: '#70191E', roughness: 0.9, metalness: 0 });
  const carpetL = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 18.5), matCarpet);
  carpetL.rotation.x = -Math.PI / 2; carpetL.position.set(-5.8, 0.01, 0); scene.add(carpetL);
  const carpetR = carpetL.clone(); carpetR.position.x = 5.8; scene.add(carpetR);
  const carpetB = new THREE.Mesh(new THREE.PlaneGeometry(14.2, 2.2), matCarpet);
  carpetB.rotation.x = -Math.PI / 2; carpetB.position.set(0, 0.01, -9.2); scene.add(carpetB);
  const carpetF = new THREE.Mesh(new THREE.PlaneGeometry(14.2, 2.2), matCarpet);
  carpetF.rotation.x = -Math.PI / 2; carpetF.position.set(0, 0.01, 9.2); scene.add(carpetF);

  // Họa tiết Trống đồng Đông Sơn giữa lối đón tiếp trên sàn
  const drumFloorTex = new THREE.CanvasTexture(makeDongSonFloorCanvas());
  drumFloorTex.colorSpace = THREE.SRGBColorSpace;
  drumFloorTex.anisotropy = maxAniso;
  const drumFloor = new THREE.Mesh(
    new THREE.CircleGeometry(2.85, 64),
    new THREE.MeshStandardMaterial({ map: drumFloorTex, roughness: 0.48, metalness: 0.15 })
  );
  drumFloor.rotation.x = -Math.PI / 2;
  drumFloor.position.set(0, 0.018, 5.2);
  scene.add(drumFloor);

  // Mũi tên dẫn hướng trên sàn (Khu 1 -> Khu 6)
  const floorArrows = [
    { x: -5.8, z: 4.0, rotZ: 0, lbl: '1→2' },
    { x: -5.8, z: -3.2, rotZ: 0, lbl: '2→3' },
    { x: 0.0, z: -9.2, rotZ: -Math.PI / 2, lbl: '3→4' },
    { x: 5.8, z: -3.2, rotZ: Math.PI, lbl: '4→5' },
    { x: 5.8, z: 4.0, rotZ: Math.PI, lbl: '5→6' }
  ];
  floorArrows.forEach(ar => {
    const tex = new THREE.CanvasTexture(makeFloorArrowCanvas(ar.lbl));
    tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(1.1, 1.1),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
    );
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = ar.rotZ;
    m.position.set(ar.x, 0.022, ar.z);
    scene.add(m);
  });

  // Đèn âm trần dạng ô vuông dịu mắt
  const matLightPanel = new THREE.MeshBasicMaterial({ color: '#FFF7E6' });
  for (let gx = -6; gx <= 6; gx += 6) {
    for (let gz = -9; gz <= 9; gz += 6) {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 2.1), matNavy);
      frame.position.set(gx, ROOM.H - 0.04, gz);
      scene.add(frame);
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.82, 1.82), matLightPanel);
      panel.rotation.x = Math.PI / 2;
      panel.position.set(gx, ROOM.H - 0.085, gz);
      scene.add(panel);
    }
  }

  // -------------------- TƯỜNG CHÍNH TRUNG TÂM CÓ CỬA MỞ SANG 6 PHÒNG & CỔNG CHÀO --------------------
  const addTrim = (w, h, d, x, y, z, mat) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    scene.add(m);
    return m;
  };

  // Tường hậu (z = -13) liền mạch
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.W, ROOM.H), matWall);
  backWall.position.set(0, ROOM.H / 2, -ROOM.halfD);
  scene.add(backWall);
  addTrim(ROOM.W, 0.72, 0.08, 0, 0.36, -ROOM.halfD + 0.04, matWainscot);
  addTrim(ROOM.W, 0.06, 0.11, 0, 0.74, -ROOM.halfD + 0.04, matGold);
  addTrim(ROOM.W, 0.14, 0.14, 0, ROOM.H - 0.07, -ROOM.halfD + 0.04, matWainscot);
  addTrim(ROOM.W, 0.05, 0.16, 0, ROOM.H - 0.16, -ROOM.halfD + 0.04, matGold);

  // Tường trái (x=-10) & phải (x=+10) chừa 3 cửa vòm lớn thông sang 6 phòng (z = +8.5, 0.0, -8.5; rộng 3.4m, cao 4.1m)
  const PORTAL_Z = [8.5, 0.0, -8.5];
  const PORTAL_W = 3.4;
  const PORTAL_H = 4.1;
  const SIDE_SEGS = [
    [-13.0, -10.2],
    [-6.8, -1.7],
    [1.7, 6.8],
    [10.2, 13.0]
  ];
  const wallThick = 0.24;
  [-1, 1].forEach(sideSign => {
    const wx = sideSign * ROOM.halfW;
    SIDE_SEGS.forEach(([z0, z1]) => {
      const len = z1 - z0;
      const cz = (z0 + z1) / 2;
      addTrim(wallThick, ROOM.H, len, wx, ROOM.H / 2, cz, matWall);
      addTrim(wallThick + 0.04, 0.72, len, wx, 0.36, cz, matWainscot);
      addTrim(wallThick + 0.07, 0.06, len, wx, 0.74, cz, matGold);
    });
    // Dải tường trên đầu mỗi cửa + phào viền vàng
    PORTAL_Z.forEach(pz => {
      const lh = ROOM.H - PORTAL_H;
      addTrim(wallThick, lh, PORTAL_W, wx, PORTAL_H + lh / 2, pz, matWall);
      addTrim(wallThick + 0.12, 0.14, PORTAL_W + 0.38, wx, PORTAL_H + 0.05, pz, matGoldLight);
      [-PORTAL_W / 2 - 0.08, PORTAL_W / 2 + 0.08].forEach(dz => {
        addTrim(wallThick + 0.12, PORTAL_H, 0.16, wx, PORTAL_H / 2, pz + dz, matCrimson);
        addTrim(wallThick + 0.16, PORTAL_H, 0.05, wx, PORTAL_H / 2, pz + dz + (dz > 0 ? -0.08 : 0.08), matGold);
      });
    });
    // Phào trần dọc tường
    addTrim(0.28, 0.16, ROOM.D, wx, ROOM.H - 0.08, 0, matWainscot);
    addTrim(0.32, 0.05, ROOM.D, wx, ROOM.H - 0.17, 0, matGold);
  });

  // Tường mặt tiền (z = +13) chừa CỔNG VÀO LỚN (rộng 5.0m, cao 4.2m) nối ra Cổng chào
  const GATE_W = 5.0;
  const GATE_H = 4.2;
  [-1, 1].forEach(s => {
    const segW = (ROOM.W - GATE_W) / 2;
    const cx = s * (GATE_W / 2 + segW / 2);
    addTrim(segW, ROOM.H, 0.36, cx, ROOM.H / 2, ROOM.halfD, matWall);
    addTrim(segW, 0.72, 0.40, cx, 0.36, ROOM.halfD, matWainscot);
    addTrim(segW, 0.06, 0.44, cx, 0.74, ROOM.halfD, matGold);
  });
  addTrim(GATE_W, ROOM.H - GATE_H, 0.36, 0, GATE_H + (ROOM.H - GATE_H) / 2, ROOM.halfD, matWall);
  addTrim(GATE_W + 0.6, 0.2, 0.5, 0, GATE_H + 0.06, ROOM.halfD, matGoldLight);
  [-GATE_W / 2 - 0.18, GATE_W / 2 + 0.18].forEach(gx => {
    addTrim(0.36, GATE_H, 0.48, gx, GATE_H / 2, ROOM.halfD, matCrimson);
  });

  // -------------------- CỔNG CHÀO HOÀNH TRÁNG (THAM KHẢO TRỤ SỞ CƠ QUAN CSĐT BỘ CÔNG AN) --------------------
  const gateGroup = new THREE.Group();
  const texLoaderAlpha = new THREE.TextureLoader();
  scene.add(gateGroup);

  const matWhiteMarble = new THREE.MeshStandardMaterial({ color: '#F5F6F8', roughness: 0.38, metalness: 0.06 });
  const matGlassFacade = new THREE.MeshStandardMaterial({ color: '#1B2D47', roughness: 0.14, metalness: 0.72 });
  const matStepStone = new THREE.MeshStandardMaterial({ color: '#D7DCE4', roughness: 0.65, metalness: 0.05 });

  // Sân trước & bầu trời sáng phía ngoài cổng chào
  const plazaFloor = new THREE.Mesh(new THREE.PlaneGeometry(34, 16), matStepStone);
  plazaFloor.rotation.x = -Math.PI / 2;
  plazaFloor.position.set(0, -0.005, 20.6);
  gateGroup.add(plazaFloor);

  // Thảm đỏ đón tiếp chạy thẳng từ bậc tam cấp qua cổng vào tận giữa Sảnh
  const welcomeCarpet = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 12.2), matCarpet);
  welcomeCarpet.rotation.x = -Math.PI / 2;
  welcomeCarpet.position.set(0, 0.015, 16.5);
  gateGroup.add(welcomeCarpet);
  [-2.05, 2.05].forEach(bx => {
    const trimLine = new THREE.Mesh(new THREE.PlaneGeometry(0.10, 12.2), matGoldLight);
    trimLine.rotation.x = -Math.PI / 2;
    trimLine.position.set(bx, 0.018, 16.5);
    gateGroup.add(trimLine);
  });

  // Khối mặt tiền trắng tân cổ điển hai bên + kính xanh sẫm chia ô
  const makeWindowBay = (bx, by, bz) => {
    const glass = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.85, 0.08), matGlassFacade);
    glass.position.set(bx, by, bz);
    gateGroup.add(glass);
    // Khung đố cửa trắng sắc nét
    [-0.88, 0, 0.88].forEach(ox => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.9, 0.13), matWhiteMarble);
      m.position.set(bx + ox, by, bz + 0.01);
      gateGroup.add(m);
    });
    [-1.44, 0, 1.44].forEach(oy => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.08, 0.13), matWhiteMarble);
      m.position.set(bx, by + oy, bz + 0.01);
      gateGroup.add(m);
    });
  };

  // Tầng cao mặt tiền (y = 0 -> 10.2) ôm trọn sảnh trước
  [-8.6, 8.6].forEach(wx => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(7.2, 10.2, 0.55), matWhiteMarble);
    wing.position.set(wx, 5.1, 13.45);
    gateGroup.add(wing);
    // Ô kính tầng trệt & tầng lầu đúng kiểu kiến trúc tòa nhà trong ảnh mẫu
    makeWindowBay(wx - 1.85, 2.6, 13.76);
    makeWindowBay(wx + 1.85, 2.6, 13.76);
    makeWindowBay(wx - 1.85, 7.1, 13.76);
    makeWindowBay(wx + 1.85, 7.1, 13.76);
  });
  // Mảng mái trung tâm phía trên cổng
  const upperCenter = new THREE.Mesh(new THREE.BoxGeometry(10.4, 4.4, 0.55), matWhiteMarble);
  upperCenter.position.set(0, 8.0, 13.45);
  gateGroup.add(upperCenter);
  const roofCornice = new THREE.Mesh(new THREE.BoxGeometry(25.2, 0.55, 1.4), matWhiteMarble);
  roofCornice.position.set(0, 10.35, 13.7);
  gateGroup.add(roofCornice);

  // Sảnh mái hiên vươn ra phía trước + 4 trụ cột vuông lớn trắng (giống ảnh mẫu!)
  const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(10.8, 1.05, 5.2), matWhiteMarble);
  porticoRoof.position.set(0, 6.25, 15.85);
  gateGroup.add(porticoRoof);
  const porticoCornice = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.36, 5.8), matWhiteMarble);
  porticoCornice.position.set(0, 6.95, 15.85);
  gateGroup.add(porticoCornice);
  // Gờ vàng tinh tế chạy quanh mái hiên
  const porticoTrim = new THREE.Mesh(new THREE.BoxGeometry(11.75, 0.10, 5.9), matGoldLight);
  porticoTrim.position.set(0, 6.72, 15.85);
  gateGroup.add(porticoTrim);

  [
    [-4.3, 17.75], [4.3, 17.75],
    [-4.3, 14.35], [4.3, 14.35]
  ].forEach(([cx, cz]) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.95, 5.85, 0.95), matWhiteMarble);
    col.position.set(cx, 2.92, cz);
    gateGroup.add(col);
    const colBase = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.38, 1.18), matWhiteMarble);
    colBase.position.set(cx, 0.19, cz);
    gateGroup.add(colBase);
    const colCap = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.34, 1.22), matWhiteMarble);
    colCap.position.set(cx, 5.75, cz);
    gateGroup.add(colCap);
  });

  // Bảng pano đỏ đô – vàng kim khổng lồ trên trán cổng chào (kiểu ảnh mẫu!)
  function makeGateBannerCanvas() {
    const c = document.createElement('canvas');
    c.width = 1600; c.height = 380;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 1600, 380);
    g.addColorStop(0, '#661217'); g.addColorStop(0.5, '#9F1F27'); g.addColorStop(1, '#661217');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, c.width, c.height);
    // Hai ngôi sao chìm hai bên
    ctx.fillStyle = 'rgba(229,196,102,0.16)';
    [135, 1465].forEach(sx => {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const ang = -Math.PI / 2 + i * (Math.PI / 5);
        const rr = i % 2 === 0 ? 110 : 44;
        const x = sx + Math.cos(ang) * rr;
        const y = 190 + Math.sin(ang) * rr;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.fill();
    });
    ctx.strokeStyle = '#E5C466'; ctx.lineWidth = 10;
    ctx.strokeRect(14, 14, 1572, 352);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 54px "Be Vietnam Pro", Arial, sans-serif';
    ctx.fillText('BẢO TÀNG LỊCH SỬ 75 NĂM', 800, 108);
    ctx.fillStyle = '#E5C466';
    ctx.font = '800 42px "Be Vietnam Pro", Arial, sans-serif';
    ctx.fillText('VĂN PHÒNG CƠ QUAN CẢNH SÁT ĐIỀU TRA BỘ CÔNG AN', 800, 198);
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 32px "Be Vietnam Pro", Arial, sans-serif';
    ctx.fillText('CHÀO MỪNG KỶ NIỆM 75 NĂM NGÀY TRUYỀN THỐNG (31/12/1951 – 31/12/2026)', 800, 286);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    return t;
  }
  const gateBanner = new THREE.Mesh(
    new THREE.PlaneGeometry(11.1, 2.55),
    new THREE.MeshStandardMaterial({ map: makeGateBannerCanvas(), roughness: 0.38, metalness: 0.08 })
  );
  gateBanner.position.set(0, 8.42, 18.65);
  gateGroup.add(gateBanner);
  const gateBannerBack = new THREE.Mesh(new THREE.BoxGeometry(11.25, 2.68, 0.22), matCrimson);
  gateBannerBack.position.set(0, 8.42, 18.50);
  gateGroup.add(gateBannerBack);

  // Cụm ngôi sao 5 cánh đỏ viền vàng + cánh chim/cánh hoa đỏ + huy hiệu 75 năm nổi bật ngay dưới mái hiên (đúng tinh thần ảnh mẫu!)
  const starCrestGrp = new THREE.Group();
  starCrestGrp.position.set(0, 4.72, 18.62);
  starCrestGrp.scale.setScalar(0.84);
  gateGroup.add(starCrestGrp);

  const wingsGate = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 2.7),
    new THREE.MeshStandardMaterial({ map: texLoaderAlpha.load('./assets/images/vr/model-wings.webp'), transparent: true, alphaTest: 0.22, side: THREE.DoubleSide })
  );
  wingsGate.position.set(0, 0.15, -0.10);
  starCrestGrp.add(wingsGate);

  const ribGate = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 1.44),
    new THREE.MeshStandardMaterial({ map: texLoaderAlpha.load('./assets/images/vr/model-75-ribbon.webp'), transparent: true, alphaTest: 0.15, side: THREE.DoubleSide })
  );
  ribGate.position.set(0, 0.12, 0.08);
  starCrestGrp.add(ribGate);

  const flagsGate = new THREE.Mesh(
    new THREE.PlaneGeometry(1.85, 0.96),
    new THREE.MeshStandardMaterial({ map: texLoaderAlpha.load('./assets/images/vr/model-emblem-flags.webp'), transparent: true, alphaTest: 0.15, side: THREE.DoubleSide })
  );
  flagsGate.position.set(0, 1.32, 0.12);
  starCrestGrp.add(flagsGate);

  // Hai hàng cột cờ đỏ sao vàng tung bay hai bên bậc tam cấp
  const gateFlags = [];
  [-6.8, -5.7, 5.7, 6.8].forEach((fx, fi) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 5.4, 8), matGoldLight);
    pole.position.set(fx, 2.7, 18.9);
    gateGroup.add(pole);
    const fCanvas = document.createElement('canvas');
    fCanvas.width = 240; fCanvas.height = 160;
    const fctx = fCanvas.getContext('2d');
    fctx.fillStyle = '#B91C1C'; fctx.fillRect(0, 0, 240, 160);
    fctx.fillStyle = '#FACC15';
    fctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * (Math.PI / 5);
      const r = i % 2 === 0 ? 44 : 17;
      if (i === 0) fctx.moveTo(120 + Math.cos(a) * r, 80 + Math.sin(a) * r);
      else fctx.lineTo(120 + Math.cos(a) * r, 80 + Math.sin(a) * r);
    }
    fctx.closePath(); fctx.fill();
    const fTex = new THREE.CanvasTexture(fCanvas);
    fTex.colorSpace = THREE.SRGBColorSpace;
    const flagM = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.78), new THREE.MeshStandardMaterial({ map: fTex, side: THREE.DoubleSide, roughness: 0.6 }));
    flagM.position.set(fx + (fx < 0 ? -0.58 : 0.58), 4.95, 18.9);
    flagM.userData.baseRotY = fi * 0.4;
    gateGroup.add(flagM);
    gateFlags.push(flagM);
  });

  // Bỏ PointLight ngoài cổng chào để giữ tổng số đèn = 3 (chống quá tải shader)

  // -------------------- TƯỜNG CHÍNH DIỆN PHÍA SAU (HONOR WALL) --------------------
  const honorBack = new THREE.Mesh(new THREE.BoxGeometry(10.8, 4.6, 0.18), matWainscot);
  honorBack.position.set(0, 2.95, -ROOM.halfD + 0.09);
  scene.add(honorBack);

  const honorTex = new THREE.CanvasTexture(makeHonorWallCanvas());
  honorTex.colorSpace = THREE.SRGBColorSpace;
  honorTex.anisotropy = maxAniso;
  const honorPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(9.8, 4.15),
    new THREE.MeshStandardMaterial({ map: honorTex, roughness: 0.45, metalness: 0.1 })
  );
  honorPanel.position.set(0, 2.95, -ROOM.halfD + 0.2);
  scene.add(honorPanel);

  // Hai cột vách đỏ đô viền vàng tôn vinh tường hậu
  [-5.45, 5.45].forEach(px => {
    addTrim(0.55, 5.2, 0.42, px, 2.6, -ROOM.halfD + 0.22, matCrimson);
    addTrim(0.62, 0.1, 0.48, px, 5.22, -ROOM.halfD + 0.22, matGoldLight);
  });

  setProgress(62, 'Đang dựng bục lục giác 75 năm & 04 phần thưởng cao quý...');

  // -------------------- RAYCASTING REGISTRY --------------------
  const interactiveMeshes = [];
  const highlightMap = new Map(); // mesh -> outlineMesh

  function registerInteractive(mesh, exhibit, outlineMesh) {
    mesh.userData.exhibitId = exhibit.id;
    mesh.userData.exhibitTitle = exhibit.kind === 'book'
      ? 'Sách ảnh 56 trang – Biên niên Hình ảnh 75 năm'
      : `${exhibit.badge}: ${exhibit.title}`;
    interactiveMeshes.push(mesh);
    if (outlineMesh) highlightMap.set(mesh, outlineMesh);
  }

  // -------------------- TRUNG TÂM: KHÔNG GIAN TRIỂN LÃM 75 NĂM (ĐÚNG PHỐI CẢNH & FILE IN GỐC 1:1) --------------------
  const realTexCache = new Map();
  function loadRealTex(path) {
    if (realTexCache.has(path)) return realTexCache.get(path);
    const finalize = tex => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      tex.anisotropy = 1;
      return tex;
    };
    const t = finalize(texLoaderAlpha.load(
      path,
      loaded => {
        finalize(loaded);
        loaded.needsUpdate = true;
      },
      undefined,
      () => {
        // Thử tải lại 1 lần nếu mạng chập chờn
        texLoaderAlpha.load(`${path}${path.includes('?') ? '&' : '?'}r=1`, retryTex => {
          finalize(retryTex);
          t.image = retryTex.image;
          t.needsUpdate = true;
        });
      }
    ));
    realTexCache.set(path, t);
    return t;
  }

  function addEaselStrut(parent, pA, pB, rTop, rBot, mat) {
    const dir = new THREE.Vector3().subVectors(pB, pA);
    const len = dir.length();
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, len, 8), mat);
    strut.position.copy(pA).addScaledVector(dir, 0.5);
    strut.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    parent.add(strut);
    return strut;
  }

  let easelBackTex = null;
  function getEaselBackTex() {
    if (easelBackTex) return easelBackTex;
    const c = document.createElement('canvas');
    c.width = 512; c.height = 768;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 512, 768);
    g.addColorStop(0, '#5A3620'); g.addColorStop(0.5, '#462917'); g.addColorStop(1, '#3A2112');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 768);
    ctx.strokeStyle = 'rgba(229,196,102,0.55)'; ctx.lineWidth = 10; ctx.strokeRect(20, 20, 472, 728);
    ctx.strokeStyle = 'rgba(229,196,102,0.22)'; ctx.lineWidth = 3; ctx.strokeRect(36, 36, 440, 696);
    drawDongSonOnCtx(ctx, 256, 384, 145, 'rgba(229,196,102,0.12)');
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(229,196,102,0.72)'; ctx.font = '800 22px "Be Vietnam Pro", Arial, sans-serif';
    ctx.fillText('BẢO TÀNG LỊCH SỬ 75 NĂM', 256, 355);
    ctx.fillStyle = 'rgba(255,248,230,0.65)'; ctx.font = '600 18px "Be Vietnam Pro", Arial, sans-serif';
    ctx.fillText('VP CƠ QUAN CSĐT (1951 – 2026)', 256, 392);
    ctx.fillText('Học viện Cảnh sát nhân dân', 256, 424);
    easelBackTex = new THREE.CanvasTexture(c);
    easelBackTex.colorSpace = THREE.SRGBColorSpace;
    easelBackTex.minFilter = THREE.LinearFilter;
    easelBackTex.magFilter = THREE.LinearFilter;
    easelBackTex.generateMipmaps = false;
    return easelBackTex;
  }

  function addEaselPoster(opts) {
    const { x, z, rotY, imgPath, w = 1.02, h = 1.53, exhibit, actionId, actionLabel } = opts;
    const grp = new THREE.Group();
    grp.position.set(x, 0, z);
    grp.rotation.y = rotY;

    // Góc nghiêng nhẹ ra sau 5.2° chuẩn giá vẽ bảo tàng
    const tilt = -0.09;
    const cosT = Math.cos(tilt);
    const sinT = Math.sin(tilt); // âm (-0.0899)
    const ledgeY = 0.72;
    const frameH = h + 0.08;
    const frameW = w + 0.08;
    const boardCy = ledgeY + 0.028 + (frameH / 2) * cosT;
    const ledgeFrontZ = 0.085;
    const boardCz = ledgeFrontZ - (frameH / 2) * (-sinT); // đáy tranh tỳ đúng lên gờ đỡ

    // Mặt sau khung gỗ có hoạ tiết trống đồng & bản lề đỉnh chuẩn xác
    const topBoardY = boardCy + (frameH / 2) * cosT;
    const topBoardZ = boardCz + (frameH / 2) * sinT;
    const hingeY = topBoardY - 0.05;
    const hingeZ = topBoardZ - 0.075; // lùi ngay sát mặt sau tranh
    const slopeZPerY = sinT / cosT; // ~ -0.0902 (càng xuống thấp z càng dương)
    const baseFrontZ = hingeZ + (0 - hingeY) * slopeZPerY; // chạm đúng sàn y=0 dọc theo độ nghiêng khung!
    const rearFootZ = -0.80;

    // 2 chân trước chữ A nối chính xác từ sàn tới khớp bản lề đỉnh
    const footL = new THREE.Vector3(-0.38, 0, baseFrontZ);
    const footR = new THREE.Vector3(0.38, 0, baseFrontZ);
    const topL = new THREE.Vector3(-0.085, hingeY, hingeZ);
    const topR = new THREE.Vector3(0.085, hingeY, hingeZ);
    addEaselStrut(grp, footL, topL, 0.022, 0.028, matWood);
    addEaselStrut(grp, footR, topR, 0.022, 0.028, matWood);

    // 1 chân chống sau bắt ĐÚNG vào tâm khớp bản lề đỉnh -> chạm đất y = 0
    const rearTop = new THREE.Vector3(0, hingeY, hingeZ - 0.03);
    const rearFoot = new THREE.Vector3(0, 0, rearFootZ);
    addEaselStrut(grp, rearFoot, rearTop, 0.022, 0.028, matWood);

    // Khối bản lề gỗ + chốt đồng tại đỉnh giá vẽ
    const hingeBlock = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.075, 0.11), matWood);
    hingeBlock.position.set(0, hingeY, hingeZ - 0.015);
    grp.add(hingeBlock);
    const hingePin = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.27, 8), matGoldLight);
    hingePin.rotation.z = Math.PI / 2;
    hingePin.position.set(0, hingeY, hingeZ - 0.015);
    grp.add(hingePin);

    // Thanh ngang liên kết 2 chân trước ngay dưới gờ đỡ tranh
    const crossT = (ledgeY - 0.03) / hingeY;
    const crossX = 0.38 + (0.085 - 0.38) * crossT;
    const crossZ = baseFrontZ + (hingeZ - baseFrontZ) * crossT;
    addEaselStrut(grp, new THREE.Vector3(-crossX, ledgeY - 0.03, crossZ), new THREE.Vector3(crossX, ledgeY - 0.03, crossZ), 0.018, 0.018, matWood);

    // Thanh giằng chống giữ giữa thanh ngang trước và chân sau (đẹp từ mọi góc quay!)
    const stayT = 0.62 / hingeY;
    const stayBackZ = rearFootZ + (rearTop.z - rearFootZ) * stayT;
    addEaselStrut(grp, new THREE.Vector3(0, ledgeY - 0.03, crossZ), new THREE.Vector3(0, 0.62, stayBackZ), 0.012, 0.012, matGold);

    // Gờ đỡ tranh gỗ nghiêng khớp góc tranh
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.048, 0.13), matWood);
    ledge.position.set(0, ledgeY, ledgeFrontZ + 0.012);
    ledge.rotation.x = tilt;
    grp.add(ledge);
    const ledgeTrim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.165, 0.016, 0.014), matGoldLight);
    ledgeTrim.position.set(0, ledgeY + 0.012, ledgeFrontZ + 0.075);
    ledgeTrim.rotation.x = tilt;
    grp.add(ledgeTrim);

    // Khung tranh viền vàng satin + mặt sau gỗ hoàn thiện có họa tiết bảo tàng
    const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(frameW, frameH, 0.042), matGold);
    boardFrame.position.set(0, boardCy, boardCz);
    boardFrame.rotation.x = tilt;
    grp.add(boardFrame);

    const backPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(frameW - 0.04, frameH - 0.04),
      new THREE.MeshBasicMaterial({ map: getEaselBackTex() })
    );
    backPanel.position.set(0, 0, -0.023);
    backPanel.rotation.y = Math.PI;
    boardFrame.add(backPanel);

    const posterMat = new THREE.MeshBasicMaterial({
      map: loadRealTex(imgPath)
    });
    const posterMesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), posterMat);
    posterMesh.position.set(0, 0, 0.023);
    boardFrame.add(posterMesh);

    if (actionId) {
      const hl = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.07),
        new THREE.MeshBasicMaterial({ color: PALETTE.goldLight, wireframe: true, transparent: true, opacity: 0 })
      );
      hl.position.copy(boardFrame.position);
      hl.rotation.copy(boardFrame.rotation);
      grp.add(hl);
      registerCustomAction(posterMesh, actionId, actionLabel || 'Mở sách lật thuyết minh 3D', hl);
    } else if (exhibit) {
      const hl = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.07),
        new THREE.MeshBasicMaterial({ color: PALETTE.goldLight, wireframe: true, transparent: true, opacity: 0 })
      );
      hl.position.copy(boardFrame.position);
      hl.rotation.copy(boardFrame.rotation);
      grp.add(hl);
      registerInteractive(posterMesh, exhibit, hl);
    }

    centerGroup.add(grp);
  }

  function makeFloorSignCanvas(numText, titleText) {
    const cv = document.createElement('canvas');
    cv.width = 512;
    cv.height = 176;
    const c = cv.getContext('2d');
    const g = c.createLinearGradient(0, 0, 512, 176);
    g.addColorStop(0, '#661217');
    g.addColorStop(0.5, '#8B1E24');
    g.addColorStop(1, '#581014');
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 176);
    c.strokeStyle = '#E5C466';
    c.lineWidth = 10;
    c.strokeRect(8, 8, 496, 160);
    c.fillStyle = '#E5C466';
    c.font = '800 32px "Be Vietnam Pro", sans-serif';
    c.textAlign = 'center';
    c.fillText(numText, 256, 68);
    c.fillStyle = '#FFFFFF';
    c.font = '700 30px "Be Vietnam Pro", sans-serif';
    c.fillText(titleText, 256, 124);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    return t;
  }

  const centerGroup = new THREE.Group();
  scene.add(centerGroup);

  // Thảm trưng bày trung tâm đỏ đô viền vàng (mô phỏng thảm 600×400 cm)
  const islandCarpet = new THREE.Mesh(
    new THREE.BoxGeometry(10.6, 0.032, 6.2),
    new THREE.MeshStandardMaterial({ color: '#78181D', roughness: 0.92, metalness: 0 })
  );
  islandCarpet.position.set(0, 0.016, 0.35);
  centerGroup.add(islandCarpet);
  const islandBorder = new THREE.Mesh(
    new THREE.BoxGeometry(10.78, 0.02, 6.38),
    matGold
  );
  islandBorder.position.set(0, 0.01, 0.35);
  centerGroup.add(islandBorder);

  // ---- 1. MÔ HÌNH LỤC GIÁC TRUNG TÂM CAO 1,5m (phóng lớn tỷ lệ 1:1 lên ~3,0m cho dễ ngắm) ----
  const modelGrp = new THREE.Group();
  modelGrp.position.set(0, 0.03, -0.35);
  centerGroup.add(modelGrp);

  const plinthH = 1.24; // 67,5cm tỷ lệ thực
  const plinthR = 0.74; // Lõi lục giác gọn hơn faceDist = 0.81 -> TUYỆT ĐỐI KHÔNG BAO GIỜ CẮT VÀO MẶT IN
  const pStep = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.89, 0.14, 6), matCrimson);
  pStep.position.y = 0.07;
  pStep.rotation.y = Math.PI / 6;
  modelGrp.add(pStep);
  const pStepTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.86, 0.03, 6), matGoldLight);
  pStepTrim.position.y = 0.14;
  pStepTrim.rotation.y = Math.PI / 6;
  modelGrp.add(pStepTrim);

  // Lõi lục giác đỏ đô bên trong
  const pBody = new THREE.Mesh(new THREE.CylinderGeometry(plinthR, plinthR, plinthH - 0.22, 6), matCrimson);
  pBody.position.y = 0.14 + (plinthH - 0.22) / 2;
  pBody.rotation.y = Math.PI / 6;
  modelGrp.add(pBody);

  // Nắp bàn đỏ – viền vàng
  const pTopTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.07, 6), matGoldLight);
  pTopTrim.position.y = plinthH - 0.035;
  pTopTrim.rotation.y = Math.PI / 6;
  modelGrp.add(pTopTrim);
  const pTop = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.03, 6), matCrimson);
  pTop.position.y = plinthH + 0.01;
  pTop.rotation.y = Math.PI / 6;
  modelGrp.add(pTop);

  // 6 mặt phẳng lục giác khép kín + dán 3 MẶT IN GỐC (05 mặt chính, 03 mặt trái, 04 mặt phải)
  const panelDist = 0.78;
  const faceDist = 0.82;
  const faceH = plinthH - 0.24;
  const faceY = 0.14 + faceH / 2;
  [0, Math.PI / 3, -Math.PI / 3, Math.PI, (2 * Math.PI) / 3, (-2 * Math.PI) / 3].forEach(ry => {
    const backP = new THREE.Mesh(new THREE.BoxGeometry(0.92, faceH + 0.02, 0.04), matCrimson);
    backP.position.set(Math.sin(ry) * panelDist, faceY, Math.cos(ry) * panelDist);
    backP.rotation.y = ry;
    modelGrp.add(backP);
  });

  const faceDefs = [
    { rotY: 0, w: 0.72, img: './assets/images/vr/model-front.webp' },
    { rotY: -Math.PI / 3, w: 0.48, img: './assets/images/vr/model-left.webp' },
    { rotY: Math.PI / 3, w: 0.48, img: './assets/images/vr/model-right.webp' },
    { rotY: Math.PI, w: 0.72, img: './assets/images/vr/model-front.webp' }
  ];
  faceDefs.forEach(fd => {
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(fd.w, faceH - 0.02),
      new THREE.MeshStandardMaterial({ map: loadRealTex(fd.img), roughness: 0.42, metalness: 0.08 })
    );
    plane.position.set(Math.sin(fd.rotY) * faceDist, faceY, Math.cos(fd.rotY) * faceDist);
    plane.rotation.y = fd.rotY;
    modelGrp.add(plane);
  });

  // Cụm 5 cánh đỏ – vàng + trống đồng (PNG/WebP nền trong suốt!)
  const wingsTex = loadRealTex('./assets/images/vr/model-wings.webp');
  const wingsMat = new THREE.MeshStandardMaterial({
    map: wingsTex,
    transparent: true,
    alphaTest: 0.25,
    side: THREE.DoubleSide,
    roughness: 0.38,
    metalness: 0.12
  });
  const wingsMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 1.81), wingsMat);
  wingsMesh.position.set(0, plinthH + 0.90, -0.05);
  modelGrp.add(wingsMesh);

  // Số 75 vàng + vòng nguyệt quế + ruy-băng KỶ NIỆM 75 NĂM (1951 – 2026)
  const ribTex = loadRealTex('./assets/images/vr/model-75-ribbon.webp');
  const ribMat = new THREE.MeshStandardMaterial({
    map: ribTex,
    transparent: true,
    alphaTest: 0.15,
    side: THREE.DoubleSide,
    roughness: 0.28,
    metalness: 0.35
  });
  const ribMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.81), ribMat);
  ribMesh.position.set(0, plinthH + 0.94, 0.08);
  modelGrp.add(ribMesh);

  // Công an hiệu + cờ Đảng & cờ Tổ quốc trên đỉnh
  const flagTex = loadRealTex('./assets/images/vr/model-emblem-flags.webp');
  const flagMat = new THREE.MeshStandardMaterial({
    map: flagTex,
    transparent: true,
    alphaTest: 0.15,
    side: THREE.DoubleSide,
    roughness: 0.32,
    metalness: 0.2
  });
  const flagMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.61), flagMat);
  flagMesh.position.set(0, plinthH + 1.66, 0.11);
  modelGrp.add(flagMesh);

  // Dãy 04 huân chương thật treo ngang dưới ruy-băng (bấm mở chi tiết phần thưởng!)
  const awardExhibits = EXHIBITS.filter(e => e.kind === 'award');
  const awardFiles = [
    { path: './assets/images/vr/award-hchcm.webp', w: 0.125, h: 0.275, x: -0.34 },
    { path: './assets/images/vr/award-anhhung.webp', w: 0.18, h: 0.26, x: -0.11 },
    { path: './assets/images/vr/award-hcqc.webp', w: 0.12, h: 0.275, x: 0.12 },
    { path: './assets/images/vr/award-hccc.webp', w: 0.12, h: 0.275, x: 0.34 }
  ];
  awardFiles.forEach((af, idx) => {
    const mat = new THREE.MeshStandardMaterial({
      map: loadRealTex(af.path),
      transparent: true,
      alphaTest: 0.15,
      side: THREE.DoubleSide,
      roughness: 0.28,
      metalness: 0.4
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(af.w, af.h), mat);
    m.position.set(af.x, plinthH + 0.43, 0.12);
    modelGrp.add(m);
    const ex = awardExhibits[idx];
    if (ex) {
      const hl = new THREE.Mesh(
        new THREE.BoxGeometry(af.w + 0.05, af.h + 0.05, 0.06),
        new THREE.MeshBasicMaterial({ color: PALETTE.goldLight, wireframe: true, transparent: true, opacity: 0 })
      );
      hl.position.copy(m.position);
      modelGrp.add(hl);
      registerInteractive(m, ex, hl);
    }
  });

  // Sách ảnh mở + 02 đế thẻ mica trên mặt bệ lục giác
  const bookExhibits = EXHIBITS.filter(e => e.kind === 'book');
  const centerBook = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.05, 0.48),
    new THREE.MeshStandardMaterial({ map: loadRealTex('./assets/images/sach-anh/trang-01.webp'), roughness: 0.55 })
  );
  centerBook.position.set(0, plinthH + 0.12, 0.46);
  centerBook.rotation.x = 0.36;
  modelGrp.add(centerBook);
  if (bookExhibits[0]) {
    const hl = new THREE.Mesh(
      new THREE.BoxGeometry(0.74, 0.09, 0.54),
      new THREE.MeshBasicMaterial({ color: PALETTE.goldLight, wireframe: true, transparent: true, opacity: 0 })
    );
    hl.position.copy(centerBook.position);
    hl.rotation.copy(centerBook.rotation);
    modelGrp.add(hl);
    registerInteractive(centerBook, bookExhibits[0], hl);
  }

  [
    { x: -0.56, z: 0.34, rotY: 0.32, img: './assets/images/real-cards/lanh-dao/14-front.webp' },
    { x: 0.56, z: 0.34, rotY: -0.32, img: './assets/images/real-cards/chien-cong/09-front.webp' }
  ].forEach(cs => {
    const cardM = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.22, 0.02),
      new THREE.MeshStandardMaterial({ map: loadRealTex(cs.img), roughness: 0.45 })
    );
    cardM.position.set(cs.x, plinthH + 0.15, cs.z);
    cardM.rotation.set(-0.22, cs.rotY, 0);
    modelGrp.add(cardM);
  });

  // ---- 2. BỐN GIÁ VẼ INFOGRAPHIC 60×90cm ĐÚNG FILE GỐC (GẮN THẲNG THUYẾT MINH LẬT SÁCH 3D & WEB) ----
  addEaselPoster({
    x: -3.28, z: -1.30, rotY: 0.22,
    imgPath: './assets/images/vr/tranh-03.webp',
    exhibit: ZONE_EXHIBITS[2],
    actionId: 'open-tranh2-web',
    actionLabel: 'Tranh 2: Bản lĩnh – Chiến công (Thuyết minh 3D • Trang 58)'
  });
  addEaselPoster({
    x: -1.98, z: -1.85, rotY: 0.12,
    imgPath: './assets/images/vr/tranh-01.webp',
    exhibit: ZONE_EXHIBITS[1],
    actionId: 'open-tranh1-web',
    actionLabel: 'Tranh 1: Dòng chảy tổ chức (Thuyết minh 3D • Trang 57)'
  });
  addEaselPoster({
    x: 1.98, z: -1.85, rotY: -0.12,
    imgPath: './assets/images/vr/infor-dong-chay.webp',
    exhibit: ZONE_EXHIBITS[0],
    actionId: 'open-script-2',
    actionLabel: 'Tổng quan 75 năm – Thuyết minh Chương 2 (Trang 57)'
  });
  addEaselPoster({
    x: 3.28, z: -1.30, rotY: -0.22,
    imgPath: './assets/images/vr/tranh-02.webp',
    exhibit: ZONE_EXHIBITS[3],
    actionId: 'open-tranh3-web',
    actionLabel: 'Tranh 3: Chuyển đổi số – Tầm nhìn 2030 (Thuyết minh 3D • Trang 59)'
  });

  // ---- 3. STANDEE CUỐN 80×200cm BÊN TRÁI ----
  const stGrp = new THREE.Group();
  stGrp.position.set(-4.52, 0, 0.45);
  stGrp.rotation.y = 0.28;
  const stBase = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.10, 0.26), new THREE.MeshStandardMaterial({ color: '#CBD5E1', roughness: 0.35, metalness: 0.7 }));
  stBase.position.y = 0.05;
  stGrp.add(stBase);
  const stBody = new THREE.Mesh(
    new THREE.PlaneGeometry(1.04, 2.60),
    new THREE.MeshStandardMaterial({ map: loadRealTex('./assets/images/vr/standee-75-nam.webp'), roughness: 0.42, side: THREE.DoubleSide })
  );
  stBody.position.set(0, 1.38, 0);
  stGrp.add(stBody);
  centerGroup.add(stGrp);

  // ---- 4. STANDEE NỮ CẢNH SÁT 1m55 BÊN PHẢI (ĐẠI ÚY NGUYỄN PHAN HIỀN ANH) ----
  const stNuGrp = new THREE.Group();
  stNuGrp.position.set(4.52, 0, 0.55);
  stNuGrp.rotation.y = -0.24;
  const nuPed = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.50, 0.10, 32), matCrimson);
  nuPed.position.y = 0.05;
  stNuGrp.add(nuPed);
  const nuPedTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.025, 32), matGoldLight);
  nuPedTrim.position.y = 0.105;
  stNuGrp.add(nuPedTrim);
  const nuPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.08, 2.06),
    new THREE.MeshStandardMaterial({
      map: loadRealTex('./assets/images/vr/standee-nu-cs.webp'),
      transparent: true,
      alphaTest: 0.2,
      side: THREE.DoubleSide,
      roughness: 0.45
    })
  );
  nuPlane.position.set(0, 1.13, 0);
  stNuGrp.add(nuPlane);
  if (ZONE_EXHIBITS[5]) {
    const hl = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 2.06, 0.08),
      new THREE.MeshBasicMaterial({ color: PALETTE.goldLight, wireframe: true, transparent: true, opacity: 0 })
    );
    hl.position.copy(nuPlane.position);
    stNuGrp.add(hl);
    registerInteractive(nuPlane, ZONE_EXHIBITS[5], hl);
  }
  centerGroup.add(stNuGrp);

  // ---- 5. BÀN LÀM VIỆC GỖ CỔ ĐIỂN BÊN TRÁI (MÁY ĐÁNH CHỮ, ĐÈN XANH, HỒ SƠ) ----
  const deskGrp = new THREE.Group();
  deskGrp.position.set(-2.72, 0, 1.25);
  deskGrp.rotation.y = 0.16;
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 0.82), matWood);
  deskTop.position.y = 0.82;
  deskGrp.add(deskTop);
  [[-0.68, -0.32], [0.68, -0.32], [-0.68, 0.32], [0.68, 0.32]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.80, 0.08), matWood);
    leg.position.set(lx, 0.40, lz);
    deskGrp.add(leg);
  });
  // Máy đánh chữ cổ điển
  const twBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.34), new THREE.MeshStandardMaterial({ color: '#27272A', roughness: 0.45, metalness: 0.5 }));
  twBase.position.set(-0.22, 0.92, 0.04);
  deskGrp.add(twBase);
  const twRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.38, 12), new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.6 }));
  twRoll.rotation.z = Math.PI / 2;
  twRoll.position.set(-0.22, 1.02, -0.06);
  deskGrp.add(twRoll);
  // Đèn bàn xanh cổ vịt
  const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.34, 10), matGold);
  lampStem.position.set(0.48, 1.02, -0.14);
  deskGrp.add(lampStem);
  const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.11, 16), new THREE.MeshStandardMaterial({ color: '#15803D', emissive: '#14532D', emissiveIntensity: 0.45, roughness: 0.25 }));
  lampShade.position.set(0.48, 1.18, -0.10);
  deskGrp.add(lampShade);
  // Chồng hồ sơ tư liệu
  const folder = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.20), matCrimson);
  folder.position.set(0.22, 0.89, 0.18);
  folder.rotation.y = -0.25;
  deskGrp.add(folder);
  centerGroup.add(deskGrp);

  // ---- 6. BÀN TRƯNG BÀY PHỦ KHĂN ĐỎ ĐÔ BÊN PHẢI (SÁCH ẢNH, HỘP THẺ, CÚP, TABLET) ----
  const tblGrp = new THREE.Group();
  tblGrp.position.set(2.72, 0, 1.25);
  tblGrp.rotation.y = -0.16;
  const tblBody = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.78, 0.84), matCrimson);
  tblBody.position.y = 0.39;
  tblGrp.add(tblBody);
  const tblTrim = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.04, 0.87), matGoldLight);
  tblTrim.position.y = 0.78;
  tblGrp.add(tblTrim);
  const tblTop = new THREE.Mesh(new THREE.BoxGeometry(1.90, 0.025, 0.82), new THREE.MeshStandardMaterial({ color: '#6E1418', roughness: 0.8 }));
  tblTop.position.y = 0.805;
  tblGrp.add(tblTop);

  // Sách ảnh 56 trang trên bàn đỏ
  const flatBook = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.045, 0.44),
    new THREE.MeshStandardMaterial({ map: loadRealTex('./assets/images/sach-anh/trang-01.webp'), roughness: 0.55 })
  );
  flatBook.position.set(-0.52, 0.86, 0.04);
  flatBook.rotation.x = 0.18;
  tblGrp.add(flatBook);

  // 02 hộp thẻ Chiến công & Lãnh đạo
  [
    { x: -0.02, z: 0.08, img: './assets/images/real-cards/chien-cong/09-front.webp' },
    { x: 0.28, z: 0.08, img: './assets/images/real-cards/lanh-dao/14-front.webp' }
  ].forEach(bx => {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.12, 0.17),
      new THREE.MeshStandardMaterial({ map: loadRealTex(bx.img), roughness: 0.42 })
    );
    box.position.set(bx.x, 0.88, bx.z);
    tblGrp.add(box);
  });

  // 03 cúp/huy hiệu kỷ niệm nhỏ phía sau
  [-0.14, 0.08, 0.30].forEach(tx => {
    const cupBase = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 0.06, 16), matNavy);
    cupBase.position.set(tx, 0.85, -0.22);
    tblGrp.add(cupBase);
    const cupStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 0), matGoldLight);
    cupStar.position.set(tx, 0.96, -0.22);
    tblGrp.add(cupStar);
  });

  // Màn hình Tablet tương tác (gọi AI!)
  const tabletStand = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.025), matNavy);
  tabletStand.position.set(0.68, 0.93, -0.02);
  tabletStand.rotation.x = -0.35;
  tblGrp.add(tabletStand);
  const tabletScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.28, 0.18),
    new THREE.MeshStandardMaterial({ map: loadRealTex('./assets/images/ai/dai-uy-nguyen-phan-hien-anh.png'), roughness: 0.3 })
  );
  tabletScreen.position.set(0.68, 0.93, -0.005);
  tabletScreen.rotation.x = -0.35;
  tblGrp.add(tabletScreen);
  if (bookExhibits[1]) {
    const hl = new THREE.Mesh(
      new THREE.BoxGeometry(0.66, 0.08, 0.48),
      new THREE.MeshBasicMaterial({ color: PALETTE.goldLight, wireframe: true, transparent: true, opacity: 0 })
    );
    hl.position.copy(flatBook.position);
    hl.rotation.copy(flatBook.rotation);
    tblGrp.add(hl);
    registerInteractive(flatBook, bookExhibits[1], hl);
  }
  centerGroup.add(tblGrp);

  // ---- 7. NĂM BẢNG HIỆU CHỦ ĐỀ VIỀN VÀNG (65×22cm) TRƯỚC MÉP THẢM ----
  const frontSigns = [
    { x: -3.7, num: '1.', title: 'CỘI NGUỒN LỊCH SỬ' },
    { x: -1.85, num: '2.', title: 'HÀNH TRÌNH 75 NĂM' },
    { x: 0.0, num: '3.', title: 'BẢN LĨNH – CHIẾN CÔNG' },
    { x: 1.85, num: '4.', title: 'CHUYỂN ĐỔI SỐ' },
    { x: 3.7, num: '5.', title: 'TƯƠNG LAI' }
  ];
  frontSigns.forEach(sg => {
    const signMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.48, 0.50, 0.06),
      new THREE.MeshStandardMaterial({ map: makeFloorSignCanvas(sg.num, sg.title), roughness: 0.4 })
    );
    signMesh.position.set(sg.x, 0.28, 3.05);
    signMesh.rotation.x = -0.22;
    centerGroup.add(signMesh);
  });

  // Hai chậu cây đối xứng hai bên thảm trưng bày
  addPlant(-5.65, -0.5);
  addPlant(5.65, -0.5);

  setProgress(78, 'Đang xây dựng 06 phòng chuyên đề & nội dung tương tác...');

  // -------------------- DỮ LIỆU 22 ẢNH TƯ LIỆU CHƯƠNG 1 (PHÒNG 01 – TẢI CỤC BỘ WEBP) --------------------
  const P1_GALLERY = [
    { src: './assets/images/vr-p1/p1-01-cm-thang-tam.webp', group: '01 • Cách mạng tháng Tám', title: 'Tổng khởi nghĩa tại Hà Nội (19/8/1945)', caption: 'Quần chúng nhân dân Hà Nội giành chính quyền tại Nhà hát Lớn ngày 19/8/1945. Nguồn: VietnamPlus.' },
    { src: './assets/images/vr-p1/p1-02-quoc-khanh.webp', group: '01 • Quốc khánh 2/9', title: 'Lễ Độc lập ngày 02/9/1945', caption: 'Quảng trường Ba Đình – dấu mốc khai sinh nước Việt Nam Dân chủ Cộng hòa.' },
    { src: './assets/images/vr-p1/p1-03-sau-cm-t8.webp', group: '01 • Cách mạng tháng Tám', title: 'Bối cảnh sau Cách mạng tháng Tám', caption: 'Những khó khăn, thách thức đặt ra cho chính quyền cách mạng non trẻ.' },
    { src: './assets/images/vr-p1/p1-05-liem-phong-bb.webp', group: '02 • Công an 3 miền', title: 'Sở Liêm phóng Bắc Bộ', caption: 'Tổ chức tiền thân của lực lượng Công an nhân dân tại Bắc Bộ.' },
    { src: './assets/images/vr-p1/p1-06-trinh-sat-tb.webp', group: '02 • Công an 3 miền', title: 'Sở Trinh sát Trung Bộ', caption: 'Tổ chức Công an đầu tiên thành lập tại Trung Bộ năm 1945.' },
    { src: './assets/images/vr-p1/p1-07-quoc-gia-tu-ve.webp', group: '02 • Công an 3 miền', title: 'Quốc gia Tự vệ Cuộc Nam Bộ', caption: 'Tổ chức Công an đầu tiên tại Nam Bộ góp phần bảo vệ chính quyền cách mạng. Nguồn: Báo An Giang.' },
    { src: './assets/images/vr-p1/p1-09-sac-lenh-23.webp', group: '03 • Sắc lệnh năm 1946', title: 'Tư liệu Sắc lệnh số 23 (21/02/1946)', caption: 'Hợp nhất các Sở Cảnh sát và Sở Liêm phóng thành Việt Nam Công an vụ. Nguồn: Công an tỉnh Tuyên Quang.' },
    { src: './assets/images/vr-p1/p1-10-vn-ca-vu.webp', group: '03 • Sắc lệnh năm 1946', title: 'Hoạt động Việt Nam Công an vụ', caption: 'Tư liệu hoạt động nghiệp vụ và bảo vệ an ninh trật tự thời kỳ đầu.' },
    { src: './assets/images/vr-p1/p1-13-nha-ca-tw.webp', group: '04 • Phòng Chấp pháp 1951', title: 'Nha Công an Trung ương thời kháng chiến', caption: 'Cán bộ Công an trong kháng chiến chống thực dân Pháp. Nguồn: VietnamPlus.' },
    { src: './assets/images/vr-p1/p1-15-tai-lieu-tw.webp', group: '04 • Phòng Chấp pháp 1951', title: 'Nội san “Rèn luyện” – Nha CA Trung ương', caption: 'Tài liệu tuyên truyền, bồi dưỡng chính trị trong chiến khu. Nguồn: Báo CAND.' },
    { src: './assets/images/vr-p1/p1-19-nghien-cuu-ho-so.webp', group: '05 • Hoạt động Chấp pháp', title: 'Cán bộ Công an nghiên cứu hồ sơ', caption: 'Ảnh minh họa bối cảnh lịch sử công tác nghiên cứu, xác minh tài liệu.' },
    { src: './assets/images/vr-p1/p1-23-lien-ton-th.webp', group: '05 • Chuyên án đầu tiên', title: 'Tư liệu vùng Thanh Hóa (vụ Liên tôn, liên minh)', caption: 'Tư liệu liên quan đấu tranh phá vụ án “Liên tôn, liên minh” tại Thanh Hóa.' },
    { src: './assets/images/vr-p1/p1-25-tan-phong.webp', group: '05 • Chuyên án đầu tiên', title: 'Đấu tranh chống Tân Phong cách mạng hội', caption: 'Bóc gỡ tổ chức phản động tại Hà Nội, Hà Đông, Hưng Yên, Hải Phòng.' },
    { src: './assets/images/vr-p1/p1-28-dong-van.webp', group: '06 • Tiễu phỉ & Kháng chiến Pháp', title: 'Tiễu phỉ tại Đồng Văn (Hà Giang)', caption: 'Bám sát cơ sở, dựa vào Nhân dân bảo vệ an ninh vùng biên giới.' },
    { src: './assets/images/vr-p1/p1-29-pha-long-lc.webp', group: '06 • Tiễu phỉ & Kháng chiến Pháp', title: 'Chiến dịch tiễu phỉ vùng Lào Cai (Pha Long)', caption: 'Công tác đấu tranh, giữ vững an ninh tại địa bàn miền núi biên giới. Nguồn: Báo Lào Cai.' },
    { src: './assets/images/vr-p1/p1-31-chong-my-ban-do.webp', group: '07 • Kháng chiến chống Mỹ', title: 'Nghiên cứu bản đồ, tài liệu chống Mỹ', caption: 'Cán bộ Công an trong kháng chiến chống Mỹ cứu nước (1955–1975). Nguồn: TTXVN.' },
    { src: './assets/images/vr-p1/p1-32-chong-biet-kich.webp', group: '07 • Kháng chiến chống Mỹ', title: 'Đấu tranh chống gián điệp, biệt kích', caption: 'Góp phần đập tan các kế hoạch phá hoại, bảo vệ hậu phương miền Bắc. Nguồn: Báo CAND.' },
    { src: './assets/images/vr-p1/p1-40-sbc-tphcm.webp', group: '08 • Sau năm 1975', title: 'Lực lượng trọng án Công an TP.HCM', caption: 'Mở rộng điều tra trọng án hình sự, bảo vệ bình yên sau thống nhất. Nguồn: Vietnam.vn.' },
    { src: './assets/images/vr-p1/p1-42-vp-csdt-2025.webp', group: '09 • Kế thừa ngày nay', title: 'Cán bộ Văn phòng Cơ quan CSĐT ngày nay', caption: 'Bảo đảm mỗi Công an cấp xã có ít nhất 01 Điều tra viên từ 01/03/2025.' },
    { src: './assets/images/vr-p1/p1-45-tiep-noi-75nam.webp', group: '09 • Kế thừa ngày nay', title: 'Tiếp nối truyền thống 75 năm vẻ vang', caption: 'Bộ trưởng Tô Lâm dự Lễ kỷ niệm 70 năm lực lượng Điều tra CAND. Nguồn: HV ANND.' },
    { src: './assets/images/vr-p1/p1-18-trung-bay-80nam.webp', group: '04 • Hiện vật đặc biệt', title: 'Nội san “Rèn luyện” (1948) & Sách “Sáu lời dạy” (1951)', caption: 'Hiện vật trưng bày chuyên đề “CAND – 80 năm khắc ghi lời Bác”. Nguồn: Bảo tàng CAND.' },
    { src: './assets/images/vr-p1/p1-39-thanh-nga-1978.webp', group: '08 • Điểm nhấn 1978–1979', title: 'Khám nghiệm hiện trường vụ án NS Thanh Nga (1978)', caption: 'Công an TP.HCM khám nghiệm hiện trường năm 1978 – dấu mốc điều tra trọng án. Nguồn: Znews.' }
  ];

  // -------------------- DỮ LIỆU 22 ẢNH TƯ LIỆU CHƯƠNG 2 (PHÒNG 02 – TẢI CỤC BỘ WEBP) --------------------
  const P2_GALLERY = [
    { src: './assets/images/vr-p2/p2-02-tran-quoc-hoan.webp', group: '01 • Kiện toàn tổ chức 1953', title: 'Đồng chí Trần Quốc Hoàn – Bộ trưởng Bộ Công an', caption: 'Người đặt nền móng tổ chức ngành Công an trong giai đoạn Sắc lệnh 141/SL (16/02/1953) và thành lập Vụ Chấp pháp.' },
    { src: './assets/images/vr-p2/p2-05-nghien-cuu-ho-so-cm12.webp', group: '01 • Công tác hồ sơ', title: 'Nghiên cứu, xử lý hồ sơ nghiệp vụ', caption: 'Ảnh minh họa bối cảnh lịch sử công tác phân tích, thẩm tra tài liệu trong quá trình điều tra.' },
    { src: './assets/images/vr-p2/p2-06-hoi-nghi-dao-tao.webp', group: '02 • Cục Chấp pháp 1961', title: 'Hội nghị cán bộ Công an kiện toàn tổ chức', caption: 'Giai đoạn chuyển Vụ Chấp pháp thành Cục Chấp pháp theo Nghị định số 132/CP năm 1961. Nguồn: Báo CAND.' },
    { src: './assets/images/vr-p2/p2-08-cand-hai-mien.webp', group: '02 • Cục Chấp pháp 1961', title: 'CAND bảo vệ ANTT hai miền Nam – Bắc', caption: 'Hoạt động công tác của lực lượng CAND trong giai đoạn mở rộng quy mô chỉ đạo cấp Cục. Nguồn: Báo CAND.' },
    { src: './assets/images/vr-p2/p2-10-tham-muu-1980.webp', group: '03 • Phân định 1981', title: 'Cán bộ Công an giai đoạn đầu thập niên 1980', caption: 'Bối cảnh trước và sau Nghị định số 250/CP (12/6/1981) tách Cục ANĐT và Cục CSĐT xét hỏi. Nguồn: Công an TP Cần Thơ.' },
    { src: './assets/images/vr-p2/p2-11-chuan-bi-tai-lieu-1980.webp', group: '03 • Phân định 1981', title: 'Chuẩn bị tài liệu trước nhiệm vụ năm 1980', caption: 'Ảnh tư liệu năm 1980 minh họa tinh thần bám sát thực tiễn của lực lượng Công an. Nguồn: Công an TP Cần Thơ.' },
    { src: './assets/images/vr-p2/p2-12-hoi-nghi-nghiep-vu-84.webp', group: '03 • Phân định 1981', title: 'Hội nghị nghiệp vụ Công an thập niên 1980', caption: 'Minh họa công tác bồi dưỡng, trao đổi nghiệp vụ sau khi phân định chuyên sâu.' },
    { src: './assets/images/vr-p2/p2-16-bltths-1988.webp', group: '04 • Pháp luật 1988–1989', title: 'Bộ luật Tố tụng hình sự năm 1988', caption: 'Bìa ấn phẩm Luật Tố tụng hình sự Việt Nam năm 1988 (bản lưu truyền, dùng tham khảo hình thức). Nguồn: Oreka.vn.' },
    { src: './assets/images/vr-p2/p2-19-trien-khai-dieu-tra.webp', group: '04 • Pháp luật 1988–1989', title: 'Triển khai quy định lấy lời khai, hỏi cung', caption: 'Hội nghị quán triệt quy định tố tụng và hướng dẫn nghiệp vụ điều tra hình sự.' },
    { src: './assets/images/vr-p2/p2-20-hoi-nghi-1990s.webp', group: '05 • Hệ thống Cục–Phòng–Đội 1992', title: 'Hội nghị triển khai nhiệm vụ đầu thập niên 1990', caption: 'Giai đoạn thực hiện quyết định ngày 27/3/1992 kiện toàn mô hình 3 cấp Cục – Phòng – Đội CSĐT.' },
    { src: './assets/images/vr-p2/p2-21-can-bo-csdt-90s.webp', group: '05 • Hệ thống Cục–Phòng–Đội 1992', title: 'Cán bộ lãnh đạo lực lượng CSĐT thời kỳ đổi mới', caption: 'Tư liệu về thế hệ chỉ huy lực lượng Cảnh sát điều tra. Nguồn: Báo An ninh Thủ đô.' },
    { src: './assets/images/vr-p2/p2-25-dtv-go-nut-that.webp', group: '06 • Văn phòng CQCSĐT 2004', title: 'Điều tra viên gỡ nút thắt các vụ án', caption: 'Ảnh minh họa công tác xác minh, làm rõ bản chất vụ án của lực lượng điều tra. Nguồn: Báo CAND.' },
    { src: './assets/images/vr-p2/p2-29-luat-99-2015.webp', group: '07 • Luật 99/2015 & 2018', title: 'Luật Tổ chức CQĐT hình sự số 99/2015/QH13', caption: 'Văn bản ngày 26/11/2015 (hiệu lực 01/07/2016) hoàn thiện cơ sở pháp lý hệ lực lượng điều tra.' },
    { src: './assets/images/vr-p2/p2-30-nghi-quyet-22.webp', group: '07 • Luật 99/2015 & 2018', title: 'Quán triệt Nghị quyết 22 sắp xếp bộ máy Bộ Công an', caption: 'Triển khai chủ trương kiện toàn bộ máy tinh gọn, hiệu lực, hiệu quả năm 2018. Nguồn: HVCSND.' },
    { src: './assets/images/vr-p2/p2-33-phan-mem-csdt.webp', group: '07 • Hiện đại hóa quản lý', title: 'Cập nhật phần mềm nghiệp vụ điều tra', caption: 'Cán bộ Văn phòng Cơ quan CSĐT ứng dụng công nghệ số nâng cao hiệu quả tham mưu, quản lý án.' },
    { src: './assets/images/vr-p2/p2-35-la-co-dau.webp', group: '08 • Tham mưu & điều phối', title: 'Giữ vững danh hiệu Lá cờ đầu phong trào thi đua', caption: 'Biểu dương tập thể, cá nhân tiêu biểu của Văn phòng Cơ quan CSĐT Bộ Công an. Nguồn: Bộ Công an.' },
    { src: './assets/images/vr-p2/p2-36-quy-dinh-moi-csdt.webp', group: '08 • Tham mưu & điều phối', title: 'Cán bộ Cơ quan CSĐT nghiên cứu, trao đổi hồ sơ', caption: 'Phối hợp nghiệp vụ, kiểm soát tiến độ và nâng cao chất lượng điều tra. Nguồn: Cổng TT Chính phủ.' },
    { src: './assets/images/vr-p2/p2-37-antv-tong-ket-2025.webp', group: '08 • Tham mưu & điều phối', title: 'Toàn cảnh Hội nghị tổng kết công tác năm 2025', caption: 'Văn phòng Cơ quan CSĐT Bộ Công an tổng kết công tác năm 2025. Nguồn: ANTV.' },
    { src: './assets/images/vr-p2/p2-38-boi-duong-hvcsnd.webp', group: '09 • Xây dựng lực lượng', title: 'Bồi dưỡng nghiệp vụ điều tra hình sự tại HVCSND', caption: 'Phối hợp đào tạo, nâng cao trình độ chuyên môn cho đội ngũ điều tra viên. Nguồn: HVCSND.' },
    { src: './assets/images/vr-p2/p2-44-hien-mau-cand.webp', group: '10 • Xây dựng Đảng & an sinh', title: 'Tuổi trẻ Công an tham gia hiến máu nhân đạo', caption: 'Ảnh minh họa phong trào an sinh xã hội, gắn bó với Nhân dân của lực lượng CAND. Nguồn: Bộ Công an.' },
    { src: './assets/images/vr-p2/p2-34-hoi-nghi-vp-2025.webp', group: '11 • Dấu ấn VP CQCSĐT', title: 'Tập thể VP CQCSĐT tại Hội nghị tổng kết 2024–2025', caption: 'Tập thể lãnh đạo, cán bộ Văn phòng Cơ quan Cảnh sát điều tra Bộ Công an. Nguồn: Bộ Công an.' },
    { src: './assets/images/vr-p2/p2-48-74-nam-vp.webp', group: '11 • Dấu ấn VP CQCSĐT', title: 'Đại hội Đảng bộ VP CQCSĐT nhiệm kỳ 2025 – 2030', caption: 'Các thế hệ cán bộ, chiến sĩ đoàn kết, kế thừa truyền thống 75 năm vẻ vang.' }
  ];

  // -------------------- DỮ LIỆU 16 ẢNH TƯ LIỆU CHƯƠNG 3 (PHÒNG 03 – PHÂN LOẠI GỐC / BÁO CHÍ / MINH HỌA) --------------------
  const P3_GALLERY = [
    { src: './assets/images/vr-p3/p3-01-k596-khanh-trang.webp', group: 'C3-01 • Chuyên án K596', title: 'Phiên tòa xét xử băng nhóm Khánh “Trắng” (05/9/1997)', caption: 'Dương Văn Khánh và các bị cáo tại phiên tòa xét xử ngày 05/9/1997.', source: 'Minh Điền / TTXVN – Dân trí', year: '1997', imageType: 'historical-original' },
    { src: './assets/images/vr-p3/p3-02-z501-nam-cam.webp', group: 'C3-02 • Chuyên án Z501', title: 'Chuyên án triệt phá băng nhóm Năm Cam', caption: 'Tư liệu về chuyên án Z501 triệt phá băng nhóm tội phạm có tổ chức do Trương Văn Cam cầm đầu.', source: 'Znews / Tư liệu CAND', year: '2001–2003', imageType: 'historical-original' },
    { src: './assets/images/vr-p3/p3-03-la-thi-kim-oanh.webp', group: 'C3-03 • Vụ án Lã Thị Kim Oanh', title: 'Phiên tòa xét xử Lã Thị Kim Oanh (12/2003)', caption: 'Bị cáo Lã Thị Kim Oanh tại phiên tòa xét xử vụ án xảy ra tại Công ty Tiếp thị đầu tư nông nghiệp và phát triển nông thôn.', source: 'Ảnh báo chí tư liệu truyền hình', year: '2003', imageType: 'press-photo' },
    { src: './assets/images/vr-p3/p3-04-pmu18-bui-tien-dung.webp', group: 'C3-04 • Vụ án PMU18', title: 'Tố tụng đối với Bùi Tiến Dũng (PMU18)', caption: 'Tư liệu báo chí về quá trình xử lý vụ án liên quan đến nguyên Tổng Giám đốc PMU18 Bùi Tiến Dũng.', source: 'Ảnh báo chí tư liệu', year: '2006–2007', imageType: 'press-photo' },
    { src: './assets/images/vr-p3/p3-05-pvn-pvc-phien-toa.webp', group: 'C3-05 • Vụ án PVN – PVC', title: 'Bị cáo Đinh La Thăng và đồng phạm tại phiên tòa', caption: 'Các bị cáo trong vụ án xảy ra tại Tập đoàn Dầu khí Việt Nam (PVN) và PVC tại phiên tòa xét xử tháng 01/2018.', source: 'TTXVN / VietnamPlus', year: '2018', imageType: 'press-photo' },
    { src: './assets/images/vr-p3/p3-06-nhiet-dien-tb2.webp', group: 'C3-05 • Bối cảnh PVN – PVC', title: 'Nhà máy Nhiệt điện Thái Bình 2', caption: 'Ảnh minh họa địa điểm công trình trọng điểm liên quan đến vụ án PVN – PVC (không phải ảnh hoạt động điều tra).', source: 'Bộ Công Thương (moit.gov.vn)', year: '2022', imageType: 'illustration' },
    { src: './assets/images/vr-p3/p3-07-8-12-le-duan-khu-dat.webp', group: 'C3-06 • Vụ án 8–12 Lê Duẩn', title: 'Khu đất số 8–12 Lê Duẩn (TP. Hồ Chí Minh)', caption: 'Ảnh bối cảnh địa điểm liên quan đến vụ án vi phạm quy định về quản lý, sử dụng tài sản Nhà nước.', source: 'Báo Kinh tế & Đô thị', year: '2020', imageType: 'illustration' },
    { src: './assets/images/vr-p3/p3-08-8-12-le-duan-toa.webp', group: 'C3-06 • Vụ án 8–12 Lê Duẩn', title: 'Phiên tòa xét xử vụ án 8–12 Lê Duẩn', caption: 'Phiên tòa xét xử ông Nguyễn Thành Tài và các bị cáo liên quan đến khu đất 8–12 Lê Duẩn.', source: 'Báo Pháp Luật TP.HCM', year: '2020', imageType: 'press-photo' },
    { src: './assets/images/vr-p3/p3-09-vu-nhom.webp', group: 'C3-07 • Vụ án Vũ “Nhôm”', title: 'Phan Văn Anh Vũ tại phiên tòa xét xử', caption: 'Tư liệu báo chí về phiên tòa xét xử bị cáo Phan Văn Anh Vũ liên quan đến các sai phạm công sản và bí mật Nhà nước.', source: 'Báo Tiền Phong', year: '2018–2019', imageType: 'press-photo' },
    { src: './assets/images/vr-p3/p3-10-flc-kham-xet.webp', group: 'C3-08 • Vụ án FLC', title: 'Khám xét trụ sở Tập đoàn FLC (29/3/2022)', caption: 'Lực lượng chức năng làm việc, thu giữ tài liệu tại trụ sở Tập đoàn FLC trong vụ án thao túng thị trường chứng khoán.', source: 'Báo Gia đình & Xã hội', year: '2022', imageType: 'press-photo' },
    { src: './assets/images/vr-p3/p3-11-kera-san-pham.webp', group: 'C3-09 • Vụ án kẹo Kera', title: 'Sản phẩm kẹo rau củ Kera (SuperGreens Gummies)', caption: 'Sản phẩm liên quan đến vụ án sản xuất hàng giả là thực phẩm và lừa dối khách hàng khởi tố tháng 4/2025.', source: '24h.com.vn', year: '2025', imageType: 'press-photo' },
    { src: './assets/images/vr-p3/p3-12-kera-hop-bao-bca.webp', group: 'C3-09 • Vụ án kẹo Kera', title: 'Họp báo Bộ Công an thông tin về vụ án Kera', caption: 'Đại diện Bộ Công an cung cấp kết quả điều tra ban đầu vụ án kẹo rau củ Kera (khởi tố vụ án 03/4/2025).', source: 'Báo Tuổi Trẻ', year: '2025', imageType: 'press-photo' },
    { src: './assets/images/vr-p3/p3-13-rance-pharma-sua-gia.webp', group: 'C3-10 • Rance Pharma – Hacofood', title: 'Kiểm tra, thu giữ sữa bột giả Rance Pharma – Hacofood', caption: 'Lực lượng chức năng kiểm tra, thu giữ các lô sữa bột liên quan vụ án tại Rance Pharma và Hacofood Group.', source: 'VietNamNet / Bộ Công an', year: '2025', imageType: 'press-photo' },
    { src: './assets/images/vr-p3/p3-14-tong-ket-nu-dtv.webp', group: 'Tổng kết • Bản lĩnh điều tra', title: 'Công tác nghiên cứu hồ sơ', caption: 'Ảnh minh họa hoạt động chung về phân tích, đánh giá tài liệu và chứng cứ điều tra.', source: 'Tư liệu báo chí CAND', year: '2024', imageType: 'illustration' },
    { src: './assets/images/vr-p3/p3-15-tong-ket-so-hoa.webp', group: 'Tổng kết • Bản lĩnh điều tra', title: 'Đấu tranh tội phạm trên môi trường số', caption: 'Ảnh minh họa yêu cầu ứng dụng công nghệ và hợp tác quốc tế phòng chống tội phạm mạng.', source: 'Tư liệu minh họa', year: '2024', imageType: 'illustration' },
    { src: './assets/images/vr-p3/p3-16-tong-ket-giao-ban.webp', group: 'Tổng kết • Tham mưu điều phối', title: 'Giao ban Cơ quan CSĐT các cấp', caption: 'Ảnh minh họa hoạt động phối hợp, chỉ đạo và hướng dẫn nghiệp vụ trong hệ lực lượng.', source: 'Báo Công an Nghệ An', year: '2024', imageType: 'illustration' }
  ];

  // -------------------- DỮ LIỆU 14 ẢNH DẤU ẤN TRỌNG ĐẠI CHƯƠNG 4 (PHÒNG 04 – ĐÃ KIỂM DUYỆT ĐÚNG ĐƠN VỊ) --------------------
  const P4_GALLERY = [
    { src: './assets/images/vr-p4/p4-01-65nam-2016.webp', group: 'C4-01 • Kỷ niệm 65 năm', title: 'Lễ kỷ niệm 65 năm & đón nhận Huân chương Chiến công hạng Nhất', caption: 'Lễ kỷ niệm 65 năm Ngày truyền thống lực lượng Văn phòng Cơ quan CSĐT (31/12/1951 – 31/12/2016).', source: 'Báo CAND / Thư viện Pháp luật', year: '2016', imageType: 'historical-original' },
    { src: './assets/images/vr-p4/p4-02-70nam-2021.webp', group: 'C4-02 • Kỷ niệm 70 năm', title: 'Lễ kỷ niệm 70 năm lực lượng Điều tra CAND (30/12/2021)', caption: 'Đại tướng Tô Lâm, Bộ trưởng Bộ Công an dự Lễ kỷ niệm 70 năm Ngày truyền thống lực lượng Điều tra CAND.', source: 'Học viện An ninh nhân dân', year: '2021', imageType: 'press-photo' },
    { src: './assets/images/vr-p4/p4-03-tham-muu-cand.webp', group: 'C4-02 • Kỷ niệm 70 năm', title: 'Đổi mới toàn diện công tác tham mưu CAND', caption: 'Hình ảnh công tác tham mưu, chỉ đạo trong lực lượng Công an nhân dân đáp ứng yêu cầu tình hình mới.', source: 'Cổng TTĐT Bộ Công an', year: '2021', imageType: 'illustration' },
    { src: './assets/images/vr-p4/p4-04-70nam-sonla.webp', group: 'C4-03 • Lời căn dặn 3 phẩm chất', title: 'Kỷ niệm 70 năm lực lượng Điều tra CAND (1951 – 2021)', caption: 'Ghi nhớ lời căn dặn của Bộ trưởng Tô Lâm: “Cái đầu lạnh, trái tim nóng, hai bàn tay thực sự trong sạch”.', source: 'Công an tỉnh Sơn La', year: '2021', imageType: 'press-photo' },
    { src: './assets/images/vr-p4/p4-05-my-hung-cat-noc.webp', group: 'C4-04 • Trụ sở mới Mỹ Hưng', title: 'Lễ cất nóc dự án Trụ sở Cơ quan CSĐT Bộ Công an', caption: 'Lãnh đạo Bộ Công an và các đơn vị dự Lễ cất nóc công trình trụ sở mới tại Mỹ Hưng, tháng 02/2025.', source: 'Cổng TTĐT Bộ Công an', year: '02/2025', imageType: 'historical-original' },
    { src: './assets/images/vr-p4/p4-06-truc-ban-tru-so-moi.webp', group: 'C4-04 • Trụ sở mới Mỹ Hưng', title: 'Trực ban hình sự Cơ quan CSĐT về trụ sở mới', caption: 'Bước chuyển đồng bộ về cơ sở vật chất, nâng cao điều kiện làm việc hiện đại cho lực lượng.', source: 'Báo Dân Việt', year: '2025', imageType: 'press-photo' },
    { src: './assets/images/vr-p4/p4-07-interpol-vn-hq-1.webp', group: 'C4-05 • Hợp tác INTERPOL', title: 'Hội nghị INTERPOL Việt Nam – Hàn Quốc lần thứ 8 (14/5/2025)', caption: 'Thiếu tướng Trần Văn Toản và ông Park Jae Seok đồng chủ trì hội nghị song phương tại Hà Nội ngày 14/5/2025.', source: 'Cổng TTĐT Bộ Công an', year: '14/05/2025', imageType: 'historical-original' },
    { src: './assets/images/vr-p4/p4-08-interpol-vn-hq-2.webp', group: 'C4-05 • Hợp tác INTERPOL', title: 'Đại biểu Việt Nam – Hàn Quốc tại Hội nghị INTERPOL lần thứ 8', caption: 'Tăng cường hợp tác phòng, chống tội phạm xuyên quốc gia và truy nã quốc tế qua kênh INTERPOL.', source: 'Cổng TTĐT Bộ Công an', year: '14/05/2025', imageType: 'press-photo' },
    { src: './assets/images/vr-p4/p4-09-aseanapol.webp', group: 'C4-05 • Hợp tác quốc tế', title: 'Tăng cường kết nối khu vực ASEANAPOL', caption: 'Ảnh minh họa hợp tác thực thi pháp luật khu vực ASEAN và INTERPOL.', source: 'Tư liệu báo chí quốc tế', year: '2024', imageType: 'illustration' },
    { src: './assets/images/vr-p4/p4-10-interpol-hop-tac.webp', group: 'C4-05 • Hợp tác quốc tế', title: 'Trao đổi nghiệp vụ qua cơ chế INTERPOL', caption: 'Ảnh minh họa hoạt động trao đổi thông tin, phối hợp quốc tế về phòng chống tội phạm.', source: 'Tư liệu báo chí CAND', year: '2024', imageType: 'illustration' },
    { src: './assets/images/timeline-real/moc08-interp.webp', group: 'C4-05 • Truy nã quốc tế', title: 'Bàn giao đối tượng truy nã đỏ INTERPOL', caption: 'Hoạt động phối hợp truy bắt, bàn giao đối tượng truy nã qua kênh INTERPOL Việt Nam.', source: 'Tư liệu Bộ Công an', year: '2024–2025', imageType: 'press-photo' },
    { src: './assets/images/timeline-real/moc09-bca.webp', group: 'C4-06 • Lễ kỷ niệm 75 năm', title: 'Đón nhận Huân chương Hồ Chí Minh & Anh hùng LLVTND (20/12/2026)', caption: 'Tổng Bí thư, Chủ tịch nước Tô Lâm trao tặng Huân chương Hồ Chí Minh và Danh hiệu Anh hùng LLVTND cho lực lượng Văn phòng Cơ quan CSĐT.', source: 'Cổng TTĐT Bộ Công an', year: '20/12/2026', imageType: 'historical-original' },
    { src: './assets/images/timeline-real/moc09-bca2.webp', group: 'C4-06 • Lễ kỷ niệm 75 năm', title: 'Tổng Bí thư, Chủ tịch nước Tô Lâm duyệt đội danh dự', caption: 'Nghi lễ trọng thể tại Lễ kỷ niệm 75 năm Ngày truyền thống lực lượng Văn phòng Cơ quan CSĐT tại Hà Nội, ngày 20/12/2026.', source: 'Cổng TTĐT Bộ Công an', year: '20/12/2026', imageType: 'historical-original' },
    { src: './assets/images/timeline-real/moc09-dv3.webp', group: 'C4-06 • Lễ kỷ niệm 75 năm', title: 'Diễn văn kỷ niệm 75 năm truyền thống vẻ vang', caption: 'Ôn lại chặng đường 31/12/1951 – 31/12/2026 và khẳng định quyết tâm chuyển đổi số, hiện đại hóa lực lượng.', source: 'Cổng TTĐT Bộ Công an', year: '20/12/2026', imageType: 'press-photo' }
  ];

  // -------------------- DỮ LIỆU ẢNH CHƯƠNG 5 (PHÒNG 05 & PHÒNG 06 – 680px WEBP SIÊU NHẸ) --------------------
  const P5_GALLERY = [
    { src: './assets/images/vr-p5/p5-01-thu-bac-ho-1948.webp', group: 'C5-01 • Sáu điều Bác Hồ dạy', title: 'Thư Chủ tịch Hồ Chí Minh gửi đồng chí Hoàng Mai (11/3/1948)', caption: 'Bức thư nêu Sáu điều về “Tư cách người Công an cách mệnh” – hệ giá trị gốc của văn hóa CAND.', source: 'Thế giới Di sản / Tư liệu lịch sử', year: '11/03/1948', imageType: 'historical-original' },
    { src: './assets/images/vr-p5/p5-02-bac-ho-tham-cand.webp', group: 'C5-01 • Sáu điều Bác Hồ dạy', title: 'Bác Hồ với cán bộ, chiến sĩ CAND', caption: 'Tư liệu lịch sử thể hiện sự quan tâm sâu sắc của Chủ tịch Hồ Chí Minh đối với lực lượng Công an nhân dân.', source: 'Học viện CSND', year: 'Tư liệu', imageType: 'historical-original' },
    { src: './assets/images/vr-p5/p5-03-phuc-vu-nhan-dan.webp', group: 'C5-02 • Đạo đức công vụ', title: 'Gần gũi, thân thiện, tận tụy phục vụ Nhân dân', caption: 'Ảnh minh họa tinh thần “trọng dân, gần dân, hiểu dân và có trách nhiệm với Nhân dân”.', source: 'Báo chí CAND (Công an Lạng Sơn)', year: '2024', imageType: 'illustration' },
    { src: './assets/images/vr-p5/p5-04-tap-huan-phan-mem.webp', group: 'C5-03 • Chuyển đổi số', title: 'Tập huấn phần mềm nghiệp vụ điều tra hình sự', caption: 'Triển khai ứng dụng công nghệ số trong quản lý hồ sơ, nghiệp vụ điều tra.', source: 'Tư liệu báo chí CAND', year: '2025', imageType: 'press-photo' },
    { src: './assets/images/vr-p5/p5-05-so-hoa-ho-so.webp', group: 'C5-03 • Chuyển đổi số', title: 'Số hóa hồ sơ nghiệp vụ hướng tới Đề án QĐ 422 & 2323', caption: 'Chuyển đổi số giúp hiện đại hóa công tác lưu trữ, khai thác và liên thông dữ liệu tố tụng.', source: 'Tư liệu báo chí CAND', year: '2025', imageType: 'illustration' },
    { src: './assets/images/vr-p5/p5-06-camera-an-ninh.webp', group: 'C5-04 • Phòng ngừa tội phạm', title: 'Mô hình camera an ninh tại cơ sở', caption: 'Nâng cao hiệu quả nắm tình hình, phòng ngừa và phát hiện vi phạm từ sớm, từ xa.', source: 'Tư liệu Công an cơ sở', year: '2025', imageType: 'illustration' },
    { src: './assets/images/vr-p5/p5-07-tuyen-truyen-phap-luat.webp', group: 'C5-04 • Phòng ngừa tội phạm', title: 'Tuyên truyền, phổ biến pháp luật cho học sinh', caption: 'Phát huy sức mạnh cộng đồng trong phòng ngừa tội phạm, xây dựng xã hội an toàn.', source: 'Tư liệu Công an cơ sở', year: '2025', imageType: 'illustration' },
    { src: './assets/images/vr-p5/p5-08-kien-tap-hvcsnd.webp', group: 'C5-03 • Ứng dụng KH&CN', title: 'Nâng cao năng lực KH&CN trong điều tra hình sự', caption: 'Tập huấn phần mềm điều tra hình sự phiên bản tái cấu trúc tại Học viện CSND.', source: 'Học viện CSND', year: '2025', imageType: 'press-photo' }
  ];
  const P6_GALLERY = [
    { src: './assets/images/vr-p6/p6-01-hvcsnd-t32.webp', group: 'C6-01 • Đào tạo HVCSND', title: 'Mô hình “cử nhân chất lượng cao T32”', caption: 'Đào tạo nguồn nhân lực điều tra chất lượng cao tại Học viện Cảnh sát nhân dân.', source: 'Học viện CSND', year: '2025', imageType: 'press-photo' },
    { src: './assets/images/vr-p6/p6-02-hvcsnd-thong-minh.webp', group: 'C6-01 • Học viện thông minh', title: '“Học viện CSND thông minh” – Đột phá đại học trọng điểm', caption: 'Ứng dụng công nghệ số trong giảng dạy, quản lý và nghiên cứu tại Học viện CSND.', source: 'Học viện CSND', year: '2025', imageType: 'press-photo' },
    { src: './assets/images/vr-p6/p6-03-nckh-chau-a.webp', group: 'C6-01 • Nghiên cứu khoa học', title: 'Giải Ba NCKH sinh viên Cảnh sát châu Á 2025', caption: 'Học viên HVCSND khẳng định tư duy phân tích và năng lực hội nhập quốc tế.', source: 'Học viện CSND', year: '2025', imageType: 'press-photo' },
    { src: './assets/images/vr-p6/p6-04-thuc-hanh-dieu-tra.webp', group: 'C6-01 • Thực hành nghiệp vụ', title: 'Sinh viên Cảnh sát “học và hành” như người lính chuyên nghiệp', caption: 'Chuyển hóa lý luận thành kỹ năng điều tra và xử lý tình huống thực tế.', source: 'Học viện CSND', year: '2025–2026', imageType: 'press-photo' },
    { src: './assets/images/vr-p6/p6-05-phien-toa-gia-dinh.webp', group: 'C6-02 • Phiên tòa giả định', title: 'Phiên tòa giả định chuyên ngành Tư pháp hình sự', caption: 'Gắn lý luận pháp luật với thực tiễn xét xử, tranh tụng và bảo đảm công lý.', source: 'Học viện CSND', year: '2025', imageType: 'press-photo' },
    { src: './assets/images/vr-p6/p6-06-dieu-lenh-vo-thuat.webp', group: 'C6-02 • Rèn luyện kỷ luật', title: 'Rèn luyện bơi vũ trang, bắn súng & võ thuật', caption: 'Xây dựng thể lực tinh nhuệ, ý thức tổ chức kỷ luật cho thế hệ sĩ quan trẻ.', source: 'Báo Tin tức / HVCSND', year: '2025', imageType: 'press-photo' },
    { src: './assets/images/vr-p6/p6-07-ve-nguon-6-dieu.webp', group: 'C6-02 • Về nguồn', title: 'Tham quan Khu lưu niệm Sáu điều Bác Hồ dạy CAND', caption: 'Học viên khóa LT40 tham gia hoạt động về nguồn, bồi đắp lý tưởng cách mạng.', source: 'Học viện CSND', year: '2025', imageType: 'press-photo' },
    { src: './assets/images/vr-p6/p6-08-tot-nghiep-d46.webp', group: 'C6-02 • Thế hệ kế cận', title: 'Lễ tốt nghiệp Khóa D46 – Tiếp bước truyền thống', caption: '1.272 tân cử nhân đại học chính quy Khóa D46 sẵn sàng nhận nhiệm vụ bảo vệ ANTT.', source: 'Học viện CSND', year: '2025', imageType: 'historical-original' },
    { src: './assets/images/vr-p6/p6-09-toa-dam-d48.webp', group: 'C6-03 • Tọa đàm nghề nghiệp', title: 'Tọa đàm định hướng nghề nghiệp khóa D48', caption: 'Phương pháp học tốt môn Chiến thuật điều tra và Phương pháp điều tra, nâng cao kỹ năng thực hành cho học viên khóa D48.', source: 'hvcsnd.edu.vn', year: '2026', imageType: 'press-photo' },
    { src: './assets/images/vr-p6/p6-10-phoi-hop-trinh-sat.webp', group: 'C6-03 • Tọa đàm khoa học', title: 'Phối hợp hoạt động trinh sát với điều tra tố tụng', caption: 'Tọa đàm khoa học nâng cao hiệu quả phối hợp hoạt động trinh sát với điều tra tố tụng trong điều tra vụ án hình sự.', source: 'hvcsnd.edu.vn', year: '2023', imageType: 'press-photo' },
    { src: './assets/images/vr-p6/p6-11-hoi-thao-dths.webp', group: 'C6-03 • Hội thao chuyên ngành', title: 'Khai mạc Hội thao chuyên ngành Nghiệp vụ ĐTHS', caption: 'Hoạt động rèn luyện thể lực, tinh thần đồng đội và bản lĩnh cho học viên chuyên ngành Điều tra hình sự.', source: 'hvcsnd.edu.vn', year: '2025', imageType: 'press-photo' },
    { src: './assets/images/vr-p6/p6-12-chao-mung-75nam.webp', group: 'C6-04 • Kỷ niệm 75 năm', title: 'Chào mừng 75 năm Ngày truyền thống VP CQCSĐT', caption: 'Báo cáo chuyên đề hoạt động điều tra tội phạm sử dụng công nghệ cao chào mừng 75 năm lực lượng VP CQCSĐT.', source: 'hvcsnd.bocongan.gov.vn', year: '2026', imageType: 'historical-original' },
    { src: './assets/images/vr-p6/p6-13-hoi-thi-hoi-cung.webp', group: 'C6-03 • Hội thi thực hành', title: 'Hội thi hỏi cung bị can, lấy lời khai, đối chất', caption: 'Khoa Nghiệp vụ điều tra hình sự bế mạc Hội thi học tốt thực hành nghiệp vụ hỏi cung, lấy lời khai và đối chất.', source: 'hvcsnd.edu.vn', year: '2026', imageType: 'press-photo' },
    { src: './assets/images/vr-p6/p6-14-hoi-thi-clc.webp', group: 'C6-03 • Thực hành CLC', title: 'Hội thi thực hành nghiệp vụ lớp chất lượng cao & CSĐT', caption: 'Hội thi học tốt thực hành nghiệp vụ điều tra dành cho sinh viên lớp chất lượng cao và chuyên ngành Cảnh sát điều tra.', source: 'hvcsnd.bocongan.gov.vn', year: '2018', imageType: 'press-photo' },
    { src: './assets/images/vr-p6/p6-15-du-thao-luat-dths.webp', group: 'C6-04 • Pháp luật & cải cách', title: 'Hội nghị tuyên truyền dự thảo Luật Tổ chức CQĐT hình sự (sửa đổi)', caption: 'Cập nhật, trao đổi những điểm mới của dự thảo Luật Tổ chức cơ quan điều tra hình sự (sửa đổi) tại ĐH Cảnh sát nhân dân.', source: 'dhcsnd.edu.vn', year: '2025', imageType: 'press-photo' },
    { src: './assets/images/vr-p6/p6-16-thi-tuyen-dtv-2026.webp', group: 'C6-04 • Tuyển chọn cán bộ', title: 'Kỳ thi tuyển Điều tra viên Bộ Công an đợt 2 năm 2026', caption: 'Lễ khai mạc kỳ thi tuyển Điều tra viên Bộ Công an đợt 2 năm 2026 tổ chức nghiêm túc, đúng quy định.', source: 'dhcsnd.edu.vn', year: '2026', imageType: 'historical-original' },
    { src: './assets/images/vr-p6/p6-17-olympic-dieu-tra-v.webp', group: 'C6-04 • Olympic Điều tra', title: 'Chung kết cuộc thi Olympic Điều tra lần thứ V', caption: 'Vòng thi Điều tra viên tài năng — sân chơi trí tuệ rèn luyện tư duy và kỹ năng xử lý tình huống thực tiễn.', source: 'dhcsnd.edu.vn', year: '2025', imageType: 'press-photo' }
  ];

  // -------------------- HỆ THỐNG 06 PHÒNG CHUYÊN ĐỀ KHÉP KÍN MỞ RỘNG --------------------
  const EXT_DATA = window.MUSEUM_EXTENDED || {};
  const ROOM_SPEC = [
    {
      id: 'phong-1', num: 'PHÒNG 01', short: 'P.01', side: -1, cz: 8.5, rd: 11.5, rw: 8.0, rh: 5.8,
      title: 'Cội nguồn lịch sử – Những dấu mốc đầu tiên',
      guide: 'Từ 19/8 & 02/9/1945, ba tổ chức tiền thân (Sở Liêm phóng, Sở Trinh sát, Quốc gia Tự vệ cuộc), Sắc lệnh 23 & 131 (1946) đến dấu mốc Phòng Chấp pháp 31/12/1951, kháng chiến chống Pháp – Mỹ và vụ án NS Thanh Nga (1978–1979). Phòng trưng bày Mô hình lớn, Màn hình phim CAND, Bục thuyết minh Chương 1 và 22 ảnh tư liệu quý.',
      accent: PALETTE.red, floorTint: '#ECE6DA', wallPhotos: []
    },
    {
      id: 'phong-2', num: 'PHÒNG 02', short: 'P.02', side: -1, cz: 0.0, rd: 12.5, rw: 8.0, rh: 5.8,
      title: 'Hành trình 75 năm – Dòng chảy tổ chức',
      guide: 'Phòng mở rộng 100 m² đặt chính giữa bức Tranh 1 (“75 năm – Dòng chảy tổ chức qua các thời kỳ”), Bục Thuyết minh Chương 2 (kèm audio gốc ?page=57), Bục Sách ảnh 56 trang, Sơ đồ tổ chức 3 cấp 1992 – Trục pháp lý 1988→1989 và 22 ảnh tư liệu từ Sắc lệnh 141/SL (1953) đến nay.',
      accent: PALETTE.navy, floorTint: '#E8ECF2', wallPhotos: []
    },
    {
      id: 'phong-3', num: 'PHÒNG 03', short: 'P.03', side: -1, cz: -8.5, rd: 12.5, rw: 8.0, rh: 5.8,
      title: 'Bản lĩnh – Chiến công – Cống hiến',
      guide: 'Phòng mở rộng 100 m² trưng bày Tranh 2 (bấm lật sách thuyết minh 3D + audio gốc page-58.mp3), 02 bộ thẻ 72 cặp (đã sửa lỗi hiển thị đầy đủ) hai bên thảm đỏ và 16 ảnh tư liệu chuyên án K596, Z501, Lã Thị Kim Oanh, PMU18, PVN–PVC, 8–12 Lê Duẩn, Vũ Nhôm, FLC, Kera & Rance Pharma – Hacofood có phân loại rõ ảnh gốc / ảnh báo chí / ảnh minh họa.',
      accent: '#7F1D1D', floorTint: '#EFE7E3', wallPhotos: []
    },
    {
      id: 'phong-4', num: 'PHÒNG 04', short: 'P.04', side: 1, cz: -8.5, rd: 12.5, rw: 8.0, rh: 5.8,
      title: 'Dấu ấn trọng đại – Chuyển đổi số 2030',
      guide: 'Phòng mở rộng 100 m² trưng bày Tranh 3 (bấm lật sách thuyết minh 3D + audio page-59.mp3), bảng “03 Phẩm chất người cán bộ điều tra”, trục 5 mốc trọng đại (2016 → 2021 → 02/2025 → 14/5/2025 → 20/12/2026) và 14 ảnh chính thống đã kiểm duyệt đúng đơn vị (Huân chương Hồ Chí Minh & Anh hùng LLVTND 20/12/2026).',
      accent: '#0369A1', floorTint: '#E5EFF7', wallPhotos: []
    },
    {
      id: 'phong-5', num: 'PHÒNG 05', short: 'P.05', side: 1, cz: 0.0, rd: 10.5, rw: 8.0, rh: 5.8,
      title: 'Trải nghiệm số – Kết nối tri thức',
      guide: 'Phòng mở rộng 84 m² trưng bày Hộp mica 10 câu hỏi trắc nghiệm, 02 trạm kết nối Web & AI Đại úy Hiền Anh (506-914) cùng 08 ảnh tư liệu Chương 5: Thư Bác Hồ (11/3/1948), chuyển đổi số QĐ 422 & 2323 và phòng ngừa tội phạm từ cơ sở.',
      accent: '#0284C7', floorTint: '#EAF2F8', wallPhotos: []
    },
    {
      id: 'phong-6', num: 'PHÒNG 06', short: 'P.06', side: 1, cz: 8.5, rd: 12.5, rw: 8.0, rh: 5.8,
      title: 'Tiếp nối truyền thống – Hướng đến tương lai',
      guide: 'Phòng mở rộng 100 m² trình bày Chương 6 (Chuyển đổi số – Đổi mới sáng tạo – Tầm nhìn 2030), Bục sách lật thuyết minh Chương 6, bảng 04 phẩm chất thế hệ mới cùng 17 ảnh chính thức từ HVCSND & ĐH CSND: Tọa đàm khóa D48, phối hợp trinh sát – điều tra, Hội thao ĐTHS, hoạt động chào mừng 75 năm, Hội thi hỏi cung – lấy lời khai, dự thảo Luật Tổ chức CQĐT hình sự (sửa đổi), thi tuyển Điều tra viên 2026 và chung kết Olympic Điều tra lần thứ V.',
      accent: '#92400E', floorTint: '#F2ECE1', wallPhotos: []
    }
  ];

  // Hàm tạo biển tên phòng treo trên cửa vòm (hướng vào Sảnh trung tâm)
  function makePortalSignCanvas(numText, titleText, accent) {
    const c = document.createElement('canvas');
    c.width = 768; c.height = 176;
    const ctx = c.getContext('2d');
    ctx.fillStyle = PALETTE.navyDark;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = accent || PALETTE.red;
    ctx.fillRect(0, 0, 180, c.height);
    ctx.strokeStyle = PALETTE.goldLight;
    ctx.lineWidth = 7;
    ctx.strokeRect(6, 6, c.width - 12, c.height - 12);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.goldLight;
    ctx.font = '800 30px "Be Vietnam Pro", Arial, sans-serif';
    ctx.fillText(numText, 90, 88);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 30px "Be Vietnam Pro", Arial, sans-serif';
    const lines = wrapLines(ctx, titleText, 535).slice(0, 2);
    if (lines.length === 1) ctx.fillText(lines[0], 470, 88);
    else { ctx.fillText(lines[0], 470, 62); ctx.fillText(lines[1], 470, 114); }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    return t;
  }

  function addRoomWallPhoto(parent, imgPath, caption, x, y, z, rotY, w = 1.65, h = 1.24, clickExhibit = null) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.08), matGold);
    frame.position.set(x, y, z);
    frame.rotation.y = rotY;
    parent.add(frame);
    const mat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
    createSmartTexture(imgPath, { width: 800, height: 600, badge: 'TƯ LIỆU', title: caption, sub: '' }, mat);
    const art = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    art.position.set(x + Math.sin(rotY) * 0.05, y, z + Math.cos(rotY) * 0.05);
    art.rotation.y = rotY;
    parent.add(art);
    if (clickExhibit) {
      const hl = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.22, h + 0.22, 0.06),
        new THREE.MeshBasicMaterial({ color: PALETTE.goldLight, wireframe: true, transparent: true, opacity: 0 })
      );
      hl.position.copy(frame.position);
      hl.rotation.y = rotY;
      parent.add(hl);
      registerInteractive(art, clickExhibit, hl);
    }
  }

  function registerCustomAction(mesh, actionId, tooltipLabel, outlineMesh) {
    mesh.userData.customAction = actionId;
    mesh.userData.exhibitTitle = tooltipLabel;
    interactiveMeshes.push(mesh);
    if (outlineMesh) highlightMap.set(mesh, outlineMesh);
  }

  function makeActionPosterCanvas(badge, title, subtitle, bg1, bg2) {
    const c = document.createElement('canvas');
    c.width = 900; c.height = 560;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 900, 560);
    g.addColorStop(0, bg1); g.addColorStop(1, bg2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, 900, 560);
    ctx.strokeStyle = '#E5C466'; ctx.lineWidth = 10; ctx.strokeRect(18, 18, 864, 524);
    drawDongSonOnCtx(ctx, 450, 280, 200, 'rgba(229,196,102,0.13)');
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#E5C466'; ctx.font = '800 30px "Be Vietnam Pro", Arial, sans-serif';
    ctx.fillText(badge, 450, 120);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '800 48px "Playfair Display", Georgia, serif';
    wrapLines(ctx, title, 760).slice(0, 2).forEach((ln, i) => ctx.fillText(ln, 450, 238 + i * 62));
    ctx.fillStyle = '#E2E8F0'; ctx.font = '600 26px "Be Vietnam Pro", Arial, sans-serif';
    wrapLines(ctx, subtitle, 760).slice(0, 2).forEach((ln, i) => ctx.fillText(ln, 450, 415 + i * 38));
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    return t;
  }

  // Dựng vỏ 06 phòng mở rộng (Phòng 01: 11.5×8.0m • Phòng 02–06: 9.5×8.0m • cao 5.8m)
  ROOM_SPEC.forEach((rm, rIdx) => {
    const RD = rm.rd || 9.5;
    const RW = rm.rw || 8.0;
    const RH = rm.rh || 5.8;
    const grp = new THREE.Group();
    const cx = rm.side * (ROOM.halfW + RD / 2);
    grp.position.set(cx, 0, rm.cz);
    scene.add(grp);

    // Biển tên phòng treo trên cửa phía trong Sảnh trung tâm
    const doorSign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 0.84),
      new THREE.MeshStandardMaterial({ map: makePortalSignCanvas(rm.num, rm.title, rm.accent), roughness: 0.35 })
    );
    doorSign.position.set(rm.side * (ROOM.halfW - 0.22), 4.88, rm.cz);
    doorSign.rotation.y = rm.side < 0 ? Math.PI / 2 : -Math.PI / 2;
    scene.add(doorSign);

    // Sàn, thảm, trần & đèn chiếu rộng đều khắp phòng
    const rFloor = new THREE.Mesh(new THREE.PlaneGeometry(RD, RW), new THREE.MeshStandardMaterial({ color: rm.floorTint, roughness: 0.48, metalness: 0.05 }));
    rFloor.rotation.x = -Math.PI / 2; rFloor.position.y = 0.006; grp.add(rFloor);

    const rCarpet = new THREE.Mesh(new THREE.PlaneGeometry(RD - 1.4, 2.8), matCarpet);
    rCarpet.rotation.x = -Math.PI / 2; rCarpet.position.y = 0.014; grp.add(rCarpet);

    const rCeil = new THREE.Mesh(new THREE.PlaneGeometry(RD, RW), matCeiling);
    rCeil.rotation.x = Math.PI / 2; rCeil.position.y = RH; grp.add(rCeil);

    const lightOffsets = (rm.id === 'phong-2' || rm.id === 'phong-3' || rm.id === 'phong-4') ? [-3.8, 0, 3.8] : (rm.id === 'phong-1' ? [-3.4, 0, 3.4] : [-2.4, 2.4]);
    lightOffsets.forEach(lx => {
      const lp = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.15), matLightPanel);
      lp.rotation.x = Math.PI / 2; lp.position.set(lx, RH - 0.02, 0); grp.add(lp);
    }); // Không tạo PointLight động trong từng phòng -> hết lag & hết đen ảnh trên GPU yếu!

    const roomWallMat = new THREE.MeshStandardMaterial({ color: '#FAF8F5', roughness: 0.88 });
    const farX = rm.side * (RD / 2);
    const farWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, RH, RW), roomWallMat);
    farWall.position.set(farX, RH / 2, 0); grp.add(farWall);
    const farAccent = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.72, RW), new THREE.MeshStandardMaterial({ color: rm.accent, roughness: 0.6 }));
    farAccent.position.set(farX, 0.36, 0); grp.add(farAccent);

    [-RW / 2, RW / 2].forEach(sz => {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(RD, RH, 0.24), roomWallMat);
      sw.position.set(0, RH / 2, sz); grp.add(sw);
      const sb = new THREE.Mesh(new THREE.BoxGeometry(RD, 0.72, 0.28), matWainscot);
      sb.position.set(0, 0.36, sz); grp.add(sb);
    });

    const farFaceRotY = rm.side < 0 ? Math.PI / 2 : -Math.PI / 2;
    const farInX = farX - rm.side * 0.16;
    const exObj = ZONE_EXHIBITS[rIdx];

    // Phòng 02–06: treo 4 ảnh tư liệu lớn dọc 2 vách dài
    if (rm.wallPhotos && rm.wallPhotos.length >= 4) {
      const wp = rm.wallPhotos;
      addRoomWallPhoto(grp, wp[0].img, wp[0].title, -2.0, 2.55, -RW / 2 + 0.16, 0, 2.5, 1.72, exObj);
      addRoomWallPhoto(grp, wp[1].img, wp[1].title, 2.0, 2.55, -RW / 2 + 0.16, 0, 2.5, 1.72, exObj);
      addRoomWallPhoto(grp, wp[2].img, wp[2].title, -2.0, 2.55, RW / 2 - 0.16, Math.PI, 2.5, 1.72, exObj);
      addRoomWallPhoto(grp, wp[3].img, wp[3].title, 2.0, 2.55, RW / 2 - 0.16, Math.PI, 2.5, 1.72, exObj);
    }

    // ---- NỘI DUNG RIÊNG ĐÚNG YÊU CẦU TỪNG PHÒNG ----
    if (rm.id === 'phong-1') {
      // PHÒNG 01 (92 m²): MÔ HÌNH TO + MÀN HÌNH PHIM + BỤC THUYẾT MINH CHƯƠNG 1 + TOÀN BỘ 22 ẢNH TƯ LIỆU
      const bigModel = modelGrp.clone(true);
      bigModel.position.set(2.35, 0.02, 1.85);
      bigModel.rotation.y = Math.PI / 2;
      bigModel.scale.setScalar(0.88);
      grp.add(bigModel);

      // Bục Thuyết minh Chương 1 (bấm mở toàn văn & nghe thuyết minh!)
      const scPed = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.02, 1.24), matNavy);
      scPed.position.set(2.55, 0.51, -1.95);
      grp.add(scPed);
      const scPlaque = new THREE.Mesh(
        new THREE.PlaneGeometry(1.22, 0.78),
        new THREE.MeshBasicMaterial({ map: makeActionPosterCanvas('THUYẾT MINH CHƯƠNG 1', 'Cội nguồn Lịch sử', 'Chạm để đọc & nghe (1945 – 1979)', '#661217', '#102340') })
      );
      scPlaque.position.set(2.12, 1.44, -1.95);
      scPlaque.rotation.y = farFaceRotY;
      grp.add(scPlaque);
      registerCustomAction(scPed, 'open-script', 'Đọc & nghe Thuyết minh Chương 1 (1945 – 1979)');
      registerCustomAction(scPlaque, 'open-script', 'Đọc & nghe Thuyết minh Chương 1 (1945 – 1979)');

      // Màn hình chiếu phim tư liệu CAND lớn giữa tường hậu + 2 ảnh đặc biệt hai bên (p1-18 & p1-39)
      const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.52, 4.38), matGold);
      screenFrame.position.set(farInX, 2.7, 0);
      grp.add(screenFrame);
      const vidScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(4.12, 2.32),
        new THREE.MeshBasicMaterial({ map: loadRealTex('./assets/videos/le-ky-niem-75-nam-poster.webp') })
      );
      vidScreen.position.set(farInX - rm.side * 0.09, 2.7, 0);
      vidScreen.rotation.y = farFaceRotY;
      grp.add(vidScreen);
      const playBadge = new THREE.Mesh(
        new THREE.PlaneGeometry(0.76, 0.76),
        new THREE.MeshBasicMaterial({ map: make3DBookBtnCanvas('▶', 'rgba(139,30,36,0.92)', '#E5C466', '#FFFFFF'), transparent: true })
      );
      playBadge.position.set(farInX - rm.side * 0.12, 2.7, 0);
      playBadge.rotation.y = farFaceRotY;
      grp.add(playBadge);
      registerCustomAction(vidScreen, 'open-video', 'Xem Phim tư liệu CAND (02 video MP4)');
      registerCustomAction(playBadge, 'open-video', 'Xem Phim tư liệu CAND (02 video MP4)');

      // helper gắn ảnh tư liệu bấm phóng to + chú thích
      const addP1Photo = (idx, x, y, z, rotY, w, h) => {
        const it = P1_GALLERY[idx];
        if (!it) return;
        const fr = new THREE.Mesh(new THREE.BoxGeometry(w + 0.11, h + 0.11, 0.06), matGold);
        fr.position.set(x, y, z); fr.rotation.y = rotY; grp.add(fr);
        const pm = new THREE.Mesh(
          new THREE.PlaneGeometry(w, h),
          new THREE.MeshBasicMaterial({ map: loadRealTex(it.src) })
        );
        pm.position.set(x + Math.sin(rotY) * 0.04, y, z + Math.cos(rotY) * 0.04);
        pm.rotation.y = rotY;
        grp.add(pm);
        registerCustomAction(pm, `open-p1:${idx}`, `${it.group} — ${it.title}`);
      };

      // 2 ảnh điểm nhấn đặc biệt hai bên màn hình phim trên tường hậu
      addP1Photo(20, farInX - rm.side * 0.04, 2.7, -3.05, farFaceRotY, 1.48, 1.05); // Nội san Rèn luyện & Sáu lời dạy 1951
      addP1Photo(21, farInX - rm.side * 0.04, 2.7, 3.05, farFaceRotY, 1.48, 1.05);  // Khám nghiệm hiện trường NS Thanh Nga 1978

      // 10 ảnh trên tường Bắc (z = -RW/2 + 0.16, rotY = 0) — 2 hàng × 5 cột
      for (let i = 0; i < 10; i++) {
        const col = i % 5;
        const row = Math.floor(i / 5);
        const px = -4.25 + col * 2.12;
        const py = row === 0 ? 3.55 : 1.72;
        addP1Photo(i, px, py, -RW / 2 + 0.16, 0, 1.76, 1.24);
      }
      // 10 ảnh trên tường Nam (z = +RW/2 - 0.16, rotY = Math.PI) — 2 hàng × 5 cột
      for (let i = 0; i < 10; i++) {
        const col = i % 5;
        const row = Math.floor(i / 5);
        const px = -4.25 + col * 2.12;
        const py = row === 0 ? 3.55 : 1.72;
        addP1Photo(10 + i, px, py, RW / 2 - 0.16, Math.PI, 1.76, 1.24);
      }
    } else if (rm.id === 'phong-2') {
      // PHÒNG 02 (100 m²): TRANH 1 Ở GIỮA + SƠ ĐỒ 3 CẤP 1992 + SÁCH ẢNH 56 TRANG + BỤC THUYẾT MINH CHƯƠNG 2 (?page=57) + 22 ẢNH TƯ LIỆU
      // Helper vẽ bảng Sơ đồ tổ chức 3 cấp 1992 & Trục pháp lý 1988 -> 1989 trên tường hậu
      function makeP2OrgChartCanvas() {
        const c = document.createElement('canvas');
        c.width = 1400; c.height = 820;
        const ctx = c.getContext('2d');
        const g = ctx.createLinearGradient(0, 0, 1400, 820);
        g.addColorStop(0, '#0D1E38'); g.addColorStop(1, '#1B365D');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 1400, 820);
        ctx.strokeStyle = '#E5C466'; ctx.lineWidth = 10; ctx.strokeRect(18, 18, 1364, 784);
        drawDongSonOnCtx(ctx, 700, 410, 290, 'rgba(229,196,102,0.08)');
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = '#E5C466'; ctx.font = '800 32px "Be Vietnam Pro", Arial, sans-serif';
        ctx.fillText('MÔ HÌNH TỔ CHỨC 3 CẤP (27/3/1992) & TRỤC PHÁP LÝ (1988 – 1989)', 700, 88);

        // 3 hộp tổ chức xếp dọc có mũi tên nối
        const tiers = [
          { y: 195, w: 680, bg: '#8B1E24', label: 'CỤC CẢNH SÁT ĐIỀU TRA', sub: 'Cấp Trung ương' },
          { y: 345, w: 680, bg: '#1E3A8A', label: 'PHÒNG CẢNH SÁT ĐIỀU TRA', sub: 'Cấp tỉnh' },
          { y: 495, w: 680, bg: '#0F4C5C', label: 'ĐỘI CẢNH SÁT ĐIỀU TRA', sub: 'Cấp huyện' }
        ];
        tiers.forEach((tr, ti) => {
          const x = 700 - tr.w / 2;
          ctx.fillStyle = tr.bg; ctx.fillRect(x, tr.y - 48, tr.w, 96);
          ctx.strokeStyle = '#E5C466'; ctx.lineWidth = 4; ctx.strokeRect(x, tr.y - 48, tr.w, 96);
          ctx.fillStyle = '#FFFFFF'; ctx.font = '800 34px "Be Vietnam Pro", Arial, sans-serif';
          ctx.fillText(tr.label, 700, tr.y - 11);
          ctx.fillStyle = '#FDE68A'; ctx.font = '600 24px "Be Vietnam Pro", Arial, sans-serif';
          ctx.fillText(tr.sub, 700, tr.y + 26);
          if (ti < 2) {
            ctx.fillStyle = '#E5C466'; ctx.font = '800 38px Arial, sans-serif';
            ctx.fillText('↓', 700, tr.y + 75);
          }
        });

        // Trục thời gian pháp lý 1988 -> 1989 -> 2004 -> 2015 ở phía dưới
        ctx.strokeStyle = '#E5C466'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(140, 675); ctx.lineTo(1260, 675); ctx.stroke();
        const nodes = [
          { x: 190, yr: '28/6/1988', txt: 'BLTTHS đầu tiên' },
          { x: 520, yr: '04/4/1989', txt: 'Pháp lệnh ĐTHS' },
          { x: 860, yr: '20/8/2004', txt: 'Pháp lệnh 23/2004' },
          { x: 1200, yr: '26/11/2015', txt: 'Luật 99/2015/QH13' }
        ];
        nodes.forEach(nd => {
          ctx.fillStyle = '#E5C466'; ctx.beginPath(); ctx.arc(nd.x, 675, 13, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#FFFFFF'; ctx.font = '800 25px "Be Vietnam Pro", Arial, sans-serif';
          ctx.fillText(nd.yr, nd.x, 634);
          ctx.fillStyle = '#CBD5E1'; ctx.font = '600 22px "Be Vietnam Pro", Arial, sans-serif';
          ctx.fillText(nd.txt, nd.x, 720);
        });
        ctx.fillStyle = '#94A3B8'; ctx.font = 'italic 20px "Be Vietnam Pro", Arial, sans-serif';
        ctx.fillText('Minh họa mô hình tổ chức lịch sử; không phải sơ đồ tổ chức hiện hành.', 700, 772);
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = maxAniso;
        return t;
      }

      // Bảng Sơ đồ 3 cấp trên tường hậu + 2 ảnh đặc biệt hai bên (p2-34 & p2-48)
      const orgFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.66, 4.44), matGold);
      orgFrame.position.set(farInX, 2.75, 0);
      grp.add(orgFrame);
      const orgMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(4.20, 2.46),
        new THREE.MeshBasicMaterial({ map: makeP2OrgChartCanvas() })
      );
      orgMesh.position.set(farInX - rm.side * 0.09, 2.75, 0);
      orgMesh.rotation.y = farFaceRotY;
      grp.add(orgMesh);
      registerCustomAction(orgMesh, 'open-script-2', 'Xem Sơ đồ & Thuyết minh Chương 2 (Tranh 1 • ?page=57)');

      // Helper gắn ảnh tư liệu Chương 2 bấm phóng to + chú thích
      const addP2Photo = (idx, x, y, z, rotY, w, h) => {
        const it = P2_GALLERY[idx];
        if (!it) return;
        const fr = new THREE.Mesh(new THREE.BoxGeometry(w + 0.11, h + 0.11, 0.06), matGold);
        fr.position.set(x, y, z); fr.rotation.y = rotY; grp.add(fr);
        const pm = new THREE.Mesh(
          new THREE.PlaneGeometry(w, h),
          new THREE.MeshBasicMaterial({ map: loadRealTex(it.src) })
        );
        pm.position.set(x + Math.sin(rotY) * 0.04, y, z + Math.cos(rotY) * 0.04);
        pm.rotation.y = rotY;
        grp.add(pm);
        registerCustomAction(pm, `open-p2:${idx}`, `${it.group} — ${it.title}`);
      };

      // 2 ảnh tập thể VP CQCSĐT đặc biệt hai bên tường hậu
      addP2Photo(20, farInX - rm.side * 0.04, 2.75, -3.05, farFaceRotY, 1.54, 1.06); // Hội nghị tổng kết 2024–2025
      addP2Photo(21, farInX - rm.side * 0.04, 2.75, 3.05, farFaceRotY, 1.54, 1.06);  // Đại hội Đảng bộ VP 2025–2030

      // 10 ảnh tường Bắc (2×5) + 10 ảnh tường Nam (2×5) trải dọc chiều sâu 12.5m
      for (let i = 0; i < 10; i++) {
        const col = i % 5;
        const row = Math.floor(i / 5);
        const px = -4.60 + col * 2.30;
        const py = row === 0 ? 3.55 : 1.72;
        addP2Photo(i, px, py, -RW / 2 + 0.16, 0, 1.88, 1.30);
      }
      for (let i = 0; i < 10; i++) {
        const col = i % 5;
        const row = Math.floor(i / 5);
        const px = -4.60 + col * 2.30;
        const py = row === 0 ? 3.55 : 1.72;
        addP2Photo(10 + i, px, py, RW / 2 - 0.16, Math.PI, 1.88, 1.30);
      }

      // ---- ĐẶT TRANH 1 & SÁCH ẢNH ĐỐI XỨNG 2 BÊN THẢM ĐỎ (LỐI GIỮA THÔNG THOÁNG!) ----
      // Bên TRÁI thảm đỏ (z = +2.46): TRANH 1 hai mặt viền vàng, bấm mở thẳng web thuyết minh ?page=57
      const t1Grp = new THREE.Group();
      t1Grp.position.set(1.55, 0, 2.46);
      t1Grp.rotation.y = Math.PI / 2 + 0.28; // hướng vào khách bước từ Sảnh, hơi chếch về thảm đỏ
      grp.add(t1Grp);
      const t1Ped = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.44, 0.66), matCrimson);
      t1Ped.position.set(0, 0.22, 0);
      t1Grp.add(t1Ped);
      const t1PedTrim = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.05, 0.72), matGoldLight);
      t1PedTrim.position.set(0, 0.465, 0);
      t1Grp.add(t1PedTrim);
      const t1Frame = new THREE.Mesh(new THREE.BoxGeometry(1.80, 2.66, 0.14), matGold);
      t1Frame.position.set(0, 1.82, 0);
      t1Grp.add(t1Frame);
      const t1Mat = new THREE.MeshBasicMaterial({ map: loadRealTex('./assets/images/vr/tranh-01.webp') });
      const t1Front = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 2.49), t1Mat);
      t1Front.position.set(0, 1.82, 0.08);
      t1Grp.add(t1Front);
      const t1Back = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 2.49), t1Mat);
      t1Back.position.set(0, 1.82, -0.08);
      t1Back.rotation.y = Math.PI;
      t1Grp.add(t1Back);
      const t1Label = 'Tranh 1: Mở sách lật thuyết minh 3D (Trang 57)';
      registerCustomAction(t1Front, 'open-tranh1-web', t1Label);
      registerCustomAction(t1Back, 'open-tranh1-web', t1Label);

      // Bên PHẢI thảm đỏ (z = -2.46): BỤC SÁCH ẢNH 56 TRANG đối xứng gọn đẹp
      const b2Grp = new THREE.Group();
      b2Grp.position.set(1.55, 0, -2.46);
      b2Grp.rotation.y = Math.PI / 2 - 0.28; // hướng vào khách bước từ Sảnh, hơi chếch về thảm đỏ
      grp.add(b2Grp);
      const ped = new THREE.Mesh(new THREE.BoxGeometry(1.24, 1.02, 0.88), matNavy);
      ped.position.set(0, 0.51, 0);
      b2Grp.add(ped);
      const pedTop = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.06, 0.98), matGoldLight);
      pedTop.position.set(0, 1.04, 0);
      b2Grp.add(pedTop);
      const r2Book = new THREE.Mesh(
        new THREE.BoxGeometry(1.06, 0.06, 0.76),
        new THREE.MeshStandardMaterial({ map: loadRealTex('./assets/images/sach-anh/trang-01.webp'), roughness: 0.48 })
      );
      r2Book.position.set(0, 1.24, 0.02);
      r2Book.rotation.x = 0.36;
      b2Grp.add(r2Book);
      const b2Plaque = new THREE.Mesh(
        new THREE.PlaneGeometry(1.08, 0.67),
        new THREE.MeshBasicMaterial({ map: makeActionPosterCanvas('SÁCH ẢNH 56 TRANG', 'Biên niên Hình ảnh', 'Chạm để mở lật trang', '#661217', '#102340') })
      );
      b2Plaque.position.set(0, 0.54, 0.45);
      b2Grp.add(b2Plaque);
      registerCustomAction(r2Book, 'open-book', 'Mở Sách ảnh 56 trang (FlipHTML5 / Lật 3D)');
      registerCustomAction(b2Plaque, 'open-book', 'Mở Sách ảnh 56 trang (FlipHTML5 / Lật 3D)');
    } else if (rm.id === 'phong-3') {
      // PHÒNG 03 (100 m²): TRANH 2 TƯỜNG HẬU + 02 BỘ THẺ 2 BÊN THẢM ĐỎ + 16 ẢNH CHUYÊN ÁN CÓ PHÂN LOẠI NGUỒN
      const t2Frame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.24, 2.22), matGold);
      t2Frame.position.set(farInX, 2.52, 0);
      grp.add(t2Frame);
      const t2Mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(2.04, 3.06),
        new THREE.MeshBasicMaterial({ map: loadRealTex('./assets/images/vr/tranh-03.webp') })
      );
      t2Mesh.position.set(farInX - rm.side * 0.09, 2.52, 0);
      t2Mesh.rotation.y = farFaceRotY;
      grp.add(t2Mesh);
      registerCustomAction(t2Mesh, 'open-tranh2-web', 'Tranh 2: Mở sách lật thuyết minh 3D (Trang 58)');

      // Helper gắn ảnh tư liệu Chương 3 bấm phóng to + phân loại nguồn/năm
      const addP3Photo = (idx, x, y, z, rotY, w, h) => {
        const it = P3_GALLERY[idx];
        if (!it) return;
        const fr = new THREE.Mesh(new THREE.BoxGeometry(w + 0.11, h + 0.11, 0.06), matGold);
        fr.position.set(x, y, z); fr.rotation.y = rotY; grp.add(fr);
        const pm = new THREE.Mesh(
          new THREE.PlaneGeometry(w, h),
          new THREE.MeshBasicMaterial({ map: loadRealTex(it.src) })
        );
        pm.position.set(x + Math.sin(rotY) * 0.04, y, z + Math.cos(rotY) * 0.04);
        pm.rotation.y = rotY;
        grp.add(pm);
        registerCustomAction(pm, `open-p3:${idx}`, `${it.group} — ${it.title}`);
      };

      // 2 ảnh điểm nhấn hai bên Tranh 2 trên tường hậu (K596 & FLC)
      addP3Photo(0, farInX - rm.side * 0.04, 2.52, -2.55, farFaceRotY, 1.98, 1.24); // K596 Khánh Trắng 1997
      addP3Photo(9, farInX - rm.side * 0.04, 2.52, 2.55, farFaceRotY, 1.98, 1.24);  // FLC khám xét 2022

      // 14 ảnh chuyên án & tổng kết dọc 2 tường Bắc – Nam (7 ảnh mỗi bên: hàng trên 4, hàng dưới 3)
      const northIds = [1, 2, 3, 4, 5, 6, 7];
      const southIds = [8, 10, 11, 12, 13, 14, 15];
      const placeWall7 = (ids, wallZ, rotY) => {
        ids.slice(0, 4).forEach((pid, ci) => {
          addP3Photo(pid, -4.35 + ci * 2.90, 3.55, wallZ, rotY, 2.16, 1.38);
        });
        ids.slice(4, 7).forEach((pid, ci) => {
          addP3Photo(pid, -2.90 + ci * 2.90, 1.72, wallZ, rotY, 2.16, 1.38);
        });
      };
      placeWall7(northIds, -RW / 2 + 0.16, 0);
      placeWall7(southIds, RW / 2 - 0.16, Math.PI);

      // 02 bục trưng bày 2 bộ thẻ đặt đối xứng 2 bên thảm đỏ (thông thoáng lối giữa!)
      [
        { z: 2.38, ry: 0.24, action: 'open-deck-battle', label: 'Mở Bộ 36 Thẻ Chiến công (72 mặt)', img: './assets/images/real-cards/chien-cong/09-front.webp', back: './assets/images/real-cards/chien-cong/19-front.webp', color: PALETTE.red },
        { z: -2.38, ry: -0.24, action: 'open-deck-leader', label: 'Mở Bộ 36 Thẻ Lời chỉ đạo Lãnh đạo', img: './assets/images/real-cards/lanh-dao/14-front.webp', back: './assets/images/real-cards/lanh-dao/01-front.webp', color: PALETTE.navy }
      ].forEach(dk => {
        const dGrp = new THREE.Group();
        dGrp.position.set(1.35, 0, dk.z);
        dGrp.rotation.y = dk.ry;
        grp.add(dGrp);
        const dp = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.96, 1.15), new THREE.MeshStandardMaterial({ color: dk.color, roughness: 0.5 }));
        dp.position.set(0, 0.48, 0);
        dGrp.add(dp);
        const dt = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.06, 1.24), matGoldLight);
        dt.position.set(0, 0.98, 0);
        dGrp.add(dt);
        // Xòe 2 thẻ trưng bày đứng trên bục (tỷ lệ đúng 148:105 landscape!)
        const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.56, 0.79), new THREE.MeshStandardMaterial({ map: loadRealTex(dk.img), roughness: 0.42 }));
        c1.position.set(0, 1.32, -0.10);
        c1.rotation.set(0, 0.22, 0.08);
        dGrp.add(c1);
        const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.52, 0.73), new THREE.MeshStandardMaterial({ map: loadRealTex(dk.back), roughness: 0.42 }));
        c2.position.set(-0.14, 1.28, 0.16);
        c2.rotation.set(0, -0.28, 0.08);
        dGrp.add(c2);
        registerCustomAction(c1, dk.action, dk.label);
        registerCustomAction(c2, dk.action, dk.label);
        registerCustomAction(dp, dk.action, dk.label);
      });
    } else if (rm.id === 'phong-4') {
      // PHÒNG 04 (100 m²): TRANH 3 + BẢNG 3 PHẨM CHẤT + TRỤC 5 MỐC TRỌNG ĐẠI + 14 ẢNH ĐÃ KIỂM DUYỆT ĐÚNG ĐƠN VỊ
      const makeP4QualitiesCanvas = () => {
        const c = document.createElement('canvas');
        c.width = 960; c.height = 600;
        const ctx = c.getContext('2d');
        const g = ctx.createLinearGradient(0, 0, 960, 600);
        g.addColorStop(0, '#0D1F3C'); g.addColorStop(1, '#5D1218');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 960, 600);
        ctx.strokeStyle = '#E5C466'; ctx.lineWidth = 8; ctx.strokeRect(14, 14, 932, 572);
        drawDongSonOnCtx(ctx, 480, 300, 220, 'rgba(229,196,102,0.08)');
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = '#E5C466'; ctx.font = '800 22px "Be Vietnam Pro", Arial, sans-serif';
        ctx.fillText('LỜI CĂN DẶN CỦA BỘ TRƯỞNG TÔ LÂM (30/12/2021)', 480, 68);
        ctx.fillStyle = '#FFFFFF'; ctx.font = '800 34px "Playfair Display", Georgia, serif';
        ctx.fillText('03 PHẨM CHẤT NGƯỜI CÁN BỘ ĐIỀU TRA', 480, 122);
        const cols = [
          { x: 185, bg: '#1E3A8A', t: '“CÁI ĐẦU LẠNH”', s1: 'Tỉnh táo • Khách quan', s2: 'Bản lĩnh vững vàng' },
          { x: 480, bg: '#8B1E24', t: '“TRÁI TIM NÓNG”', s1: 'Trách nhiệm • Nhân văn', s2: 'Tận tụy vì Nhân dân' },
          { x: 775, bg: '#0F4C5C', t: '“HAI BÀN TAY', t2: 'TRONG SẠCH”', s1: 'Liêm chính • Công tâm', s2: 'Thượng tôn pháp luật' }
        ];
        cols.forEach(cl => {
          ctx.fillStyle = cl.bg; ctx.fillRect(cl.x - 130, 195, 260, 310);
          ctx.strokeStyle = '#E5C466'; ctx.lineWidth = 4; ctx.strokeRect(cl.x - 130, 195, 260, 310);
          ctx.fillStyle = '#FDE68A'; ctx.font = '800 24px "Be Vietnam Pro", Arial, sans-serif';
          if (cl.t2) { ctx.fillText(cl.t, cl.x, 265); ctx.fillText(cl.t2, cl.x, 298); }
          else ctx.fillText(cl.t, cl.x, 280);
          ctx.fillStyle = '#FFFFFF'; ctx.font = '600 20px "Be Vietnam Pro", Arial, sans-serif';
          ctx.fillText(cl.s1, cl.x, 385); ctx.fillText(cl.s2, cl.x, 422);
        });
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = maxAniso;
        return t;
      };
      const makeP4TimelineCanvas = () => {
        const c = document.createElement('canvas');
        c.width = 960; c.height = 600;
        const ctx = c.getContext('2d');
        const g = ctx.createLinearGradient(0, 0, 960, 600);
        g.addColorStop(0, '#0B1E38'); g.addColorStop(1, '#0369A1');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 960, 600);
        ctx.strokeStyle = '#E5C466'; ctx.lineWidth = 8; ctx.strokeRect(14, 14, 932, 572);
        drawDongSonOnCtx(ctx, 480, 300, 220, 'rgba(229,196,102,0.08)');
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = '#E5C466'; ctx.font = '800 24px "Be Vietnam Pro", Arial, sans-serif';
        ctx.fillText('TRỤC 05 DẤU MỐC TRỌNG ĐẠI CHƯƠNG 4', 480, 74);
        ctx.strokeStyle = '#E5C466'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(85, 310); ctx.lineTo(875, 310); ctx.stroke();
        const ms = [
          { x: 120, yr: '2016', l1: 'Kỷ niệm 65 năm', l2: 'HCCC hạng Nhất', up: true },
          { x: 300, yr: '30/12/2021', l1: 'Kỷ niệm 70 năm', l2: 'HCCC Nhì & Cờ CP', up: false },
          { x: 480, yr: '02/2025', l1: 'Cất nóc trụ sở', l2: 'mới tại Mỹ Hưng', up: true },
          { x: 660, yr: '14/5/2025', l1: 'INTERPOL lần 8', l2: 'VN – Hàn Quốc', up: false },
          { x: 840, yr: '20/12/2026', l1: '75 năm: HCHCM', l2: '& AH LLVTND', up: true }
        ];
        ms.forEach(m => {
          ctx.fillStyle = '#E5C466'; ctx.beginPath(); ctx.arc(m.x, 310, 14, 0, Math.PI * 2); ctx.fill();
          const dy = m.up ? -92 : 92;
          ctx.fillStyle = '#FDE68A'; ctx.font = '800 22px "Be Vietnam Pro", Arial, sans-serif';
          ctx.fillText(m.yr, m.x, 310 + dy - 18);
          ctx.fillStyle = '#FFFFFF'; ctx.font = '600 18px "Be Vietnam Pro", Arial, sans-serif';
          ctx.fillText(m.l1, m.x, 310 + dy + 12);
          ctx.fillText(m.l2, m.x, 310 + dy + 36);
        });
        ctx.fillStyle = '#E2E8F0'; ctx.font = 'italic 18px "Be Vietnam Pro", Arial, sans-serif';
        ctx.fillText('Tất cả mốc 2016, 2021, 02/2025, 14/5/2025 & 20/12/2026 đã đối chiếu nguồn chính thức.', 480, 540);
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = maxAniso;
        return t;
      };

      // Tường hậu: Tranh 3 ở giữa + 2 bảng đồ họa đối xứng (03 Phẩm chất & Trục 5 mốc)
      const t3Frame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.24, 2.22), matGold);
      t3Frame.position.set(farInX, 2.52, 0);
      grp.add(t3Frame);
      const t3Mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(2.04, 3.06),
        new THREE.MeshBasicMaterial({ map: loadRealTex('./assets/images/vr/tranh-02.webp') })
      );
      t3Mesh.position.set(farInX - rm.side * 0.09, 2.52, 0);
      t3Mesh.rotation.y = farFaceRotY;
      grp.add(t3Mesh);
      registerCustomAction(t3Mesh, 'open-tranh3-web', 'Tranh 3: Mở sách lật thuyết minh 3D (Trang 59)');

      [
        { z: -2.62, tex: makeP4QualitiesCanvas(), lbl: 'Xem Tranh 3 & 03 phẩm chất người cán bộ điều tra' },
        { z: 2.62, tex: makeP4TimelineCanvas(), lbl: 'Xem Trục 5 mốc trọng đại Chương 4' }
      ].forEach(pf => {
        const fr = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.56, 2.40), matGold);
        fr.position.set(farInX, 2.52, pf.z);
        grp.add(fr);
        const pm = new THREE.Mesh(new THREE.PlaneGeometry(2.26, 1.41), new THREE.MeshBasicMaterial({ map: pf.tex }));
        pm.position.set(farInX - rm.side * 0.07, 2.52, pf.z);
        pm.rotation.y = farFaceRotY;
        grp.add(pm);
        registerCustomAction(pm, 'open-tranh3-web', pf.lbl);
      });

      // Helper gắn ảnh tư liệu Chương 4 bấm phóng to + phân loại nguồn/năm
      const addP4Photo = (idx, x, y, z, rotY, w, h) => {
        const it = P4_GALLERY[idx];
        if (!it) return;
        const fr = new THREE.Mesh(new THREE.BoxGeometry(w + 0.11, h + 0.11, 0.06), matGold);
        fr.position.set(x, y, z); fr.rotation.y = rotY; grp.add(fr);
        const pm = new THREE.Mesh(
          new THREE.PlaneGeometry(w, h),
          new THREE.MeshBasicMaterial({ map: loadRealTex(it.src) })
        );
        pm.position.set(x + Math.sin(rotY) * 0.04, y, z + Math.cos(rotY) * 0.04);
        pm.rotation.y = rotY;
        grp.add(pm);
        registerCustomAction(pm, `open-p4:${idx}`, `${it.group} — ${it.title}`);
      };

      // 14 ảnh chính thống dọc 2 tường Bắc – Nam (7 ảnh mỗi bên: hàng trên 4, hàng dưới 3)
      const p4North = [0, 1, 2, 3, 4, 5, 6];
      const p4South = [7, 8, 9, 10, 11, 12, 13];
      const placeP4Wall = (ids, wallZ, rotY) => {
        ids.slice(0, 4).forEach((pid, ci) => addP4Photo(pid, 4.35 - ci * 2.90, 3.55, wallZ, rotY, 2.16, 1.38));
        ids.slice(4, 7).forEach((pid, ci) => addP4Photo(pid, 2.90 - ci * 2.90, 1.72, wallZ, rotY, 2.16, 1.38));
      };
      placeP4Wall(p4North, -RW / 2 + 0.16, 0);
      placeP4Wall(p4South, RW / 2 - 0.16, Math.PI);

      // 02 bục đối xứng 2 bên thảm đỏ (thông thoáng lối giữa!)
      const p4Left = new THREE.Group();
      p4Left.position.set(-1.35, 0, -2.35);
      p4Left.rotation.y = -Math.PI / 2 + 0.24;
      grp.add(p4Left);
      const tPed = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.96, 0.80), matNavy);
      tPed.position.set(0, 0.48, 0);
      p4Left.add(tPed);
      const tSign = new THREE.Mesh(
        new THREE.PlaneGeometry(1.18, 0.73),
        new THREE.MeshBasicMaterial({ map: makeActionPosterCanvas('ĐỀ ÁN CHUYỂN ĐỔI SỐ', 'QĐ 422 & 2323/QĐ-TTg', 'CSDL hết 06/2027 • Toàn quốc hết 2027', '#0F172A', '#0369A1') })
      );
      tSign.position.set(0, 1.36, 0.04);
      p4Left.add(tSign);
      registerInteractive(tSign, exObj);
      registerInteractive(tPed, exObj);

      const p4Right = new THREE.Group();
      p4Right.position.set(-1.35, 0, 2.35);
      p4Right.rotation.y = -Math.PI / 2 - 0.24;
      grp.add(p4Right);
      const sPed = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.96, 0.80), matCrimson);
      sPed.position.set(0, 0.48, 0);
      p4Right.add(sPed);
      const sSign = new THREE.Mesh(
        new THREE.PlaneGeometry(1.18, 0.73),
        new THREE.MeshBasicMaterial({ map: makeActionPosterCanvas('THUYẾT MINH TRANH 3', 'Tầm nhìn 2030', 'Lật sách 3D & nghe audio page-59.mp3', '#661217', '#102340') })
      );
      sSign.position.set(0, 1.36, 0.04);
      p4Right.add(sSign);
      registerCustomAction(sSign, 'open-tranh3-web', 'Tranh 3: Mở sách lật thuyết minh 3D (Trang 59)');
      registerCustomAction(sPed, 'open-tranh3-web', 'Tranh 3: Mở sách lật thuyết minh 3D (Trang 59)');
    } else if (rm.id === 'phong-5') {
      // PHÒNG 05: TRẢI NGHIỆM SỐ – KẾT NỐI TRI THỨC WEB – HỘP MICA CÂU HỎI
      const infoPosterFrame = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.06, 2.08), matGold);
      infoPosterFrame.position.set(farInX, 2.45, 0);
      grp.add(infoPosterFrame);
      const infoPoster = new THREE.Mesh(
        new THREE.PlaneGeometry(1.90, 2.86),
        new THREE.MeshBasicMaterial({ map: loadRealTex('./assets/images/vr/infor-dong-chay.webp') })
      );
      infoPoster.position.set(farInX - rm.side * 0.08, 2.45, 0);
      infoPoster.rotation.y = farFaceRotY;
      grp.add(infoPoster);
      registerCustomAction(infoPoster, 'open-tranh1-web', 'Infographic 75 năm: Mở sách thuyết minh 3D (Trang 57)');

      // HỘP MICA TRONG SUỐT ĐỰNG CÂU HỎI TRẮC NGHIỆM Ở TRUNG TÂM PHÒNG 05
      const micaPed = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.94, 1.05), matCrimson);
      micaPed.position.set(-0.35, 0.47, 0);
      grp.add(micaPed);
      const micaRim = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.05, 1.12), matGoldLight);
      micaRim.position.set(-0.35, 0.96, 0);
      grp.add(micaRim);

      const micaBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.84, 0.72, 0.84),
        new THREE.MeshPhysicalMaterial({ color: '#E0F2FE', transparent: true, opacity: 0.18, roughness: 0.06, metalness: 0.1, depthWrite: false })
      );
      micaBox.position.set(-0.35, 1.34, 0);
      grp.add(micaBox);
      // Viền khung vàng sắc nét cho hộp mica
      const micaWire = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(0.84, 0.72, 0.84)),
        new THREE.LineBasicMaterial({ color: '#E5C466' })
      );
      micaWire.position.copy(micaBox.position);
      grp.add(micaWire);
      // Thẻ câu hỏi vàng nổi bên trong hộp mica
      const qCard = new THREE.Mesh(
        new THREE.PlaneGeometry(0.56, 0.38),
        new THREE.MeshBasicMaterial({ map: makeActionPosterCanvas('HỘP MICA', '10 CÂU HỎI', 'Chạm để trả lời trắc nghiệm!', '#8B1E24', '#1B365D'), side: THREE.DoubleSide })
      );
      qCard.position.set(-0.35, 1.34, 0);
      qCard.rotation.y = farFaceRotY;
      grp.add(qCard);
      registerCustomAction(micaBox, 'open-quiz', 'Mở Hộp mica – 10 câu hỏi trắc nghiệm 75 năm');
      registerCustomAction(qCard, 'open-quiz', 'Mở Hộp mica – 10 câu hỏi trắc nghiệm 75 năm');

      // Kiosk kết nối Web & AI bên cạnh
      [
        { z: -1.65, action: 'open-web', badge: 'KẾT NỐI WEB', title: 'Web Tư liệu', sub: 'Mở bảng nổi ngay trong VR', c1: '#102340', c2: '#0369A1' },
        { z: 1.65, action: 'open-ai', badge: 'HỎI ĐÁP AI', title: 'Đại úy Hiền Anh', sub: 'Số hiệu 506-914 • Bảng nổi VR', c1: '#661217', c2: '#1B365D' }
      ].forEach(kk => {
        const kBody = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.3, 0.92), matNavy);
        kBody.position.set(0.7, 0.65, kk.z);
        grp.add(kBody);
        const kScr = new THREE.Mesh(
          new THREE.PlaneGeometry(0.86, 0.56),
          new THREE.MeshBasicMaterial({ map: makeActionPosterCanvas(kk.badge, kk.title, kk.sub, kk.c1, kk.c2) })
        );
        kScr.position.set(0.49, 1.48, kk.z);
        kScr.rotation.y = farFaceRotY;
        grp.add(kScr);
        registerCustomAction(kScr, kk.action, kk.title);
      });

      // 8 ảnh Chương 5 (C5-01..C5-04: Sáu điều Bác dạy, Chuyển đổi số, Phòng ngừa) dọc 2 vách dài
      P5_GALLERY.forEach((it, idx) => {
        const isNorth = idx < 4;
        const col = idx % 4;
        const px = -3.45 + col * 2.30;
        const pz = isNorth ? -RW / 2 + 0.16 : RW / 2 - 0.16;
        const ry = isNorth ? 0 : Math.PI;
        const fr = new THREE.Mesh(new THREE.BoxGeometry(2.06, 1.46, 0.06), matGold);
        fr.position.set(px, 2.65, pz); fr.rotation.y = ry; grp.add(fr);
        const pm = new THREE.Mesh(new THREE.PlaneGeometry(1.94, 1.34), new THREE.MeshBasicMaterial({ map: loadRealTex(it.src) }));
        pm.position.set(px, 2.65, pz + (isNorth ? 0.04 : -0.04)); pm.rotation.y = ry; grp.add(pm);
        registerCustomAction(pm, `open-p5:${idx}`, `${it.group} — ${it.title}`);
      });
    } else if (rm.id === 'phong-6') {
      // PHÒNG 06 (100 m²): CHƯƠNG 6 – TIẾP NỐI TRUYỀN THỐNG, HƯỚNG ĐẾN TƯƠNG LAI (17 ẢNH CHÍNH THỨC HVCSND & ĐH CSND + BỤC THUYẾT MINH CHƯƠNG 6)
      const hvSign = new THREE.Mesh(
        new THREE.PlaneGeometry(3.26, 2.04),
        new THREE.MeshBasicMaterial({ map: makeActionPosterCanvas('CHƯƠNG 6 • TẦM NHÌN 2030', '04 PHẨM CHẤT THẾ HỆ MỚI', 'Bản lĩnh chính trị • Thể lực tinh nhuệ • Trí tuệ sắc bén • Làm chủ công nghệ', '#102340', '#8B1E24') })
      );
      hvSign.position.set(farInX - rm.side * 0.09, 2.55, 0);
      hvSign.rotation.y = farFaceRotY;
      grp.add(hvSign);
      const hvRim = new THREE.Mesh(new THREE.BoxGeometry(0.10, 2.18, 3.42), matGold);
      hvRim.position.set(farInX, 2.55, 0);
      grp.add(hvRim);
      registerCustomAction(hvSign, 'open-script-6', 'Đọc & nghe Thuyết minh Chương 6 (Tầm nhìn 2030)');

      const addP6Photo = (idx, x, y, z, rotY, w, h) => {
        const it = P6_GALLERY[idx];
        if (!it) return;
        const fr = new THREE.Mesh(new THREE.BoxGeometry(w + 0.11, h + 0.11, 0.06), matGold);
        fr.position.set(x, y, z); fr.rotation.y = rotY; grp.add(fr);
        const pm = new THREE.Mesh(
          new THREE.PlaneGeometry(w, h),
          new THREE.MeshBasicMaterial({ map: loadRealTex(it.src) })
        );
        pm.position.set(x + Math.sin(rotY) * 0.04, y, z + Math.cos(rotY) * 0.04);
        pm.rotation.y = rotY;
        grp.add(pm);
        registerCustomAction(pm, `open-p6:${idx}`, `${it.group} — ${it.title}`);
      };

      // 2 ảnh điểm nhấn hai bên bảng 04 phẩm chất trên tường hậu (Chào mừng 75 năm & Olympic Điều tra V)
      addP6Photo(11, farInX - rm.side * 0.04, 2.55, -2.82, farFaceRotY, 1.92, 1.28);
      addP6Photo(16, farInX - rm.side * 0.04, 2.55, 2.82, farFaceRotY, 1.92, 1.28);

      // Tường Bắc: 8 ảnh đầu (2 hàng × 4 cột)
      for (let i = 0; i < 8; i++) {
        const col = i % 4;
        const row = Math.floor(i / 4);
        addP6Photo(i, -4.35 + col * 2.90, row === 0 ? 3.55 : 1.72, -RW / 2 + 0.16, 0, 2.16, 1.38);
      }

      // Tường Nam: 7 ảnh mới (hàng trên 4, hàng dưới 3 cân đối)
      const p6South = [8, 9, 10, 12, 13, 14, 15];
      p6South.slice(0, 4).forEach((pid, ci) => addP6Photo(pid, -4.35 + ci * 2.90, 3.55, RW / 2 - 0.16, Math.PI, 2.16, 1.38));
      p6South.slice(4, 7).forEach((pid, ci) => addP6Photo(pid, -2.90 + ci * 2.90, 1.72, RW / 2 - 0.16, Math.PI, 2.16, 1.38));

      // Bục Thuyết minh Chương 6 (trái thảm đỏ) đối xứng Standee nữ CS (phải thảm đỏ)
      const ch6Grp = new THREE.Group();
      ch6Grp.position.set(-1.65, 0, -2.28);
      ch6Grp.rotation.y = -Math.PI / 2 + 0.24;
      grp.add(ch6Grp);
      const ch6Ped = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.96, 0.80), matNavy);
      ch6Ped.position.set(0, 0.48, 0);
      ch6Grp.add(ch6Ped);
      const ch6Rim = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.05, 0.88), matGoldLight);
      ch6Rim.position.set(0, 0.98, 0);
      ch6Grp.add(ch6Rim);
      const ch6Plaque = new THREE.Mesh(
        new THREE.PlaneGeometry(1.18, 0.74),
        new THREE.MeshBasicMaterial({ map: makeActionPosterCanvas('THUYẾT MINH CHƯƠNG 6', 'Tiếp nối & Tương lai', 'Chạm để mở sách lật 3D (Tầm nhìn 2030)', '#661217', '#102340') })
      );
      ch6Plaque.position.set(0, 1.40, 0.04);
      ch6Grp.add(ch6Plaque);
      registerCustomAction(ch6Ped, 'open-script-6', 'Đọc & nghe Thuyết minh Chương 6 (Tầm nhìn 2030)');
      registerCustomAction(ch6Plaque, 'open-script-6', 'Đọc & nghe Thuyết minh Chương 6 (Tầm nhìn 2030)');

      // Standee nữ CS 1m55 trưng bày đối xứng bên phải thảm đỏ
      const miniNu = new THREE.Mesh(
        new THREE.PlaneGeometry(0.95, 1.82),
        new THREE.MeshBasicMaterial({ map: loadRealTex('./assets/images/vr/standee-nu-cs.webp'), transparent: true, alphaTest: 0.2, side: THREE.DoubleSide })
      );
      miniNu.position.set(-1.65, 0.96, 2.28);
      miniNu.rotation.y = farFaceRotY - 0.22;
      grp.add(miniNu);
      registerInteractive(miniNu, exObj);
    }
  });

  // -------------------- ĐẠO CỤ CHIỀU SÂU (GHẾ BĂNG & CHẬU CÂY LOW-POLY) --------------------
  function addBench(x, z, rotY) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.14, 0.62), matWood);
    seat.position.y = 0.48;
    g.add(seat);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.06, 0.54), matNavy);
    pad.position.y = 0.57;
    g.add(pad);
    [-0.8, 0.8].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.44, 0.5), matGold);
      leg.position.set(lx, 0.22, 0);
      g.add(leg);
    });
    scene.add(g);
  }
  addBench(-5.2, 10.6, 0);
  addBench(5.2, 10.6, 0);

  function addPlant(x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.28, 0.56, 12), matNavy);
    pot.position.y = 0.28;
    g.add(pot);
    const potRim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.03, 8, 20), matGold);
    potRim.rotation.x = Math.PI / 2;
    potRim.position.y = 0.56;
    g.add(potRim);
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 12), matWood);
    soil.position.y = 0.54;
    g.add(soil);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.065, 0.72, 8), matWood);
    trunk.position.y = 0.88;
    g.add(trunk);
    const leafMat1 = new THREE.MeshStandardMaterial({ color: '#2F5E38', roughness: 0.78 });
    const leafMat2 = new THREE.MeshStandardMaterial({ color: '#3E7A48', roughness: 0.78 });
    const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), leafMat1);
    c1.position.set(0, 1.38, 0);
    g.add(c1);
    const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), leafMat2);
    c2.position.set(0.22, 1.56, 0.14);
    g.add(c2);
    const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 0), leafMat2);
    c3.position.set(-0.2, 1.52, -0.15);
    g.add(c3);
    scene.add(g);
  }
  addPlant(-8.7, 11.7);
  addPlant(8.7, 11.7);
  addPlant(-8.7, -11.7);
  addPlant(8.7, -11.7);

  // -------------------- ĐIỂM TELEPORT, LỘ TRÌNH THUYẾT MINH & GÓC QUAY ĐỒNG BỘ --------------------
  const VIEWPOINTS = {
    gate: { x: 0, z: 25.8, lookAt: { x: 0, y: 4.5, z: 13.5 }, label: 'Cổng chào Bảo tàng' },
    lobby: { x: 0, z: 9.2, lookAt: { x: 0, y: 1.78, z: -0.45 }, label: 'Sảnh trung tâm – Mô hình 75 năm' },
    'phong-1': { x: -10.8, z: 8.5, lookAt: { x: -21.3, y: 2.55, z: 8.5 }, label: 'Phòng 01: Cội nguồn lịch sử (92 m²)' },
    'phong-2': { x: -10.9, z: 0.0, lookAt: { x: -22.3, y: 2.35, z: 0.0 }, label: 'Phòng 02: Hành trình 75 năm (100 m²)' },
    'phong-3': { x: -10.9, z: -8.5, lookAt: { x: -22.3, y: 2.35, z: -8.5 }, label: 'Phòng 03: Bản lĩnh – Chiến công (100 m²)' },
    'phong-4': { x: 10.9, z: -8.5, lookAt: { x: 22.3, y: 2.38, z: -8.5 }, label: 'Phòng 04: Dấu ấn & Chuyển đổi số (100 m²)' },
    'phong-5': { x: 10.9, z: 0.0, lookAt: { x: 20.1, y: 1.92, z: 0.0 }, label: 'Phòng 05: Trải nghiệm số – Kết nối tri thức (84 m²)' },
    'phong-6': { x: 10.9, z: 8.5, lookAt: { x: 22.3, y: 2.35, z: 8.5 }, label: 'Phòng 06: Tiếp nối truyền thống – Tầm nhìn 2030 (100 m²)' }
  };

  const GUIDED_STEPS = [
    {
      id: 'gate',
      title: 'Cổng chào Bảo tàng 75 năm',
      desc: 'Lấy cảm hứng từ kiến trúc trang trọng của trụ sở Bộ Công an, chào mừng bạn bước vào hành trình 75 năm lực lượng Văn phòng Cơ quan CSĐT (31/12/1951 – 31/12/2026) kèm 02 audio thuyết minh.',
      narration: 'Kính mời các đồng chí đến với Bảo tàng Lịch sử 75 năm Văn phòng Cơ quan Cảnh sát điều tra, chặng đường từ ngày 31 tháng 12 năm 1951 đến ngày 31 tháng 12 năm 2026. Cổng chào được thiết kế trang trọng, lấy cảm hứng từ đường nét kiến trúc trụ sở Bộ Công an, mở ra không gian trưng bày lịch sử, nơi lưu giữ và tôn vinh những dấu ấn vẻ vang của lực lượng qua 75 năm xây dựng, chiến đấu và trưởng thành.',
      shots: [
        {
          label: 'Toàn cảnh cổng chào',
          x: 0, z: 25.8, lookAt: { x: 0, y: 4.5, z: 13.5 }, duration: 1.4, hold: 23.8,
          audioUrl: './assets/audio/cong-chao-goc-1.mp3',
          narration: 'Kính mời các đồng chí đến với Bảo tàng Lịch sử 75 năm Văn phòng Cơ quan Cảnh sát điều tra, chặng đường từ ngày 31 tháng 12 năm 1951 đến ngày 31 tháng 12 năm 2026. Cổng chào được thiết kế trang trọng, lấy cảm hứng từ đường nét kiến trúc trụ sở Bộ Công an, mở ra không gian trưng bày lịch sử, nơi lưu giữ và tôn vinh những dấu ấn vẻ vang của lực lượng qua 75 năm xây dựng, chiến đấu và trưởng thành.'
        },
        {
          label: 'Tiến vào sảnh trung tâm',
          x: 0, z: 18.2, lookAt: { x: 0, y: 2.6, z: 12.2 }, duration: 2.2, hold: 23.8,
          audioUrl: './assets/audio/cong-chao-goc-2.mp3',
          narration: 'Phía trước các đồng chí là Sảnh trung tâm, nơi khái quát hành trình 75 năm và kết nối sáu không gian trưng bày chuyên đề. Tại đây, mỗi hình ảnh, tư liệu và hiện vật đều góp phần tái hiện những chặng đường lịch sử, những chiến công tiêu biểu cùng sự cống hiến thầm lặng của các thế hệ cán bộ, chiến sĩ. Xin kính mời các đồng chí cùng bước vào bên trong, bắt đầu hành trình khám phá truyền thống vẻ vang của lực lượng Văn phòng Cơ quan Cảnh sát điều tra!'
        }
      ]
    },
    {
      id: 'lobby',
      title: 'Sảnh trung tâm – Không gian trưng bày 1:1',
      desc: 'Giữa sảnh là mô hình lục giác 75 năm, 04 giá tranh infographic gắn sách lật thuyết minh 3D, standee 75 năm, Đại úy Nguyễn Phan Hiền Anh và bàn trưng bày sách ảnh kèm 03 audio thuyết minh theo góc quay.',
      narration: 'Kính mời các đồng chí đến với Sảnh trung tâm – không gian trưng bày khái quát hành trình 75 năm xây dựng và trưởng thành của lực lượng Văn phòng Cơ quan Cảnh sát điều tra. Nổi bật tại vị trí trung tâm là mô hình lục giác kỷ niệm 75 năm, với cụm năm cánh đỏ vàng cùng hình ảnh bốn huân chương cao quý. Đây là điểm nhấn biểu trưng cho truyền thống vẻ vang, những đóng góp và thành tích đáng tự hào của các thế hệ cán bộ, chiến sĩ trong suốt chặng đường lịch sử.',
      shots: [
        {
          label: 'Toàn cảnh mô hình 75 năm',
          x: 0, z: 9.2, lookAt: { x: 0, y: 1.78, z: -0.45 }, duration: 1.6, hold: 23.8,
          audioUrl: './assets/audio/sanh-goc-1.mp3',
          narration: 'Kính mời các đồng chí đến với Sảnh trung tâm – không gian trưng bày khái quát hành trình 75 năm xây dựng và trưởng thành của lực lượng Văn phòng Cơ quan Cảnh sát điều tra. Nổi bật tại vị trí trung tâm là mô hình lục giác kỷ niệm 75 năm, với cụm năm cánh đỏ vàng cùng hình ảnh bốn huân chương cao quý. Đây là điểm nhấn biểu trưng cho truyền thống vẻ vang, những đóng góp và thành tích đáng tự hào của các thế hệ cán bộ, chiến sĩ trong suốt chặng đường lịch sử.'
        },
        {
          label: 'Cụm giá tranh & standee trái',
          x: -2.4, z: 6.6, lookAt: { x: -2.7, y: 1.62, z: -1.4 }, duration: 2.0, hold: 16.8,
          audioUrl: './assets/audio/sanh-goc-2.mp3',
          narration: 'Bao quanh mô hình trung tâm là hệ thống bốn bức tranh infographic, khái quát những nội dung và dấu mốc quan trọng trong lịch sử hình thành, xây dựng và phát triển của lực lượng. Mỗi bức tranh là một lát cắt tư liệu, giúp các đồng chí có cái nhìn tổng quan về truyền thống, tổ chức và những thành tựu nổi bật qua từng thời kỳ. Bên cạnh đó, hình ảnh trưng bày về truyền thống lực lượng góp phần kết nối các giá trị lịch sử với nhiệm vụ công tác trong giai đoạn hiện nay.'
        },
        {
          label: 'Standee Đại úy & bàn sách ảnh',
          x: 2.6, z: 6.6, lookAt: { x: 3.1, y: 1.55, z: -0.2 }, duration: 2.0, hold: 27.8,
          audioUrl: './assets/audio/sanh-goc-3.mp3',
          narration: 'Tiếp nối không gian trưng bày là hình ảnh Trợ lý ảo AI Đại úy Nguyễn Phan Hiền Anh, cùng bàn trưng bày sách ảnh biên niên ghi lại những dấu ấn tiêu biểu trong hành trình 75 năm. Thông qua hệ thống tư liệu và hình ảnh, các đồng chí có thể hiểu rõ hơn về chặng đường đã qua, những thành tích đáng tự hào và sự tiếp nối truyền thống của các thế hệ cán bộ, chiến sĩ. Từ không gian trung tâm này, hành trình tham quan sẽ đưa các đồng chí đến với những phòng chuyên đề, khám phá sâu hơn từng giai đoạn lịch sử của lực lượng.'
        }
      ]
    },
    {
      id: 'phong-1',
      title: 'Phòng 01: Cội nguồn lịch sử (1945 – 1979)',
      desc: 'Từ Cách mạng Tháng Tám, ba tổ chức tiền thân, dấu mốc Phòng Chấp pháp 31/12/1951 đến 22 ảnh tư liệu quý, bục thuyết minh Chương 1 và màn hình phim CAND kèm 03 audio thuyết minh theo góc quay.',
      narration: 'Kính mời các đồng chí đến với Phòng số 1: Cội nguồn lịch sử – Những dấu mốc đầu tiên. Đây là không gian mở đầu hành trình tìm hiểu lịch sử 75 năm xây dựng và trưởng thành của lực lượng Văn phòng Cơ quan Cảnh sát điều tra, từ những ngày đầu của chính quyền cách mạng đến quá trình hình thành tổ chức điều tra trong Công an nhân dân.',
      shots: [
        {
          label: 'Toàn cảnh & màn hình phim tư liệu',
          x: -10.8, z: 8.5, lookAt: { x: -21.3, y: 2.55, z: 8.5 }, duration: 1.5, hold: 18.8,
          audioUrl: './assets/audio/p1-goc-1.mp3',
          narration: 'Kính mời các đồng chí đến với Phòng số 1: Cội nguồn lịch sử – Những dấu mốc đầu tiên. Đây là không gian mở đầu hành trình tìm hiểu lịch sử 75 năm xây dựng và trưởng thành của lực lượng Văn phòng Cơ quan Cảnh sát điều tra, từ những ngày đầu của chính quyền cách mạng đến quá trình hình thành tổ chức điều tra trong Công an nhân dân.'
        },
        {
          label: 'Bục thuyết minh Chương 1 (1945–1951)',
          x: -11.4, z: 6.2, lookAt: { x: -13.6, y: 1.45, z: 6.55 }, duration: 2.0, hold: 24.8,
          audioUrl: './assets/audio/p1-goc-2.mp3',
          narration: 'Sau thắng lợi của Cách mạng tháng Tám năm 1945, các tổ chức Công an cách mạng lần lượt được hình thành, trong đó có Sở Liêm phóng, Sở Trinh sát và Quốc gia Tự vệ cuộc. Đây chính là những tổ chức tiền thân, đặt nền móng cho quá trình xây dựng lực lượng Công an nhân dân. Một dấu mốc đặc biệt quan trọng là ngày 31 tháng 12 năm 1951, khi Phòng Chấp pháp được thành lập, đánh dấu bước phát triển trong tổ chức và hoạt động điều tra của lực lượng.'
        },
        {
          label: 'Dãy 22 ảnh tư liệu lịch sử (1945–1979)',
          x: -15.6, z: 6.6, lookAt: { x: -16.8, y: 2.4, z: 12.2 }, duration: 2.2, hold: 23.8,
          audioUrl: './assets/audio/p1-goc-3.mp3',
          narration: 'Dọc theo không gian trưng bày là 22 bức ảnh tư liệu quý, tái hiện những sự kiện, hoạt động và dấu ấn tiêu biểu từ năm 1945 đến năm 1979. Mỗi hình ảnh là một lát cắt lịch sử, phản ánh tinh thần kiên trung, mưu trí, dũng cảm của các thế hệ cán bộ Công an trong sự nghiệp bảo vệ chính quyền cách mạng, giữ gìn an ninh, trật tự và đấu tranh phòng, chống tội phạm. Những dấu ấn từ buổi đầu ấy đã đặt nền móng vững chắc cho hành trình 75 năm vẻ vang của lực lượng Văn phòng Cơ quan Cảnh sát điều tra.'
        }
      ]
    },
    {
      id: 'phong-2',
      title: 'Phòng 02: Hành trình 75 năm – Dòng chảy tổ chức',
      desc: 'Tranh 1 và bục Sách ảnh 56 trang đặt đối xứng hai bên thảm đỏ, dẫn tới Sơ đồ tổ chức 3 cấp 1992, trục pháp lý 1988–2015 và 22 ảnh tư liệu kèm 03 audio thuyết minh theo góc quay.',
      narration: 'Kính mời các đồng chí đến với Phòng số 2: Hành trình 75 năm – Dòng chảy tổ chức. Không gian này tái hiện quá trình xây dựng, kiện toàn và phát triển của lực lượng qua từng giai đoạn lịch sử, gắn liền với yêu cầu nhiệm vụ bảo đảm an ninh, trật tự và đấu tranh phòng, chống tội phạm.',
      shots: [
        {
          label: 'Toàn cảnh thảm đỏ & Sơ đồ 1992',
          x: -10.9, z: 0.0, lookAt: { x: -22.3, y: 2.35, z: 0.0 }, duration: 1.5, hold: 15.8,
          audioUrl: './assets/audio/p2-goc-1.mp3',
          narration: 'Kính mời các đồng chí đến với Phòng số 2: Hành trình 75 năm – Dòng chảy tổ chức. Không gian này tái hiện quá trình xây dựng, kiện toàn và phát triển của lực lượng qua từng giai đoạn lịch sử, gắn liền với yêu cầu nhiệm vụ bảo đảm an ninh, trật tự và đấu tranh phòng, chống tội phạm.'
        },
        {
          label: 'Tranh 1 – Dòng chảy tổ chức',
          x: -12.3, z: 0.4, lookAt: { x: -14.7, y: 1.8, z: 2.46 }, duration: 1.9, hold: 17.8,
          audioUrl: './assets/audio/p2-goc-2.mp3',
          narration: 'Điểm nhấn tại đây là Tranh số 1 – Dòng chảy tổ chức qua các thời kỳ, khái quát những dấu mốc quan trọng trong quá trình hình thành và phát triển của lực lượng. Qua từng giai đoạn, tổ chức bộ máy không ngừng được kiện toàn, chức năng và nhiệm vụ ngày càng hoàn thiện, đáp ứng yêu cầu công tác điều tra trong tình hình mới.'
        },
        {
          label: 'Sách ảnh 56 trang & trục pháp lý',
          x: -12.3, z: -0.4, lookAt: { x: -14.7, y: 1.15, z: -2.46 }, duration: 1.9, hold: 29.8,
          audioUrl: './assets/audio/p2-goc-3.mp3',
          narration: 'Bên cạnh đó, cuốn Sách ảnh 56 trang lưu giữ những hình ảnh, tư liệu tiêu biểu về chặng đường 75 năm xây dựng và trưởng thành. Phía tường hậu là sơ đồ tổ chức ba cấp Cục – Phòng – Đội năm 1992 cùng hệ thống dấu mốc pháp lý, từ Bộ luật Tố tụng hình sự năm 1988 đến Luật Tổ chức cơ quan điều tra hình sự năm 2015. Tất cả đã góp phần khắc họa một hành trình liên tục đổi mới, kiện toàn và phát triển, tạo nền tảng để lực lượng hoàn thành tốt nhiệm vụ được giao.'
        }
      ]
    },
    {
      id: 'phong-3',
      title: 'Phòng 03: Bản lĩnh – Chiến công – Cống hiến',
      desc: 'Trưng bày Tranh 2, hai bục 72 cặp thẻ hai mặt đối xứng hai bên thảm đỏ cùng 16 ảnh tư liệu chuyên án lớn kèm 03 audio thuyết minh theo góc quay.',
      narration: 'Kính mời các đồng chí đến với Phòng số 3: Bản lĩnh – Chiến công – Cống hiến. Đây là không gian tôn vinh những chiến công, thành tích tiêu biểu và dấu ấn cống hiến của lực lượng Văn phòng Cơ quan Cảnh sát điều tra trong suốt chặng đường xây dựng và trưởng thành.',
      shots: [
        {
          label: 'Toàn cảnh Tranh 2 & hai bục trưng bày',
          x: -10.9, z: -8.5, lookAt: { x: -22.3, y: 2.35, z: -8.5 }, duration: 1.5, hold: 13.8,
          audioUrl: './assets/audio/p3-goc-1.mp3',
          narration: 'Kính mời các đồng chí đến với Phòng số 3: Bản lĩnh – Chiến công – Cống hiến. Đây là không gian tôn vinh những chiến công, thành tích tiêu biểu và dấu ấn cống hiến của lực lượng Văn phòng Cơ quan Cảnh sát điều tra trong suốt chặng đường xây dựng và trưởng thành.'
        },
        {
          label: 'Bục trưng bày 72 cặp thẻ hai mặt',
          x: -12.3, z: -8.1, lookAt: { x: -14.9, y: 1.25, z: -6.12 }, duration: 1.9, hold: 16.8,
          audioUrl: './assets/audio/p3-goc-2.mp3',
          narration: 'Điểm nhấn tại hai bên thảm đỏ là hệ thống 72 cặp thẻ trưng bày hai mặt, gồm 36 thẻ ghi nhận những chiến công tiêu biểu và 36 thẻ thể hiện sự quan tâm, chỉ đạo sâu sát của lãnh đạo Bộ Công an. Mỗi thẻ là một dấu ấn, góp phần tái hiện hành trình phấn đấu và trưởng thành của lực lượng.'
        },
        {
          label: 'Tranh 2 & 16 ảnh chuyên án tiêu biểu',
          x: -16.8, z: -8.5, lookAt: { x: -22.3, y: 2.45, z: -8.5 }, duration: 2.0, hold: 20.8,
          audioUrl: './assets/audio/p3-goc-3.mp3',
          narration: 'Trên các mảng tường là 16 bức ảnh tư liệu về những chuyên án, vụ án tiêu biểu như K596, Z501, PMU18, PVN – PVC, FLC và các vụ án hàng giả năm 2025. Tất cả cùng hội tụ trong Tranh số 2, khắc họa tinh thần bản lĩnh, kiên quyết, mưu trí và trách nhiệm của người chiến sĩ điều tra.'
        }
      ]
    },
    {
      id: 'phong-4',
      title: 'Phòng 04: Dấu ấn trọng đại – Chuyển đổi số 2030',
      desc: 'Không gian 100 m² quy tụ Tranh 3, bảng 03 Phẩm chất người cán bộ điều tra, trục 05 mốc trọng đại (2016–2026) và 14 ảnh chính thống kèm 03 audio thuyết minh theo góc quay.',
      narration: 'Kính mời các đồng chí đến với Phòng số 4: Dấu ấn trọng đại – Chuyển đổi số 2030. Không gian này tái hiện những sự kiện, dấu mốc tiêu biểu trong quá trình xây dựng và phát triển của lực lượng Văn phòng Cơ quan Cảnh sát điều tra.',
      shots: [
        {
          label: 'Toàn cảnh Tranh 3 & hai bục trưng bày',
          x: 10.9, z: -8.5, lookAt: { x: 22.3, y: 2.38, z: -8.5 }, duration: 1.5, hold: 12.8,
          audioUrl: './assets/audio/p4-goc-1.mp3',
          narration: 'Kính mời các đồng chí đến với Phòng số 4: Dấu ấn trọng đại – Chuyển đổi số 2030. Không gian này tái hiện những sự kiện, dấu mốc tiêu biểu trong quá trình xây dựng và phát triển của lực lượng Văn phòng Cơ quan Cảnh sát điều tra.'
        },
        {
          label: 'Bảng Ba phẩm chất & Tranh số 3',
          x: 16.6, z: -9.3, lookAt: { x: 22.3, y: 2.5, z: -9.8 }, duration: 1.9, hold: 13.8,
          audioUrl: './assets/audio/p4-goc-2.mp3',
          narration: 'Điểm nhấn tại trung tâm là Tranh số 3, cùng bảng khắc ghi ba phẩm chất của người cán bộ điều tra: Cái đầu lạnh, Trái tim nóng, Hai bàn tay trong sạch – thể hiện bản lĩnh, trách nhiệm và sự liêm chính trong thực thi nhiệm vụ.'
        },
        {
          label: 'Trục 5 dấu mốc & ảnh tư liệu',
          x: 16.6, z: -7.6, lookAt: { x: 22.3, y: 2.5, z: -6.4 }, duration: 2.0, hold: 24.8,
          audioUrl: './assets/audio/p4-goc-3.mp3',
          narration: 'Dọc không gian trưng bày là năm dấu mốc trọng đại, từ lễ kỷ niệm 65 năm, 70 năm Ngày truyền thống, sự kiện cất nóc trụ sở mới tại Mỹ Hưng, Hội nghị INTERPOL song phương Việt Nam – Hàn Quốc lần thứ 8, đến lễ kỷ niệm 75 năm và đón nhận những phần thưởng cao quý. Những dấu ấn ấy khẳng định chặng đường phát triển vẻ vang, đồng thời mở ra tầm nhìn đổi mới, chuyển đổi số và xây dựng lực lượng ngày càng chính quy, tinh nhuệ, hiện đại.'
        }
      ]
    },
    {
      id: 'phong-5',
      title: 'Phòng 05: Trải nghiệm số – Kết nối tri thức',
      desc: 'Điểm dừng tương tác với Hộp mica 10 câu hỏi trắc nghiệm, 02 bảng nổi VR kết nối Web Tư liệu & Trợ lý ảo AI Đại úy Hiền Anh (506-914) cùng 08 ảnh tư liệu Chương 5.',
      narration: 'Kính mời các đồng chí đến với Phòng số 5: Trải nghiệm số – Kết nối tri thức. Đây là không gian ứng dụng công nghệ hiện đại nhằm đổi mới phương thức tìm hiểu lịch sử và giáo dục truyền thống của lực lượng Văn phòng Cơ quan Cảnh sát điều tra.',
      shots: [
        {
          label: 'Toàn cảnh hộp mica & hai trạm kết nối',
          x: 10.9, z: 0.0, lookAt: { x: 20.1, y: 1.92, z: 0.0 }, duration: 1.5, hold: 11.8,
          audioUrl: './assets/audio/p5-goc-1.mp3',
          narration: 'Kính mời các đồng chí đến với Phòng số 5: Trải nghiệm số – Kết nối tri thức. Đây là không gian ứng dụng công nghệ hiện đại nhằm đổi mới phương thức tìm hiểu lịch sử và giáo dục truyền thống của lực lượng Văn phòng Cơ quan Cảnh sát điều tra.'
        },
        {
          label: 'Hộp mica & trạm Web – AI 506-914',
          x: 12.8, z: 0.0, lookAt: { x: 16.0, y: 1.42, z: 0.0 }, duration: 1.8, hold: 16.8,
          audioUrl: './assets/audio/p5-goc-2.mp3',
          narration: 'Tại trung tâm là hộp trưng bày với những câu hỏi trắc nghiệm về hành trình 75 năm. Phía sau là hai trạm kết nối Web Tư liệu và Trợ lý ảo AI Đại úy Nguyễn Phan Hiền Anh, hỗ trợ các đồng chí tra cứu thông tin, khám phá tư liệu và tìm hiểu lịch sử của lực lượng.'
        },
        {
          label: 'Hệ thống ảnh truyền thống & chuyển đổi số',
          x: 14.5, z: 1.0, lookAt: { x: 15.8, y: 2.55, z: -3.8 }, duration: 2.0, hold: 11.0,
          audioUrl: './assets/audio/p5-goc-3.mp3',
          narration: 'Cùng với hệ thống hình ảnh về truyền thống, chuyển đổi số và phòng ngừa tội phạm, không gian này truyền tải thông điệp: Kết nối truyền thống, lan tỏa tri thức, chủ động làm chủ công nghệ trong thời đại mới.'
        }
      ]
    },
    {
      id: 'phong-6',
      title: 'Phòng 06: Tiếp nối truyền thống – Tầm nhìn 2030',
      desc: 'Chương 6 với audio thuyết minh gốc (0:54) đồng bộ 03 góc quay: Bốn phẩm chất thế hệ mới, hình ảnh hoạt động Học viện CSND và thực hành nghiệp vụ – lễ tốt nghiệp.',
      audioUrl: './assets/audio/phong-6-thuyet-minh.mp3',
      narration: 'Kính mời quý khách quan sát không gian trưng bày trung tâm. Bốn phẩm chất của thế hệ cán bộ điều tra trẻ được nhấn mạnh tại đây gồm: bản lĩnh chính trị, thể lực tinh nhuệ, trí tuệ sắc bén và làm chủ công nghệ. Hai bên không gian là những hình ảnh phản ánh hoạt động đào tạo, nghiên cứu khoa học, tọa đàm chuyên môn, hội thi thực hành nghiệp vụ, phiên tòa giả định và lễ tốt nghiệp của Học viện Cảnh sát nhân dân.',
      shots: [
        {
          label: 'Toàn cảnh và bốn phẩm chất',
          x: 10.9, z: 8.5, lookAt: { x: 22.3, y: 2.35, z: 8.5 }, duration: 1.5, hold: 18.0,
          narration: 'Kính mời quý khách quan sát không gian trưng bày trung tâm. Bốn phẩm chất của thế hệ cán bộ điều tra trẻ được nhấn mạnh tại đây gồm: bản lĩnh chính trị, thể lực tinh nhuệ, trí tuệ sắc bén và làm chủ công nghệ. Đây là những yêu cầu quan trọng trong xây dựng đội ngũ cán bộ Công an đáp ứng nhiệm vụ thời kỳ mới.'
        },
        {
          label: 'Hình ảnh hoạt động Học viện CSND',
          x: 13.0, z: 7.4, lookAt: { x: 19.6, y: 2.15, z: 5.2 }, duration: 2.0, hold: 18.0,
          narration: 'Hai bên không gian là những hình ảnh phản ánh hoạt động đào tạo và nghiên cứu của Học viện Cảnh sát nhân dân. Từ các buổi tọa đàm khoa học, trao đổi chuyên môn đến hoạt động học tập, nghiên cứu, mỗi chương trình đều góp phần gắn lý luận với thực tiễn, bồi dưỡng tư duy và bản lĩnh nghề nghiệp cho học viên.'
        },
        {
          label: 'Thực hành nghiệp vụ và lễ tốt nghiệp',
          x: 14.8, z: 8.2, lookAt: { x: 18.2, y: 2.45, z: 12.2 }, duration: 2.0, hold: 18.5,
          narration: 'Đặc biệt, hình ảnh hội thi thực hành nghiệp vụ, phiên tòa giả định và lễ tốt nghiệp thể hiện quá trình trưởng thành của người học qua từng giai đoạn. Từ giảng đường đến thực tiễn công tác, mỗi học viên đều mang theo trách nhiệm tiếp nối truyền thống, không ngừng học tập và rèn luyện để cống hiến cho sự nghiệp bảo vệ an ninh, trật tự.'
        }
      ]
    }
  ];

  const TOUR_ORDER = GUIDED_STEPS.map(s => s.id);
  state.tourMode = 'free'; // 'guided' | 'free'
  state.guidedStep = 0;
  state.currentShotIdx = 0;
  state.autoVoice = true;
  state.tourShotTimer = 0;
  state.tourSpeechDone = false;
  state.tourSpeechWait = 0;
  state.maxUnlockedStep = GUIDED_STEPS.length - 1;

  const guidedHud = document.getElementById('guidedHud');
  const tourModeBtn = document.getElementById('toggleTourModeBtn');
  const tourModeIcon = document.getElementById('tourModeIcon');
  const tourModeLabel = document.getElementById('tourModeLabel');
  const guidedAutoVoiceBtn = document.getElementById('guidedAutoVoiceBtn');
  const guidedSpeakBtn = document.getElementById('guidedSpeakBtn');
  const guidedShotLabel = document.getElementById('guidedShotLabel');
  const guidedShotChips = document.getElementById('guidedShotChips');

  function syncSpeakButtonUI() {
    if (guidedSpeakBtn) {
      guidedSpeakBtn.textContent = isSpeaking ? '⏹ Dừng' : '🔊 Nghe';
      guidedSpeakBtn.classList.toggle('is-on', isSpeaking);
    }
    if (guidedAutoVoiceBtn) {
      guidedAutoVoiceBtn.textContent = state.autoVoice ? '🎙 Tự đọc' : '🔇 Tắt đọc';
      guidedAutoVoiceBtn.classList.toggle('is-on', state.autoVoice);
      guidedAutoVoiceBtn.setAttribute('aria-pressed', String(state.autoVoice));
    }
  }

  function renderGuidedShotUI(step) {
    const shots = (step && step.shots) || [];
    const cur = shots[state.currentShotIdx] || shots[0];
    if (guidedShotLabel) {
      guidedShotLabel.textContent = cur ? `Góc ${state.currentShotIdx + 1}/${shots.length}: ${cur.label}` : '';
    }
    const descEl = document.getElementById('guidedDesc');
    if (descEl && step) {
      descEl.textContent = (cur && cur.narration) ? cur.narration : (step.narration || step.desc);
    }
    if (guidedShotChips) {
      guidedShotChips.innerHTML = shots.map((sh, i) => `
        <button type="button" data-shot-idx="${i}" class="guided-shot-chip ${i === state.currentShotIdx ? 'is-active' : ''}" title="${escapeHtml(sh.label)}">Góc ${i + 1}</button>
      `).join('');
      guidedShotChips.querySelectorAll('[data-shot-idx]').forEach(btn => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.shotIdx);
          if (!step || !step.shots[i]) return;
          state.currentShotIdx = i;
          state.tourShotTimer = 0;
          flyToShot(step.shots[i], step.shots[i].duration || 1.4, step.id);
          renderGuidedShotUI(step);
          if (state.autoVoice && step.shots[i].audioUrl) {
            narrateCurrentStep();
          }
        });
      });
    }
  }

  function narrateCurrentStep(onDoneCallback) {
    const step = GUIDED_STEPS[state.guidedStep];
    if (!step) { if (onDoneCallback) onDoneCallback(); return; }
    const shot = (step.shots && step.shots[state.currentShotIdx]) || null;
    state.tourSpeechDone = false;
    state.tourSpeechWait = 0;

    // Ưu tiên phát file audio thuyết minh thu âm thật theo từng góc (Phòng 05) hoặc cả phòng (Phòng 06)
    const audioPath = (shot && shot.audioUrl) ? shot.audioUrl : step.audioUrl;
    if (audioPath) {
      stopSpeech();
      if (!tourAudioEl) tourAudioEl = new Audio();
      tourAudioEl.src = audioPath;
      tourAudioEl.currentTime = 0;
      tourAudioEl.volume = 1.0;
      tourAudioEl.onplay = () => { isSpeaking = true; syncSpeakButtonUI(); };
      tourAudioEl.onpause = () => { isSpeaking = false; syncSpeakButtonUI(); };
      tourAudioEl.onended = () => {
        isSpeaking = false;
        state.tourSpeechDone = true;
        syncSpeakButtonUI();
        if (onDoneCallback) onDoneCallback();
      };
      tourAudioEl.onerror = () => {
        isSpeaking = false;
        // Fallback đọc TTS nếu không tải được file MP3
        const fbText = (shot && shot.narration) || step.narration || `${step.title}. ${step.desc}`;
        speakText(fbText, () => syncSpeakButtonUI(), () => {
          state.tourSpeechDone = true;
          syncSpeakButtonUI();
          if (onDoneCallback) onDoneCallback();
        });
      };
      isSpeaking = true;
      syncSpeakButtonUI();
      const pr = tourAudioEl.play();
      if (pr && typeof pr.catch === 'function') {
        pr.catch(() => {
          isSpeaking = false;
          state.tourSpeechDone = true;
          syncSpeakButtonUI();
        });
      }
      return;
    }

    const text = (shot && shot.narration) || step.narration || `${step.title}. ${step.desc}`;
    if (!('speechSynthesis' in window)) {
      state.tourSpeechDone = true;
      if (onDoneCallback) onDoneCallback();
      return;
    }
    speakText(
      text,
      () => syncSpeakButtonUI(),
      () => {
        state.tourSpeechDone = true;
        syncSpeakButtonUI();
        if (onDoneCallback) onDoneCallback();
      }
    );
    syncSpeakButtonUI();
  }

  function syncTourModeUI() {
    const isGuided = state.tourMode === 'guided';
    const showHud = (isGuided || state.autoTour) && state.started && !vr3DBook.isOpen;
    if (tourModeIcon) tourModeIcon.textContent = isGuided ? '🧭' : '🚶';
    if (tourModeLabel) tourModeLabel.textContent = isGuided ? 'Hướng dẫn' : 'Tự do';
    tourModeBtn?.classList.toggle('is-active', isGuided);
    if (guidedHud) guidedHud.classList.toggle('hidden', !showHud);

    document.querySelectorAll('#vrDock .dock-btn[data-tp]').forEach(btn => {
      const idx = TOUR_ORDER.indexOf(btn.dataset.tp);
      const locked = isGuided && idx > state.maxUnlockedStep;
      btn.classList.toggle('is-locked', locked);
      const baseLbl = btn.dataset.baseLabel || btn.textContent.replace(/^🔒\s*/, '');
      btn.dataset.baseLabel = baseLbl;
      btn.textContent = locked ? `🔒 ${baseLbl}` : baseLbl;
    });

    if (showHud) {
      const step = GUIDED_STEPS[state.guidedStep] || GUIDED_STEPS[0];
      const badge = document.getElementById('guidedStepBadge');
      const title = document.getElementById('guidedTitle');
      const desc = document.getElementById('guidedDesc');
      const prevBtn = document.getElementById('guidedPrevBtn');
      const nextBtn = document.getElementById('guidedNextBtn');
      if (badge) badge.textContent = state.autoTour ? `Tour ${state.guidedStep + 1} / ${GUIDED_STEPS.length}` : `Bước ${state.guidedStep + 1} / ${GUIDED_STEPS.length}`;
      if (title) title.textContent = step.title;
      if (desc) desc.textContent = step.narration || step.desc;
      if (prevBtn) prevBtn.disabled = state.guidedStep <= 0;
      if (nextBtn) {
        nextBtn.textContent = state.guidedStep >= GUIDED_STEPS.length - 1
          ? (state.autoTour ? '↺ Lặp lại' : '✓ Hoàn thành (Tự do)')
          : 'Tiếp theo →';
      }
      renderGuidedShotUI(step);
      syncSpeakButtonUI();
    }
  }

  function enterStep(idx, opts = {}) {
    const clamped = Math.max(0, Math.min(GUIDED_STEPS.length - 1, idx));
    state.guidedStep = clamped;
    state.tourIndex = clamped;
    state.currentShotIdx = 0;
    state.tourShotTimer = 0;
    state.tourSpeechDone = false;
    state.tourSpeechWait = 0;
    if (state.tourMode === 'guided') {
      state.maxUnlockedStep = Math.max(state.maxUnlockedStep, clamped);
    }
    const step = GUIDED_STEPS[clamped];
    const shot0 = step.shots && step.shots[0];
    if (shot0) flyToShot(shot0, opts.duration || shot0.duration || 1.35, step.id);
    else teleportTo(step.id, opts.duration || 1.2);
    syncTourModeUI();
    stopSpeech();
    if (opts.autoSpeak !== false && state.autoVoice) {
      setTimeout(() => {
        if (state.guidedStep === clamped && (state.tourMode === 'guided' || state.autoTour) && state.autoVoice) {
          narrateCurrentStep();
        }
      }, 420);
    } else {
      state.tourSpeechDone = true;
      syncSpeakButtonUI();
    }
  }

  function enterTourMode(mode) {
    state.tourMode = mode === 'guided' ? 'guided' : 'free';
    if (state.tourMode === 'guided') {
      state.maxUnlockedStep = 0;
      stopAutoTour();
      enterStep(0, { duration: 1.0, autoSpeak: true });
      showToast('Chế độ Hướng dẫn kèm thuyết minh & góc quay tự động! Nhấn “Tiếp theo →” để sang từng phòng.');
    } else {
      state.maxUnlockedStep = GUIDED_STEPS.length - 1;
      stopSpeech();
      showToast('Đã bật chế độ Tham quan tự do – mở toàn bộ 06 phòng!');
      syncTourModeUI();
    }
  }

  function advanceGuided(delta) {
    stopSpeech();
    if (state.autoTour) {
      const nextIdx = (state.guidedStep + delta + GUIDED_STEPS.length) % GUIDED_STEPS.length;
      enterStep(nextIdx, { duration: 1.5, autoSpeak: true });
      return;
    }
    if (state.tourMode !== 'guided') return;
    if (delta > 0 && state.guidedStep >= GUIDED_STEPS.length - 1) {
      enterTourMode('free');
      showToast('Chúc mừng! Bạn đã hoàn thành lộ trình 6 phòng — chuyển sang Tham quan tự do.');
      return;
    }
    enterStep(state.guidedStep + delta, { duration: 1.2, autoSpeak: true });
  }

  document.getElementById('guidedPrevBtn')?.addEventListener('click', () => advanceGuided(-1));
  document.getElementById('guidedNextBtn')?.addEventListener('click', () => advanceGuided(1));
  document.getElementById('guidedSwitchFreeBtn')?.addEventListener('click', () => {
    stopAutoTour();
    enterTourMode('free');
  });
  guidedAutoVoiceBtn?.addEventListener('click', () => {
    state.autoVoice = !state.autoVoice;
    if (!state.autoVoice) {
      stopSpeech();
      state.tourSpeechDone = true;
    } else if (state.tourMode === 'guided' || state.autoTour) {
      narrateCurrentStep();
    }
    syncSpeakButtonUI();
  });
  guidedSpeakBtn?.addEventListener('click', () => {
    if (isSpeaking) {
      stopSpeech();
      state.tourSpeechDone = true;
      syncSpeakButtonUI();
      return;
    }
    narrateCurrentStep();
  });
  tourModeBtn?.addEventListener('click', () => enterTourMode(state.tourMode === 'guided' ? 'free' : 'guided'));

  function computeAnglesToward(fromX, fromZ, lookAt) {
    const dx = lookAt.x - fromX;
    const dy = (lookAt.y || 2.1) - EYE_HEIGHT;
    const dz = lookAt.z - fromZ;
    const distXZ = Math.hypot(dx, dz) || 1;
    return {
      yaw: Math.atan2(-dx, -dz),
      pitch: Math.max(-0.55, Math.min(0.55, Math.atan2(dy, distXZ)))
    };
  }

  function shortestAngleDelta(from, to) {
    let d = (to - from + Math.PI) % (Math.PI * 2);
    if (d < 0) d += Math.PI * 2;
    return d - Math.PI;
  }

  function setActiveDock(id) {
    document.querySelectorAll('#vrDock .dock-btn[data-tp]').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.tp === id);
    });
    const pill = document.getElementById('currentZonePill');
    if (pill && VIEWPOINTS[id]) pill.textContent = VIEWPOINTS[id].label;
  }

  function flyToShot(shot, duration = 1.4, dockId = null) {
    if (!shot) return;
    clearHover();
    const targetAng = computeAnglesToward(shot.x, shot.z, shot.lookAt);
    state.tween = {
      startTime: performance.now(),
      duration: Math.max(0.3, duration) * 1000,
      fromX: state.x, fromZ: state.z, fromYaw: state.yaw, fromPitch: state.pitch,
      toX: shot.x, toZ: shot.z,
      dYaw: shortestAngleDelta(state.yaw, targetAng.yaw),
      toPitch: targetAng.pitch
    };
    if (dockId) setActiveDock(dockId);
  }

  function teleportTo(id, duration = 1.1) {
    const vp = VIEWPOINTS[id];
    if (!vp) return;
    flyToShot(vp, duration, id);
  }

  function stopAutoTour() {
    if (!state.autoTour) return;
    state.autoTour = false;
    stopSpeech();
    const btn = document.getElementById('autoTourBtn');
    if (btn) {
      btn.classList.remove('is-playing');
      btn.textContent = '▶ Tour tự động';
    }
    syncTourModeUI();
  }

  function toggleAutoTour() {
    if (state.autoTour) {
      stopAutoTour();
      return;
    }
    state.autoTour = true;
    const btn = document.getElementById('autoTourBtn');
    if (btn) {
      btn.classList.add('is-playing');
      btn.textContent = '⏸ Dừng tour';
    }
    enterStep(0, { duration: 1.4, autoSpeak: true });
    showToast('Đang tự động thuyết minh & xoay góc quay theo từng phòng — kéo chuột để dừng.');
  }

  // -------------------- VA CHẠM HỖ TRỢ CỔNG CHÀO, SẢNH & 06 PHÒNG CHUYÊN ĐỀ --------------------
  function clampCollision() {
    // Tổng giới hạn ngoài cùng bao gồm cả sân Cổng chào & 2 cánh phòng
    state.z = Math.max(-12.2, Math.min(26.5, state.z));

    if (state.z > 13.0) {
      // Khu vực sân Cổng chào ngoài trời
      state.x = Math.max(-9.0, Math.min(9.0, state.x));
      if (state.z < 13.55 && Math.abs(state.x) > 2.2) {
        state.z = 13.55;
      }
      return;
    }

    // Bên trong 06 phòng chuyên đề mở rộng (|x| > 9.45)
    if (Math.abs(state.x) > 9.45) {
      const inRoom = ROOM_SPEC.find(rm =>
        Math.sign(state.x) === rm.side && Math.abs(state.z - rm.cz) <= (rm.rw / 2 - 0.35)
      );
      if (inRoom) {
        const minX = inRoom.side < 0 ? -(ROOM.halfW + inRoom.rd - 0.65) : 9.45;
        const maxX = inRoom.side < 0 ? -9.45 : (ROOM.halfW + inRoom.rd - 0.65);
        // Ngăn đi xuyên đoạn tường sát hai bên cửa ra vào phòng
        if (Math.abs(state.x) < ROOM.halfW + 0.38 && Math.abs(state.z - inRoom.cz) > PORTAL_W / 2 - 0.32) {
          state.x = Math.sign(state.x) * (Math.abs(state.x) >= ROOM.halfW ? ROOM.halfW + 0.42 : 9.38);
        } else {
          state.x = Math.max(minX, Math.min(maxX, state.x));
        }
        state.z = Math.max(inRoom.cz - (inRoom.rw / 2 - 0.42), Math.min(inRoom.cz + (inRoom.rw / 2 - 0.42), state.z));
      } else {
        // Không đứng trên khe tường giữa hai phòng -> kéo về phía Sảnh
        state.x = Math.sign(state.x) * 9.38;
      }
      return;
    }

    // Khi đang ở Sảnh trung tâm: chặn đi xuyên cụm thảm trưng bày giữa sảnh (oval rộng)
    const rx = 5.45;
    const rz = 3.55;
    const cz = 0.35;
    const nx = state.x / rx;
    const nz = (state.z - cz) / rz;
    const d = Math.hypot(nx, nz);
    if (d < 1.0) {
      const s = d > 0.001 ? 1 / d : 1;
      state.x = (d > 0.001 ? nx * s : 0) * rx;
      state.z = cz + (d > 0.001 ? nz * s : 1) * rz;
    }
  }

  // -------------------- XỬ LÝ TƯƠNG TÁC RIÊNG (VIDEO P1, BỘ THẺ P3, HỘP MICA QUIZ P5) --------------------
  const vrVidModal = document.getElementById('vrVideoModal');
  const vrVidPlayer = document.getElementById('vrVidPlayer');
  const vrVidTitle = document.getElementById('vrVidTitle');
  const vrVidTabs = document.getElementById('vrVidTabs');
  const vrVideos = DATA.videoData || [];

  function openVrVideoModal(vIdx = 0) {
    if (!vrVidModal || !vrVidPlayer || !vrVideos.length) return;
    const v = vrVideos[vIdx] || vrVideos[0];
    if (vrVidTitle) vrVidTitle.textContent = v.title;
    vrVidPlayer.src = v.src;
    vrVidPlayer.poster = v.poster || '';
    if (vrVidTabs) {
      vrVidTabs.innerHTML = vrVideos.map((it, i) => `
        <button type="button" data-vtab="${i}" class="px-3 py-1.5 rounded-lg text-xs font-bold ${i === vIdx ? 'bg-cand-gold text-cand-navy-dark' : 'bg-white/10 text-white hover:bg-white/20'}">
          ${escapeHtml(it.source)} (${escapeHtml(it.duration)})
        </button>
      `).join('');
      vrVidTabs.querySelectorAll('[data-vtab]').forEach(btn => {
        btn.addEventListener('click', () => openVrVideoModal(Number(btn.dataset.vtab)));
      });
    }
    vrVidModal.classList.add('is-open');
    // Tự tạm dừng nhạc nền khi mở video trong phòng 01
    if (window.__vrMusicPause) window.__vrMusicPause();
  }
  document.getElementById('vrVidCloseBtn')?.addEventListener('click', () => {
    vrVidPlayer?.pause();
    vrVidModal?.classList.remove('is-open');
    if (window.__vrMusicResume) window.__vrMusicResume();
  });

  const vrDeckModal = document.getElementById('vrDeckModal');
  const vrDeckGrid = document.getElementById('vrDeckGrid');
  function openVrDeckModal(kind = 'battle') {
    if (!vrDeckModal || !vrDeckGrid) return;
    const isBattle = kind !== 'leader';
    const bTab = document.getElementById('vrDeckTabBattle');
    const lTab = document.getElementById('vrDeckTabLeader');
    if (bTab) bTab.className = isBattle ? 'px-3.5 py-1.5 rounded-lg bg-cand-gold text-cand-navy-dark text-xs font-extrabold' : 'px-3.5 py-1.5 rounded-lg bg-white/10 text-white text-xs font-bold';
    if (lTab) lTab.className = !isBattle ? 'px-3.5 py-1.5 rounded-lg bg-cand-gold text-cand-navy-dark text-xs font-extrabold' : 'px-3.5 py-1.5 rounded-lg bg-white/10 text-white text-xs font-bold';
    const list = isBattle ? (EXT_DATA.realBattleCardsData || []) : (EXT_DATA.realLeadershipCardsData || []);
    vrDeckGrid.innerHTML = list.map((c, i) => `
      <div class="vr-deck-card" data-dc-idx="${i}" data-side="front">
        <img src="${escapeHtml(c.front)}" alt="${escapeHtml(c.title || c.name)}" loading="lazy" />
        <div class="flex items-center justify-between gap-2 text-xs text-white">
          <span class="font-bold truncate">#${escapeHtml(c.num)} ${escapeHtml(c.title || c.name)}</span>
          ${c.videoUrl ? `<a href="${escapeHtml(c.videoUrl)}" target="_blank" rel="noopener noreferrer" class="shrink-0 px-2 py-0.5 rounded bg-cand-red text-cand-gold-light text-[10px] font-bold">▶ Video</a>` : ''}
        </div>
        <span class="text-[10px] text-slate-300">${escapeHtml(c.time || c.date)} • Chạm để lật mặt sau</span>
      </div>
    `).join('');
    vrDeckGrid.querySelectorAll('.vr-deck-card').forEach(el => {
      el.addEventListener('click', e => {
        if (e.target.closest('a')) return;
        const c = list[Number(el.dataset.dcIdx)];
        if (!c) return;
        const nextSide = el.dataset.side === 'front' ? 'back' : 'front';
        el.dataset.side = nextSide;
        el.querySelector('img').src = nextSide === 'back' ? c.back : c.front;
      });
    });
    vrDeckModal.classList.add('is-open');
  }
  document.getElementById('vrDeckTabBattle')?.addEventListener('click', () => openVrDeckModal('battle'));
  document.getElementById('vrDeckTabLeader')?.addEventListener('click', () => openVrDeckModal('leader'));
  document.getElementById('vrDeckCloseBtn')?.addEventListener('click', () => vrDeckModal?.classList.remove('is-open'));

  const vrQuizModal = document.getElementById('vrQuizModal');
  const quizList = EXT_DATA.quizQuestions || [];
  let vrQuizIdx = 0; let vrQuizScore = 0; let vrQuizAnswered = false;
  function renderVrQuiz() {
    if (!quizList.length) return;
    const q = quizList[vrQuizIdx];
    vrQuizAnswered = false;
    document.getElementById('vrQuizMeta').textContent = `Câu ${vrQuizIdx + 1} / ${quizList.length}`;
    document.getElementById('vrQuizQuestion').textContent = q.q;
    document.getElementById('vrQuizScore').textContent = `Điểm: ${vrQuizScore} / ${quizList.length}`;
    const exp = document.getElementById('vrQuizExplain');
    if (exp) exp.classList.add('hidden');
    const opts = document.getElementById('vrQuizOptions');
    opts.innerHTML = q.options.map((op, i) => `
      <button type="button" data-qopt="${i}" class="w-full text-left px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white hover:border-cand-gold text-sm font-medium transition">
        <strong class="text-cand-navy mr-1">${String.fromCharCode(65 + i)}.</strong> ${escapeHtml(op)}
      </button>
    `).join('');
    opts.querySelectorAll('[data-qopt]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (vrQuizAnswered) return;
        vrQuizAnswered = true;
        const pick = Number(btn.dataset.qopt);
        if (pick === q.answer) {
          vrQuizScore++;
          btn.className = 'w-full text-left px-3.5 py-2.5 rounded-xl border-2 border-emerald-600 bg-emerald-50 text-emerald-900 text-sm font-bold';
        } else {
          btn.className = 'w-full text-left px-3.5 py-2.5 rounded-xl border-2 border-red-600 bg-red-50 text-red-900 text-sm font-bold';
          const right = opts.querySelector(`[data-qopt="${q.answer}"]`);
          if (right) right.className = 'w-full text-left px-3.5 py-2.5 rounded-xl border-2 border-emerald-600 bg-emerald-50 text-emerald-900 text-sm font-bold';
        }
        document.getElementById('vrQuizScore').textContent = `Điểm: ${vrQuizScore} / ${quizList.length}`;
        if (exp) { exp.textContent = `Giải thích: ${q.explain}`; exp.classList.remove('hidden'); }
      });
    });
    document.getElementById('vrQuizNextBtn').textContent = vrQuizIdx >= quizList.length - 1 ? 'Làm lại từ đầu ↻' : 'Câu tiếp →';
  }
  function openVrQuizModal() {
    vrQuizIdx = 0; vrQuizScore = 0;
    renderVrQuiz();
    vrQuizModal?.classList.add('is-open');
  }
  document.getElementById('vrQuizNextBtn')?.addEventListener('click', () => {
    if (vrQuizIdx >= quizList.length - 1) { vrQuizIdx = 0; vrQuizScore = 0; }
    else vrQuizIdx++;
    renderVrQuiz();
  });
  document.getElementById('vrQuizCloseBtn')?.addEventListener('click', () => vrQuizModal?.classList.remove('is-open'));

  // ---- MODAL THUYẾT MINH CHƯƠNG 1 (PHÒNG 01) ----
  const CH1_SECTIONS = [
    {
      heading: '1. Cách mạng tháng Tám & Quốc khánh 02/9/1945',
      text: 'Ngày 19/8/1945, cuộc Tổng khởi nghĩa giành thắng lợi tại Hà Nội. Ngày 02/9/1945, tại Quảng trường Ba Đình lịch sử, Chủ tịch Hồ Chí Minh đọc bản Tuyên ngôn Độc lập khai sinh nước Việt Nam Dân chủ Cộng hòa. Trước muôn vàn âm mưu chống phá của các thế lực thực dân, đế quốc và gián điệp, yêu cầu cấp bách đặt ra là xây dựng lực lượng chuyên trách bảo vệ chính quyền cách mạng non trẻ.'
    },
    {
      heading: '2. Những tổ chức Công an đầu tiên tại ba miền',
      text: 'Tại Bắc Bộ có Sở Liêm phóng, Trung Bộ có Sở Trinh sát, Nam Bộ có Quốc gia Tự vệ Cuộc. Dù tên gọi và điều kiện công tác khác nhau, cả ba tổ chức đều chung mục tiêu bảo vệ chính quyền, đấu tranh chống phá hoại, giữ gìn an ninh trật tự và bảo vệ Nhân dân.'
    },
    {
      heading: '3. Kiện toàn tổ chức năm 1946 (Sắc lệnh số 23 & 131)',
      text: 'Ngày 21/02/1946, Chủ tịch Hồ Chí Minh ký Sắc lệnh số 23 hợp nhất các Sở Cảnh sát và Sở Liêm phóng thành Việt Nam Công an vụ. Tiếp đó, ngày 20/7/1946, Sắc lệnh số 131 thành lập Tổ chức Tư pháp Công an, giao nhiệm vụ truy tìm người phạm pháp, thu thập tang chứng và chuyển giao cho cơ quan xét xử.'
    },
    {
      heading: '4. Dấu mốc lịch sử 31/12/1951 – Thành lập Phòng Chấp pháp',
      text: 'Ngày 31/12/1951, Bộ Nội vụ quyết nghị thành lập Phòng Chấp pháp thuộc Ty Bảo vệ chính trị, Nha Công an Trung ương (và Ban Chấp pháp tại các Liên khu). Đây là tổ chức tiền thân trực tiếp của lực lượng Văn phòng Cơ quan Cảnh sát điều tra ngày nay. Trong điều kiện hết sức thiếu thốn, các cán bộ Chấp pháp đầu tiên vừa bắt, hỏi cung, xác minh vụ án gián điệp, phản động, vừa tham mưu xử lý đúng chính sách của Đảng và Chính phủ.'
    },
    {
      heading: '5. Các vụ án, chuyên án tiêu biểu thời kỳ kháng chiến chống Pháp',
      text: 'Lực lượng Chấp pháp cùng các đơn vị Công an đấu tranh bóc gỡ nhiều vụ án phức tạp như vụ “Liên tôn, liên minh” ở Thanh Hóa, vụ gián điệp E Ly tại Ninh Thuận và “Tân Phong cách mạng hội” tại Hà Nội, Hà Đông, Hưng Yên, Hải Phòng — khẳng định bản lĩnh bám sát thực tiễn, kiên trì xác minh và giữ vững nguyên tắc điều tra.'
    },
    {
      heading: '6. Tiễu phỉ vùng biên giới & Kháng chiến chống Mỹ cứu nước',
      text: 'Tại Đồng Văn (Hà Giang), Pha Long (Lào Cai) và vùng Đông Bắc, cán bộ điều tra bám sát cơ sở, dựa vào Nhân dân giữ vững an ninh vùng biên. Trong kháng chiến chống Mỹ cứu nước, lực lượng Chấp pháp phối hợp khám phá hàng trăm vụ án gián điệp, gián điệp biệt kích và tổ chức phản động, góp phần bảo vệ vững chắc hậu phương miền Bắc.'
    },
    {
      heading: '7. Sau năm 1975 & Dấu mốc trọng án nghệ sĩ Thanh Nga (1978 – 1979)',
      text: 'Đất nước thống nhất, công tác điều tra mở rộng mạnh sang lĩnh vực hình sự và kinh tế. Vụ sát hại nghệ sĩ Thanh Nga năm 1978 (được Công an TP.HCM điều tra, khám phá năm 1979) là dấu mốc tiêu biểu của điều tra trọng án, cho thấy bước trưởng thành vượt bậc cả về đấu tranh phòng chống tội phạm xâm phạm an ninh quốc gia lẫn trọng án hình sự bảo vệ sự bình yên của Nhân dân.'
    }
  ];
  const CH1_SPEAK_FULL = CH1_SECTIONS.map(s => `${s.heading}. ${s.text}`).join(' ');

  const CH2_SECTIONS = [
    {
      heading: 'Thuyết minh gốc – Tranh trưng bày số 1 (?page=57): 75 năm – Dòng chảy tổ chức qua các thời kỳ',
      text: 'Bức tranh đầu tiên đưa chúng ta đi dọc hành trình 75 năm xây dựng, chiến đấu và trưởng thành của lực lượng Văn phòng Cơ quan Cảnh sát điều tra. Dòng chảy xuyên suốt ở trung tâm kết nối các dấu mốc lịch sử qua từng thời kỳ – dù tên gọi và mô hình tổ chức nhiều lần thay đổi theo yêu cầu nhiệm vụ, mạch nguồn truyền thống vẫn luôn được gìn giữ, kế thừa và phát huy.'
    },
    {
      heading: 'Giai đoạn 1951 – 1961: Thành lập Phòng Chấp pháp, Vụ & Cục Chấp pháp',
      text: 'Mở ra ngày 31/12/1951 khi Bộ Nội vụ quyết nghị thành lập Phòng Chấp pháp thuộc Ty Bảo vệ chính trị, Nha Công an Trung ương. Ngày 16/02/1953, theo Sắc lệnh số 141/SL của Chủ tịch Hồ Chí Minh, Nha Công an đổi thành Thứ Bộ Công an; hình thành Vụ Chấp pháp (sau là Vụ Chấp pháp và Lao cải). Năm 1955 tách thành Phòng Chấp pháp làm nhiệm vụ điều tra và Vụ Lao cải quản lý trại giam. Tháng 4/1957 trực thuộc Bộ Công an, nâng lên Vụ Chấp pháp (28/8/1959) và chuyển thành Cục Chấp pháp theo Nghị định số 132/CP (29/9/1961).'
    },
    {
      heading: 'Giai đoạn 1981 – 2004: Phân định, pháp chế hóa & xác lập Văn phòng CQCSĐT',
      text: 'Ngày 12/6/1981, Nghị định số 250/CP tách Cục Chấp pháp thành Cục An ninh điều tra xét hỏi và Cục Cảnh sát điều tra xét hỏi. Hệ thống pháp luật hoàn thiện với Bộ luật Tố tụng hình sự đầu tiên (28/6/1988) và Pháp lệnh Tổ chức điều tra hình sự (04/4/1989). Ngày 27/3/1992 kiện toàn mô hình 3 cấp Cục – Phòng – Đội Cảnh sát điều tra. Ngày 20/8/2004 ban hành Pháp lệnh số 23/2004/PL-UBTVQH11; từ 01/10/2004 đổi tên thành Văn phòng Cơ quan Cảnh sát điều tra.'
    },
    {
      heading: 'Giai đoạn 2015 – 2026: Hội nhập, đổi mới & vinh danh Anh hùng LLVTND',
      text: 'Luật Tổ chức cơ quan điều tra hình sự số 99/2015/QH13 (26/11/2015, hiệu lực 01/07/2016) tiếp tục hoàn thiện cơ sở pháp lý. Ngày 06/8/2018 (Nghị định 01/2018), Văn phòng Cơ quan CSĐT trực thuộc Bộ Công an đồng thời đảm nhiệm Văn phòng INTERPOL Việt Nam. Ngày 01/3/2025 kiện toàn mô hình hai cấp (Bộ – tỉnh). Ngày 05/12/2026 vinh dự được Chủ tịch nước tặng danh hiệu Anh hùng LLVTND, nối tiếp bảng vàng 2015–2025: 2 Huân chương Quân công, 4 Huân chương Chiến công hạng Nhất, 6 Cờ thi đua Chính phủ và 10 Cờ thi đua Bộ Công an.'
    },
    {
      heading: 'Vai trò tham mưu, xây dựng lực lượng & hoạt động an sinh xã hội',
      text: 'Bên cạnh công tác tham mưu, tổng hợp, hướng dẫn, kiểm tra và điều phối hoạt động điều tra trên toàn quốc, lực lượng luôn chú trọng rèn luyện bản lĩnh chính trị, trình độ chuyên môn, kỷ luật công tác, xây dựng Đảng, hiến máu nhân đạo và chăm lo an sinh xã hội – luôn đoàn kết, trách nhiệm và gắn bó mật thiết với Nhân dân.'
    }
  ];
  const SCRIPT_DATA = {
    ch1: {
      badge: 'Phòng 01 • Toàn văn tóm tắt theo thuyết minh gốc',
      title: 'Chương 1: Cội nguồn lịch sử (1945 – 1979)',
      sections: CH1_SECTIONS,
      audioUrl: '',
      extUrl: ''
    },
    ch2: {
      badge: 'Phòng 02 • Chương 2 & Tranh trưng bày số 1 (page=57)',
      title: '75 năm – Dòng chảy tổ chức qua các thời kỳ',
      sections: CH2_SECTIONS,
      audioUrl: 'https://tailetuan145-ui.github.io/thuyet-minh-sach-anh/assets/audio/page-57.mp3',
      extUrl: 'https://tailetuan145-ui.github.io/thuyet-minh-sach-anh/?page=57'
    }
  };

  const vrScriptModal = document.getElementById('vrScriptModal');
  const vrScriptBadge = document.getElementById('vrScriptBadge');
  const vrScriptTitle = document.getElementById('vrScriptTitle');
  const vrScriptAudioWrap = document.getElementById('vrScriptAudioWrap');
  const vrScriptAudio = document.getElementById('vrScriptAudio');
  const vrScriptExtLink = document.getElementById('vrScriptExtLink');
  const vrScriptBody = document.getElementById('vrScriptBody');
  const vrScriptSpeakBtn = document.getElementById('vrScriptSpeakBtn');
  let activeScriptKey = 'ch1';

  vrScriptAudio?.addEventListener('play', () => {
    stopSpeech();
    if (vrScriptSpeakBtn) vrScriptSpeakBtn.textContent = '🔊 Nghe thuyết minh';
    if (window.__vrMusicPause) window.__vrMusicPause();
  });

  function openVrScriptModal(key = 'ch1') {
    if (!vrScriptModal) return;
    clearHover();
    activeScriptKey = SCRIPT_DATA[key] ? key : 'ch1';
    const d = SCRIPT_DATA[activeScriptKey];
    if (vrScriptBadge) vrScriptBadge.textContent = d.badge;
    if (vrScriptTitle) vrScriptTitle.textContent = d.title;
    if (vrScriptBody) {
      vrScriptBody.innerHTML = d.sections.map(s => `
        <section class="rounded-xl bg-white border border-cand-gold/35 p-4 shadow-sm">
          <h4 class="font-serif font-bold text-cand-navy text-base mb-1.5">${escapeHtml(s.heading)}</h4>
          <p class="text-slate-700 leading-relaxed">${escapeHtml(s.text)}</p>
        </section>
      `).join('');
      vrScriptBody.scrollTop = 0;
    }
    if (vrScriptAudioWrap && vrScriptAudio) {
      if (d.audioUrl) {
        vrScriptAudio.src = d.audioUrl;
        vrScriptAudioWrap.classList.remove('hidden');
      } else {
        vrScriptAudio.pause();
        vrScriptAudio.removeAttribute('src');
        vrScriptAudioWrap.classList.add('hidden');
      }
    }
    if (vrScriptExtLink) {
      if (d.extUrl) {
        vrScriptExtLink.href = d.extUrl;
        vrScriptExtLink.classList.remove('hidden');
      } else {
        vrScriptExtLink.classList.add('hidden');
      }
    }
    stopSpeech();
    if (vrScriptSpeakBtn) vrScriptSpeakBtn.textContent = '🔊 Nghe thuyết minh';
    vrScriptModal.classList.add('is-open');
  }
  function closeVrScriptModal() {
    stopSpeech();
    if (vrScriptAudio) { vrScriptAudio.pause(); }
    if (vrScriptSpeakBtn) vrScriptSpeakBtn.textContent = '🔊 Nghe thuyết minh';
    vrScriptModal?.classList.remove('is-open');
  }
  document.getElementById('vrScriptCloseBtn')?.addEventListener('click', closeVrScriptModal);
  document.getElementById('vrScriptOkBtn')?.addEventListener('click', closeVrScriptModal);
  vrScriptModal?.addEventListener('click', e => { if (e.target === vrScriptModal) closeVrScriptModal(); });
  vrScriptSpeakBtn?.addEventListener('click', () => {
    if (vrScriptAudio && !vrScriptAudio.paused) vrScriptAudio.pause();
    if (isSpeaking) {
      stopSpeech();
      vrScriptSpeakBtn.textContent = '🔊 Nghe thuyết minh';
      return;
    }
    const d = SCRIPT_DATA[activeScriptKey] || SCRIPT_DATA.ch1;
    const textAll = d.sections.map(s => `${s.heading}. ${s.text}`).join(' ');
    speakText(
      `${d.title}. ${textAll}`,
      () => { vrScriptSpeakBtn.textContent = '⏹ Dừng đọc'; },
      () => { vrScriptSpeakBtn.textContent = '🔊 Nghe thuyết minh'; }
    );
  });

  // ---- MODAL PHÓNG TO ẢNH TƯ LIỆU (DÙNG CHUNG PHÒNG 01 & PHÒNG 02) ----
  const vrPhotoModal = document.getElementById('vrPhotoModal');
  let activePhotoGallery = P1_GALLERY;
  let vrPhotoIdx = 0;

  function renderVrPhoto() {
    const it = activePhotoGallery[vrPhotoIdx];
    if (!it || !vrPhotoModal) return;
    const typeLabels = {
      'historical-original': 'Ảnh tư liệu gốc',
      'press-photo': 'Ảnh báo chí',
      'illustration': 'Ảnh minh họa bối cảnh'
    };
    const gEl = document.getElementById('vrPhotoGroup');
    const tEl = document.getElementById('vrPhotoTitle');
    const iEl = document.getElementById('vrPhotoImg');
    const cEl = document.getElementById('vrPhotoCaption');
    const metaTag = it.imageType ? `  •  ${typeLabels[it.imageType] || it.imageType}` : '';
    const yrTag = it.year ? ` (${it.year})` : '';
    if (gEl) gEl.textContent = `${it.group}${metaTag}  •  Ảnh ${vrPhotoIdx + 1} / ${activePhotoGallery.length}`;
    if (tEl) tEl.textContent = it.title;
    if (iEl) { iEl.src = it.src; iEl.alt = it.title; }
    if (cEl) cEl.textContent = it.source ? `${it.caption} Nguồn: ${it.source}${yrTag}.` : it.caption;
  }
  function openVrPhotoModal(idx = 0, list = P1_GALLERY) {
    if (!list.length || !vrPhotoModal) return;
    clearHover();
    activePhotoGallery = list;
    vrPhotoIdx = ((idx % list.length) + list.length) % list.length;
    renderVrPhoto();
    vrPhotoModal.classList.add('is-open');
  }
  function stepVrPhoto(delta) {
    if (!activePhotoGallery.length) return;
    vrPhotoIdx = (vrPhotoIdx + delta + activePhotoGallery.length) % activePhotoGallery.length;
    renderVrPhoto();
  }
  function closeVrPhotoModal() {
    vrPhotoModal?.classList.remove('is-open');
  }
  document.getElementById('vrPhotoPrevBtn')?.addEventListener('click', () => stepVrPhoto(-1));
  document.getElementById('vrPhotoNextBtn')?.addEventListener('click', () => stepVrPhoto(1));
  document.getElementById('vrPhotoCloseBtn')?.addEventListener('click', closeVrPhotoModal);
  vrPhotoModal?.addEventListener('click', e => { if (e.target === vrPhotoModal) closeVrPhotoModal(); });

  // ---- MODAL THUYẾT MINH TRỰC TIẾP TRONG VR (NHÚNG LIVE thuyet-minh-sach-anh/?page=57..59) ----
  const NARR_BASE = 'https://tailetuan145-ui.github.io/thuyet-minh-sach-anh/';
  const NARR_META = {
    57: { title: 'Tranh 1: 75 năm – Dòng chảy tổ chức qua các thời kỳ', exhibitId: 'khu-2' },
    58: { title: 'Tranh 2: Bản lĩnh – Chiến công', exhibitId: 'khu-3' },
    59: { title: 'Tranh 3: Chuyển đổi số – Tầm nhìn 2030', exhibitId: 'khu-4' }
  };
  const vrNarrModal = document.getElementById('vrNarratorModal');
  const vrNarrFrame = document.getElementById('vrNarratorFrame');
  const vrNarrTitle = document.getElementById('vrNarratorTitle');
  const vrNarrExt = document.getElementById('vrNarratorExtLink');
  const vrNarrLoader = document.getElementById('vrNarratorLoader');
  let xrNarrAudio = null;

  function openVrNarratorModal(pageNum = 57) {
    const p = NARR_META[pageNum] ? pageNum : 57;
    const meta = NARR_META[p];
    const url = `${NARR_BASE}?page=${p}`;
    clearHover();
    if (window.__vrMusicPause) window.__vrMusicPause();

    // Khi đang đeo kính Meta Quest 2 (WebXR không hiện HTML iframe trong tròng kính) -> phát audio trực tiếp + bảng 3D
    if (state.inXR) {
      if (xrNarrAudio) { try { xrNarrAudio.pause(); } catch (_) {} }
      xrNarrAudio = new Audio(`${NARR_BASE}assets/audio/page-${p}.mp3`);
      xrNarrAudio.play().catch(() => {});
      openVr3DInfoPanel(meta.exhibitId);
      return;
    }

    if (!vrNarrModal || !vrNarrFrame) {
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }
    if (vrNarrTitle) vrNarrTitle.textContent = meta.title;
    if (vrNarrExt) vrNarrExt.href = url;
    if (vrNarrLoader) vrNarrLoader.classList.remove('hidden');
    vrNarrModal.querySelectorAll('[data-narr-page]').forEach(btn => {
      const active = Number(btn.dataset.narrPage) === p;
      btn.className = active
        ? 'px-2.5 py-1 rounded-lg text-[11px] font-bold bg-cand-gold text-cand-navy-dark transition'
        : 'px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white/10 text-white hover:bg-white/20 transition';
    });
    vrNarrFrame.src = url;
    vrNarrModal.classList.add('is-open');
  }
  function closeVrNarratorModal() {
    vrNarrModal?.classList.remove('is-open');
    if (vrNarrFrame) vrNarrFrame.src = 'about:blank';
    if (xrNarrAudio) { try { xrNarrAudio.pause(); } catch (_) {} }
    if (window.__vrMusicResume) window.__vrMusicResume();
  }
  vrNarrFrame?.addEventListener('load', () => {
    if (vrNarrFrame.src && vrNarrFrame.src !== 'about:blank') {
      vrNarrLoader?.classList.add('hidden');
    }
  });
  document.getElementById('vrNarratorCloseBtn')?.addEventListener('click', closeVrNarratorModal);
  vrNarrModal?.addEventListener('click', e => { if (e.target === vrNarrModal) closeVrNarratorModal(); });
  vrNarrModal?.querySelectorAll('[data-narr-page]').forEach(btn => {
    btn.addEventListener('click', () => openVrNarratorModal(Number(btn.dataset.narrPage)));
  });

  // -------------------- BẢNG NỔI HOLOGRAM VR (WEB TƯ LIỆU & TRỢ LÝ AI) --------------------
  const vrPortalModal = document.getElementById('vrPortalModal');
  const vrPortalFrame = document.getElementById('vrPortalFrame');
  const vrPortalTitle = document.getElementById('vrPortalTitle');
  const vrPortalExt = document.getElementById('vrPortalExtLink');
  const vrPortalLoader = document.getElementById('vrPortalLoader');

  function openVrPortalModal(url = './index.html', title = 'Web Tư liệu Bảo tàng 75 năm') {
    clearHover();
    stopSpeech();
    if (!vrPortalModal || !vrPortalFrame) {
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }
    if (vrPortalTitle) vrPortalTitle.textContent = title;
    if (vrPortalExt) vrPortalExt.href = url;
    if (vrPortalLoader) vrPortalLoader.classList.remove('hidden');
    vrPortalModal.querySelectorAll('.vr-portal-tab').forEach(btn => {
      const match = btn.dataset.portalUrl === url || (url.includes('ai-huong-dan') && btn.dataset.portalUrl.includes('ai-huong-dan')) || (url.includes('index.html') && btn.dataset.portalUrl.includes('index.html'));
      btn.className = match
        ? 'vr-portal-tab px-2.5 py-1 rounded-lg text-[11px] font-bold bg-cand-gold text-cand-navy-dark transition'
        : 'vr-portal-tab px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white/10 text-white hover:bg-white/20 transition';
    });
    vrPortalFrame.src = url;
    vrPortalModal.classList.add('is-open');
  }

  function closeVrPortalModal() {
    vrPortalModal?.classList.remove('is-open');
    if (vrPortalFrame) vrPortalFrame.src = 'about:blank';
    if (window.__vrMusicResume) window.__vrMusicResume();
  }

  vrPortalFrame?.addEventListener('load', () => {
    if (vrPortalFrame.src && vrPortalFrame.src !== 'about:blank') {
      vrPortalLoader?.classList.add('hidden');
    }
  });
  document.getElementById('vrPortalCloseBtn')?.addEventListener('click', closeVrPortalModal);
  vrPortalModal?.addEventListener('click', e => { if (e.target === vrPortalModal) closeVrPortalModal(); });
  vrPortalModal?.querySelectorAll('.vr-portal-tab').forEach(btn => {
    btn.addEventListener('click', () => openVrPortalModal(btn.dataset.portalUrl, btn.dataset.portalTitle));
  });

  // Giữ người dùng trong không gian VR khi bấm "Hỏi AI" trên thanh trên hoặc trong panel hiện vật
  document.getElementById('topAiLink')?.addEventListener('click', e => {
    if (!vrPortalModal) return;
    e.preventDefault();
    openVrPortalModal('./ai-huong-dan.html', 'Trợ lý AI – Đại úy Nguyễn Phan Hiền Anh (506-914)');
  });
  document.getElementById('exhibitAskAiBtn')?.addEventListener('click', e => {
    if (!vrPortalModal) return;
    e.preventDefault();
    const href = e.currentTarget.getAttribute('href') || './ai-huong-dan.html';
    openVrPortalModal(href, 'Trợ lý AI – Đại úy Nguyễn Phan Hiền Anh (506-914)');
  });

  function handleCustomAction(act) {
    if (act === 'open-video') openVrVideoModal(0);
    else if (act === 'open-book') openBookSmart(vrLastBookPage);
    else if (act === 'open-deck-battle') openVrDeckModal('battle');
    else if (act === 'open-deck-leader') openVrDeckModal('leader');
    else if (act === 'open-quiz') openVrQuizModal();
    else if (act === 'open-script') openVr3DScriptBook('ch1');
    else if (act === 'open-script-2') openVr3DScriptBook('ch2');
    else if (act === 'open-script-6') openVr3DScriptBook('ch6');
    else if (act === 'open-tranh1-web') openVr3DScriptBook('p57');
    else if (act === 'open-tranh2-web') openVr3DScriptBook('p58');
    else if (act === 'open-tranh3-web') openVr3DScriptBook('p59');
    else if (typeof act === 'string' && act.startsWith('open-p1:')) {
      openVrPhotoModal(Number(act.slice(8)) || 0, P1_GALLERY);
    }
    else if (typeof act === 'string' && act.startsWith('open-p2:')) {
      openVrPhotoModal(Number(act.slice(8)) || 0, P2_GALLERY);
    }
    else if (typeof act === 'string' && act.startsWith('open-p3:')) {
      openVrPhotoModal(Number(act.slice(8)) || 0, P3_GALLERY);
    }
    else if (typeof act === 'string' && act.startsWith('open-p4:')) {
      openVrPhotoModal(Number(act.slice(8)) || 0, P4_GALLERY);
    }
    else if (typeof act === 'string' && act.startsWith('open-p5:')) {
      openVrPhotoModal(Number(act.slice(8)) || 0, P5_GALLERY);
    }
    else if (typeof act === 'string' && act.startsWith('open-p6:')) {
      openVrPhotoModal(Number(act.slice(8)) || 0, P6_GALLERY);
    }
    else if (act === 'open-web') openVrPortalModal('./index.html', 'Web Tư liệu Bảo tàng 75 năm');
    else if (act === 'open-ai') openVrPortalModal('./ai-huong-dan.html', 'Trợ lý AI – Đại úy Nguyễn Phan Hiền Anh (506-914)');
  }

  // -------------------- SÁCH ẢNH 3D NỔI (HIỆU ỨNG LẬT CONG CHO KÍNH VR SBS) --------------------
  const PAGE_W = 0.72;
  const PAGE_H = 0.509; // đúng tỷ lệ 2000×1414 (1.414:1)
  const MAX_SPREAD = Math.floor(BOOK_TOTAL_PAGES / 2); // 28
  const PAGE_SEGS_X = 24;
  const vrPageTexCache = new Map();
  const vrPageTexLoading = new Set();

  function getBookPageTexture(pageNum) {
    if (!pageNum || pageNum < 1 || pageNum > BOOK_TOTAL_PAGES) return null;
    if (vrPageTexCache.has(pageNum)) return vrPageTexCache.get(pageNum);
    if (vrPageTexLoading.has(pageNum)) return null;
    vrPageTexLoading.add(pageNum);
    const t = texLoaderAlpha.load(
      bookPageSrc(pageNum),
      tex => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = maxAniso;
        tex.needsUpdate = true;
        vrPageTexCache.set(pageNum, tex);
        vrPageTexLoading.delete(pageNum);
        refreshVr3DBookStaticFaces();
      },
      undefined,
      () => { vrPageTexLoading.delete(pageNum); }
    );
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    vrPageTexCache.set(pageNum, t);
    return t;
  }

  function preloadBookSpreadTextures(spread) {
    const base = spreadToFirstPage(spread);
    for (let p = Math.max(1, base - 4); p <= Math.min(BOOK_TOTAL_PAGES, base + 5); p++) {
      getBookPageTexture(p);
    }
  }

  function make3DBookBtnCanvas(symbol, bgColor, borderColor, textColor) {
    const c = document.createElement('canvas');
    c.width = 160;
    c.height = 160;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 160, 160);
    ctx.beginPath();
    ctx.arc(80, 80, 68, 0, Math.PI * 2);
    ctx.fillStyle = bgColor;
    ctx.fill();
    ctx.lineWidth = 7;
    ctx.strokeStyle = borderColor;
    ctx.stroke();
    ctx.fillStyle = textColor;
    ctx.font = 'bold 64px "Be Vietnam Pro", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(symbol, 80, 84);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // ---- KHO SÁCH THUYẾT MINH LẬT 3D (CHƯƠNG 1, CHƯƠNG 2, TRANH 1/2/3) ----
  const SCRIPT_BOOK_AUDIO_BASE = 'https://tailetuan145-ui.github.io/thuyet-minh-sach-anh/assets/audio/';
  const SCRIPT_BOOKS = {
    ch1: {
      badge: 'PHÒNG 01 • CHƯƠNG 1',
      title: 'Cội nguồn Lịch sử (1945 – 1979)',
      subtitle: 'Từ Cách mạng tháng Tám đến dấu mốc Phòng Chấp pháp 31/12/1951 và vụ án NS Thanh Nga',
      coverImg: './assets/images/vr-p1/p1-13-nha-ca-tw.webp',
      audioUrl: '',
      narrPage: null,
      accent1: '#4A0F14',
      accent2: '#102340',
      pages: CH1_SECTIONS
    },
    ch2: {
      badge: 'PHÒNG 02 • CHƯƠNG 2',
      title: 'Hành trình 75 năm Xây dựng & Trưởng thành',
      subtitle: 'Từ Sắc lệnh 141/SL (1953) đến Văn phòng Cơ quan CSĐT ngày nay',
      coverImg: './assets/images/vr-p2/p2-34-hoi-nghi-vp-2025.webp',
      audioUrl: `${SCRIPT_BOOK_AUDIO_BASE}page-57.mp3`,
      narrPage: 57,
      accent1: '#102340',
      accent2: '#5B1218',
      pages: CH2_SECTIONS
    },
    ch6: {
      badge: 'PHÒNG 06 • CHƯƠNG 6',
      title: 'Tiếp nối truyền thống, hướng đến tương lai',
      subtitle: 'Chuyển đổi số – Đổi mới sáng tạo – Tầm nhìn 2030',
      coverImg: './assets/images/vr-p6/p6-12-chao-mung-75nam.webp',
      audioUrl: './assets/audio/phong-6-thuyet-minh.mp3',
      narrPage: null,
      accent1: '#102340',
      accent2: '#661217',
      pages: [
        {
          heading: '6.1. Chuyển đổi số – Động lực đổi mới hoạt động điều tra',
          text: 'Trong bối cảnh khoa học, công nghệ phát triển mạnh mẽ, chuyển đổi số đang trở thành yêu cầu tất yếu đối với hoạt động của các cơ quan tiến hành tố tụng. Việc triển khai Đề án chuyển đổi số trong hoạt động tố tụng hình sự theo Quyết định số 422/QĐ-TTg ngày 10/3/2026 của Thủ tướng Chính phủ mở ra định hướng quan trọng trong đổi mới phương thức quản lý, xử lý và khai thác thông tin phục vụ công tác điều tra.\n\nỨng dụng công nghệ số, cơ sở dữ liệu và các giải pháp phân tích thông tin góp phần nâng cao chất lượng tham mưu, chỉ đạo, điều hành; hỗ trợ phát hiện, đánh giá và xử lý những vấn đề phức tạp trong thực tiễn. Đây cũng là cơ sở để lực lượng Văn phòng Cơ quan Cảnh sát điều tra tiếp tục đổi mới tư duy, phương pháp làm việc, đáp ứng yêu cầu nhiệm vụ trong tình hình mới.'
        },
        {
          heading: '6.2. Chủ động phòng ngừa tội phạm – Hướng tới xã hội an toàn',
          text: 'Trước sự xuất hiện của nhiều loại tội phạm mới, đặc biệt là tội phạm sử dụng công nghệ cao, tội phạm trên không gian mạng và tội phạm xuyên quốc gia, công tác điều tra không chỉ dừng lại ở việc phát hiện, xử lý hành vi vi phạm mà còn phải chú trọng phòng ngừa từ sớm, từ xa.\n\nThông qua công tác nắm tình hình, phân tích, dự báo và tổng kết thực tiễn điều tra, lực lượng Văn phòng Cơ quan Cảnh sát điều tra tiếp tục phát huy vai trò tham mưu, hướng dẫn, phối hợp, đề xuất các giải pháp khắc phục sơ hở trong quản lý và nâng cao hiệu quả phòng, chống tội phạm.\n\nTầm nhìn xây dựng xã hội an toàn, giảm thiểu và từng bước ngăn ngừa các điều kiện phát sinh tội phạm trong giai đoạn 2027–2030 thể hiện quyết tâm chuyển mạnh từ tư duy xử lý sang chủ động phòng ngừa, lấy sự bình yên và hạnh phúc của Nhân dân làm mục tiêu cao nhất.'
        },
        {
          heading: '6.3. Học viện CSND – Cái nôi đào tạo thế hệ tương lai',
          text: 'Trong hành trình tiếp nối truyền thống vẻ vang của lực lượng Công an nhân dân, Học viện Cảnh sát nhân dân giữ vai trò quan trọng trong đào tạo, bồi dưỡng nguồn nhân lực có bản lĩnh chính trị, phẩm chất đạo đức và trình độ nghiệp vụ đáp ứng yêu cầu công tác.\n\nThông qua các hoạt động giảng dạy, tọa đàm khoa học, nghiên cứu chuyên ngành và thực hành nghiệp vụ, học viên được tiếp cận những vấn đề thực tiễn của hoạt động điều tra hình sự. Tiêu biểu là các chương trình tọa đàm về định hướng nghề nghiệp, phương pháp học tập các môn Chiến thuật điều tra và Phương pháp điều tra; nghiên cứu nâng cao hiệu quả phối hợp giữa hoạt động trinh sát với hoạt động điều tra tố tụng; cũng như hoạt động tiếp nhận, giải quyết tố giác, tin báo về tội phạm và kiến nghị khởi tố.\n\nBên cạnh đó, các hội thao chuyên ngành, hội thi học tốt thực hành nghiệp vụ, phiên tòa giả định và cuộc thi Olympic Điều tra tạo môi trường để học viên vận dụng kiến thức, rèn luyện tư duy, kỹ năng nghề nghiệp và khả năng xử lý tình huống thực tiễn.'
        },
        {
          heading: '6.4. Bốn phẩm chất của thế hệ cán bộ điều tra thời đại mới',
          text: '• Bản lĩnh chính trị vững vàng: Tuyệt đối trung thành với Đảng, Tổ quốc và Nhân dân; kiên định mục tiêu, lý tưởng, có lập trường và trách nhiệm trong thực thi nhiệm vụ.\n• Thể lực tinh nhuệ, kỷ luật nghiêm: Có sức khỏe, ý chí, tác phong chính quy và khả năng đáp ứng yêu cầu công tác trong mọi điều kiện.\n• Trí tuệ sắc bén: Nắm vững pháp luật, tinh thông nghiệp vụ, có tư duy phân tích, tổng hợp, đánh giá chứng cứ và giải quyết vấn đề khoa học.\n• Làm chủ công nghệ: Chủ động tiếp cận, ứng dụng thành tựu khoa học kỹ thuật, dữ liệu số và công nghệ mới trong hoạt động chuyên môn.\n\nĐây không chỉ là những yêu cầu về năng lực nghề nghiệp mà còn là định hướng rèn luyện lâu dài đối với mỗi học viên, mỗi cán bộ chiến sĩ trên con đường phụng sự Tổ quốc và Nhân dân.'
        },
        {
          heading: 'Thông điệp kết chương',
          text: 'PHÁT HUY TRUYỀN THỐNG – ĐỔI MỚI SÁNG TẠO – VỮNG BƯỚC TƯƠNG LAI.\n\nBảy mươi lăm năm là hành trình của bản lĩnh, trí tuệ, chiến công và sự cống hiến. Tiếp nối những giá trị ấy, lực lượng Văn phòng Cơ quan Cảnh sát điều tra cùng các thế hệ cán bộ, chiến sĩ hôm nay tiếp tục đổi mới, nâng cao năng lực, làm chủ khoa học công nghệ, quyết tâm xây dựng lực lượng chính quy, tinh nhuệ, hiện đại, hoàn thành xuất sắc nhiệm vụ bảo vệ an ninh, trật tự và cuộc sống bình yên của Nhân dân.'
        }
      ]
    },
    p57: {
      badge: 'TRANH TRƯNG BÀY SỐ 1 • TRANG 57',
      title: '75 năm – Dòng chảy tổ chức qua các thời kỳ',
      subtitle: 'Infographic dòng thời gian tổ chức lực lượng (31/12/1951 – 31/12/2026)',
      coverImg: './assets/images/vr/tranh-01.webp',
      audioUrl: `${SCRIPT_BOOK_AUDIO_BASE}page-57.mp3`,
      narrPage: 57,
      accent1: '#5C1116',
      accent2: '#102340',
      pages: [
        { heading: 'Lời mở đầu', text: 'Kính thưa các đồng chí! Bức tranh đầu tiên đưa chúng ta đi dọc hành trình 75 năm xây dựng, chiến đấu và trưởng thành của lực lượng Văn phòng Cơ quan Cảnh sát điều tra. Dòng chảy xuyên suốt ở trung tâm kết nối các dấu mốc lịch sử qua từng thời kỳ – dù tên gọi và mô hình tổ chức nhiều lần thay đổi theo yêu cầu nhiệm vụ, mạch nguồn truyền thống vẫn luôn được gìn giữ, kế thừa và phát huy.' },
        { heading: 'Giai đoạn 1951 – 1961', text: 'Mở ra ngày 31/12/1951 khi Bộ Nội vụ (nay là Bộ Công an) quyết nghị thành lập Phòng Chấp pháp thuộc Ty Bảo vệ chính trị, Nha Công an Trung ương. Năm 1953, theo Sắc lệnh 141 của Chủ tịch Hồ Chí Minh, Nha Công an đổi thành Thứ Bộ Công an; thành lập Vụ Chấp pháp. Ngày 17/02/1955 tách thành Phòng Chấp pháp làm nhiệm vụ điều tra và Vụ Lao cải quản lý trại giam. Tháng 4/1957 trực thuộc Bộ Công an, nâng lên Vụ Chấp pháp (28/08/1959) và Cục Chấp pháp (29/09/1961).' },
        { heading: 'Giai đoạn 1981 – 2004', text: 'Năm 1981, thực hiện Nghị định 250, Cục Chấp pháp tách thành Cục An ninh điều tra xét hỏi và Cục Cảnh sát điều tra xét hỏi. Hệ thống pháp luật hoàn thiện với Bộ luật Tố tụng hình sự đầu tiên (28/06/1988) và Pháp lệnh Tổ chức điều tra hình sự (04/1989). Ngày 27/03/1992 kiện toàn Cục – Phòng – Đội CSĐT. Ngày 20/08/2004 ban hành Pháp lệnh mới; từ 01/10/2004 đổi tên thành Văn phòng Cơ quan Cảnh sát điều tra và thành lập Đội Điều tra tổng hợp cấp huyện.' },
        { heading: 'Giai đoạn 2015 – 2026', text: 'Luật Tổ chức cơ quan điều tra hình sự năm 2015 tiếp tục khẳng định vị trí của đơn vị. Ngày 06/08/2018 (Nghị định 01/2018), Văn phòng trực thuộc Bộ Công an, đồng thời đảm nhiệm Văn phòng INTERPOL Việt Nam. Ngày 01/03/2025 kiện toàn mô hình hai cấp (Bộ – tỉnh). Ngày 05/12/2026 vinh dự đón nhận danh hiệu Anh hùng LLVTND – nối tiếp bảng vàng 2015–2025: 2 Huân chương Quân công, 4 Huân chương Chiến công hạng Nhất, 6 Cờ thi đua Chính phủ và 10 Cờ thi đua Bộ Công an.' },
        { heading: 'Lời kết', text: 'Bảy mươi lăm năm đổi mới, kiện toàn và phát triển đã hun đúc nên bản lĩnh, ý chí và niềm tự hào sâu sắc của lực lượng Văn phòng Cơ quan Cảnh sát điều tra. Dòng chảy truyền thống vẻ vang ấy chính là nền tảng vững chắc để các thế hệ cán bộ, chiến sĩ hôm nay và mai sau tiếp tục kế thừa, phát huy và viết tiếp những trang sử tự hào trên chặng đường phía trước!' }
      ]
    },
    p58: {
      badge: 'TRANH TRƯNG BÀY SỐ 2 • TRANG 58',
      title: 'Bản lĩnh – Chiến công',
      subtitle: 'Bảng vàng phần thưởng cao quý, những con số ấn tượng và các chiến công tiêu biểu',
      coverImg: './assets/images/vr/tranh-03.webp',
      audioUrl: `${SCRIPT_BOOK_AUDIO_BASE}page-58.mp3`,
      narrPage: 58,
      accent1: '#661217',
      accent2: '#1B365D',
      pages: [
        { heading: 'Lời mở đầu & Dấu mốc vinh quang', text: 'Dừng chân trước bức tranh thứ hai, chúng ta cùng chiêm ngưỡng bảng vàng phần thưởng cao quý. Ngày 31/12/1951 là Ngày truyền thống (QĐ 3032 ngày 01/10/2009). Ngày 05/12/2026 vinh dự đón danh hiệu Anh hùng LLVTND. Ngày 20/12/2026 tại Lễ kỷ niệm 75 năm ở Hà Nội, đồng chí Tổng Bí thư, Chủ tịch nước Tô Lâm trao tặng Huân chương Hồ Chí Minh – cùng 6 Huân chương Quân công, 4 Huân chương Chiến công, 6 Cờ Chính phủ và 10 Cờ Bộ Công an.' },
        { heading: 'Những con số biết nói', text: 'Giai đoạn 2020 – 2025, lực lượng tiếp nhận, phân loại và chuyển giải quyết 5.099 lượt tin báo, tố giác tội phạm và kiến nghị khởi tố, hoàn thành 97,1% vụ việc thuộc thẩm quyền. Riêng năm 2025, đơn vị trực tiếp điều tra, giải quyết 25 vụ án với 342 bị can cùng 13 vụ việc, trong đó có 5 vụ án thuộc diện Ban Chỉ đạo Trung ương theo dõi, chỉ đạo.' },
        { heading: 'Thời kỳ Đổi mới & Khắc phục oan sai', text: 'Bản lĩnh kiên quyết được khắc họa qua các chuyên án chấn động dư luận: chuyên án Năm Cam (183 bị can), chuyên án Khánh “trắng” (hơn 40 đối tượng). Không chỉ tấn công quyết liệt tội phạm, lực lượng còn đề cao tinh thần bảo vệ công lý, góp phần minh oan cho các ông Huỳnh Văn Nén, Nguyễn Thanh Chấn và Trần Văn Thêm, đồng thời mở rộng đấu tranh tội phạm công nghệ cao và môi trường.' },
        { heading: 'Chống tham nhũng & Tội phạm kinh tế', text: 'Giai đoạn 2015 – 2025, nổi bật với vụ Phan Văn Anh Vũ (thiệt hại >5.424 tỷ đồng, kê biên >6.250 tỷ đồng); vụ Sabeco khu đất 2-4-6 Hai Bà Trưng (>3.816 tỷ đồng, 11 bị can); vụ FLC thao túng chứng khoán (51 bị can); vụ Trần Quý Thanh (15 cuộc họp liên ngành phân định dân sự – hình sự). Từ vụ SAGRI và đất đai, đơn vị chủ động kiến nghị hoàn thiện quy định pháp luật về giá đất.' },
        { heading: 'Chống hàng giả & Hợp tác quốc tế', text: 'Năm 2025 ghi dấu các vụ kẹo rau củ Kera; vụ TSL – Avitech – Cục ATTP (100 bị can, >200.000 phiếu kiểm nghiệm giả); vụ Rance Pharma – Hancofood – Herbitech (29 bị can). Trên trường quốc tế, chuyên án Mattfeuter triệt phá đường dây xuyên quốc gia chiếm hưởng ~200 triệu USD. Công tác truy nã khẳng định: không có vùng cấm, không có nơi ẩn náu an toàn.' },
        { heading: 'Lời kết', text: 'Từ những phần thưởng cao quý đến những chiến công thầm lặng, từ cuộc đấu tranh với tội phạm truyền thống đến những mặt trận mới đầy cam go, tất cả đã khắc họa trọn vẹn bản lĩnh, trí tuệ và tinh thần trách nhiệm của các thế hệ cán bộ, chiến sĩ Văn phòng Cơ quan Cảnh sát điều tra!' }
      ]
    },
    p59: {
      badge: 'TRANH TRƯNG BÀY SỐ 3 • TRANG 59',
      title: 'Chuyển đổi số – Tầm nhìn 2030',
      subtitle: 'Số hóa toàn trình, bộ máy gọn – cơ sở mạnh, xã hội không tội phạm & hiện đại hóa 2030',
      coverImg: './assets/images/vr/tranh-02.webp',
      audioUrl: `${SCRIPT_BOOK_AUDIO_BASE}page-59.mp3`,
      narrPage: 59,
      accent1: '#0B2340',
      accent2: '#0369A1',
      pages: [
        { heading: '1. Số hóa toàn trình hoạt động điều tra', text: 'Theo Quyết định số 422 (10/03/2026) của Thủ tướng Chính phủ, mỗi vụ án hình sự có một mã hồ sơ điện tử duy nhất xuyên suốt điều tra – truy tố – xét xử – thi hành án. Lộ trình: hết 06/2027 hoàn thành CSDL tập trung; 07/2027 thí điểm & điều chỉnh; hết 09/2027 thí điểm cấp Cục và một số địa phương; hết 12/2027 chính thức vận hành toàn trình trên toàn quốc.' },
        { heading: '2. Bộ máy gọn – Cơ sở mạnh', text: 'Theo phương châm “tỉnh toàn diện, xã vững mạnh, bám cơ sở”, thực hiện Phương án 01 (18/02/2025) và Hướng dẫn 30 (22/06/2025): chuyển 8 nhóm nhiệm vụ lên cấp tỉnh và 3 nhóm về cấp xã. Đầu mối Văn phòng tiếp tục tinh gọn từ 10 → 8 → 6 qua các mốc 2018, 2020 và 2023.' },
        { heading: '3. Hướng tới Xã hội không tội phạm', text: 'Lộ trình xây dựng xã không tội phạm năm 2027 và tỉnh không tội phạm năm 2030. Quán triệt chỉ đạo ngày 20/12/2026 của Tổng Bí thư, Chủ tịch nước Tô Lâm về chủ động nhận diện, dự báo tội phạm từ sớm, từ xa, từ cơ sở – chuyển mạnh từ tư duy xử lý sang chủ động phòng ngừa từ gốc.' },
        { heading: '4. Hiện đại hóa lực lượng trước năm 2030', text: 'Ba trọng tâm lớn: (1) Làm chủ dữ liệu lớn, điều tra truy vết dòng tiền & tài sản số; (2) Chủ động đấu tranh tội phạm lừa đảo trực tuyến, tham mưu thành lập Trung tâm phòng, chống lừa đảo trực tuyến; (3) Đẩy mạnh hợp tác quốc tế, vươn lên giữ vai trò dẫn dắt phòng, chống tội phạm.' },
        { heading: 'Thông điệp tương lai', text: '“Phát huy truyền thống – Đổi mới sáng tạo – Vững bước tương lai”. Đó là quyết tâm sắt son của lực lượng Văn phòng Cơ quan Cảnh sát điều tra trên hành trình tiếp nối truyền thống, đổi mới toàn diện và hoàn thành xuất sắc mọi nhiệm vụ trong tình hình mới!' }
      ]
    }
  };

  const scriptBookTexCache = new Map();
  let scriptAudioEl = null;
  let scriptAudioPlaying = false;

  function makeScriptCoverTex(book) {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 724;
    const ctx = c.getContext('2d');
    const drawBase = (img) => {
      const g = ctx.createLinearGradient(0, 0, 1024, 724);
      g.addColorStop(0, book.accent1 || '#102340');
      g.addColorStop(1, book.accent2 || '#4A0F14');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1024, 724);
      drawDongSonOnCtx(ctx, 512, 362, 270, 'rgba(229,196,102,0.10)');
      ctx.strokeStyle = '#E5C466'; ctx.lineWidth = 10; ctx.strokeRect(20, 20, 984, 684);
      ctx.strokeStyle = 'rgba(229,196,102,0.45)'; ctx.lineWidth = 2; ctx.strokeRect(34, 34, 956, 656);

      // Khung ảnh lớn bên trên
      const ix = 68, iy = 64, iw = 888, ih = 432;
      ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(ix, iy, iw, ih);
      if (img && img.naturalWidth > 0) {
        const sc = Math.min((iw - 16) / img.naturalWidth, (ih - 16) / img.naturalHeight);
        const dw = img.naturalWidth * sc;
        const dh = img.naturalHeight * sc;
        ctx.drawImage(img, ix + (iw - dw) / 2, iy + (ih - dh) / 2, dw, dh);
      }
      ctx.strokeStyle = '#E5C466'; ctx.lineWidth = 4; ctx.strokeRect(ix, iy, iw, ih);

      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#E5C466'; ctx.font = '800 22px "Be Vietnam Pro", Arial, sans-serif';
      ctx.fillText(book.badge, 512, 534);
      ctx.fillStyle = '#FFFFFF'; ctx.font = '800 34px "Playfair Display", Georgia, serif';
      wrapLines(ctx, book.title, 890).slice(0, 2).forEach((ln, i) => ctx.fillText(ln, 512, 582 + i * 42));
      ctx.fillStyle = '#CBD5E1'; ctx.font = '600 18px "Be Vietnam Pro", Arial, sans-serif';
      ctx.fillText('Chạm ◀ / ▶ để lật trang thuyết minh • 🔊 để nghe', 512, 668);
      tex.needsUpdate = true;
    };
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    drawBase(null);
    if (book.coverImg) {
      const im = new Image();
      im.onload = () => drawBase(im);
      im.src = book.coverImg;
    }
    return tex;
  }

  function makeScriptPageTex(section, pageNum, totalPages, bookBadge, isClosing = false) {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 724;
    const ctx = c.getContext('2d');

    // Nền giấy kem cổ điển + đổ bóng gáy sách nhẹ
    ctx.fillStyle = '#FAF5EA';
    ctx.fillRect(0, 0, 1024, 724);
    const isLeft = pageNum % 2 === 1;
    const gutter = ctx.createLinearGradient(isLeft ? 950 : 0, 0, isLeft ? 1024 : 74, 0);
    gutter.addColorStop(0, isLeft ? 'rgba(90,58,36,0)' : 'rgba(90,58,36,0.14)');
    gutter.addColorStop(1, isLeft ? 'rgba(90,58,36,0.14)' : 'rgba(90,58,36,0)');
    ctx.fillStyle = gutter;
    ctx.fillRect(isLeft ? 950 : 0, 0, 74, 724);

    drawDongSonOnCtx(ctx, 512, 362, 210, 'rgba(139,30,36,0.055)');
    ctx.strokeStyle = '#C59B27'; ctx.lineWidth = 6; ctx.strokeRect(22, 22, 980, 680);
    ctx.strokeStyle = 'rgba(197,155,39,0.45)'; ctx.lineWidth = 2; ctx.strokeRect(34, 34, 956, 656);

    if (isClosing) {
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#8B1E24'; ctx.font = '800 28px "Be Vietnam Pro", Arial, sans-serif';
      ctx.fillText('BẢO TÀNG LỊCH SỬ 75 NĂM', 512, 220);
      ctx.fillStyle = '#102340'; ctx.font = '800 42px "Playfair Display", Georgia, serif';
      ctx.fillText('Văn phòng Cơ quan CSĐT', 512, 290);
      ctx.fillStyle = '#C59B27'; ctx.font = '800 32px "Be Vietnam Pro", Arial, sans-serif';
      ctx.fillText('31/12/1951  –  31/12/2026', 512, 355);
      ctx.strokeStyle = '#C59B27'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(340, 405); ctx.lineTo(684, 405); ctx.stroke();
      ctx.fillStyle = '#334155'; ctx.font = '600 24px "Be Vietnam Pro", Arial, sans-serif';
      ctx.fillText('Cảm ơn bạn đã xem và lắng nghe thuyết minh!', 512, 465);
      ctx.fillStyle = '#64748B'; ctx.font = 'italic 20px "Be Vietnam Pro", Arial, sans-serif';
      ctx.fillText('Bấm ✕ để tiếp tục tham quan Bảo tàng VR 3D', 512, 520);
    } else {
      // Badge đầu trang
      ctx.fillStyle = '#8B1E24';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(62, 56, 460, 40, 12);
      else ctx.rect(62, 56, 460, 40);
      ctx.fill();
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FDE68A'; ctx.font = '800 19px "Be Vietnam Pro", Arial, sans-serif';
      ctx.fillText(bookBadge.slice(0, 34), 82, 77);

      // Tiêu đề mục
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#102340'; ctx.font = '800 32px "Playfair Display", Georgia, serif';
      let hy = 122;
      wrapLines(ctx, section.heading || '', 900).slice(0, 2).forEach(ln => {
        ctx.fillText(ln, 62, hy);
        hy += 42;
      });
      ctx.fillStyle = '#C59B27';
      ctx.fillRect(62, hy + 8, 160, 5);

      // Nội dung (tự chỉnh cỡ chữ vừa khít trang, không bao giờ bị cắt!)
      const maxW = 900;
      const bodyTop = hy + 36;
      const bodyBottom = 640;
      let fontSize = 26;
      let lines = [];
      while (fontSize >= 18) {
        ctx.font = `500 ${fontSize}px "Be Vietnam Pro", Arial, sans-serif`;
        lines = wrapLines(ctx, section.text || '', maxW);
        if (lines.length * (fontSize * 1.48) <= bodyBottom - bodyTop) break;
        fontSize -= 2;
      }
      ctx.fillStyle = '#1E293B';
      const lh = Math.round(fontSize * 1.48);
      let cy = bodyTop;
      lines.forEach(ln => {
        if (cy + lh <= bodyBottom + 16) {
          ctx.fillText(ln, 62, cy);
          cy += lh;
        }
      });
    }

    // Chân trang
    ctx.strokeStyle = 'rgba(197,155,39,0.45)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(62, 658); ctx.lineTo(962, 658); ctx.stroke();
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#64748B'; ctx.font = '600 18px "Be Vietnam Pro", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Bảo tàng Lịch sử 75 năm • Sách Thuyết minh 3D', 62, 678);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#8B1E24'; ctx.font = '800 19px "Be Vietnam Pro", Arial, sans-serif';
    ctx.fillText(`Trang ${pageNum} / ${totalPages}`, 962, 678);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    return tex;
  }

  function getScriptBookTextures(key) {
    if (scriptBookTexCache.has(key)) return scriptBookTexCache.get(key);
    const book = SCRIPT_BOOKS[key] || SCRIPT_BOOKS.p57;
    const rawPages = book.pages || [];
    // Trang 1 = ảnh bìa (trái); các trang sau = section; thêm trang kết nếu lẻ
    const needClosing = (1 + rawPages.length) % 2 === 1;
    const totalPages = 1 + rawPages.length + (needClosing ? 1 : 0);
    const textures = [makeScriptCoverTex(book)];
    rawPages.forEach((sec, idx) => {
      textures.push(makeScriptPageTex(sec, idx + 2, totalPages, book.badge, false));
    });
    if (needClosing) {
      textures.push(makeScriptPageTex(null, totalPages, totalPages, book.badge, true));
    }
    scriptBookTexCache.set(key, textures);
    return textures;
  }

  const vr3DBook = {
    mode: 'photo', // 'photo' | 'script'
    scriptKey: 'p57',
    scriptTextures: [],
    maxSpread: MAX_SPREAD,
    isOpen: false,
    spread: 0,
    isFlipping: false,
    flipDir: 1, // 1 = next (right -> left), -1 = prev (left -> right)
    flipProgress: 0,
    flipFromSpread: 0,
    flipToSpread: 0,
    flipDuration: 0.72,
    centerOffsetX: -PAGE_W / 2
  };

  const vr3DBookGroup = new THREE.Group();
  vr3DBookGroup.visible = false;
  scene.add(vr3DBookGroup);

  const vr3DBookSlide = new THREE.Group();
  vr3DBookGroup.add(vr3DBookSlide);

  // Đế bìa cứng & gáy da đỏ đô viền vàng đồng
  const coverMat = new THREE.MeshStandardMaterial({ color: '#4A0F14', roughness: 0.58, metalness: 0.14 });
  const coverBoardL = new THREE.Mesh(new THREE.BoxGeometry(PAGE_W + 0.04, PAGE_H + 0.04, 0.022), coverMat);
  coverBoardL.position.set(-PAGE_W / 2 - 0.01, 0, -0.022);
  vr3DBookSlide.add(coverBoardL);
  const coverBoardR = new THREE.Mesh(new THREE.BoxGeometry(PAGE_W + 0.04, PAGE_H + 0.04, 0.022), coverMat);
  coverBoardR.position.set(PAGE_W / 2 + 0.01, 0, -0.022);
  vr3DBookSlide.add(coverBoardR);

  const spineMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, PAGE_H + 0.04, 16), matGold);
  spineMesh.position.set(0, 0, -0.026);
  vr3DBookSlide.add(spineMesh);

  // Bỏ PointLight riêng trên sách 3D (đã đủ sáng nhờ Hemisphere + AmbientLight!)

  // 2 trang tĩnh nền (trái & phải)
  const leftPageMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.62, metalness: 0.02 });
  const leftPageMesh = new THREE.Mesh(new THREE.PlaneGeometry(PAGE_W, PAGE_H), leftPageMat);
  leftPageMesh.position.set(-PAGE_W / 2, 0, 0.002);
  leftPageMesh.userData.bookAction = 'prev';
  vr3DBookSlide.add(leftPageMesh);

  const rightPageMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.62, metalness: 0.02 });
  const rightPageMesh = new THREE.Mesh(new THREE.PlaneGeometry(PAGE_W, PAGE_H), rightPageMat);
  rightPageMesh.position.set(PAGE_W / 2, 0, 0.002);
  rightPageMesh.userData.bookAction = 'next';
  vr3DBookSlide.add(rightPageMesh);

  // Lưới giấy uốn cong 3D hai mặt (FrontSide + BackSide lật ngang UV -> không bao giờ ngược chữ!)
  const flipFrontGeo = new THREE.PlaneGeometry(PAGE_W, PAGE_H, PAGE_SEGS_X, 1);
  flipFrontGeo.translate(PAGE_W / 2, 0, 0);
  const flipBackGeo = flipFrontGeo.clone();
  const backUvAttr = flipBackGeo.attributes.uv;
  for (let i = 0; i < backUvAttr.count; i++) {
    backUvAttr.setX(i, 1 - backUvAttr.getX(i));
  }
  backUvAttr.needsUpdate = true;

  // Lưu tọa độ phẳng gốc để biến dạng chính xác từng khung hình
  const flipRestPos = Float32Array.from(flipFrontGeo.attributes.position.array);

  const flipFrontMat = new THREE.MeshStandardMaterial({
    color: '#FFFFFF',
    roughness: 0.58,
    metalness: 0.02,
    side: THREE.FrontSide
  });
  const flipBackMat = new THREE.MeshStandardMaterial({
    color: '#FFFFFF',
    roughness: 0.58,
    metalness: 0.02,
    side: THREE.BackSide
  });
  const flipSheetGroup = new THREE.Group();
  flipSheetGroup.visible = false;
  const flipFrontMesh = new THREE.Mesh(flipFrontGeo, flipFrontMat);
  const flipBackMesh = new THREE.Mesh(flipBackGeo, flipBackMat);
  flipSheetGroup.add(flipFrontMesh, flipBackMesh);
  vr3DBookSlide.add(flipSheetGroup);

  function deformFlipSheet(progress) {
    // progress: 0 = nằm phẳng bên phải (+X), 1 = nằm phẳng bên trái (-X)
    const clamped = Math.max(0, Math.min(1, progress));
    const arcEnv = Math.sin(Math.PI * clamped);
    const fArr = flipFrontGeo.attributes.position.array;
    const bArr = flipBackGeo.attributes.position.array;
    for (let i = 0; i < flipRestPos.length; i += 3) {
      const dist = flipRestPos[i]; // 0 -> PAGE_W
      const y = flipRestPos[i + 1];
      const t = dist / PAGE_W;
      // Độ cong uốn mềm kiểu giấy thật: sát gáy bám trục, mép ngoài vồng lên & trễ nhẹ
      const theta = clamped * Math.PI - arcEnv * 0.52 * Math.sin(t * Math.PI * 0.85);
      const px = Math.cos(theta) * dist;
      const pz = 0.008 + Math.sin(theta) * dist + arcEnv * 0.075 * Math.sin(t * Math.PI);
      fArr[i] = px; fArr[i + 1] = y; fArr[i + 2] = pz;
      bArr[i] = px; bArr[i + 1] = y; bArr[i + 2] = pz;
    }
    flipFrontGeo.attributes.position.needsUpdate = true;
    flipBackGeo.attributes.position.needsUpdate = true;
    flipFrontGeo.computeVertexNormals();
    flipBackGeo.computeVertexNormals();
  }

  // Nút 3D nổi hai bên & góc trên phải (xem/bấm tốt trong cả Kính VR SBS!)
  const btnPrev3D = new THREE.Mesh(
    new THREE.PlaneGeometry(0.18, 0.18),
    new THREE.MeshBasicMaterial({ map: make3DBookBtnCanvas('◀', 'rgba(16,35,64,0.9)', '#E5C466', '#E5C466'), transparent: true, side: THREE.DoubleSide })
  );
  btnPrev3D.position.set(-PAGE_W - 0.16, 0, 0.03);
  btnPrev3D.userData.bookAction = 'prev';
  btnPrev3D.userData.bookLabel = 'Lật trang trước';
  vr3DBookGroup.add(btnPrev3D);

  const btnNext3D = new THREE.Mesh(
    new THREE.PlaneGeometry(0.18, 0.18),
    new THREE.MeshBasicMaterial({ map: make3DBookBtnCanvas('▶', 'rgba(139,30,36,0.94)', '#E5C466', '#FFFFFF'), transparent: true, side: THREE.DoubleSide })
  );
  btnNext3D.position.set(PAGE_W + 0.16, 0, 0.03);
  btnNext3D.userData.bookAction = 'next';
  btnNext3D.userData.bookLabel = 'Lật trang sau';
  vr3DBookGroup.add(btnNext3D);

  const btnClose3D = new THREE.Mesh(
    new THREE.PlaneGeometry(0.14, 0.14),
    new THREE.MeshBasicMaterial({ map: make3DBookBtnCanvas('✕', 'rgba(16,35,64,0.92)', '#F87171', '#FECACA'), transparent: true, side: THREE.DoubleSide })
  );
  btnClose3D.position.set(PAGE_W + 0.14, PAGE_H / 2 + 0.05, 0.03);
  btnClose3D.userData.bookAction = 'close';
  btnClose3D.userData.bookLabel = 'Đóng sách 3D';
  vr3DBookGroup.add(btnClose3D);

  const btnAudio3D = new THREE.Mesh(
    new THREE.PlaneGeometry(0.15, 0.15),
    new THREE.MeshBasicMaterial({ map: make3DBookBtnCanvas('🔊', 'rgba(139,30,36,0.94)', '#E5C466', '#FFFFFF'), transparent: true, side: THREE.DoubleSide })
  );
  btnAudio3D.position.set(0, -PAGE_H / 2 - 0.11, 0.03);
  btnAudio3D.visible = false;
  btnAudio3D.userData.bookAction = 'audio';
  btnAudio3D.userData.bookLabel = 'Nghe / dừng thuyết minh';
  vr3DBookGroup.add(btnAudio3D);

  const vr3DBookMeshes = [leftPageMesh, rightPageMesh, btnPrev3D, btnNext3D, btnClose3D, btnAudio3D];

  function syncScriptAudioUI() {
    const playing = Boolean((scriptAudioEl && !scriptAudioEl.paused) || (vr3DBook.mode === 'script' && isSpeaking));
    const hudAudioBtn = document.getElementById('vr3DBookAudioBtn');
    if (hudAudioBtn) hudAudioBtn.textContent = playing ? '⏹ Dừng nghe' : '🔊 Nghe audio';
    btnAudio3D.material.map = make3DBookBtnCanvas(
      playing ? '⏹' : '🔊',
      playing ? 'rgba(197,155,39,0.95)' : 'rgba(139,30,36,0.94)',
      '#E5C466',
      playing ? '#102340' : '#FFFFFF'
    );
    btnAudio3D.material.needsUpdate = true;
  }

  function stopScriptAudio() {
    if (scriptAudioEl) {
      try { scriptAudioEl.pause(); scriptAudioEl.currentTime = 0; } catch (_) {}
      scriptAudioPlaying = false;
    }
    if (vr3DBook.mode === 'script' && isSpeaking) stopSpeech();
    syncScriptAudioUI();
  }

  function toggleVr3DBookAudio(forcePlay = false) {
    if (vr3DBook.mode !== 'script') return;
    const book = SCRIPT_BOOKS[vr3DBook.scriptKey];
    if (!book) return;
    if (window.__vrMusicPause) window.__vrMusicPause();

    if (book.audioUrl) {
      if (scriptAudioEl && !scriptAudioEl.paused && !forcePlay) {
        scriptAudioEl.pause();
        scriptAudioPlaying = false;
        syncScriptAudioUI();
        return;
      }
      if (!scriptAudioEl) scriptAudioEl = new Audio();
      if (scriptAudioEl.src !== book.audioUrl) scriptAudioEl.src = book.audioUrl;
      scriptAudioEl.onended = () => { scriptAudioPlaying = false; syncScriptAudioUI(); };
      scriptAudioEl.onpause = syncScriptAudioUI;
      scriptAudioEl.onplay = syncScriptAudioUI;
      scriptAudioEl.play().then(() => { scriptAudioPlaying = true; syncScriptAudioUI(); }).catch(syncScriptAudioUI);
    } else {
      if (isSpeaking && !forcePlay) {
        stopSpeech();
        syncScriptAudioUI();
        return;
      }
      const textAll = `${book.title}. ${book.pages.map(s => `${s.heading}. ${s.text}`).join(' ')}`;
      speakText(textAll, syncScriptAudioUI, syncScriptAudioUI);
    }
  }

  function getActiveSpreadTex(spreadIdx) {
    if (vr3DBook.mode === 'script') {
      const list = vr3DBook.scriptTextures;
      const lp = list[spreadIdx * 2] || null;
      const rp = list[spreadIdx * 2 + 1] || null;
      return { left: lp, right: rp };
    }
    const lp = spreadLeftPage(spreadIdx);
    const rp = spreadRightPage(spreadIdx);
    return {
      left: lp ? getBookPageTexture(lp) : null,
      right: rp ? getBookPageTexture(rp) : null
    };
  }

  function refreshVr3DBookStaticFaces() {
    const pair = getActiveSpreadTex(vr3DBook.spread);
    coverBoardL.visible = Boolean(pair.left);
    coverBoardR.visible = Boolean(pair.right);
    spineMesh.visible = Boolean(pair.left && pair.right);
    leftPageMesh.visible = Boolean(pair.left);
    rightPageMesh.visible = Boolean(pair.right);
    if (pair.left) { leftPageMat.map = pair.left; leftPageMat.needsUpdate = true; }
    if (pair.right) { rightPageMat.map = pair.right; rightPageMat.needsUpdate = true; }

    btnPrev3D.visible = vr3DBook.spread > 0;
    btnNext3D.visible = vr3DBook.spread < vr3DBook.maxSpread;
    btnAudio3D.visible = vr3DBook.mode === 'script';

    const statusEl = document.getElementById('vr3DBookStatus');
    if (statusEl) {
      if (vr3DBook.mode === 'script') {
        const total = vr3DBook.scriptTextures.length;
        const p1 = vr3DBook.spread * 2 + 1;
        const p2 = Math.min(total, p1 + 1);
        statusEl.textContent = `${SCRIPT_BOOKS[vr3DBook.scriptKey]?.badge?.split('•')[0]?.trim() || 'Thuyết minh'} • Tr ${p1}–${p2}/${total}`;
      } else {
        statusEl.textContent = formatSpreadLabel(spreadToFirstPage(vr3DBook.spread));
      }
    }
  }

  function placeGroupInFrontOfViewer(group, dist, yOffset) {
    if (state.inXR) {
      camera.getWorldPosition(tmpWorldPos);
      camera.getWorldDirection(tmpWorldDir);
      tmpWorldDir.y = 0;
      if (tmpWorldDir.lengthSq() < 0.0001) tmpWorldDir.set(0, 0, -1);
      tmpWorldDir.normalize();
      group.position.set(
        tmpWorldPos.x + tmpWorldDir.x * dist,
        tmpWorldPos.y + (yOffset || -0.04),
        tmpWorldPos.z + tmpWorldDir.z * dist
      );
      group.lookAt(tmpWorldPos.x, group.position.y, tmpWorldPos.z);
    } else {
      const fx = -Math.sin(state.yaw);
      const fz = -Math.cos(state.yaw);
      group.position.set(state.x + fx * dist, EYE_HEIGHT + (yOffset || -0.02), state.z + fz * dist);
      group.rotation.set(0, state.yaw, 0);
    }
  }

  function positionVr3DBookInFront() {
    if (state.inXR) {
      placeGroupInFrontOfViewer(vr3DBookGroup, 1.55, -0.06);
      return;
    }
    const vFovRad = ((camera.fov || 60) * Math.PI) / 180;
    const eyeAspect = state.sbsMode
      ? (window.innerWidth / 2) / Math.max(1, window.innerHeight)
      : window.innerWidth / Math.max(1, window.innerHeight);
    const tanHalfV = Math.tan(vFovRad / 2);
    const tanHalfH = Math.max(0.18, tanHalfV * eyeAspect);
    const halfNeedW = PAGE_W + 0.30; // đủ chỗ cho cả 2 trang mở + 2 nút ◀ ▶
    const halfNeedH = PAGE_H / 2 + 0.20;
    const distW = halfNeedW / (tanHalfH * 0.90);
    const distH = halfNeedH / (tanHalfV * 0.78);
    const dist = Math.max(1.55, Math.min(5.2, Math.max(distW, distH)));
    placeGroupInFrontOfViewer(vr3DBookGroup, dist, -0.02);
  }

  function openVr3DBook(startPage) {
    closeExhibitModal();
    closeVrBookModal();
    stopScriptAudio();
    clearHover();
    stopAutoTour();
    state.tween = null;

    const page1 = Math.max(1, Math.min(BOOK_TOTAL_PAGES, startPage || vrLastBookPage || 1));
    vr3DBook.mode = 'photo';
    vr3DBook.maxSpread = MAX_SPREAD;
    vr3DBook.spread = pageToSpread(page1);
    vrLastBookPage = spreadToFirstPage(vr3DBook.spread);
    vr3DBook.isFlipping = false;
    vr3DBook.isOpen = true;
    vr3DBook.centerOffsetX = vr3DBook.spread === 0 ? -PAGE_W / 2 : (vr3DBook.spread === MAX_SPREAD ? PAGE_W / 2 : 0);
    vr3DBookSlide.position.x = vr3DBook.centerOffsetX;
    flipSheetGroup.visible = false;
    vr3DBookGroup.visible = true;

    preloadBookSpreadTextures(vr3DBook.spread);
    refreshVr3DBookStaticFaces();
    positionVr3DBookInFront();

    document.getElementById('vr3DBookAudioBtn')?.classList.add('hidden');
    document.getElementById('vr3DBookExtBtn')?.classList.add('hidden');
    document.getElementById('vr3DBook2DBtn')?.classList.remove('hidden');
    document.getElementById('vr3DBookHud')?.classList.remove('hidden');
    document.getElementById('vrDock')?.classList.add('hidden');
    if (state.sbsMode && mapBox) mapBox.classList.add('is-collapsed');
    syncVrSoundButtons();
    showToast(state.sbsMode
      ? 'Sách 3D đã mở trong Kính VR! Chạm nửa trái/phải hoặc nút ◀/▶ để lật trang.'
      : 'Đang xem Sách ảnh lật 3D! Bấm “Kính VR” để xem hiệu ứng nổi SBS.');
  }

  function openVr3DScriptBook(key = 'p57') {
    const book = SCRIPT_BOOKS[key] || SCRIPT_BOOKS.p57;
    closeExhibitModal();
    closeVrBookModal();
    closeVrNarratorModal();
    stopScriptAudio();
    clearHover();
    stopAutoTour();
    state.tween = null;
    if (window.__vrMusicPause) window.__vrMusicPause();

    vr3DBook.mode = 'script';
    vr3DBook.scriptKey = SCRIPT_BOOKS[key] ? key : 'p57';
    vr3DBook.scriptTextures = getScriptBookTextures(vr3DBook.scriptKey);
    vr3DBook.maxSpread = Math.max(0, Math.ceil(vr3DBook.scriptTextures.length / 2) - 1);
    vr3DBook.spread = 0;
    vr3DBook.isFlipping = false;
    vr3DBook.isOpen = true;
    vr3DBook.centerOffsetX = 0;
    vr3DBookSlide.position.x = 0;
    flipSheetGroup.visible = false;
    vr3DBookGroup.visible = true;

    refreshVr3DBookStaticFaces();
    positionVr3DBookInFront();
    syncScriptAudioUI();

    document.getElementById('vr3DBookAudioBtn')?.classList.remove('hidden');
    document.getElementById('vr3DBook2DBtn')?.classList.add('hidden');
    document.getElementById('vr3DBookExtBtn')?.classList.toggle('hidden', !book.narrPage);
    document.getElementById('vr3DBookHud')?.classList.remove('hidden');
    document.getElementById('vrDock')?.classList.add('hidden');
    if (state.sbsMode && mapBox) mapBox.classList.add('is-collapsed');
    syncVrSoundButtons();
    if (book.audioUrl) toggleVr3DBookAudio(true);
    showToast(`Đang mở Sách thuyết minh 3D: ${book.title} — Bấm ◀ / ▶ để lật trang!`);
  }

  function closeVr3DBook() {
    if (!vr3DBook.isOpen) return;
    stopScriptAudio();
    vr3DBook.isOpen = false;
    vr3DBook.isFlipping = false;
    vr3DBookGroup.visible = false;
    flipSheetGroup.visible = false;
    if (vr3DBook.mode === 'photo') {
      vrLastBookPage = spreadToFirstPage(vr3DBook.spread);
    }
    document.getElementById('vr3DBookHud')?.classList.add('hidden');
    document.getElementById('vrDock')?.classList.remove('hidden');
  }

  function flipVr3DBook(dir) {
    if (!vr3DBook.isOpen || vr3DBook.isFlipping) return;
    const nextSpread = vr3DBook.spread + (dir > 0 ? 1 : -1);
    if (nextSpread < 0 || nextSpread > vr3DBook.maxSpread) return;

    vr3DBook.isFlipping = true;
    vr3DBook.flipDir = dir > 0 ? 1 : -1;
    vr3DBook.flipFromSpread = vr3DBook.spread;
    vr3DBook.flipToSpread = nextSpread;
    vr3DBook.flipProgress = vr3DBook.flipDir > 0 ? 0 : 1;

    if (vr3DBook.mode === 'photo') preloadBookSpreadTextures(nextSpread);
    playVrFlipSound();

    const curPair = getActiveSpreadTex(vr3DBook.flipFromSpread);
    const nextPair = getActiveSpreadTex(nextSpread);

    if (vr3DBook.flipDir > 0) {
      // Lật tiến (phải -> trái): mặt trước = trang phải cũ, mặt sau = trang trái mới, bên dưới phải = trang phải mới
      flipFrontMat.map = curPair.right; flipFrontMat.needsUpdate = true;
      flipBackMat.map = nextPair.left; flipBackMat.needsUpdate = true;
      coverBoardR.visible = Boolean(nextPair.right);
      rightPageMesh.visible = Boolean(nextPair.right);
      if (nextPair.right) { rightPageMat.map = nextPair.right; rightPageMat.needsUpdate = true; }
      spineMesh.visible = true;
    } else {
      // Lật lùi (trái -> phải): mặt trước = trang phải mới, mặt sau = trang trái cũ, bên dưới trái = trang trái mới
      flipFrontMat.map = nextPair.right; flipFrontMat.needsUpdate = true;
      flipBackMat.map = curPair.left; flipBackMat.needsUpdate = true;
      coverBoardL.visible = Boolean(nextPair.left);
      leftPageMesh.visible = Boolean(nextPair.left);
      if (nextPair.left) { leftPageMat.map = nextPair.left; leftPageMat.needsUpdate = true; }
      spineMesh.visible = true;
    }

    deformFlipSheet(vr3DBook.flipProgress);
    flipSheetGroup.visible = true;
    const statusEl = document.getElementById('vr3DBookStatus');
    if (statusEl) {
      if (vr3DBook.mode === 'script') {
        const total = vr3DBook.scriptTextures.length;
        const p1 = nextSpread * 2 + 1;
        const p2 = Math.min(total, p1 + 1);
        statusEl.textContent = `${SCRIPT_BOOKS[vr3DBook.scriptKey]?.badge?.split('•')[0]?.trim() || 'Thuyết minh'} • Tr ${p1}–${p2}/${total}`;
      } else {
        statusEl.textContent = formatSpreadLabel(spreadToFirstPage(nextSpread));
      }
    }
  }

  onRequestSwitch3DBook = p => openVr3DBook(p);

  function openBookSmart(startPage) {
    if (state.sbsMode) openVr3DBook(startPage);
    else openVrBookModal(startPage);
  }

  // Nút thanh điều khiển Sách 3D
  document.getElementById('vr3DBookPrevBtn')?.addEventListener('click', () => flipVr3DBook(-1));
  document.getElementById('vr3DBookNextBtn')?.addEventListener('click', () => flipVr3DBook(1));
  document.getElementById('vr3DBookAudioBtn')?.addEventListener('click', () => toggleVr3DBookAudio(false));
  document.getElementById('vr3DBookExtBtn')?.addEventListener('click', () => {
    const book = SCRIPT_BOOKS[vr3DBook.scriptKey];
    if (!book || !book.narrPage) return;
    const p = book.narrPage;
    closeVr3DBook();
    openVrNarratorModal(p);
  });
  document.getElementById('vr3DBookRecenterBtn')?.addEventListener('click', positionVr3DBookInFront);
  document.getElementById('vr3DBookCloseBtn')?.addEventListener('click', closeVr3DBook);
  document.getElementById('vr3DBook2DBtn')?.addEventListener('click', () => {
    const pg = spreadToFirstPage(vr3DBook.spread);
    closeVr3DBook();
    openVrBookModal(pg);
  });
  document.getElementById('vr3DBookSoundBtn')?.addEventListener('click', () => {
    vrBookSoundEnabled = !vrBookSoundEnabled;
    syncVrSoundButtons();
    if (vrBookSoundEnabled) playVrFlipSound();
  });

  // -------------------- BẢNG THÔNG TIN HIỆN VẬT 3D (DÙNG TRONG META QUEST 2 WEBXR) --------------------
  const vr3DInfo = { isOpen: false, exhibitIdx: 0 };
  const vr3DInfoGroup = new THREE.Group();
  vr3DInfoGroup.visible = false;
  scene.add(vr3DInfoGroup);

  const infoCanvas = document.createElement('canvas');
  infoCanvas.width = 1280;
  infoCanvas.height = 800;
  const infoCtx = infoCanvas.getContext('2d');
  const infoTex = new THREE.CanvasTexture(infoCanvas);
  infoTex.colorSpace = THREE.SRGBColorSpace;
  infoTex.anisotropy = maxAniso;

  const infoBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(1.62, 1.01),
    new THREE.MeshBasicMaterial({ map: infoTex, side: THREE.DoubleSide })
  );
  vr3DInfoGroup.add(infoBoard);

  const infoFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.68, 1.07, 0.028),
    matGold
  );
  infoFrame.position.z = -0.018;
  vr3DInfoGroup.add(infoFrame);

  function makeInfoActionBtn(label, xPos, bg, border, txtColor, action) {
    const c = document.createElement('canvas');
    c.width = 320;
    c.height = 86;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bg;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(6, 6, 308, 74, 22);
    else ctx.rect(6, 6, 308, 74);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = border;
    ctx.stroke();
    ctx.fillStyle = txtColor;
    ctx.font = 'bold 28px "Be Vietnam Pro", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 160, 44);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(0.36, 0.098),
      new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide })
    );
    m.position.set(xPos, -0.60, 0.015);
    m.userData.infoAction = action;
    vr3DInfoGroup.add(m);
    return m;
  }

  const vr3DInfoMeshes = [
    makeInfoActionBtn('← Trước', -0.58, '#1B365D', '#E5C466', '#FFFFFF', 'prev'),
    makeInfoActionBtn('🔊 Thuyết minh', -0.18, '#8B1E24', '#E5C466', '#E5C466', 'speak'),
    makeInfoActionBtn('Tiếp →', 0.22, '#C59B27', '#FFF3C4', '#102340', 'next'),
    makeInfoActionBtn('✕ Đóng', 0.60, '#102340', '#F87171', '#FECACA', 'close')
  ];

  const infoImgCache = new Map();
  function drawVr3DInfoPanel(item) {
    if (!item) return;
    const ctx = infoCtx;
    const W = infoCanvas.width;
    const H = infoCanvas.height;

    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#0E203C');
    grad.addColorStop(0.6, '#1B365D');
    grad.addColorStop(1, '#581217');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = '#E5C466';
    ctx.lineWidth = 8;
    ctx.strokeRect(18, 18, W - 36, H - 36);

    // Khung ảnh bên trái
    const px = 52; const py = 128; const pw = 490; const ph = 560;
    ctx.fillStyle = '#091527';
    ctx.fillRect(px, py, pw, ph);
    ctx.strokeStyle = 'rgba(229,196,102,0.55)';
    ctx.lineWidth = 3;
    ctx.strokeRect(px, py, pw, ph);

    const drawPhoto = img => {
      const iw = img.naturalWidth || img.width;
      const ih = img.naturalHeight || img.height;
      const sc = Math.min((pw - 16) / Math.max(1, iw), (ph - 16) / Math.max(1, ih));
      const dw = iw * sc;
      const dh = ih * sc;
      ctx.drawImage(img, px + (pw - dw) / 2, py + (ph - dh) / 2, dw, dh);
      infoTex.needsUpdate = true;
    };

    if (item.image) {
      const cached = infoImgCache.get(item.image);
      if (cached && cached.complete && cached.naturalWidth > 0) {
        drawPhoto(cached);
      } else if (!cached) {
        const im = new Image();
        im.crossOrigin = 'anonymous';
        im.onload = () => {
          infoImgCache.set(item.image, im);
          if (vr3DInfo.isOpen && EXHIBITS[vr3DInfo.exhibitIdx] === item) drawVr3DInfoPanel(item);
        };
        im.src = item.image;
        infoImgCache.set(item.image, im);
      }
    }

    // Header badge
    ctx.fillStyle = '#C59B27';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(52, 48, 330, 50, 14);
    else ctx.rect(52, 48, 330, 50);
    ctx.fill();
    ctx.fillStyle = '#102340';
    ctx.font = 'bold 24px "Be Vietnam Pro", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(item.badge || 'TƯ LIỆU').toUpperCase().slice(0, 22), 72, 74);

    ctx.fillStyle = '#E5C466';
    ctx.font = 'bold 24px "Be Vietnam Pro", Arial, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${item.period || '1951 – 2026'}  •  ${vr3DInfo.exhibitIdx + 1}/${EXHIBITS.length}`, W - 52, 74);

    // Tiêu đề & nội dung bên phải
    const rx = 582;
    const rw = W - rx - 58;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 42px "Playfair Display", Georgia, serif';
    const tLines = wrapLines(ctx, item.title || '', rw).slice(0, 2);
    let ty = 132;
    tLines.forEach(line => { ctx.fillText(line, rx, ty); ty += 52; });

    ctx.strokeStyle = '#E5C466';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(rx, ty + 6);
    ctx.lineTo(rx + 180, ty + 6);
    ctx.stroke();

    ctx.fillStyle = '#E2E8F0';
    ctx.font = '25px "Be Vietnam Pro", Arial, sans-serif';
    let dy = ty + 32;
    wrapLines(ctx, item.desc || '', rw).slice(0, 7).forEach(line => {
      ctx.fillText(line, rx, dy);
      dy += 36;
    });

    if (Array.isArray(item.highlights) && item.highlights.length > 0 && dy < H - 140) {
      dy += 18;
      ctx.fillStyle = '#E5C466';
      ctx.font = 'bold 22px "Be Vietnam Pro", Arial, sans-serif';
      item.highlights.slice(0, 3).forEach(h => {
        if (dy > H - 72) return;
        const lines = wrapLines(ctx, `✦ ${h}`, rw).slice(0, 2);
        lines.forEach(l => {
          if (dy <= H - 72) { ctx.fillText(l, rx, dy); dy += 32; }
        });
      });
    }

    infoTex.needsUpdate = true;
  }

  function closeVr3DInfoPanel() {
    vr3DInfo.isOpen = false;
    vr3DInfoGroup.visible = false;
    stopSpeech();
  }

  function openVr3DInfoPanel(exhibitId) {
    const idx = EXHIBITS.findIndex(e => e.id === exhibitId);
    if (idx < 0) return;
    closeVr3DBook();
    vr3DInfo.exhibitIdx = idx;
    vr3DInfo.isOpen = true;
    drawVr3DInfoPanel(EXHIBITS[idx]);
    placeGroupInFrontOfViewer(vr3DInfoGroup, 1.85, -0.02);
    vr3DInfoGroup.visible = true;
  }

  function stepVr3DInfoPanel(delta) {
    if (!vr3DInfo.isOpen) return;
    stopSpeech();
    vr3DInfo.exhibitIdx = (vr3DInfo.exhibitIdx + delta + EXHIBITS.length) % EXHIBITS.length;
    drawVr3DInfoPanel(EXHIBITS[vr3DInfo.exhibitIdx]);
  }

  // -------------------- HỖ TRỢ WEBXR / META QUEST 2 (TAY CẦM TOUCH & TIA LASER) --------------------
  const questControllers = [];
  const controllerRayLength = 10;

  function buildQuestController(index) {
    const ctrl = renderer.xr.getController(index);
    ctrl.visible = false;
    cameraRig.add(ctrl);

    // Tia laser chỉ chọn hiện vật
    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0, -controllerRayLength)
    ]);
    const lineMat = new THREE.LineBasicMaterial({ color: '#E5C466', transparent: true, opacity: 0.72 });
    const rayLine = new THREE.Line(lineGeo, lineMat);
    ctrl.add(rayLine);

    // Chấm tròn đầu tia khi chạm mặt vật thể
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 12, 12),
      new THREE.MeshBasicMaterial({ color: '#38BDF8' })
    );
    dot.visible = false;
    ctrl.add(dot);

    // Tay cầm low-poly gọn nhẹ (không cần tải file .glb ngoài)
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.022, 0.14, 10),
      new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.55, metalness: 0.35 })
    );
    handle.rotation.x = Math.PI / 2.2;
    handle.position.set(0, -0.025, 0.04);
    ctrl.add(handle);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.042, 0.008, 8, 20),
      matGold
    );
    ring.position.set(0, 0.01, -0.03);
    ring.rotation.x = Math.PI / 3;
    ctrl.add(ring);

    const getCtrlRay = () => {
      ctrl.getWorldPosition(tmpRayOrigin);
      tmpQuat.setFromRotationMatrix(ctrl.matrixWorld);
      tmpRayDir.set(0, 0, -1).applyQuaternion(tmpQuat).normalize();
      raycaster.set(tmpRayOrigin, tmpRayDir);
    };

    ctrl.addEventListener('selectstart', () => {
      if (!state.inXR) return;
      getCtrlRay();

      if (vr3DInfo.isOpen) {
        const iHits = raycaster.intersectObjects(vr3DInfoMeshes, false);
        if (iHits.length > 0) {
          const act = iHits[0].object.userData.infoAction;
          if (act === 'prev') stepVr3DInfoPanel(-1);
          else if (act === 'next') stepVr3DInfoPanel(1);
          else if (act === 'close') closeVr3DInfoPanel();
          else if (act === 'speak') {
            if (isSpeaking) stopSpeech();
            else {
              const it = EXHIBITS[vr3DInfo.exhibitIdx];
              if (it) speakText(`${it.badge}: ${it.title}. ${it.desc}`);
            }
          }
          return;
        }
      }

      if (vr3DBook.isOpen) {
        const bHits = raycaster.intersectObjects(vr3DBookMeshes.filter(m => m.visible), false);
        if (bHits.length > 0) {
          const act = bHits[0].object.userData.bookAction;
          if (act === 'next') flipVr3DBook(1);
          else if (act === 'prev') flipVr3DBook(-1);
          else if (act === 'audio') toggleVr3DBookAudio(false);
          else if (act === 'close') closeVr3DBook();
        }
        return;
      }

      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      if (hits.length > 0 && hits[0].distance < 15) {
        const ud = hits[0].object.userData;
        if (ud.customAction) {
          handleCustomAction(ud.customAction);
        } else if (ud.exhibitId && ud.exhibitId.startsWith('sach-')) {
          openVr3DBook(vrLastBookPage);
        } else {
          openVr3DInfoPanel(ud.exhibitId);
        }
      }
    });

    ctrl.userData = { rayLine, dot, getCtrlRay };
    questControllers.push(ctrl);
  }
  buildQuestController(0);
  buildQuestController(1);

  function updateQuestControllerRays() {
    if (!state.inXR) return;
    questControllers.forEach(ctrl => {
      ctrl.visible = true;
      const { rayLine, dot, getCtrlRay } = ctrl.userData;
      getCtrlRay();
      let hit = null;
      if (vr3DInfo.isOpen) {
        const h = raycaster.intersectObjects(vr3DInfoMeshes, false);
        if (h.length > 0) hit = h[0];
      } else if (vr3DBook.isOpen) {
        const h = raycaster.intersectObjects(vr3DBookMeshes.filter(m => m.visible), false);
        if (h.length > 0) hit = h[0];
      } else {
        const h = raycaster.intersectObjects(interactiveMeshes, false);
        if (h.length > 0 && h[0].distance < 15) hit = h[0];
      }

      if (hit) {
        const d = Math.min(controllerRayLength, hit.distance);
        rayLine.scale.z = d / controllerRayLength;
        rayLine.material.color.set('#38BDF8');
        dot.position.set(0, 0, -d);
        dot.visible = true;
      } else {
        rayLine.scale.z = 1;
        rayLine.material.color.set('#E5C466');
        dot.visible = false;
      }
    });
  }

  function pollQuestThumbsticks(dt) {
    const session = state.xrSession;
    if (!session || !session.inputSources) return;
    let moveFwd = 0;
    let moveStrafe = 0;
    let turnX = 0;

    for (const src of session.inputSources) {
      const gp = src.gamepad;
      if (!gp || !gp.axes || gp.axes.length < 2) continue;
      // Quest Touch: axes[2], axes[3] là thumbstick chính; fallback axes[0], axes[1]
      const axX = gp.axes.length >= 4 ? gp.axes[2] : gp.axes[0];
      const axY = gp.axes.length >= 4 ? gp.axes[3] : gp.axes[1];
      if (src.handedness === 'left') {
        if (Math.abs(axX) > 0.14) moveStrafe += axX;
        if (Math.abs(axY) > 0.14) moveFwd -= axY;
      } else if (src.handedness === 'right') {
        if (Math.abs(axX) > 0.14) turnX = axX;
      }
    }

    // Comfort snap-turn ±30° bằng cần gạt phải (tránh chóng mặt)
    if (Math.abs(turnX) > 0.65 && state.snapTurnReady) {
      state.yaw -= Math.sign(turnX) * (Math.PI / 6);
      state.snapTurnReady = false;
    } else if (Math.abs(turnX) < 0.3) {
      state.snapTurnReady = true;
    }

    // Di chuyển mượt theo hướng nhìn thực tế của kính Quest 2
    if ((Math.abs(moveFwd) > 0.05 || Math.abs(moveStrafe) > 0.05) && !vr3DBook.isOpen && !vr3DInfo.isOpen) {
      camera.getWorldDirection(tmpWorldDir);
      tmpWorldDir.y = 0;
      if (tmpWorldDir.lengthSq() > 0.0001) tmpWorldDir.normalize();
      tmpRightDir.set(-tmpWorldDir.z, 0, tmpWorldDir.x);
      const speed = 3.2 * dt;
      state.x += (tmpWorldDir.x * moveFwd + tmpRightDir.x * moveStrafe) * speed;
      state.z += (tmpWorldDir.z * moveFwd + tmpRightDir.z * moveStrafe) * speed;
      clampCollision();
    }
  }

  // Phát hiện & kích hoạt nút Vào Meta Quest 2 (WebXR)
  const enterQuestBtn = document.getElementById('enterQuestVrBtn');
  const startQuestBtn = document.getElementById('startQuestVrBtn');

  async function toggleQuestWebXR() {
    if (state.xrSession) {
      try { await state.xrSession.end(); } catch (_) {}
      return;
    }
    if (!navigator.xr) {
      showToast('Trình duyệt hiện tại chưa hỗ trợ WebXR. Hãy mở trang này trên Meta Quest Browser.');
      return;
    }
    try {
      const supported = await navigator.xr.isSessionSupported('immersive-vr');
      if (!supported) {
        showToast('Thiết bị chưa có kính VR WebXR. Bạn vẫn có thể xem bình thường hoặc dùng nút “Kính VR”.');
        return;
      }
      const session = await navigator.xr.requestSession('immersive-vr', {
        optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking']
      });
      state.xrSession = session;
      state.inXR = true;
      state.started = true;
      state.sbsMode = false;
      state.tween = null;
      stopAutoTour();

      // Tắt SBS & modal 2D khi vào không gian WebXR thật của Quest 2
      document.getElementById('vrLanding')?.classList.add('is-hidden');
      document.getElementById('sbsDivider')?.classList.add('hidden');
      document.getElementById('sbsBadge')?.classList.add('hidden');
      document.getElementById('sbsReticleLeft')?.classList.add('hidden');
      document.getElementById('sbsReticleRight')?.classList.add('hidden');
      sbsBtn?.classList.remove('is-active');
      const had2DBookOpen = isVrBookModalOpen();
      closeExhibitModal();
      closeVrBookModal();

      // Đặt lại rig ở vị trí người dùng đứng (floor level y = 0)
      cameraRig.position.set(state.x, 0, state.z);
      cameraRig.rotation.set(0, state.yaw, 0);
      camera.position.set(0, EYE_HEIGHT, 0);
      camera.rotation.set(0, 0, 0);

      await renderer.xr.setSession(session);
      if (window.__vrMusicAutoStart) window.__vrMusicAutoStart();
      if (had2DBookOpen || vr3DBook.isOpen) {
        openVr3DBook(vrLastBookPage);
      }

      session.addEventListener('end', () => {
        state.xrSession = null;
        state.inXR = false;
        questControllers.forEach(c => { c.visible = false; });
        closeVr3DInfoPanel();
        cameraRig.position.set(0, 0, 0);
        cameraRig.rotation.set(0, 0, 0);
        camera.position.set(state.x, EYE_HEIGHT, state.z);
        camera.rotation.set(state.pitch, state.yaw, 0);
        if (vr3DBook.isOpen) positionVr3DBookInFront();
        renderer.setSize(window.innerWidth, window.innerHeight);
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        showToast('Đã thoát chế độ Meta Quest VR.');
      });
    } catch (err) {
      showToast('Không thể khởi tạo phiên WebXR trên kính VR. Vui lòng thử lại trong Meta Quest Browser.');
    }
  }

  enterQuestBtn?.addEventListener('click', toggleQuestWebXR);
  startQuestBtn?.addEventListener('click', toggleQuestWebXR);

  if (navigator.xr && typeof navigator.xr.isSessionSupported === 'function') {
    navigator.xr.isSessionSupported('immersive-vr').then(ok => {
      if (ok) {
        enterQuestBtn?.classList.remove('hidden');
        startQuestBtn?.classList.remove('hidden');
      }
    }).catch(() => {});
  }

  // -------------------- RAYCASTING HOVER & CHẠM --------------------
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let hoveredMesh = null;
  const hoverTooltip = document.getElementById('hoverTooltip');

  function clearHover() {
    if (hoveredMesh) {
      const hl = highlightMap.get(hoveredMesh);
      if (hl && hl.material) hl.material.opacity = 0;
      hoveredMesh = null;
    }
    canvas.classList.remove('is-hovering-exhibit');
    if (hoverTooltip) hoverTooltip.classList.add('hidden');
  }

  function updateHoverAtClient(clientX, clientY) {
    if (!state.started || document.getElementById('exhibitModal').classList.contains('is-open') || isVrBookModalOpen()) {
      clearHover();
      return;
    }
    const rect = canvas.getBoundingClientRect();
    if (state.sbsMode) {
      pointer.set(0, 0);
    } else {
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    }

    raycaster.setFromCamera(pointer, camera);
    if (vr3DBook.isOpen) {
      const bHits = raycaster.intersectObjects(vr3DBookMeshes.filter(m => m.visible), false);
      if (bHits.length > 0) {
        const obj = bHits[0].object;
        canvas.classList.add('is-hovering-exhibit');
        if (hoverTooltip) {
          hoverTooltip.textContent = obj.userData.bookLabel
            || (obj.userData.bookAction === 'prev' ? 'Chạm lật trang trước' : 'Chạm lật trang sau');
          hoverTooltip.classList.remove('hidden');
        }
      } else {
        clearHover();
      }
      return;
    }

    const hits = raycaster.intersectObjects(interactiveMeshes, false);
    if (hits.length > 0 && hits[0].distance < 15) {
      const obj = hits[0].object;
      if (hoveredMesh !== obj) {
        clearHover();
        hoveredMesh = obj;
        const hl = highlightMap.get(obj);
        if (hl && hl.material) hl.material.opacity = 0.42;
      }
      canvas.classList.add('is-hovering-exhibit');
      if (hoverTooltip) {
        hoverTooltip.textContent = obj.userData.exhibitId && obj.userData.exhibitId.startsWith('sach-')
          ? `Chạm mở: ${obj.userData.exhibitTitle || 'Sách ảnh 56 trang'}`
          : `Chạm xem: ${obj.userData.exhibitTitle || ''}`;
        hoverTooltip.classList.remove('hidden');
      }
    } else {
      clearHover();
    }
  }

  // -------------------- ĐIỀU KHIỂN CHUỘT, CẢM ỨNG, BÀN PHÍM & JOYSTICK --------------------
  canvas.addEventListener('pointerdown', e => {
    if (!state.started) return;
    stopAutoTour();
    state.tween = null;
    state.isDragging = true;
    state.dragMoved = 0;
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    canvas.classList.add('is-dragging');
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
  });

  canvas.addEventListener('pointermove', e => {
    if (!state.isDragging) {
      if (e.pointerType === 'mouse') updateHoverAtClient(e.clientX, e.clientY);
      return;
    }
    const dx = e.clientX - state.lastX;
    const dy = e.clientY - state.lastY;
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    state.dragMoved += Math.hypot(dx, dy);

    const sens = e.pointerType === 'touch' ? 0.0052 : 0.0042;
    state.yaw -= dx * sens;
    state.pitch = Math.max(-0.85, Math.min(0.85, state.pitch - dy * sens));
  });

  const endDrag = e => {
    if (!state.isDragging) return;
    state.isDragging = false;
    canvas.classList.remove('is-dragging');
    try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}

    // Phân biệt chạm/click ngắn (< 8px) với thao tác xoay camera
    if (state.dragMoved < 8) {
      const rect = canvas.getBoundingClientRect();
      if (state.sbsMode) {
        pointer.set(0, 0);
      } else {
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      }
      raycaster.setFromCamera(pointer, camera);

      // Ưu tiên tương tác Sách ảnh 3D nổi khi đang mở
      if (vr3DBook.isOpen) {
        const bHits = raycaster.intersectObjects(vr3DBookMeshes.filter(m => m.visible), false);
        if (bHits.length > 0) {
          const act = bHits[0].object.userData.bookAction;
          if (act === 'next') flipVr3DBook(1);
          else if (act === 'prev') flipVr3DBook(-1);
          else if (act === 'audio') toggleVr3DBookAudio(false);
          else if (act === 'close') closeVr3DBook();
        } else if (state.sbsMode) {
          // Trong kính VR, chạm nửa phải = trang sau, nửa trái = trang trước cho cực dễ dùng
          if (e.clientX >= rect.left + rect.width / 2) flipVr3DBook(1);
          else flipVr3DBook(-1);
        }
        return;
      }

      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      if (hits.length > 0 && hits[0].distance < 15) {
        const ud = hits[0].object.userData;
        if (ud.customAction) {
          handleCustomAction(ud.customAction);
        } else if (ud.exhibitId && ud.exhibitId.startsWith('sach-')) {
          openBookSmart(vrLastBookPage);
        } else {
          openExhibitModal(ud.exhibitId);
        }
      }
    }
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', e => {
    if (isVrBookModalOpen()) {
      if (e.key === 'Escape') { closeVrBookModal(); return; }
      if (e.key === 'ArrowRight' && vrFlipBookApi) { e.preventDefault(); vrFlipBookApi.flipNext('top'); }
      if (e.key === 'ArrowLeft' && vrFlipBookApi) { e.preventDefault(); vrFlipBookApi.flipPrev('top'); }
      return;
    }
    if (vr3DBook.isOpen) {
      if (e.key === 'Escape') { closeVr3DBook(); return; }
      if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); flipVr3DBook(1); return; }
      if (e.key === 'ArrowLeft') { e.preventDefault(); flipVr3DBook(-1); return; }
    }
    if (vrPhotoModal?.classList.contains('is-open')) {
      if (e.key === 'Escape') { closeVrPhotoModal(); return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); stepVrPhoto(1); return; }
      if (e.key === 'ArrowLeft') { e.preventDefault(); stepVrPhoto(-1); return; }
    }
    if (e.key === 'Escape') {
      if (vrPortalModal?.classList.contains('is-open')) { closeVrPortalModal(); return; }
      if (vrNarrModal?.classList.contains('is-open')) { closeVrNarratorModal(); return; }
      if (vrScriptModal?.classList.contains('is-open')) { closeVrScriptModal(); return; }
      if (vrVidModal?.classList.contains('is-open')) { vrVidPlayer?.pause(); vrVidModal.classList.remove('is-open'); return; }
      if (vrDeckModal?.classList.contains('is-open')) { vrDeckModal.classList.remove('is-open'); return; }
      if (vrQuizModal?.classList.contains('is-open')) { vrQuizModal.classList.remove('is-open'); return; }
      closeExhibitModal();
      return;
    }
    const k = e.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
      state.keys[k] = true;
      if (state.started && !document.getElementById('exhibitModal').classList.contains('is-open')) {
        stopAutoTour();
        state.tween = null;
      }
    }
  });
  window.addEventListener('keyup', e => { state.keys[e.key.toLowerCase()] = false; });

  // Virtual Joystick mobile
  const joyZone = document.getElementById('joystickZone');
  const joyKnob = document.getElementById('joystickKnob');
  let joyPointerId = null;
  const maxJoyR = 34;

  function resetJoy() {
    joyPointerId = null;
    state.joyX = 0;
    state.joyY = 0;
    if (joyKnob) joyKnob.style.transform = 'translate(0px, 0px)';
  }
  if (joyZone) {
    joyZone.addEventListener('pointerdown', e => {
      e.stopPropagation();
      stopAutoTour();
      state.tween = null;
      joyPointerId = e.pointerId;
      try { joyZone.setPointerCapture(e.pointerId); } catch (_) {}
      moveJoy(e);
    });
    const moveJoy = e => {
      if (joyPointerId !== e.pointerId) return;
      const rect = joyZone.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = e.clientX - cx;
      let dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxJoyR) {
        dx = (dx / dist) * maxJoyR;
        dy = (dy / dist) * maxJoyR;
      }
      state.joyX = dx / maxJoyR;
      state.joyY = dy / maxJoyR;
      if (joyKnob) joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    };
    joyZone.addEventListener('pointermove', moveJoy);
    joyZone.addEventListener('pointerup', resetJoy);
    joyZone.addEventListener('pointercancel', resetJoy);
  }

  // -------------------- MINI-MAP 2D THỜI GIAN THỰC --------------------
  const mapCanvas = document.getElementById('miniMapCanvas');
  const mapCtx = mapCanvas ? mapCanvas.getContext('2d') : null;
  const mapBox = document.getElementById('miniMapBox');
  const mapToggleBtn = document.getElementById('toggleMapBtn');

  // Thu gọn mini-map mặc định trên màn hình hẹp để thoáng góc nhìn
  if (window.innerWidth < 560 && mapBox && mapToggleBtn) {
    mapBox.classList.add('is-collapsed');
    mapToggleBtn.classList.remove('is-active');
  }
  if (mapToggleBtn && mapBox) {
    mapToggleBtn.addEventListener('click', () => {
      const collapsed = mapBox.classList.toggle('is-collapsed');
      mapToggleBtn.classList.toggle('is-active', !collapsed);
    });
  }

  function drawMiniMap() {
    if (!mapCtx || !mapBox || mapBox.classList.contains('is-collapsed')) return;
    const w = mapCanvas.width;
    const h = mapCanvas.height;
    const pad = 14;
    // Toàn mặt bằng mở rộng cả 2 cánh: x ∈ [-23.6, +23.6] (47.2m), z ∈ [-13.8, +26.4] (40.2m)
    const minX = -23.6; const spanX = 47.2;
    const minZ = -13.8; const spanZ = 40.4;
    const scale = Math.min((w - pad * 2) / spanX, (h - pad * 2) / spanZ);
    const ox = (w - spanX * scale) / 2;
    const oy = (h - spanZ * scale) / 2;
    const tx = wx => ox + (wx - minX) * scale;
    const tz = wz => oy + (wz - minZ) * scale;

    mapCtx.clearRect(0, 0, w, h);
    mapCtx.fillStyle = '#0B1930';
    mapCtx.fillRect(0, 0, w, h);

    // Sân Cổng chào phía dưới
    mapCtx.fillStyle = 'rgba(203,213,225,0.22)';
    mapCtx.fillRect(tx(-9.2), tz(13.0), 18.4 * scale, 11.8 * scale);
    mapCtx.strokeStyle = 'rgba(229,196,102,0.55)';
    mapCtx.lineWidth = 2;
    mapCtx.strokeRect(tx(-9.2), tz(13.0), 18.4 * scale, 11.8 * scale);
    mapCtx.fillStyle = '#E5C466';
    mapCtx.font = 'bold 13px "Be Vietnam Pro", Arial, sans-serif';
    mapCtx.textAlign = 'center'; mapCtx.textBaseline = 'middle';
    mapCtx.fillText('CỔNG CHÀO', tx(0), tz(19.0));

    // Sảnh trung tâm
    mapCtx.fillStyle = 'rgba(27,54,93,0.55)';
    mapCtx.fillRect(tx(-10), tz(-13), 20 * scale, 26 * scale);
    mapCtx.strokeStyle = 'rgba(229,196,102,0.65)';
    mapCtx.lineWidth = 2;
    mapCtx.strokeRect(tx(-10), tz(-13), 20 * scale, 26 * scale);

    // Cụm trung tâm 75 năm giữa sảnh
    mapCtx.fillStyle = PALETTE.red;
    mapCtx.fillRect(tx(-5.2), tz(-2.6), 10.4 * scale, 5.8 * scale);
    mapCtx.strokeStyle = PALETTE.goldLight;
    mapCtx.strokeRect(tx(-5.2), tz(-2.6), 10.4 * scale, 5.8 * scale);

    // 06 phòng chuyên đề mở rộng hai bên cánh (P1: 11.5×8m, P2–P6: 9.5×8m)
    mapCtx.font = 'bold 14px "Be Vietnam Pro", Arial, sans-serif';
    ROOM_SPEC.forEach(rm => {
      const rx = rm.side < 0 ? -(ROOM.halfW + rm.rd) : ROOM.halfW;
      const stepIdx = TOUR_ORDER.indexOf(rm.id);
      const locked = state.tourMode === 'guided' && stepIdx > state.maxUnlockedStep;
      mapCtx.fillStyle = locked ? 'rgba(51,65,85,0.65)' : rm.accent;
      mapCtx.fillRect(tx(rx), tz(rm.cz - rm.rw / 2), rm.rd * scale, rm.rw * scale);
      mapCtx.strokeStyle = locked ? 'rgba(148,163,184,0.5)' : PALETTE.goldLight;
      mapCtx.lineWidth = 1.6;
      mapCtx.strokeRect(tx(rx), tz(rm.cz - rm.rw / 2), rm.rd * scale, rm.rw * scale);
      mapCtx.fillStyle = locked ? '#CBD5E1' : '#FFFFFF';
      mapCtx.fillText(locked ? '🔒' : rm.short.replace('P.0', 'P'), tx(rx + rm.rd / 2), tz(rm.cz));
    });

    // Vị trí & hướng nhìn người xem
    const vx = tx(state.x);
    const vz = tz(state.z);
    const dirX = -Math.sin(state.yaw);
    const dirZ = -Math.cos(state.yaw);
    const ang = Math.atan2(dirZ, dirX);

    mapCtx.fillStyle = 'rgba(14,165,233,0.32)';
    mapCtx.beginPath();
    mapCtx.moveTo(vx, vz);
    mapCtx.arc(vx, vz, 30, ang - 0.48, ang + 0.48);
    mapCtx.closePath();
    mapCtx.fill();

    mapCtx.fillStyle = '#38BDF8';
    mapCtx.beginPath();
    mapCtx.arc(vx, vz, 6.5, 0, Math.PI * 2);
    mapCtx.fill();
    mapCtx.strokeStyle = '#FFFFFF';
    mapCtx.lineWidth = 2;
    mapCtx.stroke();
  }

  // -------------------- NÚT HUD, SBS VR & TOÀN MÀN HÌNH --------------------
  document.querySelectorAll('#vrDock .dock-btn[data-tp]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.tp;
      if (state.tourMode === 'guided') {
        const idx = TOUR_ORDER.indexOf(targetId);
        if (idx > state.maxUnlockedStep) {
          showToast('Chế độ Hướng dẫn: hãy bấm “Tiếp theo →” để đi tuần tự từng phòng!');
          return;
        }
        stopAutoTour();
        enterStep(Math.max(0, idx), { duration: 1.15, autoSpeak: true });
        return;
      }
      stopAutoTour();
      teleportTo(targetId);
    });
  });
  document.getElementById('autoTourBtn')?.addEventListener('click', toggleAutoTour);

  const sbsBtn = document.getElementById('toggleSbsBtn');
  const sbsDivider = document.getElementById('sbsDivider');
  const sbsBadge = document.getElementById('sbsBadge');
  const sbsRetL = document.getElementById('sbsReticleLeft');
  const sbsRetR = document.getElementById('sbsReticleRight');
  sbsBtn?.addEventListener('click', () => {
    state.sbsMode = !state.sbsMode;
    sbsBtn.classList.toggle('is-active', state.sbsMode);
    sbsDivider?.classList.toggle('hidden', !state.sbsMode);
    sbsBadge?.classList.toggle('hidden', !state.sbsMode);
    sbsRetL?.classList.toggle('hidden', !state.sbsMode);
    sbsRetR?.classList.toggle('hidden', !state.sbsMode);
    if (!state.sbsMode) {
      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, window.innerWidth, window.innerHeight);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      if (vr3DBook.isOpen) positionVr3DBookInFront();
    } else {
      // Thu gọn mini-map & bảng nhạc trong chế độ Kính VR để không che mắt
      if (mapBox) {
        mapBox.classList.add('is-collapsed');
        mapToggleBtn?.classList.remove('is-active');
      }
      document.getElementById('vrMusicPanel')?.classList.add('hidden');
      // Nếu đang mở modal sách ảnh 2D mà bật Kính VR -> tự chuyển mượt sang sách lật cong 3D nổi trong cảnh VR
      if (isVrBookModalOpen()) {
        openVr3DBook(vrLastBookPage);
      } else if (vr3DBook.isOpen) {
        positionVr3DBookInFront();
      }
      showToast('Đã bật Kính VR (SBS)! Đưa tâm ngắm vàng vào hiện vật / sách ảnh rồi chạm để mở & lật.');
    }
  });

  const fsBtn = document.getElementById('toggleFsBtn');
  fsBtn?.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {
        showToast('Trình duyệt không cho phép bật toàn màn hình tự động.');
      });
    } else {
      document.exitFullscreen?.();
    }
  });

  // Đóng/mở & nút điều khiển Modal hiện vật
  document.getElementById('closeExhibitBtn')?.addEventListener('click', closeExhibitModal);
  document.getElementById('exhibitCloseFooterBtn')?.addEventListener('click', closeExhibitModal);
  document.getElementById('exhibitModal')?.addEventListener('click', e => {
    if (e.target.id === 'exhibitModal') closeExhibitModal();
  });
  document.getElementById('exhibitPrevBtn')?.addEventListener('click', () => stepExhibitModal(-1));
  document.getElementById('exhibitNextBtn')?.addEventListener('click', () => stepExhibitModal(1));
  document.getElementById('exhibitSpeakBtn')?.addEventListener('click', () => {
    if (isSpeaking) { stopSpeech(); return; }
    const item = EXHIBITS[activeExhibitIndex];
    if (!item) return;
    speakText(
      `${item.badge}: ${item.title}. ${item.desc}`,
      () => { document.getElementById('exhibitSpeakLabel').textContent = 'Dừng đọc'; },
      () => { document.getElementById('exhibitSpeakLabel').textContent = 'Nghe thuyết minh'; }
    );
  });

  // Resize
  window.addEventListener('resize', () => {
    if (state.inXR) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h);
    camera.aspect = state.sbsMode ? (w / 2) / h : w / h;
    camera.updateProjectionMatrix();
    if (vr3DBook.isOpen) positionVr3DBookInFront();
  });

  // -------------------- VÒNG LẶP RENDER 60FPS --------------------
  const leftCam = new THREE.PerspectiveCamera();
  const rightCam = new THREE.PerspectiveCamera();
  let lastFrame = performance.now();
  let lastMiniMapTime = 0;
  let rafId = 0;

  function renderScene() {
    if (state.inXR) {
      renderer.render(scene, camera);
      return;
    }
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (!state.sbsMode) {
      renderer.setScissorTest(false);
      renderer.setViewport(0, 0, w, h);
      renderer.render(scene, camera);
      return;
    }

    // Dual-viewport SBS Stereo cho kính VR điện thoại
    const halfW = Math.floor(w / 2);
    const ipdHalf = 0.032;
    const rightVec = new THREE.Vector3(Math.cos(state.yaw), 0, -Math.sin(state.yaw)).multiplyScalar(ipdHalf);

    leftCam.copy(camera);
    leftCam.aspect = halfW / h;
    leftCam.position.sub(rightVec);
    leftCam.updateProjectionMatrix();

    rightCam.copy(camera);
    rightCam.aspect = halfW / h;
    rightCam.position.add(rightVec);
    rightCam.updateProjectionMatrix();

    renderer.setScissorTest(true);
    renderer.setScissor(0, 0, halfW, h);
    renderer.setViewport(0, 0, halfW, h);
    renderer.render(scene, leftCam);

    renderer.setScissor(halfW, 0, w - halfW, h);
    renderer.setViewport(halfW, 0, w - halfW, h);
    renderer.render(scene, rightCam);
    renderer.setScissorTest(false);
  }

  function animate(now) {
    const tNow = typeof now === 'number' ? now : performance.now();
    const dt = Math.min(0.05, (tNow - lastFrame) / 1000);
    lastFrame = tNow;

    if (state.inXR) {
      pollQuestThumbsticks(dt);
      updateQuestControllerRays();
    }

    // Cờ đỏ sao vàng tung bay nhẹ ngoài Cổng chào
    gateFlags.forEach((f, fi) => {
      f.rotation.y = Math.sin(tNow * 0.0024 + fi * 0.9) * 0.14;
    });

    // Xoay nhẹ huy chương phần thưởng trong lồng kính
    awardExhibits.forEach((_, idx) => {
      const vit = interactiveMeshes.find(m => m.userData.exhibitId === `thuong-${idx + 1}`);
      if (vit && vit.parent && vit.parent.children[2]) {
        vit.parent.children[2].rotation.y += dt * 0.55;
      }
    });

    // Hoạt ảnh lật trang cong 3D của Sách ảnh & Sách Thuyết minh trong VR / Kính VR SBS
    if (vr3DBook.isOpen) {
      const targetOff = vr3DBook.mode === 'script'
        ? 0
        : (vr3DBook.isFlipping
          ? (vr3DBook.flipToSpread === 0 ? -PAGE_W / 2 : (vr3DBook.flipToSpread === vr3DBook.maxSpread ? PAGE_W / 2 : 0))
          : (vr3DBook.spread === 0 ? -PAGE_W / 2 : (vr3DBook.spread === vr3DBook.maxSpread ? PAGE_W / 2 : 0)));
      vr3DBook.centerOffsetX += (targetOff - vr3DBook.centerOffsetX) * Math.min(1, dt * 6);
      vr3DBookSlide.position.x = vr3DBook.centerOffsetX;

      if (vr3DBook.isFlipping) {
        const step = dt / vr3DBook.flipDuration;
        vr3DBook.flipProgress += vr3DBook.flipDir > 0 ? step : -step;
        if ((vr3DBook.flipDir > 0 && vr3DBook.flipProgress >= 1) || (vr3DBook.flipDir < 0 && vr3DBook.flipProgress <= 0)) {
          vr3DBook.isFlipping = false;
          vr3DBook.spread = vr3DBook.flipToSpread;
          if (vr3DBook.mode === 'photo') vrLastBookPage = spreadToFirstPage(vr3DBook.spread);
          flipSheetGroup.visible = false;
          refreshVr3DBookStaticFaces();
        } else {
          const raw = vr3DBook.flipProgress;
          const eased = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
          deformFlipSheet(eased);
        }
      }
    }

    if (!state.inXR && state.started && !document.getElementById('exhibitModal').classList.contains('is-open') && !isVrBookModalOpen() && !vr3DBook.isOpen) {
      if (state.tween) {
        const t = Math.min(1, (tNow - state.tween.startTime) / state.tween.duration);
        const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        state.x = state.tween.fromX + (state.tween.toX - state.tween.fromX) * ease;
        state.z = state.tween.fromZ + (state.tween.toZ - state.tween.fromZ) * ease;
        state.yaw = state.tween.fromYaw + state.tween.dYaw * ease;
        state.pitch = state.tween.fromPitch + (state.tween.toPitch - state.tween.fromPitch) * ease;
        if (t >= 1) state.tween = null;
      } else {
        // Tự động lướt qua các góc quay khớp lời thuyết minh, sau khi đọc xong mới chuyển sang phòng tiếp theo
        if (state.autoTour) {
          const curStep = GUIDED_STEPS[state.guidedStep];
          const shots = (curStep && curStep.shots) || [];
          const curShot = shots[state.currentShotIdx];
          state.tourShotTimer += dt;
          if (curShot && state.currentShotIdx < shots.length - 1) {
            const shotHasAudio = Boolean(curShot.audioUrl);
            const shotReady = shotHasAudio ? (state.tourSpeechDone || state.tourShotTimer >= (curShot.hold || 12.0)) : (state.tourShotTimer >= (curShot.hold || 5.2));
            if (shotReady && state.tourShotTimer >= 2.6) {
              state.tourShotTimer = 0;
              state.currentShotIdx += 1;
              const nextShot = shots[state.currentShotIdx];
              flyToShot(nextShot, nextShot.duration || 1.9, curStep.id);
              renderGuidedShotUI(curStep);
              if (state.autoVoice && nextShot.audioUrl) {
                narrateCurrentStep();
              }
            }
          } else if (state.currentShotIdx >= shots.length - 1) {
            const minHoldDone = curShot && curShot.audioUrl ? (state.tourShotTimer >= 3.0) : (state.tourShotTimer >= (curShot ? curShot.hold || 5.0 : 5.0));
            if (state.tourSpeechDone) {
              state.tourSpeechWait += dt;
            }
            const maxSpeechWait = (curStep && (curStep.audioUrl || (curShot && curShot.audioUrl))) ? 62 : 28;
            if (minHoldDone && (state.tourSpeechDone ? state.tourSpeechWait >= 1.2 : state.tourShotTimer >= maxSpeechWait)) {
              const nextIdx = (state.guidedStep + 1) % GUIDED_STEPS.length;
              enterStep(nextIdx, { duration: 1.7, autoSpeak: true });
            }
          }
        }

        // Di chuyển bàn phím / virtual joystick
        let forward = 0;
        let strafe = 0;
        if (state.keys['w'] || state.keys['arrowup']) forward += 1;
        if (state.keys['s'] || state.keys['arrowdown']) forward -= 1;
        if (state.keys['d'] || state.keys['arrowright']) strafe += 1;
        if (state.keys['a'] || state.keys['arrowleft']) strafe -= 1;
        forward -= state.joyY;
        strafe += state.joyX;

        const mag = Math.hypot(forward, strafe);
        if (mag > 0.04) {
          const clamped = Math.min(1, mag);
          const fx = -Math.sin(state.yaw);
          const fz = -Math.cos(state.yaw);
          const rx = Math.cos(state.yaw);
          const rz = -Math.sin(state.yaw);
          const speed = 4.6 * dt * clamped;
          state.x += ((fx * forward + rx * strafe) / mag) * speed;
          state.z += ((fz * forward + rz * strafe) / mag) * speed;
          clampCollision();
        }
      }
    }

    if (state.inXR) {
      // Trong WebXR Quest 2: chỉ di chuyển & xoay Rig, KHÔNG ghi đè head-tracking của camera
      cameraRig.position.set(state.x, 0, state.z);
      cameraRig.rotation.set(0, state.yaw, 0);
    } else {
      cameraRig.position.set(0, 0, 0);
      cameraRig.rotation.set(0, 0, 0);
      camera.position.set(state.x, EYE_HEIGHT, state.z);
      camera.rotation.y = state.yaw;
      camera.rotation.x = state.pitch;
    }

    renderScene();
    if (!state.inXR && tNow - lastMiniMapTime > 100) {
      lastMiniMapTime = tNow;
      drawMiniMap();
    }
  }

  // Giải phóng tài nguyên GPU khi rời trang
  window.addEventListener('beforeunload', () => {
    renderer.setAnimationLoop(null);
    cancelAnimationFrame(rafId);
    stopSpeech();
    renderer.dispose();
  });

  // Hoàn tất tải -> kích hoạt 2 chế độ: Tham quan theo hướng dẫn & Tham quan tự do
  setProgress(100, 'Sẵn sàng tham quan Cổng chào, Sảnh trung tâm & 06 phòng!');
  const startGuidedBtn = document.getElementById('startGuidedVrBtn');
  if (startGuidedBtn) {
    startGuidedBtn.disabled = false;
    startGuidedBtn.addEventListener('click', () => {
      state.started = true;
      document.getElementById('vrLanding')?.classList.add('is-hidden');
      joyZone?.classList.add('is-enabled');
      if (window.__vrMusicAutoStart) window.__vrMusicAutoStart(true);
      enterTourMode('guided');
    });
  }
  if (startBtn) {
    startBtn.disabled = false;
    startBtn.addEventListener('click', () => {
      state.started = true;
      document.getElementById('vrLanding')?.classList.add('is-hidden');
      joyZone?.classList.add('is-enabled');
      if (window.__vrMusicAutoStart) window.__vrMusicAutoStart(true);
      enterTourMode('free');
      teleportTo('gate', 0.5);
    });
  }

  renderer.setAnimationLoop(animate);
}

// -------------------- BẢNG CHỌN NHẠC NỀN TRONG VR 3D --------------------
function setupVrMusicPlayer() {
  const tracks = DATA.musicTracks || [];
  const toggleBtn = document.getElementById('toggleMusicBtn');
  const panel = document.getElementById('vrMusicPanel');
  if (!tracks.length || !toggleBtn || !panel) return;

  const STORAGE_KEY = 'csdt_music_state_v1';
  const saved = (() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {}; } catch (_) { return {}; }
  })();

  let idx = Number.isInteger(saved.trackIndex) && saved.trackIndex >= 0 && saved.trackIndex < tracks.length
    ? saved.trackIndex : 0;
  let vol = typeof saved.volume === 'number' && saved.volume >= 0 && saved.volume <= 1 ? saved.volume : 0.34;
  let userPaused = false;
  let pausedByModal = false;
  let unlockArmed = false;

  const audio = new Audio();
  audio.preload = 'auto';
  audio.volume = vol;
  audio.src = tracks[idx].src;

  const titleEl = document.getElementById('vrMusicTitle');
  const artistEl = document.getElementById('vrMusicArtist');
  const playBtn = document.getElementById('vrMusicPlayBtn');
  const seekEl = document.getElementById('vrMusicSeek');
  const curEl = document.getElementById('vrMusicCur');
  const durEl = document.getElementById('vrMusicDur');
  const volEl = document.getElementById('vrMusicVol');
  const listEl = document.getElementById('vrMusicList');
  if (volEl) volEl.value = String(vol);

  const fmt = s => {
    if (!Number.isFinite(s) || s < 0) return '0:00';
    return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  };
  const persist = () => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ trackIndex: idx, volume: vol, userPaused })); } catch (_) {}
  };

  const renderList = () => {
    if (!listEl) return;
    listEl.innerHTML = tracks.map((t, i) => `
      <li>
        <button type="button" data-vr-track="${i}" class="vr-track-item ${i === idx ? 'is-active' : ''}">
          <span class="vr-track-num">${i === idx && !audio.paused ? '♫' : String(i + 1).padStart(2, '0')}</span>
          <span class="min-w-0 flex-1 text-left">
            <span class="block truncate font-semibold">${escapeHtml(t.title)}</span>
            <span class="block truncate text-[10px] opacity-75">${escapeHtml(t.artist)}</span>
          </span>
          <span class="text-[10px] opacity-80 shrink-0">${escapeHtml(t.duration)}</span>
        </button>
      </li>
    `).join('');
    listEl.querySelectorAll('[data-vr-track]').forEach(btn => {
      btn.addEventListener('click', () => loadTrack(Number(btn.dataset.vrTrack), true));
    });
  };

  const sync = () => {
    const t = tracks[idx];
    const playing = !audio.paused;
    if (titleEl) titleEl.textContent = t.title;
    if (artistEl) artistEl.textContent = t.artist;
    if (durEl) durEl.textContent = Number.isFinite(audio.duration) ? fmt(audio.duration) : t.duration;
    if (playBtn) playBtn.textContent = playing ? '⏸' : '▶';
    toggleBtn.classList.toggle('is-active', !panel.classList.contains('hidden') || playing);
    renderList();
  };

  const armGestureUnlock = () => {
    if (unlockArmed) return;
    unlockArmed = true;
    const onFirstGesture = e => {
      if (e.target && e.target.closest && (e.target.closest('#vrMusicPanel') || e.target.closest('#toggleMusicBtn') || e.target.closest('video'))) {
        return;
      }
      if (!userPaused && !pausedByModal && audio.paused) {
        playSafe(false);
      }
      ['pointerdown', 'keydown'].forEach(ev => window.removeEventListener(ev, onFirstGesture));
      unlockArmed = false;
    };
    ['pointerdown', 'keydown'].forEach(ev => window.addEventListener(ev, onFirstGesture, { passive: true }));
  };

  const playSafe = fromUser => {
    if (fromUser) {
      userPaused = false;
      pausedByModal = false;
      persist();
    }
    const p = audio.play();
    if (p && typeof p.then === 'function') {
      p.then(sync).catch(() => {
        if (!userPaused && !pausedByModal) armGestureUnlock();
        sync();
      });
    } else {
      sync();
    }
  };

  const loadTrack = (newIdx, autoPlay) => {
    idx = (newIdx + tracks.length) % tracks.length;
    audio.src = tracks[idx].src;
    audio.currentTime = 0;
    if (seekEl) seekEl.value = '0';
    if (curEl) curEl.textContent = '0:00';
    persist();
    if (autoPlay) playSafe(true);
    else sync();
  };

  // Hạ nhỏ âm lượng nhạc nền nhẹ khi đang đọc thuyết minh tiếng Việt
  setInterval(() => {
    const target = isSpeaking ? Math.min(vol, 0.08) : vol;
    if (Math.abs(audio.volume - target) > 0.01) {
      audio.volume = audio.volume + (target - audio.volume) * 0.25;
    }
  }, 180);

  toggleBtn.addEventListener('click', () => {
    const closed = panel.classList.toggle('hidden');
    toggleBtn.setAttribute('aria-expanded', String(!closed));
    sync();
  });
  document.getElementById('vrMusicCloseBtn')?.addEventListener('click', () => {
    panel.classList.add('hidden');
    toggleBtn.setAttribute('aria-expanded', 'false');
    sync();
  });
  playBtn?.addEventListener('click', () => {
    if (audio.paused) playSafe(true);
    else { userPaused = true; audio.pause(); persist(); sync(); }
  });
  document.getElementById('vrMusicPrevBtn')?.addEventListener('click', () => loadTrack(idx - 1, true));
  document.getElementById('vrMusicNextBtn')?.addEventListener('click', () => loadTrack(idx + 1, true));
  volEl?.addEventListener('input', () => {
    vol = Number(volEl.value);
    audio.volume = isSpeaking ? Math.min(vol, 0.08) : vol;
    persist();
  });
  seekEl?.addEventListener('change', () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = (Number(seekEl.value) / 100) * audio.duration;
    }
  });
  audio.addEventListener('timeupdate', () => {
    if (seekEl && Number.isFinite(audio.duration) && audio.duration > 0) {
      seekEl.value = String((audio.currentTime / audio.duration) * 100);
      if (curEl) curEl.textContent = fmt(audio.currentTime);
    }
  });
  audio.addEventListener('loadedmetadata', sync);
  audio.addEventListener('play', sync);
  audio.addEventListener('pause', sync);
  audio.addEventListener('ended', () => loadTrack(idx + 1, true));

  window.__vrMusicAutoStart = (force = false) => {
    pausedByModal = false;
    if (force) userPaused = false;
    if (!userPaused && audio.paused) playSafe(force);
  };
  window.__vrMusicPause = () => {
    if (!audio.paused) {
      pausedByModal = true;
      audio.pause();
      sync();
    }
  };
  window.__vrMusicResume = () => {
    if (pausedByModal && !userPaused) {
      pausedByModal = false;
      if (audio.paused) playSafe(false);
    }
  };

  sync();
  // Tự động bật nhạc ngay khi vào trang VR 3D (chỉ sau khi mở khóa mật khẩu!)
  if (!VR_LOCK_CONFIG.enabled || isVrUnlockedInSession()) {
    playSafe(false);
  }
}

// -------------------- CỔNG KHÓA TẠM THỜI BẢO TÀNG VR 3D --------------------
const VR_LOCK_CONFIG = {
  // Đã bật khóa mật khẩu tạm thời theo yêu cầu
  enabled: true,
  passHashHex: 'ba997341a7c7608bd68c0b9b3ebae13de3193532917d91e174e6a8b35dcba577',
  storageKey: 'csdt_vr_unlocked_v1'
};

function isVrUnlockedInSession() {
  try { return sessionStorage.getItem(VR_LOCK_CONFIG.storageKey) === '1'; } catch (_) { return false; }
}
setupVrMusicPlayer();

// Pure-JS SHA-256 fallback (hoạt động cả khi mở qua HTTP LAN không có crypto.subtle)
function sha256Fallback(ascii) {
  const utf8 = unescape(encodeURIComponent(ascii));
  const words = [];
  for (let i = 0; i < utf8.length; i++) {
    words[i >> 2] |= (utf8.charCodeAt(i) & 0xff) << (24 - (i % 4) * 8);
  }
  const bitLen = utf8.length * 8;
  words[bitLen >> 5] |= 0x80 << (24 - (bitLen % 32));
  words[(((bitLen + 64) >> 9) << 4) + 15] = bitLen;

  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];
  let H0 = 0x6a09e667, H1 = 0xbb67ae85, H2 = 0x3c6ef372, H3 = 0xa54ff53a;
  let H4 = 0x510e527f, H5 = 0x9b05688c, H6 = 0x1f83d9ab, H7 = 0x5be0cd19;
  const rrot = (n, x) => (x >>> n) | (x << (32 - n));
  const W = new Array(64);

  for (let i = 0; i < words.length; i += 16) {
    for (let t = 0; t < 16; t++) W[t] = words[i + t] | 0;
    for (let t = 16; t < 64; t++) {
      const s0 = rrot(7, W[t - 15]) ^ rrot(18, W[t - 15]) ^ (W[t - 15] >>> 3);
      const s1 = rrot(17, W[t - 2]) ^ rrot(19, W[t - 2]) ^ (W[t - 2] >>> 10);
      W[t] = (W[t - 16] + s0 + W[t - 7] + s1) | 0;
    }
    let a = H0, b = H1, c = H2, d = H3, e = H4, f = H5, g = H6, h = H7;
    for (let t = 0; t < 64; t++) {
      const S1 = rrot(6, e) ^ rrot(11, e) ^ rrot(25, e);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + K[t] + W[t]) | 0;
      const S0 = rrot(2, a) ^ rrot(13, a) ^ rrot(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    H0 = (H0 + a) | 0; H1 = (H1 + b) | 0; H2 = (H2 + c) | 0; H3 = (H3 + d) | 0;
    H4 = (H4 + e) | 0; H5 = (H5 + f) | 0; H6 = (H6 + g) | 0; H7 = (H7 + h) | 0;
  }
  return [H0, H1, H2, H3, H4, H5, H6, H7].map(v => (v >>> 0).toString(16).padStart(8, '0')).join('');
}

async function computeSha256Hex(str) {
  if (window.crypto && window.crypto.subtle && window.TextEncoder) {
    try {
      const data = new TextEncoder().encode(str);
      const digest = await window.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
    } catch (_) { /* rơi về fallback */ }
  }
  return sha256Fallback(str);
}

function setupVrAccessGate() {
  const overlay = document.getElementById('vrLockOverlay');
  if (!VR_LOCK_CONFIG.enabled || !overlay) {
    if (overlay) overlay.classList.add('hidden');
    init3D();
    return;
  }

  let unlocked = false;
  try {
    unlocked = sessionStorage.getItem(VR_LOCK_CONFIG.storageKey) === '1';
  } catch (_) { unlocked = false; }

  if (unlocked) {
    overlay.classList.add('hidden');
    init3D();
    return;
  }

  const form = document.getElementById('vrLockForm');
  const input = document.getElementById('vrLockInput');
  const toggleBtn = document.getElementById('vrLockTogglePwd');
  const errEl = document.getElementById('vrLockError');
  const card = overlay.querySelector('.vr-lock-card');

  if (toggleBtn && input) {
    toggleBtn.addEventListener('click', () => {
      const showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      toggleBtn.textContent = showing ? 'Hiện' : 'Ẩn';
      toggleBtn.setAttribute('aria-label', showing ? 'Hiện mật khẩu' : 'Ẩn mật khẩu');
      input.focus();
    });
  }

  let started3D = false;
  const triggerUnlock = () => {
    try { sessionStorage.setItem(VR_LOCK_CONFIG.storageKey, '1'); } catch (_) {}
    overlay.classList.add('is-unlocked');
    setTimeout(() => overlay.classList.add('hidden'), 320);
    if (!started3D) {
      started3D = true;
      init3D();
    }
    if (window.__vrMusicAutoStart) window.__vrMusicAutoStart(false);
  };

  if (form && input) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const val = input.value.trim();
      if (!val) {
        if (errEl) {
          errEl.textContent = 'Vui lòng nhập mật khẩu để tiếp tục.';
          errEl.classList.remove('hidden');
        }
        input.focus();
        return;
      }

      const hex = await computeSha256Hex(val);
      if (hex === VR_LOCK_CONFIG.passHashHex) {
        if (errEl) errEl.classList.add('hidden');
        triggerUnlock();
      } else {
        if (errEl) {
          errEl.textContent = 'Mật khẩu chưa đúng. Vui lòng kiểm tra và thử lại.';
          errEl.classList.remove('hidden');
        }
        if (card) {
          card.classList.remove('is-shaking');
          void card.offsetWidth;
          card.classList.add('is-shaking');
        }
        input.select();
        input.focus();
      }
    });

    setTimeout(() => input.focus(), 120);
  }
}

setupVrAccessGate();
