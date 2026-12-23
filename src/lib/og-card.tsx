import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

type Card = {
  /** Small line at the top, after the accent dot. */
  eyebrow: string;
  /** The big line. */
  title: string;
  /** Optional second big line, in the accent colour and indented, like the hero name. */
  accent?: string;
  /** One sentence under the title. */
  sub: string;
  /** Small line at the bottom right. */
  footer?: string;
};

// The image renderer reads TTF, not the site's woff2 files, so static copies live in fonts/og.
const font = (file: string) => readFile(join(process.cwd(), "src/app/fonts/og", file));

/** A social preview card in the site's colours and fonts. */
export async function ogCard({ eyebrow, title, accent, sub, footer }: Card) {
  const [display, body] = await Promise.all([font("Manrope-SemiBold.ttf"), font("DMSans-Regular.ttf")]);
  const big = accent ? 132 : title.length > 18 ? 96 : 120;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#1E2124",
          color: "#E9ECEA",
          fontFamily: "DM Sans",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 28, color: "#A7AFB6" }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, background: "#F2994A" }} />
          {eyebrow}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontFamily: "Manrope",
            fontSize: big,
            lineHeight: 0.95,
            letterSpacing: "-0.035em",
          }}
        >
          <span>{title}</span>
          {accent && <span style={{ color: "#F2994A", paddingLeft: big * 0.5 }}>{accent}</span>}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 48 }}>
          <div style={{ fontSize: 30, lineHeight: 1.35, color: "#A7AFB6", maxWidth: 860 }}>{sub}</div>
          {footer && <div style={{ fontSize: 22, color: "#6F767D", whiteSpace: "nowrap" }}>{footer}</div>}
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Manrope", data: display, weight: 600, style: "normal" },
        { name: "DM Sans", data: body, weight: 400, style: "normal" },
      ],
    },
  );
}
