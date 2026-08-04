# Architecture — <Tên project>

## Tổng quan
{{Mô tả kiến trúc tổng thể: monolith/microservice/serverless...}}

## Sơ đồ thành phần
```mermaid
flowchart LR
    Client --> Gateway --> ServiceA
    ServiceA --> DB[(Database)]
```

## Các thành phần chính
| Thành phần | Vai trò | Công nghệ | Chi tiết |
|---|---|---|---|
| {{tên}} | {{vai trò}} | {{tech}} | (để trống nếu mô tả ngắn đủ ở đây; nếu component có ranh giới rõ, coupling thấp, thường thay đổi độc lập với phần còn lại — không chỉ vì file này dài (xem `CLAUDE.md` §5) — tách sang `Architecture/<TênComponent>.md` theo `05_Templates/Architecture_Component_Template.md` và ghi link ở đây) |

## Luồng dữ liệu chính
{{Mô tả luồng request/data quan trọng nhất}}

## Giao tiếp giữa các thành phần
{{Sync (REST/gRPC) / Async (queue/event) — nêu rõ đâu dùng cái nào và vì sao}}

## Ràng buộc & giới hạn đã biết
{{VD: giới hạn throughput, single point of failure, technical debt đã biết}}
