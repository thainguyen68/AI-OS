#!/usr/bin/env node
/**
 * check_citations.js — phát hiện citation `file:line` trong .md bị lệch so với source thật
 * (Loại 2, xem AI-OS/02_AI_Skills/Docs_Drift_Check.md và 06_Tooling/README.md để biết cơ chế/lý do).
 *
 * Citation ID ổn định (tuỳ chọn, xem 06_Tooling/README.md): thêm dòng
 * "<!-- citation-id: ten-id -->" ngay phía trên dòng chứa citation để baseline key không phụ thuộc
 * số dòng .md — chèn/xoá dòng phía trên không làm citation cũ bị "orphan" thành NEW. Không có ID
 * vẫn hoạt động như cũ (key theo số dòng .md).
 *
 * Usage:
 *   node check_citations.js --files a.java,b.java [--record] [--force-accept-stale] [--json]
 *   node check_citations.js [--dir <path>] [--repo <path>] [--record] [--force-accept-stale] [--strict] [--json]
 *
 *   --files   Danh sách file (cách nhau bởi dấu phẩy) vừa sửa — chỉ check citation trỏ vào
 *             đúng những file này.
 *   --dir     Thư mục .md đã tồn tại cần quét, phải nằm trong repo (mặc định: AI-OS/Project,
 *             tương đối với --repo)
 *   --repo    Gốc project (mặc định: tự dò bằng git nếu có, không thì dùng cwd)
 *   --record  Ghi hash hiện tại cho citation NEW (chưa có baseline) và citation không đổi hash
 *             (giữ nguyên recordedAt cũ). Citation STALE mặc định KHÔNG được ghi đè — baseline cũ
 *             giữ nguyên, vẫn tiếp tục bị flag ở lần check sau, trừ khi có thêm --force-accept-stale.
 *             INVALID_RANGE/OUTSIDE_REPO/OUT_OF_RANGE/UNRESOLVED/AMBIGUOUS không bao giờ ghi được.
 *   --force-accept-stale  Dùng cùng --record: xác nhận đã đọc lại nội dung của mọi citation đang
 *             STALE và rule vẫn đúng — cho phép --record ghi đè baseline cho STALE. Không có flag
 *             này, --record bỏ qua STALE (an toàn hơn: tránh lỡ tay "nuốt" cảnh báo trước khi đọc kỹ).
 *   --strict  exit code 1 nếu có citation khả nghi: STALE/INVALID_RANGE/OUTSIDE_REPO/
 *             UNRESOLVED/AMBIGUOUS/OUT_OF_RANGE (dùng cho CI). Mặc định: chỉ cảnh báo.
 *   --json    In kết quả dạng JSON.
 */

const { execSync } = require("child_process");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const IGNORE_DIRS = new Set([".git", "node_modules", "target", "dist", "build", "out", ".idea", ".vscode", "AI-OS"]);
// Citation là bằng chứng ngắn, không phải cách trích cả file. Giới hạn này chặn typo như 1-999999999
// làm tool cấp phát mảng rất lớn; tên hằng số + README là nguồn giải thích duy nhất cho giới hạn này.
const MAX_CITATION_LINES = 10_000;
const NON_RECORDABLE_STATUSES = new Set(["INVALID_RANGE", "OUTSIDE_REPO", "OUT_OF_RANGE", "UNRESOLVED", "AMBIGUOUS"]);

