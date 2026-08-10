# Skill: Multi-App Bootstrap (AI-OS Core dùng chung qua git submodule)

## Khi dùng
Hệ thống gồm **nhiều app/repo độc lập** (VD Backend, Frontend, Mobile, Queue worker...) — mỗi app tự clone/deploy riêng, **không nằm trong 1 git repo chung** — nhưng chia sẻ chung business rule, workflow, database schema, API contract. Bootstrap 1-project bình thường (`CLAUDE.md` §3) không đủ, vì mỗi app tự có 1 bản `AI-OS/Project/*.md` riêng sẽ lặp lại (và dần trôi lệch) đúng phần lẽ ra phải dùng chung.

**Không dùng khi:**
- Chỉ có 1 app/repo → dùng bootstrap thường ở `CLAUDE.md` §3.
- Các app có thể gộp thành 1 monorepo (1 git repo, nhiều thư mục con) → đơn giản hơn nhiều, không cần submodule — phần "Shared" chỉ là 1 thư mục con bình thường, mọi session đều tự thấy được vì cùng gốc.

## Input cần có
- Danh sách app/repo thực tế trong hệ thống, và xác nhận chúng **thật sự** là repo độc lập (không có git root chung) — nếu không chắc, hỏi lại user, không tự đoán layout thư mục (layout cạnh nhau trên 1 máy không đảm bảo giống mọi máy khác, xem `Decision_Log.md` liên quan).
- Danh sách sơ bộ cái gì **dùng chung** (Business, Workflow, Database schema, API Contract...) vs cái gì **riêng từng app** (stack/kiến trúc/convention cụ thể) — chưa cần chính xác 100%, sẽ tinh chỉnh trong lúc bootstrap.
- **Một citation-owner repo cho toàn bộ tài liệu Shared** (thường là BE hoặc repo giữ OpenAPI/schema chuẩn). Owner là **repo nguồn**, không phải người review: mọi citation code trong Shared phải trỏ vào source nằm trong repo này. Nếu chưa chọn được nguồn chuẩn, vẫn có thể setup Core nhưng **không tạo/record citation Shared** cho tới khi người có thẩm quyền chốt owner.
- Remote Core phải có `main` được bảo vệ: không ai push thẳng, mọi thay đổi qua PR và có review bắt buộc của đúng owner. PR đụng BASE/tooling cần thêm AI-OS maintainer review. Tool chỉ kiểm tra path/hash, **không biết danh tính repo owner**; quy tắc owner được thực thi bằng quyền ghi, protected branch và review Core — không phải "magic" trong script.

## Kiến trúc

```
AI-OS-Core (repo riêng, mới)
├── CLAUDE.md
└── AI-OS/
    ├── 00_Core/, 02_AI_Skills/ .. 06_Tooling/  # BASE framework
    ├── 01_Tech_Knowledge/         # chỉ README.md + _Template.md (khung BASE)
    ├── CHANGELOG.md               # đổi gì trong BASE, theo ngày — copy nguyên từ AI-OS gốc, khác CHANGELOG.md ở Project/ dưới
    └── Project/                   # SHARED — dùng chung mọi app
        ├── Business.md            # kèm frontmatter status/last_review (xem Bước 1)
        ├── Domain/<Domain>.md     # rule theo domain, chỉ tạo khi cần tách
        ├── Database.md            # kèm frontmatter status/last_review
        ├── API.md                 # API Contract dùng chung, kèm frontmatter status/last_review
        ├── Glossary.md            # thuật ngữ nghiệp vụ dùng chung, kèm frontmatter status/last_review
        ├── Decision_Log.md        # quyết định về Business/API contract dùng chung
        ├── CHANGELOG.md           # tóm tắt ngắn mỗi lần đổi — đọc nhanh trước khi pull, không cần đọc git log
        └── .citation_baseline.json # chỉ có sau lần record Shared đầu tiên

BE-App (repo riêng, đã có)                    FE-App (repo riêng, đã có)
├── .ai-os-core/  ← git submodule             ├── .ai-os-core/  ← git submodule
│    (trỏ vào AI-OS-Core, cùng repo)          │    (trỏ vào AI-OS-Core, cùng repo)
├── instruction file (trỏ đọc thêm Core)      ├── instruction file (trỏ đọc thêm Core)
    └── AI-OS/                              └── AI-OS/
    ├── 01_Tech_Knowledge/ (Java...)        ├── 01_Tech_Knowledge/ (Angular...)
    └── Project/                            └── Project/
        ├── Project_Profile.md (riêng BE)      ├── Project_Profile.md (riêng FE)
        ├── Architecture.md (riêng BE)          ├── Architecture.md (riêng FE)
        ├── Coding_Convention.md (riêng BE)     ├── Coding_Convention.md (riêng FE)
        ├── Decision_Log.md (riêng BE)          ├── Decision_Log.md (riêng FE)
        └── ...                                 └── ...
```

Mỗi app **không** tự có `Business.md`/`Domain/`/`Database.md`/`API.md`/`Glossary.md` riêng nữa — đọc từ Core qua submodule. Rule/hợp đồng có nghĩa với hệ thống phải vào Core, kể cả hiện chỉ một app thực thi; chi tiết hiện thực/private của app đi vào `Architecture.md`/`Architecture/**` hoặc local `Decision_Log.md`, **không** giữ lại dưới các tên tài liệu Shared. Phần `AI-OS/Project/` còn lại trong từng app chỉ chứa đúng nội dung **riêng của app đó** (profile, kiến trúc, convention, quyết định cục bộ). `01_Tech_Knowledge/README.md` và `_Template.md` chỉ nằm ở Core là khung BASE; từng `AI-OS/01_Tech_Knowledge/<Tech>.md` là ghi chú đã xác minh của app.

## Quy trình setup

⚠️ Lệnh `git` dưới đây luôn do **bạn** tự chạy — AI không tự chạy git.

**1. Tạo repo AI-OS Core**

Đừng dùng lệnh xoá bên dưới trong repo app hay Core đã có dữ liệu thật. Tuỳ tình trạng thư mục Core lúc bắt đầu:

