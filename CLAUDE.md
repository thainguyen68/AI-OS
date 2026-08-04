# AI-OS Operating Rules

Project này được trang bị bộ khung **AI-OS** — knowledge base giúp AI làm việc nhất quán, đúng convention và không suy diễn sai trên project. Áp dụng các quy tắc dưới đây cho MỌI task.

## 1. Cấu trúc

- `AI-OS/00_Core` → `AI-OS/06_Tooling` — 🔒 **BASE**, dùng chung nhiều project. Chỉ **mở rộng** (thêm file/mục mới), **không sửa** nội dung đã có khi đang xử lý task riêng của project này — nếu thấy cần sửa, đề xuất với user trước.
- `AI-OS/Project/*.md` — 🔄 **FLEXIBLE**, riêng cho project này. Đây là nguồn sự thật (source of truth) về business, kiến trúc, database, API, convention — luôn đọc trước khi code, luôn cập nhật ngay sau khi có thay đổi đáng kể.
- `AI-OS/Project/Domain/<TênDomain>.md` — 🔄 **FLEXIBLE**, tuỳ chọn. Chỉ xuất hiện khi `Business.md` đã được tách theo domain (xem §5) — không tạo sẵn khi chưa cần.
- `AI-OS/Project/Architecture/<TênComponent>.md` — 🔄 **FLEXIBLE**, tuỳ chọn. Chỉ xuất hiện khi `Architecture.md` đã được tách theo component (xem §5) — không tạo sẵn khi chưa cần.

## 2. Thứ tự đọc bắt buộc

Đọc theo thứ tự, dừng sớm nếu đã đủ ngữ cảnh cho task (task nhỏ như fix typo không cần đọc hết):

1. `AI-OS/00_Core/AI_Principles.md` + `AI_Workflow.md`
2. `AI-OS/Project/Project_Profile.md`
3. `AI-OS/Project/Business.md` + `Coding_Convention.md` — nếu task liên quan 1 domain đã tách riêng, đọc thêm đúng `AI-OS/Project/Domain/<Domain>.md` tương ứng (không đọc hết mọi file trong `Domain/` nếu không liên quan)
4. Phần liên quan trong `AI-OS/Project/Architecture.md`, `Database.md`, `API.md` — nếu task liên quan 1 component đã tách riêng, đọc thêm đúng `AI-OS/Project/Architecture/<Component>.md` tương ứng (không đọc hết mọi file trong `Architecture/` nếu không liên quan)
5. `AI-OS/01_Tech_Knowledge/<Tech>.md` tương ứng — chỉ khi cần xác nhận best practice/pitfall
6. `AI-OS/02_AI_Skills/<Skill>.md` tương ứng loại task đang làm
7. `AI-OS/03_Prompt_Library/<Prompt>.md` — chỉ khi cần mẫu prompt dựng sẵn

**Khi các nguồn xung đột nhau, thứ tự tin theo** (khác với thứ tự đọc ở trên):

`Yêu cầu hiện tại của user` > `Business.md`/`Domain/*.md` > `Coding_Convention.md` > `Architecture.md`/`Architecture/*.md` > `01_Tech_Knowledge/*.md` > kiến thức chung của AI (chưa xác minh với project này).

- Yêu cầu hiện tại của user thường thắng cho **cách làm** task đó — **trừ khi nó mâu thuẫn trực tiếp** với `Business.md`/`Domain/*.md` (không chỉ thiếu chi tiết): lúc đó KHÔNG tự chọn bên thắng, dừng lại và hỏi theo bước Clarify Requirement (`AI_Workflow.md`) — thứ tự ưu tiên không thay cho bước đó.
- Các bậc còn lại dùng khi: (a) user không nói rõ, cần biết theo tài liệu nào; hoặc (b) 2 tài liệu tự mâu thuẫn nhau.
- `Database.md`/`API.md` dùng cùng bậc với `Architecture.md` (cùng là tài liệu kỹ thuật/kiến trúc). `Project_Profile.md` là dữ kiện khách quan (stack thật đã xác nhận), không phải rule nên hiếm khi xung đột — nếu lệch với 1 tài liệu khác, tin theo bằng chứng đọc trực tiếp từ code hiện tại. `Decision_Log.md` không phải 1 bậc riêng trong chuỗi trên — dùng làm trọng tài khi 2 tài liệu ở các bậc trên tự mâu thuẫn (ghi lại quyết định gần nhất, lý do). `Glossary.md` chỉ là định nghĩa thuật ngữ, không phải nguồn rule.

