import React from 'react';
import { BoardSnapshot } from './data';

interface GiftBarChartProps {
  snapshot: BoardSnapshot;
  raveMode: boolean;
}

export const GiftBarChart: React.FC<GiftBarChartProps> = ({ snapshot, raveMode }) => {
  const giftList = Object.values(snapshot.gifts).sort((a, b) => {
    if (b.steals !== a.steals) return b.steals - a.steals;
    return b.lastActionStep - a.lastActionStep;
  });

  const bg = raveMode ? '#0b0b12' : '#fbf9f4';
  const border = raveMode ? '#26263a' : '#ded6c6';
  const textPrimary = raveMode ? '#f5f5fa' : '#1b1b1f';
  const textMuted = raveMode ? '#8d8da8' : '#6b655c';
  const trackBg = raveMode ? '#181828' : '#ebe4d5';

  return (
    <aside
      style={{
        width: 400,
        boxSizing: 'border-box',
        height: '100%',
        background: bg,
        borderLeft: `1px solid ${border}`,
        display: 'flex',
        flexDirection: 'column',
        color: textPrimary,
        fontFamily: "'Manrope', system-ui, -apple-system, sans-serif",
        transition: 'background 0.25s ease, color 0.25s ease',
      }}
    >
      {/* Japanese Modernist Asymmetrical Header */}
      <div
        style={{
          padding: '24px 24px 18px',
          borderBottom: `1px solid ${border}`,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          {/* Bold Geometric Crest */}
          <svg width="28" height="28" viewBox="0 0 28 28" style={{ flexShrink: 0, marginTop: 2 }}>
            <rect
              x="1"
              y="1"
              width="26"
              height="26"
              fill="none"
              stroke={raveMode ? '#00f5d4' : '#1b1b1f'}
              strokeWidth="2"
            />
            <circle cx="14" cy="14" r="6" fill={raveMode ? '#ff006e' : '#d9432f'} />
          </svg>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.2 }}>
              Gifts and Steals
            </div>
            <div style={{ fontSize: 12, color: textMuted, marginTop: 4, fontVariantNumeric: 'tabular-nums' }}>
              {giftList.length} of 41 unwrapped
            </div>
          </div>
        </div>

        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', color: textMuted }}>
            PEAK
          </div>
          <div
            style={{
              fontSize: 20,
              fontWeight: 800,
              fontVariantNumeric: 'tabular-nums',
              lineHeight: 1,
              marginTop: 2,
              color: raveMode ? '#00f5d4' : '#d9432f',
            }}
          >
            {snapshot.maxSteals}
          </div>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 24px' }}>
        {giftList.length === 0 ? (
          <div style={{ color: textMuted, fontSize: 13, padding: '32px 0', textAlign: 'left' }}>
            Press Play to begin the exchange.
          </div>
        ) : (
          giftList.map((g) => {
            const pct = Math.max(3, (g.steals / Math.max(snapshot.maxSteals, 1)) * 100);
            const isActive = snapshot.currentEvent?.gift === g.name;
            const barColor =
              g.steals === 0
                ? raveMode
                  ? '#2e4f4f'
                  : '#25476a'
                : g.steals >= 5
                ? raveMode
                  ? '#ff006e'
                  : '#d9432f'
                : raveMode
                ? '#00f5d4'
                : '#1b1b1f';

            return (
              <div
                key={g.name}
                style={{
                  padding: '10px 0',
                  borderBottom: `1px solid ${raveMode ? '#161624' : '#efe9dc'}`,
                  borderLeft: isActive
                    ? `3px solid ${raveMode ? '#00f5d4' : '#d9432f'}`
                    : '3px solid transparent',
                  paddingLeft: isActive ? 10 : 0,
                  transition: 'all 0.2s ease',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    fontSize: 13,
                    fontWeight: isActive ? 700 : 500,
                    marginBottom: 6,
                  }}
                >
                  <span
                    style={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      paddingRight: 12,
                    }}
                  >
                    {g.name}
                  </span>
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: isActive ? (raveMode ? '#00f5d4' : '#d9432f') : textMuted,
                      flexShrink: 0,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    #{g.holder} · {g.steals}
                  </span>
                </div>

                <div
                  style={{
                    height: 3,
                    width: '100%',
                    background: trackBg,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${g.steals === 0 ? 0 : pct}%`,
                      background: barColor,
                      transition: 'width 0.3s ease, background 0.3s ease',
                    }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
};
