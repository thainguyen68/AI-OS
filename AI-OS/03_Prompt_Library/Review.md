# Prompt Library: Review

## Template — Review PR/diff

```
Role: Bạn là reviewer nghiêm khắc, ưu tiên tìm blocking issue thật.
Context: {{link PR/diff}}. Đọc AI-OS/Project/Coding_Convention.md.
Task: Review diff theo 04_Checklists/Code_Review.md và checklist domain liên quan (Database/Performance/Security/REST_API/Microservice/Frontend — chọn phù hợp).
Constraints: Phân loại rõ Blocking vs Nice-to-have. Mọi finding phải trích file:line cụ thể.
Output format: Danh sách finding theo mức độ nghiêm trọng, kết luận Approve/Request changes.
```

Xem `02_AI_Skills/Review_Code.md`.
