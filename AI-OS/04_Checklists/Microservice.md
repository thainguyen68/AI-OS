# Checklist: Microservice

## Ranh giới service
- [ ] Service mới có ranh giới nghiệp vụ rõ ràng (bounded context), không chia nhỏ chỉ vì lý do kỹ thuật.
- [ ] Không có 2 service cùng là "nguồn sự thật" cho 1 loại dữ liệu.

## Giao tiếp
- [ ] Giao tiếp đồng bộ (REST/gRPC) vs bất đồng bộ (event/queue) được chọn phù hợp với yêu cầu (cần phản hồi ngay hay không).
- [ ] Có xử lý timeout/retry/circuit breaker cho lời gọi giữa service.
- [ ] Không tạo dependency vòng (circular) giữa các service.

## Dữ liệu
- [ ] Mỗi service sở hữu dữ liệu riêng, không truy cập trực tiếp DB của service khác.
- [ ] Có chiến lược xử lý tính nhất quán dữ liệu giữa service (eventual consistency, saga...) nếu cần.

## Vận hành
- [ ] Service có health check, logging, tracing đủ để debug khi có sự cố.
- [ ] Thay đổi kiến trúc được ghi vào `Decision_Log.md`.
