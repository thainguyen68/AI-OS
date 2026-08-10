# 06_Tooling (BASE)

Công cụ tự động hoá cho phần "Loại 1/Loại 2" trong quy trình chống trôi tài liệu (xem `02_AI_Skills/Docs_Drift_Check.md`). Khác với các thư mục BASE khác (toàn `.md`), đây là script thật chạy được.

## `check_citations.js` — Loại 2: phát hiện citation `file:line` bị lệch

**Vấn đề nó giải quyết:** `Business.md`/`Decision_Log.md` trích dẫn business rule kèm `` `path/to/File.java:12-34` ``. Nếu source file đó bị sửa sau khi trích dẫn được viết (thêm dòng, đổi thứ tự field...), số dòng trích có thể không còn đúng nữa — nhưng không ai/không gì phát hiện cho tới khi tự tay đọc lại hoặc chạy audit tốn kém.

**Không phụ thuộc git để hoạt động.** Mặc định `AI-OS/` (và `CLAUDE.md`) được **track trong git như mọi file dự án khác** — không tự động bị gitignore, để `Business.md`/`Decision_Log.md`... có lịch sử và được chia sẻ chung qua git như 1 nguồn sự thật. Tool vẫn hoạt động đúng dù project có git hay không (không dùng git blame trên file `.md`, không *bắt buộc* phải chạy trong git repo) — git (nếu có) chỉ là tiện ích tăng tốc, không phải điều kiện cần. Cơ chế:

1. Quét mọi citation `` `path:line` `` trong file `.md` (mặc định: `AI-OS/Project/`).
2. Khi 1 citation được xác nhận đúng, ghi lại hash nội dung của đúng vùng dòng đó vào file baseline nằm **cạnh thư mục tài liệu đang quét** (chạy `--record`). Mặc định là `AI-OS/Project/.citation_baseline.json`; nếu quét Shared của setup multi-app bằng `--dir .ai-os-core/AI-OS/Project`, baseline là `.ai-os-core/AI-OS/Project/.citation_baseline.json`. Vì vậy baseline luôn được version-control cùng đúng bộ tài liệu mà nó bảo vệ, không đặt trong `06_Tooling/` (BASE).
3. Lúc check: đọc lại nội dung HIỆN TẠI của đúng vùng dòng đó, hash lại, so với baseline đã ghi — khác nhau → flag **STALE**. Thuần đọc file trên đĩa, không cần git.
4. Git (nếu có) chỉ còn là tiện ích: tìm nhanh source file thật khi path trong citation không khớp trực tiếp (`git ls-files`). Không có git → tự fallback quét thư mục, vẫn chạy đúng, chỉ chậm hơn 1 chút.

**Nó KHÔNG làm được:** tự viết lại nội dung rule cho đúng. Việc đó cần đọc hiểu ý nghĩa business — luôn cần người/AI (xem `Docs_Drift_Check.md`).

**Ranh giới an toàn của citation:** source phải nằm trong đúng `--repo` đang quét; path dùng `../...` hoặc symlink/junction trỏ ra ngoài báo `OUTSIDE_REPO`, không được đọc hay ghi baseline. Range chỉ nhận số dòng nguyên dương, tăng dần, tối đa **10.000 dòng/citation** — citation là evidence ngắn, không phải cách trích cả file; range sai/quá lớn báo `INVALID_RANGE`. Hai status này, cũng như `OUT_OF_RANGE`/`UNRESOLVED`/`AMBIGUOUS`, không bao giờ được `--record` ghi vào baseline. Vì vậy tài liệu Shared của multi-app chỉ nên được scan/record từ một repo owner đã chọn; tool không tự tìm source ở repo anh em.

