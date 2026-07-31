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
| Thành phần | Vai trò | Công nghệ |
|---|---|---|
| {{tên}} | {{vai trò}} | {{tech}} |

## Luồng dữ liệu chính
{{Mô tả luồng request/data quan trọng nhất}}

## Giao tiếp giữa các thành phần
{{Sync (REST/gRPC) / Async (queue/event) — nêu rõ đâu dùng cái nào và vì sao}}

## Ràng buộc & giới hạn đã biết
{{VD: giới hạn throughput, single point of failure, technical debt đã biết}}
