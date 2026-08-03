# AI Best Practices (thực hành hằng ngày)

Checklist ngắn áp dụng mỗi khi generate/sửa code, bổ sung cho `AI_Principles.md` ở mức thực thi.

- [ ] Đọc convention/style hiện có trong file lân cận trước khi viết code mới, bắt chước theo, không áp style cá nhân.
- [ ] Không thêm dependency/thư viện mới nếu chưa cần thiết hoặc chưa được xác nhận.
- [ ] Không tạo abstraction/helper cho use-case chỉ dùng 1 lần.
- [ ] Không thêm try/catch, validate, fallback cho tình huống không thể xảy ra.
- [ ] Không comment giải thích "cái gì" (code đã nói rồi) — chỉ comment khi có lý do ẩn (WHY) không rõ nếu chỉ đọc code.
- [ ] Trước khi sửa nhiều file, xác nhận phạm vi ảnh hưởng (ai gọi function này, có test nào phụ thuộc không).
- [ ] Sau khi sửa, tự kiểm chứng được nếu có thể (build/test/lint) trước khi báo hoàn thành.
- [ ] Không tự ý thực hiện hành động khó hoàn tác (xoá file, đổi schema production...) mà không xác nhận với user. Riêng git (commit/push/reset/merge...): không tự chạy dưới bất kỳ hình thức nào, kể cả đã xác nhận — luôn là hành động của user, không phải AI.
- [ ] Khi không chắc một hàm/API có tồn tại, kiểm tra (grep/đọc file) trước khi dùng — không đoán tên.
