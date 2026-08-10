# Hướng dẫn bốc bộ khung AI-OS vào 1 project mới

> Làm theo đúng thứ tự dưới đây — không cần biết AI-OS là gì, chỉ cần gõ đúng lệnh.

**Yêu cầu:** máy đã cài Node.js (dùng cho tool ở `AI-OS/06_Tooling/`, cần cho mọi session sau này, không chỉ lúc cài). Có git thì tốt hơn (không bắt buộc) — **trừ khi theo luồng nhiều app ở dưới** (dùng git submodule), lúc đó bắt buộc phải có git.

**Trước khi bắt đầu — chọn đúng luồng:**

- **Project của bạn là 1 app/repo duy nhất** → làm theo Bước 1-6 dưới đây.
- **Nhiều app nhưng gộp được vào 1 git repo** (monorepo, nhiều thư mục con) → cũng làm theo Bước 1-6 bình thường — phần dùng chung chỉ là 1 thư mục con, không cần gì thêm.

## ⚠️⚠️ Nhiều app, mỗi app 1 repo riêng thật (Backend, Frontend, Mobile, Queue worker...)?

Nếu các app đó **chia sẻ chung** business rule/database schema/API contract/thuật ngữ nghiệp vụ → đọc kỹ trước:

### `AI-OS/02_AI_Skills/Multi_App_Bootstrap.md`

**KHÔNG** làm Bước 1-6 dưới đây cho phần dùng chung đó (phần riêng của từng app vẫn theo Bước 1-6 bình thường).

**Đây không phải "đọc thêm 1 file rồi xong".** Luồng này bắt đầu bằng việc **tạo 1 repo mới hoàn toàn** ("AI-OS Core"), chọn 1 repo làm **"citation-owner"** (nguồn duy nhất được phép có source cho citation Shared), dựng protected branch có PR/review bắt buộc, rồi mới add từng app vào bằng git submodule — là **1 lần setup kiến trúc liên-team**, không phải việc 1 người làm xong trong 1 session.

*(App đã tự bootstrap 1-app từ trước, đã có `AI-OS/` riêng, vẫn áp dụng được — skill có sẵn hướng dẫn migrate vào, không cần làm lại từ đầu.)*

## Bước 1 — Copy `CLAUDE.md` + `AI-OS/` vào gốc project

⚠️ Trước khi copy: kiểm tra project đích **chưa có** `CLAUDE.md` hoặc `AI-OS/` — nếu đã có (VD làm lại bước này, hoặc project đã tự setup từ trước), **dừng lại, đừng đè** — `Copy-Item` sẽ ghi đè im lặng, mất nội dung cũ. Tự backup hoặc merge tay trước khi copy.

```powershell
Copy-Item "d:\Demo\AI\CLAUDE.md" "<đường-dẫn-project-của-bạn>\CLAUDE.md"
Copy-Item "d:\Demo\AI\AI-OS" "<đường-dẫn-project-của-bạn>\AI-OS" -Recurse
```

Chỉ **thêm mới** — không đụng gì tới code/doc hiện có của project. Nếu project có git, nhớ tự `git add CLAUDE.md AI-OS` sau khi copy (AI không tự chạy git dưới bất kỳ hình thức nào — xem `CLAUDE.md` §6).

## Bước 2 — Kiểm tra AI coding tool đang dùng có tự đọc được `CLAUDE.md` không

Mỗi tool tự đọc 1 tên file khác nhau ở gốc project:

| Tool | Tên file tự đọc |
|---|---|
| Claude Code | `CLAUDE.md` |
| OpenAI Codex CLI | `AGENTS.md` |
| Cursor (cũ) | `.cursorrules` — 1 file duy nhất, đổi tên được như Codex |
| Cursor (mới, khuyến nghị) | `.cursor/rules/*.mdc` — **nhiều file** kèm frontmatter riêng (`description`, `globs`, `alwaysApply`), không phải đổi tên 1 file là xong |
| Tool khác | Tự kiểm tra tài liệu của tool đó |

**Dùng Claude Code** → không cần làm gì, sang Bước 3.

