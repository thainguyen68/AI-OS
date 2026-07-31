# Sequence Diagram — <Tên luồng>

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant Service
    participant DB

    Client->>API: Request
    API->>Service: Xử lý
    Service->>DB: Query/Update
    DB-->>Service: Kết quả
    Service-->>API: Kết quả
    API-->>Client: Response
```

## Mô tả luồng
{{Giải thích từng bước, điều kiện rẽ nhánh nếu có}}

## Trường hợp lỗi
{{Các case lỗi chính và cách xử lý}}
