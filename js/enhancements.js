/* =====================================================================
   CÁC TÍNH NĂNG NÂNG CẤP GÓI 3
   1. Biểu đồ vòng tròn tương tác "Hoa Lịch Sử 75 Năm" (SVG)
   2. Ngăn kéo "Xem nguồn nguyên văn" (Source Provenance Drawer)
   3. Bộ 72 cặp thẻ thật (36 Chiến công + 36 Lãnh đạo = 144 mặt WebP)
      kèm bản đồ ô số 01->36, lọc lĩnh vực, tìm không dấu & phóng to
   4. Trắc nghiệm nhanh 10 câu "Hành trình 75 năm"
   5. Chế độ Trình chiếu thuyết trình toàn màn hình (Presentation Mode)
   6. Nút accessibility "Giảm chuyển động"
   ===================================================================== */

(function () {
  const EXT = window.MUSEUM_EXTENDED || {};
  const DATA = window.MUSEUM_DATA || {};
  const AI = window.MuseumAI || {};
  const esc = AI.escapeHtml || (s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));
  const norm = AI.normalizeVi || (s => String(s || '').toLowerCase());

  // -------------------- 1. NGĂN KÉO "XEM NGUỒN NGUYÊN VĂN" --------------------
  function openSourceDrawer(sourceId) {
    const src = (EXT.sourceCatalog || {})[sourceId];
    if (!src) return;
    const backdrop = document.getElementById('sourceDrawerBackdrop');
    if (!backdrop) return;

    document.getElementById('sdBadge').textContent = src.badge || 'Nguồn tư liệu';
    document.getElementById('sdSource').textContent = src.source || '';
    document.getElementById('sdRef').textContent = src.ref || '';
    document.getElementById('sdQuote').textContent = src.quote || '';

    const extLink = document.getElementById('sdExternalLink');
    if (src.url) {
      extLink.href = src.url;
      extLink.classList.remove('hidden');
    } else {
      extLink.classList.add('hidden');
    }

    const jumpBtn = document.getElementById('sdJumpBtn');
    if (src.targetSection) {
      jumpBtn.classList.remove('hidden');
      jumpBtn.onclick = () => {
        closeSourceDrawer();
        document.querySelector(src.targetSection)?.scrollIntoView({ behavior: 'smooth' });
      };
    } else {
      jumpBtn.classList.add('hidden');
    }

    backdrop.classList.remove('hidden');
    requestAnimationFrame(() => backdrop.classList.add('is-open'));
    document.body.classList.add('overflow-hidden');
  }

  function closeSourceDrawer() {
    const backdrop = document.getElementById('sourceDrawerBackdrop');
    if (!backdrop) return;
    backdrop.classList.remove('is-open');
    setTimeout(() => {
      backdrop.classList.add('hidden');
      const anyModal = document.querySelectorAll('.modal-backdrop.flex').length > 0;
      const presOpen = !document.getElementById('presentationOverlay')?.classList.contains('hidden');
      if (!anyModal && !presOpen) document.body.classList.remove('overflow-hidden');
    }, 240);
  }

  function initSourceDrawer() {
    document.addEventListener('click', e => {
      const btn = e.target.closest('[data-source-id]');
      if (btn) {
        e.preventDefault();
        e.stopPropagation();
        openSourceDrawer(btn.dataset.sourceId);
      }
    });
    document.getElementById('sdCloseBtn')?.addEventListener('click', closeSourceDrawer);
    document.getElementById('sourceDrawerBackdrop')?.addEventListener('click', e => {
      if (e.target.id === 'sourceDrawerBackdrop') closeSourceDrawer();
    });
  }

  // -------------------- 2. BIỂU ĐỒ VÒNG TRÒN "HOA LỊCH SỬ 75 NĂM" --------------------
  function initHeroRose() {
    const svg = document.getElementById('rose75Svg');
    const detailEl = document.getElementById('roseDetailBox');
    if (!svg || !detailEl) return;

    const cx = 200;
    const cy = 200;
    const milestones = {
      1951: { label: '31/12/1951', title: 'Thành lập Phòng Chấp pháp', desc: 'Ngày truyền thống lực lượng điều tra chuyên trách – Nha Công an Trung ương.', src: 'src-1951', color: '#EF4444' },
      1953: { label: '16/02/1953', title: 'Sắc lệnh 141-SL', desc: 'Chủ tịch Hồ Chí Minh ký Sắc lệnh lập Thứ Bộ Công an và Vụ Chấp pháp.', src: 'src-1953', color: '#EF4444' },
      1961: { label: '29/09/1961', title: 'Cục Chấp pháp', desc: 'Nâng cấp tổ chức, mở rộng thẩm quyền điều tra kinh tế và trị an xã hội.', src: 'src-1953', color: '#EF4444' },
      1981: { label: '12/06/1981', title: 'Nghị định số 250/CP', desc: 'Tách 2 hệ thống Điều tra; lập Cục Cảnh sát điều tra xét hỏi 3 cấp (Cục–Phòng–Đội).', src: 'src-250', color: '#38BDF8' },
      1988: { label: '28/06/1988', title: 'Bộ luật TTHS đầu tiên', desc: 'Hoàn thiện nền tảng pháp lý tố tụng hình sự thời kỳ Đổi mới.', src: 'src-250', color: '#38BDF8' },
      1992: { label: '27/03/1992', title: 'Thành lập Cục CSĐT', desc: 'Cơ sở pháp lý vững chắc triệt phá Khánh “Trắng”, Năm Cam (Z5.01)…', src: 'src-250', color: '#38BDF8' },
      2004: { label: '01/10/2004', title: 'Văn phòng Cơ quan CSĐT', desc: 'Theo Pháp lệnh 23/2004, đơn vị chính thức mang tên gọi mới và vai trò “đầu não”.', src: 'src-2004', color: '#E5C466' },
      2015: { label: 'Năm 2015', title: 'Luật Tổ chức CQĐT 2015', desc: 'Giai đoạn bứt phá phá hàng loạt đại án lịch sử (2015–2025).', src: 'src-2026-cand', color: '#E5C466' },
      2026: { label: '20/12/2026', title: 'Đỉnh cao 75 năm', desc: 'Đón nhận Huân chương Hồ Chí Minh, Danh hiệu Anh hùng LLVTND & QĐ 422/QĐ-TTg.', src: 'src-2026-speech', color: '#E5C466' }
    };

    const pillars = [
      { id: 'to-chuc', label: 'Tổ chức', target: '#timeline', info: '9 dấu mốc tổ chức từ Phòng Chấp pháp (1951) đến Văn phòng Cơ quan CSĐT (2004–2026).', src: 'src-2004' },
      { id: 'chi-dao', label: '36 Chỉ đạo', target: '#realCardsSection', info: '36 bộ thẻ hai mặt lời chỉ đạo của Chủ tịch Hồ Chí Minh, Lãnh đạo Đảng, Chính phủ & Bộ Công an.', src: 'src-bacho' },
      { id: 'chien-cong', label: '36 Án', target: '#realCardsSection', info: '36 bộ thẻ chiến công hai mặt (1996–2025) khẳng định “không có vùng cấm, không có ngoại lệ”.', src: 'src-awards' },
      { id: 'cds', label: 'QĐ 422', target: '#archive', info: 'Đề án chuyển đổi số toàn trình tố tụng hình sự (10/3/2026).', src: 'src-qd422' },
      { id: 't2030', label: '2030', target: '#photobook', info: 'Nòng cốt xây dựng “xã hội không tội phạm” theo lộ trình 2027 – 2030.', src: 'src-2026-speech' }
    ];

    let parts = [];
    // Vòng ngoài nền mờ
    parts.push(`<circle cx="${cx}" cy="${cy}" r="184" fill="none" stroke="rgba(229,196,102,0.16)" stroke-width="1" stroke-dasharray="3 5" />`);
    parts.push(`<circle cx="${cx}" cy="${cy}" r="126" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1" />`);
    parts.push(`<circle cx="${cx}" cy="${cy}" r="74" fill="rgba(16,35,64,0.65)" stroke="rgba(229,196,102,0.35)" stroke-width="1.2" />`);

    // 75 vạch năm (1951 → 2025/2026 = 76 điểm, chia 3 thời kỳ)
    const total = 76;
    for (let i = 0; i < total; i++) {
      const year = 1951 + i;
      const ang = -Math.PI / 2 + (i / total) * Math.PI * 2;
      const isKey = Boolean(milestones[year]);
      const r1 = 132;
      const r2 = isKey ? 178 : (year % 10 === 0 ? 162 : 152);
      const x1 = cx + Math.cos(ang) * r1;
      const y1 = cy + Math.sin(ang) * r1;
      const x2 = cx + Math.cos(ang) * r2;
      const y2 = cy + Math.sin(ang) * r2;
      const color = year < 1975 ? '#EF4444' : year < 2004 ? '#38BDF8' : '#E5C466';
      const sw = isKey ? 4.2 : 2.1;
      const op = isKey ? 1 : 0.62;
      parts.push(`<line class="rose-tick" data-year="${year}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" opacity="${op}" />`);
      if (isKey) {
        const dx = cx + Math.cos(ang) * 186;
        const dy = cy + Math.sin(ang) * 186;
        parts.push(`<circle class="rose-node" data-year="${year}" cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="5.5" fill="${color}" stroke="#FFFFFF" stroke-width="1.5" />`);
      }
    }

    // 5 trụ cột kết nối ngũ giác bên trong
    const polyPts = [];
    pillars.forEach((p, idx) => {
      const ang = -Math.PI / 2 + (idx / pillars.length) * Math.PI * 2;
      const px = cx + Math.cos(ang) * 96;
      const py = cy + Math.sin(ang) * 96;
      polyPts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    });
    parts.push(`<polygon points="${polyPts.join(' ')}" fill="rgba(197,155,39,0.08)" stroke="rgba(229,196,102,0.45)" stroke-width="1.2" />`);
    pillars.forEach((p, idx) => {
      const ang = -Math.PI / 2 + (idx / pillars.length) * Math.PI * 2;
      const px = cx + Math.cos(ang) * 96;
      const py = cy + Math.sin(ang) * 96;
      parts.push(`
        <g class="rose-node" data-pillar="${idx}">
          <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="22" fill="#1B365D" stroke="#E5C466" stroke-width="1.6" />
          <text x="${px.toFixed(1)}" y="${(py + 3).toFixed(1)}" text-anchor="middle" fill="#FFFFFF" font-size="8.5" font-weight="700" font-family="Be Vietnam Pro, sans-serif">${esc(p.label)}</text>
        </g>
      `);
    });

    // Tâm đỏ đô "75 NĂM"
    parts.push(`
      <circle cx="${cx}" cy="${cy}" r="42" fill="#8B1E24" stroke="#E5C466" stroke-width="2.5" />
      <text x="${cx}" y="${cy - 4}" text-anchor="middle" fill="#E5C466" font-size="20" font-weight="800" font-family="Playfair Display, serif">75</text>
      <text x="${cx}" y="${cy + 11}" text-anchor="middle" fill="#FFFFFF" font-size="8.5" font-weight="700" font-family="Be Vietnam Pro, sans-serif">1951 – 2026</text>
      <text x="${cx}" y="${cy + 23}" text-anchor="middle" fill="#E5C466" font-size="7" font-weight="700" font-family="Be Vietnam Pro, sans-serif">36 CHIẾN CÔNG</text>
    `);

    svg.innerHTML = parts.join('');

    function showRoseDetail(badge, title, desc, sourceId, jumpHref) {
      detailEl.innerHTML = `
        <span class="inline-block px-2.5 py-0.5 rounded-full bg-cand-gold/20 border border-cand-gold/50 text-cand-gold-light text-[11px] font-bold uppercase tracking-wider mb-2">${esc(badge)}</span>
        <h4 class="font-serif text-xl sm:text-2xl font-bold text-white leading-snug">${esc(title)}</h4>
        <p class="text-sm text-slate-200 mt-2 leading-relaxed">${esc(desc)}</p>
        <div class="mt-4 flex flex-wrap gap-2">
          ${sourceId ? `<button type="button" data-source-id="${esc(sourceId)}" class="src-pill px-3.5 py-1.5 text-xs">📖 Xem nguồn tư liệu</button>` : ''}
          ${jumpHref ? `<a href="${esc(jumpHref)}" class="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs font-semibold transition">Đi tới phân khu →</a>` : ''}
        </div>
      `;
    }

    // Mặc định hiển thị mốc 1951
    showRoseDetail('Mốc son 31/12/1951', 'Thành lập Phòng Chấp pháp', milestones[1951].desc, milestones[1951].src, '#timeline');

    svg.querySelectorAll('[data-year]').forEach(el => {
      el.addEventListener('click', () => {
        const y = Number(el.dataset.year);
        const m = milestones[y];
        if (m) {
          showRoseDetail(`Mốc ${m.label}`, m.title, m.desc, m.src, '#timeline');
        } else {
          const era = y < 1975 ? 'Kháng chiến & xây dựng (1951–1975)' : y < 2004 ? 'Chuyên sâu hóa & Đổi mới (1975–2004)' : 'Văn phòng CQCSĐT & Hiện đại hóa (2004–2026)';
          const srcId = y < 1975 ? 'src-1951' : y < 2004 ? 'src-250' : 'src-2004';
          showRoseDetail(`Năm ${y}`, era, 'Một năm trong hành trình 75 năm vẻ vang xây dựng, chiến đấu và trưởng thành của lực lượng Văn phòng Cơ quan Cảnh sát điều tra.', srcId, '#timeline');
        }
      });
    });

    svg.querySelectorAll('[data-pillar]').forEach(el => {
      el.addEventListener('click', () => {
        const p = pillars[Number(el.dataset.pillar)];
        if (p) showRoseDetail(`Trụ cột • ${p.label}`, `Chủ đề: ${p.label}`, p.info, p.src, p.target);
      });
    });
  }

  // -------------------- 3. BỘ 42 CẶP THẺ THẬT (36 CHIẾN CÔNG + 06 LÃNH ĐẠO) --------------------
  let activeRealTab = 'battle'; // 'battle' | 'leadership'
  let activeBattleCat = 'all';
  let selectedTileId = null;
  let visibleBattleCount = 9;
  let cardLightboxList = [];
  let cardLightboxIdx = 0;
  let cardLightboxSide = 'front';

  function renderBattleTileMap() {
    const mapEl = document.getElementById('battleTileMap');
    if (!mapEl) return;
    const cats = EXT.battleCardCategories || {};
    const list = EXT.realBattleCardsData || [];

    mapEl.innerHTML = list.map(c => {
      const color = cats[c.cat]?.color || '#C59B27';
      const dim = activeBattleCat !== 'all' && c.cat !== activeBattleCat;
      const sel = selectedTileId === c.id;
      return `<button type="button" data-tile-id="${c.id}" class="card-tile ${dim ? 'is-dimmed' : ''} ${sel ? 'is-selected' : ''}" style="background:${color}" title="Thẻ #${esc(c.num)}: ${esc(c.title)} (${esc(c.time)})">${esc(c.num)}</button>`;
    }).join('');

    mapEl.querySelectorAll('[data-tile-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.tileId);
        selectedTileId = id;
        const card = list.find(x => x.id === id);
        if (card) {
          openRealCardLightbox(list, list.indexOf(card), 'front');
        }
        renderBattleTileMap();
      });
    });
  }

  function renderBattleCategoryPills() {
    const wrap = document.getElementById('battleCatFilters');
    if (!wrap) return;
    const cats = EXT.battleCardCategories || {};
    wrap.innerHTML = Object.entries(cats).map(([key, info]) => {
      const active = key === activeBattleCat;
      return `<button type="button" data-battle-cat="${key}" class="px-3 py-1.5 rounded-full text-xs font-bold transition border ${
        active
          ? `${info.bg} border-cand-gold-light shadow`
          : 'bg-white/10 text-slate-200 border-white/20 hover:bg-white/20'
      }">${esc(info.short)}</button>`;
    }).join('');

    wrap.querySelectorAll('[data-battle-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeBattleCat = btn.dataset.battleCat || 'all';
        selectedTileId = null;
        visibleBattleCount = 9;
        renderBattleCategoryPills();
        renderBattleTileMap();
        renderRealCards();
      });
    });
  }

  function renderRealCards() {
    const grid = document.getElementById('realCardsGrid');
    const battleTools = document.getElementById('battleCardsTools');
    const loadMoreWrap = document.getElementById('realCardsMoreWrap');
    const countLabel = document.getElementById('realCardsCount');
    if (!grid) return;

    if (activeRealTab === 'leadership') {
      if (battleTools) battleTools.classList.add('hidden');
      if (loadMoreWrap) loadMoreWrap.classList.add('hidden');
      const list = EXT.realLeadershipCardsData || [];
      if (countLabel) countLabel.textContent = `Hiển thị ${list.length} / ${list.length} cặp thẻ lời chỉ đạo lãnh đạo (${list.length * 2} mặt ảnh)`;

      grid.innerHTML = list.map((c, idx) => `
        <div class="space-y-2">
          <div class="real-flip-card is-battle" data-real-idx="${idx}" tabindex="0" role="button" aria-label="Lật thẻ lãnh đạo ${esc(c.name)}">
            <div class="real-flip-inner">
              <div class="real-flip-face"><img src="${esc(c.front)}" alt="Mặt trước: ${esc(c.name)}" loading="lazy" /></div>
              <div class="real-flip-face real-flip-back"><img src="${esc(c.back)}" alt="Mặt sau lời chỉ đạo: ${esc(c.name)}" loading="lazy" /></div>
            </div>
          </div>
          <div class="flex items-center justify-between gap-2 px-1">
            <div class="min-w-0">
              <p class="text-xs sm:text-sm font-bold text-white truncate">${esc(c.num)}. ${esc(c.name)}</p>
              <p class="text-[11px] text-cand-gold-light/90 truncate">${esc(c.date)} • Chạm để lật</p>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              ${c.videoUrl ? `<a href="${esc(c.videoUrl)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()" class="px-2 py-1 rounded-lg bg-cand-red hover:bg-red-700 text-[11px] font-bold text-cand-gold-light border border-cand-gold/50 transition" title="Mở phóng sự video vụ án trên YouTube">▶ Video</a>` : ''}
              <button type="button" data-zoom-idx="${idx}" class="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-cand-gold hover:text-cand-navy-dark text-[11px] font-bold text-white border border-white/20 transition">Phóng to</button>
            </div>
          </div>
        </div>
      `).join('');

      bindRealCardEvents(grid, list);
      return;
    }

    // Tab 36 thẻ chiến công
    if (battleTools) battleTools.classList.remove('hidden');
    const q = norm(document.getElementById('battleCardSearch')?.value || '');
    const all = EXT.realBattleCardsData || [];
    const filtered = all.filter(c => {
      const okCat = activeBattleCat === 'all' || c.cat === activeBattleCat;
      if (!okCat) return false;
      if (!q) return true;
      return norm(`${c.num} ${c.title} ${c.time} ${c.place}`).includes(q);
    });

    if (countLabel) countLabel.textContent = `Hiển thị ${Math.min(visibleBattleCount, filtered.length)} / ${filtered.length} thẻ chiến công (trọn bộ 36 thẻ · 72 mặt ảnh)`;
    if (!filtered.length) {
      grid.innerHTML = `<div class="col-span-full text-center py-10 text-slate-300 text-sm rounded-2xl bg-white/5 border border-white/15">Không tìm thấy thẻ chiến công phù hợp với từ khóa “<strong class="text-cand-gold-light">${esc(document.getElementById('battleCardSearch')?.value || '')}</strong>”.</div>`;
      if (loadMoreWrap) loadMoreWrap.classList.add('hidden');
      return;
    }

    const slice = filtered.slice(0, visibleBattleCount);
    const cats = EXT.battleCardCategories || {};
    grid.innerHTML = slice.map((c, idx) => {
      const catColor = cats[c.cat]?.color || '#C59B27';
      return `
        <div class="space-y-2">
          <div class="real-flip-card is-battle" data-real-idx="${idx}" tabindex="0" role="button" aria-label="Lật thẻ chiến công ${esc(c.num)}: ${esc(c.title)}">
            <div class="real-flip-inner">
              <div class="real-flip-face"><img src="${esc(c.front)}" alt="Mặt trước Thẻ ${esc(c.num)}: ${esc(c.title)}" loading="lazy" /></div>
              <div class="real-flip-face real-flip-back"><img src="${esc(c.back)}" alt="Mặt sau Bối cảnh – Diễn biến – Kết quả: ${esc(c.title)}" loading="lazy" /></div>
            </div>
          </div>
          <div class="flex items-center justify-between gap-2 px-1">
            <div class="min-w-0">
              <p class="text-xs sm:text-sm font-bold text-white truncate">
                <span class="inline-block w-2 h-2 rounded-full mr-1 align-middle" style="background:${catColor}"></span>#${esc(c.num)} ${esc(c.title)}
              </p>
              <p class="text-[11px] text-slate-300 truncate">${esc(c.time)} • Chạm để lật mặt sau</p>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              ${c.videoUrl ? `<a href="${esc(c.videoUrl)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()" class="px-2 py-1 rounded-lg bg-cand-red hover:bg-red-700 text-[11px] font-bold text-cand-gold-light border border-cand-gold/50 transition" title="Mở phóng sự video vụ án trên YouTube">▶ Video</a>` : ''}
              <button type="button" data-zoom-idx="${idx}" class="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-cand-gold hover:text-cand-navy-dark text-[11px] font-bold text-white border border-white/20 transition">Phóng to</button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    bindRealCardEvents(grid, slice);

    if (loadMoreWrap) {
      if (visibleBattleCount < filtered.length) {
        loadMoreWrap.classList.remove('hidden');
        const remain = filtered.length - visibleBattleCount;
        const btn = document.getElementById('realCardsMoreBtn');
        if (btn) btn.textContent = `Xem thêm thẻ chiến công (còn ${remain} thẻ) ↓`;
      } else {
        loadMoreWrap.classList.add('hidden');
      }
    }
  }

  function bindRealCardEvents(grid, list) {
    grid.querySelectorAll('.real-flip-card').forEach(el => {
      const flip = () => el.classList.toggle('is-flipped');
      el.addEventListener('click', flip);
      el.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); }
      });
    });
    grid.querySelectorAll('[data-zoom-idx]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        openRealCardLightbox(list, Number(btn.dataset.zoomIdx), 'front');
      });
    });
  }

  function openRealCardLightbox(list, idx, side) {
    if (!list || !list.length) return;
    cardLightboxList = list;
    cardLightboxIdx = (idx + list.length) % list.length;
    cardLightboxSide = side || 'front';
    renderCardLightbox();
    const modal = document.getElementById('cardLightboxModal');
    if (modal) {
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      document.body.classList.add('overflow-hidden');
    }
  }

  function closeCardLightbox() {
    const modal = document.getElementById('cardLightboxModal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.body.classList.remove('overflow-hidden');
  }

  function renderCardLightbox() {
    const c = cardLightboxList[cardLightboxIdx];
    if (!c) return;
    document.getElementById('clTitle').textContent = c.name
      ? `Thẻ lãnh đạo ${c.num}: ${c.name}`
      : `Thẻ chiến công #${c.num}/36: ${c.title}`;
    document.getElementById('clMeta').textContent = c.name
      ? `${c.role} • ${c.event}`
      : `${c.time} • ${c.place}`;
    document.getElementById('clImg').src = cardLightboxSide === 'back' ? c.back : c.front;
    document.getElementById('clImg').alt = document.getElementById('clTitle').textContent;

    document.querySelectorAll('#clSideSwitch button').forEach(btn => {
      const act = btn.dataset.side === cardLightboxSide;
      btn.className = act
        ? 'px-3.5 py-1.5 bg-cand-gold text-cand-navy-dark font-extrabold transition'
        : 'px-3.5 py-1.5 bg-white/10 text-slate-200 hover:bg-white/20 font-semibold transition';
    });

    const vBtn = document.getElementById('clVideoBtn');
    if (vBtn) {
      if (c.videoUrl) {
        vBtn.href = c.videoUrl;
        vBtn.textContent = `▶ Xem video vụ án (${c.videoSource || 'YouTube'})`;
        vBtn.classList.remove('hidden');
      } else {
        vBtn.classList.add('hidden');
      }
    }
  }

  function renderCaseVideosSection() {
    const grid = document.getElementById('caseVideosGrid');
    const items = EXT.caseVideoLinks || [];
    if (!grid || !items.length) return;
    grid.innerHTML = items.map(v => `
      <a href="${esc(v.url)}" target="_blank" rel="noopener noreferrer"
        class="group museum-paper-card rounded-2xl overflow-hidden border border-cand-gold/35 hover:border-cand-gold shadow-sm hover:shadow-xl transition flex flex-col">
        <div class="relative aspect-video bg-cand-navy-dark overflow-hidden">
          <img src="https://i.ytimg.com/vi/${esc(v.ytId)}/hqdefault.jpg" alt="${esc(v.title)}" loading="lazy"
            class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
          <div class="absolute inset-0 bg-black/25 group-hover:bg-black/10 transition flex items-center justify-center">
            <span class="w-12 h-12 rounded-full bg-cand-red/95 border-2 border-cand-gold-light text-white flex items-center justify-center text-lg shadow-lg group-hover:scale-110 transition">▶</span>
          </div>
          <span class="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-cand-navy-dark/90 border border-cand-gold/60 text-cand-gold-light text-[10px] font-bold">${esc(v.ref)}</span>
        </div>
        <div class="p-3.5 sm:p-4 flex-1 flex flex-col">
          <h5 class="font-serif font-bold text-sm sm:text-[15px] text-cand-navy group-hover:text-cand-red transition leading-snug line-clamp-2">${esc(v.title)}</h5>
          <div class="mt-auto pt-2.5 flex items-center justify-between gap-2 text-[11px]">
            <span class="font-semibold text-slate-600 truncate">${esc(v.channel)}</span>
            <span class="shrink-0 font-bold text-cand-red">YouTube ↗</span>
          </div>
        </div>
      </a>
    `).join('');
  }

  function initRealCardsGallery() {
    document.querySelectorAll('[data-real-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeRealTab = btn.dataset.realTab || 'battle';
        document.querySelectorAll('[data-real-tab]').forEach(b => {
          const act = b.dataset.realTab === activeRealTab;
          b.className = act
            ? 'px-5 py-2.5 rounded-xl text-sm font-bold bg-cand-gold text-cand-navy-dark shadow transition'
            : 'px-5 py-2.5 rounded-xl text-sm font-semibold bg-white/10 text-slate-200 border border-white/20 hover:bg-white/20 transition';
        });
        renderRealCards();
      });
    });

    document.getElementById('battleCardSearch')?.addEventListener('input', () => {
      visibleBattleCount = 12;
      renderRealCards();
    });

    document.getElementById('realCardsMoreBtn')?.addEventListener('click', () => {
      visibleBattleCount += 9;
      renderRealCards();
    });

    document.getElementById('realCardsShowAllBtn')?.addEventListener('click', () => {
      visibleBattleCount = 36;
      renderRealCards();
    });

    // Lightbox controls
    document.getElementById('clCloseBtn')?.addEventListener('click', closeCardLightbox);
    document.getElementById('cardLightboxModal')?.addEventListener('click', e => {
      if (e.target.id === 'cardLightboxModal') closeCardLightbox();
    });
    document.getElementById('clPrevBtn')?.addEventListener('click', () => {
      cardLightboxIdx = (cardLightboxIdx - 1 + cardLightboxList.length) % cardLightboxList.length;
      cardLightboxSide = 'front';
      renderCardLightbox();
    });
    document.getElementById('clNextBtn')?.addEventListener('click', () => {
      cardLightboxIdx = (cardLightboxIdx + 1) % cardLightboxList.length;
      cardLightboxSide = 'front';
      renderCardLightbox();
    });
    document.querySelectorAll('#clSideSwitch button').forEach(btn => {
      btn.addEventListener('click', () => {
        cardLightboxSide = btn.dataset.side || 'front';
        renderCardLightbox();
      });
    });

    renderBattleCategoryPills();
    renderBattleTileMap();
    renderRealCards();
    renderCaseVideosSection();
  }

  // -------------------- 4. TRẮC NGHIỆM NHANH 10 CÂU --------------------
  let quizIdx = 0;
  let quizAnswered = {};
  let quizScore = 0;

  function renderQuiz() {
    const qs = EXT.quizQuestions || [];
    const body = document.getElementById('quizBody');
    const prog = document.getElementById('quizProgressBar');
    const status = document.getElementById('quizStatusText');
    if (!body || !qs.length) return;

    const answeredCount = Object.keys(quizAnswered).length;
    if (prog) prog.style.width = `${Math.round((answeredCount / qs.length) * 100)}%`;
    if (status) status.textContent = `Câu ${quizIdx + 1}/${qs.length} • Đã trả lời ${answeredCount} • Đúng ${quizScore}`;

    if (quizIdx >= qs.length) {
      const pct = Math.round((quizScore / qs.length) * 100);
      body.innerHTML = `
        <div class="text-center py-6 space-y-4">
          <div class="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-cand-gold to-amber-500 text-cand-navy-dark flex items-center justify-center text-3xl font-extrabold shadow-lg">${quizScore}/${qs.length}</div>
          <h4 class="font-serif text-2xl sm:text-3xl font-bold text-cand-navy">${pct >= 80 ? 'Xuất sắc! Hiểu sâu truyền thống 75 năm' : pct >= 50 ? 'Rất tốt! Tiếp tục khám phá nhé' : 'Hãy ôn thêm trong Sách ảnh & 36 thẻ chiến công!'}</h4>
          <p class="text-sm text-slate-600 max-w-md mx-auto">Đồng chí đã trả lời đúng <strong>${quizScore} / ${qs.length} câu hỏi (${pct}%)</strong> về lịch sử 75 năm lực lượng Văn phòng Cơ quan Cảnh sát điều tra.</p>
          <button type="button" id="quizRestartBtn" class="px-6 py-3 rounded-xl bg-cand-navy hover:bg-cand-red text-white font-bold text-sm transition shadow">↻ Làm lại bài trắc nghiệm</button>
        </div>
      `;
      document.getElementById('quizRestartBtn')?.addEventListener('click', () => {
        quizIdx = 0; quizAnswered = {}; quizScore = 0;
        renderQuiz();
      });
      return;
    }

    const q = qs[quizIdx];
    const picked = quizAnswered[quizIdx];
    const letters = ['A', 'B', 'C', 'D'];

    body.innerHTML = `
      <div>
        <p class="text-xs font-bold uppercase tracking-wider text-cand-red mb-2">Câu hỏi ${quizIdx + 1} / ${qs.length}</p>
        <h4 class="font-serif text-lg sm:text-xl font-bold text-cand-navy leading-snug mb-5">${esc(q.q)}</h4>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${q.options.map((opt, oi) => {
            let cls = 'quiz-option rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 flex items-start gap-2.5';
            if (picked !== undefined) {
              if (oi === q.answer) cls += ' is-correct font-bold';
              else if (oi === picked) cls += ' is-wrong';
            }
            return `<button type="button" data-q-opt="${oi}" ${picked !== undefined ? 'disabled' : ''} class="${cls}">
              <span class="shrink-0 w-6 h-6 rounded-full bg-cand-navy/10 text-cand-navy font-extrabold text-xs flex items-center justify-center">${letters[oi]}</span>
              <span>${esc(opt)}</span>
            </button>`;
          }).join('')}
        </div>

        ${picked !== undefined ? `
          <div class="mt-4 p-4 rounded-xl border ${picked === q.answer ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : 'bg-amber-50 border-amber-300 text-amber-950'} text-sm space-y-2">
            <p class="font-bold">${picked === q.answer ? '✓ Chính xác!' : `✕ Chưa đúng – đáp án đúng là ${letters[q.answer]}.`}</p>
            <p class="leading-relaxed">${esc(q.explain)}</p>
            <div class="flex flex-wrap items-center gap-2 pt-1">
              <button type="button" data-source-id="${esc(q.sourceId)}" class="src-pill src-pill-light">📖 Xem nguồn tư liệu</button>
            </div>
          </div>
        ` : ''}

        <div class="mt-5 pt-4 border-t border-slate-200 flex items-center justify-between gap-2">
          <button type="button" id="quizPrevBtn" ${quizIdx === 0 ? 'disabled' : ''} class="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs sm:text-sm disabled:opacity-40 transition">← Câu trước</button>
          <button type="button" id="quizNextBtn" class="px-5 py-2 rounded-lg bg-cand-navy hover:bg-cand-red text-white font-bold text-xs sm:text-sm transition">${quizIdx === qs.length - 1 ? 'Xem kết quả →' : 'Câu tiếp →'}</button>
        </div>
      </div>
    `;

    body.querySelectorAll('[data-q-opt]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (quizAnswered[quizIdx] !== undefined) return;
        const choice = Number(btn.dataset.qOpt);
        quizAnswered[quizIdx] = choice;
        if (choice === q.answer) quizScore += 1;
        renderQuiz();
      });
    });
    document.getElementById('quizPrevBtn')?.addEventListener('click', () => {
      if (quizIdx > 0) { quizIdx -= 1; renderQuiz(); }
    });
    document.getElementById('quizNextBtn')?.addEventListener('click', () => {
      quizIdx += 1;
      renderQuiz();
    });
  }

  // -------------------- 5. CHẾ ĐỘ TRÌNH CHIẾU THUYẾT TRÌNH --------------------
  let slideIdx = 0;

  function openPresentation() {
    const ov = document.getElementById('presentationOverlay');
    if (!ov) return;
    slideIdx = 0;
    renderSlide();
    ov.classList.remove('hidden');
    ov.classList.add('flex');
    document.body.classList.add('overflow-hidden');
  }

  function closePresentation() {
    const ov = document.getElementById('presentationOverlay');
    if (!ov) return;
    ov.classList.add('hidden');
    ov.classList.remove('flex');
    document.body.classList.remove('overflow-hidden');
  }

  function renderSlide() {
    const slides = EXT.presentationSlides || [];
    const s = slides[slideIdx];
    const body = document.getElementById('presSlideBody');
    const dots = document.getElementById('presDots');
    const counter = document.getElementById('presCounter');
    if (!s || !body) return;

    counter.textContent = `Slide ${slideIdx + 1} / ${slides.length}`;
    body.innerHTML = `
      <div class="slide-animate grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 items-center max-w-6xl mx-auto w-full">
        <div class="space-y-4">
          <span class="inline-block px-3.5 py-1 rounded-full bg-cand-gold/20 border border-cand-gold/60 text-cand-gold-light text-xs font-bold uppercase tracking-wider">${esc(s.kicker)}</span>
          <h2 class="font-serif text-2xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-tight">${esc(s.title)}</h2>
          <p class="text-sm sm:text-lg font-semibold text-cand-gold-light">${esc(s.subtitle)}</p>
          <p class="text-sm sm:text-base text-slate-200 leading-relaxed">${esc(s.body)}</p>
          <ul class="space-y-2 text-sm text-slate-100 pt-1">
            ${s.bullets.map(b => `<li class="flex items-start gap-2.5"><span class="text-cand-gold-light font-bold">✦</span><span>${esc(b)}</span></li>`).join('')}
          </ul>
          <div class="pt-2">
            <button type="button" data-source-id="${esc(s.sourceId)}" class="src-pill px-4 py-1.5 text-xs">📖 Xem nguồn tư liệu</button>
          </div>
        </div>
        <div class="rounded-2xl overflow-hidden border-2 border-cand-gold/60 shadow-2xl bg-cand-navy-dark aspect-[3/2]">
          <img src="${esc(s.image)}" alt="${esc(s.title)}" class="w-full h-full object-contain bg-cand-navy-dark" />
        </div>
      </div>
    `;

    dots.innerHTML = slides.map((_, i) => `
      <button type="button" data-pres-i="${i}" aria-label="Slide ${i + 1}" class="h-2 rounded-full transition-all ${i === slideIdx ? 'w-7 bg-cand-gold-light' : 'w-2 bg-white/30 hover:bg-white/60'}"></button>
    `).join('');
    dots.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => { slideIdx = Number(btn.dataset.presI); renderSlide(); });
    });
  }

  function initPresentationMode() {
    document.querySelectorAll('[data-open-presentation]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.getElementById('mobileMenu')?.classList.add('hidden');
        openPresentation();
      });
    });
    document.getElementById('presCloseBtn')?.addEventListener('click', closePresentation);
    document.getElementById('presPrevBtn')?.addEventListener('click', () => {
      const len = (EXT.presentationSlides || []).length;
      if (!len) return;
      slideIdx = (slideIdx - 1 + len) % len;
      renderSlide();
    });
    document.getElementById('presNextBtn')?.addEventListener('click', () => {
      const len = (EXT.presentationSlides || []).length;
      if (!len) return;
      slideIdx = (slideIdx + 1) % len;
      renderSlide();
    });
    document.getElementById('presFsBtn')?.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.();
      }
    });

    // Vuốt ngang chuyển slide trên điện thoại
    const ov = document.getElementById('presentationOverlay');
    if (ov) {
      let sx = 0;
      ov.addEventListener('touchstart', e => { sx = e.changedTouches[0].clientX; }, { passive: true });
      ov.addEventListener('touchend', e => {
        const dx = e.changedTouches[0].clientX - sx;
        const len = (EXT.presentationSlides || []).length;
        if (Math.abs(dx) > 60 && len) {
          slideIdx = dx < 0 ? (slideIdx + 1) % len : (slideIdx - 1 + len) % len;
          renderSlide();
        }
      }, { passive: true });
    }

    document.addEventListener('keydown', e => {
      const pres = document.getElementById('presentationOverlay');
      if (pres && !pres.classList.contains('hidden')) {
        const len = (EXT.presentationSlides || []).length;
        if (e.key === 'Escape') closePresentation();
        if (e.key === 'ArrowRight' && len) { slideIdx = (slideIdx + 1) % len; renderSlide(); }
        if (e.key === 'ArrowLeft' && len) { slideIdx = (slideIdx - 1 + len) % len; renderSlide(); }
        return;
      }
      const cl = document.getElementById('cardLightboxModal');
      if (cl && cl.classList.contains('flex')) {
        if (e.key === 'Escape') closeCardLightbox();
        if (e.key === 'ArrowRight') document.getElementById('clNextBtn')?.click();
        if (e.key === 'ArrowLeft') document.getElementById('clPrevBtn')?.click();
        return;
      }
      const sd = document.getElementById('sourceDrawerBackdrop');
      if (sd && sd.classList.contains('is-open') && e.key === 'Escape') {
        closeSourceDrawer();
      }
    });
  }

  // -------------------- 6. NÚT GIẢM CHUYỂN ĐỘNG --------------------
  function initReduceMotionToggle() {
    const KEY = 'csdt_reduce_motion';
    const apply = on => {
      document.body.classList.toggle('reduce-motion', on);
      document.querySelectorAll('[data-toggle-motion]').forEach(btn => {
        btn.setAttribute('aria-pressed', String(on));
        const lbl = btn.querySelector('.motion-label');
        if (lbl) lbl.textContent = on ? 'Hiệu ứng: Tắt' : 'Hiệu ứng: Bật';
      });
    };
    let saved = false;
    try { saved = localStorage.getItem(KEY) === '1'; } catch (_) {}
    apply(saved);

    document.querySelectorAll('[data-toggle-motion]').forEach(btn => {
      btn.addEventListener('click', () => {
        const next = !document.body.classList.contains('reduce-motion');
        try { localStorage.setItem(KEY, next ? '1' : '0'); } catch (_) {}
        apply(next);
      });
    });
  }

  // -------------------- KHỞI TẠO --------------------
  window.addEventListener('DOMContentLoaded', () => {
    void DATA;
    initSourceDrawer();
    initHeroRose();
    initRealCardsGallery();
    renderQuiz();
    initPresentationMode();
    initReduceMotionToggle();
  });
})();
