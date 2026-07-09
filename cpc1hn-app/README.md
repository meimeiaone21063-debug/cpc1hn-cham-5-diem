# CPC1HN — Chạm 5 Điểm

App quản lý quy trình chào hàng xuất khẩu 5 lượt / 8 tuần.

## Đặc điểm

- **Không cần đăng nhập** — ai có link đều mở được
- **Mỗi người dữ liệu riêng** — lưu trên trình duyệt máy đang dùng (localStorage), không thấy dữ liệu người khác
- **Backup/Khôi phục** — nút 💾 và 📂 ở góc trên phải để tải file .json về máy phòng khi đổi máy/xoá lịch sử
- **AI power** — phân tích khách, soạn pitch, đọc key trên flyer bằng Claude Sonnet 4.6

## Hướng dẫn deploy lên Netlify (không cần code)

Xem file **HUONG-DAN-DEPLOY.md** ở cùng thư mục — có kèm ảnh minh họa từng bước.

## Cấu hình cần có

Trên Netlify sau khi deploy, vào **Site settings → Environment variables** và thêm:

| Key | Value |
|-----|-------|
| `ANTHROPIC_API_KEY` | API key lấy từ https://console.anthropic.com |

Không có biến này, app sẽ báo lỗi khi bấm nút AI (các tính năng khác vẫn dùng được).

## Lưu ý về chi phí

Mỗi lần bấm "Phân tích AI", "Tạo kế hoạch", "Soạn lại pitch", "Đọc key trên ảnh" đều tính phí Anthropic API. Ước tính:

- Phân tích 1 khách: ~$0.02
- Tạo kế hoạch 5 lượt: ~$0.06
- Soạn lại 1 pitch: ~$0.02

Team 5 người, mỗi tháng 15 khách × ~$0.15/khách ≈ **~$2/tháng** — rất rẻ.

Netlify miễn phí: 100GB băng thông + 125k lượt gọi function/tháng — thừa cho vài chục người dùng.

## Chạy thử ở máy (tùy chọn, cần Node.js)

```bash
npm install
npm run dev
```

Mở http://localhost:5173. Muốn dùng AI ở local, tạo file `.env` chứa `ANTHROPIC_API_KEY=sk-ant-...` và cài Netlify CLI: `npm i -g netlify-cli`, rồi chạy `netlify dev` thay vì `npm run dev`.
