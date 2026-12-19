import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { about, experiences, projects, research, site, socialLinks } from "@/content";
import { parseForbiddenTerms, scanTextForForbiddenTerms } from "@/lib/forbidden-scan";
import { validatePortfolioLinks } from "@/lib/link-check";
import { scanBuildOutputForPrivacy, scanTextForPhoneLeaks } from "@/lib/privacy-scan";

describe("privacy scan", () => {
  it("flags literal phone numbers, formatted variants and tel: links", () => {
    expect(scanTextForPhoneLeaks('<a href="tel:+919876543210">Call</a>')).not.toEqual([]);
    expect(scanTextForPhoneLeaks("Call 98765-43210 today", "+91 98765 43210")).not.toEqual([]);
    expect(
      scanTextForPhoneLeaks('{"@type":"Person","name":"Vaibhav Sahu"}', "+91 98765 43210"),
    ).toEqual([]);
  });

  it("scans server build output and client chunks for literal leaks", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "privacy-scan-"));
    try {
      const serverPage = path.join(tmp, "server", "app", "contact.html");
      const clientChunk = path.join(tmp, "static", "chunks", "app.js");
      fs.mkdirSync(path.dirname(serverPage), { recursive: true });
      fs.mkdirSync(path.dirname(clientChunk), { recursive: true });

      fs.writeFileSync(serverPage, "<html><body><h1>Contact</h1></body></html>");
      fs.writeFileSync(clientChunk, "const codes = [1, 2, 3];");
      expect(scanBuildOutputForPrivacy(tmp, "+91 98765 43210")).toEqual([]);

      fs.writeFileSync(serverPage, "<html><body>+91 98765 43210</body></html>");
      expect(scanBuildOutputForPrivacy(tmp, "+91 98765 43210")).toHaveLength(2);

      fs.writeFileSync(clientChunk, 'const phone = "98765-43210";');
      expect(scanBuildOutputForPrivacy(tmp, "+91 98765 43210")).toHaveLength(3);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});

describe("forbidden terms scan", () => {
  it("parses comma/newline lists and detects matches case-insensitively", () => {
    const terms = parseForbiddenTerms("SecretOrg,\nInternalTool\n");
    expect(terms).toEqual(["SecretOrg", "InternalTool"]);
    expect(scanTextForForbiddenTerms("Worked at secretorg previously", terms)).toEqual([0]);
    expect(scanTextForForbiddenTerms("Clean contribution description", terms)).toEqual([]);
  });
});

describe("portfolio link validator", () => {
  it("passes current content configuration", () => {
    expect(
      validatePortfolioLinks({
        site,
        about,
        projects,
        experiences,
        research,
        socials: socialLinks,
      }),
    ).toEqual([]);
  });

  it("reports missing public assets referenced by projects", () => {
    const brokenProject = {
      ...projects[0]!,
      media: { cover: { src: "/images/does-not-exist.png", alt: "Missing cover" } },
    };
    const errors = validatePortfolioLinks({
      site,
      about,
      projects: [brokenProject],
      experiences,
      research,
      socials: socialLinks,
    });
    expect(errors.some((e) => e.includes("missing public asset"))).toBe(true);
  });
});
