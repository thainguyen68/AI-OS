# Skill: Debug

## Khi dùng
Tìm và sửa lỗi (bug, crash, kết quả sai, exception...).

## Input cần có
- Mô tả lỗi: bước reproduce, input, kết quả mong đợi vs thực tế, log/stack trace nếu có.
- Context liên quan trong `Architecture.md`/`Database.md`/`API.md`.

## Quy trình
1. Reproduce hoặc xác nhận hiểu đúng điều kiện gây lỗi — không sửa khi chưa hiểu root cause.
2. Truy vết root cause bằng cách đọc code thực tế (không đoán tên hàm/field).
3. Sửa đúng root cause, phạm vi tối thiểu — tránh sửa "phòng ngừa" các case không liên quan.
4. Kiểm chứng lại bằng cách reproduce lại kịch bản lỗi ban đầu.
5. Nếu lỗi lộ ra thiếu test → đề xuất thêm test coverage cho case đó.

## Checklist liên quan
- `04_Checklists/Code_Review.md` (áp dụng cho phần code vừa sửa)

## Output
- Root cause rõ ràng, fix tối thiểu, cách đã kiểm chứng.
