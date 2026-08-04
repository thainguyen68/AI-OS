const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");

const {
  parseArgs,
  findMarkdownFiles,
  escapeRegExp,
  requireSafeBasename,
  findStaleTempFiles,
  hashContent,
} = require("../rename_agent_file.js");

function writeManifest(repo, tmpRelPath, originalContent) {
  writeFile(repo, tmpRelPath + ".json", JSON.stringify({ originalHash: hashContent(originalContent) }));
}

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

test("requireSafeBasename: ten file tran hop le (VD AGENTS.md, .cursorrules) -> tra ve dung, khong bi chan", () => {
  assert.equal(requireSafeBasename("AGENTS.md", "--to"), "AGENTS.md");
  assert.equal(requireSafeBasename(".cursorrules", "--to"), ".cursorrules");
  assert.equal(requireSafeBasename("CLAUDE.md", "--from"), "CLAUDE.md");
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

test("findStaleTempFiles: tim dung file '.rename_agent_tmp' con sot lai, bo qua .git/node_modules", () => {
  withTempRepo((repo) => {
    writeFile(repo, "AI-OS/00_Core/A.md.rename_agent_tmp", "noi dung moi\n");
    writeFile(repo, "AI-OS/00_Core/B.md", "khong lien quan\n");
    writeFile(repo, "node_modules/x.md.rename_agent_tmp", "bo qua\n");
    const found = findStaleTempFiles(repo).map((f) => path.relative(repo, f).replace(/\\/g, "/"));
    assert.deepEqual(found, ["AI-OS/00_Core/A.md.rename_agent_tmp"]);
  });
});

test("CLI thuc: co file '.rename_agent_tmp' + manifest hop le sot lai tu lan chay truoc bi ngat - khong --apply thi chi bao, khong dong gi", () => {
  withTempRepo((repo) => {
    const original = "Xem `CLAUDE.md` §1.\n";
    writeFile(repo, "AI-OS/00_Core/A.md", original); // chua duoc swap
    writeFile(repo, "AI-OS/00_Core/A.md.rename_agent_tmp", "Xem `AGENTS.md` §1.\n"); // da ghi xong tu lan truoc
    writeManifest(repo, "AI-OS/00_Core/A.md.rename_agent_tmp", original);
    const stdout = execFileSync("node", [CLI_PATH, "--repo", repo], { encoding: "utf8" });
    assert.match(stdout, /Phát hiện 1 file/);
    assert.match(stdout, /an toàn/);
    // Chua --apply -> tuyet doi khong dong vao file nao, ke ca file tam/manifest.
    assert.equal(fs.readFileSync(path.join(repo, "AI-OS/00_Core/A.md"), "utf8"), original);
    assert.equal(fs.existsSync(path.join(repo, "AI-OS/00_Core/A.md.rename_agent_tmp")), true);
  });
});

test("CLI thuc: --apply tu dong hoan tat file '.rename_agent_tmp' sot lai KHI manifest xac nhan file goc chua doi (mo phong lan --apply truoc bi kill giua vong lap swap)", () => {
  withTempRepo((repo) => {
    writeFile(repo, "CLAUDE.md", "goc\n");
    // A da duoc ghi file tam + manifest (buoc 2 cua lan chay truoc) nhung CHUA swap (buoc 3 bi ngat
    // truoc khi toi luot A) - dung mo phong dung trang thai "nua cu nua moi" da giai thich. Noi dung
    // A.md HIEN TAI phai khop dung hash da luu trong manifest (khong bi dev sua gi them).
    const originalA = "Xem `CLAUDE.md` §1.\n";
    writeFile(repo, "AI-OS/00_Core/A.md", originalA);
    writeFile(repo, "AI-OS/00_Core/A.md.rename_agent_tmp", "Xem `AGENTS.md` §1.\n");
    writeManifest(repo, "AI-OS/00_Core/A.md.rename_agent_tmp", originalA);
    // B chua bao gio duoc dong toi trong lan chay truoc (khong co file tam nao ca).
    writeFile(repo, "AI-OS/00_Core/B.md", "Xem `CLAUDE.md` §2.\n");

    const stdout = execFileSync("node", [CLI_PATH, "--repo", repo, "--apply"], { encoding: "utf8" });
    assert.match(stdout, /Phát hiện 1 file/);
    assert.match(stdout, /an toàn/);

    // A: hoan tat qua resume (dung noi dung da co san trong file tam, khong tinh lai).
    assert.equal(fs.readFileSync(path.join(repo, "AI-OS/00_Core/A.md"), "utf8"), "Xem `AGENTS.md` §1.\n");
    assert.equal(fs.existsSync(path.join(repo, "AI-OS/00_Core/A.md.rename_agent_tmp")), false);
    assert.equal(fs.existsSync(path.join(repo, "AI-OS/00_Core/A.md.rename_agent_tmp.json")), false);
    // B: duoc xu ly binh thuong qua vong quet moi cua lan chay nay (khong lien quan gi den resume).
    assert.equal(fs.readFileSync(path.join(repo, "AI-OS/00_Core/B.md"), "utf8"), "Xem `AGENTS.md` §2.\n");
    // File goc cung duoc doi ten binh thuong.
    assert.equal(fs.existsSync(path.join(repo, "CLAUDE.md")), false);
    assert.equal(fs.readFileSync(path.join(repo, "AGENTS.md"), "utf8"), "goc\n");
  });
});

test("CLI thuc: TAI HIEN DUNG EDGE CASE USER NEU - dev tu sua truc tiep file goc giua 2 lan chay -> resume KHONG duoc ghi de, phai dung lai", () => {
  withTempRepo((repo) => {
    writeFile(repo, "CLAUDE.md", "goc\n");
    const originalA = "Xem `CLAUDE.md` §1.\n";
    // File tam + manifest duoc tao tu luc A.md con la "originalA".
    writeFile(repo, "AI-OS/00_Core/A.md.rename_agent_tmp", "Xem `AGENTS.md` §1.\n");
    writeManifest(repo, "AI-OS/00_Core/A.md.rename_agent_tmp", originalA);
    // Dung y: dev tu sua truc tiep A.md SAU khi file tam da duoc tao (VD sua noi dung nghiep vu) -
    // noi dung hien tai KHAC ca originalA (luc tao tam) va khac ca noi dung trong file tam.
    const devEdited = "Xem `CLAUDE.md` §1 - da sua them 1 cau moi cua dev.\n";
    writeFile(repo, "AI-OS/00_Core/A.md", devEdited);

    assert.throws(() => {
      execFileSync("node", [CLI_PATH, "--repo", repo, "--apply"], { encoding: "utf8", stdio: "pipe" });
    });

    // Sua doi cua dev PHAI con nguyen - resume KHONG duoc phep ghi de mat noi dung nay.
    assert.equal(fs.readFileSync(path.join(repo, "AI-OS/00_Core/A.md"), "utf8"), devEdited);
    // File tam + manifest van con nguyen de nguoi dung tu kiem tra tay, khong bi tu xoa.
    assert.equal(fs.existsSync(path.join(repo, "AI-OS/00_Core/A.md.rename_agent_tmp")), true);
    assert.equal(fs.existsSync(path.join(repo, "AI-OS/00_Core/A.md.rename_agent_tmp.json")), true);
    // File goc cung KHONG bi dong toi vi toan bo lenh phai dung truoc khi lam gi khac.
    assert.equal(fs.existsSync(path.join(repo, "CLAUDE.md")), true);
    assert.equal(fs.existsSync(path.join(repo, "AGENTS.md")), false);
  });
});

test("CLI thuc: file tam sot lai KHONG co manifest (VD tu ban cu truoc khi co co che nay) -> coi la xung dot, khong tu ghi de", () => {
  withTempRepo((repo) => {
    const original = "Xem `CLAUDE.md` §1.\n";
    writeFile(repo, "AI-OS/00_Core/A.md", original);
    writeFile(repo, "AI-OS/00_Core/A.md.rename_agent_tmp", "Xem `AGENTS.md` §1.\n"); // khong co manifest kem theo

    assert.throws(() => {
      execFileSync("node", [CLI_PATH, "--repo", repo, "--apply"], { encoding: "utf8", stdio: "pipe" });
    });
    assert.equal(fs.readFileSync(path.join(repo, "AI-OS/00_Core/A.md"), "utf8"), original);
  });
});

test("CLI thuc: noi dung hien tai da khop ket qua mong doi (VD da tung resume 1 phan) -> chi don file tam, khong bao xung dot", () => {
  withTempRepo((repo) => {
    const finalContent = "Xem `AGENTS.md` §1.\n";
    // A.md da la noi dung dich (VD do 1 lan resume truoc do da xong, hoac dev tu sua giong ket qua
    // mong doi) - van con sot file tam+manifest tu lan do vi ly do nao khac.
    writeFile(repo, "AI-OS/00_Core/A.md", finalContent);
    writeFile(repo, "AI-OS/00_Core/A.md.rename_agent_tmp", finalContent);
    writeManifest(repo, "AI-OS/00_Core/A.md.rename_agent_tmp", "Xem `CLAUDE.md` §1.\n"); // hash goc luc do

    const stdout = execFileSync("node", [CLI_PATH, "--repo", repo, "--apply"], { encoding: "utf8" });
    assert.match(stdout, /đã xong/);
    assert.doesNotMatch(stdout, /xung đột/);
    assert.equal(fs.readFileSync(path.join(repo, "AI-OS/00_Core/A.md"), "utf8"), finalContent);
    assert.equal(fs.existsSync(path.join(repo, "AI-OS/00_Core/A.md.rename_agent_tmp")), false);
    assert.equal(fs.existsSync(path.join(repo, "AI-OS/00_Core/A.md.rename_agent_tmp.json")), false);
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

test("CLI thuc: tai hien dung su co path traversal - '--to ../AGENTS.md --apply' -> bi chan, file KHONG bi di chuyen ra ngoai repo", () => {
  withTempRepo((repo) => {
    const innerRepo = path.join(repo, "inner_repo");
    fs.mkdirSync(innerRepo, { recursive: true });
    writeFile(innerRepo, "CLAUDE.md", "noi dung goc\n");
    assert.throws(() => {
      execFileSync("node", [CLI_PATH, "--repo", innerRepo, "--to", "../AGENTS.md", "--apply"], {
        encoding: "utf8",
        stdio: "pipe",
      });
    });
    // File van phai con nguyen trong repo, KHONG duoc xuat hien o thu muc cha (day chinh la lo hong
    // path traversal thuc te da tai hien duoc: CLAUDE.md bi fs.renameSync di chuyen ra ngoai repo).
    assert.equal(fs.readFileSync(path.join(innerRepo, "CLAUDE.md"), "utf8"), "noi dung goc\n");
    assert.equal(fs.existsSync(path.join(repo, "AGENTS.md")), false);
  });
});

test("CLI thuc: cac dang path traversal khac cung bi chan (backslash, '..' tran, --from co thu muc con)", () => {
  withTempRepo((repo) => {
    writeFile(repo, "CLAUDE.md", "goc\n");
    for (const badArgs of [
      ["--to", "..\\AGENTS.md"],
      ["--to", ".."],
      ["--from", "sub/CLAUDE.md"],
    ]) {
      assert.throws(() => {
        execFileSync("node", [CLI_PATH, "--repo", repo, ...badArgs, "--apply"], { encoding: "utf8", stdio: "pipe" });
      });
    }
    assert.equal(fs.readFileSync(path.join(repo, "CLAUDE.md"), "utf8"), "goc\n");
  });
});

test("CLI thuc: doi sang '.cursorrules' (khong co duoi .md) van hoat dong dung, khong bi chan nham boi validate path", () => {
  withTempRepo((repo) => {
    writeFile(repo, "CLAUDE.md", "goc\n");
    writeFile(repo, "AI-OS/00_Core/Test.md", "Xem `CLAUDE.md` §5.\n");
    execFileSync("node", [CLI_PATH, "--repo", repo, "--to", ".cursorrules", "--apply"], { encoding: "utf8" });
    assert.equal(fs.existsSync(path.join(repo, "CLAUDE.md")), false);
    assert.equal(fs.readFileSync(path.join(repo, ".cursorrules"), "utf8"), "goc\n");
    assert.equal(fs.readFileSync(path.join(repo, "AI-OS/00_Core/Test.md"), "utf8"), "Xem `.cursorrules` §5.\n");
  });
});

test("CLI thuc: ghi file tam bi loi giua chung (mo phong het dia/quyen) -> HUY TOAN BO, khong file thuc nao bi sua nua vo (khong 'nua cu nua moi')", () => {
  withTempRepo((repo) => {
    writeFile(repo, "CLAUDE.md", "goc\n");
    writeFile(repo, "AI-OS/00_Core/A.md", "Xem `CLAUDE.md` §1.\n");
    writeFile(repo, "AI-OS/00_Core/B.md", "Xem `CLAUDE.md` §2.\n");
    writeFile(repo, "AI-OS/00_Core/C.md", "Xem `CLAUDE.md` §3.\n");
    // Tao 1 THU MUC trung ten voi file tam ma B.md se can ghi -> writeFileSync ghi vao do se loi
    // (EISDIR), mo phong dung tinh huong "ghi loi giua chung" ma khong phu thuoc quyen OS cu the.
    fs.mkdirSync(path.join(repo, "AI-OS/00_Core/B.md.rename_agent_tmp"));

    assert.throws(() => {
      execFileSync("node", [CLI_PATH, "--repo", repo, "--apply"], { encoding: "utf8", stdio: "pipe" });
    });

    // KHONG file .md nao (ke ca A.md, C.md - nhung file "thanh cong" truoc khi gap B.md) duoc sua,
    // va CLAUDE.md goc KHONG bi doi ten - vi buoc ghi tam that bai TRUOC khi cham vao file thuc nao.
    assert.equal(fs.readFileSync(path.join(repo, "CLAUDE.md"), "utf8"), "goc\n");
    assert.equal(fs.readFileSync(path.join(repo, "AI-OS/00_Core/A.md"), "utf8"), "Xem `CLAUDE.md` §1.\n");
    assert.equal(fs.readFileSync(path.join(repo, "AI-OS/00_Core/B.md"), "utf8"), "Xem `CLAUDE.md` §2.\n");
    assert.equal(fs.readFileSync(path.join(repo, "AI-OS/00_Core/C.md"), "utf8"), "Xem `CLAUDE.md` §3.\n");

    // File tam + manifest cua A.md (da ghi thanh cong truoc khi B.md loi) phai duoc don sach, khong
    // de rac lai.
    assert.equal(fs.existsSync(path.join(repo, "AI-OS/00_Core/A.md.rename_agent_tmp")), false);
    assert.equal(fs.existsSync(path.join(repo, "AI-OS/00_Core/A.md.rename_agent_tmp.json")), false);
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
