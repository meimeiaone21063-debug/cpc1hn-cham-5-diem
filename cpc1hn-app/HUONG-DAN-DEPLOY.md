# HƯỚNG DẪN ĐẨY APP LÊN NETLIFY

Không cần biết code. Làm theo đúng thứ tự bên dưới, mất khoảng **20 phút** lần đầu.

---

## Chuẩn bị (5 phút)

Anh/chị cần 3 tài khoản, đều **miễn phí**:

1. **GitHub** — nơi lưu code: https://github.com/signup
2. **Netlify** — nơi chạy app: https://app.netlify.com/signup (đăng nhập bằng GitHub luôn cho tiện)
3. **Anthropic Console** — để lấy API key cho AI: https://console.anthropic.com (cần nạp tối thiểu $5 để dùng, sau đó tính theo lượt gọi)

---

## Bước 1: Lấy API key của Anthropic (2 phút)

1. Vào https://console.anthropic.com
2. Đăng ký / đăng nhập
3. Vào tab **Billing** → nạp $5 (hoặc tuỳ) bằng thẻ Visa
4. Vào tab **API Keys** → bấm **Create Key** → đặt tên "cpc1hn-cham5diem" → **Copy key** (bắt đầu bằng `sk-ant-...`)
5. **Lưu key này vào Notes/Zalo cá nhân** — chỉ hiện 1 lần, đóng đi là không xem lại được nữa

⚠️ **Tuyệt đối không gửi key này cho ai qua chat, mail, hay đưa lên internet.** Nếu lỡ lộ, quay lại Anthropic Console → xoá key cũ → tạo key mới.

---

## Bước 2: Đưa code lên GitHub (5 phút)

1. Tải file **cpc1hn-app.zip** từ tin nhắn này về máy, **giải nén** ra thư mục `cpc1hn-app`
2. Vào https://github.com/new → điền:
   - Repository name: `cpc1hn-cham-5-diem`
   - Chọn **Private** (không cho người ngoài xem)
   - Bấm **Create repository**
3. Ở trang mới, thấy hướng dẫn *"…or push an existing repository"* — **kệ nó**, kéo xuống dưới cùng bấm nút **uploading an existing file** (chữ xanh)
4. Kéo thả **toàn bộ nội dung** trong thư mục `cpc1hn-app` (chọn hết bằng Ctrl+A rồi kéo) vào ô upload
   - ⚠️ Kéo các **file/thư mục con** vào, không phải kéo cả thư mục `cpc1hn-app` bên ngoài
   - Phải thấy các file: `package.json`, `index.html`, `netlify.toml`, thư mục `src`, thư mục `netlify`…
5. Kéo xuống cuối trang → bấm **Commit changes**

---

## Bước 3: Kết nối Netlify với GitHub (5 phút)

1. Vào https://app.netlify.com → bấm **Add new site** → **Import an existing project**
2. Chọn **Deploy with GitHub** → cho phép Netlify truy cập → chọn repo `cpc1hn-cham-5-diem` vừa tạo
3. Trang cấu hình build hiện ra — **để nguyên hết**, chỉ bấm **Deploy site**
4. Chờ 2-3 phút, Netlify sẽ build xong và hiện link app dạng `https://xyz-abc-123.netlify.app`

---

## Bước 4: Cấu hình API key trên Netlify (2 phút) ⚠️ QUAN TRỌNG

Nếu bỏ bước này, app sẽ mở được nhưng nút AI sẽ báo lỗi.

1. Trên trang Netlify của site vừa tạo, vào **Site configuration** (menu bên trái) → **Environment variables**
2. Bấm **Add a variable** → **Add a single variable**:
   - **Key**: `ANTHROPIC_API_KEY`  (viết hoa hết, đúng chính tả)
   - **Values**: dán key `sk-ant-...` đã copy ở Bước 1
   - Scopes: để mặc định (All)
   - Bấm **Create variable**
3. Vào tab **Deploys** (menu trên cùng) → bấm **Trigger deploy** → **Deploy site** để app tự build lại và nhận key

---

## Bước 5: Đổi tên link cho dễ nhớ (1 phút, tuỳ chọn)

1. **Site configuration** → **General** → **Change site name**
2. Đổi thành ví dụ `cpc1hn-cham5diem` → link sẽ thành `https://cpc1hn-cham5diem.netlify.app`
3. Share link này cho team

---

## ✅ Xong! Kiểm tra

1. Mở link app trên Chrome
2. Vào tab **Thêm khách** → nhập khách bất kỳ → bấm **Phân tích AI**
3. Chờ vài giây → thấy kết quả phân tích = **thành công**
4. Nếu báo lỗi "ANTHROPIC_API_KEY chưa được cấu hình" → quay lại **Bước 4**

---

## Cập nhật code sau này

Khi Claude cập nhật code mới, làm 3 bước:
1. Tải file .jsx mới về
2. Vào GitHub repo → mở file `src/App.jsx` → bấm icon 🖉 (Edit) → dán code mới → Commit
3. Netlify tự phát hiện và build lại trong 2 phút — không cần làm gì thêm

---

## Nhắc lại về dữ liệu

- Mỗi người dùng app **trên trình duyệt riêng của mình** — không thấy dữ liệu người khác, không cần đăng nhập
- Dữ liệu chỉ ở máy đó — **đổi máy hoặc xoá lịch sử Chrome là mất**
- Chống mất bằng cách bấm nút **💾 Backup** ở góc phải header **mỗi cuối tuần** → tải file .json về máy/Drive
- Muốn khôi phục hoặc mang sang máy khác: bấm **📂 Khôi phục** → chọn file .json đã backup

---

## Có vấn đề?

Chụp màn hình lỗi + mô tả bước đang làm, gửi cho tôi (Claude) trong cuộc trò chuyện này.
