# Knowledge Management

Quy tắc ghi và duy trì tri thức trong AI-OS để không trùng lặp, không mâu thuẫn, không rối theo thời gian.

## Nguyên tắc "one source of truth"
- Ghi chú công nghệ đã xác minh cho project/app hiện tại → `01_Tech_Knowledge/<Tech>.md` (Local). Insight thật sự phổ quát chỉ được **đề xuất** AI-OS maintainer đưa vào BASE qua PR; không tự copy sang project khác.
- Kiến thức riêng của project (business, convention, schema, API) → `AI-OS/Project/`.
- Không chép lại nội dung giữa 2 nơi — dùng liên kết (VD: "xem `01_Tech_Knowledge/Redis.md`") thay vì copy.

## Không tạo sẵn khung chưa cần dùng
- `01_Tech_Knowledge/` khởi đầu chỉ có `README.md` + `_Template.md` (BASE). Chỉ tạo file Local `<Tech>.md` khi đã xác nhận công nghệ đó thực sự được dùng trong project (qua quét dependency/code thực tế) — không tạo trước cho công nghệ "có thể sẽ dùng".
- Tương tự, `AI-OS/Project/Domain/` không tạo sẵn — chỉ tạo file `<TênDomain>.md` khi domain đó đủ tách biệt để cần rule riêng (ranh giới nghiệp vụ, coupling, tần suất thay đổi — không chỉ vì `Business.md` dài, xem `CLAUDE.md` §5), không tách khi nghiệp vụ còn nhỏ.
- Tương tự, `AI-OS/Project/Architecture/` không tạo sẵn — chỉ tạo file `<TênComponent>.md` khi component đó đủ tách biệt để cần mô tả riêng (ranh giới, coupling, tần suất thay đổi — không chỉ vì `Architecture.md` dài, xem `CLAUDE.md` §5), không tách khi hệ thống còn đơn giản.
- `04_Checklists/`, `02_AI_Skills/`, `03_Prompt_Library/` khác 3 mục trên: đây là kiến thức **chung cho mọi project** (không gắn riêng 1 công nghệ/domain/project cụ thể), nên có 1 bộ khung tối thiểu (baseline) có sẵn từ khi tạo framework — không áp dụng cơ chế lazy-per-project như `01_Tech_Knowledge/`/`Domain/`/`Architecture/`. Rule "không tạo sẵn nếu chưa có nhu cầu thực tế" chỉ áp dụng khi **mở rộng thêm** checklist/skill/prompt mới cho 1 domain CHƯA có trong baseline (VD checklist riêng cho mobile/desktop) — không dùng để đòi bằng chứng nhu cầu ngược lại cho từng file đã có sẵn trong baseline.

## Khi nào cập nhật gì
Bảng đầy đủ "sự việc → cập nhật file nào": xem `CLAUDE.md` §5 ở gốc project — đây là nguồn duy nhất, không lặp lại ở đây để tránh 2 bản trôi lệch nhau.

## Đề xuất insight Local lên BASE
- Nếu một hiểu biết bắt đầu từ 1 project nhưng có vẻ đúng ở mọi project, đề xuất AI-OS maintainer review qua PR. Chỉ sau khi được chấp thuận mới đặt nó vào vị trí BASE phù hợp; không tự chuyển/copy `<Tech>.md` Local sang framework hay app khác.

## Vệ sinh tài liệu
- Không viết lại toàn bộ file để "làm gọn" khi không được yêu cầu — chỉ thêm/sửa phần liên quan.
- Ghi ngày (YYYY-MM-DD) cho các mục trong `Decision_Log.md`.
