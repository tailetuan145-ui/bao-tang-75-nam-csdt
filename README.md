# Bảo tàng Lịch sử 75 năm – Văn phòng Cơ quan Cảnh sát điều tra (1951 – 2026)

Dự án web tĩnh hoàn chỉnh phục vụ triển khai trực tiếp lên **GitHub Pages**, lưu giữ toàn bộ bản sắc thiết kế, màu sắc, nội dung lịch sử và tích hợp **AI Hướng dẫn viên Đại úy Nguyễn Phan Hiền Anh (Số hiệu: 506-914)** cùng kết nối **Bảo tàng VR 3D (OpenVGAL)**.

> **Lưu ý:** Toàn bộ đường dẫn tài nguyên sử dụng đường dẫn tương đối (`./...`), đảm bảo chạy mượt mà trên subpath GitHub Pages (`https://<username>.github.io/<ten-repo>/`).

---

## 1. Cấu trúc thư mục

```text
├── index.html                    # Trang Bảo tàng Lịch sử 75 năm hoàn chỉnh
├── vr.html                       # Trang Bảo tàng Thực tế ảo VR 3D (Three.js CDN, thuần HTML/CSS/JS)
├── ai-huong-dan.html             # Trang toàn màn hình riêng cho AI Đại úy Nguyễn Phan Hiền Anh
├── css/
│   ├── style.css                 # Style tùy biến, họa tiết trống đồng, scrollspy, print CSS
│   └── vr.css                    # Style HUD, màn hình chào, mini-map, virtual joystick & drawer VR 3D
├── js/
│   ├── data.js                   # Cấu hình VR_DEFAULT_URL (./vr.html), dữ liệu biên niên, sách ảnh, tư liệu
│   ├── extended-data.js          # Dữ liệu 42 bộ thẻ thật (84 mặt), kho nguồn nguyên văn, 10 câu quiz & 9 slide
│   ├── ai-engine.js              # AI Engine dùng chung (Local Knowledge không dấu + Gemini tùy chọn + TTS/STT)
│   ├── app.js                    # Logic giao diện index.html (lọc, tìm kiếm, sách ảnh, lightbox, VR modal)
│   ├── enhancements.js           # Hoa lịch sử 75 năm SVG, Source Drawer, lưới 36 thẻ, Quiz & Trình chiếu
│   └── vr.js                     # Logic dựng cảnh 3D Three.js, raycasting, va chạm, thuyết minh & fallback 2D
├── assets/
│   └── images/
│       ├── favicon.svg           # Biểu tượng tab trình duyệt
│       ├── dong-son-drum.svg     # Họa tiết trống đồng Đông Sơn nền mờ
│       ├── hero-banner.jpg       # Ảnh nền sảnh đón tiếp
│       ├── og-cover.jpg          # Ảnh đại diện khi chia sẻ Zalo / Facebook / Messenger
│       ├── timeline/             # Ảnh minh họa 09 mốc biên niên (moc-01.jpg ... moc-09.jpg)
│       ├── book/                 # Ảnh tư liệu 06 chương sách ảnh (chuong-01.jpg ... chuong-06.jpg)
│       ├── cards/                # Ảnh mặt trước 06 thẻ chiến công (chien-cong-01.jpg ... chien-cong-06.jpg)
│       ├── gallery/              # Áp phích 06 khu vực trưng bày (khu-01.jpg ... khu-06.jpg)
│       ├── photos/               # 12 ảnh tư liệu thực tế (Wikimedia Commons) + CREDITS.md ghi nguồn giấy phép
│       └── ai/
│           └── dai-uy-nguyen-phan-hien-anh.png  # Chân dung nhân vật AI
├── .nojekyll                     # File rỗng để GitHub Pages phục vụ đúng file tĩnh
└── README.md                     # Tài liệu hướng dẫn sử dụng & triển khai
```

---

## 2. Bảng tên file ảnh & tỷ lệ khung hình khuyên dùng

