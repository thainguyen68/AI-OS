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

function parseArgs(argv) {
  const args = { from: "CLAUDE.md", to: "AGENTS.md", repo: null, apply: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--from") args.from = requireFlagValue(argv, ++i, "--from");
    else if (a === "--to") args.to = requireFlagValue(argv, ++i, "--to");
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

function main() {
  const args = parseArgs(process.argv.slice(2));
  const repo = findRepoRoot(args.repo);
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
  if (rootFileExists && args.apply) {
    fs.renameSync(fromPath, toPath);
  }

  const mdFiles = findMarkdownFiles(repo);
  const re = new RegExp(escapeRegExp(args.from), "g");
  let filesEdited = 0;
  let totalReplacements = 0;
  for (const f of mdFiles) {
    const content = fs.readFileSync(f, "utf8");
    const matches = content.match(re);
    if (!matches) continue;
    filesEdited++;
    totalReplacements += matches.length;
    console.log(`${args.apply ? "" : "[xem trước] "}${path.relative(repo, f).replace(/\\/g, "/")}: ${matches.length} chỗ`);
    if (args.apply) {
      fs.writeFileSync(f, content.replace(re, args.to), "utf8");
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

module.exports = { parseArgs, requireFlagValue, findRepoRoot, findMarkdownFiles, escapeRegExp };

if (require.main === module) {
  main();
}
