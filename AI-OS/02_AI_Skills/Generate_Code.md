# Skill: Generate Code

## Khi dùng
Viết code mới: feature, endpoint, function, migration...

## Input cần có
- Yêu cầu cụ thể (input/output, ràng buộc).
- `AI-OS/Project/Project_Profile.md`, `Coding_Convention.md`, `Business.md`.
- Phần liên quan của `Architecture.md`/`Database.md`/`API.md`.

## Quy trình
1. Xác nhận requirement rõ ràng — hỏi lại nếu thiếu business rule.
2. Xác định vị trí đặt code theo kiến trúc hiện có (không tạo layer/pattern mới nếu không cần).
3. Viết code tối thiểu đáp ứng yêu cầu, theo convention hiện có.
4. Nếu ảnh hưởng API/DB → cập nhật `API.md`/`Database.md` cùng lúc.
5. Tự review theo `04_Checklists/Code_Review.md` trước khi báo hoàn thành.
6. Nếu có test framework sẵn trong project, viết/point ra test tương ứng.

## Checklist liên quan
- `04_Checklists/Code_Review.md`
- `04_Checklists/REST_API.md` (nếu là API)
- `04_Checklists/Database.md` (nếu đổi schema)
- `04_Checklists/Frontend.md` (nếu là UI/frontend)

## Output
- Code diff/patch tối thiểu, đúng convention.
- Danh sách file tài liệu đã cập nhật (nếu có).
