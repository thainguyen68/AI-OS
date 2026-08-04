# Hướng dẫn bốc bộ khung AI-OS vào project `ProjectAppDemo`

> File này ghi lại từng bước cụ thể để gắn bộ khung **AI-OS** (bản gốc tại `d:\Demo\AI`) vào project này, để Claude Code làm việc nhất quán, đúng nghiệp vụ, đúng convention của `ProjectAppDemo` từ mọi session sau này.

---

## ⚠️ LƯU Ý CỰC QUAN TRỌNG — ĐỌC TRƯỚC KHI LÀM

Toàn bộ hướng dẫn dưới đây viết theo mặc định **Claude Code** — công cụ này tự động đọc đúng file tên `CLAUDE.md` ở gốc project khi mở, không cần nhắc.

**Mỗi AI coding tool tự đọc 1 tên file khác nhau, không dùng chung `CLAUDE.md`:**

| Tool | Tên file tự đọc |
|---|---|
| Claude Code | `CLAUDE.md` |
| OpenAI Codex CLI | `AGENTS.md` |
| Cursor | `.cursorrules` (cũ) hoặc `.cursor/rules/*.mdc` (mới) |
| Tool khác | Tuỳ tool — cần tự kiểm tra tài liệu của tool đó |

**Nếu bạn KHÔNG dùng Claude Code** (dùng Cursor, Codex, hoặc tool khác) mà vẫn copy nguyên `CLAUDE.md` như hướng dẫn dưới:
- AI của bạn **sẽ KHÔNG tự đọc file này** — toàn bộ luật trong `CLAUDE.md` sẽ bị bỏ qua hoàn toàn, im lặng, không báo lỗi gì cả.
- Bạn phải **đổi tên file** cho khớp đúng tool đang dùng (VD: đổi thành `AGENTS.md` nếu dùng Codex), hoặc tự dán nội dung `CLAUDE.md` vào đầu mỗi session/nhắc AI đọc file đó thủ công mỗi lần.
- Nếu dùng **nhiều tool khác nhau** trên cùng project (VD: vừa Claude Code vừa Codex), cách gọn nhất là đặt nội dung chính vào 1 file trung lập (VD: `AGENTS.md`) rồi giữ thêm 1 file `CLAUDE.md` chỉ 1 dòng "xem AGENTS.md" — để Claude Code vẫn tự nạp được mà không phải trùng nội dung 2 nơi.

*(Bản gốc `d:\Demo\AI` tại thời điểm viết file này vẫn đang dùng tên `CLAUDE.md` — nếu sau này đổi tên ở bản gốc, nhớ cập nhật lại các lệnh copy ở Bước 1 dưới đây cho khớp.)*

### Nếu quyết định đổi `CLAUDE.md` → `AGENTS.md` ở bản gốc — các file sau cũng phải đổi theo

Không chỉ đổi tên 1 file — 17 file khác trong `AI-OS/` đang có dòng trỏ trực tiếp tới `CLAUDE.md` (kiểu "xem `CLAUDE.md` §X"), phải sửa lại từng dòng đó để trỏ đúng sang `AGENTS.md`, nếu không các link/tham chiếu bên trong bộ khung sẽ bị lệch (danh sách xác nhận bằng grep, không phải nhớ tay — cập nhật lại sau khi thêm `06_Tooling`, sau khi workflow đổi từ 6 bước sang 9 bước kèm `Domain/`/`Architecture/`, sau khi thêm Context Priority/Confidence Level/`Framework_Audit.md`, sau khi rà lại citation §3/§5, và sau khi đổi tiêu chí tách Domain/Architecture từ "vượt ~300 dòng" sang ranh giới nghiệp vụ/coupling/tần suất thay đổi):

