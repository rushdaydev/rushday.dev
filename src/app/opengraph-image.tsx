import { ImageResponse } from "next/og";
import { buildOpenGraphModel } from "@/lib/cms/quickWins";
import { getPublicSiteSettings } from "@/lib/content-repository";
import { siteUrl } from "@/lib/site";

export const alt = "Rusydi Ahmad Azwari — Web & Creative Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const settings = await getPublicSiteSettings();
  const og = buildOpenGraphModel(settings, siteUrl);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "56px 64px",
        color: "#f5f5f5",
        backgroundColor: "#111111",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: 17,
          letterSpacing: "0.16em",
          color: "#b3b3b3",
        }}
      >
        <span>{og.name}</span>
        <span>{og.roleLabel}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div
          style={{
            display: "flex",
            fontSize: 88,
            lineHeight: 0.98,
            fontWeight: 700,
            letterSpacing: "-0.06em",
          }}
        >
          {og.headlineTop}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 88,
            lineHeight: 0.98,
            fontWeight: 700,
            letterSpacing: "-0.06em",
            color: "#fa5d29",
          }}
        >
          {og.headlineAccent}
        </div>
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderTop: "1px solid #555555",
          paddingTop: 18,
          fontSize: 17,
          letterSpacing: "0.1em",
          color: "#b3b3b3",
        }}
      >
        <span>{og.hostLabel}</span>
        <span>{og.factsLine}</span>
      </div>
    </div>,
    size,
  );
}
