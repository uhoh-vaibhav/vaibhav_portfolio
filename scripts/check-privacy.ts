import fs from "node:fs";
import path from "node:path";
import { ENCODED_PHONE_CODES } from "../src/components/contact/encoded-phone";
import { decodePhoneCodes } from "../src/lib/phone-codec";
import { scanBuildOutputForPrivacy } from "../src/lib/privacy-scan";

const nextDir = path.join(process.cwd(), ".next");
const serverAppDir = path.join(nextDir, "server", "app");

if (!fs.existsSync(serverAppDir)) {
  console.error("FAIL: Built output (.next/server/app) not found. Run `npm run build` first.");
  process.exit(1);
}

const configuredPhone =
  ENCODED_PHONE_CODES && ENCODED_PHONE_CODES.length > 0
    ? decodePhoneCodes(ENCODED_PHONE_CODES)
    : (process.env.CHECK_PRIVACY_PHONE ?? null);

const findings = scanBuildOutputForPrivacy(nextDir, configuredPhone);

if (findings.length > 0) {
  for (const finding of findings) {
    console.error(`FAIL: Privacy leak (${finding.reason}) in ${finding.file}`);
  }
  process.exit(1);
}

console.log(
  "PASS: Privacy scan verified zero literal phone numbers or tel: leaks in build output.",
);