**Không dùng Claude Code, tool đọc kiểu 1-file** (Codex, hoặc Cursor bản cũ) → mở chat của tool đó, dán đúng câu này (đổi tên file trong ngoặc cho khớp tool bạn dùng):

> Dự án này đang có `CLAUDE.md` viết cho Claude Code, nhưng tôi dùng tool khác đọc file `AGENTS.md`. Hãy chạy `node AI-OS/06_Tooling/rename_agent_file.js --to AGENTS.md --apply` để tự đổi tên file gốc và tự sửa mọi chỗ trong `AI-OS/` đang nhắc `CLAUDE.md` cho khớp.

AI sẽ tự chạy lệnh đó (tool cũng tự tìm mọi chỗ nhắc tới, không cần bạn dò tay) — không cần tự mở terminal.

**Dùng Cursor bản mới (`.cursor/rules/*.mdc`)** → đây không phải đổi tên, mà là chuyển 1 file thành nhiều file có cấu trúc khác hẳn — `rename_agent_file.js` không làm được việc này. Dán câu này vào chat của Cursor:

> Hãy đọc toàn bộ `CLAUDE.md` và các file trong `AI-OS/`, rồi viết lại thành các file `.cursor/rules/*.mdc` tương ứng (kèm frontmatter `description`/`globs`/`alwaysApply` hợp lý cho từng file), giữ đúng nội dung rule — không tự bỏ hay diễn giải sai.

Việc này cần AI đọc hiểu rồi viết lại theo cấu trúc mới, không phải việc chạy 1 lệnh máy móc. **Sau khi xong, xoá hoặc đổi tên `CLAUDE.md` gốc** (VD `CLAUDE.md.old`) — giữ lại cả 2 bản sẽ tự tạo ra đúng vấn đề "2 nguồn trôi lệch nhau" mà AI-OS được thiết kế để tránh.

## Bước 3 — Mở AI tool tại đúng project, gõ lệnh khởi tạo

Mở session ngay tại gốc project (không phải `d:\Demo\AI`) — file instruction tự nạp, không cần tự dán nội dung vào. Gõ đúng câu tương ứng tool đang dùng:

| Tool | Gõ vào chat |
|---|---|
| Claude Code | "đọc CLAUDE.md và khởi tạo AI-OS/Project cho project này" |
| OpenAI Codex CLI | "đọc AGENTS.md và khởi tạo AI-OS/Project cho project này" |
| Cursor (cũ, đã đổi tên ở Bước 2) | "đọc .cursorrules và khởi tạo AI-OS/Project cho project này" |
| Cursor (mới, `.mdc`) | "khởi tạo AI-OS/Project cho project này" — không cần nêu tên file, các rule trong `.cursor/rules/*.mdc` tự áp dụng theo `globs`/`alwaysApply` đã có từ Bước 2 |

AI sẽ tự quét codebase và điền `AI-OS/Project/*.md` theo đúng 6 bước ở `CLAUDE.md` §3 (hoặc file/rule tương ứng nếu đã đổi ở Bước 2).

## Bước 4 — Đọc lại `AI-OS/Project/Business.md` (bắt buộc, không bỏ qua)

AI chỉ suy được rule từ code/test, không suy được **lý do nghiệp vụ** đằng sau. Đây là file rủi ro cao nhất — tự đọc và sửa/bổ sung nếu AI hiểu sai hoặc bỏ sót trước khi tin dùng cho các task sau.

## Bước 5 — Từ đây làm việc bình thường

Mọi task sau (thêm feature, review, sửa bug, đổi schema...) tự áp dụng đúng luật trong file/rule instruction đang dùng (`CLAUDE.md`, `AGENTS.md`, `.cursorrules`, hoặc `.cursor/rules/*.mdc` — tuỳ Bước 2) — chọn skill theo §4, cập nhật đúng file theo bảng §5.

