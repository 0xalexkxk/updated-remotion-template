import React from "react";
import { Img, staticFile } from "remotion";
import { C, FONT_UI } from "../vibe-screen/theme";

/** One open-position row, matching the Vibe desktop Positions panel:
 *  Position | Size | Margin | Open | Last | Liq | Unrealized P&L | TP/SL | Nuke All
 *  Last Price and P&L are LIVE (driven by the engine price). */
export interface PositionData {
  pair: string;        // e.g. "BUTTCOIN/USDC"
  coinIcon?: string | null;
  side: "long" | "short";
  leverage: number;    // 20
  sizeTokens: number;  // 4616.7817
  sizeUsd: number;     // 99.01
  marginUsd: number;   // 5.00
  openPrice: number;   // 0.021560
  lastPrice: number;   // LIVE
  liqPrice: number;    // 0.021124
  pnlUsd: number;      // LIVE
  pnlPct: number;      // LIVE
}

// Column left-edges (px) inside the panel's own space (width ~1514). Tuned so
// all 8 columns + the Nuke All button fit without overlap.
const COL = {
  position: 20,
  size: 300,
  margin: 500,
  open: 640,
  last: 810,
  liq: 980,
  pnl: 1170,
  tpsl: 1350,
};
const NUKE_W = 150;

