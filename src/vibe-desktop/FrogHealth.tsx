import React from "react";
import { Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../vibe-screen/theme";

/**
 * The top-left frog mascot + health bar are part of the static baseplate, so
 * this overlay re-creates that exact spot and gives it a subtle life: the frog
 * does a gentle idle bob + breathe, and the pink health bar has a soft glow
 * pulse. Coordinates are in composition px (baseplate drawn 1:1 at 2048 wide).
 */

const FROG = "vibe-desktop/frog.png";
// Frog crop position (matches where it sits in the baseplate).
const FROG_BOX = { left: 70, top: 12, width: 58, height: 52 };
// Cover rect (kills the baked frog so the bobbing overlay never double-exposes).
const COVER = { left: 64, top: 4, width: 70, height: 64 };
// Health bar glow region.
const BAR = { left: 148, top: 31, width: 186, height: 11 };

export const FrogHealth: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Idle: gentle vertical bob (~1.7s) + tiny breathe scale + micro tilt.
  const bob = Math.sin((2 * Math.PI * t) / 1.7) * 2.4;
  const breathe = 1 + Math.sin((2 * Math.PI * t) / 2.3) * 0.02;
  const tilt = Math.sin((2 * Math.PI * t) / 3.1) * 1.2;

  // Health bar glow pulse (~1.4s).
  const glow = 0.35 + 0.3 * (0.5 + 0.5 * Math.sin((2 * Math.PI * t) / 1.4));

  return (
    <>
      {/* cover the baked frog */}
      <div style={{ position: "absolute", ...COVER, background: C.bg }} />

      {/* animated frog */}
      <Img
        src={staticFile(FROG)}
        style={{
          position: "absolute",
          left: FROG_BOX.left,
          top: FROG_BOX.top,
          width: FROG_BOX.width,
          height: FROG_BOX.height,
          transform: `translateY(${bob}px) scale(${breathe}) rotate(${tilt}deg)`,
          transformOrigin: "center 80%",
        }}
      />

      {/* soft glow pulse over the health bar */}
      <div
        style={{
          position: "absolute",
          left: BAR.left,
          top: BAR.top,
          width: BAR.width,
          height: BAR.height,
          borderRadius: BAR.height,
          boxShadow: `0 0 ${10 + glow * 14}px ${2 + glow * 3}px ${C.pink}`,
          opacity: glow,
          pointerEvents: "none",
        }}
      />
    </>
  );
};