Với nhiều app: đọc `Multi_App_Bootstrap.md` để biết đúng file nào ở **Core** (repo riêng dùng chung, add vào app qua git submodule `.ai-os-core/` — khác thư mục `00_Core`, đó chỉ là 1 phần BASE nằm y hệt bên trong nó) và file nào ở app; không tự suy từ tên thư mục. Sửa tài liệu Shared (Business/Domain/Database/API/Glossary) **không còn "làm bình thường" như Bước 1-6** — phải qua nhánh + Pull Request vào repo Core, tài liệu mới ở trạng thái `Draft` (chưa dùng làm contract) tới khi đúng reviewer xác nhận thành `Active`. Việc này khác hẳn "đóng góp BASE lên AI-OS gốc" (sửa 00_Core/Skills/Prompts dùng cho MỌI project khác, không riêng hệ thống này) — đóng góp BASE phải mở đúng bản clone AI-OS gốc thật, **không phải** `.ai-os-core/` trong app — xem mục riêng cuối `Multi_App_Bootstrap.md`.

BASE là `AI-OS/00_Core`, `02_AI_Skills`–`06_Tooling`, cùng `01_Tech_Knowledge/README.md` + `_Template.md`; từng `<Tech>.md` là Local của app/project. Không tự sửa BASE khi làm task riêng; chỉ sửa ở repo AI-OS gốc qua nhánh riêng + Pull Request (`CLAUDE.md` §6). Core chỉ nhận BASE mới khi maintainer Core chủ động đưa vào qua PR.

## Bước 6 — Flow làm việc chung cho team

`AI-OS/` là một phần của repository dự án, giống source code — **commit và pull cùng code**, không gitignore `AI-OS/Project/` hoặc `.citation_baseline.json`. Mỗi người có cùng context sau khi pull; không cần một người đọc lại toàn bộ AI-OS mỗi lần có thay đổi.

```text
Dev nhận task
→ đọc context AI-OS liên quan, sửa source + tài liệu bị ảnh hưởng
→ tự chạy test/check citation cần thiết
→ push branch cá nhân, tạo Pull Request
→ reviewer/owner xem code và đúng phần tài liệu liên quan
→ merge vào nhánh chung
```

Review diễn ra **trước khi merge**, không phải trước khi dev được push branch cá nhân. Chỉ review phần đúng phạm vi thay đổi:

| Thay đổi | Dev cập nhật | Reviewer/owner phù hợp |
|---|---|---|
| Endpoint/API | `AI-OS/Project/API.md` | Backend/API owner |
| Schema/migration/query | `AI-OS/Project/Database.md` | Backend/DB owner |
| Business rule | `AI-OS/Project/Business.md` hoặc `Domain/*.md` | Domain owner / tech lead |
| Kiến trúc/pattern giao tiếp | `Architecture.md` hoặc `Architecture/*.md` | Tech lead / architect |
| BASE (`00_Core`, `02_AI_Skills`–`06_Tooling`, cùng khung `01_Tech_Knowledge`) | File BASE liên quan + test tooling nếu có | AI-OS maintainer |

⚠️ Bảng trên áp dụng cho setup 1-app. Nếu dùng pattern nhiều app + AI-OS Core dùng chung (`Multi_App_Bootstrap.md`): `Business.md`/`Domain/**`/`API.md`/`Database.md`/`Glossary.md` và quyết định dùng chung cả hệ thống nằm ở repo Core riêng; profile, kiến trúc, convention, `<Tech>.md` và quyết định chỉ của một app nằm tại app đó.

`main` của repo Core là **protected branch thật** (cấu hình trên GitHub/GitLab, chặn push thẳng ở mức hệ thống, không chỉ quy ước tự giác) — mọi sửa Shared qua nhánh riêng + Pull Request, và reviewer đổi theo loại nội dung: Business/Domain/Glossary → Domain owner/tech lead; `API.md` → **cả** Backend và Frontend API owner (khác setup 1-app chỉ cần 1 phía); `Database.md` → Backend/DB owner; PR đụng BASE/tooling trong Core → thêm AI-OS maintainer. Tài liệu Shared mới bắt đầu ở `status: Draft` (chưa dùng làm contract để code) — reviewer xác nhận đúng rồi mới đổi `Active` + ghi `last_review`, chỉ `Active` mới là source of truth. Mỗi lần sửa Shared cũng ghi 1 dòng vào `AI-OS/Project/CHANGELOG.md` **của Core** (khác `AI-OS/CHANGELOG.md` của BASE) — app đọc file này để biết Core vừa đổi gì trước khi quyết định pull.