Chi tiết cách nạp ngữ cảnh: `AI-OS/00_Core/Context_Engineering.md`.

## 3. Khởi tạo lần đầu (bootstrap)

Nếu `AI-OS/Project/Project_Profile.md` **hoặc bất kỳ file nào khác trong `AI-OS/Project/`** còn trống/toàn TODO, khi user yêu cầu khởi tạo:

1. Quét codebase thực tế (file cấu hình dependency, docker-compose, README hiện có, cấu trúc thư mục...) để xác định stack — **không đoán** khi không có bằng chứng.
2. Điền `Project_Profile.md`.
3. Điền `Business.md`: trích các rule suy ra được từ code/test/comment thực tế (validation, điều kiện nghiệp vụ rõ ràng trong logic) — **không** bỏ qua file này. Ghi "chưa xác định" cho phần không có bằng chứng, không bịa. Nếu ngay từ đầu đã thấy nhiều domain độc lập rõ ràng (VD: Invoice, Payment, Inventory), áp dụng luôn quy tắc tách domain ở §5 khi điền.
4. Sinh `Architecture.md`, `API.md` theo mẫu tương ứng ở `05_Templates/` (`Architecture_Template.md`, `API_Template.md`) — riêng `API_Template.md` có mục "Business rule liên quan", có thể tham chiếu `Business.md` vừa điền ở bước 3 cho mục đó (`Architecture_Template.md` không có mục này). Nếu ngay từ đầu đã thấy nhiều component/service độc lập rõ ràng, áp dụng luôn quy tắc tách component ở §5 khi điền. Điền trực tiếp theo khung có sẵn trong `Database.md`, `Coding_Convention.md`, `Glossary.md` — các file này không có template riêng ở `05_Templates/`, khung của chính chúng đã đủ.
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
| Vừa sửa xong 1 file source (luôn làm, mỗi lần) | `Docs_Drift_Check.md` | — (dùng `06_Tooling/check_citations.js --files`) | — |
| Vừa sửa nhiều rule trong BASE, hoặc user yêu cầu kiểm tra toàn bộ AI-OS | `Framework_Audit.md` | — | — |

`03_Prompt_Library` chỉ có 7 mẫu cho 12 skill — 3 skill review chuyên biệt (Database/Performance/Security) dùng lại mẫu `Review.md`, chỉ đổi checklist tham chiếu trong prompt cho đúng domain; `Docs_Drift_Check.md`/`Framework_Audit.md` là việc chạy script/đọc lại file, không cần mẫu prompt riêng.

## 5. Quy tắc cập nhật tài liệu (bảng đầy đủ — nguồn tham chiếu duy nhất, không lặp lại ở file khác)