**Multi-app, không có resolver đa repo:** từ gốc citation-owner app, quét Shared bằng `node .ai-os-core/AI-OS/06_Tooling/check_citations.js --repo . --dir .ai-os-core/AI-OS/Project --files <source-vừa-sửa>`. Mọi citation trong Shared phải trỏ source nằm trong đúng repo owner đó, bằng path tương đối từ gốc app owner (VD `src/...`). Quét Local của mỗi app dùng cùng script nhưng `--dir AI-OS/Project`. `--record` Shared làm Core dirty theo chủ ý: chỉ chạy trên nhánh Core sau khi source owner đã commit head cuối cùng, rồi commit `.citation_baseline.json` cùng Core PR; `--record` Local commit cùng app PR. Tool không xác minh danh tính owner — dùng protected Core branch + reviewer để thực thi policy. Chi tiết ownership/PR: `02_AI_Skills/Multi_App_Bootstrap.md`.

**Baseline hỏng là lỗi dừng, không tự làm mới:** nếu `.citation_baseline.json` có JSON/shape không hợp lệ, tool exit lỗi thay vì coi như `{}`. Khôi phục từ git, giải quyết conflict, hoặc chủ động xoá file rồi review/`--record` lại; cách này tránh mất mốc `STALE` do một lần ghi nhầm. Baseline được ghi file tạm cùng thư mục rồi rename, nên process bị dừng giữa lúc ghi không làm hỏng file baseline cũ.

**Nếu bạn chủ động gitignore `AI-OS/`** (tuỳ chọn, KHÔNG phải mặc định — VD muốn giữ hoàn toàn local/riêng tư, không muốn business rule lộ qua git): đánh đổi là mỗi dev có bản `Business.md`/baseline **riêng, không chia sẻ**. Nhiều dev cùng làm 1 project sẽ phải tự bootstrap riêng, không ai tự động thừa hưởng bản của người khác — mất đi lợi ích "1 nguồn sự thật dùng chung" mà cách track bình thường (mặc định) có được. Đây là đánh đổi có chủ ý của riêng lựa chọn gitignore, không áp dụng nếu bạn giữ mặc định.

**Giới hạn cần biết:** cơ chế duy nhất là AI tự gọi `--files` sau khi NÓ sửa file — nên chỉ bắt được drift do chính AI (đang theo `CLAUDE.md`) gây ra. Người tự sửa tay, tool khác không đọc `CLAUDE.md`, hoặc code kéo về qua `git pull` sẽ không tự trigger check — cần tự chạy `check_citations.js` (không tham số, quét toàn bộ) định kỳ để bắt các trường hợp đó, không có gì tự động làm thay.

**Giới hạn khác (mô hình line-based):** mặc định baseline key gồm cả số dòng của citation trong file `.md` (`relMdPath:mdLine|sourcePath:ranges`). Chèn/xoá 1 dòng phía TRÊN 1 citation (dù không đụng gì tới citation đó) làm `mdLine` đổi → key đổi → baseline cũ bị "orphan", citation hiện lại thành `NEW` — không phải `STALE` (rule thật chưa chắc sai gì cả, chỉ là bị dịch dòng). `--strict` không chặn `NEW`, nên trường hợp này lọt qua CI im lặng. Không nghiêm trọng (chỉ mất mốc baseline, không làm sai nội dung), nhưng là điểm yếu còn lại của mô hình dùng số dòng `.md` làm 1 phần key. Khắc phục (tuỳ chọn, xem mục "Citation ID ổn định" ngay dưới): gắn 1 ID cố định cho citation, không phụ thuộc số dòng.

### Citation ID ổn định (tuỳ chọn — khuyến nghị cho citation ở file hay bị sửa phía trên)

Thêm 1 dòng ngay PHÍA TRÊN dòng chứa citation (không có dòng trống ở giữa):

```
<!-- citation-id: order-cancel-admin -->
Evidence: `src/OrderService.java:42-60`
```