Mỗi dev sau khi pull app: kiểm tra `.ai-os-core` sạch + detached (2 lệnh phải không in gì) rồi mới `git submodule update --init --recursive --checkout` để checkout đúng SHA app đang ghim — không tự nâng version. Khi app quyết định nhận Core mới: **kiểm tra Core sạch/detached trước** (đứng trên `main`, `pull --ff-only`), **rồi mới tạo branch app mới**, rồi mới chạy `git submodule update --remote .ai-os-core`, rồi tạo app PR cập nhật con trỏ — đúng thứ tự này, đảo lại dễ sai. Xem mục "Cập nhật Core" trong skill đó để lấy đủ lệnh.

Quy ước ngắn cho mọi người:

- **Dev** chịu trách nhiệm cập nhật code và tài liệu bị ảnh hưởng trong cùng PR; không để reviewer tự đoán docs nào cần đổi.
- **Reviewer/owner** kiểm tra tính đúng của phần docs thuộc phạm vi mình phụ trách, cùng lúc review code; không cần rà toàn bộ AI-OS.
- **Rule mơ hồ hoặc mâu thuẫn**: không tự chọn; hỏi domain owner hoặc tech lead trước khi ghi vào `Business.md`/`Architecture.md`.
- **BASE**: dev đề xuất thay đổi, AI-OS maintainer review trước khi merge; không đưa rule chỉ đúng cho một feature/project vào BASE.
- **Không bắt dev phải tự nhớ chạy lệnh sau từng file.** Khi AI sửa source, AI phải tự chạy `node AI-OS/06_Tooling/check_citations.js --files <file-vừa-sửa>` theo workflow. Nếu source được sửa tay hoặc bằng tool không tuân workflow này, dev chỉ cần quét **một lần trước khi tạo PR** bằng `node AI-OS/06_Tooling/check_citations.js`, rồi xử lý citation bị báo và commit tài liệu/baseline liên quan cùng PR.

  Với nhiều app, dùng tool từ Core nhưng giữ đúng phạm vi: mọi app quét **Local** bằng `node .ai-os-core/AI-OS/06_Tooling/check_citations.js --repo . --dir AI-OS/Project` (thêm `--files <file-vừa-sửa>` khi quét sau một file). Chỉ **citation-owner repo** (đã ghi trong `.ai-os-core/AI-OS/Project/Decision_Log.md`) mới được quét **Shared** — dùng lệnh tương tự nhưng `--dir .ai-os-core/AI-OS/Project` — rồi chạy thêm `--record` (**lệnh riêng, sau khi đã xem kết quả check**, không phải 1 lệnh làm hết cả 2 việc). Record Shared chỉ làm khi `.ai-os-core` đang ở nhánh Core riêng (không phải detached ở `main`), và chỉ sau khi source ở app owner đã commit ở head cuối cùng của app PR — merge app source trước, Core PR sau. Citation Shared dùng path tương đối từ gốc owner app (VD `src/...`); tool không tự xác minh owner nên Core protected branch + reviewer phải kiểm tra quy ước này. Baseline Local commit cùng PR app; baseline Shared commit cùng Core PR, không commit vào app PR.

### Ý nghĩa lệnh quét citation trước PR

Các lệnh ví dụ dưới đây là cho setup 1-app. Với multi-app, giữ nguyên status/cách xử lý nhưng thay command theo hai phạm vi Local/Shared ở trên; đặc biệt chỉ owner mới dùng `--record` với `--dir .ai-os-core/AI-OS/Project`.

```bash
node AI-OS/06_Tooling/check_citations.js
```

Lệnh này quét mọi citation dạng `` `path/to/File.java:12-34` `` trong `AI-OS/Project/`, đọc lại source hiện tại và **chỉ in báo cáo** — không sửa code, Markdown hay baseline. Có thể chạy lại bao nhiêu lần cũng được.

