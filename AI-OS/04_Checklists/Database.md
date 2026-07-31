# Checklist: Database

## Schema Design
- [ ] Naming nhất quán với `Database.md` hiện có (bảng, cột, khoá).
- [ ] Kiểu dữ liệu phù hợp (không dùng string cho số/ngày nếu không cần).
- [ ] Khoá ngoại/quan hệ được định nghĩa rõ, đúng cardinality thực tế.
- [ ] Ràng buộc NOT NULL/UNIQUE/CHECK áp dụng đúng nơi cần.

## Migration
- [ ] Migration không phá vỡ dữ liệu hiện có (kiểm tra default value, nullable khi thêm cột NOT NULL).
- [ ] Có kế hoạch backfill nếu cần dữ liệu cho cột/bảng mới.
- [ ] Migration có thể rollback hoặc có phương án xử lý nếu fail giữa đường.

## Query & Index
- [ ] Query mới có index phù hợp cho điều kiện WHERE/JOIN/ORDER BY thường dùng.
- [ ] Không có N+1 query.
- [ ] Không SELECT * khi không cần toàn bộ cột.

## An toàn dữ liệu
- [ ] Dữ liệu nhạy cảm được mã hoá/che khi cần (theo yêu cầu compliance nếu có).
- [ ] Không xoá/sửa dữ liệu production mà không có xác nhận rõ ràng.
