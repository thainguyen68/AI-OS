const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");

const {
  parseRanges,
  extractCitations,
  resolveSourcePath,
  hashOfLines,
  baselineKey,
  loadBaseline,
  saveBaseline,
  checkCitation,
} = require("../check_citations.js");

function makeTempRepo() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "aios-citations-"));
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

test("parseRanges: 1 dong don", () => {
  assert.deepEqual(parseRanges("12"), [12]);
});

test("parseRanges: 1 range lien tuc", () => {
  assert.deepEqual(parseRanges("12-14"), [12, 13, 14]);
});

test("parseRanges: nhieu range + dong don cach nhau dau phay", () => {
  assert.deepEqual(parseRanges("12-14,20,30-31"), [12, 13, 14, 20, 30, 31]);
});

test("extractCitations: bat dung ca dang file:line va file:start-end trong 1 dong", () => {
  withTempRepo((repo) => {
    const md = writeFile(
      repo,
      "AI-OS/Project/Business.md",
      "Xem `src/Foo.java:12` va `src/Bar.java:5-8` de biet chi tiet.\n"
    );
    const citations = extractCitations(md, repo);
    assert.equal(citations.length, 2);
    assert.equal(citations[0].sourcePath, "src/Foo.java");
    assert.equal(citations[0].ranges, "12");
    assert.equal(citations[1].sourcePath, "src/Bar.java");
    assert.equal(citations[1].ranges, "5-8");
  });
});

test("resolveSourcePath: file ton tai dung path -> ok", () => {
  withTempRepo((repo) => {
    writeFile(repo, "src/Foo.java", "class Foo {}\n");
    const r = resolveSourcePath(repo, "src/Foo.java");
    assert.equal(r.status, "ok");
    assert.equal(r.resolved, "src/Foo.java");
  });
});

test("resolveSourcePath: khong ton tai va khong tim thay o dau -> unresolved", () => {
  withTempRepo((repo) => {
    const r = resolveSourcePath(repo, "src/KhongTonTai.java");
    assert.equal(r.status, "unresolved");
  });
});

test("resolveSourcePath: path cited thieu phan goc nhung khop hau to duy nhat -> tu do ra ok", () => {
  withTempRepo((repo) => {
    writeFile(repo, "moduleA/src/Foo.java", "class Foo {}\n");
    const r = resolveSourcePath(repo, "src/Foo.java");
    assert.equal(r.status, "ok");
    assert.equal(r.resolved, "moduleA/src/Foo.java");
  });
});

test("resolveSourcePath: 2 file cung hau to -> ambiguous", () => {
  withTempRepo((repo) => {
    writeFile(repo, "moduleA/src/Foo.java", "class Foo {}\n");
    writeFile(repo, "moduleB/src/Foo.java", "class Foo {}\n");
    const r = resolveSourcePath(repo, "src/Foo.java");
    assert.equal(r.status, "ambiguous");
    assert.equal(r.candidates.length, 2);
  });
});

test("hashOfLines: dong trong pham vi -> outOfRange=false, hash on dinh giua 2 lan goi", () => {
  withTempRepo((repo) => {
    writeFile(repo, "src/Foo.java", "line1\nline2\nline3\n");
    const r1 = hashOfLines(repo, "src/Foo.java", "2");
    const r2 = hashOfLines(repo, "src/Foo.java", "2");
    assert.equal(r1.outOfRange, false);
    assert.equal(r1.totalLines, 3);
    assert.equal(r1.hash, r2.hash);
  });
});

test("hashOfLines: dong trich vuot qua so dong thuc te -> outOfRange=true, khong throw", () => {
  withTempRepo((repo) => {
    writeFile(repo, "src/Foo.java", "line1\nline2\n");
    const r = hashOfLines(repo, "src/Foo.java", "10");
    assert.equal(r.outOfRange, true);
    assert.equal(r.totalLines, 2);
    assert.equal(typeof r.hash, "string");
  });
});

test("hashOfLines: file khong ton tai -> null", () => {
  withTempRepo((repo) => {
    const r = hashOfLines(repo, "src/KhongTonTai.java", "1");
    assert.equal(r, null);
  });
});

