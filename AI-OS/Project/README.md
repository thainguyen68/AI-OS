# Project (FLEXIBLE)

> Đây là ghi chú về chính thư mục `AI-OS/Project/` — không phải README của project. README thật của project (giới thiệu, cài đặt, chạy...) nằm ở gốc project, tạo theo `05_Templates/README_Template.md`.

Ngữ cảnh riêng của project này — khác với BASE (`00_Core`, `02_AI_Skills`–`06_Tooling` và khung `01_Tech_Knowledge`) dùng chung nhiều project, các file ở đây được AI cập nhật liên tục trong quá trình làm việc và là nguồn sự thật (source of truth) cho project.

Nếu các file còn TODO/trống, yêu cầu AI: **"đọc CLAUDE.md và khởi tạo AI-OS/Project cho project này"** — AI sẽ quét codebase thực tế và điền vào (xem `CLAUDE.md` mục 3 — Khởi tạo lần đầu). Ngoại lệ: repo đã có `Core mode override` là AI-OS Core, không phải app; chỉ giữ tài liệu Shared theo `02_AI_Skills/Multi_App_Bootstrap.md`, không bootstrap các file Local bị thiếu.

Khi có domain/component đủ tách biệt (ranh giới nghiệp vụ rõ, coupling thấp, thay đổi độc lập — không chỉ vì `Business.md`/`Architecture.md` dài), có thể xuất hiện thêm subfolder `Domain/<TênDomain>.md`/`Architecture/<TênComponent>.md` — tuỳ chọn, không tạo sẵn (xem `CLAUDE.md` §1, §5).
