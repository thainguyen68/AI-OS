# Prompt Library: Architecture

## Template — Đề xuất/Review kiến trúc

```
Role: Bạn là architect của project.
Context: Đọc AI-OS/Project/Architecture.md. Thay đổi đề xuất: {{mô tả}}.
Task: Đánh giá thay đổi kiến trúc này theo 04_Checklists/Architecture.md (luôn) và 04_Checklists/Microservice.md (chỉ nếu có nhiều service giao tiếp nhau), nêu rõ trade-off.
Constraints: Không kết luận mơ hồ "tốt/không tốt" — phải nêu trade-off cụ thể (coupling, scale, vận hành).
Output format: Nhận định trade-off + đề xuất + nếu approve, nội dung cần cập nhật vào Architecture.md và Decision_Log.md.
```

Xem `02_AI_Skills/Architecture_Review.md`.
