import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/content";
import { resolveSiteUrl } from "@/lib/site-url";

export const alt = `${site.siteName} — ${site.designation}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const sansSemiBoldPromise = readFile(
  join(
    /* turbopackIgnore: true */ process.cwd(),
    "node_modules/geist/dist/fonts/geist-sans/Geist-SemiBold.ttf",
  ),
);
const sansRegularPromise = readFile(
  join(
    /* turbopackIgnore: true */ process.cwd(),
    "node_modules/geist/dist/fonts/geist-sans/Geist-Regular.ttf",
  ),
);
const monoMediumPromise = readFile(
  join(
    /* turbopackIgnore: true */ process.cwd(),
    "node_modules/geist/dist/fonts/geist-mono/GeistMono-Medium.ttf",
  ),
);

/**
 * Default Open Graph / X share image (1200x630, spec 18).
 * Satori (`next/og`) renders inline styles without CSS custom properties, so colors mirror
 * `src/styles/tokens.css` directly.
 */
export default async function OpenGraphImage() {
  const [sansSemiBold, sansRegular, monoMedium] = await Promise.all([
    sansSemiBoldPromise,
    sansRegularPromise,
    monoMediumPromise,
  ]);
  const host = resolveSiteUrl().host;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "64px 72px",
        backgroundColor: "#07090b",
        backgroundImage:
          "radial-gradient(circle at 82% 18%, rgba(16, 185, 129, 0.16), transparent 55%)",
        color: "#ecf1f0",
        fontFamily: "Geist",
        border: "1px solid #1e272d",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontFamily: "Geist Mono",
          fontSize: 20,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: "#10b981",
        }}
      >
        <span>{"// portfolio"}</span>
        <span style={{ color: "#7b8889" }}>{host}</span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
        <div
          style={{
            fontSize: 74,
            fontWeight: 600,
            lineHeight: 1.05,
            letterSpacing: "-0.03em",
            color: "#ecf1f0",
          }}
        >
          {site.siteName}
        </div>
        <div
          style={{
            fontSize: 34,
            fontWeight: 400,
            lineHeight: 1.3,
            color: "#a3b0b0",
          }}
        >
          {site.designation}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: "1px solid #1e272d",
          paddingTop: "24px",
          fontSize: 22,
          color: "#a3b0b0",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span
            style={{
              width: "12px",
              height: "12px",
              borderRadius: "9999px",
              backgroundColor: "#10b981",
            }}
          />
          <span>{site.availabilityText}</span>
        </div>
        <span style={{ fontFamily: "Geist Mono", fontSize: 18, color: "#7b8889" }}>
          APIs · Systems · Security
        </span>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Geist", data: sansRegular, style: "normal", weight: 400 },
        { name: "Geist", data: sansSemiBold, style: "normal", weight: 600 },
        { name: "Geist Mono", data: monoMedium, style: "normal", weight: 500 },
      ],
    },
  );
}
