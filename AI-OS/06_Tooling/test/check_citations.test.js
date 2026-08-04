const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");

const {
  parseArgs,
  parseRanges,
  extractCitations,
  resolveSourcePath,
  hashOfLines,
  baselineKey,
  loadBaseline,
  saveBaseline,
  applyRecord,
  checkCitation,
} = require("../check_citations.js");

const CLI_PATH = path.join(__dirname, "..", "check_citations.js");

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
    assert.equal(citations[0].citationId, null);
  });
});

test("extractCitations: co dong <!-- citation-id: x --> ngay phia tren -> gan citationId", () => {
  withTempRepo((repo) => {
    const md = writeFile(
      repo,
      "AI-OS/Project/Business.md",
      "<!-- citation-id: order-cancel-admin -->\nEvidence: `src/OrderService.java:42-60`\n"
    );
    const citations = extractCitations(md, repo);
    assert.equal(citations.length, 1);
    assert.equal(citations[0].citationId, "order-cancel-admin");
    assert.equal(citations[0].mdLine, 2);
  });
});

test("extractCitations: khong co dong citation-id phia tren -> citationId null (khong crash khi la dong dau file)", () => {
  withTempRepo((repo) => {
    const md = writeFile(repo, "AI-OS/Project/Business.md", "Evidence: `src/OrderService.java:42-60`\n");
    const citations = extractCitations(md, repo);
    assert.equal(citations[0].citationId, null);
  });
});

test("extractCitations: dong citation-id co dong trong o giua -> KHONG duoc tinh la ID (phai ngay lien truoc)", () => {
  withTempRepo((repo) => {
    const md = writeFile(
      repo,
      "AI-OS/Project/Business.md",
      "<!-- citation-id: order-cancel-admin -->\n\nEvidence: `src/OrderService.java:42-60`\n"
    );
    const citations = extractCitations(md, repo);
    assert.equal(citations[0].citationId, null);
  });
});

test("extractCitations: dong citation-id sai cu phap (ky tu la, co chu sau -->) -> citationId null, tu fallback", () => {
  withTempRepo((repo) => {
    const md1 = writeFile(repo, "AI-OS/Project/A.md", "<!-- citation-id: bad id with space -->\n`src/Foo.java:1`\n");
    assert.equal(extractCitations(md1, repo)[0].citationId, null);

    const md2 = writeFile(repo, "AI-OS/Project/B.md", "<!-- citation-id: bad! -->\n`src/Foo.java:1`\n");
    assert.equal(extractCitations(md2, repo)[0].citationId, null);

    const md3 = writeFile(repo, "AI-OS/Project/C.md", "<!-- citation-id: foo --> extra\n`src/Foo.java:1`\n");
    assert.equal(extractCitations(md3, repo)[0].citationId, null);
  });
});

test("extractCitations: dong citation-id co san 1 doan `file:line` khac trong noi dung thua -> KHONG bi tach thanh citation 'phantom', citation thuc van fallback ve mdLine", () => {
  withTempRepo((repo) => {
    const md = writeFile(
      repo,
      "AI-OS/Project/Business.md",
      "<!-- citation-id: order-cancel-admin, xem lai logic cu o `src/Legacy.java:5` -->\nEvidence: `src/OrderService.java:42-60`\n"
    );
    const citations = extractCitations(md, repo);
    assert.equal(citations.length, 1); // KHONG duoc co citation "phantom" tu src/Legacy.java
    assert.equal(citations[0].sourcePath, "src/OrderService.java");
    assert.equal(citations[0].citationId, null); // dong ID sai cu phap -> fallback, khong crash/khong "nuot" citation
  });
});

test("baselineKey: cung citationId nhung sourcePath/ranges khac nhau -> key van khac nhau (khong bi gop nham)", () => {
  const a = { relMdPath: "Business.md", sourcePath: "src/Foo.java", ranges: "1", citationId: "dup-id" };
  const b = { relMdPath: "Business.md", sourcePath: "src/Bar.java", ranges: "2", citationId: "dup-id" };
  assert.notEqual(baselineKey(a), baselineKey(b));
});