const fmtPrice = (v: number) => {
  // sub-dollar → 6 decimals (like $0.021560); else thousands with 2 decimals.
  if (v < 1) return `$${v.toFixed(6)}`;
  if (v < 1000) return `$${v.toFixed(4)}`;
  return `$${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};
const fmtNum = (v: number, dp = 4) =>
  v.toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp });

const HeadCell: React.FC<{ x: number; children: React.ReactNode }> = ({ x, children }) => (
  <span style={{ position: "absolute", left: x, whiteSpace: "nowrap", color: C.textMute, fontFamily: FONT_UI, fontSize: 19, fontWeight: 500 }}>
    {children}
  </span>
);
const Cell: React.FC<{ x: number; children: React.ReactNode; color?: string; bold?: boolean }> = ({
  x,
  children,
  color = C.text,
  bold,
}) => (
  <span style={{ position: "absolute", left: x, whiteSpace: "nowrap", color, fontFamily: FONT_UI, fontSize: 24, fontWeight: bold ? 700 : 500, fontVariantNumeric: "tabular-nums" }}>
    {children}
  </span>
);

/** Overlay covering the positions-panel interior (below the baked tabs).
 *  `box` is the region rect in composition px. */
export const DesktopPositions: React.FC<{
  box: { left: number; top: number; width: number; height: number };
  pos: PositionData;
}> = ({ box, pos }) => {
  const profit = pos.pnlUsd >= 0;
  const pnlColor = profit ? C.blue : C.pink;
  const sideColor = pos.side === "long" ? C.blue : C.pink;

  return (
    <div style={{ position: "absolute", ...box, background: C.bg, fontFamily: FONT_UI }}>
      {/* column headers */}
      <div style={{ position: "absolute", left: 0, top: 14, height: 30, width: "100%" }}>
        <HeadCell x={COL.position}>Position</HeadCell>
        <HeadCell x={COL.size}>Position Size</HeadCell>
        <HeadCell x={COL.margin}>Margin</HeadCell>
        <HeadCell x={COL.open}>Open Price</HeadCell>
        <HeadCell x={COL.last}>Last Price</HeadCell>
        <HeadCell x={COL.liq}>Liquidation Price</HeadCell>
        <HeadCell x={COL.pnl}>Unrealized P&amp;L</HeadCell>
        <HeadCell x={COL.tpsl}>TP/SL</HeadCell>
      </div>

      {/* Nuke All button (top-right) */}
      <div style={{ position: "absolute", right: 16, top: 2, background: C.panel2, border: `1px solid ${C.panelLine}`, borderRadius: 11, padding: "9px 16px", color: C.text, fontSize: 21, fontWeight: 600, display: "flex", alignItems: "center", gap: 8 }}>
        ⚡ Nuke All
      </div>

      {/* position row */}
      <div style={{ position: "absolute", left: 0, top: 70, height: 92, width: "100%", background: C.panel, borderRadius: 14, border: `1px solid ${C.panelLine}` }}>
        {/* Position: icon + pair + side/leverage */}
        <div style={{ position: "absolute", left: COL.position, top: 18, display: "flex", alignItems: "center", gap: 14 }}>
          {pos.coinIcon ? (
            <Img src={staticFile(pos.coinIcon)} style={{ width: 44, height: 44, borderRadius: 22, objectFit: "cover" }} />
          ) : (
            <div style={{ width: 44, height: 44, borderRadius: 22, background: "#E8A33D" }} />
          )}
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ color: C.text, fontSize: 26, fontWeight: 700 }}>{pos.pair}</span>
            <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ color: sideColor, fontSize: 22 }}>{pos.side === "long" ? "↗" : "↘"}</span>
              <span style={{ background: C.blue, color: C.text, fontSize: 20, fontWeight: 700, padding: "2px 9px", borderRadius: 6 }}>{pos.leverage}x</span>
              <span style={{ color: C.textFaint, fontSize: 20 }}>7249</span>
            </span>
          </div>
        </div>

        {/* Size */}
        <div style={{ position: "absolute", left: COL.size, top: 22, display: "flex", flexDirection: "column", gap: 6 }}>
          <span style={{ color: C.text, fontSize: 24, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{fmtNum(pos.sizeTokens, pos.sizeTokens >= 1000 ? 2 : 4)} {pos.pair.split("/")[0]}</span>
          <span style={{ color: C.textMute, fontSize: 23, fontVariantNumeric: "tabular-nums" }}>${pos.sizeUsd.toFixed(2)}</span>
        </div>

        {/* Margin */}
        <div style={{ position: "absolute", left: COL.margin, top: 22, display: "flex", flexDirection: "column", gap: 6 }}>
          <span style={{ color: C.text, fontSize: 25, fontWeight: 600 }}>${pos.marginUsd.toFixed(2)}</span>
          <span style={{ color: C.textMute, fontSize: 23 }}>Isolated</span>
        </div>

        <Cell x={COL.open} color={C.text} bold>{fmtPrice(pos.openPrice)}</Cell>
        <Cell x={COL.last} color={C.text} bold>{fmtPrice(pos.lastPrice)}</Cell>
        <Cell x={COL.liq} color={C.text} bold>{fmtPrice(pos.liqPrice)}</Cell>

        {/* PnL (live) */}
        <div style={{ position: "absolute", left: COL.pnl, top: 22, display: "flex", flexDirection: "column", gap: 6 }}>
          <span style={{ color: pnlColor, fontSize: 25, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
            {profit ? "+" : "-"}${Math.abs(pos.pnlUsd).toFixed(4)}
          </span>
          <span style={{ color: pnlColor, fontSize: 23, fontVariantNumeric: "tabular-nums" }}>
            ({profit ? "+" : ""}{pos.pnlPct.toFixed(2)}%)
          </span>
        </div>

        {/* TP/SL mini-marks */}
        <div style={{ position: "absolute", left: COL.tpsl, top: 30, display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ width: 34, height: 3, background: C.blue, borderRadius: 2 }} />
          <div style={{ width: 34, height: 3, background: C.pink, borderRadius: 2 }} />
        </div>
        <div style={{ position: "absolute", left: COL.tpsl + 56, top: 26, width: 40, height: 40, borderRadius: 10, background: C.panel2, display: "flex", alignItems: "center", justifyContent: "center", color: C.textMute, fontSize: 22 }}>⚙</div>

        {/* row actions */}
        <div style={{ position: "absolute", right: 24, top: 28, display: "flex", alignItems: "center", gap: 18, color: C.textMute, fontSize: 24 }}>
          <span>ⓘ</span>
          <span>✕</span>
          <span>⚡</span>
        </div>
      </div>
    </div>
  );
};