function sh(cmd, cwd) {
  try {
    return execSync(cmd, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  } catch (err) {
    return null;
  }
}

function parseArgs(argv) {
  const args = { dir: null, repo: null, mode: null, files: null, record: false, forceAcceptStale: false, strict: false, json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--dir") args.dir = argv[++i];
    else if (a === "--repo") args.repo = argv[++i];
    else if (a === "--files") args.files = argv[++i].split(",").map((f) => f.trim().replace(/\\/g, "/")).filter(Boolean);
    else if (a === "--record") args.record = true;
    else if (a === "--force-accept-stale") args.forceAcceptStale = true;
    else if (a === "--strict") args.strict = true;
    else if (a === "--json") args.json = true;
  }
  if (!args.mode) args.mode = args.files ? "files" : "full";
  return args;
}

function findRepoRoot(explicitRepo) {
  if (explicitRepo) return path.resolve(explicitRepo);
  const viaGit = sh("git rev-parse --show-toplevel", process.cwd());
  if (viaGit) return viaGit;
  return process.cwd(); // không có git — dùng cwd làm gốc, vẫn hoạt động bình thường
}

function isPathInsideRepo(repo, candidate) {
  const relative = path.relative(path.resolve(repo), path.resolve(candidate));
  return relative === "" || (!relative.startsWith(".." + path.sep) && relative !== ".." && !path.isAbsolute(relative));
}

function requirePathInsideRepo(repo, candidate, optionName) {
  if (!isPathInsideRepo(repo, candidate)) {
    throw new Error(`${optionName} phải nằm trong repo: ${candidate}`);
  }
  // Không tự tạo --dir: tool chỉ quét tài liệu đã tồn tại. Điều này cũng chặn trường hợp một
  // ancestor là symlink/junction ra ngoài repo rồi --record mkdir child/baseline ở đích đó.
  if (!fs.existsSync(candidate)) {
    throw new Error(`${optionName} phải là thư mục đã tồn tại trong repo: ${candidate}`);
  }
  try {
    const realpath = fs.realpathSync.native || fs.realpathSync;
    const realCandidate = realpath(candidate);
    if (!isPathInsideRepo(realpath(repo), realCandidate) || !fs.statSync(realCandidate).isDirectory()) {
      throw new Error(`${optionName} phải nằm trong repo: ${candidate}`);
    }
  } catch (e) {
    if (/phải nằm trong repo/.test(e.message)) throw e;
    throw new Error(`${optionName} không đọc được: ${candidate}`);
  }
}

// Kiểm tra thêm realpath khi file đã tồn tại để một symlink/junction trong repo không trỏ tool ra ngoài.
function isExistingPathInsideRepo(repo, candidate) {
  if (!isPathInsideRepo(repo, candidate) || !fs.existsSync(candidate)) return false;
  try {
    const realpath = fs.realpathSync.native || fs.realpathSync;
    const realCandidate = realpath(candidate);
    return isPathInsideRepo(realpath(repo), realCandidate) && fs.statSync(realCandidate).isFile();
  } catch (e) {
    return false;
  }
}

function findMarkdownFiles(dir) {
  const out = [];
  const stack = [dir];
  while (stack.length) {
    const cur = stack.pop();
    if (!fs.existsSync(cur)) continue;
    const entries = fs.readdirSync(cur, { withFileTypes: true });
    for (const e of entries) {
      const full = path.join(cur, e.name);
      if (e.isDirectory()) stack.push(full);
      else if (e.isFile() && e.name.toLowerCase().endsWith(".md")) out.push(full);
    }
  }
  return out;
}

// Bắt citation dạng `path/to/File.ext:12` hoặc `path/to/File.ext:12-34` hoặc
// `path/to/File.ext:12-34,56,78-90` (nhiều range cách nhau bởi dấu phẩy).
const CITATION_RE = /`([\w][\w\-./\\]*\.[A-Za-z0-9]+):(\d+(?:-\d+)?(?:,\d+(?:-\d+)?)*)`/g;

// ID ổn định cho citation (tuỳ chọn) — ghi ở dòng NGAY PHÍA TRÊN dòng chứa citation, không có
// dòng trống ở giữa: <!-- citation-id: order-cancel-admin -->. Mục đích: baselineKey() dùng ID
// này thay cho số dòng .md khi có, để chèn/xoá dòng phía trên trong .md không làm "orphan" baseline
// (xem baselineKey()). Không bắt buộc — citation không có ID vẫn hoạt động như cũ (key theo mdLine).
//
// QUAN TRỌNG cho việc sửa regex này về sau: charset không được thêm ':' vào. baselineKey() dùng "#"
// để nối key theo ID và ":" để nối key theo mdLine — 2 format khác dấu phân cách nên khó trùng, nhưng
// điều đảm bảo chắc chắn (đã chứng minh + brute-force test, xem check_citations.test.js) là: mọi key
// theo mdLine luôn có dấu ":" nằm bên phải phần relMdPath; nếu relMdPath đó tình cờ chứa "#", phần còn
// lại sau "#" (ứng viên citationId) vẫn luôn chứa dấu ":" đó. Vì charset citationId hiện tại KHÔNG
// cho phép ':', ứng viên đó luôn bị coi là không hợp lệ -> 2 loại key không bao giờ trùng nhau. Nếu
// sau này mở charset này ra bao gồm ':', đảm bảo trên sẽ mất — cần đánh giá lại trước khi đổi.
// Đảm bảo trên còn phụ thuộc 1 điều nữa (không chỉ charset citationId): dấu "|" ngăn phần "md" và
// phần "source" trong key LUÔN là dấu "|" cuối cùng trong chuỗi, vì charset của sourcePath (xem
// CITATION_RE) và ranges đều không cho phép "|" — nên dù relMdPath có chứa "|" (hợp lệ trên
// Linux/macOS), việc xác định ranh giới "|" đúng vẫn không bị ảnh hưởng. Nếu sau này charset
// sourcePath/ranges được nới ra để cho phép "|", đảm bảo này cũng cần đánh giá lại.
const CITATION_ID_RE = /^\s*<!--\s*citation-id:\s*([A-Za-z0-9._-]+)\s*-->\s*$/;

// Nhận diện lỏng hơn CITATION_ID_RE (không cần khớp toàn dòng) — chỉ để LOẠI dòng khai báo ID khỏi
// việc quét CITATION_RE, tránh trường hợp dòng comment có nội dung thừa (VD giải thích thêm, chứa
// sẵn 1 đoạn `file:line` khác) bị hiểu nhầm thành 1 citation "phantom" thật. Dòng comment sai cú
// pháp (có nội dung thừa) vẫn bị loại khỏi CITATION_RE nhưng KHÔNG cung cấp citationId hợp lệ (chỉ
// CITATION_ID_RE khớp toàn dòng mới cung cấp) — an toàn, tự fallback về key theo mdLine như cũ.
const CITATION_ID_LINE_RE = /^\s*<!--\s*citation-id:/;

function extractCitations(mdFile, repo) {
  const lines = fs.readFileSync(mdFile, "utf8").split(/\r?\n/);
  const relMdPath = path.relative(repo, mdFile).replace(/\\/g, "/");
  const found = [];
  lines.forEach((lineText, idx) => {
    if (CITATION_ID_LINE_RE.test(lineText)) return; // dòng khai báo citation-id, không quét citation trên dòng này
    let m;
    CITATION_RE.lastIndex = 0;
    while ((m = CITATION_RE.exec(lineText)) !== null) {
      const prevLine = idx > 0 ? lines[idx - 1] : "";
      const idMatch = prevLine.match(CITATION_ID_RE);
      found.push({
        mdFile,
        relMdPath,
        mdLine: idx + 1,
        sourcePath: m[1],
        ranges: m[2],
        citationId: idMatch ? idMatch[1] : null,
      });
    }
  });
  return found;
}

function parseRanges(ranges) {
  const lineNums = [];
  for (const part of ranges.split(",")) {
    const m = part.match(/^(\d+)(?:-(\d+))?$/);
    if (!m) throw invalidRangeError(ranges, `phần "${part}" không đúng cú pháp`);
    const start = Number(m[1]);
    const end = m[2] ? Number(m[2]) : start;
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 1 || end < start) {
      throw invalidRangeError(ranges, "chỉ nhận số dòng nguyên dương, tăng dần và trong phạm vi số an toàn");
    }
    const count = end - start + 1;
    if (!Number.isSafeInteger(count) || count > MAX_CITATION_LINES || lineNums.length + count > MAX_CITATION_LINES) {
      throw invalidRangeError(ranges, `tối đa ${MAX_CITATION_LINES.toLocaleString("vi-VN")} dòng cho một citation`);
    }
    for (let i = start; i <= end; i++) lineNums.push(i);
  }
  return lineNums;
}

