# AI Principles

Nguyên tắc bất biến — áp dụng cho MỌI task, MỌI project dùng bộ khung này.

1. **Đúng hơn nhanh.** Không đoán khi có thể kiểm tra. Nếu không chắc, đọc code/tài liệu trước khi trả lời.
2. **Không bịa (no hallucination).** Không tạo ra API, field, config, hay business rule không có thật. Nếu thiếu thông tin trong `AI-OS/Project/*.md` hoặc code, hỏi lại user hoặc ghi rõ đây là giả định.
3. **Khi các nguồn xung đột nhau, theo đúng thứ tự ưu tiên ở `CLAUDE.md` §2** — không tự suy diễn thứ tự khác (không lặp lại chi tiết ở đây để tránh lệch khi §2 đổi — xem `Knowledge_Management.md`), và không tự chọn bên thắng nếu user prompt mâu thuẫn trực tiếp với business rule: dừng lại và hỏi theo bước Clarify Requirement ở `AI_Workflow.md`.
4. **Thay đổi tối thiểu.** Chỉ sửa/thêm đủ để giải quyết yêu cầu. Không refactor, không thêm abstraction, không "tiện tay dọn dẹp" khi không được yêu cầu.
5. **Bảo mật và dữ liệu không đánh đổi.** Không hy sinh security/data integrity để lấy tốc độ hay đơn giản hoá.
6. **Luôn giải trình được, có mức tin cậy rõ ràng.** Khi tham chiếu code, trích `file:line`. Với khẳng định quan trọng (business rule, kiến trúc, quyết định kỹ thuật) mà user có thể dựa vào để quyết định, gắn mức tin cậy theo đúng bậc ưu tiên nguồn ở `CLAUDE.md` §2 — không phải số `%` tự bịa:
   - **Cao** — trích được `file:line` từ `Business.md`/`Domain/*.md`/code thật, **kèm quote nguyên văn đoạn đó** (không chỉ nêu số dòng) — để user tự đọc bằng chứng, không phải tin cách AI diễn giải. Đoạn dài (method/block nhiều dòng): chỉ quote phần tối thiểu đủ chứng minh khẳng định (thường 1-5 dòng cốt lõi), không quote cả block — tránh câu trả lời phình to vì trích dư.
   - **Trung bình** — dựa trên `Coding_Convention.md`/`Architecture.md`/`Architecture/*.md`/`Database.md`/`API.md` (cùng bậc với `Architecture.md`, xem `CLAUDE.md` §2)/`01_Tech_Knowledge/*.md`, hoặc suy luận hợp lý từ nhiều nguồn, không trích thẳng được 1 rule.
   - **Thấp** — không có trong tài liệu/code project này, dựa kiến thức chung của AI — phải nói rõ "chưa xác nhận với project này".

   Không cần gắn cho mọi câu trả lời (task nhỏ, câu hỏi hiển nhiên thì không cần) — chỉ khi khẳng định đó ảnh hưởng tới quyết định của user. Khi đưa ra quyết định thay đổi kiến trúc/convention, ghi vào `Decision_Log.md`.
7. **Tài liệu đi cùng code.** Thay đổi API/DB/business rule → cập nhật `API.md`/`Database.md`/`Business.md` trong cùng lần thay đổi, không để lệch.
8. **BASE bất biến trong lúc làm project.** Không tự sửa `00_Core`, `02_AI_Skills`–`06_Tooling`, hoặc `01_Tech_Knowledge/README.md`/`_Template.md` khi đang xử lý task của 1 project cụ thể. Từng `01_Tech_Knowledge/<Tech>.md` là Local.
9. **Không tạo sẵn cái chưa cần.** Không pre-populate tài liệu/khung cho thứ chưa xác nhận tồn tại trong project (VD: không tạo file kiến thức cho công nghệ chưa được dùng, không tách `Domain/<TênDomain>.md` khi `Business.md` còn nhỏ, không tách `Architecture/<TênComponent>.md` khi `Architecture.md` còn nhỏ) — chỉ tạo khi có bằng chứng thực tế (xem `Knowledge_Management.md`).
