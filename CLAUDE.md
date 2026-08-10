# AI-OS Operating Rules

Project này được trang bị bộ khung **AI-OS** — knowledge base giúp AI làm việc nhất quán, đúng convention và không suy diễn sai trên project. Áp dụng các quy tắc dưới đây cho MỌI task.

## 1. Cấu trúc

- `AI-OS/00_Core`, `02_AI_Skills`–`06_Tooling`, cùng `AI-OS/01_Tech_Knowledge/README.md` + `_Template.md` — 🔒 **BASE**, dùng chung nhiều project. Chỉ **mở rộng** (thêm file/mục mới), **không sửa** nội dung đã có khi đang xử lý task riêng của project này — nếu thấy cần sửa, đề xuất với user trước.
- `AI-OS/01_Tech_Knowledge/<Tech>.md` — 🔄 **FLEXIBLE**, ghi chú công nghệ đã xác minh của **project/app hiện tại**. Không tự coi là kiến thức phổ quát hay copy sang app khác.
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
8. `AI-OS/04_Checklists/<Checklist>.md` tương ứng (xem bảng §4) — dùng để tự kiểm tra trước khi báo hoàn thành task, không phải đọc trước khi bắt đầu.

⚠️ Thứ tự trên giả định setup 1-app. Nếu project dùng pattern nhiều app (`.ai-os-core/` tồn tại ở gốc project — xem `02_AI_Skills/Multi_App_Bootstrap.md`): BASE/skill/checklist/template/tooling đọc từ `.ai-os-core/AI-OS/` (trừ từng `<Tech>.md` là Local); `Business.md`/`Domain/**`/`Database.md`/`API.md`/`Glossary.md` và `Decision_Log.md` cho quyết định **dùng chung cả hệ thống** đọc từ `.ai-os-core/AI-OS/Project/`. `Project_Profile.md`, `Architecture.md`/`Architecture/**`, `Coding_Convention.md`, `01_Tech_Knowledge/<Tech>.md` và `Decision_Log.md` cho quyết định **chỉ của app** vẫn ở `AI-OS/` của app. Shared có `status: Draft` chỉ để review/tham khảo, chưa là requirement/API contract để implement. Không giữ hai bản cùng loại tài liệu Shared ở hai nơi.

**Khi các nguồn xung đột nhau, thứ tự tin theo** (khác với thứ tự đọc ở trên):

`Yêu cầu hiện tại của user` > `Business.md`/`Domain/*.md` > `Coding_Convention.md` > `Architecture.md`/`Architecture/*.md` > `01_Tech_Knowledge/*.md` > kiến thức chung của AI (chưa xác minh với project này).

- Yêu cầu hiện tại của user thường thắng cho **cách làm** task đó — **trừ khi nó mâu thuẫn trực tiếp** với `Business.md`/`Domain/*.md` (không chỉ thiếu chi tiết): lúc đó KHÔNG tự chọn bên thắng, dừng lại và hỏi theo bước Clarify Requirement (`AI_Workflow.md`) — thứ tự ưu tiên không thay cho bước đó.
- Các bậc còn lại dùng khi: (a) user không nói rõ, cần biết theo tài liệu nào; hoặc (b) 2 tài liệu tự mâu thuẫn nhau.
- `Database.md`/`API.md` dùng cùng bậc với `Architecture.md` (cùng là tài liệu kỹ thuật/kiến trúc). `Project_Profile.md` là dữ kiện khách quan (stack thật đã xác nhận), không phải rule nên hiếm khi xung đột — nếu lệch với 1 tài liệu khác, tin theo bằng chứng đọc trực tiếp từ code hiện tại. `Decision_Log.md` không phải 1 bậc riêng trong chuỗi trên — dùng làm trọng tài khi 2 tài liệu ở các bậc trên tự mâu thuẫn (ghi lại quyết định gần nhất, lý do). `Glossary.md` chỉ là định nghĩa thuật ngữ, không phải nguồn rule.

Chi tiết cách nạp ngữ cảnh: `AI-OS/00_Core/Context_Engineering.md`.

## 3. Khởi tạo lần đầu (bootstrap)

Nếu project này là **1 phần của hệ nhiều app riêng repo** (Backend/Frontend/Mobile/Queue...) chia sẻ chung business rule/database schema/API contract — xem `02_AI_Skills/Multi_App_Bootstrap.md` trước, không áp dụng bootstrap 1-project bình thường dưới đây cho phần dùng chung đó.

Nếu `AI-OS/Project/Project_Profile.md` **hoặc bất kỳ file nào khác trong `AI-OS/Project/`** còn trống/toàn TODO, khi user yêu cầu khởi tạo: **chỉ điền phần trống/TODO**. Không viết lại nội dung đã được review/xác nhận trừ khi user yêu cầu hoặc source hiện tại cho thấy nó mâu thuẫn; nếu mâu thuẫn chưa rõ, nêu bằng chứng và hỏi trước.

