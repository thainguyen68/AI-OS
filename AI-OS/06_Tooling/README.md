# 06_Tooling (BASE)

Công cụ tự động hoá cho phần "Loại 1/Loại 2" trong quy trình chống trôi tài liệu (xem `02_AI_Skills/Docs_Drift_Check.md`). Khác với các thư mục BASE khác (toàn `.md`), đây là script thật chạy được.

## `check_citations.js` — Loại 2: phát hiện citation `file:line` bị lệch

**Vấn đề nó giải quyết:** `Business.md`/`Decision_Log.md` trích dẫn business rule kèm `` `path/to/File.java:12-34` ``. Nếu source file đó bị sửa sau khi trích dẫn được viết (thêm dòng, đổi thứ tự field...), số dòng trích có thể không còn đúng nữa — nhưng không ai/không gì phát hiện cho tới khi tự tay đọc lại hoặc chạy audit tốn kém.

**Không phụ thuộc git để hoạt động.** Mặc định `AI-OS/` (và `CLAUDE.md`) được **track trong git như mọi file dự án khác** — không tự động bị gitignore, để `Business.md`/`Decision_Log.md`... có lịch sử và được chia sẻ chung qua git như 1 nguồn sự thật. Tool vẫn hoạt động đúng dù project có git hay không (không dùng git blame trên file `.md`, không *bắt buộc* phải chạy trong git repo) — git (nếu có) chỉ là tiện ích tăng tốc, không phải điều kiện cần. Cơ chế:

1. Quét mọi citation `` `path:line` `` trong file `.md` (mặc định: `AI-OS/Project/`).
2. Khi 1 citation được xác nhận đúng, ghi lại hash nội dung của đúng vùng dòng đó vào file baseline local `AI-OS/Project/.citation_baseline.json` (chạy `--record`). Baseline đặt trong `Project/` (FLEXIBLE) — không đặt trong `06_Tooling/` (BASE) vì folder BASE bị đồng bộ nguyên khối (xoá + copy lại) mỗi khi cập nhật từ bản gốc, sẽ xoá mất baseline nếu đặt nhầm chỗ.
3. Lúc check: đọc lại nội dung HIỆN TẠI của đúng vùng dòng đó, hash lại, so với baseline đã ghi — khác nhau → flag **STALE**. Thuần đọc file trên đĩa, không cần git.
4. Git (nếu có) chỉ còn là tiện ích: tìm nhanh source file thật khi path trong citation không khớp trực tiếp (`git ls-files`). Không có git → tự fallback quét thư mục, vẫn chạy đúng, chỉ chậm hơn 1 chút.

**Nó KHÔNG làm được:** tự viết lại nội dung rule cho đúng. Việc đó cần đọc hiểu ý nghĩa business — luôn cần người/AI (xem `Docs_Drift_Check.md`).

**Nếu bạn chủ động gitignore `AI-OS/`** (tuỳ chọn, KHÔNG phải mặc định — VD muốn giữ hoàn toàn local/riêng tư, không muốn business rule lộ qua git): đánh đổi là mỗi dev có bản `Business.md`/baseline **riêng, không chia sẻ**. Nhiều dev cùng làm 1 project sẽ phải tự bootstrap riêng, không ai tự động thừa hưởng bản của người khác — mất đi lợi ích "1 nguồn sự thật dùng chung" mà cách track bình thường (mặc định) có được. Đây là đánh đổi có chủ ý của riêng lựa chọn gitignore, không áp dụng nếu bạn giữ mặc định.

**Giới hạn cần biết:** cơ chế duy nhất là AI tự gọi `--files` sau khi NÓ sửa file — nên chỉ bắt được drift do chính AI (đang theo `CLAUDE.md`) gây ra. Người tự sửa tay, tool khác không đọc `CLAUDE.md`, hoặc code kéo về qua `git pull` sẽ không tự trigger check — cần tự chạy `check_citations.js` (không tham số, quét toàn bộ) định kỳ để bắt các trường hợp đó, không có gì tự động làm thay.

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

# Sau khi đã xác nhận/sửa xong các citation — ghi lại làm baseline mới
node AI-OS/06_Tooling/check_citations.js --record
```

Tuỳ chọn:
- `--files <a,b,c>` — chỉ check citation trỏ vào đúng các file này (không cần git, dùng cho AI tự gọi).
- `--dir <path>` — đổi thư mục quét (mặc định `AI-OS/Project`).
- `--record` — ghi hash hiện tại làm baseline mới cho mọi citation được quét.
- `--strict` — exit code 1 nếu có citation khả nghi (dùng cho CI).
- `--json` — in kết quả dạng JSON.

**Lần chạy đầu tiên** sẽ báo mọi citation là `NEW` (chưa có baseline) — đây là bình thường, không phải lỗi. Sau khi đọc qua 1 lượt xác nhận đúng, chạy `--record` để thiết lập mốc, từ đó các lần sau mới so sánh được.

## Loại 1 (auto-diff API.md/Database.md với code thật)

Chưa có script chung trong BASE vì cách trích endpoint/entity phụ thuộc framework (annotation Spring khác hẳn Express/Django). Khi 1 project cụ thể cần, viết script riêng theo đúng stack đó và đặt trong `AI-OS/Project/` (không đặt ở đây — đây là BASE dùng chung, không phải chỗ của code riêng project) — tham khảo pattern đã làm với `check_citations.js` (regex/parse + so sánh, không cần AI).
