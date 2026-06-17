import React from "react";
import { Img, staticFile } from "remotion";
import { C, FONT_UI } from "../vibe-screen/theme";

/** One open-position row, matching the Vibe desktop Positions panel 1:1:
 *  Position | Size | Margin | Open | Last | Liq | Unrealized P&L | TP/SL | Nuke All
 *  Last Price and P&L are LIVE (driven by the engine price). Fonts/columns are
 *  sized to the real site (compact ~14px text), measured from a live screenshot. */
export interface PositionData {
  pair: string;
  coinIcon?: string | null;
  side: "long" | "short";
  leverage: number;
  sizeTokens: number;
  sizeUsd: number;
  marginUsd: number;
  openPrice: number;
  lastPrice: number;
  liqPrice: number;
  pnlUsd: number;
  pnlPct: number;
}

// Column left-edges (px), proportions measured from the real positions row.
const COL = {
  position: 22,
  size: 220,
  margin: 402,
  open: 556,
  last: 730,
  liq: 892,
  pnl: 1046,
  tpsl: 1208,
};

const fmtPrice = (v: number) => {
  if (v < 1) return `$${v.toFixed(6)}`;
  if (v < 1000) return `$${v.toFixed(4)}`;
  return `$${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};
const fmtNum = (v: number, dp = 4) =>
  v.toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp });

const HeadCell: React.FC<{ x: number; children: React.ReactNode }> = ({ x, children }) => (
  <span style={{ position: "absolute", left: x, whiteSpace: "nowrap", color: C.textMute, fontFamily: FONT_UI, fontSize: 14, fontWeight: 500 }}>
    {children}
  </span>
);
const Cell: React.FC<{ x: number; top: number; children: React.ReactNode; color?: string }> = ({
  x,
  top,
  children,
  color = C.text,
}) => (
  <span style={{ position: "absolute", left: x, top, whiteSpace: "nowrap", color, fontFamily: FONT_UI, fontSize: 16, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
    {children}
  </span>
);

export const DesktopPositions: React.FC<{
  box: { left: number; top: number; width: number; height: number };
  pos: PositionData;
}> = ({ box, pos }) => {
  const profit = pos.pnlUsd >= 0;
  const pnlColor = profit ? C.blue : C.pink;
  const sideColor = pos.side === "long" ? C.blue : C.pink;
  const ROW_TOP = 50;
  const ROW_H = 76;
  const cellTop = 30; // single-line cell y INSIDE the row div (≈ vertical center)

  return (
    <div style={{ position: "absolute", ...box, background: C.bg, fontFamily: FONT_UI }}>
      {/* column headers */}
      <div style={{ position: "absolute", left: 0, top: 12, height: 22, width: "100%" }}>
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
      <div style={{ position: "absolute", right: 10, top: 2, background: C.panel2, border: `1px solid ${C.panelLine}`, borderRadius: 9, padding: "7px 12px", color: C.text, fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
        ⚡ Nuke All
      </div>

      {/* position row */}
      <div style={{ position: "absolute", left: 0, top: ROW_TOP, height: ROW_H, width: "100%", background: C.panel, borderRadius: 12, border: `1px solid ${C.panelLine}` }}>
        {/* Position: icon + pair + side/leverage */}
        <div style={{ position: "absolute", left: COL.position, top: 15, display: "flex", alignItems: "center", gap: 10 }}>
          {pos.coinIcon ? (
            <Img src={staticFile(pos.coinIcon)} style={{ width: 34, height: 34, borderRadius: 17, objectFit: "cover" }} />
          ) : (
            <div style={{ width: 34, height: 34, borderRadius: 17, background: "#E8A33D" }} />
          )}
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <span style={{ color: C.text, fontSize: 16, fontWeight: 700 }}>{pos.pair}</span>
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ color: sideColor, fontSize: 14 }}>{pos.side === "long" ? "↗" : "↘"}</span>
              <span style={{ background: C.blueBtn, color: C.text, fontSize: 12, fontWeight: 700, padding: "1px 6px", borderRadius: 5 }}>{pos.leverage}x</span>
              <span style={{ color: C.textFaint, fontSize: 12 }}>7249</span>
            </span>
          </div>
        </div>

        {/* Size */}
        <div style={{ position: "absolute", left: COL.size, top: 18, display: "flex", flexDirection: "column", gap: 5 }}>
          <span style={{ color: C.text, fontSize: 15, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{fmtNum(pos.sizeTokens, pos.sizeTokens >= 1000 ? 2 : 4)} {pos.pair.split("/")[0]}</span>
          <span style={{ color: C.textMute, fontSize: 13, fontVariantNumeric: "tabular-nums" }}>${pos.sizeUsd.toFixed(2)}</span>
        </div>

        {/* Margin */}
        <div style={{ position: "absolute", left: COL.margin, top: 18, display: "flex", flexDirection: "column", gap: 5 }}>
          <span style={{ color: C.text, fontSize: 15, fontWeight: 600 }}>${pos.marginUsd.toFixed(2)}</span>
          <span style={{ color: C.textMute, fontSize: 13 }}>Isolated</span>
        </div>

        <Cell x={COL.open} top={cellTop}>{fmtPrice(pos.openPrice)}</Cell>
        <Cell x={COL.last} top={cellTop}>{fmtPrice(pos.lastPrice)}</Cell>
        <Cell x={COL.liq} top={cellTop}>{fmtPrice(pos.liqPrice)}</Cell>

        {/* PnL (live) */}
        <div style={{ position: "absolute", left: COL.pnl, top: 18, display: "flex", flexDirection: "column", gap: 5 }}>
          <span style={{ color: pnlColor, fontSize: 15, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
            {profit ? "+" : "-"}${Math.abs(pos.pnlUsd).toFixed(4)}
          </span>
          <span style={{ color: pnlColor, fontSize: 13, fontVariantNumeric: "tabular-nums" }}>
            ({profit ? "+" : ""}{pos.pnlPct.toFixed(2)}%)
          </span>
        </div>

        {/* TP/SL mini-marks + gear */}
        <div style={{ position: "absolute", left: COL.tpsl, top: cellTop - 8, display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ width: 24, height: 2.5, background: C.blue, borderRadius: 2 }} />
          <div style={{ width: 24, height: 2.5, background: C.pink, borderRadius: 2 }} />
        </div>
        <div style={{ position: "absolute", left: COL.tpsl + 40, top: cellTop - 12, width: 28, height: 28, borderRadius: 8, background: C.panel2, display: "flex", alignItems: "center", justifyContent: "center", color: C.textMute, fontSize: 15 }}>⚙</div>

        {/* row actions */}
        <div style={{ position: "absolute", right: 16, top: cellTop - 8, display: "flex", alignItems: "center", gap: 13, color: C.textMute, fontSize: 16 }}>
          <span>ⓘ</span>
          <span>✕</span>
          <span>⚡</span>
        </div>
      </div>
    </div>
  );
};
