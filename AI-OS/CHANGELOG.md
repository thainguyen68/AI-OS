# Changelog (AI-OS gốc)

> Tóm tắt ngắn mỗi lần BASE (`00_Core`, `02_AI_Skills`–`06_Tooling`, cùng khung `01_Tech_Knowledge`) đổi — dòng mới nhất lên trên, kèm ngày. Ghi khi merge PR vào AI-OS gốc (xem `02_AI_Skills/Multi_App_Bootstrap.md` mục "Khi nào đóng góp lên AI-OS gốc"). Lý do đầy đủ + phương án đã xem xét nằm trong PR/review của framework, không ghi vào `Project/Decision_Log.md` Local.

## 2026-08-08
- Làm rõ mô hình multi-app Core/submodule: phân tách BASE/Shared/Local, Core protected-PR, app loader đọc Core đã ghim, citation-owner + baseline Shared theo Core PR, và flow cập nhật pin Core qua app PR.

## 2026-08-06
- Bắt đầu ghi CHANGELOG này — không tái dựng lịch sử cũ, mốc bắt đầu là toàn bộ BASE hiện có tính tới ngày này.
- Thêm `02_AI_Skills/Multi_App_Bootstrap.md` (pattern AI-OS Core dùng chung qua git submodule cho hệ nhiều app riêng repo) — gồm branch+PR bắt buộc khi sửa Core, bảng reviewer theo loại nội dung, 2 tầng cập nhật (App↔Core cho Business/API/DB/Glossary, Core↔AI-OS gốc cho BASE), `CHANGELOG.md`/`status`/`last_review` cho nội dung Shared ở Core.
- `CLAUDE.md` §2: thêm bước đọc `04_Checklists/` + ghi chú path đổi khi dùng pattern nhiều app. §6: thêm nguyên tắc "BASE chỉ đổi ở AI-OS gốc, qua PR, khi đủ phổ quát".