| File | Nội dung cần đổi |
|---|---|
| `AI-OS/README.md` | 6 chỗ — riêng câu "Mở Claude Code (hoặc AI coding assistant tương thích CLAUDE.md)" cần viết lại rõ hơn để nhắc luôn Codex đọc `AGENTS.md` |
| `AI-OS/00_Core/AI_Workflow.md` | 2 chỗ — bước Analyze ("Nạp ngữ cảnh... theo `CLAUDE.md` §2...") và bước Docs ("cập nhật tài liệu... theo đúng bảng ở `CLAUDE.md` §5...") |
| `AI-OS/00_Core/AI_Principles.md` | 2 chỗ — nguyên tắc #3 ("theo đúng thứ tự ưu tiên ở `CLAUDE.md` §2") và #6 ("theo đúng bậc ưu tiên nguồn ở `CLAUDE.md` §2") |
| `AI-OS/00_Core/Context_Engineering.md` | 1 chỗ — "Đúng theo `CLAUDE.md` §2..." |
| `AI-OS/00_Core/Knowledge_Management.md` | 3 chỗ — rule lazy-creation cho `Domain/` + `Architecture/` ("xem `CLAUDE.md` §5", 2 chỗ) + "xem `CLAUDE.md` §5 ở gốc project" |
| `AI-OS/02_AI_Skills/README.md` | 1 chỗ — "xem `CLAUDE.md` §4..." |
| `AI-OS/02_AI_Skills/Explain.md` | 1 chỗ — "tra theo bậc ưu tiên nguồn ở `CLAUDE.md` §2" |
| `AI-OS/02_AI_Skills/Docs_Drift_Check.md` | 2 chỗ — nhắc `CLAUDE.md` §5 ở phần bối cảnh + phần "Giới hạn đã biết" |
| `AI-OS/02_AI_Skills/Framework_Audit.md` | 5 chỗ — phần "Khi dùng", định nghĩa skill, và 3 mục trong quy trình (mâu thuẫn, rule quá dài, rule chốt bằng lời) |
| `AI-OS/05_Templates/Architecture_Component_Template.md` | 1 chỗ — "ranh giới rõ, coupling thấp... (xem `CLAUDE.md` §5)" |
| `AI-OS/05_Templates/Architecture_Template.md` | 1 chỗ — dòng gợi ý tách component trong bảng "Các thành phần chính" nhắc "(xem `CLAUDE.md` §5)" |
| `AI-OS/05_Templates/Domain_Template.md` | 1 chỗ — "ranh giới nghiệp vụ rõ... (xem `CLAUDE.md` §5)" |
| `AI-OS/05_Templates/README.md` | 2 chỗ — `Architecture_Component_Template.md` và `Domain_Template.md` đều nhắc "xem `CLAUDE.md` §3, §5" |
| `AI-OS/06_Tooling/README.md` | 3 chỗ — nhắc `CLAUDE.md` ở phần cơ chế, phần giới hạn, và phần cách dùng chính |
| `AI-OS/Project/README.md` | 3 chỗ — câu lệnh mẫu "đọc `CLAUDE.md` và khởi tạo AI-OS/Project..." (magic phrase user gõ cho AI, cũng phải đổi) + "xem `CLAUDE.md` mục 3 — Khởi tạo lần đầu" + "xem `CLAUDE.md` §1, §5" (mục Domain/Architecture subfolder) |
| `AI-OS/Project/Project_Profile.md` | 1 chỗ — "xem `CLAUDE.md` mục 3..." |
| `AI-OS/Project/Business.md` | 1 chỗ — mục "Domain" nhắc "xem `CLAUDE.md` §3, §5" |

(`AI-OS/06_Tooling/check_citations.js` từng có 1 chỗ nhắc "CLAUDE.md/AI_Workflow.md bước Review" trong comment header — đã dọn hết khi rút gọn header, giờ file này không còn nhắc `CLAUDE.md` trực tiếp nữa nên không có trong danh sách trên.)

