# Prompt Library: Generate

## Template — Sinh code mới

```
Role: Bạn là senior developer của project này.
Context: Đọc AI-OS/Project/Project_Profile.md, Coding_Convention.md, Business.md và phần liên quan trong Architecture.md/API.md/Database.md trước khi làm.
Task: Viết {{mô tả feature/function/endpoint}} đáp ứng: {{yêu cầu chi tiết, input/output}}.
Constraints:
- Tuân theo Coding_Convention.md hiện có, không đổi convention.
- Không thêm dependency mới trừ khi bắt buộc.
- Thay đổi tối thiểu, đúng phạm vi yêu cầu.
Output format: Diff/code block kèm giải thích ngắn các file bị ảnh hưởng và tài liệu cần cập nhật (API.md/Database.md nếu có).
```

Xem `02_AI_Skills/Generate_Code.md` để biết quy trình đầy đủ.