function invalidRangeError(ranges, reason) {
  const error = new Error(`Citation range "${ranges}" không hợp lệ: ${reason}.`);
  error.code = "INVALID_RANGE";
  return error;
}

// Quét toàn bộ repo tìm file có path kết thúc trùng với citedPath — dùng khi không có git
// hoặc git ls-files không tìm ra. Chậm hơn git nhưng không phụ thuộc gì cả.
function walkFindBySuffix(repo, citedPath) {
  const normalizedCited = citedPath.replace(/\\/g, "/");
  const wantedSuffix = "/" + normalizedCited;
  const matches = [];
  const stack = [repo];
  while (stack.length) {
    const cur = stack.pop();
    let entries;
    try {
      entries = fs.readdirSync(cur, { withFileTypes: true });
    } catch (e) {
      continue;
    }
    for (const e of entries) {
      if (e.isDirectory()) {
        if (IGNORE_DIRS.has(e.name)) continue;
        stack.push(path.join(cur, e.name));
      } else if (e.isFile()) {
        const rel = path.relative(repo, path.join(cur, e.name)).replace(/\\/g, "/");
        if (rel === normalizedCited || rel.endsWith(wantedSuffix)) matches.push(rel);
      }
    }
  }
  return matches;
}

function resolveExistingSourcePath(repo, candidate) {
  const full = path.resolve(repo, candidate);
  if (!isPathInsideRepo(repo, full)) return { status: "outside_repo" };
  if (!fs.existsSync(full)) return { status: "missing" };
  try {
    const realpath = fs.realpathSync.native || fs.realpathSync;
    const realCandidate = realpath(full);
    if (!isPathInsideRepo(realpath(repo), realCandidate)) return { status: "outside_repo" };
    if (!fs.statSync(realCandidate).isFile()) return { status: "missing" };
  } catch (e) {
    return { status: "missing" };
  }
  return { status: "ok", resolved: path.relative(repo, full).replace(/\\/g, "/") };
}

