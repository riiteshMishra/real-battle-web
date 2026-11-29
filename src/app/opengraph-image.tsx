import { ImageResponse } from "next/og";

export const alt =
  "Real Battle — competitive Free Fire tournaments for Indian players";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

const OgImage = () => {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#FFFFFF",
          padding: "72px",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "-200px",
            left: "-80px",
            width: "640px",
            height: "640px",
            borderRadius: "9999px",
            background:
              "radial-gradient(circle, rgba(179,217,255,0.65) 0%, rgba(179,217,255,0) 70%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "-220px",
            right: "-60px",
            width: "620px",
            height: "620px",
            borderRadius: "9999px",
            background:
              "radial-gradient(circle, rgba(255,201,40,0.42) 0%, rgba(255,201,40,0) 70%)",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "16px",
              background: "#FFC928",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#0B1B2B",
              fontSize: "24px",
              fontWeight: 700,
            }}
          >
            RB
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span
              style={{
                color: "#0B1B2B",
                fontSize: "26px",
                fontWeight: 700,
                letterSpacing: "0.02em",
              }}
            >
              REAL BATTLE
            </span>
            <span
              style={{
                color: "#607D8B",
                fontSize: "12px",
                letterSpacing: "0.32em",
                marginTop: "4px",
              }}
            >
              COMPETITIVE ARENA
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <span
            style={{
              color: "#A16207",
              fontSize: "16px",
              fontWeight: 700,
              letterSpacing: "0.3em",
            }}
          >
            FREE FIRE · INDIA
          </span>

          <span
            style={{
              color: "#0B1B2B",
              fontSize: "84px",
              fontWeight: 700,
              letterSpacing: "-0.04em",
              lineHeight: 1.02,
              marginTop: "18px",
            }}
          >
            Play. Compete.
          </span>

          <span
            style={{
              color: "#A16207",
              fontSize: "84px",
              fontWeight: 700,
              letterSpacing: "-0.04em",
              lineHeight: 1.02,
            }}
          >
            Win.
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "28px",
            color: "#607D8B",
            fontSize: "18px",
            borderTop: "1px solid #DCE3EA",
            paddingTop: "28px",
          }}
        >
          <span>Solo</span>
          <span style={{ color: "#C9D4DE" }}>·</span>
          <span>Squad</span>
          <span style={{ color: "#C9D4DE" }}>·</span>
          <span>Clash Squad 4v4</span>
          <span style={{ color: "#C9D4DE" }}>·</span>
          <span>Free-entry scrims</span>
          <span style={{ marginLeft: "auto", color: "#1F7A5C" }}>
            realbattle.in
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
};

export default OgImage;
