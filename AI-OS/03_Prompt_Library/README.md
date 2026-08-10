# 03_Prompt_Library (BASE)

Prompt mẫu dựng sẵn (Role/Context/Task/Constraints/Output format — xem `00_Core/Prompt_Engineering.md`), dùng khi cần một prompt rõ ràng thay vì mô tả tự do.

| File | Ứng với skill |
|---|---|
| `Generate.md` | `02_AI_Skills/Generate_Code.md` |
| `Review.md` | `02_AI_Skills/Review_Code.md` — cũng dùng lại cho `Database_Review.md`, `Performance_Review.md`, `Security_Review.md` (chỉ đổi checklist tham chiếu trong prompt sang Database/Performance/Security) |
| `Optimize.md` | `02_AI_Skills/Optimize_Code.md` |
| `Debug.md` | `02_AI_Skills/Debug.md` |
| `Explain.md` | `02_AI_Skills/Explain.md` |
| `Architecture.md` | `02_AI_Skills/Architecture_Review.md` |
| `Interview.md` | `02_AI_Skills/Interview.md` |

Chỉ 7 mẫu cho 13 skill là chủ ý — không tạo thêm mẫu riêng cho 3 skill review chuyên biệt (tránh trùng lặp với `Review.md`) hay cho `Docs_Drift_Check.md`/`Framework_Audit.md`/`Multi_App_Bootstrap.md` (chạy script/đọc lại file/setup kiến trúc, không cần mẫu prompt) — xem `00_Core/Knowledge_Management.md`.

🔒 Chỉ mở rộng, không sửa khi đang làm task riêng của 1 project.
