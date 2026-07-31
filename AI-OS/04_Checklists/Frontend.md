# Checklist: Frontend / UI

## Component
- [ ] Component có 1 trách nhiệm rõ ràng, không lẫn logic nghiệp vụ nặng vào component thuần UI.
- [ ] Component tái sử dụng được tách khỏi component gắn cứng với 1 màn hình cụ thể (page-specific).
- [ ] Props/state tối thiểu cần thiết — không truyền dư dữ liệu component không dùng.

## State Management
- [ ] State cục bộ (chỉ 1 component dùng) không bị đẩy lên global state không cần thiết.
- [ ] Không có state trùng lặp/không đồng bộ giữa 2 nơi cho cùng 1 dữ liệu (dễ gây stale state).
- [ ] Side-effect (fetch, subscribe...) được cleanup đúng khi component unmount.

## Accessibility (a11y)
- [ ] Dùng HTML semantic đúng ngữ nghĩa (button/a/heading...) trước khi cần ARIA.
- [ ] Ảnh có alt text, icon-only button có label cho screen reader.
- [ ] Điều hướng được bằng bàn phím (tab order hợp lý, focus visible, không trap focus ngoài ý muốn).
- [ ] Độ tương phản màu chữ/nền đạt chuẩn đọc được (không chỉ đẹp trên màn hình sáng).

## UI Consistency
- [ ] Dùng design token/component có sẵn (màu, spacing, typography) — không hardcode giá trị riêng lẻ trùng ý nghĩa với token đã có.
- [ ] Responsive đúng breakpoint project đang hỗ trợ, không chỉ test trên 1 kích thước màn hình.

## Trạng thái dữ liệu
- [ ] Mọi màn hình fetch data xử lý đủ 3 trạng thái: loading, error, empty — không chỉ happy path.
- [ ] Thông báo lỗi hiển thị cho người dùng dễ hiểu, không lộ chi tiết kỹ thuật (stack trace, mã lỗi nội bộ).
- [ ] Validate form phía client đồng bộ với rule validate phía server (không rule chỉ có ở 1 bên).

## Performance Frontend
- [ ] Không re-render không cần thiết (kiểm tra dependency của memo/effect, props thay đổi tham chiếu không cần thiết).
- [ ] Danh sách dài có phân trang/virtualize, không render toàn bộ 1 lần.
- [ ] Không import nguyên thư viện lớn chỉ để dùng 1 phần nhỏ (kiểm tra tree-shaking/import theo module).
