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

// Column left-edges (px) — spread across the FULL panel width to match the real
// row proportions (it was bunched to the left before). Panel box is ~1641 wide.
const COL = {
  position: 22,
  size: 240,
  margin: 440,
  open: 600,
  last: 800,
  liq: 970,
  pnl: 1130,
  tpsl: 1320,
};

const fmtPrice = (v: number) => {
  if (v < 1) return `$${v.toFixed(6)}`;
  if (v < 1000) return `$${v.toFixed(4)}`;
  return `$${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};
const fmtNum = (v: number, dp = 4) =>
  v.toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp });
// USD amount with thousands separators (e.g. $103,054.99) — used for margin,
// position size, and PnL so large positions read cleanly.
const fmtUsd = (v: number, dp = 2) =>
  `$${v.toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp })}`;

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
  // Long = pump (blue), short = dump (pink) — same colors as the chart candles.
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

      {/* Nuke All button (top-right) — no icon on the live site, just text.
          ~15% smaller and nudged down to sit on the header row. */}
      <div style={{ position: "absolute", right: 10, top: 9, background: C.panel2, border: `1px solid ${C.panelLine}`, borderRadius: 8, padding: "6px 12px", color: C.text, fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center" }}>
        Nuke All
      </div>

      {/* position row */}
      <div style={{ position: "absolute", left: 0, top: ROW_TOP, height: ROW_H, width: "100%", background: C.panel, borderRadius: 12, border: `1px solid ${C.panelLine}` }}>
        {/* Position: icon + pair + side/leverage */}
        <div style={{ position: "absolute", left: COL.position, top: 15, display: "flex", alignItems: "center", gap: 10 }}>
          {pos.coinIcon ? (
            // Standard round avatar: square source, object-fit cover. ONE format
            // for every token — drop a square profile picture in as TOKEN_AVATAR
            // and it renders correctly here with no per-image tuning.
            <Img src={staticFile(pos.coinIcon)} style={{ width: 34, height: 34, borderRadius: 17, objectFit: "cover", flexShrink: 0 }} />
          ) : (
            <div style={{ width: 34, height: 34, borderRadius: 17, background: "#E8A33D" }} />
          )}
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <span style={{ color: C.text, fontSize: 16, fontWeight: 700 }}>{pos.pair}</span>
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
              {/* Direction arrow — pump (trending-up, blue) / dump (trending-down,
                  pink), stroked in the exact chart-candle colors. */}
              <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={sideColor} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, display: "block" }}>
                {pos.side === "long" ? (
                  <>
                    <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
                    <polyline points="16 7 22 7 22 13" />
                  </>
                ) : (
                  <>
                    <polyline points="22 17 13.5 8.5 8.5 13.5 2 7" />
                    <polyline points="16 17 22 17 22 11" />
                  </>
                )}
              </svg>
              <span style={{ background: C.blueBtn, color: C.text, fontSize: 12, fontWeight: 700, padding: "1px 6px", borderRadius: 5 }}>{pos.leverage}x</span>
              <span style={{ color: C.textFaint, fontSize: 12 }}>7249</span>
            </span>
          </div>
        </div>

        {/* Size */}
        <div style={{ position: "absolute", left: COL.size, top: 18, display: "flex", flexDirection: "column", gap: 5 }}>
          <span style={{ color: C.text, fontSize: 15, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{fmtNum(pos.sizeTokens, pos.sizeTokens >= 1000 ? 2 : 4)} {pos.pair.split("/")[0]}</span>
          <span style={{ color: C.textMute, fontSize: 13, fontVariantNumeric: "tabular-nums" }}>{fmtUsd(pos.sizeUsd)}</span>
        </div>

        {/* Margin + edit pencil (the live row has an edit button here) */}
        <div style={{ position: "absolute", left: COL.margin, top: 16, display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <span style={{ color: C.text, fontSize: 15, fontWeight: 600 }}>{fmtUsd(pos.marginUsd)}</span>
            <span style={{ color: C.textMute, fontSize: 13 }}>Isolated</span>
          </div>
          <div style={{ width: 26, height: 26, borderRadius: 8, background: C.panel2, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke={C.textMute} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
          </div>
        </div>

        <Cell x={COL.open} top={cellTop}>{fmtPrice(pos.openPrice)}</Cell>
        <Cell x={COL.last} top={cellTop}>{fmtPrice(pos.lastPrice)}</Cell>
        <Cell x={COL.liq} top={cellTop}>{fmtPrice(pos.liqPrice)}</Cell>

        {/* PnL (live) */}
        <div style={{ position: "absolute", left: COL.pnl, top: 18, display: "flex", flexDirection: "column", gap: 5 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ color: pnlColor, fontSize: 15, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
              {profit ? "+" : "-"}{Math.abs(pos.pnlUsd) >= 1 ? fmtUsd(Math.abs(pos.pnlUsd)) : `$${Math.abs(pos.pnlUsd).toFixed(4)}`}
            </span>
            {/* share icon (matches the live P&L cell) */}
            <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={C.textMute} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
          </span>
          <span style={{ color: pnlColor, fontSize: 13, fontVariantNumeric: "tabular-nums" }}>
            ({profit ? "+" : ""}{pos.pnlPct.toFixed(2)}%)
          </span>
        </div>

        {/* TP/SL: two short marks (blue TP over pink SL) + a settings gear in a
            ROUND button — matches the live site (the gear is a circle, not a
            rounded square). */}
        <div style={{ position: "absolute", left: COL.tpsl, top: cellTop - 4, display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ width: 22, height: 3, background: C.blue, borderRadius: 2 }} />
          <div style={{ width: 22, height: 3, background: C.pink, borderRadius: 2 }} />
        </div>
        <div style={{ position: "absolute", left: COL.tpsl + 42, top: cellTop - 12, width: 28, height: 28, borderRadius: 14, background: C.panel2, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke={C.textMute} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
        </div>

        {/* row actions — info / close / nuke, each in a dark round button */}
        <div style={{ position: "absolute", right: 16, top: cellTop - 14, display: "flex", alignItems: "center", gap: 9 }}>
          <div style={{ width: 28, height: 28, borderRadius: 14, background: C.panel2, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={C.textMute} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></svg>
          </div>
          <div style={{ width: 28, height: 28, borderRadius: 14, background: C.panel2, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke={C.textMute} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
          </div>
          <div style={{ width: 28, height: 28, borderRadius: 14, background: C.panel2, display: "flex", alignItems: "center", justifyContent: "center", color: C.textMute, fontSize: 14 }}>⚡</div>
        </div>
      </div>
    </div>
  );
};
