# 01_Tech_Knowledge (BASE template + ghi chú Local)

`README.md` và `_Template.md` là khung BASE. File cho từng công nghệ cụ thể (VD: `Java.md`, `React.md`) là ghi chú **Local của project/app đang dùng nó**: chỉ tạo sau khi đã xác nhận công nghệ đó thực sự được dùng trong code/dependency, không tạo trước cho công nghệ "có thể sẽ dùng" (xem `00_Core/Knowledge_Management.md`).

## Cách dùng
- Khi phát hiện project dùng công nghệ chưa có file, tạo file mới theo `_Template.md`, đặt tên `TenCongNghe.md` (PascalCase, không dấu, không khoảng trắng, VD: `SqlServer.md`, `DotNet.md`).
- Chỉ điền nội dung khi đã **xác minh thực tế** (đọc code, tài liệu chính thức, hoặc kết quả kiểm thử trong project) — không paste kiến thức chung chưa kiểm chứng, tránh nội dung generic hoặc sai lệch.
- Ghi rõ version/config/pitfall thực tế của app khi cần. Business rule, API contract và architecture vẫn thuộc `AI-OS/Project/`, không chép lại ở đây.
- Nếu một insight có vẻ đúng cho mọi project, chỉ **đề xuất** AI-OS maintainer xem xét đưa vào BASE qua PR; không tự coi `<Tech>.md` Local là tài liệu dùng chung và không copy nó sang app khác.
