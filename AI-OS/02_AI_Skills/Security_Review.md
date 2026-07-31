# Skill: Security Review

## Khi dùng
Đánh giá bảo mật cho code/API/luồng xử lý dữ liệu.

## Input cần có
- Đoạn code/luồng cần review, đặc biệt các điểm nhận input từ bên ngoài.

## Quy trình
1. Đối chiếu `04_Checklists/Security.md` (dựa theo OWASP Top 10).
2. Kiểm tra riêng: input validation, authz/authn, xử lý secret/credential, log có lộ dữ liệu nhạy cảm không.
3. Không tự ý "chấp nhận rủi ro" — mọi finding về security đều báo cáo, để user quyết định mức độ chấp nhận.

## Checklist liên quan
- `04_Checklists/Security.md`

## Output
- Danh sách lỗ hổng/rủi ro theo mức độ nghiêm trọng (Critical/High/Medium/Low), kèm đề xuất khắc phục.
