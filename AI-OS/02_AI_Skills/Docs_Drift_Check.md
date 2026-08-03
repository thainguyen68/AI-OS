# Skill: Docs Drift Check

## Bối cảnh — vì sao skill này tồn tại
Toàn bộ cơ chế "cập nhật tài liệu khi có thay đổi" (`CLAUDE.md` §5) dựa vào **honor system** — AI/người tự giác làm đúng lúc, không có gì tự động bắt lỗi. Thực tế đã xảy ra: citation `file:line` trong `Business.md`/`Domain/*.md`/`Architecture/*.md` bị lệch nhiều lần vì source file bị sửa sau đó (thêm field/param ở đầu file → mọi số dòng bên dưới lệch hết) — không ai phát hiện tới khi chạy audit thủ công tốn kém. Convention (VD: prefix `I` cho interface) bị vi phạm nhiều ngày không ai để ý — cùng 1 loại vấn đề.

Không thể tự động hoá 100%. Nhưng có 3 mức, và biết phân loại đúng giúp không tốn công audit thủ công vào phần máy làm được:

| Loại | Đặc điểm | Ai/cái gì xử lý |
|---|---|---|
| **1 — Dữ kiện cơ học** | Rút thẳng từ annotation/syntax code (`@RequestMapping`, `@Entity`...) | Script tự sinh + tự so sánh — auto-fix được thật |
| **2 — Cần báo động, không tự sửa được** | Citation `file:line` — biết được "có gì đó đổi" từ git, nhưng không hiểu ý nghĩa | Script tự **flag**, người/AI phải đọc lại và tự viết lại nội dung |
| **3 — Cần phán đoán, không tự động hoá được** | Lý do quyết định (`Decision_Log.md`), mô tả ý nghĩa rule, convention việc phạm cần hiểu ý định | Chỉ người/AI, không có tool nào thay được |

## Khi dùng — 2 lớp, không loại trừ nhau

**Lớp chính (bắt buộc, việc của AI, không cần git):** ngay sau khi AI sửa xong 1 file source, tự chạy `node AI-OS/06_Tooling/check_citations.js --files <đường dẫn file vừa sửa>` — nếu file đó không được citation nào trỏ tới, script tự thoát nhanh, không tốn gì. Đây là bước bắt buộc trong quy trình Docs (`00_Core/AI_Workflow.md` bước 8), giống hệt việc tự soát theo `Code_Review.md` — **không phải việc tuỳ chọn định kỳ**, vì để "định kỳ nhớ chạy" chính là honor-system đã gây ra 10 lỗi ban đầu. AI biết chính xác file nào mình vừa sửa, không cần hỏi git.

**Giới hạn đã biết, không có gì tự động bù được:** lớp chính ở trên chỉ trigger khi **AI (theo CLAUDE.md)** là bên sửa file. Người dùng tự sửa tay, dev khác dùng tool không đọc `CLAUDE.md`, hoặc code kéo về qua `git pull` — AI không "thấy" các thay đổi này để tự chạy check. Không có cơ chế tự động nào bù cho trường hợp này (đã cân nhắc git hook nhưng bỏ, vì thêm phụ thuộc git cho lợi ích nhỏ) — cách duy nhất là định kỳ tự chạy `node AI-OS/06_Tooling/check_citations.js` (không tham số, quét toàn bộ) trước khi coi 1 đợt bootstrap/audit là "xong".

## Quy trình

1. Chạy check (`--files <file vừa sửa>` nếu vừa sửa xong 1 file cụ thể, hoặc không tham số để quét toàn bộ — xem `06_Tooling/README.md`). Đây là Loại 2 — chỉ cho biết citation nào **khả nghi**, không cho biết nội dung đúng là gì. Lưu ý: tool dùng content-hash baseline (không phải git history), không cần git, không cần `AI-OS/` nằm trong git — lần chạy đầu tiên mọi citation sẽ là `NEW`, đó là bình thường.
2. Với mỗi citation bị flag `STALE`/`UNRESOLVED`/`AMBIGUOUS`:
   - Đọc lại đúng file/dòng nguồn ở trạng thái **hiện tại** (không tin vào số dòng cũ trong `.md`).
   - Xác nhận rule mô tả trong `.md` có còn đúng với code hiện tại không.
   - Nếu còn đúng nhưng chỉ lệch số dòng → sửa lại citation cho khớp.
   - Nếu logic đã đổi khác hẳn → viết lại rule, không chỉ sửa số dòng.
   - Nếu không còn tìm thấy logic đó nữa (đã xoá/refactor) → cân nhắc xoá rule khỏi `Business.md`, không để rule "ma" tồn tại.
   - Sau khi xử lý xong hết các citation trong đợt này, chạy `node AI-OS/06_Tooling/check_citations.js --record` để ghi lại baseline mới — nếu quên bước này, lần check sau vẫn báo lại y hệt vì baseline chưa được cập nhật.
3. Với Loại 1 (nếu project đã có script auto-diff API/DB riêng — xem `06_Tooling/README.md` mục Loại 1): chạy, đối chiếu output với `API.md`/`Database.md`, cập nhật trực tiếp phần bị thiếu/thừa — phần này KHÔNG cần bước đọc hiểu như Loại 2, chỉ cần đối chiếu 2 danh sách.
4. Convention violation (VD: thiếu prefix `I`, style không đúng `Coding_Convention.md`): không có script chung trong BASE cho việc này (đặc thù theo convention riêng từng project — có thể dùng linter/static analysis riêng nếu convention đó lint được, VD ESLint rule, Checkstyle rule; nếu không lint được, coi là Loại 3, review thủ công khi làm `Review_Code.md`).
5. Ghi lại vào `Decision_Log.md` nếu đợt drift-check này phát hiện rule đã sai từ lâu và việc sửa ảnh hưởng tới quyết định quan trọng trước đó.

## Checklist liên quan
- Không có checklist riêng — đây là skill vận hành/bảo trì tài liệu, không phải checklist đánh giá code.

## Output
- Danh sách citation cần xử lý (từ script), đã phân loại rõ: sửa số dòng thôi, hay viết lại rule, hay xoá rule.
- Không tự ý "coi như đã xong" chỉ vì script chạy — script chỉ thu hẹp phạm vi cần đọc lại, phần đọc lại và quyết định nội dung vẫn là việc của người/AI (Loại 3, xem bảng ở trên).
