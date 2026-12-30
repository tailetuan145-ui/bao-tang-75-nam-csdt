/* =====================================================================
   CẤU HÌNH & KHO DỮ LIỆU TẬP TRUNG
   Bảo tàng Lịch sử 75 năm – Văn phòng Cơ quan Cảnh sát điều tra (1951–2026)
   Tất cả đường dẫn sử dụng ./ tương đối để tương thích GitHub Pages subpath.
   ===================================================================== */

window.MUSEUM_CONFIG = {
  // Mặc định trỏ thẳng tới Bảo tàng VR 3D tích hợp sẵn (./vr.html).
  // Có thể đổi sang link phòng OpenVGAL bên ngoài nếu cần (VD: 'https://username.github.io/bao-tang-vr/viewer.html').
  VR_DEFAULT_URL: './vr.html',
  AI_DEFAULT_MODEL: 'gemini-2.5-flash',
  AI_AVATAR_URL: './assets/images/ai/dai-uy-nguyen-phan-hien-anh.png',
  HERO_IMAGE_URL: './assets/images/hero-banner.jpg',
  STORAGE_KEYS: {
    vrUrl: 'csdt_vr_url',
    aiApiKey: 'csdt_gemini_api_key',
    aiModel: 'csdt_gemini_model',
    chatHistory: 'csdt_ai_chat_history_v2'
  }
};

