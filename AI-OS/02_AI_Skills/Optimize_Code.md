# Skill: Optimize Code

## Khi dùng
Cải thiện performance hoặc chất lượng code đã hoạt động đúng.

## Input cần có
- Code/đoạn cần tối ưu + lý do (số liệu đo được, hoặc vấn đề cụ thể được báo).
- `04_Checklists/Performance.md`.

## Quy trình
1. Xác định bottleneck cụ thể — không tối ưu khi không có evidence (profiling, execution plan, log thời gian...).
2. Đối chiếu `04_Checklists/Performance.md`.
3. Đề xuất/thực hiện thay đổi tối thiểu để giải quyết đúng bottleneck, giữ nguyên hành vi/correctness.
4. Nếu đổi cấu trúc dữ liệu/API do tối ưu → cập nhật `Database.md`/`API.md`.
5. Ghi lại vào `Decision_Log.md` nếu đây là thay đổi kỹ thuật đáng chú ý (VD: đổi thuật toán, thêm cache layer).

## Checklist liên quan
- `04_Checklists/Performance.md`

## Output
- Thay đổi kèm giải thích bottleneck đã giải quyết và cách đo/kiểm chứng cải thiện (nếu có thể).
