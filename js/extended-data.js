/* =====================================================================
   DỮ LIỆU MỞ RỘNG – BỘ THẺ THẬT (42 CẶP / 84 MẶT), NGUỒN, QUIZ & SLIDE
   Bảo tàng Lịch sử 75 năm – Văn phòng Cơ quan CSĐT (1951 – 2026)
   Tất cả đường dẫn sử dụng ./ tương đối cho GitHub Pages subpath.
   ===================================================================== */

window.MUSEUM_EXTENDED = {
  battleCardCategories: {
    all: { label: 'Tất cả (36 thẻ)', short: 'Tất cả', color: '#C59B27', bg: 'bg-cand-gold text-cand-navy-dark' },
    toipham: { label: 'Hình sự, ma túy & có tổ chức', short: 'Hình sự / Tổ chức', color: '#DC2626', bg: 'bg-red-700 text-white' },
    kinhte: { label: 'Kinh tế & buôn lậu', short: 'Kinh tế / Buôn lậu', color: '#D97706', bg: 'bg-amber-600 text-white' },
    taichinh: { label: 'Tài chính, ngân hàng & chứng khoán', short: 'Tài chính / NH', color: '#0284C7', bg: 'bg-sky-600 text-white' },
    thamnhung: { label: 'Tham nhũng, đất đai & tài sản công', short: 'Tham nhũng / Công sản', color: '#1E40AF', bg: 'bg-blue-800 text-white' },
    congvu: { label: 'Y tế, giáo dục, công vụ & tiêu dùng', short: 'Công vụ / Tiêu dùng', color: '#059669', bg: 'bg-emerald-700 text-white' }
  },

  realLeadershipCardsData: [
    {
      id: 'ld-01', num: '01',
      name: 'Chủ tịch Hồ Chí Minh',
      role: 'Lãnh tụ kính yêu của Đảng và Dân tộc',
      date: '11/03/1948',
      event: 'Thư gửi Công an Khu XII (Sáu điều Bác Hồ dạy CAND)',
      front: './assets/images/real-cards/lanh-dao/01-front.webp',
      back: './assets/images/real-cards/lanh-dao/01-back.webp'
    },
    {
      id: 'ld-02', num: '02',
      name: 'Đại tướng Tô Lâm',
      role: 'Ủy viên Bộ Chính trị, Bí thư Đảng ủy CATW, Bộ trưởng Bộ Công an',
      date: '30/12/2021',
      event: 'Lễ kỷ niệm 70 năm Ngày truyền thống lực lượng Điều tra CAND',
      front: './assets/images/real-cards/lanh-dao/02-front.webp',
      back: './assets/images/real-cards/lanh-dao/02-back.webp'
    },
    {
      id: 'ld-03', num: '03',
      name: 'Lãnh đạo Chính phủ',
      role: 'Thủ tướng Chính phủ; Phó Thủ tướng Trần Lưu Quang (thay mặt trao Thư khen)',
      date: '2023 – 2024',
      event: 'Ghi nhận, biểu dương thành tích đặc biệt xuất sắc của lực lượng',
      front: './assets/images/real-cards/lanh-dao/03-front.webp',
      back: './assets/images/real-cards/lanh-dao/03-back.webp'
    },
    {
      id: 'ld-04', num: '04',
      name: 'Đồng chí Tô Lâm',
      role: 'Tổng Bí thư, Chủ tịch nước CHXHCN Việt Nam',
      date: '20/12/2026',
      event: 'Lễ kỷ niệm 75 năm lực lượng Văn phòng Cơ quan CSĐT (05 nhiệm vụ chiến lược)',
      front: './assets/images/real-cards/lanh-dao/04-front.webp',
      back: './assets/images/real-cards/lanh-dao/04-back.webp'
    },
    {
      id: 'ld-05', num: '05',
      name: 'Thượng tướng Nguyễn Văn Long',
      role: 'Thứ trưởng Bộ Công an, Thủ trưởng Cơ quan CSĐT Bộ Công an',
      date: '20/12/2026',
      event: 'Phát biểu tiếp thu chỉ đạo tại Lễ kỷ niệm 75 năm',
      front: './assets/images/real-cards/lanh-dao/05-front.webp',
      back: './assets/images/real-cards/lanh-dao/05-back.webp'
    },
    {
      id: 'ld-06', num: '06',
      name: 'Trung tướng Trần Minh Tiến',
      role: 'Chánh Văn phòng, Phó Thủ trưởng Thường trực Cơ quan CSĐT Bộ Công an',
      date: '20/12/2026',
      event: 'Diễn văn kỷ niệm 75 năm Ngày truyền thống lực lượng',
      front: './assets/images/real-cards/lanh-dao/06-front.webp',
      back: './assets/images/real-cards/lanh-dao/06-back.webp'
    }
  ],

  realBattleCardsData: [
    { id: 1, num: '01', title: 'Triệt phá băng nhóm Khánh “Trắng”', time: '1996–1998', place: 'TP. Hà Nội', cat: 'toipham' },
    { id: 2, num: '02', title: 'Đường dây ma túy Vũ Xuân Trường', time: '1996–1997', place: 'TP. Hà Nội, tuyến Lào – Việt Nam', cat: 'toipham' },
    { id: 3, num: '03', title: 'Vụ án Tamexco', time: '1996–1997', place: 'TP. Hồ Chí Minh, Bà Rịa – Vũng Tàu', cat: 'kinhte' },
    { id: 4, num: '04', title: 'Vụ án Minh Phụng – EPCO', time: '1997–1999', place: 'TP. Hồ Chí Minh', cat: 'kinhte' },
    { id: 5, num: '05', title: 'Vụ buôn lậu Tân Trường Sanh', time: '1997–1999', place: 'TP. Hồ Chí Minh', cat: 'kinhte' },
    { id: 6, num: '06', title: 'Xóa sổ băng nhóm “Năm Cam”', time: '12/12/2001', place: 'TP. Hồ Chí Minh, tỉnh Tiền Giang', cat: 'toipham' },
    { id: 7, num: '07', title: 'Vụ án Lã Thị Kim Oanh', time: '2001–2004', place: 'TP. Hà Nội', cat: 'kinhte' },
    { id: 8, num: '08', title: 'Vụ án PMU18', time: '2006–2007', place: 'TP. Hà Nội', cat: 'thamnhung' },
    { id: 9, num: '09', title: 'Vụ án Vinashin', time: '2010–2012', place: 'TP. Hải Phòng, TP. Hà Nội', cat: 'thamnhung' },
    { id: 10, num: '10', title: 'Vụ án Huỳnh Thị Huyền Như', time: '2011–2015', place: 'TP. Hồ Chí Minh', cat: 'taichinh' },
    { id: 11, num: '11', title: 'Vụ án Vinalines', time: '2012–2014', place: 'TP. Hồ Chí Minh, TP. Hà Nội', cat: 'thamnhung' },
    { id: 12, num: '12', title: 'Vụ án “bầu” Kiên (ACB)', time: '2012–2014', place: 'TP. Hồ Chí Minh, TP. Hà Nội', cat: 'taichinh' },
    { id: 13, num: '13', title: 'Vụ án Phạm Công Danh (VNCB)', time: '2014–2018', place: 'TP. Hồ Chí Minh, tỉnh Long An', cat: 'taichinh' },
    { id: 14, num: '14', title: 'Vụ án Hà Văn Thắm (OceanBank)', time: '2014–2018', place: 'TP. Hà Nội', cat: 'taichinh' },
    { id: 15, num: '15', title: 'Vụ án VN Pharma – Cục Quản lý Dược', time: '2014–2022', place: 'TP. Hồ Chí Minh, TP. Hà Nội', cat: 'congvu' },
    { id: 16, num: '16', title: 'Vụ Đinh La Thăng, Trịnh Xuân Thanh (PVN/PVC)', time: '2016–2018', place: 'TP. Hà Nội, tỉnh Thái Bình', cat: 'thamnhung' },
    { id: 17, num: '17', title: 'Đường dây đánh bạc nghìn tỷ qua mạng', time: '2017–2018', place: 'Tỉnh Phú Thọ và nhiều tỉnh khác', cat: 'toipham' },
    { id: 18, num: '18', title: 'Vụ án Phan Văn Anh Vũ và đồng phạm', time: '2017–2020', place: 'TP. Đà Nẵng', cat: 'thamnhung' },
    { id: 19, num: '19', title: 'Vụ án MobiFone mua AVG', time: '2018–2019', place: 'TP. Hà Nội', cat: 'thamnhung' },
    { id: 20, num: '20', title: 'Gian lận thi THPT quốc gia 2018', time: '2018–2020', place: 'Hà Giang, Sơn La, Hòa Bình', cat: 'congvu' },
    { id: 21, num: '21', title: 'Vụ đất 8-12 Lê Duẩn (Nguyễn Thành Tài)', time: '2018–2020', place: 'TP. Hồ Chí Minh', cat: 'thamnhung' },
    { id: 22, num: '22', title: 'Vụ án Sabeco (đất 2-4-6 Hai Bà Trưng)', time: '2018–2021', place: 'TP. Hồ Chí Minh, TP. Hà Nội', cat: 'thamnhung' },
    { id: 23, num: '23', title: 'Vụ án Công ty Nhật Cường', time: '2019–2021', place: 'TP. Hà Nội', cat: 'kinhte' },
    { id: 24, num: '24', title: 'Vụ án Gang thép Thái Nguyên (TISCO II)', time: '2019–2021', place: 'TP. Hà Nội, tỉnh Thái Nguyên', cat: 'thamnhung' },
    { id: 25, num: '25', title: 'Vụ Bệnh viện Mắt TP.HCM', time: '2020–2022', place: 'TP. Hồ Chí Minh', cat: 'congvu' },
    { id: 26, num: '26', title: 'Đường dây buôn lậu hơn 200 triệu lít xăng (920G)', time: '2021–2026', place: 'Đồng Nai, Long An, Khánh Hòa, Cần Thơ', cat: 'kinhte' },
    { id: 27, num: '27', title: 'Vụ án Việt Á', time: '2021–2024', place: 'TP. Hà Nội, tỉnh Hải Dương', cat: 'congvu' },
    { id: 28, num: '28', title: 'Vụ án AIC – Bệnh viện Đa khoa Đồng Nai', time: '2022–2023', place: 'Tỉnh Đồng Nai', cat: 'thamnhung' },
    { id: 29, num: '29', title: 'Vụ án tiêu cực ngành đăng kiểm', time: '2022–2024', place: 'TP. Hà Nội, TP. Hồ Chí Minh', cat: 'congvu' },
    { id: 30, num: '30', title: 'Vụ án FLC', time: '2022–2024', place: 'TP. Hà Nội, TP. Hồ Chí Minh', cat: 'taichinh' },
    { id: 31, num: '31', title: 'Vụ án Tân Hoàng Minh', time: '2022–2024', place: 'TP. Hà Nội', cat: 'taichinh' },
    { id: 32, num: '32', title: 'Vụ án Vạn Thịnh Phát – SCB', time: '2022–2025', place: 'TP. Hồ Chí Minh', cat: 'taichinh' },
    { id: 33, num: '33', title: 'Vụ án Trần Quí Thanh', time: '2023–2024', place: 'TP. Hồ Chí Minh, tỉnh Đồng Nai', cat: 'toipham' },
    { id: 34, num: '34', title: 'Vụ án Xuyên Việt Oil', time: '2023–2024', place: 'TP. Hồ Chí Minh, tỉnh Bến Tre', cat: 'thamnhung' },
    { id: 35, num: '35', title: 'Vụ án Tập đoàn Phúc Sơn', time: '2024–2025', place: 'Vĩnh Phúc, Quảng Ngãi, Phú Thọ', cat: 'thamnhung' },
    { id: 36, num: '36', title: 'Vụ án kẹo rau củ Kera (Công ty Chị Em Rọt)', time: '2025', place: 'TP. Hồ Chí Minh', cat: 'congvu' }
  ].map(c => Object.assign({}, c, {
    front: `./assets/images/real-cards/chien-cong/${c.num}-front.webp`,
    back: `./assets/images/real-cards/chien-cong/${c.num}-back.webp`
  })),

  // Kho nguồn nguyên văn cho Ngăn kéo "Xem nguồn nguyên văn" (Source Drawer)
  sourceCatalog: {
    'src-1951': {
      badge: 'Mốc lịch sử có nguồn',
      source: 'Cổng TTĐT Bộ Công an (Longform)',
      ref: 'Quyết nghị Bộ Nội vụ (31/12/1951)',
      quote: '“Ngày 31/12/1951, Bộ Nội vụ (nay là Bộ Công an) quyết nghị thành lập Phòng Chấp pháp thuộc Ty Bảo vệ chính trị – Nha Công an Trung ương và Ban Chấp pháp ở Công an các Liên khu, đảm nhiệm bắt, hỏi cung và tham mưu công tác điều tra.”',
      url: 'https://bocongan.gov.vn/truyen-thong/longform/lich-su-truyen-thong-xay-dung-chien-dau-truong-thanh-cua-luc-luong-van-phong-co-quan-canh-sat-dieu-tra-1753376381',
      targetSection: '#timeline'
    },
    'src-1953': {
      badge: 'Văn bản lịch sử',
      source: 'Chủ tịch nước & Bộ Công an',
      ref: 'Sắc lệnh 141-SL (16/02/1953) & Cục Chấp pháp (29/09/1961)',
      quote: '“Ngày 16/02/1953, Chủ tịch Hồ Chí Minh ký Sắc lệnh 141-SL đổi Nha Công an thành Thứ Bộ Công an, lập Vụ Chấp pháp. Ngày 17/02/1955 tách phần điều tra thành Phòng Chấp pháp; 28/08/1959 nâng lên Vụ Chấp pháp và 29/09/1961 đổi tên thành Cục Chấp pháp.”',
      url: 'https://bocongan.gov.vn/truyen-thong/longform/lich-su-truyen-thong-xay-dung-chien-dau-truong-thanh-cua-luc-luong-van-phong-co-quan-canh-sat-dieu-tra-1753376381',
      targetSection: '#timeline'
    },
    'src-250': {
      badge: 'Văn bản pháp lý',
      source: 'Hệ thống văn bản tổ chức CAND',
      ref: 'Nghị định số 250/CP (12/06/1981)',
      quote: '“Hội đồng Chính phủ ban hành Nghị định số 250/CP tách Cục Chấp pháp thành Cục An ninh điều tra xét hỏi và Cục Cảnh sát điều tra xét hỏi trực thuộc Tổng cục CSND, thiết lập thống nhất 3 cấp Cục – Phòng – Đội.”',
      url: '',
      targetSection: '#archive'
    },
    'src-2004': {
      badge: 'Văn bản pháp lý',
      source: 'Ủy ban Thường vụ Quốc hội',
      ref: 'Pháp lệnh 23/2004/PL-UBTVQH11 (20/8 & 01/10/2004)',
      quote: '“Cơ quan Cảnh sát điều tra được tổ chức lại thành 04 đơn vị chuyên sâu; Văn phòng Cơ quan Cảnh sát điều tra chính thức mang tên gọi mới từ ngày 01/10/2004.”',
      url: '',
      targetSection: '#archive'
    },
    'src-2026-speech': {
      badge: 'Chỉ đạo lãnh đạo',
      source: 'Báo Nhân Dân (nhandan.vn)',
      ref: 'Lễ kỷ niệm 75 năm (20/12/2026)',
      quote: '“Lực lượng Văn phòng Cơ quan Cảnh sát điều tra là ‘trái tim’, ‘đầu não’, ‘hệ thần kinh trung ương’ của công tác điều tra; phải là nòng cốt trong xây dựng xã hội không tội phạm với lộ trình 2027–2030.”',
      url: 'https://nhandan.vn/luc-luong-van-phong-co-quan-canh-sat-dieu-tra-phai-la-nong-cot-trong-xay-dung-xa-hoi-khong-toi-pham-post1011877.html',
      targetSection: '#archive'
    },
    'src-2026-cand': {
      badge: 'Bài báo chính thống',
      source: 'Báo Công an nhân dân (cand.vn)',
      ref: 'Bài viết ngày 20/12/2026',
      quote: '“Công tác điều tra, xử lý tội phạm phải gắn với kiến tạo phát triển đất nước; quyết tâm hiện đại hóa và chuyển đổi số toàn trình tố tụng hình sự trước năm 2030.”',
      url: 'https://cand.vn/cong-tac-dieu-tra-xu-ly-toi-pham-phai-gan-voi-kien-tao-phat-trien-dat-nuoc-post830975.html',
      targetSection: '#archive'
    },
    'src-qd422': {
      badge: 'Đề án Chuyển đổi số',
      source: 'Thủ tướng Chính phủ & Bộ Công an',
      ref: 'Quyết định 422/QĐ-TTg (10/03/2026) & QĐ 2323/QĐ-TTg (26/11/2026)',
      quote: '“Phê duyệt Đề án chuyển đổi số trong tố tụng hình sự; cụ thể hóa Phương án 01/PA-BCA-C01 (18/02/2025) và Hướng dẫn 30/HD-BCA-C01 (22/06/2025). Ngày 26/11/2026, QĐ 2323/QĐ-TTg sửa đổi mốc hoàn thành CSDL tập trung & dùng chung đến hết tháng 06/2027, giữ nguyên mục tiêu hoàn thành toàn quốc hết năm 2027.”',
      url: '',
      targetSection: '#archive'
    },
    'src-bacho': {
      badge: 'Huấn thị Bác Hồ',
      source: 'Thư gửi Công an Khu XII',
      ref: 'Ngày 11/03/1948 & Lệnh số 34/LCT (1962)',
      quote: '“Đối với tự mình, phải cần, kiệm, liêm, chính. Đối với đồng sự, phải thân ái giúp đỡ. Đối với Chính phủ, phải tuyệt đối trung thành. Đối với Nhân dân, phải kính trọng, lễ phép. Đối với công việc, phải tận tụy. Đối với địch, phải cương quyết, khôn khéo.”',
      url: '',
      targetSection: '#achievements'
    },
    'src-awards': {
      badge: 'Phần thưởng cao quý',
      source: 'Hồ sơ truyền thống 75 năm',
      ref: 'Quyết định 05/12/2026 & Lễ 20/12/2026',
      quote: '“Lực lượng vinh dự đón nhận Huân chương Hồ Chí Minh (20/12/2026), Danh hiệu Anh hùng LLVTND (05/12/2026), cùng 03 Huân chương Quân công, 04 Huân chương Chiến công hạng Nhất, 06 Cờ thi đua Chính phủ và 10 Cờ thi đua Bộ Công an.”',
      url: 'https://bocongan.gov.vn/truyen-thong/longform/lich-su-truyen-thong-xay-dung-chien-dau-truong-thanh-cua-luc-luong-van-phong-co-quan-canh-sat-dieu-tra-1753376381',
      targetSection: '#awardsSection'
    }
  },

  // 10 câu hỏi trắc nghiệm nhanh "Hành trình 75 năm"
  quizQuestions: [
    {
      q: 'Ngày truyền thống lực lượng Văn phòng Cơ quan Cảnh sát điều tra là ngày nào?',
      options: ['19/08/1945', '31/12/1951', '12/06/1981', '01/10/2004'],
      answer: 1,
      explain: 'Ngày 31/12/1951, Bộ Nội vụ quyết nghị thành lập Phòng Chấp pháp thuộc Ty Bảo vệ chính trị – Nha Công an Trung ương.',
      sourceId: 'src-1951'
    },
    {
      q: 'Văn bản nào tách Cục Chấp pháp thành Cục An ninh điều tra xét hỏi và Cục Cảnh sát điều tra xét hỏi (3 cấp)?',
      options: ['Sắc lệnh 141-SL (1953)', 'Nghị định 250/CP (12/06/1981)', 'Pháp lệnh 23/2004', 'Luật Tổ chức CQĐT 2015'],
      answer: 1,
      explain: 'Nghị định số 250/CP ngày 12/06/1981 là bước ngoặt chuyên sâu hóa hoạt động điều tra hình sự 3 cấp (Cục – Phòng – Đội).',
      sourceId: 'src-250'
    },
    {
      q: 'Đơn vị chính thức mang tên gọi “Văn phòng Cơ quan Cảnh sát điều tra” từ ngày nào?',
      options: ['29/09/1961', '27/03/1992', '01/10/2004', '10/03/2026'],
      answer: 2,
      explain: 'Thực hiện Pháp lệnh 23/2004/PL-UBTVQH11 (20/08/2004), Văn phòng Cơ quan CSĐT chính thức mang tên gọi mới từ 01/10/2004.',
      sourceId: 'src-2004'
    },
    {
      q: 'Tại Lễ kỷ niệm 70 năm (30/12/2021), Đại tướng Tô Lâm căn dặn cán bộ điều tra phải có chuẩn mực nào?',
      options: [
        'Cái đầu lạnh, trái tim nóng, hai bàn tay thực sự trong sạch',
        'Quyết đoán, thần tốc và bí mật tuyệt đối',
        'Cần, kiệm, liêm, chính, chí công vô tư',
        'Trọng cung hơn trọng chứng'
      ],
      answer: 0,
      explain: 'Đây là chuẩn mực liêm chính và bản lĩnh sâu sắc dành cho người điều tra viên Công an nhân dân.',
      sourceId: 'src-2026-speech'
    },
    {
      q: 'Quyết định số 422/QĐ-TTg ngày 10/03/2026 của Thủ tướng Chính phủ phê duyệt đề án nào?',
      options: [
        'Xây dựng trụ sở tại Mỹ Hưng',
        'Chuyển đổi số trong tố tụng hình sự',
        'Tách hệ thống điều tra 3 cấp',
        'Hợp tác Interpol Việt Nam'
      ],
      answer: 1,
      explain: 'Quyết định 422/QĐ-TTg là khung chiến lược chuyển đổi số toàn trình tố tụng hình sự, hiện đại hóa lực lượng trước năm 2030.',
      sourceId: 'src-qd422'
    },
    {
      q: 'Hai phần thưởng cao quý nhất lực lượng đón nhận trong tháng 12/2026 là gì?',
      options: [
        'Huân chương Quân công & Cờ thi đua Chính phủ',
        'Huân chương Sao Vàng & Giải thưởng Hồ Chí Minh',
        'Huân chương Hồ Chí Minh & Danh hiệu Anh hùng LLVTND',
        'Huân chương Chiến công hạng Nhất & Thư khen Thủ tướng'
      ],
      answer: 2,
      explain: 'Chủ tịch nước phong tặng Danh hiệu Anh hùng LLVTND ngày 05/12/2026 và trao Huân chương Hồ Chí Minh tại Lễ kỷ niệm 20/12/2026.',
      sourceId: 'src-awards'
    },
    {
      q: 'Chuyên án triệt phá băng nhóm tội phạm có tổ chức “Năm Cam” (12/2001) mang bí số nào?',
      options: ['920G', 'Z5.01', '141-SL', 'C01-75'],
      answer: 1,
      explain: 'Chuyên án Z5.01 cất lưới tháng 12/2001, năm 2003 xét xử 155 bị cáo, khẳng định chân lý “không có vùng cấm”.',
      sourceId: 'src-awards'
    },
    {
      q: 'Trong 05 nhiệm vụ ngày 20/12/2026, lộ trình xây dựng “xã hội không tội phạm” được đặt trong giai đoạn nào?',
      options: ['2025 – 2027', '2026 – 2028', '2027 – 2030', '2030 – 2035'],
      answer: 2,
      explain: 'Tổng Bí thư, Chủ tịch nước Tô Lâm giao nhiệm vụ nòng cốt xây dựng “xã hội không tội phạm” theo lộ trình 2027 – 2030.',
      sourceId: 'src-2026-speech'
    },
    {
      q: 'Thư của Chủ tịch Hồ Chí Minh gửi Công an Khu XII (Sáu điều Bác Hồ dạy CAND) viết vào ngày nào?',
      options: ['19/08/1945', '11/03/1948', '31/12/1951', '02/09/1954'],
      answer: 1,
      explain: 'Ngày 11/03/1948, Bác Hồ viết thư gửi Công an Khu XII nêu rõ Sáu điều dạy CAND – kim chỉ nam xuyên suốt 75 năm.',
      sourceId: 'src-bacho'
    },
    {
      q: 'Bộ thẻ chiến công 10×15cm trong triển lãm số này ghi nhận tổng cộng bao nhiêu chuyên án, đại án tiêu biểu?',
      options: ['12 thẻ', '24 thẻ', '36 thẻ', '48 thẻ'],
      answer: 2,
      explain: 'Trọn bộ gồm 36 thẻ chiến công hai mặt (từ vụ Khánh “Trắng” 1996 đến vụ kẹo rau củ Kera 2025), kèm 06 thẻ lời chỉ đạo lãnh đạo.',
      sourceId: 'src-awards'
    }
  ],

  // 09 Slide cho chế độ Trình chiếu thuyết trình toàn màn hình
  presentationSlides: [
    {
      kicker: 'Mở đầu triển lãm',
      title: 'Bảo tàng Lịch sử 75 năm Văn phòng Cơ quan CSĐT',
      subtitle: '31/12/1951 – 31/12/2026 • Học viện Cảnh sát nhân dân',
      body: 'Hành trình Truyền thống – Bản lĩnh – Cống hiến – Đổi mới – Phát triển, kết nối tư liệu số, 42 bộ thẻ hai mặt, AI Đại úy Nguyễn Phan Hiền Anh và không gian thực tế ảo VR 3D.',
      bullets: ['09 dấu mốc biên niên lịch sử (1945 – 2026)', '06 chương sách ảnh A3 số hóa có thuyết minh', '36 thẻ Chiến công + 06 thẻ Dấu ấn Lãnh đạo (84 mặt ảnh)'],
      image: './assets/images/hero-banner-official.jpg',
      sourceId: 'src-1951'
    },
    {
      kicker: 'Giai đoạn 1945 – 1954',
      title: 'Ra đời trong khói lửa kháng chiến',
      subtitle: 'Mốc son 31/12/1951: Thành lập Phòng Chấp pháp',
      body: 'Từ Sở Liêm phóng, Sở Trinh sát và Quốc gia Tự vệ cuộc (19/08/1945), đến ngày 31/12/1951 Phòng Chấp pháp chính thức ra đời – khai sinh lực lượng điều tra chuyên trách theo tố tụng hình sự.',
      bullets: ['Sáu điều Bác Hồ dạy CAND (11/03/1948)', 'Khám phá vụ Liên tôn liên minh, gián điệp E Ly', 'Đóng góp vào Chiến thắng lịch sử Điện Biên Phủ (1954)'],
      image: './assets/images/photos/chuong-01-dbp.jpg',
      sourceId: 'src-1951'
    },
    {
      kicker: 'Giai đoạn 1953 – 2004',
      title: 'Trưởng thành & Chuyên sâu hóa tổ chức',
      subtitle: 'Sắc lệnh 141-SL • Nghị định 250/CP • Pháp lệnh 23/2004',
      body: 'Tổ chức lực lượng từng bước tinh gọn, thống nhất 3 cấp (Cục – Phòng – Đội) từ Trung ương đến cơ sở, hình thành Văn phòng Cơ quan CSĐT ngày 01/10/2004.',
      bullets: ['12/06/1981: Nghị định 250/CP tách 2 hệ thống Điều tra', '28/06/1988: Thông qua Bộ luật TTHS đầu tiên', '01/10/2004: Mang tên gọi Văn phòng Cơ quan CSĐT'],
      image: './assets/images/photos/moc-05-law.jpg',
      sourceId: 'src-250'
    },
    {
      kicker: 'Kim chỉ nam lãnh đạo',
      title: '“Cái đầu lạnh, trái tim nóng, hai bàn tay sạch”',
      subtitle: '06 dấu ấn chỉ đạo xuyên suốt 75 năm',
      body: 'Lãnh đạo Đảng, Nhà nước và Bộ Công an luôn xác lập chuẩn mực đạo đức, kỷ luật thép và vị thế “trái tim”, “đầu não”, “hệ thần kinh trung ương” của lực lượng.',
      bullets: ['Chủ tịch Hồ Chí Minh (11/03/1948 & 1962)', 'Đại tướng Tô Lâm – Lễ kỷ niệm 70 năm (30/12/2021)', 'Tổng Bí thư, Chủ tịch nước Tô Lâm – Lễ 75 năm (20/12/2026)'],
      image: './assets/images/real-cards/lanh-dao/04-back.webp',
      sourceId: 'src-2026-speech'
    },
    {
      kicker: 'Chiến công hiển hách',
      title: '36 Đại án & Chuyên án tiêu biểu (1996 – 2025)',
      subtitle: '“Không có vùng cấm – Không có ngoại lệ”',
      body: 'Từ triệt phá băng nhóm tội phạm có tổ chức đến các đại án tham nhũng, tài chính – ngân hàng và bảo vệ sức khỏe người tiêu dùng trên không gian mạng.',
      bullets: ['Khánh “Trắng”, Vũ Xuân Trường, Năm Cam (Z5.01)', 'PVN/PVC, Vũ “nhôm”, FLC, Vạn Thịnh Phát – SCB', 'Việt Á, Đăng kiểm, Xuyên Việt Oil, Phúc Sơn, Kera 2025'],
      image: './assets/images/real-cards/chien-cong/06-front.webp',
      sourceId: 'src-awards'
    },
    {
      kicker: 'Phần thưởng cao quý',
      title: 'Đỉnh cao vinh quang 75 năm (2026)',
      subtitle: 'Huân chương Hồ Chí Minh & Anh hùng LLVTND',
      body: 'Ghi nhận xứng đáng của Đảng, Nhà nước, Chính phủ và Nhân dân đối với cống hiến bền bỉ của các thế hệ cán bộ, chiến sĩ Văn phòng Cơ quan CSĐT.',
      bullets: ['Huân chương Hồ Chí Minh (20/12/2026)', 'Danh hiệu Anh hùng LLVTND (05/12/2026)', '03 Huân chương Quân công & 04 Huân chương Chiến công hạng Nhất'],
      image: './assets/images/photos/moc-09-hchcm.jpg',
      sourceId: 'src-awards'
    },
    {
      kicker: 'Tương lai & Công nghệ',
      title: 'Chuyển đổi số & Lộ trình 2027 – 2030',
      subtitle: 'Quyết định 422/QĐ-TTg (10/03/2026)',
      body: 'Đẩy mạnh chuyển đổi số toàn trình tố tụng hình sự, làm chủ dữ liệu lớn truy vết dòng tiền, tài sản số; nòng cốt xây dựng “xã hội không tội phạm”.',
      bullets: ['Phương án 01/PA-BCA-C01 & Hướng dẫn 30/HD-BCA-C01', 'Hợp tác quốc tế Interpol Việt Nam', 'Hiện đại hóa toàn diện lực lượng trước năm 2030'],
      image: './assets/images/photos/moc-08-interpol.jpg',
      sourceId: 'src-qd422'
    },
    {
      kicker: 'Học viện CSND tiếp bước',
      title: '04 phẩm chất thế hệ điều tra viên mới',
      subtitle: 'Bản lĩnh – Thể lực – Trí tuệ – Công nghệ',
      body: 'Học viên Học viện Cảnh sát nhân dân hôm nay trân trọng quá khứ 75 năm hào hùng, sáng tạo không gian biên niên lịch sử số phục vụ học tập, tuyên truyền.',
      bullets: ['Bản lĩnh chính trị vững vàng', 'Thể lực tinh nhuệ, kỷ luật thép', 'Trí tuệ sắc bén & làm chủ công nghệ số'],
      image: './assets/images/photos/khu-06-hvcsnd.jpg',
      sourceId: 'src-2026-cand'
    },
    {
      kicker: 'Trải nghiệm tương tác',
      title: 'Khám phá Bảo tàng VR 3D & AI Hướng dẫn',
      subtitle: 'Đại úy Nguyễn Phan Hiền Anh (Số hiệu 506-914)',
      body: 'Quét và trải nghiệm trực tiếp không gian 3D 360° (vr.html), trò chuyện hỏi đáp tiếng Việt với AI có giọng đọc & micro, và thử sức 10 câu trắc nghiệm 75 năm!',
      bullets: ['Phòng 3D 20×26m tích hợp bục lục giác 75 năm', '42 bộ thẻ lật 2 mặt sắc nét trên mọi thiết bị', 'Hoạt động mượt trên điện thoại 360–430px'],
      image: './assets/images/gallery/khu-06.jpg',
      sourceId: 'src-awards'
    }
  ]
};
