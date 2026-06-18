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
import { DesktopTopBar } from "./DesktopTopBar";
import { DesktopTradePanel } from "./DesktopTradePanel";
import { FrogHealth } from "./FrogHealth";
import { TokenMarquee } from "./TokenMarquee";

const data = rawData as ChartData;
export const { DURATION } = playbackWindow(data, FPS);

// Open position config (hero of the Positions panel). Live Last Price + PnL are
// derived from the engine price; entry/size/liq are computed once at clip start.
// 20x long on a sizeable margin. With the gentle ~3% scenario the token barely
// moves, but 20x turns it into a big % gain on a thousands-of-dollars position —
// the whole point of the clip.
const POS = { side: "long" as const, leverage: 20, marginUsd: 5000 };
// Positions-panel interior box (covers the live "Connect wallet to view
// positions" empty state). Width kept clear of the right "Connect wallet" card.
const POS_BOX = { left: 14, top: 748, width: 1641, height: 290 };

// Native source size of the JUP reference (1:1 coordinate mapping with the
// manifest, so every asset box maps directly with no scaling math).
export const DW = 2048;
export const DH = 1072;

// Baseplate = the LIVE Vibe desktop app captured at 2048×1073 (retina 2x),
// so the chrome carries the real font, colors, header stats, and layout.
const REF = "vibe-desktop/live-baseplate@2x.png";

// The token's profile picture — single source of truth so it matches the token
// shown in the chrome. Currently the JOTCHUA puppy (cropped retina from the
// baseplate header so the Positions-row icon is identical to the header token).
// To re-skin for a new token: drop the new picture here and it flows to the
// Positions row (and overlay it on the header slot to land on "both").
const TOKEN_AVATAR = "vibe-desktop/token-avatar.png";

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
  // Use the HELD mcap (view.mcap) — the engine samples/holds it every 0.4s so
  // the header price + PnL tick like a real tape (slow), instead of the raw
  // per-frame liveMcap which slides every frame and reads as "too fast".
  const entry = timeline[0].mcap;
  const last = view.mcap;
  // Direction over ~0.6s of held samples so the colour/chevron don't flicker.
  const lookback = timeline[Math.max(0, frame - 36)].mcap;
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
    coinIcon: TOKEN_AVATAR,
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
          x359,y130,w96,h27). It sits on the market-header card, whose bg is
          #19203F (C.panel2), so the cover blends seamlessly (NOT the app bg,
          which read as a black box). Pink + chevrons-down when falling, blue +
          chevrons-up when rising — the real site's double-chevron, not a
          triangle. */}
      <div
        style={{
          position: "absolute",
          left: 357,
          top: 125,
          width: 150,
          height: 36,
          background: C.panel2,
          display: "flex",
          alignItems: "center",
          gap: 6,
        }}
      >
        <span
          style={{
            color: dirUp ? C.blue : C.pink,
            fontFamily: FONT_UI,
            fontSize: 20,
            fontWeight: 700,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          ${last < 1 ? last.toFixed(6) : last.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
        <svg width={19} height={19} viewBox="0 0 24 24" fill="none" stroke={dirUp ? C.blue : C.pink} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" style={{ display: "block" }}>
          {dirUp ? (
            <>
              <path d="m17 11-5-5-5 5" />
              <path d="m17 18-5-5-5 5" />
            </>
          ) : (
            <>
              <path d="m7 6 5 5 5-5" />
              <path d="m7 13 5 5 5-5" />
            </>
          )}
        </svg>
      </div>

      {/* TradingView attribution logo — drawn as a clean WHITE mark (no
          background) at the chart's bottom-left corner, matching the live site
          (scraped: chart bottom-left ≈ x73,y668; logo ≈ 42×27 just inside it).
          The old PNG asset had a baked checkerboard/sticker background. */}
      <svg
        viewBox="0 0 37 24"
        width={42}
        height={27}
        fill="#FFFFFF"
        style={{ position: "absolute", left: 76, top: 636 }}
      >
        <path d="M14 22H7V11H0V4h14z" />
        <circle cx="22" cy="7" r="4" />
        <path d="M28.5 22h-7L30 4h7z" />
      </svg>

      {/* Token ticker strip scrolling left at the real ~30px/s. */}
      <TokenMarquee />

      {/* Idle-animated frog mascot + health-bar glow (top-left). */}
      <FrogHealth />

      {/* Live open position over the (otherwise empty) positions panel. */}
      <DesktopPositions box={POS_BOX} pos={pos} />

      {/* Connected trading panel — covers the baked "Connect wallet" card on the
          right so the whole screen reads as a connected, funded wallet. */}
      <DesktopTradePanel
        box={{ left: 1683, top: 384, width: 351 }}
        symbol={data.token.symbol}
        avatar={TOKEN_AVATAR}
        price={last}
        balance={POS.marginUsd}
        pnlUsd={pnlUsd}
      />

      {/* Leverage → x20 (covers the baked x10 slider) so it matches the open
          20x position: red label + gradient track maxed to the right. */}
      <div style={{ position: "absolute", left: 1680, top: 265, width: 355, height: 46, borderRadius: 12, background: C.panelLine, display: "flex", alignItems: "center", paddingLeft: 15, paddingRight: 16, gap: 13, fontFamily: FONT_UI }}>
        <span style={{ color: "#F0334A", fontSize: 18, fontWeight: 800 }}>x20</span>
        <div style={{ flex: 1, position: "relative", height: 16, display: "flex", alignItems: "center" }}>
          <div style={{ position: "absolute", left: 0, right: 0, height: 6, borderRadius: 3, background: "linear-gradient(90deg, #188AFD 0%, #FB88FF 55%, #F0334A 100%)" }} />
          <div style={{ position: "absolute", right: 0, width: 16, height: 16, borderRadius: 8, background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,0.4)" }} />
        </div>
      </div>

      {/* Connected top-bar cluster — Deposit + wallet chip + tools + profile,
          covering the baked disconnected "Connect" cluster. */}
      <DesktopTopBar />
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
