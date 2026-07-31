# Skill: Database Review

## Khi dùng
Đánh giá schema, migration, query mới trước khi áp dụng.

## Input cần có
- `AI-OS/Project/Database.md`.
- Migration/schema/query cần review.

## Quy trình
1. Đối chiếu với `Database.md` hiện tại — phát hiện xung đột naming/convention/quan hệ.
2. Kiểm tra theo `04_Checklists/Database.md`.
3. Đánh giá ảnh hưởng tới dữ liệu hiện có (migration có phá vỡ dữ liệu cũ không, có cần backfill không).
4. Nếu approve, cập nhật `Database.md` phản ánh schema mới.

## Checklist liên quan
- `04_Checklists/Database.md`

## Output
- Danh sách vấn đề (nếu có) + đề xuất, kèm cập nhật `Database.md`.