Hiện tại toàn bộ các file ảnh minh họa đã được tạo sẵn đồng bộ tông màu **Đỏ đô – Xanh Navy – Vàng đồng** kèm họa tiết trống đồng để web hiển thị đẹp và không có lỗi 404. Khi thay bằng ảnh tư liệu thật, chỉ cần **ghi đè đúng tên file**:

| Nhóm ảnh | Đường dẫn file | Tỷ lệ khuyên dùng | Kích thước đề xuất | Ghi chú |
| --- | --- | :---: | :---: | --- |
| Ảnh nền Hero | `assets/images/hero-banner.jpg` | **16:9** | 1600 × 900 px | Web tự phủ lớp gradient mờ giữ độ tương phản chữ |
| Ảnh chia sẻ MXH (Open Graph) | `assets/images/og-cover.jpg` | **1.91:1** (~16:9) | 1200 × 630 px | Hiện khi gửi link qua Zalo / Facebook / Messenger |
| Chân dung AI Đại úy | `assets/images/ai/dai-uy-nguyen-phan-hien-anh.png` | **1:1** | 512 × 512 px | Tự fallback về avatar SVG quân phục nếu xóa/lỗi ảnh |
| Biên niên lịch sử (09 mốc) | `assets/images/timeline/moc-01.jpg` … `moc-09.jpg` | **16:9** | 960 × 540 px | Dùng cho cả thẻ bên ngoài và modal chi tiết |
| Sách ảnh (06 chương) | `assets/images/book/chuong-01.jpg` … `chuong-06.jpg` | **4:3** | 960 × 720 px | Đặt ở trang trái trình đọc sách 6 chương |
| Thẻ chiến công (06 thẻ) | `assets/images/cards/chien-cong-01.jpg` … `chien-cong-06.jpg` | **3:4** | 720 × 960 px | Ảnh nền mờ mặt trước thẻ lật 3D |
| Thư viện trưng bày (06 khu) | `assets/images/gallery/khu-01.jpg` … `khu-06.jpg` | **4:3** | 960 × 720 px | Ảnh thật hiển thị trong lưới & Lightbox |

> **Mẹo kiểm thử nhanh:** Tại mục *Thư viện Hình ảnh Trưng bày (06 Khu vực)*, nhóm có thể bật công tắc **“Chế độ xem trước ảnh cục bộ”** để chọn thử ảnh từ máy tính trước khi chép chính thức vào `assets/images/gallery/`.

---

## 3. Bảo tàng Thực tế ảo VR 3D (`./vr.html`) & chuyển sang OpenVGAL

Dự án đã tích hợp sẵn **không gian Bảo tàng VR 3D (`vr.html`)** dựng bằng **Three.js qua CDN** (ghim phiên bản `0.170.0` bằng `importmap`, không cần `npm`/build), gồm:
- Sảnh kiến trúc `20 × 26 m` trần `6 m` với họa tiết **trống đồng Đông Sơn** trên sàn, bục lục giác **75 NĂM (1951 – 2026)**, **02 sách ảnh A3**, **04 lồng kính phần thưởng cao quý**, **06 khu trưng bày** dọc tường trái/phải và tường vinh danh hậu cảnh.
- Tự động nạp ảnh thật từ `./assets/images/gallery/khu-01.jpg` … `khu-06.jpg`, `./assets/images/book/`, `./assets/images/timeline/` và `./assets/images/cards/`. Khi thiếu ảnh, mỗi khung tự sinh `CanvasTexture` tiếng Việt sắc nét.
- Hỗ trợ xoay 360°, đi lại `W/A/S/D` hoặc phím mũi tên (máy tính), **Virtual Joystick** (điện thoại), chặn xuyên tường/bục, **Mini-map mặt bằng 2D**, **Tự động tham quan**, **Kính VR (chia đôi màn hình SBS)**, **Toàn màn hình**, **Nghe thuyết minh tiếng Việt** và nút **Hỏi AI Đại úy Nguyễn Phan Hiền Anh** dẫn thẳng sang câu hỏi của đúng khu.
- Tự động chuyển sang **chế độ tham quan trượt 2D (carousel)** nếu thiết bị không có WebGL hoặc mất kết nối CDN Three.js.

