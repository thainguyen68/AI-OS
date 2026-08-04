#!/usr/bin/env node
/**
 * check_citations.js — phát hiện citation `file:line` trong .md bị lệch so với source thật
 * (Loại 2, xem AI-OS/02_AI_Skills/Docs_Drift_Check.md và 06_Tooling/README.md để biết cơ chế/lý do).
 *
 * Usage:
 *   node check_citations.js --files a.java,b.java [--record] [--json]
 *   node check_citations.js [--dir <path>] [--repo <path>] [--record] [--strict] [--json]
 *
 *   --files   Danh sách file (cách nhau bởi dấu phẩy) vừa sửa — chỉ check citation trỏ vào
 *             đúng những file này.
 *   --dir     Thư mục chứa .md cần quét (mặc định: AI-OS/Project, tương đối với --repo)
 *   --repo    Gốc project (mặc định: tự dò bằng git nếu có, không thì dùng cwd)
 *   --record  Ghi lại hash hiện tại làm baseline mới cho mọi citation được quét.
 *   --strict  exit code 1 nếu có STALE/UNRESOLVED (dùng cho CI). Mặc định: chỉ cảnh báo.
 *   --json    In kết quả dạng JSON.
 */

const { execSync } = require("child_process");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const IGNORE_DIRS = new Set([".git", "node_modules", "target", "dist", "build", "out", ".idea", ".vscode", "AI-OS"]);

