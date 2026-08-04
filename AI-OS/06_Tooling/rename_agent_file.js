#!/usr/bin/env node
/**
 * rename_agent_file.js — đổi tên file AI-instruction chính (mặc định CLAUDE.md -> AGENTS.md) và
 * tự sửa mọi chỗ nhắc literal tên file đó trong toàn bộ file .md của repo — thay cho việc dò/sửa
 * tay từng file (dễ sót/lệch, xem HuongDanChay.md).
 *
 * An toàn theo mặc định (giống check_citations.js mặc định chỉ cảnh báo, phải thêm --record mới
 * ghi): KHÔNG có --apply thì chỉ in ra sẽ đổi gì, không sửa file thật nào cả. Phải gõ --apply mới
 * thực sự đổi tên + sửa nội dung.
 *
 * Usage:
 *   node rename_agent_file.js [--from CLAUDE.md] [--to AGENTS.md] [--repo <path>] [--apply]
 *
 *   --from   Tên file hiện tại (mặc định CLAUDE.md).
 *   --to     Tên file muốn đổi sang (mặc định AGENTS.md — Codex CLI).
 *   --repo   Gốc project (mặc định: tự dò bằng git nếu có, không thì dùng cwd).
 *   --apply  Áp dụng thật (đổi tên file + sửa nội dung .md). Không có cờ này: chỉ xem trước.
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { execSync } = require("child_process");

const IGNORE_DIRS = new Set([".git", "node_modules", "target", "dist", "build", "out", ".idea", ".vscode"]);

// Giá trị của --from/--to/--repo trông như 1 cờ khác (bắt đầu bằng "--") -> gần chắc là gõ nhầm
// thứ tự/thiếu giá trị (VD "--to --apply" khiến --to bị gán nhầm chuỗi "--apply" làm tên file thật,
// rồi thay mọi "CLAUDE.md" thành "--apply" trong toàn bộ .md — đã xảy ra thật, xem Decision_Log).
// Chặn cứng thay vì âm thầm chạy sai.
function requireFlagValue(argv, idx, flagName) {
  const val = argv[idx];
  if (val === undefined || val.startsWith("--")) {
    console.error(
      `Lỗi: "${flagName}" cần 1 giá trị theo sau, không phải cờ khác (VD "${flagName} AGENTS.md"). Nhận được: ${
        val === undefined ? "(không có gì)" : `"${val}"`
      }`
    );
    process.exit(1);
  }
  return val;
}

// --from/--to phải là TÊN FILE trần ở gốc repo (VD "CLAUDE.md", "AGENTS.md", ".cursorrules") — không
// cho phép chứa "/" hoặc "\" (path separator, kể cả kiểu Windows) hoặc là "." / "..". path.basename(name)
// khác chính name nghĩa là name có thư mục/traversal trong đó (VD "../AGENTS.md", "sub/x.md",
// "C:\Windows\x.md") — không có kiểm tra này, path.join(repo, name) rồi fs.renameSync có thể di
// chuyển file RA NGOÀI repo (đã tái hiện được thật trong sandbox: "--to ../AGENTS.md --apply" di
// chuyển CLAUDE.md ra thư mục cha).
function requireSafeBasename(value, flagName) {
  const isSafe = value.length > 0 && value !== "." && value !== ".." && path.basename(value) === value;
  if (!isSafe) {
    console.error(
      `Lỗi: "${flagName}" phải là tên file trần ở gốc repo (VD "AGENTS.md"), không được chứa "/", "\\", hoặc là "..". Nhận được: "${value}"`
    );
    process.exit(1);
  }
  return value;
}

function parseArgs(argv) {
  const args = { from: "CLAUDE.md", to: "AGENTS.md", repo: null, apply: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--from") args.from = requireSafeBasename(requireFlagValue(argv, ++i, "--from"), "--from");
    else if (a === "--to") args.to = requireSafeBasename(requireFlagValue(argv, ++i, "--to"), "--to");
    else if (a === "--repo") args.repo = requireFlagValue(argv, ++i, "--repo");
    else if (a === "--apply") args.apply = true;
    else if (a === "--dry") continue; // giữ lại cho tương thích cũ — mặc định giờ đã là dry-run
  }
  return args;
}

function findRepoRoot(explicitRepo) {
  if (explicitRepo) return path.resolve(explicitRepo);
  try {
    return execSync("git rev-parse --show-toplevel", { encoding: "utf8" }).trim();
  } catch (e) {
    return process.cwd();
  }
}

function findMarkdownFiles(dir) {
  const out = [];
  const stack = [dir];
  while (stack.length) {
    const cur = stack.pop();
    if (!fs.existsSync(cur)) continue;
    for (const e of fs.readdirSync(cur, { withFileTypes: true })) {
      if (e.isDirectory() && IGNORE_DIRS.has(e.name)) continue;
      const full = path.join(cur, e.name);
      if (e.isDirectory()) stack.push(full);
      else if (e.isFile() && e.name.toLowerCase().endsWith(".md")) out.push(full);
    }
  }
  return out;
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function hashContent(content) {
  return crypto.createHash("sha1").update(content).digest("hex");
}

const TEMP_SUFFIX = ".rename_agent_tmp";
const MANIFEST_SUFFIX = ".rename_agent_tmp.json";

function findStaleTempFiles(dir) {
  const out = [];
  const stack = [dir];
  while (stack.length) {
    const cur = stack.pop();
    if (!fs.existsSync(cur)) continue;
    for (const e of fs.readdirSync(cur, { withFileTypes: true })) {
      if (e.isDirectory() && IGNORE_DIRS.has(e.name)) continue;
      const full = path.join(cur, e.name);
      if (e.isDirectory()) stack.push(full);
      else if (e.isFile() && e.name.endsWith(TEMP_SUFFIX) && !e.name.endsWith(MANIFEST_SUFFIX)) out.push(full);
    }
  }
  return out;
}

// Neu 1 lan chay --apply truoc bi ngat giua vong lap swap (kill process, mat dien...), co the con
// sot lai file "*.rename_agent_tmp" da ghi xong noi dung moi nhung chua duoc rename vao vi tri thuc
// (xem main() buoc 3). Truoc khi tu hoan tat, PHAI xac minh file goc chua bi doi gi ke tu luc file
// tam duoc tao — vi giua 2 lan chay, 1 dev co the da tu sua truc tiep file goc do (VD sua noi dung
// nghiep vu) — neu khong xac minh, resume se am tham GHI DE mat sua doi that cua dev. Xac minh bang
// hash noi dung goc luu san trong manifest "<file>.rename_agent_tmp.json" tu luc tao file tam
// (xem writeTempFiles) — so voi hash noi dung THAT SU hien tai cua file goc.
function resumeStaleTempFiles(repo, apply) {
  const staleTemps = findStaleTempFiles(repo);
  if (staleTemps.length === 0) return { pending: 0, conflicts: 0 };

  const entries = staleTemps.map((tmp) => {
    const real = tmp.slice(0, -TEMP_SUFFIX.length);
    const manifestPath = tmp + ".json";
    let originalHash = null;
    let manifestError = null;
    if (!fs.existsSync(manifestPath)) {
      manifestError = "không tìm thấy manifest kèm theo (có thể tạo bởi bản cũ trước khi có cơ chế xác minh này)";
    } else {
      try {
        originalHash = JSON.parse(fs.readFileSync(manifestPath, "utf8")).originalHash;
      } catch (e) {
        manifestError = "manifest kèm theo lỗi/không đọc được";
      }
    }
    return { tmp, real, manifestPath, originalHash, manifestError };
  });

  console.log(`Phát hiện ${entries.length} file "${TEMP_SUFFIX}" sót lại (nghi từ 1 lần --apply trước bị ngắt giữa đường):`);

  const conflicts = [];
  const safeToSwap = [];
  const alreadyDone = [];
  for (const e of entries) {
    const label = path.relative(repo, e.real).replace(/\\/g, "/");
    if (e.manifestError) {
      conflicts.push({ ...e, label, reason: `${e.manifestError} — không xác minh được file gốc có bị đổi không` });
      continue;
    }
    const currentContent = fs.existsSync(e.real) ? fs.readFileSync(e.real, "utf8") : null;
    const currentHash = currentContent === null ? null : hashContent(currentContent);
    if (currentHash === e.originalHash) {
      safeToSwap.push({ ...e, label });
      console.log(`  [an toàn] ${label} — nội dung gốc chưa đổi từ lúc tạo file tạm`);
    } else if (currentHash === hashContent(fs.readFileSync(e.tmp, "utf8"))) {
      alreadyDone.push({ ...e, label });
      console.log(`  [đã xong] ${label} — nội dung hiện tại đã khớp kết quả mong đợi, chỉ cần dọn file tạm`);
    } else {
      conflicts.push({
        ...e,
        label,
        reason: "nội dung đã bị sửa sau khi tạo file tạm (khác cả bản gốc lúc đó và bản kết quả dự kiến) — có thể do 1 dev đã tự sửa trực tiếp file này",
      });
    }
  }

  if (conflicts.length > 0) {
    console.log("");
    console.log(`⚠ ${conflicts.length} file có xung đột — KHÔNG tự hoàn tất, cần tự kiểm tra tay:`);
    for (const c of conflicts) {
      console.log(`  ${c.label}: ${c.reason}`);
      console.log(
        `    File tạm: ${path.relative(repo, c.tmp).replace(/\\/g, "/")} — tự so sánh với file thật rồi xoá tay (cả file tạm và manifest .json kèm theo) sau khi xử lý xong.`
      );
    }
    if (apply) {
      console.log("");
      console.log("DỪNG: có xung đột chưa xử lý — không tự động làm gì thêm (kể cả các file an toàn khác) để tránh nhầm lẫn.");
      process.exit(1);
    }
  } else if (!apply) {
    console.log("(Sẽ tự hoàn tất khi chạy lại kèm --apply.)");
  }
  console.log("");

  if (apply) {
    for (const e of safeToSwap) {
      fs.renameSync(e.tmp, e.real);
      try {
        fs.unlinkSync(e.manifestPath);
      } catch (cleanupErr) {
        // bo qua
      }
    }
    for (const e of alreadyDone) {
      try {
        fs.unlinkSync(e.tmp);
      } catch (cleanupErr) {
        // bo qua
      }
      try {
        fs.unlinkSync(e.manifestPath);
      } catch (cleanupErr) {
        // bo qua
      }
    }
  }

  return { pending: entries.length, conflicts: conflicts.length };
}

// Ghi noi dung moi ra 1 file tam CANH file thuc (cung thu muc -> rename sau la atomic tren ca
// POSIX/Windows), chua dong gi vao file thuc. Kem theo 1 manifest ghi lai hash noi dung GOC (truoc
// khi doi) — de resumeStaleTempFiles() xac minh duoc file goc co bi doi gi sau do khong, tranh ghi
// de nham sua doi thuc su cua dev khi resume o lan chay sau. Neu ghi tam bi loi o file nao (het dia,
// quyen...), don sach moi file tam (+ manifest) da tao truoc do va bao loi ro — dam bao KHONG co
// file thuc nao bi dung tay vao khi buoc nay that bai, khong de repo o trang thai "nua cu nua moi".
function writeTempFiles(planned) {
  const tempPaths = [];
  try {
    for (const p of planned) {
      const tmp = p.file + TEMP_SUFFIX;
      const manifestPath = tmp + ".json";
      fs.writeFileSync(tmp, p.newContent, "utf8");
      fs.writeFileSync(manifestPath, JSON.stringify({ originalHash: hashContent(p.oldContent) }), "utf8");
      tempPaths.push({ tmp, manifestPath, real: p.file });
    }
  } catch (e) {
    for (const { tmp, manifestPath } of tempPaths) {
      try {
        fs.unlinkSync(tmp);
      } catch (cleanupErr) {
        // bo qua - don duoc bao nhieu hay bao nhieu, khong de loi don rac che mat loi goc
      }
      try {
        fs.unlinkSync(manifestPath);
      } catch (cleanupErr) {
        // bo qua
      }
    }
    console.error(`Lỗi khi ghi nội dung tạm — ĐÃ HUỶ TOÀN BỘ, không có file thật nào bị sửa: ${e.message}`);
    process.exit(1);
  }
  return tempPaths;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const repo = findRepoRoot(args.repo);
  resumeStaleTempFiles(repo, args.apply);
  const fromPath = path.join(repo, args.from);
  const toPath = path.join(repo, args.to);

  if (args.from === args.to) {
    console.log("--from và --to giống nhau, không có gì để đổi.");
    process.exit(0);
  }

  const rootFileExists = fs.existsSync(fromPath);
  if (rootFileExists && fs.existsSync(toPath)) {
    console.log(
      `Dừng: cả "${args.from}" và "${args.to}" đều đang tồn tại ở gốc repo (VD setup dùng song song 2 tool) — không tự đổi gì, tự kiểm tra tay để tránh sửa nhầm nội dung đang cố ý giữ 2 file.`
    );
    process.exit(1);
  }

  // Buoc 1: quet + tinh truoc noi dung moi cho TOAN BO file — chua dong vao file thuc nao ca.
  const mdFiles = findMarkdownFiles(repo);
  const re = new RegExp(escapeRegExp(args.from), "g");
  const planned = [];
  for (const f of mdFiles) {
    const content = fs.readFileSync(f, "utf8");
    const matches = content.match(re);
    if (!matches) continue;
    planned.push({ file: f, oldContent: content, newContent: content.replace(re, args.to), count: matches.length });
  }
  for (const p of planned) {
    console.log(`${args.apply ? "" : "[xem trước] "}${path.relative(repo, p.file).replace(/\\/g, "/")}: ${p.count} chỗ`);
  }
  const filesEdited = planned.length;
  const totalReplacements = planned.reduce((sum, p) => sum + p.count, 0);

  if (args.apply) {
    // Buoc 2: ghi het ra file tam + manifest (xem writeTempFiles) — huy toan bo neu co loi.
    const tempPaths = writeTempFiles(planned);
    // Buoc 3: swap nhanh tu file tam vao file thuc — moi rename deu la 1 phep atomic doc lap, cua so
    // rui ro con lai chi la vong lap ngan nay, khong con phu thuoc toc do ghi noi dung nua.
    for (const { tmp, manifestPath, real } of tempPaths) {
      fs.renameSync(tmp, real);
      try {
        fs.unlinkSync(manifestPath);
      } catch (cleanupErr) {
        // bo qua
      }
    }
    // Buoc 4: rename file goc SAU CUNG, chi sau khi moi noi dung .md da ghi xong toan bo.
    if (rootFileExists) {
      fs.renameSync(fromPath, toPath);
    }
  }

  console.log("");
  if (rootFileExists && !args.apply) {
    console.log(`[xem trước] Sẽ đổi tên: ${args.from} -> ${args.to}`);
  } else if (rootFileExists) {
    console.log(`Đã đổi tên: ${args.from} -> ${args.to}`);
  } else {
    console.log(`Không tìm thấy "${args.from}" ở gốc repo — chỉ ${args.apply ? "sửa" : "xem trước sẽ sửa"} nội dung nhắc tới trong .md.`);
  }
  console.log(
    `${filesEdited} file .md có nhắc "${args.from}", tổng ${totalReplacements} chỗ ${args.apply ? "đã" : "sẽ"} đổi sang "${args.to}".`
  );
  if (!args.apply) console.log("(Chỉ mới xem trước — chạy lại kèm --apply để áp dụng thật.)");
}

module.exports = {
  parseArgs,
  requireFlagValue,
  requireSafeBasename,
  findRepoRoot,
  findMarkdownFiles,
  findStaleTempFiles,
  resumeStaleTempFiles,
  escapeRegExp,
  hashContent,
};

if (require.main === module) {
  main();
}
