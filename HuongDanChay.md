# Hướng dẫn bốc bộ khung AI-OS vào 1 project mới

> Làm theo đúng thứ tự dưới đây — không cần biết AI-OS là gì, chỉ cần gõ đúng lệnh.

**Yêu cầu:** máy đã cài Node.js (dùng cho tool ở `AI-OS/06_Tooling/`, cần cho mọi session sau này, không chỉ lúc cài). Có git thì tốt hơn (không bắt buộc).

## Bước 1 — Copy `CLAUDE.md` + `AI-OS/` vào gốc project

⚠️ Trước khi copy: kiểm tra project đích **chưa có** `CLAUDE.md` hoặc `AI-OS/` — nếu đã có (VD làm lại bước này, hoặc project đã tự setup từ trước), **dừng lại, đừng đè** — `Copy-Item` sẽ ghi đè im lặng, mất nội dung cũ. Tự backup hoặc merge tay trước khi copy.

```powershell
Copy-Item "d:\Demo\AI\CLAUDE.md" "<đường-dẫn-project-của-bạn>\CLAUDE.md"
Copy-Item "d:\Demo\AI\AI-OS" "<đường-dẫn-project-của-bạn>\AI-OS" -Recurse
```

Chỉ **thêm mới** — không đụng gì tới code/doc hiện có của project. Nếu project có git, nhớ tự `git add CLAUDE.md AI-OS` sau khi copy (AI không tự chạy git dưới bất kỳ hình thức nào — xem `CLAUDE.md` §6).

## Bước 2 — Kiểm tra AI coding tool đang dùng có tự đọc được `CLAUDE.md` không

Mỗi tool tự đọc 1 tên file khác nhau ở gốc project:

| Tool | Tên file tự đọc |
|---|---|
| Claude Code | `CLAUDE.md` |
| OpenAI Codex CLI | `AGENTS.md` |
| Cursor (cũ) | `.cursorrules` — 1 file duy nhất, đổi tên được như Codex |
| Cursor (mới, khuyến nghị) | `.cursor/rules/*.mdc` — **nhiều file** kèm frontmatter riêng (`description`, `globs`, `alwaysApply`), không phải đổi tên 1 file là xong |
| Tool khác | Tự kiểm tra tài liệu của tool đó |

**Dùng Claude Code** → không cần làm gì, sang Bước 3.

**Không dùng Claude Code, tool đọc kiểu 1-file** (Codex, hoặc Cursor bản cũ) → mở chat của tool đó, dán đúng câu này (đổi tên file trong ngoặc cho khớp tool bạn dùng):

> Dự án này đang có `CLAUDE.md` viết cho Claude Code, nhưng tôi dùng tool khác đọc file `AGENTS.md`. Hãy chạy `node AI-OS/06_Tooling/rename_agent_file.js --to AGENTS.md --apply` để tự đổi tên file gốc và tự sửa mọi chỗ trong `AI-OS/` đang nhắc `CLAUDE.md` cho khớp.

AI sẽ tự chạy lệnh đó (tool cũng tự tìm mọi chỗ nhắc tới, không cần bạn dò tay) — không cần tự mở terminal.

**Dùng Cursor bản mới (`.cursor/rules/*.mdc`)** → đây không phải đổi tên, mà là chuyển 1 file thành nhiều file có cấu trúc khác hẳn — `rename_agent_file.js` không làm được việc này. Dán câu này vào chat của Cursor:

> Hãy đọc toàn bộ `CLAUDE.md` và các file trong `AI-OS/`, rồi viết lại thành các file `.cursor/rules/*.mdc` tương ứng (kèm frontmatter `description`/`globs`/`alwaysApply` hợp lý cho từng file), giữ đúng nội dung rule — không tự bỏ hay diễn giải sai.

Việc này cần AI đọc hiểu rồi viết lại theo cấu trúc mới, không phải việc chạy 1 lệnh máy móc. **Sau khi xong, xoá hoặc đổi tên `CLAUDE.md` gốc** (VD `CLAUDE.md.old`) — giữ lại cả 2 bản sẽ tự tạo ra đúng vấn đề "2 nguồn trôi lệch nhau" mà AI-OS được thiết kế để tránh.

## Bước 3 — Mở AI tool tại đúng project, gõ lệnh khởi tạo

Mở session ngay tại gốc project (không phải `d:\Demo\AI`) — file instruction tự nạp, không cần tự dán nội dung vào. Gõ đúng câu tương ứng tool đang dùng:

| Tool | Gõ vào chat |
|---|---|
| Claude Code | "đọc CLAUDE.md và khởi tạo AI-OS/Project cho project này" |
| OpenAI Codex CLI | "đọc AGENTS.md và khởi tạo AI-OS/Project cho project này" |
| Cursor (cũ, đã đổi tên ở Bước 2) | "đọc .cursorrules và khởi tạo AI-OS/Project cho project này" |
| Cursor (mới, `.mdc`) | "khởi tạo AI-OS/Project cho project này" — không cần nêu tên file, các rule trong `.cursor/rules/*.mdc` tự áp dụng theo `globs`/`alwaysApply` đã có từ Bước 2 |

AI sẽ tự quét codebase và điền `AI-OS/Project/*.md` theo đúng 6 bước ở `CLAUDE.md` §3 (hoặc file/rule tương ứng nếu đã đổi ở Bước 2).

## Bước 4 — Đọc lại `AI-OS/Project/Business.md` (bắt buộc, không bỏ qua)

AI chỉ suy được rule từ code/test, không suy được **lý do nghiệp vụ** đằng sau. Đây là file rủi ro cao nhất — tự đọc và sửa/bổ sung nếu AI hiểu sai hoặc bỏ sót trước khi tin dùng cho các task sau.

## Bước 5 — Từ đây làm việc bình thường

Mọi task sau (thêm feature, review, sửa bug, đổi schema...) tự áp dụng đúng luật trong file/rule instruction đang dùng (`CLAUDE.md`, `AGENTS.md`, `.cursorrules`, hoặc `.cursor/rules/*.mdc` — tuỳ Bước 2) — chọn skill theo §4, cập nhật đúng file theo bảng §5. `AI-OS/00_Core` → `06_Tooling` là BASE dùng chung, không tự sửa khi làm task riêng của project này — chỉ sửa ở bản gốc `d:\Demo\AI\AI-OS` rồi copy lại nếu muốn cải tiến dùng chung cho các project khác.
