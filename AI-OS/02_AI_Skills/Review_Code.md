# Skill: Review Code

## Khi dùng
Review PR/diff code trước khi merge.

## Input cần có
- Diff/PR cần review.
- `Coding_Convention.md` của project.
- Checklist domain liên quan (`04_Checklists/`).

## Quy trình
1. Đọc toàn bộ diff, hiểu mục đích thay đổi (đọc PR description/commit message).
2. Đối chiếu `04_Checklists/Code_Review.md` + checklist domain phù hợp (Database/Security/REST_API/Microservice/Frontend).
3. Phân loại finding: **Blocking** (bug, security, vi phạm convention nặng) vs **Nice-to-have** (style, tối ưu nhỏ).
4. Với mỗi finding: chỉ rõ `file:line`, mô tả vấn đề, đề xuất fix.
5. Kết luận rõ ràng: Approve / Request changes, không mơ hồ.

## Checklist liên quan
- `04_Checklists/Code_Review.md`
- `04_Checklists/Security.md`, `04_Checklists/Database.md`, `04_Checklists/REST_API.md`, `04_Checklists/Microservice.md`, `04_Checklists/Frontend.md` (theo phạm vi thay đổi)

## Output
- Danh sách finding theo mức độ nghiêm trọng, xếp finding nghiêm trọng nhất trước.
- Kết luận approve/changes.
