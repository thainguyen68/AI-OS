# 04_Checklists (BASE)

Checklist đánh giá dùng trong bước Analyze/Review của `00_Core/AI_Workflow.md` và trong các skill ở `02_AI_Skills/`.

| File | Phạm vi |
|---|---|
| `Code_Review.md` | Correctness, convention, phạm vi thay đổi, an toàn thay đổi (breaking change + test), tài liệu — dùng cho mọi review |
| `Database.md` | Schema design, migration, query & index, an toàn dữ liệu |
| `Performance.md` | Index, Cache, Batch, N+1, Lazy Loading, Execution Plan |
| `Security.md` | OWASP Top 10 (2021) |
| `REST_API.md` | Thiết kế endpoint, contract, bảo mật/hiệu năng API, tài liệu (cập nhật `API.md`) |
| `Architecture.md` | Phân tách trách nhiệm, coupling, khả năng mở rộng, trade-off khi đổi kiến trúc — áp dụng mọi kiến trúc |
| `Microservice.md` | Ranh giới service, giao tiếp, dữ liệu, vận hành — bổ sung cho `Architecture.md` khi có nhiều service |
| `Frontend.md` | Component, state management, trạng thái dữ liệu (loading/error/empty, đồng bộ validate client-server), accessibility, UI consistency, performance frontend |

🔒 Chỉ mở rộng, không sửa khi đang làm task riêng của 1 project.
