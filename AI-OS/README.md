# AI-OS — Base Framework cho AI Coding Assistant

Bộ khung dùng chung cho nhiều dự án. Copy toàn bộ thư mục `AI-OS/` (và file `CLAUDE.md` ở gốc repo) vào một project bất kỳ để AI có đầy đủ ngữ cảnh làm việc nhất quán, không suy diễn sai, đúng convention riêng của project đó.

> Nếu một hệ thống có từ **hai app/repo** cùng dùng business rule hoặc API contract, đừng copy độc lập rồi tự đồng bộ bằng tay. Dùng [Multi_App_Bootstrap.md](02_AI_Skills/Multi_App_Bootstrap.md): Core/submodule giữ tài liệu Shared, còn mỗi app chỉ giữ context Local.

## Cấu trúc

```text
AI-OS/
├── 00_Core/            🔒 BASE — quy trình & nguyên tắc chung
├── 01_Tech_Knowledge/  ◐ BASE khung (`README.md`, `_Template.md`) + 🔄 ghi chú `<Tech>.md` Local của từng app/project
├── 02_AI_Skills/       🔒 BASE — kỹ năng làm việc của AI theo loại task
├── 03_Prompt_Library/  🔒 BASE — prompt mẫu tương ứng từng skill
├── 04_Checklists/      🔒 BASE — checklist đánh giá
├── 05_Templates/       🔒 BASE — mẫu tài liệu
├── 06_Tooling/         🔒 BASE — script tự động phát hiện tài liệu bị trôi (check_citations.js)
└── Project/            🔄 FLEXIBLE — ngữ cảnh riêng của project này
```

## Cách dùng

1. Copy `CLAUDE.md` + toàn bộ `AI-OS/` vào gốc project cần áp dụng.
2. Mở Claude Code (hoặc AI coding assistant tương thích CLAUDE.md) trong project — `CLAUDE.md` sẽ tự được nạp và dẫn AI đọc đúng thứ tự.
3. Vì `AI-OS/Project/*.md` ban đầu còn trống (TODO), yêu cầu AI: **"đọc CLAUDE.md và khởi tạo AI-OS/Project cho project này"** — AI sẽ quét code thực tế và điền vào, đồng thời chỉ tạo file trong `01_Tech_Knowledge/` cho công nghệ THỰC SỰ phát hiện được (không tạo sẵn cho công nghệ chưa dùng).
4. Không cần cài gì thêm để chống trôi citation `file:line` — AI tự chạy `AI-OS/06_Tooling/check_citations.js --files <file vừa sửa>` ngay sau mỗi lần sửa source, như 1 bước Docs bình thường trong `AI_Workflow.md` (không cần git). Giới hạn: chỉ bắt được drift do AI gây ra — người/tool khác sửa code ngoài AI thì cần tự chạy `check_citations.js` (không tham số) định kỳ, xem `06_Tooling/README.md`.
5. Trong quá trình làm việc, `AI-OS/Project/*.md` và `01_Tech_Knowledge/<Tech>.md` sẽ được AI cập nhật dần. BASE là `00_Core`, `02_AI_Skills`–`06_Tooling`, cùng `01_Tech_Knowledge/README.md` + `_Template.md`; chỉ sửa ở repo AI-OS gốc qua branch + Pull Request khi thay đổi đủ phổ quát. Không copy tay cùng lượt sang các project: Core/app nào cần nhận bản mới thì tạo PR cập nhật riêng theo `02_AI_Skills/Multi_App_Bootstrap.md`.
6. `Business.md`/`Architecture.md` phình to theo thời gian (nhiều rule/component) có thể được đề xuất tách sang `Project/Domain/<Tên>.md`/`Project/Architecture/<Tên>.md` — dựa trên ranh giới nghiệp vụ, coupling và tần suất thay đổi độc lập của domain/component đó, không chỉ đếm dòng (~300 dòng chỉ là tín hiệu nhắc rà lại, xem `CLAUDE.md` §5) — giữ 2 file gốc nhỏ, đóng vai trò mục lục. Khi nhiều nguồn (`Business.md`, `Coding_Convention.md`, `Architecture.md`, kiến thức chung...) mâu thuẫn nhau, AI biết tin ai trước theo đúng thứ tự ở `CLAUDE.md` §2. Sau phiên sửa nhiều rule vào BASE, dùng skill `02_AI_Skills/Framework_Audit.md` để rà lại tính nhất quán.

## Phạm vi hiện tại

`04_Checklists/` hiện có 8 file: `Code_Review.md` (chung), `Performance.md` (chung), `Database.md`/`REST_API.md`/`Security.md`/`Microservice.md` (backend/data), `Architecture.md` (chung, mọi kiểu kiến trúc), `Frontend.md` (frontend/UI). `02_AI_Skills/` (Generate/Review/Optimize/Debug/Explain) trung lập theo thiết kế — không gắn riêng backend hay frontend, chỉ khác nhau ở checklist được chọn theo `CLAUDE.md` §4. Đây chính là cách kit phục vụ "1 luồng chung cho mọi mô hình sản phẩm": Skill + Workflow giữ nguyên bất kể loại project, chỉ Checklist/Tech_Knowledge thay đổi theo domain thực tế.

Chưa có: checklist riêng cho mobile (iOS/Android/cross-platform) hay desktop app — đây là phần **mở rộng thêm** ngoài baseline hiện tại. Khi bốc kit vào một project thuộc mô hình đó và thấy cần, bổ sung checklist tương ứng vào bản gốc này, và ghi lại quyết định + lý do vào `Decision_Log.md` của project đó — không tạo trước khi chưa có project cụ thể cần dùng (xem `00_Core/Knowledge_Management.md`).

## Đồng bộ ngược (tuỳ chọn)

Nếu phát hiện cải tiến có thể đúng cho mọi project, đề xuất AI-OS maintainer; khi được người có thẩm quyền đồng ý, tạo branch + Pull Request vào repo AI-OS gốc. Không tự copy ngược từ project và không tự phát tán sang project khác.