- `OK`: citation vẫn khớp, không cần làm gì.

| Status | Nghĩa là gì | Cách xử lý trước PR |
|---|---|---|
| `STALE` | File và dòng vẫn tồn tại, nhưng nội dung đoạn code khác với lúc ghi baseline. | Đọc lại code và rule trong Markdown. Nếu rule sai, viết lại/xoá rule và chỉnh citation. Nếu rule vẫn đúng, giữ citation rồi chạy `node AI-OS/06_Tooling/check_citations.js --record --force-accept-stale` để **chủ động** chấp nhận nội dung mới làm mốc. |
| `INVALID_RANGE` | Range citation bị đảo, không phải số an toàn, hoặc dài quá 10.000 dòng. | Sửa citation thành các số dòng nguyên dương, tăng dần và chỉ trỏ vùng evidence ngắn. Không dùng `--record` để bỏ qua lỗi này. |
| `OUTSIDE_REPO` | Path citation đi ra ngoài repo hiện tại, kể cả qua symlink/junction. | Sửa path để trỏ source trong repo; với tài liệu Shared, chạy từ repo owner đã được chọn. Không dùng `--record` để bỏ qua lỗi này. |
| `OUT_OF_RANGE` | Số dòng citation không còn tồn tại, thường do source bị chèn/xoá dòng. | Tìm đúng đoạn code mới, sửa số dòng trong citation. Nếu rule không còn tồn tại, xoá hoặc viết lại rule. Citation sau khi sửa thường là `NEW`; xác nhận xong thì chạy `node AI-OS/06_Tooling/check_citations.js --record`. |
| `UNRESOLVED` | Không tìm thấy file được trích; file có thể đã bị xoá hoặc đổi tên. | Sửa citation sang path file mới. Nếu logic đã bị xoá, xoá/viết lại rule đang dựa vào nó. Xác nhận citation mới rồi chạy `node AI-OS/06_Tooling/check_citations.js --record`. |
| `AMBIGUOUS` | Có từ hai file trở lên khớp với path ngắn trong citation. | Đổi citation thành path đầy đủ/đủ khác biệt để tool chỉ tìm được đúng một file, rồi chạy lại check và `node AI-OS/06_Tooling/check_citations.js --record` nếu thành `NEW`. |
| `NEW` | Citation mới chưa có baseline (mốc so sánh); đây **không phải lỗi**. Ví dụ vừa thêm vào `Business.md`: `Evidence: src/OrderService.java:42-60`. Tool chưa biết đoạn code đó trông như thế nào tại thời điểm citation được viết nên chưa thể phát hiện nó đổi ở lần sau. | Sau khi dev/AI đã đọc lại và xác nhận citation trỏ đúng đoạn code, chạy lệnh bên dưới để lưu mốc. |

Với `NEW` đã xác nhận đúng, chạy:

  ```bash
  node AI-OS/06_Tooling/check_citations.js --record
  ```

  Lệnh này lưu hash ("ảnh chụp" nội dung) hiện tại của citation vào `.citation_baseline.json`, không sửa source hay business rule. Từ lần quét sau: code ở đoạn đó không đổi → `OK`; code đổi → `STALE` để yêu cầu đọc lại docs/rule. Chỉ chạy `--record` khi thật sự có `NEW` vừa được xác nhận; nếu không thêm/sửa citation thì không cần chạy lệnh này. Với citation `STALE` đã được đọc lại và xác nhận rule vẫn đúng, dùng `node AI-OS/06_Tooling/check_citations.js --record --force-accept-stale` để chủ động cập nhật mốc cũ — `--record` đơn thuần sẽ không ghi đè `STALE`. `INVALID_RANGE`, `OUTSIDE_REPO`, `OUT_OF_RANGE`, `UNRESOLVED` và `AMBIGUOUS` không thể record; sửa citation trước. Nếu baseline JSON hỏng, tool dừng lỗi để bạn khôi phục/sửa file, không tự làm mới mốc cũ.