# Checklist: REST API

## Thiết kế
- [ ] Resource naming nhất quán, dùng danh từ, số nhiều cho collection (`/orders`, không `/getOrders`).
- [ ] HTTP method đúng semantic (GET không side-effect, POST tạo mới, PUT/PATCH cập nhật, DELETE xoá).
- [ ] Status code trả về đúng ngữ cảnh (200/201/204, 400/401/403/404/409, 500).

## Contract
- [ ] Request/response schema khớp với `API.md`, không đổi field/type ngầm gây breaking change.
- [ ] Versioning rõ ràng nếu có breaking change (path/header version).
- [ ] Field bắt buộc/optional được validate đúng, trả lỗi rõ ràng khi thiếu/sai.

## Bảo mật & hiệu năng
- [ ] Authentication/authorization áp dụng đúng cho từng endpoint.
- [ ] Có phân trang cho endpoint trả list có thể lớn.
- [ ] Rate limiting/throttling xem xét cho endpoint public/nhạy cảm.

## Tài liệu
- [ ] `AI-OS/Project/API.md` được cập nhật khi thêm/đổi endpoint.
