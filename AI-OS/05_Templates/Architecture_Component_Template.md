# Component: <Tên component> (VD: OrderService, Gateway, Notification)

> Tách từ `AI-OS/Project/Architecture.md` vì component này có ranh giới rõ, coupling thấp và thường thay đổi độc lập với phần còn lại (xem `CLAUDE.md` §5) — không chỉ vì file gốc dài. Sơ đồ tổng thể + danh sách thành phần vẫn nằm ở `Architecture.md`, không lặp lại ở đây.

## Vai trò
{{Component này chịu trách nhiệm gì, ranh giới với component khác}}

## Công nghệ
{{Stack cụ thể dùng cho component này, nếu khác với stack chung của project}}

## Luồng dữ liệu / API chính
{{Luồng request/data quan trọng nhất của riêng component này}}

## Giao tiếp với component khác
{{Sync (REST/gRPC) / Async (queue/event) — với component nào, vì sao}}

## Ràng buộc & giới hạn riêng
{{VD: giới hạn throughput, single point of failure, technical debt riêng của component này}}