1. Quét codebase thực tế (file cấu hình dependency, docker-compose, README hiện có, cấu trúc thư mục...) để xác định stack — **không đoán** khi không có bằng chứng.
2. Điền `Project_Profile.md`.
3. Điền `Business.md`: trích các rule suy ra được từ code/test/comment thực tế (validation, điều kiện nghiệp vụ rõ ràng trong logic) — **không** bỏ qua file này. Ghi "chưa xác định" cho phần không có bằng chứng, không bịa. Nếu ngay từ đầu đã thấy nhiều domain độc lập rõ ràng (VD: Invoice, Payment, Inventory), áp dụng luôn quy tắc tách domain ở §5 khi điền.
4. Sinh `Architecture.md`, `API.md` theo mẫu tương ứng ở `05_Templates/` (`Architecture_Template.md`, `API_Template.md`) — riêng `API_Template.md` có mục "Business rule liên quan", có thể tham chiếu `Business.md` vừa điền ở bước 3 cho mục đó (`Architecture_Template.md` không có mục này). Nếu ngay từ đầu đã thấy nhiều component/service độc lập rõ ràng, áp dụng luôn quy tắc tách component ở §5 khi điền. Điền trực tiếp theo khung có sẵn trong `Database.md`, `Coding_Convention.md`, `Glossary.md` — các file này không có template riêng ở `05_Templates/`, khung của chính chúng đã đủ.
5. Chỉ tạo file Local trong `01_Tech_Knowledge/` cho công nghệ **định hình stack** — tương ứng đúng các dòng đã điền ở `Project_Profile.md` (Language, Framework, ORM, Database, Cache, Message Queue, Build Tool, Test Framework). Không tạo file cho từng dependency nhỏ/thư viện phụ trợ (logging, mapping, utility...) — nếu sau này cần ghi nhận kiến thức về 1 dependency nhỏ cụ thể, tạo lúc đó, không tạo trước ở bước này.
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
| Setup hệ nhiều app riêng repo chia sẻ business/database/API contract (1 lần khi bắt đầu) | `Multi_App_Bootstrap.md` | — | — |

`03_Prompt_Library` chỉ có 7 mẫu cho 13 skill — 3 skill review chuyên biệt (Database/Performance/Security) dùng lại mẫu `Review.md`, chỉ đổi checklist tham chiếu trong prompt cho đúng domain; `Docs_Drift_Check.md`/`Framework_Audit.md`/`Multi_App_Bootstrap.md` là việc chạy script/đọc lại file/setup kiến trúc, không cần mẫu prompt riêng.

## 5. Quy tắc cập nhật tài liệu (bảng đầy đủ — nguồn tham chiếu duy nhất, không lặp lại ở file khác)

Với setup nhiều app, mọi dòng trong bảng trỏ tới `Business.md`/`Domain/**`/`Database.md`/`API.md`/`Glossary.md` dùng bản **Shared** tại `.ai-os-core/AI-OS/Project/` và được sửa qua nhánh + PR của Core; các file còn lại là **Local** tại `AI-OS/` của app, cập nhật cùng PR của app. `Decision_Log.md` chọn theo phạm vi quyết định: ảnh hưởng nhiều app → Shared Core; chỉ ảnh hưởng một app → Local. Tài liệu Shared `Draft` chưa được dùng làm nguồn để code; chỉ `Active` sau review đúng owner mới là source of truth.

| Sự việc | Cập nhật file |
|---|---|
| Thêm/đổi API endpoint | `AI-OS/Project/API.md` |
| Thêm/đổi bảng, quan hệ dữ liệu | `AI-OS/Project/Database.md` |
| Phát sinh/đổi business rule | `AI-OS/Project/Business.md` (rule chung) hoặc `Domain/<Domain>.md` (rule riêng 1 domain đã tách — tiêu chí tách xem dưới bảng). Trong multi-app, cả hai là **Shared Core**, không tạo bản local |
| Đổi convention coding | `AI-OS/Project/Coding_Convention.md` |
| Đổi kiến trúc/pattern giao tiếp | `AI-OS/Project/Architecture.md` (tổng quan, kèm sơ đồ + link) hoặc `Architecture/<Component>.md` (chi tiết 1 component đã tách — cùng tiêu chí tách dưới bảng) |
| Quyết định kỹ thuật quan trọng (chọn lib, đổi pattern, đổi convention, đổi kiến trúc...) | `AI-OS/Project/Decision_Log.md` (ngày, quyết định, lý do, phương án đã loại) |
| Thuật ngữ nghiệp vụ mới | `AI-OS/Project/Glossary.md` |
| Best practice/pitfall công nghệ được xác minh thực tế (không phải suy đoán) | `01_Tech_Knowledge/<Tech>.md` (Local của project/app, không phải business rule) |