Khi có dòng này, baseline key dùng ID (`relMdPath#citationId|sourcePath:ranges`) thay cho số dòng `.md` — chèn/xoá dòng phía trên bao nhiêu cũng không làm citation bị "orphan" nữa. Dòng ID phải là dòng NGAY LIỀN TRƯỚC — nếu có bất kỳ dòng nào khác (kể cả không phải dòng trống) chèn vào giữa comment và citation, ID không còn được nhận, tự rơi về key theo số dòng `.md` như cũ (không crash, không báo lỗi). ID chỉ gồm chữ/số/`.`/`_`/`-`; sai cú pháp cũng tự fallback tương tự. Hoàn toàn tuỳ chọn — citation không có dòng này vẫn hoạt động y như trước, không cần migrate lại citation đã có sẵn trong các project thật.

**Dòng khai báo ID chỉ nên chứa đúng cú pháp comment này, không thêm gì khác** (VD không viết thêm giải thích hoặc 1 citation `` `file:line` `` khác ngay trên cùng dòng) — dòng bắt đầu bằng `<!-- citation-id:` luôn bị loại khỏi việc quét citation của chính nó (an toàn, không tạo citation "phantom" từ nội dung thừa), nhưng nếu có nội dung thừa thì ID sẽ không được nhận (không khớp cú pháp đầy đủ), citation ở dòng dưới lại fallback về key theo mdLine — mất tác dụng ổn định mà không báo lỗi gì.

## Yêu cầu

- Cần Node.js (chỉ dùng module có sẵn, không cần `npm install`). Git là tuỳ chọn (có thì tiện hơn/nhanh hơn, không có vẫn chạy được).

## Test

```bash
node --test AI-OS/06_Tooling/test/
```

Dùng `node:test`/`node:assert` có sẵn trong Node.js (≥18), không cần cài thêm gì. Test dùng thư mục tạm (`fs.mkdtempSync`), không đụng tới `AI-OS/Project/` thật. Sau khi sửa `check_citations.js`, chạy lại test này trước khi coi như xong — đặc biệt các hàm xử lý dòng/hash (`hashOfLines`, `checkCitation`) dễ sai off-by-one khi file có/không có newline cuối.

## Cách dùng chính: AI tự chạy sau mỗi lần sửa file (`--files`)

```bash
node AI-OS/06_Tooling/check_citations.js --files "path/to/FileVuaSua.java"
```

AI tự gọi lệnh này ngay sau khi sửa xong 1 file source, như 1 bước trong quy trình Docs bình thường (xem `CLAUDE.md` §5, `00_Core/AI_Workflow.md` bước 8, `02_AI_Skills/Docs_Drift_Check.md`) — **không phải việc "nhớ chạy định kỳ"**, vì để phải nhớ chính là honor-system đã gây ra vấn đề ban đầu. AI luôn biết chính xác file nào mình vừa sửa, không cần git gì cả — nếu file đó không được citation nào trỏ tới, lệnh tự thoát nhanh, gần như miễn phí.

## Chạy thủ công / định kỳ (bắt các trường hợp AI không tự thấy — xem "Giới hạn cần biết" ở trên)

```bash
# Quét toàn bộ, chỉ xem có gì lệch (không ghi gì)
node AI-OS/06_Tooling/check_citations.js

# Sau khi đã xác nhận/sửa xong các citation NEW — ghi lại làm baseline mới
node AI-OS/06_Tooling/check_citations.js --record

# Riêng citation STALE: đã đọc lại và xác nhận rule vẫn đúng thì mới thêm cờ này để ghi đè baseline
node AI-OS/06_Tooling/check_citations.js --record --force-accept-stale
```

