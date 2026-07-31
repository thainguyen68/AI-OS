# ERD — <Tên project>

```mermaid
erDiagram
    ENTITY_A ||--o{ ENTITY_B : "quan hệ"
    ENTITY_A {
        uuid id PK
        string name
    }
    ENTITY_B {
        uuid id PK
        uuid entity_a_id FK
    }
```

## Giải thích quan hệ
- {{Entity A - Entity B}}: {{ý nghĩa quan hệ, 1-1/1-n/n-n}}

## Ghi chú
- {{Ràng buộc đặc biệt, soft delete, audit field chung...}}
