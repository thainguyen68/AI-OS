# AI-OS — Base Framework cho AI Coding Assistant

Bộ khung dùng chung cho nhiều dự án. Copy toàn bộ thư mục `AI-OS/` (và file `CLAUDE.md` ở gốc repo) vào một project bất kỳ để AI có đầy đủ ngữ cảnh làm việc nhất quán, không suy diễn sai, đúng convention riêng của project đó.

## Cấu trúc

```text
AI-OS/
├── 00_Core/            🔒 BASE — quy trình & nguyên tắc chung
├── 01_Tech_Knowledge/  🔒 BASE — kiến thức công nghệ, khung rỗng, chỉ tạo file khi xác nhận công nghệ được dùng
├── 02_AI_Skills/       🔒 BASE — kỹ năng làm việc của AI theo loại task
├── 03_Prompt_Library/  🔒 BASE — prompt mẫu tương ứng từng skill
├── 04_Checklists/      🔒 BASE — checklist đánh giá
├── 05_Templates/       🔒 BASE — mẫu tài liệu
└── Project/            🔄 FLEXIBLE — ngữ cảnh riêng của project này
```

## Cách dùng

1. Copy `CLAUDE.md` + toàn bộ `AI-OS/` vào gốc project cần áp dụng.
2. Mở Claude Code (hoặc AI coding assistant tương thích CLAUDE.md) trong project — `CLAUDE.md` sẽ tự được nạp và dẫn AI đọc đúng thứ tự.
3. Vì `AI-OS/Project/*.md` ban đầu còn trống (TODO), yêu cầu AI: **"đọc CLAUDE.md và khởi tạo AI-OS/Project cho project này"** — AI sẽ quét code thực tế và điền vào, đồng thời chỉ tạo file trong `01_Tech_Knowledge/` cho công nghệ THỰC SỰ phát hiện được (không tạo sẵn cho công nghệ chưa dùng).
4. Trong quá trình làm việc, `AI-OS/Project/*.md` và `01_Tech_Knowledge/*.md` sẽ được AI cập nhật dần. `00_Core` → `05_Templates` chỉ nên sửa khi bạn muốn thay đổi khung dùng chung cho MỌI project (sửa ở bản gốc này rồi copy lại vào từng project).

## Phạm vi hiện tại

`04_Checklists/` hiện có 8 file: `Code_Review.md` (chung), `Performance.md` (chung), `Database.md`/`REST_API.md`/`Security.md`/`Microservice.md` (backend/data), `Architecture.md` (chung, mọi kiểu kiến trúc), `Frontend.md` (frontend/UI). `02_AI_Skills/` (Generate/Review/Optimize/Debug/Explain) trung lập theo thiết kế — không gắn riêng backend hay frontend, chỉ khác nhau ở checklist được chọn theo `CLAUDE.md` §4. Đây chính là cách kit phục vụ "1 luồng chung cho mọi mô hình sản phẩm": Skill + Workflow giữ nguyên bất kể loại project, chỉ Checklist/Tech_Knowledge thay đổi theo domain thực tế.

Chưa có: checklist riêng cho mobile (iOS/Android/cross-platform) hay desktop app. Khi bốc kit vào một project thuộc mô hình đó và thấy cần, bổ sung checklist tương ứng vào bản gốc này theo đúng cách đã làm với `Frontend.md` — không tạo trước khi chưa có project cụ thể cần dùng (xem `00_Core/Knowledge_Management.md`).

## Đồng bộ ngược (tuỳ chọn)

Nếu cải tiến `00_Core`–`05_Templates` trong lúc làm 1 project cụ thể và muốn áp dụng cho các project khác, copy ngược file đó về bản gốc AI-OS này (`d:\Demo\AI\AI-OS`).
