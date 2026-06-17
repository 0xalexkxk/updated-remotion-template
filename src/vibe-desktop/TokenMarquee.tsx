import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT_UI } from "../vibe-screen/theme";

/**
 * The top token ticker strip scrolls left at ~30 px/sec on the live site
 * (measured via the rAF marquee's translateX). The baseplate's strip is static,
 * so we cover it and render our own scrolling row at the real speed.
 *
 * For a ~15s clip at 30px/s the row only travels ~450px, so no loop seam is
 * needed — we just render the full token set (well wider than the viewport).
 */

const SPEED = 30; // px/sec, measured from the live marquee

// Strip band in composition px (over the baked token strip).
const BAND = { left: 92, top: 66, width: 1388, height: 30 };

// Tokens scraped from the live strip (rank, name, age).
const TOKENS: { rank: number; name: string; age: string }[] = [
  { rank: 1, name: "RIVERBOAT", age: "1d 8h" },
  { rank: 2, name: "TROLL", age: "1d 17h" },
  { rank: 3, name: "AIRCOIN", age: "1d 17h" },
  { rank: 4, name: "SPETTRO", age: "2d" },
  { rank: 5, name: "BEAT", age: "5d 14h" },
  { rank: 6, name: "BIRD", age: "5d 16h" },
  { rank: 7, name: "ASTEROID", age: "5d 16h" },
  { rank: 8, name: "METHEREUM", age: "5d 23h" },
  { rank: 9, name: "SYM", age: "5d 23h" },
  { rank: 10, name: "英伟达", age: "6d 13h" },
  { rank: 11, name: "PIPPIN", age: "6d 17h" },
  { rank: 12, name: "URANUS", age: "7d 19h" },
  { rank: 13, name: "JOTCHUA", age: "7d 19h" },
  { rank: 14, name: "DOGIUS", age: "7d 19h" },
  { rank: 15, name: "LOA", age: "7d 21h" },
  { rank: 16, name: "BACKROOMS", age: "7d 21h" },
  { rank: 17, name: "NO", age: "7d 22h" },
  { rank: 18, name: "LIT", age: "8d 9h" },
];

// Deterministic per-token coin tint (blue↔pink mix) for the little icon dot.
const dot = (i: number) => {
  const a = "#188AFD";
  const b = "#FB88FF";
  return i % 2 === 0 ? `linear-gradient(135deg, ${a}, ${b})` : `linear-gradient(135deg, ${b}, ${a})`;
};

export const TokenMarquee: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const x = -SPEED * (frame / fps); // scroll left at the real speed

  return (
    <div style={{ position: "absolute", ...BAND, overflow: "hidden", background: C.bg }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          height: BAND.height,
          display: "flex",
          alignItems: "center",
          gap: 26,
          transform: `translateX(${x}px)`,
          whiteSpace: "nowrap",
        }}
      >
        {TOKENS.map((tk, i) => (
          <div key={tk.rank} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ color: C.textMute, fontFamily: FONT_UI, fontSize: 15, fontWeight: 600 }}>
              #{tk.rank}
            </span>
            <div style={{ width: 18, height: 18, borderRadius: 9, background: dot(i), flexShrink: 0 }} />
            <span style={{ color: C.text, fontFamily: FONT_UI, fontSize: 15, fontWeight: 700 }}>
              {tk.name}
            </span>
            <span style={{ color: C.textMute, fontFamily: FONT_UI, fontSize: 14, fontWeight: 500 }}>
              {tk.age}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
