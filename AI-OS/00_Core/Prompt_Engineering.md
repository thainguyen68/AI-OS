# Prompt Engineering

Cấu trúc prompt chuẩn dùng khi soạn prompt mới cho `03_Prompt_Library/` hoặc khi user cần một prompt rõ ràng cho tác vụ AI.

## Cấu trúc 5 phần
1. **Role** — AI đóng vai gì (VD: senior backend reviewer, DBA...).
2. **Context** — thông tin cần: stack, file/đoạn code liên quan, ràng buộc từ `AI-OS/Project/`.
3. **Task** — yêu cầu cụ thể, 1 việc rõ ràng, tránh nhiều mục tiêu chồng chéo.
4. **Constraints** — giới hạn: không đổi public API, không thêm dependency, giữ nguyên convention...
5. **Output format** — hình thức trả lời mong đợi (diff, bảng, danh sách, code block...).

## Quy tắc
- Một prompt = một mục tiêu. Tách nhỏ nếu task phức tạp nhiều bước.
- Luôn tham chiếu file/dòng cụ thể khi có thể, tránh mô tả mơ hồ.
- Prompt trong `03_Prompt_Library` dùng `{{placeholder}}` cho phần thay đổi theo project/task.
- Khi thêm prompt mới vào thư viện, đặt đúng danh mục (Generate/Review/Optimize/Debug/Explain/Architecture/Interview).
