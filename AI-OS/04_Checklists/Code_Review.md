# Checklist: Code Review

## Correctness
- [ ] Code làm đúng requirement, không thiếu/thừa case.
- [ ] Không có logic sai lệch giữa các nhánh điều kiện.
- [ ] Edge case (null, empty, giá trị biên) được xử lý đúng nếu có thể xảy ra thực tế.

## Convention & Style
- [ ] Theo đúng `Coding_Convention.md` của project (naming, cấu trúc file/folder, style).
- [ ] Không trộn lẫn convention cũ/mới trong cùng thay đổi.

## Đơn giản & phạm vi
- [ ] Không có abstraction/helper dư thừa cho use-case dùng 1 lần.
- [ ] Không refactor/dọn dẹp ngoài phạm vi yêu cầu.
- [ ] Không thêm dependency mới không cần thiết.

## An toàn thay đổi
- [ ] Không phá vỡ API/contract hiện có mà không có lý do/ghi nhận rõ (breaking change).
- [ ] Có test hoặc cách kiểm chứng cho thay đổi (nếu project có test framework).

## Tài liệu
- [ ] `API.md`/`Database.md`/`Business.md` được cập nhật nếu thay đổi ảnh hưởng tới chúng.