test("checkCitation: citation co citationId van giu dung 2 dam bao da co: OUT_OF_RANGE khong bao gio ghi duoc, STALE bi chan neu thieu force-accept-stale", () => {
  withTempRepo((repo) => {
    writeFile(repo, "src/Foo.java", "line1\nline2\n");
    const oorCitation = {
      relMdPath: "AI-OS/Project/Business.md",
      mdLine: 1,
      sourcePath: "src/Foo.java",
      ranges: "10",
      citationId: "oor-id",
    };
    const oorResult = checkCitation(repo, oorCitation, {});
    assert.equal(oorResult.status, "OUT_OF_RANGE");
    assert.equal(oorResult.currentHash, undefined);
    assert.equal(applyRecord({}, [oorResult]), 0);

    const staleCitation = {
      relMdPath: "AI-OS/Project/Business.md",
      mdLine: 5,
      sourcePath: "src/Foo.java",
      ranges: "1",
      citationId: "stale-id",
    };
    const key = baselineKey(staleCitation);
    const baseline = { [key]: { hash: "old-hash-khac", recordedAt: "2020-01-01T00:00:00.000Z" } };
    const staleResult = checkCitation(repo, staleCitation, baseline);
    assert.equal(staleResult.status, "STALE");
    const changed = applyRecord(baseline, [staleResult]);
    assert.equal(changed, 0);
    assert.equal(baseline[key].hash, "old-hash-khac"); // chua force-accept-stale -> khong bi ghi de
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

test("baselineKey: khong co citationId -> key theo mdLine (hanh vi cu)", () => {
  const c = { relMdPath: "Business.md", mdLine: 10, sourcePath: "src/OrderService.java", ranges: "42-60" };
  assert.equal(baselineKey(c), "Business.md:10|src/OrderService.java:42-60");
});

test("baselineKey: co citationId -> key theo ID, khong con mdLine, doi mdLine khong lam doi key", () => {
  const c1 = { relMdPath: "Business.md", mdLine: 10, sourcePath: "src/OrderService.java", ranges: "42-60", citationId: "order-cancel-admin" };
  const c2 = { ...c1, mdLine: 25 }; // gia lap chen dong phia tren lam mdLine doi
  assert.equal(baselineKey(c1), "Business.md#order-cancel-admin|src/OrderService.java:42-60");
  assert.equal(baselineKey(c1), baselineKey(c2));
});

test("baselineKey: key theo ID khong bao gio trung key theo mdLine, du relMdPath chua ky tu '#' (chung minh bang brute-force, xem comment tren CITATION_ID_RE)", () => {
  const CITATION_ID_CHARSET = /^[A-Za-z0-9._-]+$/;
  // Voi moi cach chia chuoi "relMdPath:mdLine" tai 1 ky tu '#' bat ky, phan con lai (ung vien
  // citationId) luon con chua dau ':' ben trong (vi dau ':' luon nam ben phai relMdPath trong
  // key cu) -> khong bao gio khop CITATION_ID_CHARSET -> khong the dung de tao 1 key ID trung.
  const adversarialRelMdPaths = [
    "Notes#draft.md",
    "a#b#c.md",
    "#leading.md",
    "trailing#.md",
    "many#####hash.md",
    "x#42.md", // phan sau "#" la "42.md" - chi chu/so/dot, nhung van con dinh kem ":mdLine" o cuoi
  ];
  for (const relMdPath of adversarialRelMdPaths) {
    for (const mdLine of [1, 10, 999]) {
      const rhs = `${relMdPath}:${mdLine}`;
      for (let i = 0; i < rhs.length; i++) {
        if (rhs[i] !== "#") continue;
        const candidateCitationId = rhs.slice(i + 1);
        assert.equal(
          CITATION_ID_CHARSET.test(candidateCitationId),
          false,
          `Tim thay diem chia hop le tai relMdPath="${relMdPath}", mdLine=${mdLine}, i=${i} -> co the tao key trung!`
        );
      }
    }
  }
});

test("baselineKey: relMdPath chua ca '#' va '|' van khong tao duoc key trung (mo rong pham vi chung minh, xem comment tren CITATION_ID_RE)", () => {
  // sourcePath/ranges khong bao gio chua '|' (xem CITATION_RE) -> dau '|' cuoi cung trong toan bo
  // key luon la ranh gioi dung giua phan "md" va phan "source", du relMdPath co chua '|' hay khong.
  const weirdRelMdPath = "Notes#draft|weird.md";
  const withId = { relMdPath: weirdRelMdPath, sourcePath: "src/Foo.java", ranges: "1", citationId: "42" };
  const withoutId = { relMdPath: weirdRelMdPath, mdLine: 42, sourcePath: "src/Foo.java", ranges: "1" };
  assert.notEqual(baselineKey(withId), baselineKey(withoutId));
});

test("checkCitation: citation co citationId, .md bi chen dong phia tren (mdLine doi) -> van la OK, khong bi 'orphan' thanh NEW", () => {
  withTempRepo((repo) => {
    writeFile(repo, "src/OrderService.java", Array.from({ length: 60 }, (_, i) => `line${i + 1}`).join("\n") + "\n");
    const citationBefore = {
      relMdPath: "AI-OS/Project/Business.md",
      mdLine: 10,
      sourcePath: "src/OrderService.java",
      ranges: "42-60",
      citationId: "order-cancel-admin",
    };
    const hashInfo = hashOfLines(repo, "src/OrderService.java", "42-60");
    const baseline = { [baselineKey(citationBefore)]: { hash: hashInfo.hash, recordedAt: "2026-01-01T00:00:00.000Z" } };

    // Chen dong phia tren trong .md -> mdLine cua citation nay gio la 25, nhung citationId khong doi.
    const citationAfter = { ...citationBefore, mdLine: 25 };
    const result = checkCitation(repo, citationAfter, baseline);
    assert.equal(result.status, "OK");
  });
});

test("checkCitation: citation KHONG co citationId, .md bi chen dong phia tren (mdLine doi) -> baseline cu bi orphan, thanh NEW (han che da biet, chua co ID)", () => {
  withTempRepo((repo) => {
    writeFile(repo, "src/OrderService.java", Array.from({ length: 60 }, (_, i) => `line${i + 1}`).join("\n") + "\n");
    const citationBefore = { relMdPath: "AI-OS/Project/Business.md", mdLine: 10, sourcePath: "src/OrderService.java", ranges: "42-60" };
    const hashInfo = hashOfLines(repo, "src/OrderService.java", "42-60");
    const baseline = { [baselineKey(citationBefore)]: { hash: hashInfo.hash, recordedAt: "2026-01-01T00:00:00.000Z" } };

    const citationAfter = { ...citationBefore, mdLine: 25 };
    const result = checkCitation(repo, citationAfter, baseline);
    assert.equal(result.status, "NEW");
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

test("checkCitation: dong trich vuot pham vi + chua co baseline -> OUT_OF_RANGE (khong phai NEW)", () => {
  withTempRepo((repo) => {
    writeFile(repo, "src/Foo.java", "line1\nline2\n");
    const citation = { relMdPath: "AI-OS/Project/Business.md", mdLine: 1, sourcePath: "src/Foo.java", ranges: "10" };
    const result = checkCitation(repo, citation, {});
    assert.equal(result.status, "OUT_OF_RANGE");
    assert.match(result.detail, /vượt quá số dòng hiện có/);
    assert.equal(result.currentHash, undefined);
  });
});

test("checkCitation: file bi rut ngan lam citation cu ra ngoai pham vi -> OUT_OF_RANGE (khong phai STALE), bat ke baseline noi gi", () => {
  withTempRepo((repo) => {
    // Ghi baseline luc file con du dong, dong 3 la dong duoc trich.
    writeFile(repo, "src/Foo.java", "line1\nline2\nline3 goc\n");
    const citation = { relMdPath: "AI-OS/Project/Business.md", mdLine: 1, sourcePath: "src/Foo.java", ranges: "3" };
    const oldHash = hashOfLines(repo, "src/Foo.java", "3").hash;
    const baseline = { [baselineKey(citation)]: { hash: oldHash, recordedAt: "2026-01-01T00:00:00.000Z" } };

    // Xoa dong 3 - citation gio tro ra ngoai pham vi thuc te cua file.
    writeFile(repo, "src/Foo.java", "line1\nline2\n");
    const result = checkCitation(repo, citation, baseline);

    assert.equal(result.status, "OUT_OF_RANGE");
    assert.match(result.detail, /vượt quá số dòng hiện có/);
  });
});

test("checkCitation: baseline da tung ghi nham hash cua 1 citation out-of-range -> van la OUT_OF_RANGE, khong duoc 'blessed' thanh OK", () => {
  withTempRepo((repo) => {
    // Case nguy hiem nhat: ai do da chay --record khi citation nay DANG out-of-range (VD baseline
    // ghi tu luc dau da sai), hash luc do trung voi hash hien tai (ca 2 lan deu la dong rong).
    writeFile(repo, "src/Foo.java", "line1\nline2\n");
    const citation = { relMdPath: "AI-OS/Project/Business.md", mdLine: 1, sourcePath: "src/Foo.java", ranges: "99" };
    const badHash = hashOfLines(repo, "src/Foo.java", "99").hash;
    const baseline = { [baselineKey(citation)]: { hash: badHash, recordedAt: "2020-01-01T00:00:00.000Z" } };

    const result = checkCitation(repo, citation, baseline);
    assert.equal(result.status, "OUT_OF_RANGE");
    assert.notEqual(result.status, "OK");
  });
});

test("checkCitation + applyRecord: citation OUT_OF_RANGE khong co currentHash -> applyRecord tu bo qua, khong ghi duoc vao baseline", () => {
  withTempRepo((repo) => {
    writeFile(repo, "src/Foo.java", "line1\nline2\n");
    const citation = { relMdPath: "AI-OS/Project/Business.md", mdLine: 1, sourcePath: "src/Foo.java", ranges: "10" };
    const result = checkCitation(repo, citation, {});
    const baseline = {};
    const changed = applyRecord(baseline, [result]);
    assert.equal(changed, 0);
    assert.deepEqual(baseline, {});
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

test("applyRecord: hash khong doi -> giu nguyen recordedAt cu, khong tinh la changed", () => {
  const key = "a.md:1|src/Foo.java:1";
  const baseline = { [key]: { hash: "abc123", recordedAt: "2020-01-01T00:00:00.000Z" } };
  const results = [{ relMdPath: "a.md", mdLine: 1, sourcePath: "src/Foo.java", ranges: "1", currentHash: "abc123" }];
  const changed = applyRecord(baseline, results);
  assert.equal(changed, 0);
  assert.deepEqual(baseline[key], { hash: "abc123", recordedAt: "2020-01-01T00:00:00.000Z" });
});

test("applyRecord: hash doi -> ghi recordedAt moi, tinh la changed", () => {
  const key = "a.md:1|src/Foo.java:1";
  const baseline = { [key]: { hash: "old-hash", recordedAt: "2020-01-01T00:00:00.000Z" } };
  const results = [{ relMdPath: "a.md", mdLine: 1, sourcePath: "src/Foo.java", ranges: "1", currentHash: "new-hash" }];
  const changed = applyRecord(baseline, results);
  assert.equal(changed, 1);
  assert.equal(baseline[key].hash, "new-hash");
  assert.notEqual(baseline[key].recordedAt, "2020-01-01T00:00:00.000Z");
});

test("applyRecord: chua co baseline entry -> tao moi, tinh la changed", () => {
  const key = "a.md:1|src/Foo.java:1";
  const baseline = {};
  const results = [{ relMdPath: "a.md", mdLine: 1, sourcePath: "src/Foo.java", ranges: "1", currentHash: "hash1" }];
  const changed = applyRecord(baseline, results);
  assert.equal(changed, 1);
  assert.equal(baseline[key].hash, "hash1");
});

test("applyRecord: result khong co currentHash (VD UNRESOLVED) -> bo qua, khong dong vao baseline", () => {
  const baseline = {};
  const results = [{ relMdPath: "a.md", mdLine: 1, sourcePath: "src/Foo.java", ranges: "1", currentHash: undefined }];
  const changed = applyRecord(baseline, results);
  assert.equal(changed, 0);
  assert.deepEqual(baseline, {});
});

test("applyRecord: mang tron OK/STALE/NEW/OUT_OF_RANGE, khong co forceAcceptStale -> STALE bi bo qua, khong ghi de baseline", () => {
  const baseline = {
    "a.md:1|src/Foo.java:1": { hash: "same-hash", recordedAt: "2020-01-01T00:00:00.000Z" }, // se la OK
    "a.md:2|src/Bar.java:1": { hash: "old-hash", recordedAt: "2020-01-01T00:00:00.000Z" }, // se la STALE
  };
  const results = [
    { relMdPath: "a.md", mdLine: 1, sourcePath: "src/Foo.java", ranges: "1", status: "OK", currentHash: "same-hash" },
    { relMdPath: "a.md", mdLine: 2, sourcePath: "src/Bar.java", ranges: "1", status: "STALE", currentHash: "new-hash" },
    { relMdPath: "a.md", mdLine: 3, sourcePath: "src/Baz.java", ranges: "1", status: "NEW", currentHash: "hash-new" },
    { relMdPath: "a.md", mdLine: 4, sourcePath: "src/Qux.java", ranges: "99", status: "OUT_OF_RANGE" }, // khong co currentHash
    { relMdPath: "a.md", mdLine: 5, sourcePath: "src/Xoa.java", ranges: "1", status: "UNRESOLVED" }, // khong co currentHash
  ];
  const changed = applyRecord(baseline, results);
  // OK khong doi hash -> khong tinh; STALE mac dinh bi bo qua (chua force-accept) -> khong tinh, khong ghi de;
  // NEW moi hash -> tinh; OUT_OF_RANGE/UNRESOLVED khong co currentHash -> bo qua.
  assert.equal(changed, 1);
  assert.equal(baseline["a.md:1|src/Foo.java:1"].recordedAt, "2020-01-01T00:00:00.000Z");
  assert.equal(baseline["a.md:2|src/Bar.java:1"].hash, "old-hash"); // STALE giu nguyen baseline cu, KHONG bi "new-hash" nuot mat
  assert.equal(baseline["a.md:2|src/Bar.java:1"].recordedAt, "2020-01-01T00:00:00.000Z");
  assert.equal(baseline["a.md:3|src/Baz.java:1"].hash, "hash-new");
  assert.equal(baseline["a.md:4|src/Qux.java:99"], undefined);
  assert.equal(baseline["a.md:5|src/Xoa.java:1"], undefined);
});

test("applyRecord: STALE + { forceAcceptStale: true } -> duoc ghi de baseline", () => {
  const baseline = { "a.md:1|src/Foo.java:1": { hash: "old-hash", recordedAt: "2020-01-01T00:00:00.000Z" } };
  const results = [
    { relMdPath: "a.md", mdLine: 1, sourcePath: "src/Foo.java", ranges: "1", status: "STALE", currentHash: "new-hash" },
  ];
  const changed = applyRecord(baseline, results, { forceAcceptStale: true });
  assert.equal(changed, 1);
  assert.equal(baseline["a.md:1|src/Foo.java:1"].hash, "new-hash");
  assert.notEqual(baseline["a.md:1|src/Foo.java:1"].recordedAt, "2020-01-01T00:00:00.000Z");
});

test("applyRecord: result khong co status (VD OK cu, hoac goi truc tiep khong gan status) van duoc ghi binh thuong (chi STALE moi bi chan)", () => {
  const key = "a.md:1|src/Foo.java:1";
  const baseline = { [key]: { hash: "old-hash", recordedAt: "2020-01-01T00:00:00.000Z" } };
  const results = [{ relMdPath: "a.md", mdLine: 1, sourcePath: "src/Foo.java", ranges: "1", currentHash: "new-hash" }];
  const changed = applyRecord(baseline, results);
  assert.equal(changed, 1);
  assert.equal(baseline[key].hash, "new-hash");
});

test("parseArgs: --files split, trim, doi backslash thanh forward slash", () => {
  const args = parseArgs(["--files", "a.java, b\\c.java ,d.java"]);
  assert.deepEqual(args.files, ["a.java", "b/c.java", "d.java"]);
  assert.equal(args.mode, "files");
});

test("parseArgs: khong co --files -> mode tu dong la full", () => {
  const args = parseArgs(["--strict", "--json"]);
  assert.equal(args.files, null);
  assert.equal(args.mode, "full");
  assert.equal(args.strict, true);
  assert.equal(args.json, true);
});

test("parseArgs: --dir/--repo/--record duoc parse dung", () => {
  const args = parseArgs(["--dir", "some/dir", "--repo", "some/repo", "--record"]);
  assert.equal(args.dir, "some/dir");
  assert.equal(args.repo, "some/repo");
  assert.equal(args.record, true);
});

test("CLI thuc: --json tra ve JSON hop le, summary co field outOfRange dung ten khi co citation OUT_OF_RANGE", () => {
  withTempRepo((repo) => {
    writeFile(repo, "src/Foo.java", "line1\nline2\n");
    writeFile(repo, "AI-OS/Project/Business.md", "Xem `src/Foo.java:99` de biet chi tiet.\n");
    const stdout = execFileSync("node", [CLI_PATH, "--repo", repo, "--json"], { encoding: "utf8" });
    const parsed = JSON.parse(stdout);
    assert.equal(parsed.summary.total, 1);
    assert.equal(parsed.summary.outOfRange, 1);
    assert.equal(parsed.results[0].status, "OUT_OF_RANGE");
    assert.equal(parsed.results[0].currentHash, undefined);
  });
});

test("CLI thuc: --files chi loc citation tro vao dung file duoc truyen, van giu dung status OUT_OF_RANGE sau khi loc", () => {
  withTempRepo((repo) => {
    writeFile(repo, "src/Foo.java", "line1\nline2\n");
    writeFile(repo, "src/Bar.java", "line1\nline2\nline3\n");
    writeFile(
      repo,
      "AI-OS/Project/Business.md",
      "Xem `src/Foo.java:99` va `src/Bar.java:2` de biet chi tiet.\n"
    );
    const stdout = execFileSync("node", [CLI_PATH, "--repo", repo, "--files", "src/Foo.java", "--json"], {
      encoding: "utf8",
    });
    const parsed = JSON.parse(stdout);
    assert.equal(parsed.summary.total, 1);
    assert.equal(parsed.results[0].sourcePath, "src/Foo.java");
    assert.equal(parsed.results[0].status, "OUT_OF_RANGE");
  });
});

test("CLI thuc: --strict exit code 1 khi co OUT_OF_RANGE, exit code 0 khi da sach", () => {
  withTempRepo((repo) => {
    writeFile(repo, "src/Foo.java", "line1\nline2\n");
    writeFile(repo, "AI-OS/Project/Business.md", "Xem `src/Foo.java:99` de biet chi tiet.\n");
    assert.throws(() => {
      execFileSync("node", [CLI_PATH, "--repo", repo, "--strict"], { encoding: "utf8" });
    });

    writeFile(repo, "AI-OS/Project/Business.md", "Khong co citation nao ca.\n");
    const stdout = execFileSync("node", [CLI_PATH, "--repo", repo, "--strict"], { encoding: "utf8" });
    assert.match(stdout, /Tổng: 0 citation/);
  });
});

test("CLI thuc: --record khong ghi de baseline cho STALE neu thieu --force-accept-stale; co flag nay moi ghi de", () => {
  withTempRepo((repo) => {
    writeFile(repo, "src/Foo.java", "line1\nline2\nline3\n");
    writeFile(repo, "AI-OS/Project/Business.md", "Xem `src/Foo.java:2` de biet chi tiet.\n");
    execFileSync("node", [CLI_PATH, "--repo", repo, "--record"], { encoding: "utf8" });
    const baselinePath = path.join(repo, "AI-OS", "Project", ".citation_baseline.json");
    const before = JSON.parse(fs.readFileSync(baselinePath, "utf8"));

    // Doi noi dung dong 2 -> citation gio la STALE.
    writeFile(repo, "src/Foo.java", "line1\nline2 doi khac\nline3\n");

    const stdoutNoForce = execFileSync("node", [CLI_PATH, "--repo", repo, "--record"], { encoding: "utf8" });
    assert.match(stdoutNoForce, /1 citation STALE bị bỏ qua/);
    const afterNoForce = JSON.parse(fs.readFileSync(baselinePath, "utf8"));
    assert.deepEqual(afterNoForce, before); // baseline khong doi - van con la STALE o lan check sau

    const stillStale = JSON.parse(
      execFileSync("node", [CLI_PATH, "--repo", repo, "--json"], { encoding: "utf8" })
    );
    assert.equal(stillStale.results[0].status, "STALE");

    execFileSync("node", [CLI_PATH, "--repo", repo, "--record", "--force-accept-stale"], { encoding: "utf8" });
    const afterForce = JSON.parse(fs.readFileSync(baselinePath, "utf8"));
    assert.notDeepEqual(afterForce, before); // gio moi thuc su ghi de

    const nowOk = JSON.parse(execFileSync("node", [CLI_PATH, "--repo", repo, "--json"], { encoding: "utf8" }));
    assert.equal(nowOk.results[0].status, "OK");
  });
});

test("CLI thuc: co <!-- citation-id --> thi chen dong phia tren trong .md khong lam citation thanh NEW", () => {
  withTempRepo((repo) => {
    writeFile(repo, "src/OrderService.java", Array.from({ length: 60 }, (_, i) => `line${i + 1}`).join("\n") + "\n");
    writeFile(
      repo,
      "AI-OS/Project/Business.md",
      "<!-- citation-id: order-cancel-admin -->\nEvidence: `src/OrderService.java:42-60`\n"
    );
    execFileSync("node", [CLI_PATH, "--repo", repo, "--record"], { encoding: "utf8" });

    // Chen 3 dong moi len dau file Business.md - citation bi day xuong, mdLine doi han.
    const mdPath = path.join(repo, "AI-OS", "Project", "Business.md");
    const original = fs.readFileSync(mdPath, "utf8");
    fs.writeFileSync(mdPath, "Dong moi 1.\nDong moi 2.\nDong moi 3.\n" + original, "utf8");

    const parsed = JSON.parse(execFileSync("node", [CLI_PATH, "--repo", repo, "--json"], { encoding: "utf8" }));
    assert.equal(parsed.results[0].status, "OK"); // nho citation-id, khong bi "orphan" thanh NEW
  });
});