window.MUSEUM_DATA = {
  timelineData: [
    {
      id: 1,
      period: '1945-1975',
      year: '19/08/1945',
      tag: 'Tiền thân lực lượng',
      title: 'Cách mạng Tháng Tám & Các tổ chức tiền thân',
      short: 'Ra đời Sở Liêm phóng (Bắc Bộ), Sở Trinh sát (Trung Bộ) và Quốc gia Tự vệ cuộc (Nam Bộ).',
      event: 'Cách mạng Tháng Tám thành công, chính quyền cách mạng được thiết lập. Các tổ chức đầu tiên của Công an nhân dân ra đời ở cả ba miền gồm Sở Liêm phóng (Bắc Bộ), Sở Trinh sát (Trung Bộ) và Quốc gia Tự vệ cuộc (Nam Bộ), đặt nền móng đầu tiên cho công tác điều tra, chấp pháp.',
      impact: 'Trấn áp phản cách mạng, bảo vệ chính quyền cách mạng non trẻ; từng bước hình thành hoạt động điều tra ban đầu, tiêu biểu là vụ án số 7 phố Ôn Như Hầu (12/07/1946).',
      image: './assets/images/timeline/moc-01.jpg',
      realImage: './assets/images/timeline-real/moc01-cover.webp',
      realCaption: 'Lực lượng tự vệ và quần chúng nhân dân Hà Nội tiến vào chiếm Bắc Bộ phủ (19/08/1945). Nguồn: Học viện CSND.',
      realGallery: [
        { src: './assets/images/timeline-real/moc01-cover.webp', caption: 'Lực lượng tự vệ và quần chúng nhân dân Hà Nội chiếm Bắc Bộ phủ (19/08/1945). Nguồn: Học viện CSND.' },
        { src: './assets/images/timeline-real/moc01-phu1.webp', fit: 'contain', caption: 'Lực lượng Liêm phóng và Cảnh sát tự vệ Bắc Bộ bảo vệ Lễ Tuyên ngôn Độc lập (02/09/1945). Nguồn: Học viện CSND.' },
        { src: './assets/images/timeline-real/moc01-phu2.webp', caption: 'Đội trinh sát Sở Công an Bắc Bộ điều tra, khám phá vụ án số 7 phố Ôn Như Hầu (12/07/1946). Nguồn: Học viện CSND.' }
      ],
      caption: 'Áp phích bảo tàng: Các tổ chức tiền thân của lực lượng CAND ra đời tháng 08/1945.'
    },
    {
      id: 2,
      period: '1945-1975',
      year: '31/12/1951',
      tag: 'Mốc son ra đời',
      title: 'Thành lập Phòng Chấp pháp – Ngày truyền thống',
      short: 'Bộ Nội vụ quyết nghị thành lập Phòng Chấp pháp thuộc Ty Bảo vệ chính trị – Nha Công an Trung ương.',
      event: 'Ngày 31/12/1951, Bộ Nội vụ (nay là Bộ Công an) quyết nghị thành lập Phòng Chấp pháp thuộc Ty Bảo vệ chính trị – Nha Công an Trung ương và Ban Chấp pháp thuộc Phòng Bảo vệ chính trị tại Công an các Liên khu, đảm nhiệm bắt, hỏi cung và tham mưu công tác điều tra, xét hỏi.',
      impact: 'Mốc son lịch sử đánh dấu sự ra đời của lực lượng điều tra chuyên trách theo tố tụng hình sự; điều tra nhiều vụ gián điệp, phản động (Liên tôn liên minh, gián điệp E Ly, Tân Phong cách mạng hội...), góp phần vào Chiến thắng Điện Biên Phủ (1954).',
      image: './assets/images/timeline/moc-02.jpg',
      realImage: './assets/images/timeline-real/moc02-phu2.webp',
      realCaption: 'Lực lượng Công an bảo vệ đoàn dân công mở đường phục vụ Chiến dịch Điện Biên Phủ (1954). Nguồn: Học viện CSND.',
      realGallery: [
        { src: './assets/images/timeline-real/moc02-phu2.webp', caption: 'Lực lượng Công an bảo vệ đoàn dân công mở đường phục vụ Chiến dịch Điện Biên Phủ (1954). Nguồn: Học viện CSND.' },
        { src: './assets/images/timeline-real/moc02-cover.webp', caption: 'Chủ tịch Hồ Chí Minh chủ trì Hội đồng Chính phủ đổi Thứ bộ Công an thành Bộ Công an (27–29/08/1953). Nguồn: Học viện CSND.' },
        { src: './assets/images/timeline-real/moc02-phu1.webp', caption: 'Nhà in nội san “Rèn luyện” của lực lượng Công an tại chiến khu trong kháng chiến chống Pháp. Nguồn: Học viện CSND.' }
      ],
      caption: 'Áp phích bảo tàng: Mốc son thành lập Phòng Chấp pháp ngày 31/12/1951.'
    },
    {
      id: 3,
      period: '1945-1975',
      year: '1954 – 1975',
      tag: 'Hoàn thiện & Kháng chiến',
      title: 'Cục Chấp pháp (1961) & Kháng chiến chống Mỹ',
      short: 'Từ Sắc lệnh 141-SL (16/02/1953) đến Cục Chấp pháp (29/09/1961); phá vụ bạo loạn Đồng Văn (1959–1961) & Pha Long.',
      event: 'Cầu nối tổ chức từ Sắc lệnh 141-SL (16/02/1953) lập Vụ Chấp pháp; 17/02/1955 tách Phòng Chấp pháp; 28/08/1959 nâng Vụ Chấp pháp và 29/09/1961 đổi tên thành Cục Chấp pháp. Trong kháng chiến chống Mỹ, lực lượng phát động phong trào “bảo mật phòng gian”, phá hàng trăm vụ gián điệp, biệt kích, đập tan kế hoạch “Bắc tiến”.',
      impact: 'Khám phá vụ bạo loạn Đồng Văn (Hà Giang, 30/11/1959 – 31/01/1960, xét xử 21/10/1961) và Pha Long (Lào Cai); giữ vững an ninh miền Bắc và chi viện miền Nam, góp phần thống nhất đất nước.',
      image: './assets/images/timeline/moc-03.jpg',
      realImage: './assets/images/timeline-real/moc03-cover.webp',
      realCaption: 'Trinh sát chống gián điệp biệt kích khống chế toán gián điệp liên lạc về Sài Gòn. Nguồn: Học viện CSND.',
      realGallery: [
        { src: './assets/images/timeline-real/moc03-cover.webp', caption: 'Trinh sát chống gián điệp biệt kích khống chế toán gián điệp liên lạc về Sài Gòn. Nguồn: Học viện CSND.' },
        { src: './assets/images/timeline-real/moc03-phu1.webp', caption: 'Phiên tòa xét xử các đối tượng cầm đầu vụ nổi phỉ, gây bạo loạn ở Đồng Văn (Hà Giang). Nguồn: Học viện CSND.' },
        { src: './assets/images/timeline-real/moc03-phu2.webp', fit: 'contain', caption: 'Lễ phong hàm cho lực lượng CSND tại Nhà hát Lớn Hà Nội (22/12/1962). Nguồn: Học viện CSND.' }
      ],
      caption: 'Áp phích bảo tàng: Hoàn thiện tổ chức (1953 – 1961) & Kháng chiến chống Mỹ cứu nước.'
    },
    {
      id: 4,
      period: '1945-1975',
      year: '1975 – 1980',
      tag: 'Sau thống nhất & Biên giới',
      title: 'Ổn định vùng mới giải phóng & Bảo vệ biên giới',
      short: 'Hợp nhất Bộ Công an và Bộ Nội vụ (06/1975); bảo vệ biên giới Tây Nam và phía Bắc (08/1978 – 03/1979).',
      event: 'Sau ngày 30/04/1975, lực lượng Chấp pháp tham mưu phương án, kế hoạch điều tra, đấu tranh kịp thời âm mưu gián điệp, chiến tranh tâm lý, kích động gây rối; giữ vững ổn định tại vùng mới giải phóng và phối hợp bảo vệ biên giới Tây Nam, phía Bắc (08/1978 – 03/1979).',
      impact: 'Giữ vững ổn định chính trị và trật tự an toàn xã hội trong giai đoạn chuyển giao lịch sử đầy cam go sau ngày thống nhất đất nước.',
      image: './assets/images/timeline/moc-04.jpg',
      realImage: './assets/images/photos/moc-04-1975.jpg',
      realCaption: 'Dinh Độc Lập – biểu tượng Đại thắng mùa Xuân 30/04/1975, thống nhất đất nước (CC BY-SA 4.0).',
      realGallery: [
        { src: './assets/images/photos/moc-04-1975.jpg', caption: 'Dinh Độc Lập – biểu tượng Đại thắng mùa Xuân 30/04/1975, thống nhất đất nước (CC BY-SA 4.0).' },
        { src: './assets/images/timeline-real/moc04-phu1.webp', caption: 'Tư liệu lịch sử cuộc chiến đấu bảo vệ biên giới phía Bắc (17/02/1979). Nguồn: Báo QĐND.' },
        { src: './assets/images/timeline-real/moc04-phu2.webp', caption: 'Tư liệu bảo vệ biên giới Tây Nam và thực hiện nhiệm vụ quốc tế (1978 – 1979). Nguồn: Báo QĐND.' }
      ],
      caption: 'Áp phích bảo tàng: Lực lượng Chấp pháp ổn định sau thống nhất và bảo vệ biên giới (1975 – 1980).'
    },
    {
      id: 5,
      period: '1975-2004',
      year: '12/06/1981',
      tag: 'Bước ngoặt chuyên sâu',
      title: 'Nghị định 250/CP – Tách 2 hệ thống Điều tra',
      short: 'Tách Cục Chấp pháp thành Cục An ninh điều tra xét hỏi và Cục Cảnh sát điều tra xét hỏi (3 cấp: Cục – Phòng – Đội).',
      event: 'Ngày 12/06/1981, Hội đồng Chính phủ ban hành Nghị định số 250/CP quy định tổ chức Bộ Nội vụ gồm 4 Tổng cục. Cục Cảnh sát điều tra xét hỏi trực thuộc Tổng cục CSND được thiết lập thống nhất 3 cấp từ Trung ương đến huyện (Cục – Phòng – Đội).',
      impact: 'Bước ngoặt chuyên sâu hóa hoạt động điều tra hình sự theo tố tụng; xử lý thành công nhiều vụ án kinh tế, buôn lậu lớn đầu thập niên 1980 như vụ buôn lậu tàu Ba Đình (Công ty Vận tải biển Hà Nội).',
      image: './assets/images/timeline/moc-05.jpg',
      realImage: './assets/images/timeline-real/moc05-cothidua.webp',
      realCaption: 'Văn phòng Cơ quan CSĐT đón nhận Cờ thi đua của Chính phủ. Nguồn: Cổng TTĐT Bộ Công an.',
      realGallery: [
        { src: './assets/images/timeline-real/moc05-cothidua.webp', caption: 'Văn phòng Cơ quan CSĐT đón nhận Cờ thi đua của Chính phủ. Nguồn: Cổng TTĐT Bộ Công an.' },
        { src: './assets/images/timeline-real/moc05-phu2.webp', fit: 'contain', caption: 'Lời dạy của Chủ tịch Hồ Chí Minh về phát huy sức mạnh Nhân dân trong giữ gìn an ninh trật tự. Nguồn: Học viện CSND.' },
        { src: './assets/images/photos/moc-05-law.jpg', caption: 'Nhà Quốc hội Việt Nam – biểu tượng cơ quan lập pháp & hành lang pháp lý (CC BY-SA 4.0).' }
      ],
      caption: 'Áp phích bảo tàng: Nghị định số 250/CP ngày 12/06/1981 chuyên sâu hóa hệ thống điều tra.'
    },
    {
      id: 6,
      period: '1975-2004',
      year: '1986 – 2004',
      tag: 'Đổi mới & Pháp lý',
      title: 'BLTTHS 1988, Cục CSĐT & Chuyên án Năm Cam',
      short: 'BLTTHS đầu tiên (28/06/1988); Pháp lệnh Tổ chức ĐTHS (04/04/1989); lập Cục CSĐT (27/03/1992); Chuyên án Năm Cam Z5.01.',
      event: 'Hoàn thiện nền tảng pháp lý tố tụng hình sự thời kỳ Đổi mới; ngày 27/03/1992 Bộ trưởng Bộ Nội vụ quy định chức năng, tổ chức của Cục Cảnh sát điều tra (tỉnh có Phòng CSĐT, huyện có Đội CSĐT).',
      impact: 'Triệt phá Chuyên án Năm Cam (Z5.01, cất lưới 12/12/2001, xét xử 2003: 155 bị cáo, 06 án tử hình gồm Năm Cam và 5 đồng phạm, 04 án chung thân), Khánh “Trắng” (1996), Vũ Xuân Trường, Tamexco, Minh Phụng – EPCO, Tân Trường Sanh, Lã Thị Kim Oanh.',
      image: './assets/images/timeline/moc-06.jpg',
      realImage: './assets/images/timeline-real/moc06-cover.webp',
      realCaption: 'Tư liệu Chuyên án Năm Cam (Z5.01, 2001–2003) – tướng Tư Bốn trao đổi về chuyên án. Nguồn: Báo Pháp luật Việt Nam.',
      realGallery: [
        { src: './assets/images/timeline-real/moc06-cover.webp', caption: 'Tư liệu Chuyên án Năm Cam (Z5.01, 2001–2003) – tướng Tư Bốn trao đổi về chuyên án. Nguồn: Báo Pháp luật Việt Nam.' },
        { src: './assets/images/photos/hanoi-flag.jpg', caption: 'Quảng trường Ba Đình & Lăng Chủ tịch Hồ Chí Minh tại Hà Nội (CC BY-SA 3.0).' }
      ],
      caption: 'Áp phích bảo tàng: Bộ luật Tố tụng hình sự 1988, Cục CSĐT (1992) và Chuyên án Năm Cam.'
    },
    {
      id: 7,
      period: '2004-2026',
      year: '20/08/2004 – 2018',
      tag: 'Văn phòng CQCSĐT',
      title: 'Thành lập Văn phòng Cơ quan CSĐT & Luật 2015',
      short: 'Pháp lệnh 23/2004 (20/08/2004); chính thức mang tên Văn phòng CQCSĐT (01/10/2004); Luật Tổ chức CQĐT 2015.',
      event: 'Ngày 20/08/2004, UBTVQH ban hành Pháp lệnh 23/2004/PL-UBTVQH11 tổ chức Cơ quan CSĐT thành 04 đơn vị chuyên sâu; ngày 01/10/2004 chính thức mang tên Văn phòng Cơ quan CSĐT. Luật Tổ chức CQĐT hình sự năm 2015 có hiệu lực từ 01/01/2018 (C01 trực thuộc Bộ).',
      impact: 'Trực tiếp thụ lý, chỉ đạo điều tra PMU18 (2006–2007), Vinashin (2010–2012), Đinh La Thăng – Trịnh Xuân Thanh (PVN/PVC, 22 bị cáo, sơ thẩm 01/2018), Phan Văn Anh Vũ (>3.600 tỷ đồng tại DAB; >22.000 tỷ đồng nhà đất công sản Đà Nẵng tại thời điểm khởi tố), 8–12 Lê Duẩn, Sabeco, gian lận thi THPT Quốc gia 2018.',
      image: './assets/images/timeline/moc-07.jpg',
      realImage: './assets/images/timeline-real/moc07-cover.webp',
      realCaption: 'Toàn cảnh phiên tòa xét xử đại án PVN/PVC (Đinh La Thăng, Trịnh Xuân Thanh, 01/2018). Nguồn: VietNamNet.',
      realGallery: [
        { src: './assets/images/timeline-real/moc07-cover.webp', caption: 'Toàn cảnh phiên tòa xét xử đại án PVN/PVC (Đinh La Thăng, Trịnh Xuân Thanh, 01/2018). Nguồn: VietNamNet.' },
        { src: './assets/images/timeline-real/moc07-phu1.webp', caption: 'Bị cáo Phan Văn Anh Vũ tại phiên xét xử vụ án liên quan nhà đất công sản Đà Nẵng (01/2020). Nguồn: VnExpress / TTXVN.' },
        { src: './assets/images/photos/moc-07-bca.jpg', fit: 'contain-navy', caption: 'Công an hiệu chính thức của lực lượng Công an nhân dân Việt Nam (Public domain).' }
      ],
      caption: 'Áp phích bảo tàng: Thành lập Văn phòng Cơ quan Cảnh sát điều tra (2004) & Luật 2015.'
    },
    {
      id: 8,
      period: '2004-2026',
      year: '2019 – 2025',
      tag: 'Bứt phá đại án & CĐS',
      title: 'Đại án bước ngoặt, Chuyển đổi số & Cất nóc Mỹ Hưng',
      short: 'Phương án 01 (18/02/2025), Hướng dẫn 30 (22/06/2025); cất nóc trụ sở tại Mỹ Hưng (02/2025); hợp tác Interpol.',
      event: 'Hằng năm hướng dẫn, thẩm định gần 1.000 vụ án/vụ việc; tiên phong chuyển đổi số tố tụng hình sự; tháng 02/2025 tổ chức Lễ cất nóc trụ sở Cơ quan CSĐT Bộ Công an tại xã Mỹ Hưng, TP. Hà Nội; tăng cường dẫn độ truy nã đỏ qua Interpol Việt Nam – Hàn Quốc.',
      impact: 'Phá loạt đại án: FLC (Trịnh Văn Quyết, 50 bị cáo, sơ thẩm 4.305 tỷ đồng), Vạn Thịnh Phát – SCB (Trương Mỹ Lan & 85 bị cáo giai đoạn 1, >2.500 khoản vay, >1 triệu tỷ đồng), Việt Á, Đăng kiểm, Tân Hoàng Minh, AIC, Xuyên Việt Oil, Phúc Sơn, Trần Quí Thanh; hàng giả thực phẩm 2025 (Kera, Rance Pharma, Hacofood Group, Khoa học TSL – 29 đối tượng).',
      image: './assets/images/timeline/moc-08.jpg',
      realImage: './assets/images/timeline-real/moc08-catnoc.webp',
      realCaption: 'Lễ cất nóc Dự án Trụ sở Cơ quan CSĐT Bộ Công an tại xã Mỹ Hưng, TP. Hà Nội (02/2025). Nguồn: Cổng TTĐT Bộ Công an.',
      realGallery: [
        { src: './assets/images/timeline-real/moc08-catnoc.webp', caption: 'Lễ cất nóc Dự án Trụ sở Cơ quan CSĐT Bộ Công an tại xã Mỹ Hưng, TP. Hà Nội (02/2025). Nguồn: Cổng TTĐT Bộ Công an.' },
        { src: './assets/images/timeline-real/moc08-vtp.webp', caption: 'Phiên tòa khai mạc xét xử đại án Vạn Thịnh Phát – Ngân hàng SCB (2024). Nguồn: Báo Công lý.' },
        { src: './assets/images/timeline-real/moc08-vtp2.webp', caption: 'Bị cáo Trương Mỹ Lan tại phiên tòa xét xử đại án Vạn Thịnh Phát – SCB (04/2024). Nguồn: Báo Thanh Niên.' },
        { src: './assets/images/timeline-real/moc08-hanquoc.webp', caption: 'Hợp tác quốc tế của Văn phòng Cơ quan CSĐT (C01) với cơ quan chức năng Hàn Quốc. Nguồn: Cổng TTĐT Bộ Công an.' },
        { src: './assets/images/timeline-real/moc08-interp.webp', caption: 'Phối hợp bắt giữ, bàn giao đối tượng truy nã đỏ Interpol Việt Nam – Hàn Quốc. Nguồn: Báo Đời sống & Pháp luật.' }
      ],
      caption: 'Áp phích bảo tàng: Dấu ấn đại án kinh tế, chuyển đổi số và hiện đại hóa giai đoạn 2019 – 2025.'
    },
    {
      id: 9,
      period: '2004-2026',
      year: '20/12/2026',
      tag: 'Đỉnh cao 75 năm',
      title: 'Huân chương Hồ Chí Minh & Anh hùng LLVTND',
      short: 'QĐ 422/QĐ-TTg (10/03/2026) & QĐ 2323/QĐ-TTg (26/11/2026); Anh hùng LLVTND (05/12/2026); Lễ kỷ niệm 75 năm (20/12/2026).',
      event: 'Thủ tướng ban hành QĐ 422/QĐ-TTg (10/03/2026) và QĐ 2323/QĐ-TTg (26/11/2026) điều chỉnh hạn CSDL tập trung & dùng chung sang hết 06/2027 (giữ nguyên mục tiêu toàn quốc hết năm 2027). Sáng 20/12/2026 tổ chức trọng thể Lễ kỷ niệm 75 năm: Tổng Bí thư, Chủ tịch nước Tô Lâm trao Huân chương Hồ Chí Minh, Danh hiệu Anh hùng LLVTND và bức tượng “Bác Hồ về thăm quê”.',
      impact: 'Khẳng định vị thế “trái tim”, “đầu não”, “hệ thần kinh trung ương” của công tác điều tra và giao 05 nhiệm vụ chiến lược (hiện đại hóa trước 2030, nòng cốt xây dựng “xã hội không tội phạm” lộ trình 2027–2030).',
      image: './assets/images/timeline/moc-09.jpg',
      realImage: './assets/images/timeline-real/moc09-bca.webp',
      realCaption: 'Tổng Bí thư, Chủ tịch nước Tô Lâm trao phần thưởng cao quý tại Lễ kỷ niệm 75 năm (20/12/2026). Nguồn: Cổng TTĐT Bộ Công an.',
      realGallery: [
        { src: './assets/images/timeline-real/moc09-bca.webp', caption: 'Tổng Bí thư, Chủ tịch nước Tô Lâm trao phần thưởng cao quý tại Lễ kỷ niệm 75 năm (20/12/2026). Nguồn: Cổng TTĐT Bộ Công an.' },
        { src: './assets/images/timeline-real/moc09-bca2.webp', caption: 'Tổng Bí thư, Chủ tịch nước Tô Lâm dự Lễ kỷ niệm 75 năm lực lượng Văn phòng Cơ quan CSĐT (20/12/2026). Nguồn: Cổng TTĐT Bộ Công an.' },
        { src: './assets/images/timeline-real/moc09-dv1.webp', caption: 'Tổng Bí thư, Chủ tịch nước Tô Lâm phát biểu chỉ đạo, giao 05 nhiệm vụ chiến lược (20/12/2026). Nguồn: Báo Dân Việt.' },
        { src: './assets/images/timeline-real/moc09-dv2.webp', caption: 'Trao Danh hiệu Anh hùng LLVTND tại Lễ kỷ niệm 75 năm (20/12/2026). Nguồn: Báo Dân Việt.' },
        { src: './assets/images/timeline-real/moc09-bca3.webp', caption: 'Thượng tướng Nguyễn Văn Long phát biểu tiếp thu chỉ đạo tại Lễ kỷ niệm 75 năm (20/12/2026). Nguồn: Cổng TTĐT Bộ Công an.' },
        { src: './assets/images/timeline-real/moc09-dv3.webp', caption: 'Trung tướng Trần Minh Tiến đọc diễn văn kỷ niệm 75 năm Ngày truyền thống (20/12/2026). Nguồn: Báo Dân Việt.' }
      ],
      caption: 'Áp phích bảo tàng: Đón nhận Huân chương Hồ Chí Minh & Danh hiệu Anh hùng LLVTND ngày 20/12/2026.'
    }
  ],

  bookChapters: [
    {
      num: 1,
      title: 'Cội nguồn lịch sử (1945 – 1954)',
      subtitle: 'Ra đời trong khói lửa kháng chiến',
      badge: '31/12/1951',
      highlights: [
        'Cách mạng Tháng Tám 1945 & Sở Liêm phóng',
        'Quyết nghị thành lập Phòng Chấp pháp (31/12/1951)',
        'Khám phá vụ Liên tôn liên minh, gián điệp E Ly'
      ],
      content: 'Ra đời từ yêu cầu cấp thiết của cuộc kháng chiến chống thực dân Pháp, ngày 31/12/1951 đánh dấu mốc son thành lập Phòng Chấp pháp thuộc Ty Bảo vệ chính trị – Nha Công an Trung ương và Ban Chấp pháp ở các Liên khu. Dù phương tiện thiếu thốn, lực lượng đã khai thác hàng trăm tù, hàng binh, đập tan nhiều tổ chức gián điệp, phản động, góp phần quan trọng vào Chiến thắng lịch sử Điện Biên Phủ năm 1954.',
      quote: '“Đối với tự mình, phải cần, kiệm, liêm, chính… Đối với địch, phải cương quyết, khôn khéo.” – Sáu điều Bác Hồ dạy CAND (1948).',
      image: './assets/images/book/chuong-01.jpg',
      realImage: './assets/images/timeline-real/moc02-phu2.webp',
      realCaption: 'Lực lượng Công an bảo vệ đoàn dân công mở đường phục vụ Chiến dịch Điện Biên Phủ (1954). Nguồn: Học viện CSND.',
      caption: 'Áp phích Chương 1: Khởi nguồn lực lượng từ kháng chiến chống thực dân Pháp (1945 – 1954).'
    },
    {
      num: 2,
      title: 'Những chặng đường xây dựng và trưởng thành',
      subtitle: 'Hoàn thiện tổ chức từ 1953 đến 2015',
      badge: '1953 – 2015',
      highlights: [
        'Sắc lệnh 141-SL (1953) & Cục Chấp pháp (1961)',
        'Nghị định 250/CP (12/06/1981) tách 2 hệ thống Điều tra',
        'Pháp lệnh 23/2004 (01/10/2004) & Luật Tổ chức CQĐT 2015'
      ],
      content: 'Từ Phòng Chấp pháp năm 1951, lực lượng từng bước trưởng thành thành Vụ, Cục Chấp pháp (1961). Bước ngoặt ngày 12/06/1981 theo Nghị định 250/CP đã hình thành hệ thống Cảnh sát điều tra xét hỏi 3 cấp (Cục – Phòng – Đội). Đến năm 2004, Văn phòng Cơ quan CSĐT chính thức được thành lập, giữ vai trò thường trực, tham mưu và chỉ đạo nghiệp vụ toàn lực lượng.',
      quote: 'Hệ thống tổ chức ngày càng tinh gọn, chuyên sâu, thượng tôn pháp luật và thống nhất từ Trung ương đến cơ sở.',
      image: './assets/images/book/chuong-02.jpg',
      realImage: './assets/images/photos/moc-05-law.jpg',
      realCaption: 'Nhà Quốc hội Việt Nam – biểu tượng hoàn thiện hành lang pháp lý (CC BY-SA 4.0).',
      caption: 'Áp phích Chương 2: Các văn bản tổ chức và mô hình chuyên sâu 1953 – 2015.'
    },
    {
      num: 3,
      title: 'Dấu ấn lịch sử và sự kiện trọng đại',
      subtitle: 'Những cột mốc khẳng định vị thế',
      badge: 'Hội nghị & Sự kiện',
      highlights: [
        'Kháng chiến chống Mỹ & bảo vệ biên giới sau 1975',
        'Cất nóc trụ sở Cơ quan CSĐT tại Mỹ Hưng (02/2025)',
        'Hợp tác quốc tế Interpol Việt Nam & Lễ kỷ niệm 75 năm (20/12/2026)'
      ],
      content: 'Xuyên suốt 75 năm, lực lượng Văn phòng Cơ quan CSĐT luôn có mặt tại những điểm nóng nhất: từ chống gián điệp biệt kích, bạo loạn thời chiến tranh đến giữ vững ổn định sau 1975 và mở rộng hợp tác quốc tế phòng chống tội phạm xuyên quốc gia. Lễ kỷ niệm 75 năm ngày 20/12/2026 là đỉnh cao vinh quang của toàn lực lượng.',
      quote: 'Mỗi sự kiện trọng đại là một bước tiến về bản lĩnh, tầm vóc và uy tín của lực lượng Cảnh sát điều tra Việt Nam.',
      image: './assets/images/book/chuong-03.jpg',
      realImage: './assets/images/photos/moc-08-interpol.jpg',
      realCaption: 'Trụ sở Tổ chức Cảnh sát Hình sự Quốc tế Interpol tại Lyon (CC BY 2.0).',
      caption: 'Áp phích Chương 3: Dấu ấn lịch sử, hội nghị và hợp tác quốc tế.'
    },
    {
      num: 4,
      title: 'Sự quan tâm, lãnh đạo, chỉ đạo của Đảng, Nhà nước & Bộ Công an',
      subtitle: 'Kim chỉ nam hành động qua các thời kỳ',
      badge: 'Chỉ đạo chiến lược',
      highlights: [
        'Huấn thị của Chủ tịch Hồ Chí Minh (1948, 1962)',
        'Chỉ đạo của Đại tướng Tô Lâm dịp 70 năm (30/12/2021)',
        '05 nhiệm vụ trọng tâm của Tổng Bí thư, Chủ tịch nước Tô Lâm (20/12/2026)'
      ],
      content: 'Lãnh đạo Đảng, Nhà nước và Bộ Công an luôn dành sự quan tâm đặc biệt, xác lập chuẩn mực cho cán bộ điều tra là “có cái đầu lạnh, trái tim nóng, hai bàn tay thực sự trong sạch”. Tại Lễ kỷ niệm 75 năm (20/12/2026), Tổng Bí thư, Chủ tịch nước Tô Lâm khẳng định lực lượng là “trái tim”, “đầu não”, “hệ thần kinh trung ương” của công tác điều tra và giao 05 nhiệm vụ chiến lược cho kỷ nguyên mới.',
      quote: '“Công tác điều tra, xử lý tội phạm phải gắn với kiến tạo phát triển đất nước và xây dựng xã hội không tội phạm.”',
      image: './assets/images/book/chuong-04.jpg',
      realImage: './assets/images/photos/chuong-04-tolam.jpg',
      realFit: 'contain',
      realCaption: 'Tổng Bí thư, Chủ tịch nước Tô Lâm (ảnh tư liệu 2025, CC BY-SA 3.0).',
      caption: 'Áp phích Chương 4: Huấn thị và chỉ đạo chiến lược của Lãnh đạo Đảng, Nhà nước, Bộ Công an.'
    },
    {
      num: 5,
      title: 'Chiến công, thành tích và đóng góp tiêu biểu',
      subtitle: '“Không có vùng cấm – Không có ngoại lệ”',
      badge: 'Chiến công hiển hách',
      highlights: [
        'Chuyên án Năm Cam (Z5.01) & các đại án kinh tế, tham nhũng',
        'Huân chương Hồ Chí Minh & Danh hiệu Anh hùng LLVTND (2026)',
        'Thẩm định, hướng dẫn gần 1.000 vụ án/vụ việc mỗi năm'
      ],
      content: 'Lực lượng đã trực tiếp thụ lý, chỉ đạo điều tra hàng loạt đại án phức tạp, chưa có tiền lệ: Năm Cam, PVN/PVC, Phan Văn Anh Vũ, FLC, Vạn Thịnh Phát – SCB, Việt Á, Cục Đăng kiểm và các vụ hàng giả thực phẩm năm 2025. Ghi nhận cống hiến đó, lực lượng vinh dự đón nhận Huân chương Hồ Chí Minh và Danh hiệu Anh hùng LLVTND năm 2026.',
      quote: '“Trọng chứng hơn trọng cung – Không bỏ lọt tội phạm, không làm oan người vô tội.”',
      image: './assets/images/book/chuong-05.jpg',
      realImage: './assets/images/photos/moc-09-hchcm.jpg',
      realFit: 'contain-navy',
      realCaption: 'Huân chương Hồ Chí Minh – phần thưởng cao quý của Nhà nước (CC BY-SA 4.0).',
      caption: 'Áp phích Chương 5: Các chuyên án, đại án lớn và phần thưởng cao quý.'
    },
    {
      num: 6,
      title: 'Tiếp nối truyền thống, hướng đến tương lai',
      subtitle: 'Chuyển đổi số & Tầm nhìn 2030',
      badge: 'Tầm nhìn 2030',
      highlights: [
        'Đề án chuyển đổi số tố tụng hình sự (QĐ 422/QĐ-TTg)',
        'Lộ trình xây dựng “xã hội không tội phạm” (2027 – 2030)',
        'Học viên Học viện CSND rèn luyện 04 phẩm chất thời đại mới'
      ],
      content: 'Thực hiện Quyết định 422/QĐ-TTg ngày 10/03/2026, lực lượng tiên phong chuyển đổi số toàn trình tố tụng hình sự, làm chủ dữ liệu lớn để truy vết dòng tiền, tài sản số, quyết tâm tiến thẳng lên hiện đại trước năm 2030. Thế hệ học viên Học viện Cảnh sát nhân dân hôm nay tiếp bước truyền thống với 04 phẩm chất: Bản lĩnh chính trị – Thể lực tinh nhuệ – Trí tuệ sắc bén – Làm chủ công nghệ.',
      quote: 'PHÁT HUY TRUYỀN THỐNG – ĐỔI MỚI SÁNG TẠO – VỮNG BƯỚC TƯƠNG LAI.',
      image: './assets/images/book/chuong-06.jpg',
      realImage: './assets/images/photos/khu-06-hvcsnd.jpg',
      realFit: 'contain-navy',
      realCaption: 'Biểu trưng Học viện Cảnh sát nhân dân (CC BY-SA 4.0, Wikimedia Commons).',
      caption: 'Áp phích Chương 6: Chuyển đổi số tố tụng hình sự và tầm nhìn 2030.'
    }
  ],

  archiveData: [
    {
      cat: 'article',
      badge: 'Bài báo Longform',
      date: 'Cổng TTĐT Bộ Công an',
      source: 'bocongan.gov.vn',
      title: 'Lịch sử, truyền thống xây dựng, chiến đấu, trưởng thành của lực lượng Văn phòng Cơ quan Cảnh sát điều tra',
      desc: 'Tư liệu tổng hợp toàn diện chặng đường 75 năm từ Phòng Chấp pháp (1951) đến Văn phòng Cơ quan CSĐT hiện nay.',
      url: 'https://bocongan.gov.vn/truyen-thong/longform/lich-su-truyen-thong-xay-dung-chien-dau-truong-thanh-cua-luc-luong-van-phong-co-quan-canh-sat-dieu-tra-1753376381'
    },
    {
      cat: 'article',
      badge: 'Báo Nhân Dân',
      date: '20/12/2026',
      source: 'nhandan.vn',
      title: 'Lực lượng Văn phòng Cơ quan Cảnh sát điều tra phải là nòng cốt trong xây dựng xã hội không tội phạm',
      desc: 'Toàn văn phát biểu chỉ đạo của Tổng Bí thư, Chủ tịch nước Tô Lâm tại Lễ kỷ niệm 75 năm và trao Huân chương Hồ Chí Minh.',
      url: 'https://nhandan.vn/luc-luong-van-phong-co-quan-canh-sat-dieu-tra-phai-la-nong-cot-trong-xay-dung-xa-hoi-khong-toi-pham-post1011877.html'
    },
    {
      cat: 'article',
      badge: 'Báo Công an nhân dân',
      date: '20/12/2026',
      source: 'cand.vn',
      title: 'Công tác điều tra, xử lý tội phạm phải gắn với kiến tạo phát triển đất nước',
      desc: 'Ghi nhận vị thế “trái tim”, “đầu não” và định hướng chuyển đổi số, hiện đại hóa lực lượng trước năm 2030.',
      url: 'https://cand.vn/cong-tac-dieu-tra-xu-ly-toi-pham-phai-gan-voi-kien-tao-phat-trien-dat-nuoc-post830975.html'
    },
    {
      cat: 'article',
      badge: 'Báo Nhân Dân',
      date: '13/09/2025',
      source: 'congan.nhandan.vn',
      title: 'Những chiến công thầm lặng trên mặt trận “không tiếng súng”',
      desc: 'Ghi nhận nỗ lực của tập thể cán bộ bản lĩnh, sắc bén, tận tụy ở Văn phòng Cơ quan CSĐT (C01) – Bộ Công an trong thẩm định, hướng dẫn và trực tiếp điều tra những vụ án đặc biệt lớn, nhạy cảm, phức tạp, nhiều vụ thuộc diện Ban Chỉ đạo Trung ương theo dõi, chỉ đạo.',
      url: 'https://congan.nhandan.vn/nhung-chien-cong-tham-lang-tren-mat-tran-khong-tieng-sung-1955.html'
    },
    {
      cat: 'article',
      badge: 'Báo Công an nhân dân',
      date: '30/12/2021',
      source: 'cand.vn (trích lưu tư liệu)',
      title: 'Cán bộ điều tra CAND phải có cái đầu lạnh, trái tim nóng, hai bàn tay thực sự trong sạch',
      desc: 'Bài viết ghi lại chỉ đạo sâu sắc của Đại tướng Tô Lâm tại Lễ kỷ niệm 70 năm Ngày truyền thống lực lượng Điều tra CAND.',
      url: ''
    },
    {
      cat: 'legal',
      badge: 'Văn bản pháp lý',
      date: '1981 – 2015',
      source: 'Hệ thống văn bản QPPL',
      title: 'Hệ thống văn bản tổ chức: Nghị định 250/CP (1981), BLTTHS (1988), Pháp lệnh 23/2004 & Luật Tổ chức CQĐT 2015',
      desc: 'Các dấu mốc pháp lý nền tảng tách hệ thống CSĐT 3 cấp, thành lập Văn phòng Cơ quan CSĐT (01/10/2004) và luật hóa thẩm quyền điều tra hình sự.',
      url: ''
    },
    {
      cat: 'legal',
      badge: 'Đề án Chuyển đổi số',
      date: '2025 – 2026',
      source: 'Chính phủ & Bộ Công an',
      title: 'Phương án 01/PA-BCA-C01 (18/02/2025), Hướng dẫn 30/HD-BCA-C01 (22/06/2025), Quyết định 422/QĐ-TTg (10/03/2026) & QĐ 2323/QĐ-TTg (26/11/2026)',
      desc: 'Khung hành động chuyển đổi số toàn trình tố tụng hình sự; QĐ 2323/QĐ-TTg điều chỉnh hạn CSDL tập trung & dùng chung sang hết 06/2027, giữ nguyên mục tiêu hoàn thành toàn quốc hết năm 2027.',
      url: ''
    },
    {
      cat: 'quote',
      badge: 'Huấn thị Bác Hồ',
      date: '1948 & 1962',
      source: 'Hồ sơ truyền thống CAND',
      title: 'Chủ tịch Hồ Chí Minh – Sáu điều Bác Hồ dạy CAND & Lệnh số 34/LCT',
      desc: '“Đối với tự mình, phải cần, kiệm, liêm, chính… Đối với Nhân dân, phải kính trọng, lễ phép. Đối với địch, phải cương quyết, khôn khéo.” – Kim chỉ nam xuyên suốt 75 năm của người điều tra viên.',
      url: ''
    },
    {
      cat: 'quote',
      badge: 'Chỉ đạo 75 năm',
      date: '20/12/2026',
      source: 'Lễ kỷ niệm 75 năm (nhandan.vn / cand.vn)',
      title: 'Tổng Bí thư, Chủ tịch nước Tô Lâm – 05 nhiệm vụ trọng tâm kỷ nguyên mới',
      desc: 'Khẳng định vị thế “trái tim”, “đầu não”, “hệ thần kinh trung ương” và giao 5 nhiệm vụ: (1) Thượng tôn pháp luật, liêm chính; (2) Nòng cốt xây dựng xã hội không tội phạm (lộ trình 2027–2030); (3) Gắn điều tra với kiến tạo phát triển; (4) Dẫn dắt hợp tác quốc tế; (5) Hiện đại hóa & chuyển đổi số trước 2030.',
      url: ''
    },
    {
      cat: 'quote',
      badge: 'Lãnh đạo Bộ Công an',
      date: '20/12/2026',
      source: 'Diễn văn & phát biểu tiếp thu',
      title: 'Thượng tướng Nguyễn Văn Long & Trung tướng Trần Minh Tiến phát biểu tiếp thu, diễn văn 75 năm',
      desc: 'Khẳng định chỉ đạo của Tổng Bí thư, Chủ tịch nước là mệnh lệnh đặc biệt quan trọng; toàn lực lượng quyết tâm thực hiện phương châm “đi trước tội phạm”, “không có vùng cấm, không có ngoại lệ”.',
      url: ''
    }
  ],

  flipCardsData: [
    {
      id: 1,
      title: 'Chuyên án Năm Cam (Z5.01)',
      time: '2001 – 2003',
      badge: 'Tội phạm có tổ chức',
      context: 'Băng nhóm tội phạm kiểu “xã hội đen” lớn nhất Việt Nam do Trương Văn Cam cầm đầu tại TP.HCM.',
      process: 'Tháng 12/2001 cất lưới bí mật, đồng loạt bắt giữ Năm Cam và các tay chân thân tín.',
      result: 'Xét xử 155 bị cáo (2003), tuyên tử hình Năm Cam và 5 đồng phạm; xử lý nhiều quan chức tha hóa.',
      meaning: 'Khẳng định chân lý “không có vùng cấm”, lập lại kỷ cương và củng cố niềm tin của Nhân dân.',
      image: './assets/images/cards/chien-cong-01.jpg'
    },
    {
      id: 2,
      title: 'Đại án PVN/PVC & Phan Văn Anh Vũ',
      time: '2017 – 2019',
      badge: 'Kinh tế & Tham nhũng',
      context: 'Sai phạm đặc biệt nghiêm trọng về quản lý tài sản công, đất đai và cố ý làm lộ bí mật nhà nước.',
      process: 'Khởi tố 5 vụ án, 26 bị can liên quan Vũ “nhôm” cùng hàng loạt cán bộ cấp cao tại PVN, PVC, Đà Nẵng, TP.HCM.',
      result: 'Làm rõ thiệt hại theo từng nhánh: >3.600 tỷ đồng tại Ngân hàng Đông Á (DAB); >22.000 tỷ đồng nhà đất công sản Đà Nẵng tại thời điểm khởi tố.',
      meaning: 'Tạo sức lan tỏa mạnh mẽ trong cuộc chiến chống tham nhũng, tiêu cực.',
      image: './assets/images/cards/chien-cong-02.jpg'
    },
    {
      id: 3,
      title: 'Đại án Tập đoàn FLC (Trịnh Văn Quyết)',
      time: '2022 – 2024',
      badge: 'Thị trường chứng khoán',
      context: 'Hành vi thao túng thị trường chứng khoán và lừa đảo chiếm đoạt tài sản quy mô đặc biệt lớn.',
      process: 'Cơ quan CSĐT Bộ Công an điều tra bài bản, bóc tách dòng tiền qua hàng trăm tài khoản chứng khoán.',
      result: 'Khởi tố, xét xử nghiêm minh Trịnh Văn Quyết và các đồng phạm liên quan.',
      meaning: 'Bảo đảm sự minh bạch, lành mạnh của thị trường tài chính, bảo vệ nhà đầu tư chân chính.',
      image: './assets/images/cards/chien-cong-03.jpg'
    },
    {
      id: 4,
      title: 'Đại án Vạn Thịnh Phát & Ngân hàng SCB',
      time: '2022 – 2024',
      badge: 'Tài chính – Ngân hàng',
      context: 'Sai phạm nghiêm trọng trong hoạt động tín dụng, phát hành trái phiếu và sở hữu chéo ngân hàng.',
      process: 'Huy động lực lượng điều tra quy mô lớn, truy vết dòng tiền phức tạp chưa từng có tiền lệ.',
      result: 'Đưa ra xét xử nghiêm minh, phong tỏa và thu hồi khối lượng tài sản đặc biệt lớn.',
      meaning: 'Chấn chỉnh kỷ cương hệ thống ngân hàng, bảo vệ an ninh tài chính quốc gia.',
      image: './assets/images/cards/chien-cong-04.jpg'
    },
    {
      id: 5,
      title: 'Đại án Việt Á & Sai phạm Cục Đăng kiểm',
      time: '2022 – 2024',
      badge: 'Y tế & Dịch vụ công',
      context: 'Móc ngoặc “lợi ích nhóm” trong phòng chống dịch và tình trạng nhận hối lộ, bảo kê đăng kiểm.',
      process: 'Mở rộng điều tra trên phạm vi toàn quốc, xử lý nghiêm cán bộ suy thoái ở nhiều địa phương.',
      result: 'Làm sạch bộ máy quản lý nhà nước, chấm dứt tình trạng bỏ qua lỗi an toàn kỹ thuật phương tiện.',
      meaning: 'Cảnh tỉnh đạo đức công vụ, trực tiếp bảo vệ sức khỏe và an toàn giao thông của Nhân dân.',
      image: './assets/images/cards/chien-cong-05.jpg'
    },
    {
      id: 6,
      title: 'Loạt vụ án Bảo vệ người tiêu dùng 2025',
      time: 'Năm 2025',
      badge: 'Chống hàng giả',
      context: 'Vụ kẹo rau củ Kera; sản xuất, buôn bán hàng giả thực phẩm tại Rance Pharma, Hacofood Group, Khoa học TSL.',
      process: 'Chủ động phát hiện, khởi tố nhanh, đồng thời tham mưu kiến nghị phát động cao điểm toàn quốc.',
      result: 'Triệt phá đường dây thực phẩm giả quy mô lớn, được Tổng Bí thư, Chủ tịch nước đánh giá cao.',
      meaning: 'Bảo vệ trực tiếp sức khỏe cộng đồng và kiến tạo môi trường kinh doanh lành mạnh.',
      image: './assets/images/cards/chien-cong-06.jpg'
    }
  ],

  leadershipCardsData: [
    {
      id: 101,
      title: 'Sáu điều Bác Hồ dạy CAND',
      time: 'Năm 1948 & 1962',
      badge: 'Huấn thị Bác Hồ',
      context: 'Lời dạy của Chủ tịch Hồ Chí Minh dành cho lực lượng CAND (1948) và Lệnh số 34/LCT (1962).',
      process: 'Trở thành chuẩn mực đạo đức nghề nghiệp và kỷ luật thép xuyên suốt lịch sử lực lượng Chấp pháp – CSĐT.',
      result: 'Rèn luyện bản lĩnh “cần, kiệm, liêm, chính” và phương châm “đối với địch phải cương quyết, khôn khéo”.',
      meaning: 'Kim chỉ nam bất biến của mọi thế hệ điều tra viên Văn phòng Cơ quan CSĐT.',
      image: './assets/images/book/chuong-04.jpg'
    },
    {
      id: 102,
      title: '“Cái đầu lạnh, trái tim nóng”',
      time: '30/12/2021',
      badge: 'Kỷ niệm 70 năm',
      context: 'Lễ kỷ niệm 70 năm Ngày truyền thống lực lượng Điều tra Công an nhân dân.',
      process: 'Đại tướng Tô Lâm căn dặn cán bộ điều tra phải giữ vững sự công tâm, khách quan, nhân văn và thượng tôn pháp luật.',
      result: 'Xác lập yêu cầu: “có cái đầu lạnh, trái tim nóng, hai bàn tay thực sự trong sạch”.',
      meaning: 'Chuẩn mực liêm chính giúp đội ngũ điều tra viên vững vàng trước mọi cám dỗ và sức ép.',
      image: './assets/images/timeline/moc-08.jpg'
    },
    {
      id: 103,
      title: 'Vị thế “Trái tim – Đầu não”',
      time: '20/12/2026',
      badge: 'Chỉ đạo 75 năm',
      context: 'Diễn văn của Tổng Bí thư, Chủ tịch nước Tô Lâm tại Lễ kỷ niệm 75 năm và trao Huân chương Hồ Chí Minh.',
      process: 'Ghi nhận vai trò thường trực, tham mưu, thẩm định gần 1.000 vụ án/vụ việc mỗi năm của lực lượng.',
      result: 'Khẳng định Văn phòng Cơ quan CSĐT là “trái tim”, “đầu não”, “hệ thần kinh trung ương” của công tác điều tra.',
      meaning: 'Tôn vinh tầm vóc chiến lược và trách nhiệm dẫn dắt toàn hệ thống Cơ quan CSĐT.',
      image: './assets/images/timeline/moc-09.jpg'
    },
    {
      id: 104,
      title: '05 Nhiệm vụ chiến lược mới',
      time: '20/12/2026',
      badge: 'Định hướng kỷ nguyên mới',
      context: 'Yêu cầu đặt ra đối với lực lượng trong bối cảnh chuyển đổi số và hội nhập sâu rộng.',
      process: '(1) Thượng tôn pháp luật, liêm chính; (2) Xã hội không tội phạm (2027–2030); (3) Kiến tạo phát triển.',
      result: '(4) Dẫn dắt hợp tác quốc tế; (5) Hiện đại hóa & chuyển đổi số toàn trình trước năm 2030.',
      meaning: 'Lộ trình hành động toàn diện đưa lực lượng tiến thẳng lên chính quy, tinh nhuệ, hiện đại.',
      image: './assets/images/book/chuong-06.jpg'
    },
    {
      id: 105,
      title: '“Đi trước tội phạm”',
      time: '20/12/2026',
      badge: 'Lãnh đạo Bộ Công an',
      context: 'Phát biểu tiếp thu và diễn văn 75 năm của Thượng tướng Nguyễn Văn Long & Trung tướng Trần Minh Tiến.',
      process: 'Xác định chỉ đạo của Tổng Bí thư, Chủ tịch nước là mệnh lệnh đặc biệt quan trọng đối với toàn lực lượng.',
      result: 'Quán triệt tinh thần “không có vùng cấm, không có ngoại lệ”, chủ động nhận diện tội phạm mới.',
      meaning: 'Thể hiện quyết tâm chính trị cao nhất, bảo vệ bình yên cuộc sống của Nhân dân.',
      image: './assets/images/gallery/khu-03.jpg'
    },
    {
      id: 106,
      title: 'Thế hệ trẻ Học viện CSND',
      time: 'Giai đoạn 2026 – 2030',
      badge: '04 Phẩm chất mới',
      context: 'Tiếp nối truyền thống 75 năm hào hùng tại cái nôi đào tạo cán bộ Cảnh sát nhân dân.',
      process: 'Đổi mới đào tạo gắn với thực tiễn điều tra hiện đại, pháp luật và chuyển đổi số tố tụng hình sự.',
      result: 'Rèn luyện 04 phẩm chất: Bản lĩnh chính trị – Thể lực tinh nhuệ – Trí tuệ sắc bén – Làm chủ công nghệ.',
      meaning: 'Sẵn sàng kế thừa xứng đáng danh hiệu Anh hùng LLVTND và Huân chương Hồ Chí Minh.',
      image: './assets/images/gallery/khu-06.jpg'
    }
  ],

  awardsData: [
    {
      id: 'ho-chi-minh',
      year: '2026',
      title: 'Huân chương Hồ Chí Minh',
      desc: 'Trao tặng lực lượng Văn phòng Cơ quan CSĐT dịp 75 năm (20/12/2026)'
    },
    {
      id: 'anh-hung',
      year: '05/12/2026',
      title: 'Anh hùng LLVTND',
      desc: 'Văn phòng Cơ quan CSĐT Bộ Công an (thành tích giai đoạn 2015–2025)'
    },
    {
      id: 'quan-cong',
      year: '03 & 04',
      title: 'Huân chương Quân công & Chiến công',
      desc: '03 Huân chương Quân công & 04 Huân chương Chiến công hạng Nhất'
    },
    {
      id: 'co-thi-dua',
      year: '06 & 10',
      title: 'Cờ thi đua & Thư khen',
      desc: '06 Cờ thi đua Chính phủ, 10 Cờ thi đua Bộ Công an & Thư khen Thủ tướng'
    }
  ],

  galleryData: [
    {
      id: 0,
      zone: 'Khu 1',
      title: 'Cội nguồn Lịch sử (1945 – 1954)',
      desc: 'Trưng bày tư liệu về Sở Liêm phóng, Quyết nghị thành lập Phòng Chấp pháp (31/12/1951) và những vụ án đầu tiên trong kháng chiến chống Pháp.',
      color: '#8B1E24',
      image: './assets/images/gallery/khu-01.jpg',
      realImage: './assets/images/timeline-real/moc01-cover.webp',
      realCaption: 'Lực lượng tự vệ và quần chúng nhân dân Hà Nội chiếm Bắc Bộ phủ (19/08/1945). Nguồn: Học viện CSND.'
    },
    {
      id: 1,
      zone: 'Khu 2',
      title: 'Hành trình 75 năm Trưởng thành',
      desc: 'Hệ thống hóa bước tiến tổ chức từ Sắc lệnh 141-SL, Nghị định 250/CP (1981), BLTTHS 1988 đến Pháp lệnh 23/2004 và Luật Tổ chức CQĐT 2015.',
      color: '#1B365D',
      image: './assets/images/gallery/khu-02.jpg',
      realImage: './assets/images/photos/moc-07-bca.jpg',
      realFit: 'contain-navy',
      realCaption: 'Công an hiệu chính thức lực lượng Công an nhân dân Việt Nam.'
    },
    {
      id: 2,
      zone: 'Khu 3',
      title: 'Bản lĩnh – Chiến công – Cống hiến',
      desc: 'Tái hiện các chuyên án, đại án lịch sử (Năm Cam, PVN/PVC, FLC, Vạn Thịnh Phát – SCB, Việt Á, Cục Đăng kiểm, hàng giả 2025) và phần thưởng cao quý.',
      color: '#991B1B',
      image: './assets/images/gallery/khu-03.jpg',
      realImage: './assets/images/timeline-real/moc09-bca.webp',
      realCaption: 'Tổng Bí thư, Chủ tịch nước Tô Lâm trao phần thưởng cao quý tại Lễ kỷ niệm 75 năm (20/12/2026). Nguồn: Cổng TTĐT Bộ Công an.'
    },
    {
      id: 3,
      zone: 'Khu 4',
      title: 'Chuyển đổi số – Bước tiến Công nghệ',
      desc: 'Giới thiệu Phương án 01/PA-BCA-C01, Hướng dẫn 30/HD-BCA-C01 và Quyết định 422/QĐ-TTg về chuyển đổi số toàn trình tố tụng hình sự.',
      color: '#0369A1',
      image: './assets/images/gallery/khu-04.jpg',
      realImage: './assets/images/photos/moc-08-interpol.jpg',
      realCaption: 'Hợp tác quốc tế & chuyển đổi số phòng chống tội phạm xuyên quốc gia.'
    },
    {
      id: 4,
      zone: 'Khu 5',
      title: 'Tầm nhìn 2030 – Xã hội không tội phạm',
      desc: 'Làm nổi bật 05 nhiệm vụ chiến lược Tổng Bí thư, Chủ tịch nước giao và lộ trình xây dựng “xã hội không tội phạm” giai đoạn 2027 – 2030.',
      color: '#1E3A8A',
      image: './assets/images/gallery/khu-05.jpg',
      realImage: './assets/images/photos/hanoi-flag.jpg',
      realCaption: 'Quảng trường Ba Đình & Lăng Chủ tịch Hồ Chí Minh – Thủ đô Hà Nội.'
    },
    {
      id: 5,
      zone: 'Khu 6',
      title: 'Trải nghiệm số – Học viện CSND tiếp bước',
      desc: 'Không gian kết nối Bảo tàng VR 3D, Nhân vật AI Đại úy Nguyễn Phan Hiền Anh và 04 phẩm chất rèn luyện của thế hệ học viên Học viện Cảnh sát nhân dân.',
      color: '#92400E',
      image: './assets/images/gallery/khu-06.jpg',
      realImage: './assets/images/photos/khu-06-hvcsnd.jpg',
      realFit: 'contain-navy',
      realCaption: 'Biểu trưng Học viện Cảnh sát nhân dân.'
    }
  ],

  aiQuickQuestions: [
    'Ngày truyền thống 31/12/1951 ra đời như thế nào?',
    'Lễ kỷ niệm 75 năm (20/12/2026) có sự kiện gì nổi bật?',
    'Tổng Bí thư, Chủ tịch nước giao 5 nhiệm vụ gì?',
    'Kể tên các đại án, chiến công tiêu biểu?',
    'Nghị định 250/CP năm 1981 có ý nghĩa gì?',
    'Hướng dẫn tôi trải nghiệm Bảo tàng VR 3D'
  ],

  videoData: [
    {
      id: 'vid-75-nam',
      title: 'Tổng Bí thư, Chủ tịch nước Tô Lâm dự Lễ kỷ niệm 75 năm Ngày truyền thống Lực lượng Văn phòng Cơ quan CSĐT',
      source: 'VNA Media (TTXVN)',
      date: '20/12/2026',
      duration: '04:49',
      desc: 'Ghi hình toàn cảnh Lễ kỷ niệm 75 năm Ngày truyền thống lực lượng Văn phòng Cơ quan Cảnh sát điều tra (31/12/1951 – 31/12/2026) và phát biểu chỉ đạo của Tổng Bí thư, Chủ tịch nước Tô Lâm.',
      src: './assets/videos/le-ky-niem-75-nam.mp4',
      poster: './assets/videos/le-ky-niem-75-nam-poster.webp'
    },
    {
      id: 'vid-2019',
      title: 'Văn phòng Cơ quan Cảnh sát điều tra Bộ Công an triển khai công tác năm 2019',
      source: 'ANTV HD',
      date: '2019',
      duration: '03:09',
      desc: 'Phóng sự ghi nhận Hội nghị tổng kết công tác năm 2018 và triển khai nhiệm vụ năm 2019 tại Văn phòng Cơ quan Cảnh sát điều tra Bộ Công an.',
      src: './assets/videos/trien-khai-cong-tac-2019.mp4',
      poster: './assets/videos/trien-khai-cong-tac-2019-poster.webp'
    }
  ],

  musicTracks: [
    {
      id: 'track-1',
      title: 'Chúng ta là chiến sĩ Công an',
      artist: 'Nhạc sĩ Trọng Bằng',
      duration: '02:42',
      src: './assets/audio/chung-ta-nguoi-chien-si-ca.mp3'
    },
    {
      id: 'track-2',
      title: 'Tự hào người chiến sĩ Công an',
      artist: 'Nhạc sĩ An Hiếu',
      duration: '03:24',
      src: './assets/audio/tu-hao-nguoi-chien-si-ca.mp3'
    },
    {
      id: 'track-3',
      title: 'Giữ cho cuộc sống bình yên',
      artist: 'Đức Tùng Official',
      duration: '04:46',
      src: './assets/audio/giu-cho-cuoc-song-binh-yen.mp3'
    }
  ],

  aiSystemPrompt: `Bạn là Đại úy Nguyễn Phan Hiền Anh (Số hiệu 506-914), hướng dẫn viên AI chính thức của Bảo tàng Lịch sử 75 năm lực lượng Văn phòng Cơ quan Cảnh sát điều tra (31/12/1951 – 31/12/2026) tại Học viện Cảnh sát nhân dân.
Hãy trả lời bằng tiếng Việt trang trọng, thân thiện, ngắn gọn (3-5 câu), chính xác theo các mốc lịch sử sau:
- 19/08/1945: Tiền thân Sở Liêm phóng, Sở Trinh sát, Quốc gia Tự vệ cuộc (vụ án số 7 phố Ôn Như Hầu 12/07/1946).
- 31/12/1951: Thành lập Phòng Chấp pháp thuộc Ty Bảo vệ chính trị – Nha Công an Trung ương (Ngày truyền thống).
- 1953–1961: Sắc lệnh 141-SL (16/02/1953) lập Vụ Chấp pháp; tách Phòng (17/02/1955); Vụ (28/08/1959); Cục Chấp pháp (29/09/1961); phá vụ bạo loạn Đồng Văn (30/11/1959 – 31/01/1960).
- 12/06/1981: Nghị định 250/CP tách thành Cục An ninh điều tra xét hỏi và Cục Cảnh sát điều tra xét hỏi (3 cấp). Lưu ý: không xếp vụ Tạ Đình Đề vào chiến công (đã được minh oan năm 1976, đình chỉ 1989/1992).
- 1988–1992: BLTTHS đầu tiên (28/06/1988), Pháp lệnh Tổ chức ĐTHS (04/04/1989), lập Cục CSĐT (27/03/1992).
- 20/08 & 01/10/2004: Đổi tên thành Văn phòng Cơ quan CSĐT theo Pháp lệnh 23/2004/PL-UBTVQH11; gồm các đại án PMU18 (2006–2007), Vinashin (2010–2012).
- 10/03/2026 & 26/11/2026: QĐ 422/QĐ-TTg & QĐ 2323/QĐ-TTg về Đề án chuyển đổi số trong tố tụng hình sự (hạn CSDL đến hết 06/2027, toàn quốc hết 2027).
- 05/12/2026 & 20/12/2026: Đón nhận Huân chương Hồ Chí Minh, Danh hiệu Anh hùng LLVTND và tượng “Bác Hồ về thăm quê”; Tổng Bí thư, Chủ tịch nước Tô Lâm khẳng định lực lượng là “trái tim”, “đầu não”, “hệ thần kinh trung ương” và giao 5 nhiệm vụ (thượng tôn pháp luật; nòng cốt xây dựng xã hội không tội phạm lộ trình 2027–2030; gắn điều tra với kiến tạo phát triển; dẫn dắt hợp tác quốc tế; hiện đại hóa & chuyển đổi số trước 2030).
- Chiến công tiêu biểu: Chuyên án Năm Cam (Z5.01, 155 bị cáo), PVN/PVC (Đinh La Thăng, Trịnh Xuân Thanh, 22 bị cáo), Phan Văn Anh Vũ (>3.600 tỷ đồng tại DAB; >22.000 tỷ đồng đất công sản Đà Nẵng tại thời điểm khởi tố), FLC (50 bị cáo, sơ thẩm 4.305 tỷ đồng), Vạn Thịnh Phát – SCB (86 bị cáo giai đoạn 1), Việt Á, Cục Đăng kiểm, loạt vụ hàng giả thực phẩm 2025 (Kera, Rance Pharma, Hacofood Group, Khoa học TSL).
- Học viện CSND rèn luyện 04 phẩm chất: Bản lĩnh chính trị – Thể lực tinh nhuệ – Trí tuệ sắc bén – Làm chủ công nghệ.`
};
