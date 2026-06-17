import React, { useMemo } from "react";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  Img,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { buildTimeline, playbackWindow } from "../pumpfun-screen/engine";
import type { ChartData } from "../pumpfun-screen/types";
import rawData from "../pumpfun-screen/data/active.json";
import { C, FONT_READY, FONT_UI, FPS } from "../vibe-screen/theme";
import { VibeChart } from "../vibe-screen/VibeChart";
import { DesktopPositions, type PositionData } from "./DesktopPositions";
import { FrogHealth } from "./FrogHealth";
import { TokenMarquee } from "./TokenMarquee";

const data = rawData as ChartData;
export const { DURATION } = playbackWindow(data, FPS);

// Open position config (hero of the Positions panel). Live Last Price + PnL are
// derived from the engine price; entry/size/liq are computed once at clip start.
const POS = { side: "long" as const, leverage: 20, marginUsd: 5 };
// Positions-panel interior box (covers the live "Connect wallet to view
// positions" empty state). Width kept clear of the right "Connect wallet" card.
const POS_BOX = { left: 14, top: 748, width: 1525, height: 290 };

// Native source size of the JUP reference (1:1 coordinate mapping with the
// manifest, so every asset box maps directly with no scaling math).
export const DW = 2048;
export const DH = 1072;

// Baseplate = the LIVE Vibe desktop app captured at 2048×1073 (retina 2x),
// so the chrome carries the real font, colors, header stats, and layout.
const REF = "vibe-desktop/live-baseplate@2x.png";

// Live chart = the full real chart canvas box [73,212,1466,456] — we cover it
// entirely (navy bg + candles + our own right price axis), so no baked black
// strip or stale price tag shows through.
const PLOT = { left: 73, top: 214, width: 1544, height: 452 };
const CHART_AXIS_W = 132; // right price-axis gutter (covers the baked axis strip to ~x1612)

export const VibeDesktop: React.FC = () => {
  const frame = useCurrentFrame();
  const [handle] = React.useState(() => delayRender("inter-font"));
  React.useEffect(() => {
    FONT_READY().then(() => continueRender(handle));
  }, [handle]);

  const timeline = useMemo(
    () => buildTimeline(data, { totalFrames: DURATION, fps: FPS, stableCamera: true, baseView: 95 }),
    [],
  );
  const view = timeline[Math.min(frame, timeline.length - 1)];

  // Live position: entry/size/liq fixed at clip start; last/PnL track the price.
  const entry = timeline[0].liveMcap;
  const last = view.liveMcap;
  // Smoothed price direction (~0.4s lookback) so the header colour/arrow don't
  // flicker frame-to-frame: up → blue + ▲, down → pink + ▼.
  const lookback = timeline[Math.max(0, frame - 24)].liveMcap;
  const dirUp = last >= lookback;
  const sizeTokens = (POS.marginUsd * POS.leverage) / entry;
  const liqPrice =
    POS.side === "long"
      ? entry * (1 - 0.95 / POS.leverage)
      : entry * (1 + 0.95 / POS.leverage);
  const dir = POS.side === "long" ? 1 : -1;
  const pnlUsd = (last - entry) * sizeTokens * dir;
  const pnlPct = (pnlUsd / POS.marginUsd) * 100;
  const pos: PositionData = {
    pair: `${data.token.symbol}/USDC`,
    coinIcon: data.token.avatar,
    side: POS.side,
    leverage: POS.leverage,
    sizeTokens,
    sizeUsd: sizeTokens * last,
    marginUsd: POS.marginUsd,
    openPrice: entry,
    lastPrice: last,
    liqPrice,
    pnlUsd,
    pnlPct,
  };

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {/* Full reference screenshot as the base plate — perfect chrome, axis,
          header, panels. Only the chart candles are replaced below. */}
      <Img src={staticFile(REF)} style={{ position: "absolute", left: 0, top: 0, width: DW, height: 1073 }} />

      {/* Live chart over the real candle area: paint the app bg to cover the
          baked candles, then render our engine-driven candles + volume with a
          faint grid (matches the live chart's look). */}
      <div style={{ position: "absolute", ...PLOT, overflow: "hidden", background: C.bg }}>
        <VibeChart
          view={view}
          width={PLOT.width}
          height={PLOT.height}
          pairLabel=""
          tfLabel=""
          showLabel={false}
          showGrid
          showLiveLine
          volFrac={0.18}
          topInset={6}
          axisW={CHART_AXIS_W}
        />
      </div>

      {/* Live header price — covers the baked price (slot scraped at
          x359,y130,w96,h27, 18px/700). Header bg = app bg, so the cover is
          seamless. Blue + ▲ when rising, pink + ▼ when falling. */}
      <div
        style={{
          position: "absolute",
          left: 357,
          top: 127,
          width: 134,
          height: 33,
          background: C.bg,
          display: "flex",
          alignItems: "center",
          gap: 5,
        }}
      >
        <span
          style={{
            color: dirUp ? C.blue : C.pink,
            fontFamily: FONT_UI,
            fontSize: 19,
            fontWeight: 700,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          ${last < 1 ? last.toFixed(6) : last.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
        <span style={{ color: dirUp ? C.blue : C.pink, fontSize: 13, lineHeight: 1 }}>
          {dirUp ? "▲" : "▼"}
        </span>
      </div>

      {/* TradingView attribution logo — bottom-left of the chart (the user's
          sticker-style mark; its white outline reads on the dark chart). */}
      <Img
        src={staticFile("vibe-desktop/tv-logo.png")}
        style={{ position: "absolute", left: 70, top: 622, width: 52, height: 52, objectFit: "contain" }}
      />

      {/* Token ticker strip scrolling left at the real ~30px/s. */}
      <TokenMarquee />

      {/* Idle-animated frog mascot + health-bar glow (top-left). */}
      <FrogHealth />

      {/* Live open position over the (otherwise empty) positions panel. */}
      <DesktopPositions box={POS_BOX} pos={pos} />
    </AbsoluteFill>
  );
};

export const vibeDesktopMeta = {
  id: "VibeDesktop",
  component: VibeDesktop,
  durationInFrames: DURATION,
  fps: FPS,
  width: DW,
  height: DH,
};