test("checkCitation: baseline khop hash -> OK", () => {
  withTempRepo((repo) => {
    writeFile(repo, "src/Foo.java", "line1\nline2\nline3\n");
    const citation = { relMdPath: "AI-OS/Project/Business.md", mdLine: 1, sourcePath: "src/Foo.java", ranges: "2" };
    const hashInfo = hashOfLines(repo, "src/Foo.java", "2");
    const baseline = { [baselineKey(citation)]: { hash: hashInfo.hash, recordedAt: "2026-01-01T00:00:00.000Z" } };
    const result = checkCitation(repo, citation, baseline);
    assert.equal(result.status, "OK");
  });
});

test("checkCitation: chua co baseline -> NEW", () => {
  withTempRepo((repo) => {
    writeFile(repo, "src/Foo.java", "line1\nline2\n");
    const citation = { relMdPath: "AI-OS/Project/Business.md", mdLine: 1, sourcePath: "src/Foo.java", ranges: "1" };
    const result = checkCitation(repo, citation, {});
    assert.equal(result.status, "NEW");
  });
});

test("checkCitation: dong trich vuot pham vi + chua co baseline -> van la NEW, detail co giai thich vuot pham vi", () => {
  withTempRepo((repo) => {
    writeFile(repo, "src/Foo.java", "line1\nline2\n");
    const citation = { relMdPath: "AI-OS/Project/Business.md", mdLine: 1, sourcePath: "src/Foo.java", ranges: "10" };
    const result = checkCitation(repo, citation, {});
    assert.equal(result.status, "NEW");
    assert.match(result.detail, /vượt quá số dòng hiện có/);
  });
});

test("checkCitation: file bi rut ngan lam citation cu ra ngoai pham vi -> STALE, detail giai thich ro nguyen nhan", () => {
  withTempRepo((repo) => {
    // Ghi baseline luc file con du dong, dong 3 la dong duoc trich.
    writeFile(repo, "src/Foo.java", "line1\nline2\nline3 goc\n");
    const citation = { relMdPath: "AI-OS/Project/Business.md", mdLine: 1, sourcePath: "src/Foo.java", ranges: "3" };
    const oldHash = hashOfLines(repo, "src/Foo.java", "3").hash;
    const baseline = { [baselineKey(citation)]: { hash: oldHash, recordedAt: "2026-01-01T00:00:00.000Z" } };

    // Xoa dong 3 - citation gio tro ra ngoai pham vi thuc te cua file.
    writeFile(repo, "src/Foo.java", "line1\nline2\n");
    const result = checkCitation(repo, citation, baseline);

    assert.equal(result.status, "STALE");
    assert.match(result.detail, /vượt quá số dòng hiện có/);
  });
});

test("checkCitation: file source bi xoa -> UNRESOLVED", () => {
  withTempRepo((repo) => {
    const citation = { relMdPath: "AI-OS/Project/Business.md", mdLine: 1, sourcePath: "src/DaXoa.java", ranges: "1" };
    const result = checkCitation(repo, citation, {});
    assert.equal(result.status, "UNRESOLVED");
  });
});

test("checkCitation: 2 file cung hau to khop -> AMBIGUOUS", () => {
  withTempRepo((repo) => {
    writeFile(repo, "moduleA/src/Foo.java", "a\n");
    writeFile(repo, "moduleB/src/Foo.java", "b\n");
    const citation = { relMdPath: "AI-OS/Project/Business.md", mdLine: 1, sourcePath: "src/Foo.java", ranges: "1" };
    const result = checkCitation(repo, citation, {});
    assert.equal(result.status, "AMBIGUOUS");
  });
});

test("loadBaseline: file khong ton tai -> object rong", () => {
  withTempRepo((repo) => {
    const r = loadBaseline(path.join(repo, "khong-ton-tai.json"));
    assert.deepEqual(r, {});
  });
});

test("loadBaseline: JSON hong -> object rong, khong throw", () => {
  withTempRepo((repo) => {
    const p = writeFile(repo, "broken.json", "{ khong phai json hop le");
    const r = loadBaseline(p);
    assert.deepEqual(r, {});
  });
});

test("saveBaseline + loadBaseline: round-trip giu nguyen du lieu, tu tao thu muc cha", () => {
  withTempRepo((repo) => {
    const p = path.join(repo, "sub", "baseline.json");
    const data = { "a.md:1|src/Foo.java:1": { hash: "abc123", recordedAt: "2026-01-01T00:00:00.000Z" } };
    saveBaseline(p, data);
    const loaded = loadBaseline(p);
    assert.deepEqual(loaded, data);
  });
});
