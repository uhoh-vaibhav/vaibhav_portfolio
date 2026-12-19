import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { publicFileExists } from "@/lib/resume";

describe("publicFileExists", () => {
  let dir: string;

  beforeAll(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "portfolio-public-"));
    fs.mkdirSync(path.join(dir, "resume"));
    fs.writeFileSync(path.join(dir, "resume", "cv.pdf"), "pdf");
    fs.writeFileSync(path.join(os.tmpdir(), "outside-secret.txt"), "secret");
  });

  afterAll(() => {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(path.join(os.tmpdir(), "outside-secret.txt"), { force: true });
  });

  it("is true only when the file exists", () => {
    expect(publicFileExists("/resume/cv.pdf", dir)).toBe(true);
    expect(publicFileExists("/resume/missing.pdf", dir)).toBe(false);
  });

  it("is false for directories", () => {
    expect(publicFileExists("/resume", dir)).toBe(false);
  });

  it("refuses path traversal outside the public directory", () => {
    expect(publicFileExists("/../outside-secret.txt", dir)).toBe(false);
    expect(publicFileExists("/resume/../../outside-secret.txt", dir)).toBe(false);
  });
});