| Sự việc | Cập nhật file |
|---|---|
| Thêm/đổi API endpoint | `AI-OS/Project/API.md` |
| Thêm/đổi bảng, quan hệ dữ liệu | `AI-OS/Project/Database.md` |
| Phát sinh/đổi business rule | `AI-OS/Project/Business.md` (rule chung/toàn cục) hoặc `AI-OS/Project/Domain/<Domain>.md` (rule riêng 1 domain, nếu đã tách). **Mỗi lần sửa** (bootstrap hoặc về sau) — tách 1 domain ra `Domain/<TênDomain>.md` (theo `05_Templates/Domain_Template.md`) khi domain đó có **ranh giới nghiệp vụ rõ** (không cắt ngang 1 luồng/API đang gắn liền với domain khác), **coupling thấp** với phần còn lại (đọc riêng không phải nhảy qua lại), và **thường thay đổi độc lập** (sửa domain này không kéo theo phải đọc/sửa domain khác) — không chỉ vì đủ dài. `Business.md` vượt khoảng 300 dòng chỉ là **tín hiệu nhắc rà lại** theo 3 tiêu chí trên, không tự tách chỉ vì đủ dòng: nếu nội dung vẫn thuộc về 1 domain/API duy nhất (chưa có ranh giới độc lập), giữ nguyên 1 file — có thể rút ngắn từng rule dài (`Framework_Audit.md` #5a) thay vì chia file — không tạo sẵn khi domain còn nhỏ, không để dồn lại chờ đợt audit riêng |
| Đổi convention coding | `AI-OS/Project/Coding_Convention.md` |
| Đổi kiến trúc/pattern giao tiếp | `AI-OS/Project/Architecture.md` (tổng quan/toàn cục) hoặc `AI-OS/Project/Architecture/<Component>.md` (chi tiết riêng 1 component, nếu đã tách). **Mỗi lần sửa** (bootstrap hoặc về sau) — tách 1 component ra `Architecture/<TênComponent>.md` (theo `05_Templates/Architecture_Component_Template.md`) khi component đó có **ranh giới rõ** (own module/service, không cắt ngang luồng đang gắn liền với component khác), **coupling thấp** (đọc riêng không phải nhảy qua lại nhiều), và **thường thay đổi độc lập** với phần còn lại — không chỉ vì đủ dài — giữ `Architecture.md` làm tổng quan + sơ đồ + link. `Architecture.md` vượt khoảng 300 dòng chỉ là **tín hiệu nhắc rà lại** theo 3 tiêu chí trên, không tự tách chỉ vì đủ dòng — không tạo sẵn khi component còn nhỏ |
| Quyết định kỹ thuật quan trọng (chọn lib, đổi pattern, đổi convention, đổi kiến trúc...) | `AI-OS/Project/Decision_Log.md` (ngày, quyết định, lý do, phương án đã loại) |
| Thuật ngữ nghiệp vụ mới | `AI-OS/Project/Glossary.md` |
| Best practice/pitfall công nghệ được xác minh thực tế (không phải suy đoán) | `01_Tech_Knowledge/<Tech>.md` (không phải file project) |

Cập nhật ngay trong cùng lần thay đổi, không để tài liệu lệch với code.

**Cơ chế này dựa vào honor-system, không có gì tự động ép buộc** — citation `file:line` trong `Business.md`/`Domain/*.md`/`Architecture/*.md`/`Decision_Log.md` đặc biệt dễ lệch khi source file bị sửa sau đó (thêm dòng phía trên làm lệch hết số dòng bên dưới). **Ngay sau khi sửa xong 1 file source, tự chạy** `node AI-OS/06_Tooling/check_citations.js --files <file vừa sửa>` — bước này thuộc quy trình Docs bình thường (`00_Core/AI_Workflow.md` bước 8), không phải việc "nhớ làm định kỳ", vì honor-system kiểu đó chính là nguyên nhân gây lệch ban đầu. Không cần git, không cần commit gì — chỉ so hash nội dung. Xem quy trình đầy đủ ở `02_AI_Skills/Docs_Drift_Check.md`. Script chỉ **báo động**, không tự viết lại nội dung rule — phần đó vẫn luôn cần AI/người.

## 6. Nguyên tắc chung

- Không suy diễn business rule không có trong `Business.md`, `Domain/*.md` hoặc code — hỏi lại nếu thiếu.
- Khi các nguồn xung đột nhau, theo đúng thứ tự ưu tiên ở §2 (không phải chỉ riêng convention).
- Thay đổi tối thiểu đủ để giải quyết yêu cầu — không refactor/thêm abstraction ngoài phạm vi.
- Khi tham chiếu code, trích `file:line` cụ thể — không mô tả mơ hồ. Với khẳng định quan trọng, gắn mức tin cậy Cao/Trung bình/Thấp theo `AI_Principles.md` #6 — không dùng số `%` tự bịa.
- Không tự thực hiện hành động khó hoàn tác (xoá file, đổi schema production...) mà không xác nhận với user. Riêng **git** (commit/push/reset/merge...): AI không tự chạy dưới bất kỳ hình thức nào, kể cả đã xác nhận — luôn là hành động do user tự thực hiện.

Chi tiết đầy đủ từng nguyên tắc: `AI-OS/00_Core/AI_Principles.md`.
