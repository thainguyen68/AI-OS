# Checklist: Performance

## Index
- [ ] Các cột dùng trong WHERE/JOIN/ORDER BY thường xuyên có index phù hợp.
- [ ] Không có index dư thừa/trùng lặp gây tốn write cost không cần thiết.

## Cache
- [ ] Dữ liệu đọc nhiều, ít đổi được xem xét cache (Redis/in-memory) nếu phù hợp.
- [ ] Có chiến lược invalidate cache rõ ràng, không để cache stale gây sai dữ liệu.

## Batch
- [ ] Xử lý số lượng lớn dùng batch/bulk operation, không loop gọi DB/API từng item.

## N+1
- [ ] Không có N+1 query (kiểm tra ORM: eager/lazy loading, include/join đúng chỗ).

## Lazy Loading
- [ ] Lazy loading không bị trigger ngoài ý muốn (VD: trong loop, trong serialize response).
- [ ] Dữ liệu cần dùng ngay được load eager khi biết chắc sẽ dùng.

## Execution Plan
- [ ] Với query quan trọng/tần suất cao, đã kiểm tra execution plan (EXPLAIN/ANALYZE) không có full scan không mong muốn.