- **Thư mục hoàn toàn chưa tồn tại** (chưa tạo gì cả):

  ```powershell
  $AiOsSource = "<đường-dẫn-clone-AI-OS-gốc>"
  $CoreRoot = "<đường-dẫn-Core-mới>"
  if (Test-Path -LiteralPath $CoreRoot) { throw "CoreRoot phải là thư mục mới, chưa tồn tại: $CoreRoot" }
  New-Item -ItemType Directory -Path $CoreRoot -ErrorAction Stop | Out-Null
  Copy-Item -LiteralPath (Join-Path $AiOsSource "CLAUDE.md") -Destination (Join-Path $CoreRoot "CLAUDE.md") -ErrorAction Stop
  Copy-Item -LiteralPath (Join-Path $AiOsSource "AI-OS") -Destination (Join-Path $CoreRoot "AI-OS") -Recurse -ErrorAction Stop
  ```

- **Đã tạo sẵn repo Core** (VD tạo trên GitHub/GitLab rồi `git clone` về, hoặc đã tự `git init`) — thư mục đã tồn tại nên bỏ qua `New-Item`, nhưng vẫn phải chắc chưa có nội dung nào khác ngoài `.git` (xoá `README.md`/`.gitignore`/`LICENSE` tự sinh lúc tạo trên GitHub nếu có) trước khi copy đè:

  ```powershell
  $AiOsSource = "<đường-dẫn-clone-AI-OS-gốc>"
  $CoreRoot = "<đường-dẫn-Core-đã-tạo>"
  $existingItems = Get-ChildItem -LiteralPath $CoreRoot -Force | Where-Object { $_.Name -ne ".git" }
  if ($existingItems) { throw "CoreRoot đã có nội dung khác ngoài .git — xoá/kiểm tra tay trước: $CoreRoot" }
  Copy-Item -LiteralPath (Join-Path $AiOsSource "CLAUDE.md") -Destination (Join-Path $CoreRoot "CLAUDE.md") -ErrorAction Stop
  Copy-Item -LiteralPath (Join-Path $AiOsSource "AI-OS") -Destination (Join-Path $CoreRoot "AI-OS") -Recurse -ErrorAction Stop
  ```

  Nhánh này cũng đổi lại bước `git init`/`git remote add` ở dưới — xem chú giải ngay tại 2 lệnh đó.

Core không có "stack" hay kiến trúc riêng của nó (không phải 1 app). Chỉ xoá các đường dẫn **đúng như dưới đây**, đều nằm dưới `$CoreRoot` vừa tạo:

```powershell
$CoreProject = Join-Path $CoreRoot "AI-OS\Project"
Remove-Item -LiteralPath (Join-Path $CoreProject "Architecture.md") -ErrorAction Stop
Remove-Item -LiteralPath (Join-Path $CoreProject "Architecture") -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath (Join-Path $CoreProject "Coding_Convention.md") -ErrorAction Stop
Remove-Item -LiteralPath (Join-Path $CoreProject "Project_Profile.md") -ErrorAction Stop
Remove-Item -LiteralPath (Join-Path $CoreProject ".citation_baseline.json") -Force -ErrorAction SilentlyContinue
```

Mỗi app đã tự có bản riêng của các mục Local này (xem sơ đồ Kiến trúc) — để lại trong Core chỉ là khung TODO không ai điền, không ai đọc. **Không xoá cả `01_Tech_Knowledge/` trong Core:** giữ `README.md` và `_Template.md` là khung BASE; trước khi commit, kiểm tra và tự xoá *chỉ* những `<Tech>.md` đã biết là ghi chú của app nguồn nếu chúng bị copy sang.

`CLAUDE.md` trong Core là **văn bản framework canonical**, kể cả khi một app dùng Codex hay Cursor. Loader ở app sẽ chủ động đọc đúng file này, không phụ thuộc tool có tự nạp `CLAUDE.md` hay không. Ngay sau đó, chèn block sau vào **đầu** `CLAUDE.md` của Core; block này ưu tiên hơn phần hướng dẫn 1-app được copy theo. Nếu cần mở chính repo Core bằng tool chỉ nạp `AGENTS.md`/file rule khác, tạo **loader ngắn** trong file tool đó để bảo nó đọc `CLAUDE.md`; không copy/nhân đôi toàn bộ rule framework.