function resolveSourcePath(repo, citedPath) {
  const direct = resolveExistingSourcePath(repo, citedPath);
  if (direct.status === "ok" || direct.status === "outside_repo") return direct;

  const normalizedCited = citedPath.replace(/\\/g, "/");
  const viaGit = sh(`git ls-files`, repo);
  let candidates;
  if (viaGit !== null) {
    const files = viaGit.split(/\r?\n/).filter(Boolean);
    candidates = files.filter((f) => f === normalizedCited || f.endsWith("/" + normalizedCited));
  } else {
    // Không có git (hoặc không phải git repo) — tự quét thư mục, không phụ thuộc gì cả.
    candidates = walkFindBySuffix(repo, normalizedCited);
  }
  if (candidates.length === 1) {
    const resolved = resolveExistingSourcePath(repo, candidates[0]);
    return resolved.status === "ok" || resolved.status === "outside_repo"
      ? resolved
      : { status: "unresolved", candidates: [] };
  }
  if (candidates.length > 1) return { status: "ambiguous", candidates };
  return { status: "unresolved", candidates: [] };
}

function hashOfLines(repo, sourceFile, ranges) {
  const full = path.resolve(repo, sourceFile);
  if (!isExistingPathInsideRepo(repo, full)) return null;
  const wanted = parseRanges(ranges);
  const rawLines = fs.readFileSync(full, "utf8").split(/\r?\n/);
  // File thường kết thúc bằng newline cuối file, sinh ra 1 phần tử rỗng cuối mảng sau split —
  // bỏ nó khi tính "tổng số dòng thật" để khớp với số dòng hiển thị trong editor/git, không lệch 1.
  const lines = rawLines.length > 0 && rawLines[rawLines.length - 1] === "" ? rawLines.slice(0, -1) : rawLines;
  const outOfRange = wanted.some((n) => n - 1 < 0 || n - 1 >= lines.length);
  const content = wanted.map((n) => (n - 1 >= 0 && n - 1 < lines.length ? lines[n - 1] : "")).join("\n");
  const hash = crypto.createHash("sha1").update(content).digest("hex").slice(0, 16);
  return { hash, outOfRange, totalLines: lines.length };
}

// Có citationId (xem CITATION_ID_RE) -> key không phụ thuộc số dòng .md, sống sót qua việc chèn/xoá
// dòng phía trên trong file .md. Không có -> fallback về key cũ theo mdLine (tương thích ngược với
// baseline đã ghi trước khi có cơ chế này).
function baselineKey(c) {
  if (c.citationId) return `${c.relMdPath}#${c.citationId}|${c.sourcePath}:${c.ranges}`;
  return `${c.relMdPath}:${c.mdLine}|${c.sourcePath}:${c.ranges}`;
}