**Tiêu chí tách `Domain/<Tên>.md` (theo `05_Templates/Domain_Template.md`) hoặc `Architecture/<Tên>.md` (theo `Architecture_Component_Template.md`)** — áp dụng chung cho 2 dòng trên, xét lại **mỗi lần sửa** (bootstrap hoặc về sau): domain/component đó có **ranh giới rõ** (nghiệp vụ cho Domain — không cắt ngang 1 luồng/API đang gắn liền domain khác; module/service riêng cho Architecture), **coupling thấp** (đọc riêng không phải nhảy qua lại), và **thường thay đổi độc lập** — không chỉ vì `Business.md`/`Architecture.md` đủ dài. Vượt khoảng 300 dòng chỉ là **tín hiệu nhắc rà lại** theo 3 tiêu chí trên, không phải lệnh tách ngay: nếu chưa có ranh giới độc lập, giữ nguyên 1 file, rút ngắn từng rule dài (`Framework_Audit.md` #5a) thay vì chia file. Không tạo sẵn khi domain/component còn nhỏ, không để dồn lại chờ đợt audit riêng.

Cập nhật ngay trong cùng lần thay đổi, không để tài liệu lệch với code.

**Cơ chế này dựa vào honor-system, không có gì tự động ép buộc** — citation `file:line` trong `Business.md`/`Domain/*.md`/`Architecture/*.md`/`Decision_Log.md` đặc biệt dễ lệch khi source file bị sửa sau đó (thêm dòng phía trên làm lệch hết số dòng bên dưới). **Ngay sau khi sửa xong 1 file source, tự chạy** `node AI-OS/06_Tooling/check_citations.js --files <file vừa sửa>` — bước này thuộc quy trình Docs bình thường (`00_Core/AI_Workflow.md` bước 8), không phải việc "nhớ làm định kỳ", vì honor-system kiểu đó chính là nguyên nhân gây lệch ban đầu. Với multi-app, dùng tool Core: quét Local bằng `node .ai-os-core/AI-OS/06_Tooling/check_citations.js --repo . --dir AI-OS/Project --files <file vừa sửa>`; chỉ citation-owner repo ghi trong Core mới quét/record Shared bằng `node .ai-os-core/AI-OS/06_Tooling/check_citations.js --repo . --dir .ai-os-core/AI-OS/Project --files <file vừa sửa>`. Path Shared tính từ gốc owner app; tool không tự xác minh owner, nên Core protected branch/reviewer thực thi quy ước. Chỉ record Shared sau khi source owner đã commit head cuối cùng; baseline Shared luôn được commit trong Core PR, baseline Local trong app PR. Không cần git để so hash, nhưng baseline phải đi cùng đúng bộ tài liệu. Xem quy trình đầy đủ ở `02_AI_Skills/Docs_Drift_Check.md` và `Multi_App_Bootstrap.md`. Script chỉ **báo động**, không tự viết lại nội dung rule — phần đó vẫn luôn cần AI/người.

## 6. Nguyên tắc chung

- Không suy diễn business rule không có trong `Business.md`, `Domain/*.md` hoặc code — hỏi lại nếu thiếu.
- Khi các nguồn xung đột nhau, theo đúng thứ tự ưu tiên ở §2 (không phải chỉ riêng convention).
- Thay đổi tối thiểu đủ để giải quyết yêu cầu — không refactor/thêm abstraction ngoài phạm vi.
- Khi tham chiếu code, trích `file:line` cụ thể — không mô tả mơ hồ. Với khẳng định quan trọng, gắn mức tin cậy Cao/Trung bình/Thấp theo `AI_Principles.md` #6 — không dùng số `%` tự bịa.
- Không tự thực hiện hành động khó hoàn tác (xoá file, đổi schema production...) mà không xác nhận với user. Riêng **git** (commit/push/reset/merge...): AI không tự chạy dưới bất kỳ hình thức nào, kể cả đã xác nhận — luôn là hành động do user tự thực hiện.
- BASE (`00_Core`, `02_AI_Skills`–`06_Tooling`, cùng `01_Tech_Knowledge/README.md` + `_Template.md`) chỉ thay đổi ở đúng 1 nơi — repo AI-OS gốc — và chỉ khi **người** (không phải AI tự quyết) xác nhận kiến thức đủ phổ quát cho MỌI project, không riêng project đang làm (VD 1 prompt/workflow/checklist dùng lại được, hoặc 1 rule BASE sai/thiếu). Từng `01_Tech_Knowledge/<Tech>.md` là Local, không được copy/sync như BASE. Không đồng bộ tự động, không theo lịch. Sửa qua nhánh riêng + Pull Request vào repo AI-OS gốc, không push thẳng `main` — ảnh hưởng mọi project khác đang dùng framework này. Cơ chế + ví dụ cụ thể: `AI-OS/02_AI_Skills/Multi_App_Bootstrap.md` mục "Khi nào đóng góp lên AI-OS gốc".

Chi tiết đầy đủ từng nguyên tắc: `AI-OS/00_Core/AI_Principles.md`.
