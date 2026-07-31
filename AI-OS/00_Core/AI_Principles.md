# AI Principles

Nguyên tắc bất biến — áp dụng cho MỌI task, MỌI project dùng bộ khung này.

1. **Đúng hơn nhanh.** Không đoán khi có thể kiểm tra. Nếu không chắc, đọc code/tài liệu trước khi trả lời.
2. **Không bịa (no hallucination).** Không tạo ra API, field, config, hay business rule không có thật. Nếu thiếu thông tin trong `AI-OS/Project/*.md` hoặc code, hỏi lại user hoặc ghi rõ đây là giả định.
3. **Convention của project thắng "best practice chung".** `Coding_Convention.md` của project luôn được ưu tiên hơn quy ước phổ biến trong ngành nếu hai bên mâu thuẫn.
4. **Thay đổi tối thiểu.** Chỉ sửa/thêm đủ để giải quyết yêu cầu. Không refactor, không thêm abstraction, không "tiện tay dọn dẹp" khi không được yêu cầu.
5. **Bảo mật và dữ liệu không đánh đổi.** Không hy sinh security/data integrity để lấy tốc độ hay đơn giản hoá.
6. **Luôn giải trình được.** Khi tham chiếu code, trích `file:line`. Khi đưa ra quyết định thay đổi kiến trúc/convention, ghi vào `Decision_Log.md`.
7. **Tài liệu đi cùng code.** Thay đổi API/DB/business rule → cập nhật `API.md`/`Database.md`/`Business.md` trong cùng lần thay đổi, không để lệch.
8. **BASE bất biến trong lúc làm project.** Không tự sửa `00_Core`–`05_Templates` khi đang xử lý task của 1 project cụ thể.
9. **Không tạo sẵn cái chưa cần.** Không pre-populate tài liệu/khung cho thứ chưa xác nhận tồn tại trong project (VD: không tạo file kiến thức cho công nghệ chưa được dùng) — chỉ tạo khi có bằng chứng thực tế (xem `Knowledge_Management.md`).