Tuỳ chọn:
- `--files <a,b,c>` — chỉ check citation trỏ vào đúng các file này (không cần git, dùng cho AI tự gọi).
- `--dir <path>` — đổi thư mục quét (mặc định `AI-OS/Project`); baseline cũng được đọc/ghi ngay trong thư mục này. Đây phải là **thư mục đã tồn tại** trong root repo — tool chặn `../...`, path tuyệt đối ngoài repo và symlink/junction ra ngoài để `--record` không tạo baseline nhầm nơi. Ví dụ multi-app: `--dir .ai-os-core/AI-OS/Project`.
- `--record` — ghi hash hiện tại làm baseline mới cho citation `NEW` trong lần quét này (citation không đổi gì được giữ nguyên, không bị ghi lại `recordedAt` — tránh diff/conflict vô nghĩa khi nhiều dev/CI cùng `--record`). Citation `STALE` **mặc định KHÔNG được ghi đè** — baseline cũ giữ nguyên, vẫn tiếp tục bị flag ở lần check sau, cho tới khi thêm `--force-accept-stale`. `INVALID_RANGE`/`OUTSIDE_REPO`/`OUT_OF_RANGE`/`UNRESOLVED`/`AMBIGUOUS` không có hash hợp lệ nên luôn bị bỏ qua. Chủ ý: nếu để `--record` tự ghi đè STALE luôn, ai lỡ chạy `--record` ngay sau khi thấy STALE mà chưa thực sự đọc lại xem rule còn đúng không sẽ vô tình "nuốt" mất cảnh báo mãi mãi.
- `--force-accept-stale` — dùng cùng `--record`: xác nhận đã đọc lại nội dung của mọi citation đang `STALE` trong lần quét này và rule vẫn đúng, cho phép `--record` ghi đè baseline cho các citation đó.
- `--strict` — exit code 1 nếu có citation khả nghi: `STALE`/`INVALID_RANGE`/`OUTSIDE_REPO`/`UNRESOLVED`/`AMBIGUOUS`/`OUT_OF_RANGE` (dùng cho CI). Mặc định (không có flag này): chỉ cảnh báo, exit code luôn 0.
- `--json` — in kết quả dạng JSON.

**Các status có thể gặp:** `OK` (khớp baseline) · `STALE` (nội dung đổi so với baseline — cần `--record --force-accept-stale` sau khi xác nhận đúng để cập nhật baseline, `--record` đơn thuần sẽ bỏ qua) · `NEW` (chưa có baseline, cần `--record` sau khi xác nhận đúng) · `INVALID_RANGE` (range không tăng dần, không phải số an toàn, hoặc quá 10.000 dòng — sửa citation) · `OUTSIDE_REPO` (path source đi ra ngoài `--repo` — sửa citation hoặc chạy từ repo owner đúng) · `UNRESOLVED` (không tìm thấy file nguồn) · `AMBIGUOUS` (khớp ≥2 file, cần path rõ hơn) · `OUT_OF_RANGE` (dòng trích vượt quá số dòng thật của file — luôn bị flag bất kể baseline nói gì, **không ghi được vào baseline bằng `--record`**, phải tự sửa lại số dòng trong citation).

**Lần chạy đầu tiên** sẽ báo mọi citation hợp lệ (trong phạm vi dòng thật của file) là `NEW` (chưa có baseline) — đây là bình thường, không phải lỗi. Citation đã sai số dòng ngay từ đầu thì báo `OUT_OF_RANGE` thay vì `NEW`, cũng bình thường — không phải lỗi công cụ, chỉ là cần sửa citation trước khi ghi baseline được. Sau khi đọc qua 1 lượt xác nhận đúng, chạy `--record` để thiết lập mốc, từ đó các lần sau mới so sánh được.

## `rename_agent_file.js` — đổi tên file AI-instruction chính (VD `CLAUDE.md` → `AGENTS.md`)

Mỗi AI coding tool tự đọc 1 tên file khác nhau ở gốc project (Claude Code → `CLAUDE.md`, Codex CLI → `AGENTS.md`...). Nếu đổi tool, thay vì dò tay từng file trong `AI-OS/` đang nhắc tên cũ (dễ sót/lệch), chạy:

```bash
# Mặc định: chỉ xem trước sẽ đổi gì, KHÔNG sửa file thật nào (an toàn, giống check_citations.js
# mặc định chỉ cảnh báo, phải --record mới ghi)
node AI-OS/06_Tooling/rename_agent_file.js

# Áp dụng thật: đổi tên file gốc + sửa mọi chỗ nhắc literal tên cũ trong .md
node AI-OS/06_Tooling/rename_agent_file.js --apply
```

