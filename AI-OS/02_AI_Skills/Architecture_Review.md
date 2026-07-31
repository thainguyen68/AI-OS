# Skill: Architecture Review

## Khi dùng
Đánh giá thay đổi kiến trúc, thêm service mới, đổi pattern giao tiếp giữa các thành phần.

## Input cần có
- `AI-OS/Project/Architecture.md`.
- Đề xuất/thay đổi kiến trúc cần review.

## Quy trình
1. Đối chiếu với `Architecture.md` hiện tại — xác định thay đổi này mở rộng hay phá vỡ kiến trúc hiện có.
2. Kiểm tra theo `04_Checklists/Architecture.md` (áp dụng mọi kiến trúc — phân tách trách nhiệm, coupling, khả năng mở rộng).
3. Nếu kiến trúc có nhiều service giao tiếp với nhau, kiểm tra thêm `04_Checklists/Microservice.md` (ranh giới service, giao tiếp, dữ liệu). Với monolith/serverless không có service riêng biệt, bỏ qua bước này.
4. Đánh giá trade-off (coupling, khả năng scale, độ phức tạp vận hành) — nêu rõ, không chỉ nói "tốt/không tốt".
5. Nếu approve, cập nhật `Architecture.md` và ghi quyết định vào `Decision_Log.md`.

## Checklist liên quan
- `04_Checklists/Architecture.md` (luôn)
- `04_Checklists/Microservice.md` (chỉ khi có nhiều service giao tiếp nhau)

## Output
- Nhận định trade-off rõ ràng + cập nhật tài liệu liên quan.