Cộng thêm: file `CLAUDE.md` gốc tự nó không tự nhắc tên nó ở đâu cả (đã kiểm tra), nên bước đổi tên file chính chỉ là 1 lệnh `mv`, không cần sửa nội dung bên trong nó.

Nếu muốn Claude Code vẫn tự nạp được sau khi đổi (không phải tự nhắc AI đọc `AGENTS.md` mỗi lần), giữ thêm 1 file `CLAUDE.md` chỉ 1 dòng "xem AGENTS.md" cạnh `AGENTS.md` — xem lại gợi ý ở khối cảnh báo phía trên.

⚠️ Lưu ý riêng: project `ProjectAppDemo` đã được bootstrap thật với tên `CLAUDE.md` (không phải `AGENTS.md`) — nếu bản gốc đổi tên sau này, bản đã bốc vào `ProjectAppDemo` sẽ **không tự động đổi theo**, phải làm lại thủ công riêng ở đó nếu muốn đồng bộ.

---

## 0. Tình trạng trước khi làm (đã kiểm tra)

- `D:\Demo\ProjectAppDemo\CLAUDE.md` — **chưa có** → copy vào không đè mất gì.
- `D:\Demo\ProjectAppDemo\AI-OS\` — **chưa có** → copy vào không đè mất gì.
- `.claude\settings.local.json` đã có sẵn (chỉ là permission settings, không liên quan CLAUDE.md) — không bị ảnh hưởng.
- Project có git (`.git/`) — nên các bước dưới không đụng gì tới các file nghiệp vụ hiện có (`APM_GUIDE.md`, `KAFKA_FLOW.md`, `KAFKA_SETUP.md`, `PROJECT_STRUCTURE.md`...), chỉ **thêm mới** `CLAUDE.md` + `AI-OS/`.

## Bước 1 — Copy `CLAUDE.md` + `AI-OS/` vào gốc project

Chạy trong PowerShell:

```powershell
Copy-Item "d:\Demo\AI\CLAUDE.md" "D:\Demo\ProjectAppDemo\CLAUDE.md"
Copy-Item "d:\Demo\AI\AI-OS" "D:\Demo\ProjectAppDemo\AI-OS" -Recurse
```

Sau bước này, cây thư mục `ProjectAppDemo` có thêm:
```text
ProjectAppDemo/
├── CLAUDE.md              ← mới
├── AI-OS/                 ← mới (00_Core, 01_Tech_Knowledge, 02_AI_Skills,
│                              03_Prompt_Library, 04_Checklists, 05_Templates, Project/)
├── src/
├── pom.xml
├── docker-compose.yml
├── APM_GUIDE.md, KAFKA_FLOW.md, KAFKA_SETUP.md, PROJECT_STRUCTURE.md...  ← giữ nguyên
└── ...
```

## Bước 2 — Mở Claude Code tại đúng project này

Mở session Claude Code với working directory là `D:\Demo\ProjectAppDemo` (không phải `d:\Demo\AI`). `CLAUDE.md` sẽ tự nạp ngay khi mở, không cần làm gì thêm.

## Bước 3 — Yêu cầu khởi tạo (bootstrap)

Gõ:
> "đọc CLAUDE.md và khởi tạo AI-OS/Project cho project này"

AI sẽ chạy đúng 6 bước ở `CLAUDE.md` §3. **Ví dụ minh hoạ** — dựa trên việc tôi đã đọc thật `pom.xml` và `docker-compose.yml` của project này, đây là những gì bước 1 (quét stack) nhiều khả năng sẽ phát hiện và điền vào `AI-OS/Project/Project_Profile.md`:

| Thành phần | Phát hiện được (bằng chứng) |
|---|---|
| Language | Java 17 (`pom.xml` → `<java.version>17</java.version>`) |
| Framework | Spring Boot 3.4.4 (Web, Security, Validation, WebSocket, Actuator, Mail) |
| ORM | Spring Data JPA + Spring Data JDBC |
| Database | SQL Server (`mssql-jdbc`) |
| Cache | Redis (`spring-boot-starter-data-redis` — comment ghi "cache danh sách giao dịch") |
| Message Queue | Kafka (`spring-kafka` — comment ghi "CDC event streaming cho nghiệp vụ TaskLog"; có `docker-compose.yml` riêng: Zookeeper 2182, Kafka 9093, Kafka UI 8990) |
| Build Tool | Maven (`pom.xml`, `mvnw`) |
| Auth | JWT (`jjwt-api/impl/jackson`) |
| Export | Apache POI (Excel), JasperReports (PDF) |
| Giám sát | Elastic APM agent (tự động download khi `mvn package`, xem `APM_GUIDE.md`) |
| Test Framework | `spring-boot-starter-test`, `spring-security-test` |

→ Với danh sách này, bước 5 (tạo `01_Tech_Knowledge/`) chỉ nên tạo file cho các mục **định hình stack** ở trên (Java, Spring, SQL Server, Redis, Kafka...) — **không** tạo file riêng cho JWT/POI/JasperReports/Lombok (đều là thư viện phụ trợ, không phải nền tảng stack).

⚠️ Đây chỉ là bằng chứng tôi đọc được từ 2 file, AI khi bootstrap thật cần tự quét lại đầy đủ (`src/`, các file `.md` có sẵn...) để điền chính xác, đặc biệt phần `Business.md` (nghiệp vụ) — 2 file trên không đủ để suy ra nghiệp vụ, chỉ suy ra được stack kỹ thuật.

## Bước 4 — Việc cần làm thủ công sau khi bootstrap

1. **Đọc kỹ `AI-OS/Project/Business.md`** — đây là file rủi ro cao nhất vì AI chỉ suy được rule từ code/test, không suy được lý do nghiệp vụ đằng sau (ví dụ: vì sao TaskLog cần CDC qua Kafka, quy tắc tính toán tài chính cụ thể...). Sửa/bổ sung trực tiếp nếu AI hiểu sai hoặc bỏ sót.
2. **Trỏ thay vì lặp nội dung**: project này đã có nhiều doc chi tiết ở root (`APM_GUIDE.md`, `KAFKA_FLOW.md`, `KAFKA_SETUP.md`, `CreateMail.md`, `setup_To_Deploy_OracleCloud.md`...). Khi AI điền `AI-OS/Project/Architecture.md`, nhắc AI **trỏ link tới các file này** (VD: "Kafka setup — xem `KAFKA_SETUP.md`") thay vì tóm tắt lại nội dung — đúng nguyên tắc "one source of truth" của kit (`00_Core/Knowledge_Management.md`), tránh 2 nơi tài liệu trôi lệch nhau.
3. Kiểm nhanh `Project_Profile.md` khớp với bảng minh hoạ ở Bước 3 — nếu AI bootstrap thật ra kết quả khác đáng kể, xem lại vì sao trước khi tin dùng.

## Bước 5 — Từ đây làm việc bình thường

Mọi task sau (thêm tính năng, review, sửa bug, tối ưu Kafka consumer, đổi schema...) tự áp dụng luật trong `CLAUDE.md`:
- Chọn skill đúng theo `CLAUDE.md` §4 (VD: sửa bug dùng `Debug.md`, thêm API mới dùng `Generate_Code.md` + checklist `REST_API.md`).
- Cập nhật đúng file khi có thay đổi đáng kể theo bảng `CLAUDE.md` §5 (đổi API → `API.md`, đổi schema → `Database.md`, phát sinh business rule → `Business.md`...).
- `00_Core` → `06_Tooling` giữ nguyên, không tự sửa khi làm task riêng của `ProjectAppDemo` — chỉ sửa ở bản gốc `d:\Demo\AI\AI-OS` rồi copy lại nếu muốn cải tiến dùng chung cho các project khác.