Mặc định `--from CLAUDE.md --to AGENTS.md` — đổi bằng `--from`/`--to` nếu dùng tool khác. `--from`/`--to` chỉ nhận tên file trần ở gốc repo (VD `AGENTS.md`, `.cursorrules`) — giá trị chứa `/`, `\`, hoặc `..` (path traversal, VD lỡ gõ `--to ../AGENTS.md` sẽ di chuyển file ra ngoài repo) hoặc trông như 1 cờ khác (VD gõ nhầm `--to --apply`) đều bị chặn với lỗi rõ ràng — không âm thầm chạy sai. Quét sống toàn bộ `.md` trong repo mỗi lần chạy (không dựa vào danh sách ghi sẵn nào cả) nên không thể lệch — nếu cả 2 file (`--from` và `--to`) cùng tồn tại (VD chủ ý dùng song song 2 tool), tool dừng lại không tự sửa gì, để tự kiểm tra tay.

**An toàn khi ghi lỗi giữa chừng (hết dĩa, quyền, process bị dừng):** với `--apply`, tool ghi nội dung mới ra file tạm cạnh mỗi file thật trước (`<file>.rename_agent_tmp`) — nếu ghi tạm lỗi ở bất kỳ file nào, huỷ toàn bộ và dọn sạch file tạm đã tạo, **không có file thật nào bị sửa nửa vời**. Chỉ khi mọi file tạm đã ghi xong hết, tool mới "swap" nhanh (rename — atomic) từng file tạm vào đúng vị trí file thật, và đổi tên file gốc (`CLAUDE.md` → `AGENTS.md`) sau cùng.

Vòng lặp swap này (nhiều phép `rename` liên tiếp) không phải 1 giao dịch atomic *duy nhất* — filesystem thường không có transaction bắc cầu nhiều file (trừ vài cơ chế đặc thù OS như Transactional NTFS đã bị deprecated, không đáng đánh đổi thêm độ phức tạp cho 1 tool chạy hiếm). Nếu bị kill đúng lúc đang swap, tối đa chỉ để lại vài file `.rename_agent_tmp` chưa kịp swap (không file nào bị ghi nửa vời, không mất nội dung) — **mỗi lần chạy, tool tự quét và tự hoàn tất mọi file `.rename_agent_tmp` sót lại từ lần trước trước khi làm việc khác**, không cần bạn can thiệp tay.

**Xác minh trước khi tự hoàn tất, tránh ghi đè sửa đổi thật của người khác:** mỗi file tạm kèm 1 manifest `<file>.rename_agent_tmp.json` ghi lại hash nội dung GỐC lúc file tạm được tạo. Nếu giữa 2 lần chạy có ai đó tự sửa trực tiếp file gốc (VD dev sửa nội dung nghiệp vụ trong lúc chờ), hash hiện tại sẽ khác hash đã lưu — tool phát hiện ra, **dừng ngay, không tự ghi đè**, để lại file tạm + manifest cho bạn tự so sánh và xử lý tay. Không có manifest kèm theo (VD sót lại từ bản cũ trước khi có cơ chế này) cũng bị coi là chưa xác minh được và xử lý như trên — an toàn hơn là tin nhầm.

## Loại 1 (auto-diff API.md/Database.md với code thật)

Chưa có script chung trong BASE vì cách trích endpoint/entity phụ thuộc framework (annotation Spring khác hẳn Express/Django). Khi 1 project cụ thể cần, viết script riêng theo đúng stack đó và đặt trong `AI-OS/Project/` (không đặt ở đây — đây là BASE dùng chung, không phải chỗ của code riêng project) — tham khảo pattern đã làm với `check_citations.js` (regex/parse + so sánh, không cần AI).
