# 02_AI_Skills (BASE)

Kỹ năng làm việc của AI theo loại task. Mỗi file: khi dùng, input cần, quy trình, checklist liên quan, output mong đợi.

| File | Dùng khi |
|---|---|
| `Generate_Code.md` | Viết code/feature/endpoint mới |
| `Review_Code.md` | Review PR/diff trước khi merge |
| `Optimize_Code.md` | Cải thiện performance/chất lượng code đã đúng |
| `Debug.md` | Tìm và sửa lỗi |
| `Explain.md` | Giải thích code/luồng xử lý/kiến trúc |
| `Database_Review.md` | Đánh giá schema/migration/query mới |
| `Architecture_Review.md` | Đánh giá thay đổi kiến trúc/service |
| `Performance_Review.md` | Đánh giá hiệu năng (không trực tiếp sửa) |
| `Security_Review.md` | Đánh giá bảo mật |
| `Interview.md` | Chuẩn bị phỏng vấn kỹ thuật |
| `Docs_Drift_Check.md` | Kiểm tra citation `file:line` trong `Project/*.md` có bị lệch so với code không (dùng `06_Tooling/check_citations.js`) |
| `Framework_Audit.md` | Rà nhất quán nội bộ giữa các file BASE (tham chiếu chéo, trùng lặp, rule chốt bằng lời chưa viết lại) và kiểm tra mốc BASE Core/app đang nhận — sau phiên sửa nhiều rule hoặc khi user yêu cầu kiểm tra toàn bộ |
| `Multi_App_Bootstrap.md` | Setup AI-OS cho hệ nhiều app riêng repo (BE/FE/Mobile...) chia sẻ business/database/API contract, dùng git submodule — 1 lần khi bắt đầu, không phải bootstrap 1-project thường |

Bảng ánh xạ đầy đủ Skill ↔ Checklist ↔ Prompt: xem `CLAUDE.md` §4 (mục "Chọn Skill theo loại task") ở gốc project.

🔒 Chỉ mở rộng, không sửa khi đang làm task riêng của 1 project.