```md
<!-- CORE-MODE-OVERRIDE: START -->
## Core mode override

Repo này là AI-OS Core, không phải app. Chỉ duy trì BASE và tài liệu Shared ở `AI-OS/Project/`: `Business.md`, `Domain/**`, `Database.md`, `API.md`, `Glossary.md`, `Decision_Log.md`, `CHANGELOG.md` và `.citation_baseline.json`.

Không tạo/khởi tạo `Project_Profile.md`, `Architecture.md`/`Architecture/**`, `Coding_Convention.md`, local `Decision_Log.md` hay `<Tech>.md` ở đây. `01_Tech_Knowledge/` tại Core chỉ giữ `README.md` và `_Template.md`.

Citation Shared chỉ dùng source trong citation-owner repo được ghi ở `AI-OS/Project/Decision_Log.md`; không tự tìm source ở repo anh em. Mỗi tài liệu Shared về Business/Domain/Database/API/Glossary mới phải có `status: Draft` + `last_review` trống. `Draft` chỉ để review/tham khảo, chưa được dùng làm business requirement/API contract để implement. Chỉ `status: Active` sau review đúng owner mới là Shared source of truth.
<!-- CORE-MODE-OVERRIDE: END -->
```

Khi sau này Core nhận BASE mới từ AI-OS gốc, **không copy đè toàn bộ `CLAUDE.md` của Core**: giữ nguyên block có hai marker trên, chỉ merge/phục hồi phần framework phía dưới. Trong Core PR cập nhật BASE, reviewer mở `CLAUDE.md` xác nhận cả hai marker và Core-mode block vẫn còn.

Không mang `.citation_baseline.json` của một app sang Core: hash trong đó là mốc của bộ citation cũ và có thể trỏ vào source không có trong Core. Baseline Shared sẽ được tạo lại sau khi tài liệu Shared đã được review và citation của chúng đã được xác nhận.

`CHANGELOG.md` chưa có sẵn trong bản copy (không thuộc template 1-app bình thường) — tạo mới, đồng thời ghi rõ citation-owner trước khi `git init`:

```powershell
# Decision_Log.md đã tồn tại từ bước copy ở trên (khung TODO mặc định của template 1-app) — Set-Content dưới đây
# CHỦ Ý ghi đè bằng nội dung citation-ownership thật, không phải ghi đè nhầm. CHANGELOG.md thì chưa từng tồn tại
# ở bước này (không thuộc template 1-app) nên Set-Content chỉ đơn giản là tạo mới.
Set-Content -LiteralPath (Join-Path $CoreProject "CHANGELOG.md") -Encoding utf8 -Value @'
# Changelog

> Tóm tắt ngắn mỗi lần Business/Domain/Database/API/Glossary đổi — 1 dòng/lần đổi, kèm ngày. Xem chi tiết + lý do ở Decision_Log.md hoặc git log nếu cần.
'@
Set-Content -LiteralPath (Join-Path $CoreProject "Decision_Log.md") -Encoding utf8 -Value @'
# Decision Log

> Chỉ ghi quyết định ảnh hưởng từ hai app trở lên (business, schema dùng chung, API contract). Quyết định chỉ của một app phải nằm trong `AI-OS/Project/Decision_Log.md` của app đó.

## Citation ownership — phải chốt trước khi tạo citation Shared
- Owner repo: `<tên repo nguồn chuẩn, ví dụ BE-App>`
- Source được phép: chỉ file nằm trong repo owner này; path citation luôn tương đối từ gốc owner app (VD `src/...`), không phải từ Core và không dùng `../...`.
- Nếu bằng chứng chỉ có ở repo khác: đưa contract/source-of-truth về owner hoặc ghi vào tài liệu Local của repo đó; không dùng path xuyên repo.
- Không đổi owner theo từng feature. Nếu phải đổi owner, tạo Core PR ghi quyết định này và review/record lại toàn bộ baseline Shared từ repo owner mới.
- Script không xác minh owner; Core PR reviewer phải xác nhận repo/SHA source và quyền protected branch phải chặn record/merge trái quy ước.
'@
```

Thay `<tên repo nguồn chuẩn, ví dụ BE-App>` bằng tên repo thật và để quyết định này qua review cùng Core ban đầu.

Các file Shared còn lại trong `AI-OS/Project/` (`Business.md`, `Domain/**` nếu đã có, `Database.md`, `API.md`, `Glossary.md`...) mới copy còn trống (TODO). Lấy nội dung thật vào đó theo 1 trong 2 cách:

- **App nào đã có sẵn** `AI-OS/Project/Business.md`/`API.md`/`Database.md`/`Glossary.md` (VD đã bootstrap riêng từ trước, như `DemoApiGateway` đang có) → mở AI tool ngay tại thư mục Core này, dán:

  > Hãy đọc `<đường-dẫn-app-đã-có>/AI-OS/Project/Business.md`, `Domain/**` (nếu có), `Database.md`, `API.md`, `Glossary.md`; chỉ copy nguyên nội dung **dùng chung cả hệ thống** vào `AI-OS/Project/` của repo này — không viết lại/diễn giải khác. Nếu có phần nào chỉ đặc thù riêng app đó, bỏ qua phần đó. Đọc cả `Decision_Log.md` cũ: chỉ chuyển các quyết định ảnh hưởng từ hai app trở lên vào Core, giữ quyết định cục bộ ở app. Thêm frontmatter đầu mỗi tài liệu Shared: `status: Draft` + `last_review: (để trống)` — dù nội dung copy từ app đã có, đây là lần đầu dùng làm Shared cho nhiều app, cần review lại trước khi tin làm sự thật chung.

- **Chưa app nào có** → thư mục Core này chỉ có framework, không có code app nào cả. Mở AI tool ngay tại thư mục Core này, dán:

  > Hãy đọc source code thật ở **citation-owner repo** `<đường-dẫn-repo-owner>` (schema DB, REST endpoint, business rule trong code/test — bootstrap như `CLAUDE.md` §3), rồi điền `AI-OS/Project/Business.md`, `Domain/**` (chỉ khi đủ điều kiện tách), `Database.md`, `API.md`, `Glossary.md` **ở repo này** (Core) — đọc từ owner nhưng ghi vào đây, không ghi vào owner. Thêm frontmatter đầu mỗi tài liệu Shared: `status: Draft` + `last_review: (để trống)`. Không tạo citation tới source của repo khác owner.

⚠️ **`status: Draft` nghĩa là "chưa ai xác nhận đúng nghiệp vụ"** — dù nội dung đã điền đầy đủ (không còn TODO), đây chỉ là bản AI đọc code/copy được, chưa qua review thật. Không dùng `Draft` làm requirement/API contract để implement; gặp task phụ thuộc nó thì hỏi đúng owner/reviewer. Trước khi app khác code dựa vào, đưa cho đúng reviewer (bảng ở mục "Cập nhật Core" dưới — Domain owner/tech lead cho `Business.md`/`Domain/**`/`Glossary.md`, Backend+Frontend API owner cho `API.md`, Backend/DB owner cho `Database.md`) xác nhận, rồi sửa `status: Active` + `last_review: <ngày xác nhận>`.

Chưa kích hoạt `Draft` hay tạo baseline ở bước này: Core chưa có remote/submodule trong app owner. Hoàn tất `git init`, push/protect Core, rồi add Core vào citation-owner app trước; bước kích hoạt đúng nằm sau Bước 3.

Điền xong mới chạy (bỏ `git init` nếu đã làm — VD nhánh "đã tạo sẵn repo Core" ở trên):

```bash
git init
git add .
git commit -m "init AI-OS Core"
```

Push lên remote (GitHub/GitLab...) để app khác add submodule được. Nếu repo đã tạo trên GitHub/GitLab từ đầu (đã có remote `origin` sẵn) thì bỏ dòng `git remote add`, chỉ chạy `git branch -M main` + `git push`; kiểm tra bằng `git remote -v` nếu không chắc:

```bash
git remote add origin <url-repo-Core>
git branch -M main
git push -u origin main
```

Trước khi app đầu tiên add submodule, cấu hình `main` của remote Core là protected: cấm direct push, bắt buộc Core PR + review đúng owner, và thêm AI-OS maintainer khi PR sửa BASE/tooling. Dùng cơ chế tương đương của GitHub/GitLab; không tiếp tục rollout nếu remote chưa có guard này.

**2. Mỗi app add Core làm submodule**

Trong **từng** app, tạo app branch riêng trước (không thay đổi `main` trực tiếp), rồi add submodule:

```bash
git switch -c add-ai-os-core
git submodule add -b main <url-repo-Core> .ai-os-core
```

`-b main` ghi rõ nhánh Core mà lệnh cập nhật sẽ theo. Nếu submodule đã được add từ trước, chạy một lần `git submodule set-branch --branch main .ai-os-core`. App vẫn ghim một commit Core cụ thể sau mỗi lần commit; cấu hình nhánh chỉ nói cho `git submodule update --remote` biết cần lấy commit mới từ đâu.

Sau đó, tuỳ tình trạng AI-OS của app **trước khi** add submodule:


- **App đã có `CLAUDE.md`/`AI-OS/` riêng từ trước** (đã bootstrap 1-app bình thường) → mở AI tool ngay tại gốc app này, dán:

  > Hãy so sánh `AI-OS/Project/Business.md`, `Domain/**` (nếu có), `Database.md`, `API.md`, `Glossary.md` ở repo này với bản tương ứng trong `.ai-os-core/AI-OS/Project/`. Nếu 1 file trùng hoàn toàn với Core, xoá file đó khỏi `AI-OS/Project/` của repo này. Nếu có nội dung chưa có ở Core mà là rule/hợp đồng của hệ thống, đưa nó qua **nhánh + PR Core** theo mục "Cập nhật Core", không sửa trực tiếp submodule đang detached HEAD. Nếu là chi tiết chỉ của app, chuyển nó vào `Architecture.md`/`Architecture/**` hoặc local `Decision_Log.md`, rồi xoá file Shared local — **không giữ** `Business.md`/`Domain/`/`Database.md`/`API.md`/`Glossary.md` local thứ hai. Đọc `Decision_Log.md` cũ: chuyển quyết định ảnh hưởng từ hai app trở lên qua Core PR, giữ quyết định cục bộ ở local. Sau đó chỉ xoá các thư mục BASE local `AI-OS/00_Core`, `02_AI_Skills`, `03_Prompt_Library`, `04_Checklists`, `05_Templates`, `06_Tooling` **và** `AI-OS/01_Tech_Knowledge/README.md` + `_Template.md`; giữ riêng thư mục `AI-OS/01_Tech_Knowledge/` với các `<Tech>.md` Local. Giữ `Project_Profile.md`, `Architecture.md`/`Architecture/**`, `Coding_Convention.md`, local `Decision_Log.md` và mọi nội dung riêng của app.

  Không chuyển `.citation_baseline.json` cũ vào Core: key baseline gắn với đường dẫn/tài liệu cũ. Core bắt đầu baseline Shared mới do citation owner review/record. Baseline cũ ở app có thể giữ cho citation Local; nếu nó còn nhiều key của tài liệu Shared đã xoá, chỉ rebuild nó sau khi đã review toàn bộ citation Local (xoá file cũ rồi chạy check/record Local trong app PR), không copy hash sang Core.
- **App chưa có file instruction/`AI-OS/` gì cả** → tạo một file instruction **Local tối thiểu** đúng tên tool đang nạp ở gốc app (VD Claude Code: `CLAUDE.md`; Codex: `AGENTS.md`; Cursor: rule file theo `HuongDanChay.md` Bước 2). **Không copy toàn bộ** `.ai-os-core/CLAUDE.md` vào app: Bước 3 tạo loader để luôn đọc bản Core đang được app ghim. Sau đó mở AI tool tại gốc app này, dán:

  > Hãy quét codebase THẬT của repo này (không phải `.ai-os-core/`). Tạo và điền đủ bốn file Local: `AI-OS/Project/Project_Profile.md`, `Architecture.md` (theo `.ai-os-core/AI-OS/05_Templates/Architecture_Template.md`), `Coding_Convention.md`, `Decision_Log.md`; tạo `AI-OS/01_Tech_Knowledge/` và chỉ tạo `<Tech>.md` cho công nghệ định hình stack của app này, theo `_Template.md` đọc từ `.ai-os-core/AI-OS/01_Tech_Knowledge/`. Không copy `README.md`/`_Template.md` vào app. Không tạo `AI-OS/00_Core`, `02_AI_Skills` đến `06_Tooling` riêng; không tạo `Business.md`, `Domain/`, `Database.md`, `API.md`, `Glossary.md` riêng — BASE và tài liệu Shared đều dùng bản trong `.ai-os-core/AI-OS/`.

⚠️ Làm luôn Bước 3 trong cùng lượt — nếu chưa có app loader, tool không biết phải đọc Core nào và các đường dẫn 1-app dễ bị hiểu nhầm.

**Chưa commit/push app branch ở đây.** Hoàn tất Bước 3 và Bước 4 trước; app onboarding chỉ có một commit/PR sau khi Core đã được review. Nếu migration phải tạo Core PR vì còn thiếu nội dung Shared, không dùng `git add -A` ở parent app và không stage SHA của nhánh Core chưa merge. Hoàn tất/merge Core PR trước, rồi tại gốc app chạy `git submodule update --init --recursive --checkout`, `git -C .ai-os-core switch --detach`, sau đó `git submodule update --remote .ai-os-core` để Core về detached HEAD ở `main` đã merge; vẫn chưa stage/commit app. App chỉ được trỏ tới một commit Core đã review.

**3. Đặt app loader trong file instruction**

Làm bước này cho **mọi app**, cả app cũ lẫn app mới. Mục đích là để file instruction tại gốc app chỉ giữ loader + rule Local, còn rule BASE luôn được đọc từ đúng commit Core mà app đang ghim.

Nếu app dùng Claude Code, sửa `CLAUDE.md`; nếu dùng Codex/Cursor, chèn block tương đương vào `AGENTS.md`/file rule đang được tool đó nạp. Mở AI tool ngay tại gốc app này, dán:

> Hãy chèn block sau vào ĐẦU file instruction ở gốc repo này. Nếu file này từng là bản copy đầy đủ của AI-OS, giữ tạm rule Local cần thiết ở dưới nhưng đánh dấu phần BASE trùng để dọn trong PR riêng; từ đây không sửa/copy rule BASE vào file app nữa:
>
> ```md
> ## Multi-app app loader
>
> Repo này là **app**, dùng `.ai-os-core/` làm Core. Trước mỗi task, đọc `.ai-os-core/CLAUDE.md`: đó là rule BASE hiện hành của đúng commit Core app đang ghim. `Core mode override` trong file đó chỉ áp dụng khi làm việc *bên trong Core*; block này thay scope/path cho app. Mọi đường dẫn 1-app trong Core `CLAUDE.md` được resolve theo mapping dưới đây. Ngoài các mapping Local bên dưới, rule hiện hành ở Core thắng mọi bản BASE trùng trong file app.
> - BASE framework: `.ai-os-core/AI-OS/00_Core`, `02_AI_Skills` đến `06_Tooling`. `01_Tech_Knowledge/README.md` + `_Template.md` là khung BASE ở Core; từng `AI-OS/01_Tech_Knowledge/<Tech>.md` là Local của app.
> - Tài liệu Shared: `.ai-os-core/AI-OS/Project/Business.md`, `Domain/**`, `Database.md`, `API.md`, `Glossary.md`, `Decision_Log.md`, `CHANGELOG.md` và `.citation_baseline.json`. Tài liệu Business/Domain/Database/API/Glossary mới bắt đầu `status: Draft` + `last_review` trống; `Draft` chỉ để review/tham khảo, không dùng làm requirement/API contract để implement.
> - Tài liệu Local của app: `AI-OS/Project/Project_Profile.md`, `Architecture.md`/`Architecture/**`, `Coding_Convention.md`, `Decision_Log.md` cho quyết định chỉ của app, và `AI-OS/01_Tech_Knowledge/<Tech>.md`.
> - Sau khi sửa source, quét citation Local bằng: `node .ai-os-core/AI-OS/06_Tooling/check_citations.js --repo . --dir AI-OS/Project --files <file-vua-sua>`. Chỉ **citation-owner repo** ghi trong Core mới được quét citation Shared: `node .ai-os-core/AI-OS/06_Tooling/check_citations.js --repo . --dir .ai-os-core/AI-OS/Project --files <file-vua-sua>`.
> - `--record` cho Local được commit cùng PR app. `--record` cho Shared chỉ chạy khi đang làm nhánh Core; commit tài liệu Shared **và** `.citation_baseline.json` cùng PR Core. Không chạy/record Shared từ repo không phải owner.
> - Sửa tài liệu Shared qua nhánh + PR của Core; sửa tài liệu Local cùng PR của app.
> ```

Sau khi loader đã có mặt, **vẫn chưa commit/push app branch**. Sang Bước 4 để Core được review/Active, rồi Bước 5 mới stage rõ file app và mở đúng một app PR. Cách này tránh app từng ghim một Core `Draft` hoặc SHA của Core PR chưa merge.

⚠️ **Lặp lại Bước 2 + Bước 3 cho MỖI app khác trong hệ thống** (FE, Queue worker...) — không phải chỉ làm 1 lần cho BE rồi xong. Mỗi app tự add submodule + có loader trong file instruction riêng của nó, độc lập hoàn toàn với các app khác.

**4. Kích hoạt Shared lần đầu (review bắt buộc; citation nếu có)**

Đây là **Core PR review đầu tiên bắt buộc**, kể cả khi Shared chưa có citation nào: chỉ sau PR này các tài liệu `Draft` mới được chuyển thành `Active` để app được dùng làm requirement/API contract. Chỉ làm **sau khi** Core đã được push + protected và citation-owner app đã có `.ai-os-core/` từ Bước 2. Source owner phải đã commit SHA source cuối cùng; nếu source đang ở app PR thì lấy SHA head của PR đó. Tại owner app, trước hết tạo nhánh Core:

```bash
cd .ai-os-core
git switch -c activate-shared-context
cd ..
```

Nếu Shared **có citation**, chạy check rồi record từ gốc owner app:

```bash
node .ai-os-core/AI-OS/06_Tooling/check_citations.js --repo . --dir .ai-os-core/AI-OS/Project
node .ai-os-core/AI-OS/06_Tooling/check_citations.js --repo . --dir .ai-os-core/AI-OS/Project --record
```

Nếu không có citation, bỏ qua đúng hai lệnh `node` trên — **không** tạo baseline rỗng. Cả hai trường hợp đều quay về Core, commit phần Shared để mở PR review:

```bash
cd .ai-os-core
git add AI-OS/Project
git commit -m "activate shared AI-OS context"
git push -u origin activate-shared-context
```

Mở Core PR, ghi link app PR (nếu đã có) hoặc source branch + SHA source, và để reviewer xác nhận nội dung rồi chuyển toàn bộ tài liệu Shared đã review từ `Draft` sang `Active`/điền `last_review` trước merge. Nếu source app rebase/conflict/đổi sau record, chạy lại full check/record trước merge. Trong parent app, không stage `.ai-os-core` khi Core PR chưa merge.

**5. Hoàn tất app onboarding sau khi Core PR đã merge**

Vẫn ở branch `add-ai-os-core` tại gốc app. Lấy commit Core đã merge, sau đó stage toàn bộ thay đổi onboarding đúng một lần:

```bash
git -C .ai-os-core status --short
git submodule update --init --recursive --checkout
git -C .ai-os-core switch --detach
git submodule update --remote .ai-os-core
git add -- .gitmodules AI-OS <file-instruction> .ai-os-core
git diff --cached --submodule=short
git commit -m "add AI-OS Core submodule"
git push -u origin add-ai-os-core
```

`<file-instruction>` là file tool đang nạp ở gốc app (`CLAUDE.md`, `AGENTS.md`, hoặc rule Cursor). Lệnh `status` đầu phải không in gì; nếu Core dirty, dừng để xử lý Core PR trước. `--checkout` đưa worktree về SHA mà parent app đang ghim, còn `switch --detach` bảo đảm không vô tình tiếp tục làm việc trên nhánh Core. Dòng `git diff --cached` phải cho thấy gitlink `.ai-os-core` trỏ tới commit `main` Core vừa được review/merge. Mở **một** app PR từ `add-ai-os-core` vào `main` sau commit này. Không tạo thêm app branch trong onboarding: app PR duy nhất chứa loader, context Local và pointer Core đã Active. Với Core thay đổi về sau, dùng Giai đoạn 2 để tạo PR cập nhật pointer riêng.

Lặp lại **Bước 5** tại từng app đã làm Bước 2–3: chỉ citation-owner app làm Bước 4, nhưng mọi app đều phải tự commit/PR gitlink tới cùng commit Core đã merge. Không app nào tự copy tài liệu Shared từ app owner.

**6. Dev khác clone app**

Khi 1 dev khác (không phải người vừa add submodule ở Bước 2) clone lại app này lần đầu, `git clone` bình thường **không tự lấy nội dung Core về** — thư mục `.ai-os-core/` sẽ trống (không phải lỗi, chỉ là git submodule mặc định hoạt động vậy). Cần chạy thêm bước `--init --recursive`:

```bash
git clone <url-repo-app>
cd <app>
git submodule update --init --recursive --checkout
git -C .ai-os-core switch --detach
```

Nếu đã clone rồi mới nhận ra `.ai-os-core/` trống (quên bước trên) → **không cần clone lại từ đầu**, chỉ cần chạy `git submodule update --init --recursive --checkout` rồi `git -C .ai-os-core switch --detach` ngay trong thư mục app đã clone.

**Mỗi ngày hoặc sau khi đổi branch/pull app:** chỉ làm khi Core không có thay đổi và không đứng trên Core branch. Lệnh dưới chỉ checkout đúng commit Core mà app vừa pull đã ghim; nó **không** tự nâng Core lên bản mới và không làm thay đổi con trỏ submodule.

```bash
git -C .ai-os-core status --short
git -C .ai-os-core branch --show-current
git pull --ff-only
git submodule update --init --recursive --checkout
```

Hai lệnh đầu phải không in gì. Nếu Core dirty hoặc đang ở branch, hoàn tất/chuyển giao Core PR trước; không force checkout để "cho nhanh" vì có thể mất baseline/tài liệu Shared. Nếu `git pull --ff-only` không phù hợp vì branch app đang có thay đổi chưa commit, xử lý/rebase branch app theo quy trình bình thường trước; đừng dùng `git submodule update --remote` như một bước "đồng bộ hằng ngày".

## Cập nhật Core khi Business rule/API contract đổi

Core **không tự đẩy** thay đổi sang app nào cả — mỗi app đứng yên ở đúng commit lúc add submodule, cho tới khi tự pull. Toàn bộ có 2 giai đoạn: **sửa Core trên nhánh riêng + Pull Request**, rồi **mỗi app tự kéo bản đã merge về sau**.

⚠️ **Không sửa/push thẳng vào `main` của Core.** Nhiều app (BE, FE, Queue...) cùng có quyền ghi vào `.ai-os-core` — push thẳng `main` dễ conflict khi 2 app sửa gần nhau về thời gian, và nguy hiểm hơn: không có gì chặn trường hợp 1 app ghi nhầm nội dung riêng của nó (VD chi tiết Spring Security của BE, hoặc Angular Security của FE) vào đúng phần đang dùng chung — nội dung sai/lạc trở thành "sự thật chung" của cả hệ thống ngay khi push, không ai kiểm tra trước.

### Trường hợp source owner đổi và citation Shared bị ảnh hưởng

Đây là **hai PR liên kết**, không phải cố commit baseline của Core vào PR app:

1. Dev sửa source trên branch của **citation-owner app**. Nếu source đó có citation Shared, owner chạy check tại gốc app: `node .ai-os-core/AI-OS/06_Tooling/check_citations.js --repo . --dir .ai-os-core/AI-OS/Project --files <file-vua-sua>`. `<file-vua-sua>` và mọi path citation Shared phải tương đối từ gốc app owner (VD `src/...`), không phải từ Core.
2. Tạo branch Core theo Giai đoạn 1 dưới đây; sửa tài liệu Shared cần thiết. Sau đó **quay lại gốc citation-owner app** (không đứng trong `.ai-os-core/`), rồi owner chạy full check và mới record:

   ```bash
   node .ai-os-core/AI-OS/06_Tooling/check_citations.js --repo . --dir .ai-os-core/AI-OS/Project
   node .ai-os-core/AI-OS/06_Tooling/check_citations.js --repo . --dir .ai-os-core/AI-OS/Project --record
   ```

   Nếu đã đọc mọi `STALE` và xác nhận rule vẫn đúng, thêm `--force-accept-stale` vào lệnh record. Quay lại `.ai-os-core/` để commit cả tài liệu Shared lẫn `.citation_baseline.json` vào **Core PR**.

   Trong lúc Core PR chưa merge, `git status` ở app owner sẽ thấy `.ai-os-core` đổi SHA — đó là bình thường. **Không** `git add .ai-os-core` vào source app PR và không dùng `git add -A` ở parent app; stage/commit source app bằng đường dẫn cụ thể. Chỉ Giai đoạn 2 sau khi Core merge mới tạo app PR cập nhật con trỏ.
3. Chỉ record sau khi source đã **commit** ở head cuối cùng của app PR. Core PR ghi link tới app PR và SHA source đó. Reviewer kiểm tra cả nội dung Shared lẫn việc source/app PR khớp với citation. Nếu source rebase/conflict/đổi thêm, owner chạy lại full check/record trước merge.
4. Merge app source trước, rồi merge Core PR. Sau đó từng app nhận commit Core mới bằng Giai đoạn 2. Không hand-edit hash baseline để giải quyết conflict: giải quyết nội dung/baseline JSON trước, rồi owner chạy lại check/record.

Repo không phải citation owner vẫn có thể đề xuất/sửa prose Shared qua Core PR, nhưng không thêm citation trỏ source của chính nó và không record baseline Shared.

**Giai đoạn 1 — Sửa trên nhánh riêng, mở Pull Request**

**Không cần tạo riêng 1 bản clone Core khác** — `.ai-os-core/` nằm sẵn bên trong bất kỳ app nào (BE, FE...) đã add submodule chính là 1 bản clone thật của Core. Đang làm việc ở app nào (VD BE), sửa ngay tại đó, nhưng **luôn tạo nhánh riêng trước khi sửa**:

```bash
cd .ai-os-core
git checkout -b update-business-abc
```

(đổi `update-business-abc` thành tên mô tả đúng thay đổi bạn đang làm). Sửa các đường dẫn **đầy đủ bên trong Core**: `AI-OS/Project/Business.md`, `AI-OS/Project/Domain/**`, `AI-OS/Project/Database.md`, `AI-OS/Project/API.md`, `AI-OS/Project/Glossary.md`; đồng thời thêm 1 dòng vào **`AI-OS/Project/CHANGELOG.md`** (đầu file, dòng mới nhất lên trên) tóm tắt đúng thay đổi này, VD `- 2026-08-06: Business.md — them rule hoan tien >500k can duyet 2 cap`. Không ghi thay đổi Shared vào `AI-OS/CHANGELOG.md` vì đó là changelog BASE/framework. Rồi:

```bash
git add .
git commit -m "cap nhat business rule / API contract"
git push origin update-business-abc
```

(không cần `HEAD:` ở đây — vừa `checkout -b update-business-abc` xong nên đang đứng thật trên nhánh đó, không phải detached HEAD. `git push origin update-business-abc` tự hiểu là đẩy đúng nhánh local này lên nhánh remote cùng tên. Cú pháp `HEAD:<branch>` chỉ cần khi đang ở detached HEAD, không có nhánh local nào để git tự khớp — flow trong skill này luôn `checkout -b` trước khi sửa Core, nên không rơi vào trường hợp đó ở bất kỳ bước nào.)

`git add .` ở trên chạy **bên trong Core**. Khi quay về parent app, không stage `.ai-os-core` vào app branch trong lúc Core PR chưa merge; parent chỉ nhận commit Core merge qua Giai đoạn 2.

Mở trang GitHub/GitLab của repo Core, tạo **Pull Request** từ nhánh `update-business-abc` vào `main`. Conflict (nếu có app khác vừa merge trước) sẽ hiện rõ ngay trên PR để xử lý, không âm thầm mất nội dung như push thẳng.

Reviewer **phải là người đúng thẩm quyền loại nội dung đang sửa** — không phải bất kỳ ai rảnh tay merge cho nhanh, nếu không Core sẽ dần thành "kho ghi chú" không ai chịu trách nhiệm về tính đúng. Cùng bảng phân quyền đã dùng cho setup 1-app (`HuongDanChay.md` Bước 6):

| Sửa file | Reviewer phù hợp |
|---|---|
| `Business.md`/`Domain/**`/`Glossary.md` | Domain owner / tech lead |
| `API.md` | Backend **và** Frontend API owner — đổi 1 phía dễ sai hợp đồng phía còn lại, khác setup 1-app (chỉ có 1 phía) |
| `Database.md` | Backend/DB owner |
| BASE/tooling trong Core (`00_Core`, `02_AI_Skills`–`06_Tooling`, khung `01_Tech_Knowledge`) | AI-OS maintainer, ngoài reviewer nội dung hệ thống nếu có |

Reviewer xác nhận đúng nội dung, không đè/lẫn nội dung của app khác — **trước khi merge, cập nhật `last_review: <ngày hôm nay>`** trong frontmatter file vừa sửa (giữ `status: Active`, hoặc đổi từ `Draft` sang `Active` nếu đây là lần review đầu tiên) — rồi mới **Merge** trên GitHub/GitLab. Thiếu bước này thì `last_review` cũ dần vô nghĩa, không ai biết lần cuối có người thật sự xác nhận nội dung là khi nào.

⚠️ **Merge xong chưa phải đã xong việc** — nhánh `update-business-abc` chỉ mới nằm trên remote Core; `.ai-os-core` cục bộ (trong BE) vẫn đang đứng ở nhánh đó, chưa biết `main` vừa có 1 commit merge mới (commit merge khác với commit bạn vừa push). **App vừa dùng để sửa (BE) làm tiếp Giai đoạn 2 y như mọi app khác** — không còn ngoại lệ nào được bỏ qua Bước 2, khác với flow push-thẳng-main trước đây.

**Giai đoạn 2 — Sau khi PR đã merge: app nào muốn nhận Core mới thì tạo PR cập nhật con trỏ**

**Bước 2 — Chuẩn bị nhánh app, kéo Core mới nhất về.** Pointer PR phải bắt đầu từ **nhánh đích mới nhất của app** (ở đây là `main`), không bắt đầu từ branch source vừa merge. Điều này đặc biệt quan trọng khi app dùng squash/rebase merge: tạo branch từ source cũ có thể kéo lại source diff hoặc sinh conflict. Tại gốc app, khi không có thay đổi app chưa commit:

```bash
git -C .ai-os-core status --short
git switch main
git pull --ff-only
git submodule update --init --recursive --checkout
git -C .ai-os-core switch --detach
git -C .ai-os-core branch --show-current
git switch -c update-ai-os-core-<ten-thay-doi>
git submodule update --remote .ai-os-core
```

Lệnh `status` đầu phải không in gì. Nếu Core đang dirty, **dừng** để commit/chuyển giao Core PR theo quyết định của người sở hữu; không reset/force checkout cho nhanh. Sau khi `git pull`, `git submodule update --checkout` chỉ đưa Core về SHA hiện tại mà `main` app đang ghim, không nâng version; `git -C .ai-os-core switch --detach` sau đó bảo đảm nó không còn đứng trên branch Core. Chỉ chạy hai lệnh này nếu Core branch (nếu có) đã merge và không còn thay đổi cần giữ. Lệnh `branch --show-current` sau đó cũng phải không in gì (detached HEAD sạch). Khi sạch, vì lúc add submodule đã cấu hình nhánh `main` (`git submodule add -b main`, mục "2. Mỗi app add Core làm submodule" ở Quy trình setup), `git submodule update --remote` fetch rồi checkout commit mới nhất của nhánh đó. Nếu Core dùng nhánh khác, đổi rõ tên nhánh ở `git submodule add -b ...`/`set-branch`.

Trước khi tạo PR app, đọc `.ai-os-core/AI-OS/Project/CHANGELOG.md` để biết Core vừa đổi gì. Lệnh vẫn checkout **detached HEAD** tại SHA đã chọn — đây là chủ ý của submodule; không dùng `cd .ai-os-core && git pull` vì checkout của đa số dev không đứng trên nhánh Core.

**Bước 3 — Báo cho app biết "giờ dùng bản Core mới này", rồi lưu lại**

Vẫn đứng tại **gốc App** (không `cd` vào `.ai-os-core` — khác Giai đoạn 1, lúc sửa Core mới cần vào trong đó):

```bash
git add .ai-os-core
git commit -m "update AI-OS Core"
git push -u origin update-ai-os-core-<ten-thay-doi>
```

Mở **app PR** từ `update-ai-os-core-<ten-thay-doi>` vào `main`; reviewer đọc `.ai-os-core/AI-OS/Project/CHANGELOG.md` và đánh giá ảnh hưởng trước merge. Với repo app, `.ai-os-core` chỉ là 1 "con trỏ" ghi đúng 1 commit cụ thể của Core — không phải nội dung file thật. Bước 2 chỉ cập nhật con trỏ đó trong thư mục làm việc, **chưa lưu lại gì cả** — `git add` đưa con trỏ mới vào staging area; `git commit` lưu vào lịch sử App **trên máy bạn**; `git push` mới đưa branch lên remote để PR/reviewer thấy được. Bỏ qua `commit` → con trỏ mới chỉ nằm trong working tree, mất khi `checkout`/`stash`. Không push/không merge app PR → remote `main` vẫn ghim Core cũ, đúng như chưa nhận bản mới.

Lặp lại Bước 2-3 cho từng app **đã quyết định nhận** bản mới, kể cả app vừa dùng để sửa ở Giai đoạn 1. App nào chưa cập nhật con trỏ vẫn tiếp tục dùng Core cũ; đó là quyết định có chủ ý, không tự động theo app khác.

Việc mỗi app phải tự kéo (không tự động) là chủ ý — tránh 1 thay đổi ở Core làm hỏng app khác đang code giữa đường. Đánh đổi: dễ có app dùng bản Core cũ nếu quên pull, không có gì tự nhắc, cần tự kỷ luật kiểm tra định kỳ.

## Khi nào đóng góp lên AI-OS gốc (framework) — khác với "Cập nhật Core"

Nguyên tắc chung: `CLAUDE.md` §6. Mục dưới đây là cơ chế + ví dụ cụ thể cho pattern nhiều app.

Mục "Cập nhật Core" trên là cho **Business/Domain/Database/API/Glossary — nội dung riêng của hệ thống này**, đổi thường xuyên theo từng feature. Mục này là cho **BASE** (`00_Core`, `02_AI_Skills`, `03_Prompt_Library`, `04_Checklists`, `05_Templates`, `06_Tooling`, cùng `01_Tech_Knowledge/README.md` + `_Template.md`) — kiến thức **dùng chung cho MỌI project khác, không riêng hệ thống này** — đổi hiếm, không đồng bộ tự động, không theo lịch. Từng `01_Tech_Knowledge/<Tech>.md` là Local của app, không phải BASE để copy/sync.

Chỉ đóng góp lên khi **bạn** (người, không phải AI tự quyết) xác nhận kiến thức **đủ phổ quát** — đúng cho mọi project dùng AI-OS, không phải chỉ đúng cho app/hệ thống đang code. Ví dụ: đang code BE, phát hiện 1 prompt dùng lại được, 1 workflow hay, 1 checklist nên có, hoặc 1 rule BASE bị sai/thiếu.

Đúng tiêu chí trên thì làm — giống đóng góp vào 1 framework mở, không phải sửa file nội bộ:

1. Mở bản clone thật của repo AI-OS gốc (VD `d:\Demo\AI`, remote `github.com/thainguyen68/AI-OS`) — **không phải `.ai-os-core/`** trong app (đó chỉ là 1 bản BASE được copy vào lúc tạo Core, không phải bản gốc).
2. Tạo nhánh riêng, thêm/sửa đúng file BASE liên quan, commit, push nhánh đó lên remote AI-OS gốc.
3. Mở Pull Request trên repo AI-OS gốc — reviewer là **AI-OS maintainer** (cùng vai trò đã dùng cho setup 1-app, `HuongDanChay.md` Bước 6), không phải bất kỳ ai. Trước khi merge, maintainer thêm 1 mục vào đầu `AI-OS/CHANGELOG.md` (ngày + tóm tắt 1 dòng) — không cần quyết định số version, chỉ cần mô tả đúng đã đổi gì. Rồi mới merge. **Không sửa/push thẳng `main` của AI-OS gốc**, vì ảnh hưởng MỌI project khác đang dùng framework này, rủi ro còn lớn hơn "Cập nhật Core" (ở đó chỉ ảnh hưởng 1 hệ thống).

Merge xong, `.ai-os-core/AI-OS/` của Core (và mọi Core khác đang dùng framework này) **vẫn không tự nhận được** — không có submodule/cơ chế tự động nối AI-OS gốc với Core, chỉ có chiều App↔Core (submodule) đã nói ở trên. Core nào muốn mang bản BASE mới về, làm đúng quy trình như mục "Cập nhật Core" (nhánh riêng + PR vào Core) — chỉ khác nội dung sửa lần này là copy tay từ AI-OS gốc vào, không phải tự viết business rule mới (`Framework_Audit.md` mục 7). Với root `CLAUDE.md`, merge nội dung framework **bên dưới** `CORE-MODE-OVERRIDE` markers; không copy đè block Core-mode, reviewer xác nhận marker vẫn còn trước merge.

Trước khi quyết có cần đồng bộ hay không: đọc `AI-OS/CHANGELOG.md` của AI-OS gốc, so ngày các mục với ngày Core đồng bộ lần cuối — biết ngay lệch bao xa và đổi gì, không cần `diff -rq` cả 2 thư mục cạnh nhau (không khả thi nếu Core không nằm cùng máy với AI-OS gốc).

## Trade-off cần biết
- Thêm 1 khái niệm git (submodule) cả team cần quen — 3 điểm dễ nhầm: quên `--init --recursive` khi clone/pull app (Bước 6); dùng `--remote` mỗi ngày thay vì chỉ checkout SHA app đã ghim; hoặc dùng `cd .ai-os-core && git pull` ở detached HEAD thay vì `git submodule update --remote` khi chủ động cập nhật Core.
- Việc code ở app còn khớp đúng version Core đang dùng hay không — không tool nào tự kiểm tra được, vẫn là Loại 3 (`Docs_Drift_Check.md`), cần người/AI đọc hiểu.
- Sửa Core chậm hơn push thẳng — phải qua nhánh riêng + Pull Request + review trước khi merge (mục "Cập nhật Core" trên). Đánh đổi bắt buộc: bỏ qua bước review để nhanh hơn thì mất luôn tác dụng chặn conflict/nội dung sai lẫn giữa các app — đây chính là rủi ro pattern này cố tình thiết kế để tránh.

## Checklist liên quan
- Không có checklist riêng — đây là skill setup kiến trúc, không phải checklist đánh giá code.

## Output
- Repo AI-OS Core mới, chứa BASE (kèm `AI-OS/CHANGELOG.md` copy từ AI-OS gốc — biết BASE đang dùng đổi gì, theo ngày) + phần Shared thật (không phải khung trống), `Project/CHANGELOG.md`, và quyết định citation-owner trong Shared `Decision_Log.md`.
- `Business.md`/`Domain/**` (nếu có)/`Database.md`/`API.md`/`Glossary.md` có frontmatter `status: Draft` + `last_review` trống — chưa qua review thật, chưa được dùng làm contract; chờ đúng reviewer (bảng ở mục "Cập nhật Core") xác nhận trước khi app khác tin dùng.
- Mỗi app: có `.ai-os-core/` (submodule), file instruction đã trỏ đọc Core, `AI-OS/Project/` chỉ còn nội dung Local bắt buộc (`Project_Profile.md`, kiến trúc, convention, local decision) và `01_Tech_Knowledge/<Tech>.md` riêng app.
- Ghi lại quyết định áp dụng pattern này (và lý do không chọn monorepo/quy ước path) vào `Decision_Log.md` của mỗi app liên quan.
