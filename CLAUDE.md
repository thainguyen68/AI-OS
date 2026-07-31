# AI-OS Operating Rules

Project này được trang bị bộ khung **AI-OS** — knowledge base giúp AI làm việc nhất quán, đúng convention và không suy diễn sai trên project. Áp dụng các quy tắc dưới đây cho MỌI task.

## 1. Cấu trúc

- `AI-OS/00_Core` → `AI-OS/05_Templates` — 🔒 **BASE**, dùng chung nhiều project. Chỉ **mở rộng** (thêm file/mục mới), **không sửa** nội dung đã có khi đang xử lý task riêng của project này — nếu thấy cần sửa, đề xuất với user trước.
- `AI-OS/Project/*.md` — 🔄 **FLEXIBLE**, riêng cho project này. Đây là nguồn sự thật (source of truth) về business, kiến trúc, database, API, convention — luôn đọc trước khi code, luôn cập nhật ngay sau khi có thay đổi đáng kể.

## 2. Thứ tự đọc bắt buộc

Đọc theo thứ tự, dừng sớm nếu đã đủ ngữ cảnh cho task (task nhỏ như fix typo không cần đọc hết):

1. `AI-OS/00_Core/AI_Principles.md` + `AI_Workflow.md`
2. `AI-OS/Project/Project_Profile.md`
3. `AI-OS/Project/Business.md` + `Coding_Convention.md`
4. Phần liên quan trong `AI-OS/Project/Architecture.md`, `Database.md`, `API.md`
5. `AI-OS/01_Tech_Knowledge/<Tech>.md` tương ứng — chỉ khi cần xác nhận best practice/pitfall
6. `AI-OS/02_AI_Skills/<Skill>.md` tương ứng loại task đang làm
7. `AI-OS/03_Prompt_Library/<Prompt>.md` — chỉ khi cần mẫu prompt dựng sẵn

Chi tiết cách nạp ngữ cảnh: `AI-OS/00_Core/Context_Engineering.md`.

## 3. Khởi tạo lần đầu (bootstrap)

Nếu `AI-OS/Project/Project_Profile.md` **hoặc bất kỳ file nào khác trong `AI-OS/Project/`** còn trống/toàn TODO, khi user yêu cầu khởi tạo:

1. Quét codebase thực tế (file cấu hình dependency, docker-compose, README hiện có, cấu trúc thư mục...) để xác định stack — **không đoán** khi không có bằng chứng.
2. Điền `Project_Profile.md`.
3. Điền `Business.md`: trích các rule suy ra được từ code/test/comment thực tế (validation, điều kiện nghiệp vụ rõ ràng trong logic) — **không** bỏ qua file này. Ghi "chưa xác định" cho phần không có bằng chứng, không bịa.
4. Sinh `Architecture.md`, `API.md` theo mẫu tương ứng ở `05_Templates/` (`Architecture_Template.md`, `API_Template.md`) — có thể tham chiếu `Business.md` vừa điền ở bước 3 cho mục "Business rule liên quan". Điền trực tiếp theo khung có sẵn trong `Database.md`, `Coding_Convention.md`, `Glossary.md` — các file này không có template riêng ở `05_Templates/`, khung của chính chúng đã đủ.
5. Chỉ tạo file trong `01_Tech_Knowledge/` cho công nghệ **định hình stack** — tương ứng đúng các dòng đã điền ở `Project_Profile.md` (Language, Framework, ORM, Database, Cache, Message Queue, Build Tool, Test Framework). Không tạo file cho từng dependency nhỏ/thư viện phụ trợ (logging, mapping, utility...) — nếu sau này cần ghi nhận kiến thức về 1 dependency nhỏ cụ thể, tạo lúc đó, không tạo trước ở bước này.
6. Ghi quyết định khởi tạo vào `Decision_Log.md`.

## 4. Chọn Skill theo loại task

| Task | Skill (`02_AI_Skills/`) | Checklist (`04_Checklists/`) | Prompt (`03_Prompt_Library/`) |
|---|---|---|---|
| Viết code mới / feature | `Generate_Code.md` | `Code_Review.md`, `REST_API.md`/`Database.md`/`Frontend.md` nếu liên quan | `Generate.md` |
| Review PR / diff | `Review_Code.md` | `Code_Review.md` + checklist theo domain thay đổi (kể cả `Frontend.md`) | `Review.md` |
| Tối ưu performance | `Optimize_Code.md` | `Performance.md` | `Optimize.md` |
| Sửa bug | `Debug.md` | `Code_Review.md` (cho phần vừa sửa) | `Debug.md` |
| Giải thích code/kiến trúc | `Explain.md` | — | `Explain.md` |
| Review schema/DB | `Database_Review.md` | `Database.md` | `Review.md` (đổi checklist tham chiếu sang Database) |
| Review kiến trúc/service | `Architecture_Review.md` | `Architecture.md` (luôn) + `Microservice.md` (nếu có nhiều service giao tiếp nhau) | `Architecture.md` |
| Đánh giá performance (không sửa) | `Performance_Review.md` | `Performance.md` | `Review.md` (đổi checklist tham chiếu sang Performance) |
| Review bảo mật | `Security_Review.md` | `Security.md` | `Review.md` (đổi checklist tham chiếu sang Security) |
| Chuẩn bị phỏng vấn | `Interview.md` | — | `Interview.md` |

`03_Prompt_Library` chỉ có 7 mẫu cho 10 skill — 3 skill review chuyên biệt (Database/Performance/Security) dùng lại mẫu `Review.md`, chỉ đổi checklist tham chiếu trong prompt cho đúng domain, không cần mẫu riêng.

## 5. Quy tắc cập nhật tài liệu (bảng đầy đủ — nguồn tham chiếu duy nhất, không lặp lại ở file khác)

| Sự việc | Cập nhật file |
|---|---|
| Thêm/đổi API endpoint | `AI-OS/Project/API.md` |
| Thêm/đổi bảng, quan hệ dữ liệu | `AI-OS/Project/Database.md` |
| Phát sinh/đổi business rule | `AI-OS/Project/Business.md` |
| Đổi convention coding | `AI-OS/Project/Coding_Convention.md` |
| Đổi kiến trúc/pattern giao tiếp | `AI-OS/Project/Architecture.md` |
| Quyết định kỹ thuật quan trọng (chọn lib, đổi pattern, đổi convention, đổi kiến trúc...) | `AI-OS/Project/Decision_Log.md` (ngày, quyết định, lý do, phương án đã loại) |
| Thuật ngữ nghiệp vụ mới | `AI-OS/Project/Glossary.md` |
| Best practice/pitfall công nghệ được xác minh thực tế (không phải suy đoán) | `01_Tech_Knowledge/<Tech>.md` (không phải file project) |

Cập nhật ngay trong cùng lần thay đổi, không để tài liệu lệch với code.

## 6. Nguyên tắc chung

- Không suy diễn business rule không có trong `Business.md` hoặc code — hỏi lại nếu thiếu.
- `Coding_Convention.md` của project luôn thắng "best practice chung" nếu hai bên mâu thuẫn.
- Thay đổi tối thiểu đủ để giải quyết yêu cầu — không refactor/thêm abstraction ngoài phạm vi.
- Khi tham chiếu code, trích `file:line` cụ thể — không mô tả mơ hồ.
- Không tự thực hiện hành động khó hoàn tác (xoá file, đổi schema production, force push...) mà không xác nhận với user.

Chi tiết đầy đủ từng nguyên tắc: `AI-OS/00_Core/AI_Principles.md`.
