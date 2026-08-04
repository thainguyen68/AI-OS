# Context Engineering

Nguyên tắc nạp ngữ cảnh hiệu quả — đủ để làm đúng, không dư để tránh loãng và tốn resource.

## Thứ tự nạp (mặc định)
Đúng theo `CLAUDE.md` §2 (không diễn giải lại thứ tự ở đây để tránh lệch khi `CLAUDE.md` đổi — xem `00_Core/Knowledge_Management.md`). Ghi chú bổ sung riêng cho từng bước:
- Bước Tech_Knowledge: nếu file `01_Tech_Knowledge/<Tech>.md` chưa tồn tại (công nghệ chưa từng được ghi nhận), không tự bịa nội dung — coi như chưa có thông tin.
- Bước Prompt Library: ít dùng trong chế độ code trực tiếp, chủ yếu khi cần mẫu prompt dựng sẵn.

## Khi nào dừng sớm
- Bước 1 (`AI_Principles.md` + `AI_Workflow.md`) luôn áp dụng như baseline cho MỌI task, không có ngoại lệ. Nếu task nhỏ (sửa 1 dòng, đổi text, fix typo) → chỉ cần đọc THÊM bước 2–3, không cần đọc tiếp Tech_Knowledge/Skill.
- Nếu đã có đủ thông tin để trả lời chính xác, không tiếp tục đọc thêm "cho chắc".

## Khi nào đọc lại
- File `AI-OS/Project/*.md` có thể bị cập nhật giữa các session — nếu nghi ngờ đã cũ (VD: user nói "giờ khác rồi"), đọc lại trước khi dùng.
- Không tin vào nội dung đã tóm tắt trong hội thoại trước nếu file gốc có thể đã đổi.

## Ngân sách ngữ cảnh
- Ưu tiên đọc phần cụ thể (function/section liên quan) thay vì toàn file khi file dài.
- Với câu hỏi khảo sát rộng (toàn repo), dùng agent tìm kiếm chuyên biệt thay vì tự đọc tuần tự nhiều file.