function sh(cmd, cwd) {
  try {
    return execSync(cmd, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  } catch (err) {
    return null;
  }
}

function parseArgs(argv) {
  const args = { dir: null, repo: null, mode: null, files: null, record: false, strict: false, json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--dir") args.dir = argv[++i];
    else if (a === "--repo") args.repo = argv[++i];
    else if (a === "--mode") args.mode = argv[++i];
    else if (a === "--files") args.files = argv[++i].split(",").map((f) => f.trim().replace(/\\/g, "/")).filter(Boolean);
    else if (a === "--record") args.record = true;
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

function extractCitations(mdFile, repo) {
  const lines = fs.readFileSync(mdFile, "utf8").split(/\r?\n/);
  const relMdPath = path.relative(repo, mdFile).replace(/\\/g, "/");
  const found = [];
  lines.forEach((lineText, idx) => {
    let m;
    CITATION_RE.lastIndex = 0;
    while ((m = CITATION_RE.exec(lineText)) !== null) {
      found.push({ mdFile, relMdPath, mdLine: idx + 1, sourcePath: m[1], ranges: m[2] });
    }
  });
  return found;
}

function parseRanges(ranges) {
  const lineNums = [];
  for (const part of ranges.split(",")) {
    const m = part.match(/^(\d+)(?:-(\d+))?$/);
    if (!m) continue;
    const start = parseInt(m[1], 10);
    const end = m[2] ? parseInt(m[2], 10) : start;
    for (let i = start; i <= end; i++) lineNums.push(i);
  }
  return lineNums;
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

function resolveSourcePath(repo, citedPath) {
  const direct = path.join(repo, citedPath);
  if (fs.existsSync(direct)) return { status: "ok", resolved: citedPath.replace(/\\/g, "/") };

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
  if (candidates.length === 1) return { status: "ok", resolved: candidates[0] };
  if (candidates.length > 1) return { status: "ambiguous", candidates };
  return { status: "unresolved", candidates: [] };
}

function hashOfLines(repo, sourceFile, ranges) {
  const full = path.join(repo, sourceFile);
  if (!fs.existsSync(full)) return null;
  const rawLines = fs.readFileSync(full, "utf8").split(/\r?\n/);
  // File thường kết thúc bằng newline cuối file, sinh ra 1 phần tử rỗng cuối mảng sau split —
  // bỏ nó khi tính "tổng số dòng thật" để khớp với số dòng hiển thị trong editor/git, không lệch 1.
  const lines = rawLines.length > 0 && rawLines[rawLines.length - 1] === "" ? rawLines.slice(0, -1) : rawLines;
  const wanted = parseRanges(ranges);
  const outOfRange = wanted.some((n) => n - 1 < 0 || n - 1 >= lines.length);
  const content = wanted.map((n) => (n - 1 >= 0 && n - 1 < lines.length ? lines[n - 1] : "")).join("\n");
  const hash = crypto.createHash("sha1").update(content).digest("hex").slice(0, 16);
  return { hash, outOfRange, totalLines: lines.length };
}

function baselineKey(c) {
  return `${c.relMdPath}:${c.mdLine}|${c.sourcePath}:${c.ranges}`;
}

function loadBaseline(baselinePath) {
  if (!fs.existsSync(baselinePath)) return {};
  try {
    return JSON.parse(fs.readFileSync(baselinePath, "utf8"));
  } catch (e) {
    return {};
  }
}

function saveBaseline(baselinePath, baseline) {
  fs.mkdirSync(path.dirname(baselinePath), { recursive: true });
  fs.writeFileSync(baselinePath, JSON.stringify(baseline, null, 2) + "\n", "utf8");
}

function checkCitation(repo, citation, baseline) {
  const resolution = resolveSourcePath(repo, citation.sourcePath);

  if (resolution.status === "unresolved") {
    return { ...citation, status: "UNRESOLVED", detail: `Không tìm thấy file "${citation.sourcePath}" (đã xoá/đổi tên?).` };
  }
  if (resolution.status === "ambiguous") {
    return { ...citation, status: "AMBIGUOUS", detail: `Nhiều file khớp: ${resolution.candidates.join(", ")} — cần path rõ hơn.` };
  }

  const sourceFile = resolution.resolved;
  const hashInfo = hashOfLines(repo, sourceFile, citation.ranges);
  if (hashInfo === null) {
    return { ...citation, sourceFile, status: "UNRESOLVED", detail: `Không đọc được nội dung "${sourceFile}".` };
  }
  const { hash: currentHash, outOfRange, totalLines } = hashInfo;
  const outOfRangeNote = outOfRange
    ? ` Dòng trích (${citation.ranges}) vượt quá số dòng hiện có (${totalLines}) trong "${sourceFile}" — có thể do dòng phía trên bị xoá/dịch chuyển, cần đọc lại và sửa số dòng trong citation, không chỉ ghi đè baseline.`
    : "";

  const key = baselineKey(citation);
  const baselineEntry = baseline[key];

  if (!baselineEntry) {
    return {
      ...citation,
      sourceFile,
      status: "NEW",
      currentHash,
      detail: `Chưa có baseline — chạy --record sau khi xác nhận citation này đúng.${outOfRangeNote}`,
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
    detail: `Nội dung tại "${sourceFile}:${citation.ranges}" đã đổi so với lúc citation được ghi (baseline lúc ${baselineEntry.recordedAt || "?"}).${outOfRangeNote}`,
  };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const repo = findRepoRoot(args.repo);
  const targetDir = args.dir ? path.resolve(args.dir) : path.join(repo, "AI-OS", "Project");
  // Baseline nằm trong AI-OS/Project/ (FLEXIBLE, riêng project) — KHÔNG đặt trong 06_Tooling/
  // (BASE, bị rm -rf + cp lại nguyên khối mỗi lần đồng bộ BASE, sẽ mất baseline nếu đặt ở đó).
  const baselinePath = path.join(repo, "AI-OS", "Project", ".citation_baseline.json");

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

  const baseline = loadBaseline(baselinePath);
  const results = allCitations.map((c) => checkCitation(repo, c, baseline));

  if (args.record) {
    for (const r of results) {
      if (r.currentHash) {
        baseline[baselineKey(r)] = { hash: r.currentHash, recordedAt: new Date().toISOString() };
      }
    }
    saveBaseline(baselinePath, baseline);
    if (!args.json) console.log(`Đã ghi baseline cho ${results.filter((r) => r.currentHash).length} citation vào ${path.relative(repo, baselinePath)}`);
  }

  const summary = {
    total: results.length,
    ok: results.filter((r) => r.status === "OK").length,
    stale: results.filter((r) => r.status === "STALE").length,
    unresolved: results.filter((r) => r.status === "UNRESOLVED").length,
    ambiguous: results.filter((r) => r.status === "AMBIGUOUS").length,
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
        `UNRESOLVED: ${summary.unresolved} | AMBIGUOUS: ${summary.ambiguous} | NEW (chưa có baseline): ${summary.new}`
    );
    if (summary.stale + summary.unresolved + summary.ambiguous > 0) {
      console.log("→ KHÔNG tự sửa được — cần người/AI đọc lại source thật và cập nhật nội dung rule (xem AI-OS/02_AI_Skills/Docs_Drift_Check.md).");
    }
    if (summary.new > 0) {
      console.log(`→ ${summary.new} citation chưa có baseline — sau khi xác nhận đúng, chạy lại với --record để ghi mốc.`);
    }
  }

  const bad = summary.stale + summary.unresolved + summary.ambiguous;
  if (args.strict && bad > 0) process.exit(1);
  process.exit(0);
}

module.exports = {
  parseArgs,
  findRepoRoot,
  findMarkdownFiles,
  extractCitations,
  parseRanges,
  walkFindBySuffix,
  resolveSourcePath,
  hashOfLines,
  baselineKey,
  loadBaseline,
  saveBaseline,
  checkCitation,
};

if (require.main === module) {
  main();
}
