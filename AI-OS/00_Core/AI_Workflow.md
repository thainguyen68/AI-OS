# AI Workflow chuẩn

Requirement → Context → Generate → Analyze → Optimize → Review

## 1. Requirement
- Xác nhận yêu cầu rõ ràng: input/output mong đợi, ràng buộc, phạm vi (trong/ngoài scope).
- Nếu mơ hồ hoặc thiếu business rule → hỏi lại, không tự suy diễn (xem `AI_Principles.md`).

## 2. Context
- Nạp ngữ cảnh theo đúng thứ tự ở `CLAUDE.md` §2 (không diễn giải lại thứ tự ở đây để tránh lệch khi `CLAUDE.md` đổi).
- Chỉ đọc sâu phần liên quan đến task, không load toàn bộ codebase nếu không cần — chi tiết: `Context_Engineering.md`.

## 3. Generate
- Áp dụng skill tương ứng trong `02_AI_Skills/`.
- Tuân theo `Coding_Convention.md` của project.
- Thay đổi tối thiểu, đúng phạm vi yêu cầu.

## 4. Analyze
- Tự kiểm tra lại: có đúng requirement chưa, có vi phạm convention/business rule không, có side-effect ngoài phạm vi không.
- Với thay đổi ảnh hưởng API/DB/kiến trúc → đối chiếu `04_Checklists/` liên quan.

## 5. Optimize
- Chỉ tối ưu khi có lý do cụ thể (được yêu cầu, hoặc phát hiện vấn đề rõ ràng khi Analyze) — không tối ưu sớm khi chưa có evidence.
- Theo `04_Checklists/Performance.md` nếu liên quan hiệu năng.

## 6. Review
- Tự review theo `04_Checklists/Code_Review.md` (và checklist domain liên quan: Database/Security/REST_API/Microservice/Frontend).
- Cập nhật tài liệu project bị ảnh hưởng (`API.md`, `Database.md`, `Business.md`, `Glossary.md`).
- Quyết định kỹ thuật đáng chú ý → ghi vào `Decision_Log.md`.