### Chuyển sang link OpenVGAL bên ngoài (nếu cần)
Mở file `js/data.js` và đổi biến `VR_DEFAULT_URL`:

```js
window.MUSEUM_CONFIG = {
  VR_DEFAULT_URL: './vr.html', // Hoặc dán link: 'https://ten-tai-khoan.github.io/bao-tang-vr/viewer.html'
  AI_DEFAULT_MODEL: 'gemini-2.5-flash',
  // ...
};
```

- Nút **“Cấu hình link VR 3D”** ở chân trang `index.html` vẫn cho phép dán link OpenVGAL thử nghiệm tạm vào `localStorage` và bấm **“Mặc định”** để quay lại `./vr.html`.

---

## 4. Cấu hình Nhân vật AI Đại úy Nguyễn Phan Hiền Anh

- **Mặc định (không cần API key):** Trả lời **tức thì** (~0.3 giây) bằng **Local Knowledge Engine** tiếng Việt không phân biệt dấu, bao phủ đầy đủ 09 mốc timeline, 06 chương sách ảnh, 09 tư liệu/chỉ đạo, 06 đại án, 04 phần thưởng cao quý, hướng dẫn VR 3D và giới thiệu Học viện CSND — kèm nút nhảy thẳng đến đúng phân khu liên quan.
- **Tùy chọn nâng cao (khi thuyết trình trực tiếp):** Bấm biểu tượng bánh răng **⚙** trên góc phải khung chat AI để dán Gemini API key và tùy chỉnh tên model (VD: `gemini-2.5-flash`). Khóa **chỉ lưu trong `localStorage` của trình duyệt người dùng**. **Tuyệt đối không commit API key vào mã nguồn public trên GitHub.**
- Hỗ trợ **đọc giọng tiếng Việt** (`speechSynthesis` kèm nút Nghe lại / Dừng đọc dưới từng tin nhắn) và **nhập câu hỏi bằng giọng nói** (`SpeechRecognition`, tự ẩn nếu trình duyệt không hỗ trợ).
- Có trang toàn màn hình riêng tại `./ai-huong-dan.html` dùng chung dữ liệu và lịch sử chat (`sessionStorage`).

---

## 5. Triển khai lên GitHub Pages

1. Tạo một repository mới trên GitHub (ví dụ: `bao-tang-75-nam-csdt`).
2. Đẩy toàn bộ các file dự án lên nhánh `main` (đảm bảo `index.html` và `.nojekyll` nằm ngay thư mục gốc của repo):
   ```bash
   git init
   git add .
   git commit -m "Deploy Bảo tàng Lịch sử 75 năm Văn phòng Cơ quan CSĐT"
   git branch -M main
   git remote add origin https://github.com/<username>/bao-tang-75-nam-csdt.git
   git push -u origin main
   ```
3. Trên GitHub, vào **Settings → Pages**:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` / `/ (root)` → bấm **Save**.
4. Chờ 1–2 phút và truy cập đường dẫn:
   - Trang chính: `https://<username>.github.io/bao-tang-75-nam-csdt/`
   - Bảo tàng VR 3D: `https://<username>.github.io/bao-tang-75-nam-csdt/vr.html`
   - Trang AI riêng: `https://<username>.github.io/bao-tang-75-nam-csdt/ai-huong-dan.html`

> **Lưu ý:** Khi chia sẻ link qua Zalo/Facebook, nếu muốn ảnh preview `og:image` hiển thị tuyệt đối trên mọi trình thu thập dữ liệu (crawler), bạn có thể đổi giá trị `content="./assets/images/og-cover.jpg"` trong `<meta property="og:image">` thành URL đầy đủ sau khi đã deploy: `https://<username>.github.io/<ten-repo>/assets/images/og-cover.jpg`.
