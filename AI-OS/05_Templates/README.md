# 05_Templates (BASE)

Mẫu tài liệu dùng khi tạo file mới cho project (tại gốc project hoặc trong `AI-OS/Project/`).

| File | Dùng để tạo |
|---|---|
| `README_Template.md` | `README.md` ở **gốc project** (không phải `AI-OS/Project/README.md` — file đó là ghi chú về chính thư mục `AI-OS/Project/`) |
| `Architecture_Template.md` | `AI-OS/Project/Architecture.md` |
| `Architecture_Component_Template.md` | `AI-OS/Project/Architecture/<TênComponent>.md` — chỉ khi tách chi tiết 1 component ra khỏi `Architecture.md` (xem `CLAUDE.md` §3, §5) |
| `API_Template.md` | `AI-OS/Project/API.md` |
| `Domain_Template.md` | `AI-OS/Project/Domain/<TênDomain>.md` — chỉ khi tách rule riêng 1 domain ra khỏi `Business.md` (xem `CLAUDE.md` §3, §5) |
| `ERD_Template.md` | Sơ đồ ERD nhúng trong `AI-OS/Project/Database.md` |
| `Sequence_Diagram_Template.md` | Sequence diagram cho 1 luồng cụ thể (nhúng vào `Architecture.md` hoặc tài liệu riêng) |
| `Pull_Request_Template.md` | Template PR (copy vào `.github/PULL_REQUEST_TEMPLATE.md` nếu dùng GitHub) |
| `Release_Note_Template.md` | Ghi chú phát hành mỗi version |

🔒 Chỉ mở rộng, không sửa khi đang làm task riêng của 1 project.