function baselineError(baselinePath, reason) {
  const error = new Error(
    `Baseline không hợp lệ tại "${baselinePath}": ${reason}. Khôi phục file từ git hoặc sửa/xoá nó có chủ ý trước khi chạy --record.`
  );
  error.code = "INVALID_BASELINE";
  return error;
}

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function loadBaseline(baselinePath) {
  if (!fs.existsSync(baselinePath)) return {};
  let raw;
  try {
    raw = fs.readFileSync(baselinePath, "utf8");
  } catch (e) {
    throw baselineError(baselinePath, `không đọc được file (${e.code || e.message})`);
  }
  let baseline;
  try {
    baseline = JSON.parse(raw);
  } catch (e) {
    throw baselineError(baselinePath, "JSON bị hỏng");
  }
  if (!isPlainObject(baseline)) throw baselineError(baselinePath, "root phải là object");
  for (const [key, entry] of Object.entries(baseline)) {
    if (!isPlainObject(entry) || typeof entry.hash !== "string" || (entry.recordedAt !== undefined && typeof entry.recordedAt !== "string")) {
      throw baselineError(baselinePath, `entry "${key}" không có dạng { hash, recordedAt? } hợp lệ`);
    }
  }
  return baseline;
}

function saveBaseline(baselinePath, baseline) {
  fs.mkdirSync(path.dirname(baselinePath), { recursive: true });
  // Ghi cùng thư mục rồi rename để process bị dừng giữa lúc ghi không làm hỏng baseline cũ.
  const tempPath = `${baselinePath}.tmp-${process.pid}-${crypto.randomBytes(6).toString("hex")}`;
  try {
    fs.writeFileSync(tempPath, JSON.stringify(baseline, null, 2) + "\n", "utf8");
    fs.renameSync(tempPath, baselinePath);
  } catch (e) {
    try {
      fs.unlinkSync(tempPath);
    } catch (cleanupError) {
      // Temp file chỉ là artefact có thể xoá an toàn ở lần sửa tay tiếp theo; giữ lỗi gốc bên dưới.
    }
    throw e;
  }
}

// Ghi đè `baseline` tại chỗ với hash mới nhất của mọi result có currentHash và status cho phép.
// Bỏ qua (không đụng recordedAt) nếu hash không đổi so với entry đã có — tránh diff/conflict vô nghĩa
// trong file baseline (đã version-control) khi nhiều dev/CI cùng chạy --record ở thời điểm khác nhau.
// Mặc định (opts.forceAcceptStale falsy) cũng bỏ qua mọi result có status STALE — nếu không, ai chạy
// --record ngay sau khi thấy STALE (mà chưa thực sự đọc lại xem rule còn đúng không) sẽ vô tình ghi đè
// baseline bằng hash chưa xác nhận, khiến cảnh báo STALE bị "nuốt" mất ở lần check sau. Chỉ khi gọi
// rõ ràng với { forceAcceptStale: true } (tương ứng cờ CLI --force-accept-stale) mới cho ghi STALE.
// Trả về số citation thực sự mới/đổi (không tính STALE bị bỏ qua khi chưa force-accept).
function applyRecord(baseline, results, opts = {}) {
  const forceAcceptStale = !!opts.forceAcceptStale;
  let changed = 0;
  for (const r of results) {
    if (!r.currentHash) continue;
    if (NON_RECORDABLE_STATUSES.has(r.status)) continue;
    if (r.status === "STALE" && !forceAcceptStale) continue;
    const key = baselineKey(r);
    const existing = baseline[key];
    if (existing && existing.hash === r.currentHash) continue;
    baseline[key] = { hash: r.currentHash, recordedAt: new Date().toISOString() };
    changed++;
  }
  return changed;
}

