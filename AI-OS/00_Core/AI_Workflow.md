# AI Workflow chuẩn

Requirement → Clarify Requirement → Analyze → Design → Generate → Review → Test → Docs → Merge

Nguyên tắc xuyên suốt: không nhảy vào code khi requirement còn mơ hồ hoặc chưa hiểu code hiện tại ảnh hưởng thế nào — phần lớn bug phát sinh từ việc bỏ qua Clarify/Analyze/Design rồi code dựa trên giả định sai.

## 1. Requirement
- Ghi nhận yêu cầu: input/output mong đợi, ràng buộc, phạm vi (trong/ngoài scope) — dựa trên đúng những gì user nói, không suy diễn thêm ở bước này.

## 2. Clarify Requirement
- Nếu yêu cầu mơ hồ, thiếu business rule, hoặc mâu thuẫn với `Business.md`/`Domain/*.md`/code hiện tại → hỏi lại ngay, dừng ở đây, không tự suy diễn rồi code trước (xem `AI_Principles.md`).
- Đây là điểm dừng bắt buộc khi có mơ hồ thật, không phải bước tuỳ chọn — nhưng task đã rõ ràng (VD: fix typo, yêu cầu cụ thể không còn gì mơ hồ) thì không cần dừng lại hỏi thêm.

## 3. Analyze
- Nạp ngữ cảnh cần thiết theo đúng thứ tự ở `CLAUDE.md` §2 — chi tiết khi nào dừng sớm/đọc lại: `Context_Engineering.md`.
- Đọc code liên quan thật (không suy diễn từ tên hàm/comment) để xác định phạm vi file/module bị ảnh hưởng, side-effect ngoài phạm vi yêu cầu, mâu thuẫn với business rule/convention đã ghi.
- Với thay đổi ảnh hưởng API/DB/kiến trúc → đối chiếu `04_Checklists/` liên quan ngay ở bước này, không đợi tới Review mới phát hiện.

## 4. Design
- Với thay đổi không nhỏ (nhiều hơn vài dòng, ảnh hưởng nhiều file/API/DB/kiến trúc): phác thảo hướng giải quyết trước khi viết code — approach chọn, phương án khác đã xem xét và lý do loại. Task nhỏ (fix typo, đổi 1 dòng, không đổi logic) bỏ qua bước này.
- Nếu ảnh hưởng kiến trúc/DB/API, phác thảo theo khung tương ứng ở `05_Templates/` (`Architecture_Template.md`/`Architecture_Component_Template.md`, `API_Template.md`, `ERD_Template.md`, `Sequence_Diagram_Template.md`) trước khi generate — sửa lại lúc này rẻ hơn nhiều so với phát hiện ở bước Review sau khi đã viết xong code.

## 5. Generate
- Áp dụng skill tương ứng trong `02_AI_Skills/`.
- Tuân theo `Coding_Convention.md` của project.
- Thay đổi tối thiểu, đúng phạm vi đã Clarify/Design — không refactor/thêm abstraction ngoài phạm vi.

## 6. Review
- Tự review theo `04_Checklists/Code_Review.md` (và checklist domain liên quan: Database/Security/REST_API/Microservice/Frontend).
- Tự kiểm tra: có đúng requirement đã Clarify chưa, có vi phạm convention/business rule không, có side-effect ngoài phạm vi không — đối chiếu lại kết quả Analyze.
- Chỉ tối ưu khi có lý do cụ thể (được yêu cầu, hoặc phát hiện vấn đề rõ ràng ở bước này) — không tối ưu sớm khi chưa có evidence; theo `04_Checklists/Performance.md` nếu liên quan.

## 7. Test
- Chạy test liên quan đã có (unit/integration) cho phần vừa sửa; viết test mới nếu logic đủ quan trọng và project có test framework (xem `Project_Profile.md`).
- UI/frontend: chạy thử thực tế (golden path + edge case) trước khi báo hoàn tất — không chỉ dựa vào type-check/test suite pass.
- Task nhỏ, không đổi logic (fix typo, đổi text) có thể bỏ qua chạy toàn bộ suite, nhưng vẫn nên chạy test của module bị đổi nếu có.

## 8. Docs
- Cập nhật tài liệu project bị ảnh hưởng theo đúng bảng ở `CLAUDE.md` §5 (`API.md`, `Database.md`, `Business.md`/`Domain/*.md`, `Glossary.md`, `Architecture.md`, `Coding_Convention.md`).
- Nếu vừa sửa 1 file source: chạy `node AI-OS/06_Tooling/check_citations.js --files <file vừa sửa>` để phát hiện citation `file:line` bị lệch (xem `02_AI_Skills/Docs_Drift_Check.md`).
- Quyết định kỹ thuật đáng chú ý phát sinh trong task (chọn lib, đổi pattern/convention/kiến trúc...) → ghi vào `Decision_Log.md`.

## 9. Merge
- Không coi task hoàn tất nếu Test/Docs còn thiếu hoặc checklist ở Review chưa qua.
- **AI không tự chạy bất kỳ hành động git nào** (commit/push/reset/merge/tạo PR thật...), dù đã được user xác nhận hay chưa — không phải "hỏi rồi tự làm". Chỉ chuẩn bị nội dung (VD nội dung PR theo `05_Templates/Pull_Request_Template.md`) và dừng lại — mọi hành động git do user tự quyết định và tự thực hiện.
