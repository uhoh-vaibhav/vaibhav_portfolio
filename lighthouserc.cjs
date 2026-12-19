const fs = require("node:fs");

const windowsEdgePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const chromePath =
  process.env.CHROME_PATH ||
  (process.platform === "win32" && fs.existsSync(windowsEdgePath) ? windowsEdgePath : undefined);

module.exports = {
  ci: {
    collect: {
      startServerCommand: "npm run start -- -p 3100",
      startServerReadyPattern: "Ready in",
      startServerReadyTimeout: 30000,
      url: [
        "http://127.0.0.1:3100/",
        "http://127.0.0.1:3100/about",
        "http://127.0.0.1:3100/projects",
        "http://127.0.0.1:3100/contact",
      ],
      numberOfRuns: 1,
      ...(chromePath ? { chromePath } : {}),
      settings: {
        preset: "desktop",
        chromeFlags: "--no-sandbox --headless=new --disable-gpu",
      },
    },
    assert: {
      assertions: {
        "categories:performance": ["error", { minScore: 0.9 }],
        "categories:accessibility": ["error", { minScore: 0.95 }],
        "categories:best-practices": ["error", { minScore: 0.9 }],
        "categories:seo": ["error", { minScore: 0.9 }],
        "largest-contentful-paint": ["error", { maxNumericValue: 2500 }],
        "cumulative-layout-shift": ["error", { maxNumericValue: 0.1 }],
        "total-blocking-time": ["error", { maxNumericValue: 200 }],
      },
    },
    upload: {
      target: "filesystem",
      outputDir: ".lighthouseci",
    },
  },
};
