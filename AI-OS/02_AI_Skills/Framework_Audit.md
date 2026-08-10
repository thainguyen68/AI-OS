# Skill: Framework Audit

## Khi dùng
Sau 1 phiên làm việc thêm/sửa **nhiều** rule vào `00_Core`/`CLAUDE.md` (BASE), hoặc khi user yêu cầu "kiểm tra lại toàn bộ AI-OS" — không phải việc làm mỗi task, không chạy tự động theo lịch (không có gì đứng ra kích hoạt "định kỳ" thật trong môi trường này, xem `AI_Principles.md`/`Docs_Drift_Check.md` về hạn chế honor-system).

Khác với `Docs_Drift_Check.md` (kiểm tra citation `file:line` trong `Project/*.md` bị lệch so với **code**): skill này kiểm tra tính nhất quán **nội bộ giữa các file BASE** (CLAUDE.md, 00_Core, 02_AI_Skills...) và tình trạng phiên bản BASE đã được nhận ở Core/app.

## Input cần có
- Danh sách rule/tính năng mới vừa thêm trong phiên làm việc gần đây (để biết cần rà chỗ nào).

## Quy trình
Rà đủ 7 loại vấn đề dưới — không cần state machine/tag riêng, xử lý trực tiếp ngay khi tìm thấy:

1. **Tham chiếu chéo sai**: mọi chỗ trích "§X"/"bước Y"/tên file phải khớp đúng nội dung thật hiện tại — không suy diễn, đọc trực tiếp để xác nhận (`AI_Principles.md` #1).
2. **Rule trùng (duplication)**: rule/danh sách nào bị **chép nguyên văn** (hoặc diễn đạt khác chữ nhưng cùng nội dung) ở ≥2 file thay vì link về 1 nguồn — vi phạm one-source-of-truth (`Knowledge_Management.md`). Nếu ≥2 rule ở các file khác nhau cùng nói về 1 loại vấn đề (VD nhiều rule validate khác domain nhưng cùng pattern) — gộp phần chung vào 1 chỗ (thường là rule tổng quát ở BASE hoặc mục "Rule chung" của `Business.md`), chỗ cũ chỉ giữ phần khác biệt/link về bản gộp. Không cần khái niệm "Principle/Derived Rule" riêng — làm đúng thao tác này là đủ.
3. **Rule mâu thuẫn**: 2 chỗ nói khác nhau (không phải giống nhau) về cùng 1 vấn đề — không phải lỗi trùng, mà là lỗi thật cần chọn đúng 1 bên. Xác định bản đúng theo thứ tự ưu tiên `CLAUDE.md` §2 hoặc theo quyết định gần nhất trong `Decision_Log.md`, sửa/xoá bản sai — không để cả 2 cùng tồn tại chờ AI tự đoán.
4. **Rule không còn dùng / đã bị thay thế**: nội dung cũ mà 1 rule mới hơn đã thay thế hoàn toàn ý nghĩa, nhưng bản cũ chưa bị xoá. Xoá thẳng bản cũ — không cần đánh dấu "DEPRECATED"/"ARCHIVED" hay giữ lại chờ dọn sau (giữ rule chết trong file đang đọc chính là nguồn gây rối, không phải giải pháp). Nếu thay đổi đáng ghi nhớ, ghi lý do vào `Decision_Log.md` — đó đã là nơi lưu lịch sử, không cần thêm state riêng.
5. **Rule/file quá dài**: 2 cấp — (a) **1 rule đơn lẻ** dài bất thường so với các rule khác cùng file (thường do nhồi cả context/rationale vào 1 câu) → rút gọn, phần lý do dài đưa vào **Why** ngắn hoặc bỏ nếu không cần; (b) **cả file** vượt ngưỡng ~300 dòng (`Business.md`/`Architecture.md`, hoặc `Domain/*.md`/`Architecture/*.md` đã tách) → đó chỉ là tín hiệu nhắc rà lại, không phải lệnh tách ngay: kiểm tra đúng 3 tiêu chí ở `CLAUDE.md` §5 (ranh giới rõ — nghiệp vụ cho Domain, module/service cho Architecture —, coupling thấp, thay đổi độc lập) — chỉ tách khi đạt tiêu chí; nếu nội dung vẫn thuộc 1 domain/API duy nhất, giữ nguyên file, ưu tiên rút gọn theo (a) trước.
6. **Rule chốt bằng lời chưa viết lại vào file** — quyết định user chốt trực tiếp trong hội thoại (VD đổi 1 nguyên tắc, siết 1 rule) nhưng chưa được ghi vào `CLAUDE.md`/`00_Core`/`Decision_Log.md` trong CÙNG phiên. Không có cơ chế tự động bắt được loại này (khác citation, không phải `file:line`) — chỉ rà được bằng cách đọc lại hội thoại/rule miệng gần nhất và so với nội dung file hiện tại.
7. **Nguồn gốc/phiên bản BASE**: xác định repo AI-OS gốc, đọc `AI-OS/CHANGELOG.md` và PR/commit đã pin để biết Core/app đang nhận tới mốc nào. BASE cần kiểm gồm `00_Core`, `02_AI_Skills`–`06_Tooling`, cùng `01_Tech_Knowledge/README.md` + `_Template.md`; từng `<Tech>.md` là Local nên không so sánh/sync như BASE. Với Core, xác nhận root `CLAUDE.md` còn đủ marker `CORE-MODE-OVERRIDE` khi merge BASE mới. Không dùng `diff -rq` (không portable trên PowerShell và không phản ánh các biến thể file instruction được hỗ trợ). Nếu phát hiện Core/app chưa nhận thay đổi BASE cần thiết, **đề xuất** PR cập nhật theo `Multi_App_Bootstrap.md`; không tự copy/sync tất cả project trong lượt audit.

Với phạm vi rộng (nhiều file, nhiều tính năng mới trong 1 phiên), nên dùng nhiều agent độc lập kiểm tra song song từng mục trên rồi tổng hợp — 1 agent tự đọc tuần tự dễ bỏ sót, đặc biệt mục 3 và 6 (đòi hỏi so sánh Ý NGHĨA giữa nhiều nơi, không phải chỉ so khớp chữ).

## Checklist liên quan
- Không có checklist riêng — đây là skill vận hành/bảo trì framework, không phải checklist đánh giá code.

## Output
- Danh sách vấn đề tìm được theo đúng 7 loại trên, xếp theo mức nghiêm trọng, kèm `file:line` cụ thể.
- Sửa ngay các lỗi rõ ràng trong phạm vi repo/PR đang được user giao (tham chiếu sai, trùng lặp, rule chết). Với rule mơ hồ/cần quyết định (VD mâu thuẫn chưa rõ bên nào đúng), hỏi lại user trước khi sửa — không tự chọn bên thắng.
- Nếu sửa BASE, ghi changelog và đề xuất các Core/app nhận bản mới qua PR riêng; không tự thay đổi mọi project đang dùng framework.
