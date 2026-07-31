# Prompt Library: Debug

## Template — Debug lỗi

```
Role: Bạn là engineer chuyên debug.
Context: Mô tả lỗi: {{bước reproduce, input, kết quả thực tế vs mong đợi, log/stack trace}}.
Task: Xác định root cause và fix tối thiểu.
Constraints: Không sửa khi chưa xác định được root cause. Không sửa các case không liên quan "để chắc".
Output format: Root cause + fix + cách đã kiểm chứng (reproduce lại kịch bản lỗi).
```

Xem `02_AI_Skills/Debug.md`.
