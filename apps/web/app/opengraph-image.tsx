import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { en } from "@/lib/i18n/en";

// Link previews are fetched by crawlers without a locale cookie, so the image uses the default (English) copy.
export const alt = en.meta.ogAlt;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const fontDir = join(process.cwd(), "node_modules/@fontsource");

export default async function Image() {
  const [display, body] = await Promise.all([
    readFile(join(fontDir, "mulish/files/mulish-latin-800-normal.woff")),
    readFile(join(fontDir, "mulish/files/mulish-latin-400-normal.woff")),
  ]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 96px",
          background: "linear-gradient(160deg, #56649f 0%, #8c84b6 55%, #d6a3b2 100%)",
          color: "#ffffff",
          fontFamily: "Mulish",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <svg width="112" height="112" viewBox="0 0 28 28">
            <path d="M6 3h12l5 5v17H6z" fill="#ffffff" stroke="#ffffff" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M18 3v5h5" fill="none" stroke="#25272c" strokeWidth="1.6" strokeLinejoin="round" />
            <rect x="9" y="12" width="11" height="4" rx="1" fill="#ffe14d" transform="rotate(-4 14 14)" />
            <path d="M9.5 20.5h7" stroke="#25272c" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <div style={{ fontFamily: "Mulish", fontSize: 104, fontWeight: 800, letterSpacing: -2 }}>
            MatchFlow AI
          </div>
        </div>
        <div style={{ marginTop: 40, fontSize: 44, lineHeight: 1.3, maxWidth: 960, color: "rgba(255, 255, 255, 0.92)" }}>
          {en.meta.ogTagline}
        </div>
        <div style={{ display: "flex", marginTop: 48, gap: 16 }}>
          {en.meta.ogChips.map((chip, i) => (
            <div
              key={chip}
              style={{ background: i === 0 ? "#ffe14d" : "rgba(24, 25, 29, 0.55)", color: i === 0 ? "#1c1e23" : "#ffffff", padding: "8px 22px", fontSize: 30, borderRadius: 14 }}
            >
              {chip}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Mulish", data: display, weight: 800, style: "normal" },
        { name: "Mulish", data: body, weight: 400, style: "normal" },
      ],
    },
  );
}
