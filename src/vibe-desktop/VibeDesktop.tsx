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

const data = rawData as ChartData;
export const { DURATION } = playbackWindow(data, FPS);

// Open position config (hero of the Positions panel). Live Last Price + PnL are
// derived from the engine price; entry/size/liq are computed once at clip start.
const POS = { side: "long" as const, leverage: 20, marginUsd: 5 };
// Positions-panel interior box (covers the baked "No open positions" mascot).
const POS_BOX = { left: 86, top: 752, width: 1514, height: 296 };

// Native source size of the JUP reference (1:1 coordinate mapping with the
// manifest, so every asset box maps directly with no scaling math).
export const DW = 2048;
export const DH = 1072;

const REF = "vibe-desktop/reference/00_full_reference_screenshot_2048x1073.png";
const GRID = "vibe-desktop/transparent_overlays/chart_grid_clean_approx.png";

// Inner plot rectangle (manifest: chart_plot_inner_candles_volume [88,242,1447,660]).
const PLOT = { left: 88, top: 242, width: 1359, height: 418 };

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

      {/* Live chart over the inner plot: clean grid PNG covers the baked
          candles, our engine-driven candles + volume render on top. */}
      <div style={{ position: "absolute", ...PLOT, overflow: "hidden" }}>
        <Img src={staticFile(GRID)} style={{ position: "absolute", left: 0, top: 0, width: PLOT.width, height: PLOT.height }} />
        <div style={{ position: "absolute", left: 0, top: 0 }}>
          <VibeChart
            view={view}
            width={PLOT.width}
            height={PLOT.height}
            pairLabel=""
            tfLabel=""
            showLabel={false}
            showGrid={false}
            showLiveLine={false}
            volFrac={0.2}
            topInset={6}
          />
        </div>
      </div>

      {/* Live header price — covers the baked JUP price so it ticks with the
          chart. Slot from manifest price_jup_usd_with_arrow [412,124,566,199]. */}
      <div
        style={{
          position: "absolute",
          left: 408,
          top: 140,
          width: 150,
          height: 46,
          background: "#222947",
          display: "flex",
          alignItems: "center",
          gap: 7,
        }}
      >
        <span
          style={{
            color: C.text,
            fontFamily: FONT_UI,
            fontSize: 32,
            fontWeight: 700,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          ${last < 1 ? last.toFixed(4) : last.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
        <span style={{ color: view.liveUp ? C.blue : C.pink, fontSize: 24, fontWeight: 800 }}>
          {view.liveUp ? "⌃" : "⌄"}
        </span>
      </div>

      {/* Live open position over the (otherwise empty) positions panel */}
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