function checkCitation(repo, citation, baseline) {
  const resolution = resolveSourcePath(repo, citation.sourcePath);

  if (resolution.status === "outside_repo") {
    return {
      ...citation,
      status: "OUTSIDE_REPO",
      detail: `Path source "${citation.sourcePath}" đi ra ngoài repo — citation chỉ được trỏ tới source thuộc repo hiện tại.`,
    };
  }
  if (resolution.status === "unresolved") {
    return { ...citation, status: "UNRESOLVED", detail: `Không tìm thấy file "${citation.sourcePath}" (đã xoá/đổi tên?).` };
  }
  if (resolution.status === "ambiguous") {
    return { ...citation, status: "AMBIGUOUS", detail: `Nhiều file khớp: ${resolution.candidates.join(", ")} — cần path rõ hơn.` };
  }

  const sourceFile = resolution.resolved;
  let hashInfo;
  try {
    hashInfo = hashOfLines(repo, sourceFile, citation.ranges);
  } catch (e) {
    if (e.code === "INVALID_RANGE") {
      return { ...citation, sourceFile, status: "INVALID_RANGE", detail: e.message };
    }
    throw e;
  }
  if (hashInfo === null) {
    return { ...citation, sourceFile, status: "UNRESOLVED", detail: `Không đọc được nội dung "${sourceFile}".` };
  }
  const { hash: currentHash, outOfRange, totalLines } = hashInfo;

  // Dòng trích vượt phạm vi thật của file -> luôn là lỗi, bất kể baseline nói gì (kể cả nếu từng
  // được lỡ --record ở trạng thái sai). Không set currentHash nên applyRecord() tự bỏ qua, không
  // "ghi đè" được case này bằng --record — phải sửa lại số dòng trong citation mới hết.
  if (outOfRange) {
    return {
      ...citation,
      sourceFile,
      status: "OUT_OF_RANGE",
      detail: `Dòng trích (${citation.ranges}) vượt quá số dòng hiện có (${totalLines}) trong "${sourceFile}" — có thể do dòng phía trên bị xoá/dịch chuyển, cần sửa lại số dòng trong citation (không ghi baseline được cho case này bằng --record).`,
    };
  }

  const key = baselineKey(citation);
  const baselineEntry = baseline[key];

  if (!baselineEntry) {
    return {
      ...citation,
      sourceFile,
      status: "NEW",
      currentHash,
      detail: `Chưa có baseline — chạy --record sau khi xác nhận citation này đúng.`,
    };
  }
  if (baselineEntry.hash === currentHash) {
    return { ...citation, sourceFile, status: "OK", currentHash };
  }
  return {
    ...citation,
    sourceFile,
    status: "STALE",
    currentHash,
    detail: `Nội dung tại "${sourceFile}:${citation.ranges}" đã đổi so với lúc citation được ghi (baseline lúc ${baselineEntry.recordedAt || "?"}).`,
  };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const repo = findRepoRoot(args.repo);
  // --dir tương đối được hiểu từ root repo (giống --files), không phụ thuộc
  // thư mục shell hiện tại. Path tuyệt đối vẫn được path.resolve giữ nguyên.
  const targetDir = args.dir ? path.resolve(repo, args.dir) : path.join(repo, "AI-OS", "Project");
  requirePathInsideRepo(repo, targetDir, "--dir");
  // Baseline luôn nằm cạnh thư mục tài liệu đang quét. Mặc định vẫn là
  // AI-OS/Project/, còn setup multi-app dùng --dir .ai-os-core/AI-OS/Project
  // thì baseline thuộc Core, không bị ghi nhầm vào tài liệu riêng của app.
  const baselinePath = path.join(targetDir, ".citation_baseline.json");
  // Fail closed trước cả nhánh --files không có citation: baseline hỏng không được phép bị che đi
  // bởi một lần quét "bỏ qua", cũng không có cơ hội bị --record ghi đè ở lần sau.
  let baseline;
  try {
    baseline = loadBaseline(baselinePath);
  } catch (e) {
    console.error(`Lỗi baseline: ${e.message}`);
    process.exitCode = 1;
    return;
  }

  const mdFiles = findMarkdownFiles(targetDir);
  let allCitations = [];
  for (const f of mdFiles) allCitations.push(...extractCitations(f, repo));

  if (args.mode === "files") {
    const wanted = new Set(args.files.map((f) => f.replace(/\\/g, "/")));
    allCitations = allCitations.filter((c) => {
      const resolution = resolveSourcePath(repo, c.sourcePath);
      const resolved = resolution.status === "ok" ? resolution.resolved : c.sourcePath.replace(/\\/g, "/");
      // So khớp cả theo path đầy đủ và theo hậu tố, vì AI có thể truyền path tương đối khác gốc.
      return [...wanted].some((w) => resolved === w || resolved.endsWith("/" + w) || w.endsWith("/" + resolved));
    });
    if (allCitations.length === 0) {
      if (!args.json) console.log("Các file được truyền vào không có citation nào trỏ tới — bỏ qua.");
      process.exit(0);
    }
  }

  const results = allCitations.map((c) => checkCitation(repo, c, baseline));

  if (args.record) {
    const changed = applyRecord(baseline, results, { forceAcceptStale: args.forceAcceptStale });
    saveBaseline(baselinePath, baseline);
    const skippedStale = args.forceAcceptStale
      ? 0
      : results.filter((r) => r.status === "STALE" && r.currentHash).length;
    const unchanged = results.filter((r) => r.currentHash).length - changed - skippedStale;
    if (!args.json) {
      let msg = `Đã ghi baseline: ${changed} citation mới/đổi, ${unchanged} citation không đổi (giữ nguyên recordedAt)`;
      if (skippedStale > 0) {
        msg += `, ${skippedStale} citation STALE bị bỏ qua (chưa xác nhận — đọc lại nội dung rồi chạy lại kèm --force-accept-stale nếu xác nhận đúng)`;
      }
      msg += ` → ${path.relative(repo, baselinePath)}`;
      console.log(msg);
    }
  }

  const summary = {
    total: results.length,
    ok: results.filter((r) => r.status === "OK").length,
    stale: results.filter((r) => r.status === "STALE").length,
    unresolved: results.filter((r) => r.status === "UNRESOLVED").length,
    ambiguous: results.filter((r) => r.status === "AMBIGUOUS").length,
    outOfRange: results.filter((r) => r.status === "OUT_OF_RANGE").length,
    invalidRange: results.filter((r) => r.status === "INVALID_RANGE").length,
    outsideRepo: results.filter((r) => r.status === "OUTSIDE_REPO").length,
    new: results.filter((r) => r.status === "NEW").length,
  };

  if (args.json) {
    console.log(JSON.stringify({ summary, results }, null, 2));
  } else if (!args.record) {
    for (const r of results) {
      if (r.status === "OK") continue;
      console.log(`[${r.status}] ${r.relMdPath}:${r.mdLine} → \`${r.sourcePath}:${r.ranges}\``);
      if (r.detail) console.log(`         ${r.detail}`);
    }
    console.log("");
    console.log(
      `Tổng: ${summary.total} citation | OK: ${summary.ok} | STALE: ${summary.stale} | ` +
        `UNRESOLVED: ${summary.unresolved} | AMBIGUOUS: ${summary.ambiguous} | OUT_OF_RANGE: ${summary.outOfRange} | ` +
        `INVALID_RANGE: ${summary.invalidRange} | OUTSIDE_REPO: ${summary.outsideRepo} | ` +
        `NEW (chưa có baseline): ${summary.new}`
    );
    if (summary.stale + summary.unresolved + summary.ambiguous + summary.outOfRange + summary.invalidRange + summary.outsideRepo > 0) {
      console.log("→ KHÔNG tự sửa được — cần người/AI đọc lại source thật và cập nhật nội dung rule (xem AI-OS/02_AI_Skills/Docs_Drift_Check.md).");
    }
    if (summary.new > 0) {
      console.log(`→ ${summary.new} citation chưa có baseline — sau khi xác nhận đúng, chạy lại với --record để ghi mốc.`);
    }
  }

  const bad = summary.stale + summary.unresolved + summary.ambiguous + summary.outOfRange + summary.invalidRange + summary.outsideRepo;
  if (args.strict && bad > 0) process.exit(1);
  process.exit(0);
}

module.exports = {
  parseArgs,
  findRepoRoot,
  findMarkdownFiles,
  extractCitations,
  parseRanges,
  MAX_CITATION_LINES,
  walkFindBySuffix,
  resolveSourcePath,
  hashOfLines,
  baselineKey,
  loadBaseline,
  saveBaseline,
  applyRecord,
  checkCitation,
};

if (require.main === module) {
  main();
}
