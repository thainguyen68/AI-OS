# Checklist: Architecture

Áp dụng cho MỌI kiến trúc (monolith, microservice, serverless...). Dùng `Microservice.md` bổ sung khi có nhiều service giao tiếp với nhau.

## Phân tách trách nhiệm
- [ ] Mỗi module/layer có 1 trách nhiệm rõ ràng, không lẫn logic nghiệp vụ vào layer hạ tầng (hoặc ngược lại).
- [ ] Không có module "làm tất cả" (god module) gánh nhiều trách nhiệm không liên quan.

## Coupling & Dependency
- [ ] Hướng dependency rõ ràng, nhất quán (VD: layer trên gọi layer dưới, không ngược lại) — không có dependency vòng giữa module.
- [ ] Thay đổi 1 module không kéo theo sửa nhiều module không liên quan (low coupling).
- [ ] Business logic không phụ thuộc trực tiếp vào chi tiết hạ tầng (DB cụ thể, framework cụ thể) nếu project cần khả năng thay thế hạ tầng.

## Khả năng mở rộng & vận hành
- [ ] Kiến trúc hiện tại đáp ứng được tải/quy mô thực tế đã biết — không thiết kế thừa cho quy mô chưa cần (over-engineering).
- [ ] Điểm nghẽn/single point of failure đã biết được ghi nhận (trong `Architecture.md`), không im lặng bỏ qua.
- [ ] Có khả năng quan sát (logging/metrics) đủ để phát hiện sự cố ở các thành phần chính.

## Thay đổi kiến trúc
- [ ] Thay đổi có đánh giá trade-off cụ thể (coupling, độ phức tạp, chi phí vận hành) — không chỉ nhận định "tốt hơn" mà không nêu đánh đổi.
- [ ] Không đổi kiến trúc nền tảng (đổi pattern giao tiếp, đổi layer chính) chỉ để giải quyết 1 case cục bộ.
