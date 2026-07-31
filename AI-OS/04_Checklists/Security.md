# Checklist: Security (OWASP Top 10 — 2021)

- [ ] **A01 Broken Access Control**: kiểm tra authorization ở server-side cho mọi resource nhạy cảm, không chỉ ẩn ở UI. Không cho user truy cập resource của user khác qua đổi ID/param.
- [ ] **A02 Cryptographic Failures**: dữ liệu nhạy cảm (PII, secret, token, password) được mã hoá khi lưu/truyền (TLS, hash đúng thuật toán cho password), không log ra plaintext, không hardcode secret/API key trong code.
- [ ] **A03 Injection**: input được validate/parameterize (SQL, command, LDAP...), không nối chuỗi trực tiếp vào query/command. Output ra HTML/JS được escape đúng, không render trực tiếp input người dùng (XSS).
- [ ] **A04 Insecure Design**: có kiểm soát ở tầng thiết kế cho luồng nhạy cảm (rate limit cho login/OTP, giới hạn thử sai, xác nhận 2 bước cho hành động phá hoại dữ liệu) — không chỉ dựa vào việc "chưa ai khai thác".
- [ ] **A05 Security Misconfiguration**: không để default credential, không expose endpoint/debug info/stack trace chi tiết ở production, tắt các feature không dùng.
- [ ] **A06 Vulnerable and Outdated Components**: dependency mới/cập nhật không có CVE nghiêm trọng đã biết, không dùng version đã hết hỗ trợ.
- [ ] **A07 Identification and Authentication Failures**: session/token quản lý đúng (thời hạn, invalidate khi logout/đổi password), không lộ credential trong log/response, không tự chế cơ chế auth khi có chuẩn sẵn.
- [ ] **A08 Software and Data Integrity Failures**: không deserialize dữ liệu không tin cậy mà không kiểm soát type/schema, CI/CD và dependency được tải từ nguồn tin cậy (không tắt kiểm tra checksum/signature).
- [ ] **A09 Security Logging and Monitoring Failures**: hành động nhạy cảm (login, đổi quyền, xoá dữ liệu) có log đủ để audit; log không chứa dữ liệu nhạy cảm dạng plaintext.
- [ ] **A10 Server-Side Request Forgery (SSRF)**: nếu server gọi ra URL do user cung cấp (webhook, fetch ảnh từ URL...), có validate/whitelist đích, không cho gọi tới địa chỉ nội bộ (metadata service, localhost, mạng private).
