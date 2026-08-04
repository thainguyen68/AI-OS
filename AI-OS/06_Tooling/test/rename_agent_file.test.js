const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");

const { parseArgs, findMarkdownFiles, escapeRegExp } = require("../rename_agent_file.js");

const CLI_PATH = path.join(__dirname, "..", "rename_agent_file.js");

function makeTempRepo() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "aios-rename-"));
}

function writeFile(repo, relPath, content) {
  const full = path.join(repo, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, "utf8");
  return full;
}

function withTempRepo(fn) {
  const repo = makeTempRepo();
  try {
    fn(repo);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
  }
}

test("parseArgs: gia tri mac dinh dung, apply mac dinh la false (an toan)", () => {
  const args = parseArgs([]);
  assert.equal(args.from, "CLAUDE.md");
  assert.equal(args.to, "AGENTS.md");
  assert.equal(args.apply, false);
});

test("parseArgs: --dry cu van duoc nhan (khong crash), khong lam gi (mac dinh da la dry)", () => {
  const args = parseArgs(["--dry"]);
  assert.equal(args.apply, false);
});

test("parseArgs: --from/--to/--repo/--apply duoc parse dung khi gia tri hop le", () => {
  const args = parseArgs(["--from", "a.md", "--to", "b.md", "--repo", "some/repo", "--apply"]);
  assert.equal(args.from, "a.md");
  assert.equal(args.to, "b.md");
  assert.equal(args.repo, "some/repo");
  assert.equal(args.apply, true);
});

test("escapeRegExp: escape dung cac ky tu dac biet trong regex", () => {
  const re = new RegExp(escapeRegExp("a.b-c(d)"), "g");
  assert.equal("x a.b-c(d) y".match(re)[0], "a.b-c(d)");
});

test("findMarkdownFiles: chi lay .md, bo qua .git/node_modules", () => {
  withTempRepo((repo) => {
    writeFile(repo, "a.md", "x");
    writeFile(repo, "sub/b.md", "x");
    writeFile(repo, "c.js", "x");
    writeFile(repo, "node_modules/d.md", "x");
    writeFile(repo, ".git/e.md", "x");
    const found = findMarkdownFiles(repo).map((f) => path.relative(repo, f).replace(/\\/g, "/"));
    assert.deepEqual(found.sort(), ["a.md", "sub/b.md"]);
  });
});

test("CLI thuc: khong co --apply -> chi xem truoc, KHONG sua file nao ca (mac dinh an toan)", () => {
  withTempRepo((repo) => {
    writeFile(repo, "CLAUDE.md", "goc\n");
    writeFile(repo, "AI-OS/00_Core/Test.md", "Xem `CLAUDE.md` §5.\n");
    const stdout = execFileSync("node", [CLI_PATH, "--repo", repo], { encoding: "utf8" });
    assert.match(stdout, /xem trước/);
    assert.equal(fs.readFileSync(path.join(repo, "CLAUDE.md"), "utf8"), "goc\n");
    assert.equal(fs.readFileSync(path.join(repo, "AI-OS/00_Core/Test.md"), "utf8"), "Xem `CLAUDE.md` §5.\n");
    assert.equal(fs.existsSync(path.join(repo, "AGENTS.md")), false);
  });
});

test("CLI thuc: co --apply -> doi ten file goc + sua dung noi dung .md", () => {
  withTempRepo((repo) => {
    writeFile(repo, "CLAUDE.md", "goc\n");
    writeFile(repo, "AI-OS/00_Core/Test.md", "Xem `CLAUDE.md` §5 va `CLAUDE.md` §2.\n");
    execFileSync("node", [CLI_PATH, "--repo", repo, "--apply"], { encoding: "utf8" });
    assert.equal(fs.existsSync(path.join(repo, "CLAUDE.md")), false);
    assert.equal(fs.readFileSync(path.join(repo, "AGENTS.md"), "utf8"), "goc\n");
    assert.equal(
      fs.readFileSync(path.join(repo, "AI-OS/00_Core/Test.md"), "utf8"),
      "Xem `AGENTS.md` §5 va `AGENTS.md` §2.\n"
    );
  });
});

test("CLI thuc: tai hien dung su co thuc te - '--to' bi truyen 1 gia tri dang co (VD '--apply') -> loi ro rang, KHONG sua file nao, exit code khac 0", () => {
  withTempRepo((repo) => {
    writeFile(repo, "CLAUDE.md", "goc\n");
    writeFile(repo, "AI-OS/00_Core/Test.md", "Xem `CLAUDE.md` §5.\n");
    assert.throws(() => {
      execFileSync("node", [CLI_PATH, "--repo", repo, "--to", "--apply"], { encoding: "utf8", stdio: "pipe" });
    });
    // Phai con nguyen 100% - day chinh la bug thuc te da xay ra (bien "CLAUDE.md" thanh "--apply"/"--dry"
    // khap noi trong repo thuc, xem Decision_Log.md).
    assert.equal(fs.readFileSync(path.join(repo, "CLAUDE.md"), "utf8"), "goc\n");
    assert.equal(fs.readFileSync(path.join(repo, "AI-OS/00_Core/Test.md"), "utf8"), "Xem `CLAUDE.md` §5.\n");
  });
});

test("CLI thuc: --from va --to giong nhau -> khong lam gi, khong crash", () => {
  withTempRepo((repo) => {
    writeFile(repo, "CLAUDE.md", "goc\n");
    const stdout = execFileSync("node", [CLI_PATH, "--repo", repo, "--from", "CLAUDE.md", "--to", "CLAUDE.md", "--apply"], {
      encoding: "utf8",
    });
    assert.match(stdout, /không có gì để đổi/);
    assert.equal(fs.readFileSync(path.join(repo, "CLAUDE.md"), "utf8"), "goc\n");
  });
});

test("CLI thuc: ca --from va --to deu da ton tai -> dung lai, khong tu sua gi", () => {
  withTempRepo((repo) => {
    writeFile(repo, "CLAUDE.md", "a\n");
    writeFile(repo, "AGENTS.md", "b\n");
    writeFile(repo, "AI-OS/00_Core/Test.md", "Xem `CLAUDE.md` §5.\n");
    assert.throws(() => {
      execFileSync("node", [CLI_PATH, "--repo", repo, "--apply"], { encoding: "utf8", stdio: "pipe" });
    });
    assert.equal(fs.readFileSync(path.join(repo, "CLAUDE.md"), "utf8"), "a\n");
    assert.equal(fs.readFileSync(path.join(repo, "AGENTS.md"), "utf8"), "b\n");
    assert.equal(fs.readFileSync(path.join(repo, "AI-OS/00_Core/Test.md"), "utf8"), "Xem `CLAUDE.md` §5.\n");
  });
});
