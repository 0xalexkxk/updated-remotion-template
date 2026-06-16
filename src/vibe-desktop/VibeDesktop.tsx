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
import { C, FONT_READY, FPS } from "../vibe-screen/theme";
import { VibeChart } from "../vibe-screen/VibeChart";
import { DesktopPositions, type PositionData } from "./DesktopPositions";

const data = rawData as ChartData;
export const { DURATION } = playbackWindow(data, FPS);

// Open position config (hero of the Positions panel). Live Last Price + PnL are
// derived from the engine price; entry/size/liq are computed once at clip start.
const POS = { side: "long" as const, leverage: 20, marginUsd: 5 };
// Positions-panel interior box (covers the live "Connect wallet to view
// positions" empty state). Width kept clear of the right "Connect wallet" card.
const POS_BOX = { left: 20, top: 748, width: 1500, height: 290 };

// Native source size of the JUP reference (1:1 coordinate mapping with the
// manifest, so every asset box maps directly with no scaling math).
export const DW = 2048;
export const DH = 1072;

// Baseplate = the LIVE Vibe desktop app captured at 2048×1073 (retina 2x),
// so the chrome carries the real font, colors, header stats, and layout.
const REF = "vibe-desktop/live-baseplate@2x.png";

// Live chart candle area = the real chart canvas box minus the right price
// axis (scraped chartCanvas [73,212,1466,456]; axis ≈ last 100px).
const PLOT = { left: 76, top: 214, width: 1356, height: 448 };

export const VibeDesktop: React.FC = () => {
  const frame = useCurrentFrame();
  const [handle] = React.useState(() => delayRender("inter-font"));
  React.useEffect(() => {
    FONT_READY().then(() => continueRender(handle));
  }, [handle]);

  const timeline = useMemo(
    () => buildTimeline(data, { totalFrames: DURATION, fps: FPS }),
    [],
  );
  const view = timeline[Math.min(frame, timeline.length - 1)];

  // Live position: entry/size/liq fixed at clip start; last/PnL track the price.
  const entry = timeline[0].liveMcap;
  const last = view.liveMcap;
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
          showLiveLine={false}
          volFrac={0.18}
          topInset={6}
        />
      </div>

      {/* Live open position over the (otherwise empty) positions panel.
          The baked header price ($0.003937) stays — chart + position run in the
          same band so it reads coherently. */}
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
