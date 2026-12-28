/* =====================================================================
   AI ENGINE DÙNG CHUNG (MODAL index.html & TRANG ai-huong-dan.html)
   - Không chờ lỗi 3s: Không có API key -> trả lời tức thì bằng Local Knowledge Engine
   - Chấm điểm từ khóa tiếng Việt không phân biệt dấu
   - Escape HTML chống XSS 100%
   - Không hardcode API key (cấu hình tùy chọn qua localStorage)
   - Giọng đọc tiếng Việt ổn định (onvoiceschanged) + Micro nhập câu hỏi
   - Lưu lịch sử chat trong sessionStorage
   ===================================================================== */

(function () {
  const CFG = window.MUSEUM_CONFIG || {};
  const DATA = window.MUSEUM_DATA || {};
  const KEYS = CFG.STORAGE_KEYS || {
    aiApiKey: 'csdt_gemini_api_key',
    aiModel: 'csdt_gemini_model',
    chatHistory: 'csdt_ai_chat_history'
  };

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeVi(str) {
    return String(str == null ? '' : str)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'd')
      .replace(/[^a-z0-9/\s-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // -------------------- KHO TRI THỨC NỘI BỘ (MỞ RỘNG) --------------------
  const knowledgeBase = [
    {
      id: 'tm-1945',
      keywords: ['1945', '19/8', 'thang tam', 'liem phong', 'trinh sat', 'quoc gia tu ve cuoc', 'tien than', 'ba mien'],
      weight: 3,
      answer: 'Ngày 19/08/1945, Cách mạng Tháng Tám thành công, các tổ chức tiền thân đầu tiên của Công an nhân dân ra đời ở cả ba miền: Sở Liêm phóng (Bắc Bộ), Sở Trinh sát (Trung Bộ) và Quốc gia Tự vệ cuộc (Nam Bộ). Đây là nền móng đầu tiên cho công tác điều tra, chấp pháp bảo vệ chính quyền cách mạng non trẻ; tiêu biểu là vụ án số 7 phố Ôn Như Hầu (12/07/1946).',
      actions: [
        { label: 'Xem mốc 19/8/1945', type: 'timeline', target: 1 },
        { label: 'Đọc Chương 1 Sách ảnh', type: 'chapter', target: 0 }
      ]
    },
    {
      id: 'tm-1951',
      keywords: ['1951', '31/12', 'phong chap phap', 'ngay truyen thong', 'ra doi', 'khoi nguon', 'lien ton', 'e ly', 'tan phong', 'nha cong an', 'dien bien phu'],
      weight: 4,
      answer: 'Ngày 31/12/1951, Bộ Nội vụ (nay là Bộ Công an) quyết nghị thành lập Phòng Chấp pháp thuộc Ty Bảo vệ chính trị – Nha Công an Trung ương và Ban Chấp pháp ở Công an các Liên khu. Đây là mốc son đánh dấu sự ra đời của lực lượng điều tra chuyên trách và trở thành Ngày truyền thống lực lượng Văn phòng Cơ quan Cảnh sát điều tra. Lực lượng đã điều tra nhiều vụ gián điệp, phản động (Liên tôn liên minh, E Ly, Tân Phong cách mạng hội...), góp phần vào Chiến thắng Điện Biên Phủ (1954).',
      actions: [
        { label: 'Xem mốc 31/12/1951', type: 'timeline', target: 2 },
        { label: 'Đọc Chương 1 Sách ảnh', type: 'chapter', target: 0 }
      ]
    },
    {
      id: 'tm-1953-1961',
      keywords: ['1953', '1955', '1959', '1961', '141-sl', '141', 'sac lenh', 'vu chap phap', 'cuc chap phap', 'thu bo cong an'],
      weight: 3.5,
      answer: 'Giai đoạn 1953 – 1961 đánh dấu bước phát triển vượt bậc về tổ chức: Sắc lệnh 141-SL (16/02/1953) lập Vụ Chấp pháp thuộc Thứ Bộ Công an; ngày 17/02/1955 tách phần điều tra thành Phòng Chấp pháp; ngày 28/08/1959 nâng lên Vụ Chấp pháp và ngày 29/09/1961 đổi tên thành Cục Chấp pháp. Trong kháng chiến chống Mỹ, lực lượng điều tra phá vụ bạo loạn Đồng Văn (30/11/1959 – 31/01/1960, xét xử 21/10/1961) và Pha Long.',
      actions: [
        { label: 'Xem mốc 1953 – 1961', type: 'timeline', target: 3 },
        { label: 'Đọc Chương 2 Sách ảnh', type: 'chapter', target: 1 }
      ]
    },
    {
      id: 'tm-1954-1975',
      keywords: ['chong my', '1954', '1975', 'dong van', 'pha long', 'bac tien', 'bao mat phong gian', 'biet kich', 'gian diep', 'mien nam'],
      weight: 3,
      answer: 'Trong giai đoạn 1954 – 1975, lực lượng Chấp pháp vừa bảo vệ miền Bắc XHCN vừa chi viện miền Nam, khám phá hàng trăm vụ gián điệp, biệt kích, bạo loạn (Đồng Văn, Pha Long...), đập tan kế hoạch “Bắc tiến” và giữ vững an ninh trật tự, góp phần thống nhất đất nước.',
      actions: [
        { label: 'Xem mốc 1954 – 1975', type: 'timeline', target: 4 },
        { label: 'Đọc Chương 3 Sách ảnh', type: 'chapter', target: 2 }
      ]
    },
    {
      id: 'tm-1981',
      keywords: ['250/cp', '250', '1981', '12/6', 'tach', '3 cap', 'cuc phong doi', 'ba dinh', 'ta dinh de', 'nghi dinh'],
      weight: 4,
      answer: 'Ngày 12/06/1981, Hội đồng Chính phủ ban hành Nghị định số 250/CP tách Cục Chấp pháp thành Cục An ninh điều tra xét hỏi và Cục Cảnh sát điều tra xét hỏi, thiết lập thống nhất 3 cấp (Cục – Phòng – Đội) từ Trung ương đến huyện. Đây là bước ngoặt chuyên sâu hóa hoạt động điều tra hình sự, xử lý thành công nhiều vụ án kinh tế, buôn lậu lớn như vụ tàu Ba Đình (lưu ý: vụ Tạ Đình Đề đã được minh oan năm 1976 và đình chỉ điều tra 1989/1992 nên không xếp vào chiến công).',
      actions: [
        { label: 'Xem mốc Nghị định 250/CP', type: 'timeline', target: 5 },
        { label: 'Đọc Chương 2 Sách ảnh', type: 'chapter', target: 1 }
      ]
    },
    {
      id: 'tm-1988-1992',
      keywords: ['1988', '1989', '1992', 'bltths', 'to tung hinh su', 'khanh trang', 'tan truong sanh', 'cuc csdt', '27/03/1992', '27/3/1992'],
      weight: 3.5,
      answer: 'Giai đoạn 1988 – 1992 hoàn thiện hành lang pháp lý thời kỳ Đổi mới: thông qua Bộ luật Tố tụng hình sự đầu tiên (28/06/1988), ban hành Pháp lệnh Tổ chức điều tra hình sự (04/04/1989) và thành lập Cục Cảnh sát điều tra (27/03/1992). Đây là cơ sở vững chắc để triệt phá hàng loạt băng nhóm như Khánh “Trắng” (1996), Năm Cam (Z5.01, 2001–2003), Tân Trường Sanh.',
      actions: [
        { label: 'Xem mốc 1988 – 1992', type: 'timeline', target: 6 },
        { label: 'Xem Kho văn bản pháp lý', type: 'section', target: '#archive' }
      ]
    },
    {
      id: 'tm-2004',
      keywords: ['2004', '23/2004', '01/10', '20/8', 'phap lenh 23', 'thanh lap van phong', 'ten goi moi', '4 don vi'],
      weight: 4,
      answer: 'Theo Pháp lệnh 23/2004/PL-UBTVQH11 (20/08/2004), Cơ quan CSĐT được tổ chức thành 04 đơn vị chuyên sâu. Từ ngày 01/10/2004, đơn vị chính thức mang tên Văn phòng Cơ quan Cảnh sát điều tra, giữ vai trò thường trực, tham mưu, hướng dẫn nghiệp vụ và điều phối toàn diện công tác điều tra.',
      actions: [
        { label: 'Xem mốc 2004', type: 'timeline', target: 7 },
        { label: 'Đọc Chương 2 Sách ảnh', type: 'chapter', target: 1 }
      ]
    },
    {
      id: 'tm-2015-2025',
      keywords: ['2015', '2025', 'luat to chuc', 'my hung', 'interpol', '1000 vu', '1.000', 'tham dinh', 'luat dat dai', '71/2024', 'quoc te'],
      weight: 3.5,
      answer: 'Giai đoạn 2015 – 2025 đánh dấu bước bứt phá toàn diện: thực thi Luật Tổ chức Cơ quan điều tra hình sự 2015; hằng năm hướng dẫn, thẩm định gần 1.000 vụ án/vụ việc; cất nóc trụ sở Cơ quan CSĐT tại Mỹ Hưng (02/2025); đẩy mạnh hợp tác quốc tế qua Interpol Việt Nam và kiến nghị hoàn thiện thể chế (Luật Đất đai 2024, Nghị định 71/2024).',
      actions: [
        { label: 'Xem mốc 2015 – 2025', type: 'timeline', target: 8 },
        { label: 'Đọc Chương 3 Sách ảnh', type: 'chapter', target: 2 }
      ]
    },
    {
      id: 'tm-2026-awards',
      keywords: ['20/12/2026', '05/12/2026', '75 nam', 'ky niem', 'huan chuong ho chi minh', 'anh hung', 'llvtnd', 'phan thuong', 'quan cong', 'chien cong', 'co thi dua', 'thu khen'],
      weight: 4.5,
      answer: 'Tại Lễ kỷ niệm 75 năm Ngày truyền thống (20/12/2026), lực lượng Văn phòng Cơ quan CSĐT vinh dự đón nhận Huân chương Hồ Chí Minh và Danh hiệu Anh hùng Lực lượng vũ trang nhân dân (theo Quyết định ngày 05/12/2026 cho thành tích giai đoạn 2015–2025). Trong chặng đường 75 năm, lực lượng còn được tặng 03 Huân chương Quân công, 04 Huân chương Chiến công hạng Nhất, 06 Cờ thi đua Chính phủ, 10 Cờ thi đua Bộ Công an và Thư khen Thủ tướng.',
      actions: [
        { label: 'Xem mốc 2026', type: 'timeline', target: 9 },
        { label: 'Xem Khu Vinh danh phần thưởng', type: 'section', target: '#awardsSection' }
      ]
    },
    {
      id: 'chuyen-doi-so',
      keywords: ['422', '2323', 'qd-ttg', 'chuyen doi so', '10/03/2026', '10/3/2026', '26/11/2026', 'phuong an 01', 'pa-bca-c01', 'huong dan 30', 'hd-bca-c01', 'cong nghe', 'du lieu lon', '2030', 'hien dai hoa'],
      weight: 4.2,
      answer: 'Thực hiện Phương án 01/PA-BCA-C01 (18/02/2025), Hướng dẫn 30/HD-BCA-C01 (22/06/2025), Quyết định 422/QĐ-TTg (10/03/2026) và Quyết định 2323/QĐ-TTg (26/11/2026, sửa đổi hạn CSDL tập trung & dùng chung đến hết 06/2027, giữ nguyên mục tiêu hoàn thành toàn quốc hết năm 2027), lực lượng tiên phong ứng dụng dữ liệu lớn, truy vết dòng tiền và tài sản số.',
      actions: [
        { label: 'Đọc Chương 6 Sách ảnh', type: 'chapter', target: 5 },
        { label: 'Xem Kho tư liệu QĐ 422', type: 'section', target: '#archive' }
      ]
    },
    {
      id: 'chi-dao-to-lam',
      keywords: ['to lam', 'tong bi thu', 'chu tich nuoc', '5 nhiem vu', 'nhiem vu', 'chi dao', 'trai tim', 'dau nao', 'he than kinh', 'xa hoi khong toi pham', 'cai dau lanh', 'trai tim nong', 'nguyen van long', 'tran minh tien'],
      weight: 4.5,
      answer: 'Tại Lễ kỷ niệm 75 năm (20/12/2026), Tổng Bí thư, Chủ tịch nước Tô Lâm khẳng định lực lượng là “trái tim”, “đầu não”, “hệ thần kinh trung ương” của công tác điều tra và giao 05 nhiệm vụ trọng tâm: (1) Thượng tôn pháp luật, liêm chính; (2) Nòng cốt xây dựng “xã hội không tội phạm” (lộ trình 2027–2030); (3) Gắn điều tra với kiến tạo phát triển; (4) Dẫn dắt hợp tác quốc tế; (5) Hiện đại hóa & chuyển đổi số trước năm 2030. Trước đó dịp 70 năm (30/12/2021), đồng chí căn dặn cán bộ điều tra phải có “cái đầu lạnh, trái tim nóng, hai bàn tay thực sự trong sạch”.',
      actions: [
        { label: 'Đọc Chương 4 Sách ảnh', type: 'chapter', target: 3 },
        { label: 'Xem tab Dấu ấn lãnh đạo', type: 'tab', target: 'leadership' }
      ]
    },
    {
      id: 'bac-ho',
      keywords: ['bac ho', 'ho chi minh', 'sau dieu', '6 dieu', '1948', '1962', '34/lct', 'huan thi', 'can kiem liem chinh'],
      weight: 3.8,
      answer: 'Chủ tịch Hồ Chí Minh để lại di sản tinh thần vô giá cho lực lượng qua Sáu điều Bác Hồ dạy CAND (1948) và Lệnh số 34/LCT (1962): “Đối với tự mình, phải cần, kiệm, liêm, chính… Đối với Nhân dân, phải kính trọng, lễ phép. Đối với địch, phải cương quyết, khôn khéo.” Đây là kim chỉ nam xuyên suốt 75 năm của người điều tra viên.',
      actions: [
        { label: 'Xem Kho tư liệu chỉ đạo', type: 'section', target: '#archive' },
        { label: 'Đọc Chương 4 Sách ảnh', type: 'chapter', target: 3 }
      ]
    },
    {
      id: 'case-nam-cam',
      keywords: ['nam cam', 'z5.01', 'z501', 'truong van cam', '155 bi cao', 'xa hoi den', '2001', '2003'],
      weight: 4.2,
      answer: 'Chuyên án Năm Cam (Z5.01, 2001 – 2003) triệt phá băng nhóm tội phạm kiểu “xã hội đen” lớn nhất Việt Nam do Trương Văn Cam cầm đầu tại TP.HCM. Tháng 12/2001 lực lượng đồng loạt cất lưới, năm 2003 xét xử 155 bị cáo, tuyên tử hình Năm Cam và 5 đồng phạm, xử lý nhiều quan chức tha hóa – khẳng định chân lý “không có vùng cấm”.',
      actions: [
        { label: 'Mở thẻ Chuyên án Năm Cam', type: 'card', target: 1 }
      ]
    },
    {
      id: 'case-pvn-vu',
      keywords: ['pvn', 'pvc', 'phan van anh vu', 'vu nhom', 'dinh la thang', 'trinh xuan thanh', '2017', '2019', 'da nang'],
      weight: 4.2,
      answer: 'Đại án PVN/PVC (Đinh La Thăng, Trịnh Xuân Thanh, 22 bị cáo, xét xử sơ thẩm 01/2018) và vụ Phan Văn Anh Vũ (tách theo từng nhánh: >3.600 tỷ đồng tại Ngân hàng Đông Á; >22.000 tỷ đồng nhà đất công sản Đà Nẵng tính tại thời điểm khởi tố). Đồng thời có PMU18 (2006–2007) và Vinashin (2010–2012).',
      actions: [
        { label: 'Mở thẻ Đại án PVN/PVC', type: 'card', target: 2 }
      ]
    },
    {
      id: 'case-flc',
      keywords: ['flc', 'trinh van quyet', 'chung khoan', 'thao tung', 'co phieu'],
      weight: 4.2,
      answer: 'Đại án Tập đoàn FLC (2022 – 2024): Cơ quan CSĐT Bộ Công an bóc tách dòng tiền qua hàng trăm tài khoản chứng khoán, khởi tố và xét xử nghiêm minh Trịnh Văn Quyết cùng các đồng phạm về hành vi thao túng thị trường chứng khoán và lừa đảo chiếm đoạt tài sản.',
      actions: [
        { label: 'Mở thẻ Đại án FLC', type: 'card', target: 3 }
      ]
    },
    {
      id: 'case-vtp',
      keywords: ['van thinh phat', 'scb', 'ngan hang', 'trai phieu', 'so huu cheo', 'tai chinh'],
      weight: 4.2,
      answer: 'Đại án Vạn Thịnh Phát & Ngân hàng SCB (2022 – 2024): lực lượng huy động quy mô lớn, truy vết dòng tiền phức tạp chưa từng có tiền lệ, đưa ra xét xử nghiêm minh và phong tỏa, thu hồi khối lượng tài sản đặc biệt lớn để bảo vệ an ninh tài chính quốc gia.',
      actions: [
        { label: 'Mở thẻ Vạn Thịnh Phát – SCB', type: 'card', target: 4 }
      ]
    },
    {
      id: 'case-vieta-dangkiem',
      keywords: ['viet a', 'dang kiem', 'cuc dang kiem', 'loi ich nhom', 'y te', 'phong chong dich', 'nhan hoi lo'],
      weight: 4.2,
      answer: 'Đại án Việt Á & Sai phạm Cục Đăng kiểm (2022 – 2024): mở rộng điều tra toàn quốc, xử lý nghiêm tình trạng móc ngoặc “lợi ích nhóm” và bảo kê đăng kiểm, làm sạch bộ máy công vụ, trực tiếp bảo vệ sức khỏe và an toàn giao thông của Nhân dân.',
      actions: [
        { label: 'Mở thẻ Việt Á & Đăng kiểm', type: 'card', target: 5 }
      ]
    },
    {
      id: 'case-hang-gia-2025',
      keywords: ['kera', 'rance pharma', 'hacofood', 'tsl', 'hang gia', 'thuc pham', 'nguoi tieu dung', 'keo rau cu'],
      weight: 4.2,
      answer: 'Loạt vụ án bảo vệ người tiêu dùng năm 2025 gồm vụ kẹo rau củ Kera và đường dây sản xuất, buôn bán hàng giả thực phẩm tại Rance Pharma, Hacofood Group, Khoa học TSL. Lực lượng đã chủ động phát hiện, khởi tố nhanh và tham mưu cao điểm toàn quốc, được Tổng Bí thư, Chủ tịch nước đánh giá cao.',
      actions: [
        { label: 'Mở thẻ Bảo vệ người tiêu dùng', type: 'card', target: 6 }
      ]
    },
    {
      id: 'all-cases',
      keywords: ['chien cong', 'dai an', 'chuyen an', 'thanh tich', 'vu an tieu bieu', 'khong co vung cam', 'khong co ngoai le'],
      weight: 3.4,
      answer: 'Với tinh thần “không có vùng cấm, không có ngoại lệ”, lực lượng đã lập nhiều chiến công hiển hách như: Chuyên án Năm Cam (Z5.01, 155 bị cáo), đại án PVN/PVC & Phan Văn Anh Vũ, Tập đoàn FLC, Vạn Thịnh Phát – SCB, Việt Á, sai phạm Cục Đăng kiểm và loạt vụ án chống hàng giả thực phẩm năm 2025 (Kera, Rance Pharma, Hacofood Group, Khoa học TSL).',
      actions: [
        { label: 'Xem Bộ thẻ chiến công', type: 'section', target: '#achievements' },
        { label: 'Đọc Chương 5 Sách ảnh', type: 'chapter', target: 4 }
      ]
    },
    {
      id: 'vr-guide',
      keywords: ['vr', '3d', 'openvgal', 'kinh', 'thuc te ao', 'trai nghiem', 'tham quan 360', 'khong gian ao'],
      weight: 4,
      answer: 'Để trải nghiệm Bảo tàng Thực tế ảo VR 3D, đồng chí hãy bấm nút “Bước vào Bảo tàng VR 3D” trên thanh điều hướng hoặc tại Sảnh đón tiếp. Sau đó mở đường dẫn OpenVGAL trên điện thoại, máy tính hoặc kính VR để di chuyển 360° (bằng chạm hoặc phím W-A-S-D) qua 06 khu vực trưng bày đồng bộ với mô hình vật lý.',
      actions: [
        { label: 'Mở cửa sổ VR 3D', type: 'vr', target: true },
        { label: 'Xem Thư viện 06 khu', type: 'section', target: '#gallerySection' }
      ]
    },
    {
      id: 'hvcsnd',
      keywords: ['hoc vien', 'csnd', 'canh sat nhan dan', 'sinh vien', 'hoc vien csnd', '04 pham chat', '4 pham chat', 'cuoc thi', 'tuoi tre', 'nguyen phan hien anh', 'hien anh', 'dai uy', '506-914', '506 914'],
      weight: 3.6,
      answer: 'Bảo tàng Lịch sử 75 năm này là sản phẩm dự thi Cuộc thi “Sáng tạo không gian biên niên lịch sử (31/12/1951 – 31/12/2026)” do Học viện Cảnh sát nhân dân phát động. Học viên Học viện CSND hôm nay tiếp bước truyền thống với 04 phẩm chất: Bản lĩnh chính trị – Thể lực tinh nhuệ – Trí tuệ sắc bén – Làm chủ công nghệ. Tôi là Đại úy Nguyễn Phan Hiền Anh (Số hiệu 506-914), rất hân hạnh đồng hành cùng đồng chí!',
      actions: [
        { label: 'Đọc Chương 6 Sách ảnh', type: 'chapter', target: 5 },
        { label: 'Xem Khu 6 Thư viện ảnh', type: 'gallery', target: 5 }
      ]
    },
    {
      id: 'press-sources',
      keywords: ['bao chi', 'nguon', 'bocongan', 'nhandan', 'cand', 'bai bao', 'tai lieu', 'longform'],
      weight: 3,
      answer: 'Toàn bộ tư liệu trên Bảo tàng được đối chiếu từ các nguồn báo chí chính thống gồm Cổng TTĐT Bộ Công an (bocongan.gov.vn), Báo Nhân Dân (nhandan.vn) và Báo Công an nhân dân (cand.vn). Đồng chí có thể tìm kiếm không dấu theo từ khóa tại Phân khu III “Kho Tư liệu, Bài báo & Chỉ đạo Lãnh đạo”.',
      actions: [
        { label: 'Mở Kho Tư liệu & Chỉ đạo', type: 'section', target: '#archive' }
      ]
    }
  ];

  // Bổ sung chỉ mục động cho 6 chương sách ảnh nếu người dùng hỏi "chương 1".."chương 6"
  function matchDirectChapter(normQuery) {
    const m = normQuery.match(/chuong\s*([1-6])/);
    if (!m || !DATA.bookChapters) return null;
    const idx = parseInt(m[1], 10) - 1;
    const ch = DATA.bookChapters[idx];
    if (!ch) return null;
    return {
      text: `Chương ${ch.num}: “${ch.title}” (${ch.badge}) – ${ch.content} Điểm nổi bật: ${ch.highlights.join('; ')}.`,
      actions: [{ label: `Mở Chương ${ch.num} Sách ảnh`, type: 'chapter', target: idx }]
    };
  }

  function queryLocalKnowledge(rawQuestion) {
    const norm = normalizeVi(rawQuestion);
    if (!norm) {
      return {
        text: 'Đồng chí hãy nhập câu hỏi về mốc lịch sử, chuyên án, chỉ đạo lãnh đạo hoặc chọn một gợi ý nhanh bên dưới nhé!',
        actions: []
      };
    }

    const chapterHit = matchDirectChapter(norm);
    if (chapterHit) return chapterHit;

    // Lời chào ngắn gọn
    if (/^(xin chao|chao|hello|hi|alo)\b/.test(norm) && norm.length <= 25) {
      return {
        text: 'Xin chào đồng chí và quý khách! Tôi là Đại úy Nguyễn Phan Hiền Anh (Số hiệu 506-914). Đồng chí có thể hỏi tôi về Ngày truyền thống 31/12/1951, Nghị định 250/CP, 05 nhiệm vụ Tổng Bí thư, Chủ tịch nước giao ngày 20/12/2026, các đại án lịch sử hoặc hướng dẫn tham quan Bảo tàng VR 3D!',
        actions: [
          { label: 'Xem Biên niên 75 năm', type: 'section', target: '#timeline' },
          { label: 'Mở Sách ảnh 6 chương', type: 'section', target: '#photobook' }
        ]
      };
    }

    const tokens = norm.split(' ').filter(t => t.length >= 2);
    let bestScore = 0;
    let bestEntry = null;

    for (const entry of knowledgeBase) {
      let score = 0;
      for (const kw of entry.keywords) {
        const nkw = normalizeVi(kw);
        if (!nkw) continue;
        if (norm.includes(nkw)) {
          // Ưu tiên khớp cụm từ dài hơn
          score += entry.weight * (nkw.includes(' ') ? 2.1 : 1.0);
        } else if (!nkw.includes(' ') && nkw.length >= 4 && tokens.includes(nkw)) {
          score += entry.weight * 0.9;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestEntry = entry;
      }
    }

    if (bestEntry && bestScore >= 2.5) {
      return {
        text: bestEntry.answer,
        actions: bestEntry.actions || []
      };
    }

    return {
      text: 'Cảm ơn đồng chí đã quan tâm! Bảo tàng Lịch sử 75 năm (31/12/1951 – 31/12/2026) lưu giữ đầy đủ 09 dấu mốc biên niên, Sách ảnh 06 chương, Kho tư liệu – chỉ đạo lãnh đạo, Bộ thẻ chiến công hiển hách và Thư viện ảnh 06 khu vực. Đồng chí có thể hỏi cụ thể hơn (VD: “31/12/1951”, “Nghị định 250/CP”, “Chuyên án Năm Cam”, “QĐ 422”, “05 nhiệm vụ”) hoặc bấm một gợi ý nhanh bên dưới nhé!',
      actions: [
        { label: 'Xem Biên niên lịch sử', type: 'section', target: '#timeline' },
        { label: 'Mở Sách ảnh 6 chương', type: 'section', target: '#photobook' }
      ]
    };
  }

  // -------------------- QUẢN LÝ GEMINI API KEY (TÙY CHỌN) --------------------
  function getApiSettings() {
    try {
      return {
        apiKey: (localStorage.getItem(KEYS.aiApiKey) || '').trim(),
        model: (localStorage.getItem(KEYS.aiModel) || CFG.AI_DEFAULT_MODEL || 'gemini-2.5-flash').trim()
      };
    } catch (_) {
      return { apiKey: '', model: CFG.AI_DEFAULT_MODEL || 'gemini-2.5-flash' };
    }
  }

  function saveApiSettings(apiKey, model) {
    const cleanKey = String(apiKey || '').trim();
    const cleanModel = String(model || '').trim() || CFG.AI_DEFAULT_MODEL || 'gemini-2.5-flash';
    try {
      if (cleanKey) {
        localStorage.setItem(KEYS.aiApiKey, cleanKey);
      } else {
        localStorage.removeItem(KEYS.aiApiKey);
      }
      localStorage.setItem(KEYS.aiModel, cleanModel);
    } catch (_) {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  }

  async function askAI(question) {
    const { apiKey, model } = getApiSettings();
    const localResult = queryLocalKnowledge(question);

    // Không có API key -> KHÔNG chờ lỗi mạng 3s, trả lời tức thì sau hiệu ứng gõ 280-360ms
    if (!apiKey) {
      const delay = 280 + Math.floor(Math.random() * 100);
      await new Promise(resolve => setTimeout(resolve, delay));
      return {
        text: localResult.text,
        actions: localResult.actions,
        source: 'local'
      };
    }

    // Có API key do nhóm thuyết trình tự cấu hình trong trình duyệt -> gọi Gemini Flash
    try {
      const safeModel = encodeURIComponent(model || 'gemini-2.5-flash');
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${safeModel}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);

      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: question }] }],
          systemInstruction: { parts: [{ text: DATA.aiSystemPrompt || '' }] }
        })
      });
      clearTimeout(timeout);

      if (res.ok) {
        const json = await res.json();
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text && text.trim()) {
          return {
            text: text.trim(),
            actions: localResult.actions,
            source: 'gemini'
          };
        }
      }
    } catch (_) {
      // Fallback ngay sang kho tri thức cục bộ nếu API lỗi hoặc hết hạn mức
    }

    return {
      text: localResult.text,
      actions: localResult.actions,
      source: 'local-fallback'
    };
  }

  // -------------------- GIỌNG ĐỌC TIẾNG VIỆT (ỔN ĐỊNH ĐA TRÌNH DUYỆT) --------------------
  let cachedViVoice = null;
  let currentSpeakingBtn = null;

  function loadVietnameseVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return cachedViVoice;

    // Ưu tiên giọng vi-VN chuẩn
    cachedViVoice =
      voices.find(v => v.lang && v.lang.toLowerCase() === 'vi-vn') ||
      voices.find(v => v.lang && v.lang.toLowerCase().startsWith('vi')) ||
      voices.find(v => v.name && /vietnamese|tiếng việt|an\b|linh\b|hoaimy|namminh/i.test(v.name)) ||
      null;
    return cachedViVoice;
  }

  if ('speechSynthesis' in window) {
    loadVietnameseVoice();
    if (typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
      window.speechSynthesis.onvoiceschanged = loadVietnameseVoice;
    }
  }

  function speakVietnamese(text, onStart, onEnd) {
    if (!('speechSynthesis' in window)) {
      if (typeof onEnd === 'function') onEnd();
      return false;
    }
    stopAllSpeech();
    const utter = new SpeechSynthesisUtterance(String(text || ''));
    utter.lang = 'vi-VN';
    utter.rate = 0.98;
    utter.pitch = 1.0;

    const voice = loadVietnameseVoice();
    if (voice) utter.voice = voice;

    utter.onstart = () => {
      if (typeof onStart === 'function') onStart();
    };
    utter.onend = () => {
      currentSpeakingBtn = null;
      if (typeof onEnd === 'function') onEnd();
    };
    utter.onerror = () => {
      currentSpeakingBtn = null;
      if (typeof onEnd === 'function') onEnd();
    };

    try {
      window.speechSynthesis.speak(utter);
      return true;
    } catch (_) {
      if (typeof onEnd === 'function') onEnd();
      return false;
    }
  }

  function stopAllSpeech() {
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    if (currentSpeakingBtn) {
      currentSpeakingBtn.dataset.speaking = 'false';
      const label = currentSpeakingBtn.querySelector('.speech-label');
      if (label) label.textContent = 'Nghe lại';
      currentSpeakingBtn = null;
    }
    document.dispatchEvent(new CustomEvent('csdt-speech-stopped'));
  }

  // -------------------- LƯU TRỮ LỊCH SỬ CHAT (SESSION STORAGE) --------------------
  const WELCOME_MESSAGE = {
    role: 'ai',
    text: 'Xin chào đồng chí và quý khách! Tôi là Đại úy Nguyễn Phan Hiền Anh (Số hiệu 506-914), hướng dẫn viên AI của Bảo tàng Lịch sử 75 năm lực lượng Văn phòng Cơ quan Cảnh sát điều tra. Đồng chí muốn tìm hiểu về dấu mốc lịch sử, chiến công hay lời chỉ đạo của lãnh đạo nào ạ?',
    actions: [
      { label: 'Biên niên 75 năm', type: 'section', target: '#timeline' },
      { label: 'Sách ảnh 6 chương', type: 'section', target: '#photobook' }
    ]
  };

  function loadHistory() {
    try {
      const raw = sessionStorage.getItem(KEYS.chatHistory);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {}
    return [Object.assign({}, WELCOME_MESSAGE)];
  }

  function saveHistory(messages) {
    try {
      sessionStorage.setItem(KEYS.chatHistory, JSON.stringify(messages.slice(-40)));
    } catch (_) {}
  }

  function clearHistory() {
    try {
      sessionStorage.removeItem(KEYS.chatHistory);
    } catch (_) {}
    return [Object.assign({}, WELCOME_MESSAGE)];
  }

  // -------------------- BỘ ĐIỀU KHIỂN GIAO DIỆN CHAT (TÁI SỬ DỤNG) --------------------
  function createChatController(options) {
    const {
      messagesEl,
      chipsEl,
      formEl,
      inputEl,
      sendBtnEl,
      voiceToggleEl,
      voiceLabelEl,
      waveEl,
      micBtnEl,
      resetBtnEl,
      settingsBtnEl,
      settingsPanelEl,
      apiKeyInputEl,
      modelInputEl,
      saveSettingsBtnEl,
      clearKeyBtnEl,
      engineBadgeEl,
      onAction,
      onToast
    } = options;

    let voiceEnabled = true;
    let messages = loadHistory();
    let recognition = null;
    let isRecording = false;
    let isBusy = false;

    const notify = msg => {
      if (typeof onToast === 'function') onToast(msg);
    };

    function updateWave(active) {
      if (!waveEl) return;
      if (active) {
        waveEl.classList.remove('hidden');
        waveEl.classList.add('flex');
      } else {
        waveEl.classList.add('hidden');
        waveEl.classList.remove('flex');
      }
    }

    function updateEngineBadge() {
      if (!engineBadgeEl) return;
      const { apiKey, model } = getApiSettings();
      if (apiKey) {
        engineBadgeEl.textContent = `Gemini (${model})`;
        engineBadgeEl.className = 'px-1.5 py-0.5 rounded bg-emerald-500/25 border border-emerald-400/50 text-[10px] font-semibold text-emerald-100';
      } else {
        engineBadgeEl.textContent = 'Tri thức nội bộ';
        engineBadgeEl.className = 'px-1.5 py-0.5 rounded bg-white/15 border border-white/25 text-[10px] font-semibold text-slate-200';
      }
    }

    function renderMessageNode(msg, index) {
      const isUser = msg.role === 'user';
      const wrapper = document.createElement('div');
      wrapper.className = isUser ? 'flex justify-end' : 'flex justify-start items-start gap-2.5';

      if (!isUser) {
        const av = document.createElement('div');
        av.className = 'w-8 h-8 rounded-full overflow-hidden border border-cand-gold shrink-0 bg-cand-navy mt-0.5 flex items-center justify-center';
        av.innerHTML = `<img src="${escapeHtml(CFG.AI_AVATAR_URL || './assets/images/ai/dai-uy-nguyen-phan-hien-anh.png')}" alt="Đại úy Nguyễn Phan Hiền Anh" class="w-full h-full object-cover" />`;
        const img = av.querySelector('img');
        img.addEventListener('error', () => {
          av.innerHTML = window.createDaiUySvg ? window.createDaiUySvg('w-full h-full') : '<span class="text-[10px] text-cand-gold-light font-bold">HA</span>';
        }, { once: true });
        wrapper.appendChild(av);
      }

      const bubble = document.createElement('div');
      bubble.className = isUser
        ? 'max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm bg-cand-navy text-white rounded-br-sm'
        : 'max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm bg-white text-slate-800 border border-cand-gold/30 rounded-bl-sm';

      const textEl = document.createElement('div');
      textEl.innerHTML = escapeHtml(msg.text).replace(/\n/g, '<br>');
      bubble.appendChild(textEl);

      if (!isUser) {
        // Nút điều hướng tới đúng phân khu liên quan
        if (Array.isArray(msg.actions) && msg.actions.length > 0) {
          const actionsWrap = document.createElement('div');
          actionsWrap.className = 'mt-2.5 flex flex-wrap gap-1.5';
          msg.actions.forEach(act => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'px-2.5 py-1 rounded-lg bg-cand-cream hover:bg-cand-gold/25 border border-cand-gold/40 text-cand-navy text-[11px] font-bold transition';
            btn.textContent = `↗ ${act.label}`;
            btn.addEventListener('click', () => {
              if (typeof onAction === 'function') onAction(act);
            });
            actionsWrap.appendChild(btn);
          });
          bubble.appendChild(actionsWrap);
        }

        // Thanh công cụ Nghe lại / Dừng đọc dưới mỗi câu trả lời AI
        if ('speechSynthesis' in window) {
          const tools = document.createElement('div');
          tools.className = 'mt-2 pt-2 border-t border-slate-100 flex items-center justify-between gap-2';

          const replayBtn = document.createElement('button');
          replayBtn.type = 'button';
          replayBtn.dataset.speaking = 'false';
          replayBtn.dataset.msgIndex = String(index);
          replayBtn.className = 'inline-flex items-center gap-1 text-[11px] font-semibold text-cand-navy/75 hover:text-cand-red transition';
          replayBtn.innerHTML = '<span aria-hidden="true">🔊</span><span class="speech-label">Nghe lại</span>';

          replayBtn.addEventListener('click', () => {
            if (replayBtn.dataset.speaking === 'true') {
              stopAllSpeech();
              updateWave(false);
              return;
            }
            speakVietnamese(
              msg.text,
              () => {
                currentSpeakingBtn = replayBtn;
                replayBtn.dataset.speaking = 'true';
                const lbl = replayBtn.querySelector('.speech-label');
                if (lbl) lbl.textContent = 'Dừng đọc';
                updateWave(true);
              },
              () => {
                replayBtn.dataset.speaking = 'false';
                const lbl = replayBtn.querySelector('.speech-label');
                if (lbl) lbl.textContent = 'Nghe lại';
                updateWave(false);
              }
            );
          });

          tools.appendChild(replayBtn);

          const tag = document.createElement('span');
          tag.className = 'text-[10px] text-slate-400';
          tag.textContent = msg.source === 'gemini' ? 'Gemini Flash' : 'Đại úy Nguyễn Phan Hiền Anh';
          tools.appendChild(tag);

          bubble.appendChild(tools);
        }
      }

      wrapper.appendChild(bubble);
      return wrapper;
    }

    function renderAllMessages() {
      if (!messagesEl) return;
      messagesEl.innerHTML = '';
      messages.forEach((m, idx) => {
        messagesEl.appendChild(renderMessageNode(m, idx));
      });
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function showTyping() {
      if (!messagesEl) return null;
      const row = document.createElement('div');
      row.className = 'flex justify-start items-center gap-2.5';
      row.innerHTML = `
        <div class="w-8 h-8 rounded-full overflow-hidden border border-cand-gold shrink-0 bg-cand-navy flex items-center justify-center">
          <span class="text-[10px] font-bold text-cand-gold-light">TT</span>
        </div>
        <div class="rounded-2xl rounded-bl-sm bg-white border border-cand-gold/30 px-4 py-3 flex items-center gap-1.5 shadow-sm" aria-label="Đang trả lời">
          <span class="typing-dot"></span>
          <span class="typing-dot"></span>
          <span class="typing-dot"></span>
        </div>
      `;
      messagesEl.appendChild(row);
      messagesEl.scrollTop = messagesEl.scrollHeight;
      return row;
    }

    async function sendQuestion(rawText) {
      const question = String(rawText || '').trim();
      if (!question || isBusy) return;
      isBusy = true;

      if (inputEl) inputEl.value = '';
      if (sendBtnEl) {
        sendBtnEl.disabled = true;
        sendBtnEl.textContent = '...';
      }

      const userMsg = { role: 'user', text: question };
      messages.push(userMsg);
      saveHistory(messages);
      if (messagesEl) {
        messagesEl.appendChild(renderMessageNode(userMsg, messages.length - 1));
        messagesEl.scrollTop = messagesEl.scrollHeight;
      }

      const typingEl = showTyping();
      const result = await askAI(question);
      if (typingEl && typingEl.parentNode) typingEl.parentNode.removeChild(typingEl);

      const aiMsg = {
        role: 'ai',
        text: result.text,
        actions: result.actions,
        source: result.source
      };
      messages.push(aiMsg);
      saveHistory(messages);

      if (messagesEl) {
        const node = renderMessageNode(aiMsg, messages.length - 1);
        messagesEl.appendChild(node);
        messagesEl.scrollTop = messagesEl.scrollHeight;
      }

      if (sendBtnEl) {
        sendBtnEl.disabled = false;
        sendBtnEl.textContent = 'Gửi';
      }
      isBusy = false;

      if (voiceEnabled && 'speechSynthesis' in window) {
        speakVietnamese(
          aiMsg.text,
          () => updateWave(true),
          () => updateWave(false)
        );
      }
    }

    // Khởi tạo gợi ý nhanh bằng addEventListener (không dùng inline onclick)
    if (chipsEl && Array.isArray(DATA.aiQuickQuestions)) {
      chipsEl.innerHTML = '';
      DATA.aiQuickQuestions.forEach((q, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.index = String(idx);
        btn.className = 'shrink-0 px-3 py-1.5 rounded-full bg-white border border-cand-navy/20 hover:border-cand-gold hover:bg-cand-cream text-xs font-medium text-cand-navy transition';
        btn.textContent = q;
        btn.addEventListener('click', () => sendQuestion(q));
        chipsEl.appendChild(btn);
      });
    }

    // Sự kiện form gửi câu hỏi
    if (formEl) {
      formEl.addEventListener('submit', e => {
        e.preventDefault();
        sendQuestion(inputEl ? inputEl.value : '');
      });
    }

    // Bật / tắt giọng đọc
    if (voiceToggleEl) {
      voiceToggleEl.addEventListener('click', () => {
        voiceEnabled = !voiceEnabled;
        if (voiceLabelEl) {
          voiceLabelEl.textContent = voiceEnabled ? '🔊 Bật' : '🔇 Tắt';
        }
        if (!voiceEnabled) {
          stopAllSpeech();
          updateWave(false);
        }
      });
    }

    // Nút xóa / bắt đầu lại cuộc trò chuyện
    if (resetBtnEl) {
      resetBtnEl.addEventListener('click', () => {
        stopAllSpeech();
        updateWave(false);
        messages = clearHistory();
        renderAllMessages();
        notify('Đã làm mới cuộc trò chuyện với Đại úy Nguyễn Phan Hiền Anh.');
      });
    }

    // Cài đặt API Key nâng cao (lưu cục bộ trên trình duyệt)
    if (settingsBtnEl && settingsPanelEl) {
      settingsBtnEl.addEventListener('click', () => {
        const isHidden = settingsPanelEl.classList.contains('hidden');
        if (isHidden) {
          const cur = getApiSettings();
          if (apiKeyInputEl) apiKeyInputEl.value = cur.apiKey;
          if (modelInputEl) modelInputEl.value = cur.model;
          settingsPanelEl.classList.remove('hidden');
        } else {
          settingsPanelEl.classList.add('hidden');
        }
      });
    }

    if (saveSettingsBtnEl) {
      saveSettingsBtnEl.addEventListener('click', () => {
        saveApiSettings(apiKeyInputEl ? apiKeyInputEl.value : '', modelInputEl ? modelInputEl.value : '');
        updateEngineBadge();
        if (settingsPanelEl) settingsPanelEl.classList.add('hidden');
        notify('Đã lưu cấu hình AI trên trình duyệt này.');
      });
    }

    if (clearKeyBtnEl) {
      clearKeyBtnEl.addEventListener('click', () => {
        saveApiSettings('', CFG.AI_DEFAULT_MODEL || 'gemini-2.5-flash');
        if (apiKeyInputEl) apiKeyInputEl.value = '';
        if (modelInputEl) modelInputEl.value = CFG.AI_DEFAULT_MODEL || 'gemini-2.5-flash';
        updateEngineBadge();
        notify('Đã xóa API key – chuyển về Kho tri thức nội bộ tức thì.');
      });
    }

    // Nhập câu hỏi bằng giọng nói tiếng Việt (tự ẩn nếu trình duyệt không hỗ trợ)
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (micBtnEl) {
      if (!SpeechRec) {
        micBtnEl.classList.add('hidden');
      } else {
        recognition = new SpeechRec();
        recognition.lang = 'vi-VN';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
          isRecording = true;
          micBtnEl.classList.add('mic-recording');
          micBtnEl.setAttribute('aria-label', 'Đang lắng nghe giọng nói...');
          notify('Đang nghe... hãy nói câu hỏi tiếng Việt.');
        };
        recognition.onresult = event => {
          const transcript = event.results?.[0]?.[0]?.transcript || '';
          if (inputEl && transcript) {
            inputEl.value = transcript;
            sendQuestion(transcript);
          }
        };
        recognition.onerror = () => {
          isRecording = false;
          micBtnEl.classList.remove('mic-recording');
          notify('Không nhận diện được giọng nói. Đồng chí vui lòng thử lại hoặc gõ câu hỏi.');
        };
        recognition.onend = () => {
          isRecording = false;
          micBtnEl.classList.remove('mic-recording');
          micBtnEl.setAttribute('aria-label', 'Nhập câu hỏi bằng giọng nói');
        };

        micBtnEl.addEventListener('click', () => {
          if (isRecording) {
            recognition.stop();
          } else {
            stopAllSpeech();
            updateWave(false);
            try { recognition.start(); } catch (_) {}
          }
        });
      }
    }

    document.addEventListener('csdt-speech-stopped', () => updateWave(false));

    updateEngineBadge();
    renderAllMessages();

    return {
      ask: sendQuestion,
      stopSpeech: () => {
        stopAllSpeech();
        updateWave(false);
      },
      reloadHistory: () => {
        messages = loadHistory();
        renderAllMessages();
      }
    };
  }

  // Avatar SVG quân phục nữ Đại úy dự phòng (4 sao vàng + 1 vạch vàng giữa nền đỏ)
  window.createDaiUySvg = function (className) {
    return `
      <svg viewBox="0 0 64 64" class="${escapeHtml(className || 'w-full h-full')}" aria-hidden="true">
        <rect width="64" height="64" fill="#1B365D" />
        <ellipse cx="32" cy="30" rx="11" ry="12" fill="#261C1A" />
        <ellipse cx="32" cy="17" rx="15" ry="6" fill="#3F6212" />
        <rect x="20" y="18" width="24" height="4" fill="#B91C1C" />
        <circle cx="32" cy="17" r="2.5" fill="#FACC15" />
        <circle cx="32" cy="29" r="9.5" fill="#FDE6C4" />
        <circle cx="28.5" cy="28" r="1.2" fill="#1E293B" />
        <circle cx="35.5" cy="28" r="1.2" fill="#1E293B" />
        <path d="M29 33 Q32 35.5 35 33" stroke="#B6484E" stroke-width="1.4" fill="none" stroke-linecap="round" />
        <path d="M12 64 C12 46 20 40 32 40 C44 40 52 46 52 64 Z" fill="#3F6212" />
        <polygon points="28,40 36,40 32,50" fill="#FFFFFF" />
        <polygon points="30.5,41 33.5,41 32,52" fill="#365314" />
        <g transform="rotate(-14 19 44)">
          <rect x="13" y="41.5" width="12" height="5" rx="0.8" fill="#B91C1C" stroke="#152D50" stroke-width="0.6" />
          <line x1="13.5" y1="44" x2="24.5" y2="44" stroke="#FACC15" stroke-width="0.8" />
          <circle cx="16.2" cy="42.8" r="0.65" fill="#FACC15" />
          <circle cx="19.6" cy="42.8" r="0.65" fill="#FACC15" />
          <circle cx="16.2" cy="45.2" r="0.65" fill="#FACC15" />
          <circle cx="19.6" cy="45.2" r="0.65" fill="#FACC15" />
        </g>
        <g transform="rotate(14 45 44)">
          <rect x="39" y="41.5" width="12" height="5" rx="0.8" fill="#B91C1C" stroke="#152D50" stroke-width="0.6" />
          <line x1="39.5" y1="44" x2="50.5" y2="44" stroke="#FACC15" stroke-width="0.8" />
          <circle cx="44.4" cy="42.8" r="0.65" fill="#FACC15" />
          <circle cx="47.8" cy="42.8" r="0.65" fill="#FACC15" />
          <circle cx="44.4" cy="45.2" r="0.65" fill="#FACC15" />
          <circle cx="47.8" cy="45.2" r="0.65" fill="#FACC15" />
        </g>
        <rect x="19" y="51" width="9" height="3.2" rx="0.6" fill="#064E3B" stroke="#FACC15" stroke-width="0.6" />
      </svg>
    `;
  };

  window.MuseumAI = {
    escapeHtml,
    normalizeVi,
    queryLocalKnowledge,
    getApiSettings,
    saveApiSettings,
    askAI,
    speakVietnamese,
    stopAllSpeech,
    createChatController
  };
})();
