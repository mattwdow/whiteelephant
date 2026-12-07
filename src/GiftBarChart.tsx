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

  const bg = raveMode ? '#0d0d16' : '#ffffff';
  const border = raveMode ? '#26263a' : '#e4dccb';
  const textPrimary = raveMode ? '#f5f5fa' : '#1b1b1f';
  const textMuted = raveMode ? '#9b9bb5' : '#6b655c';
  const trackBg = raveMode ? '#1a1a2c' : '#f2ece1';

  return (
    <aside
      style={{
        width: 380,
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
      <div
        style={{
          padding: '16px 18px',
          borderBottom: `1px solid ${border}`,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: '-0.01em' }}>
            Gifts and Steal Leaderboard
          </div>
          <div style={{ fontSize: 12, color: textMuted, marginTop: 2 }}>
            {giftList.length} of 41 gifts unwrapped
          </div>
        </div>
        <div
          style={{
            fontSize: 12,
            fontWeight: 700,
            fontVariantNumeric: 'tabular-nums',
            color: raveMode ? '#00f5d4' : '#9e2a2b',
            flexShrink: 0,
            whiteSpace: 'nowrap',
          }}
        >
          Peak: {snapshot.maxSteals} steals
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '10px 16px' }}>
        {giftList.length === 0 ? (
          <div style={{ color: textMuted, fontSize: 13, padding: '24px 0', textAlign: 'center' }}>
            Press Play or Step Forward to begin the gift exchange.
          </div>
        ) : (
          giftList.map((g) => {
            const pct = Math.max(4, (g.steals / Math.max(snapshot.maxSteals, 1)) * 100);
            const isActive = snapshot.currentEvent?.gift === g.name;
            const barColor =
              g.steals === 0
                ? raveMode
                  ? '#2e4f4f'
                  : '#1b4332'
                : g.steals >= 5
                ? raveMode
                  ? '#ff006e'
                  : '#9e2a2b'
                : raveMode
                ? '#00f5d4'
                : '#d4af37';

            return (
              <div
                key={g.name}
                style={{
                  padding: '8px 10px',
                  marginBottom: 6,
                  borderRadius: 8,
                  background: isActive
                    ? raveMode
                      ? 'rgba(0, 245, 212, 0.12)'
                      : 'rgba(212, 175, 55, 0.16)'
                    : 'transparent',
                  border: isActive
                    ? `1px solid ${raveMode ? '#00f5d4' : '#d4af37'}`
                    : '1px solid transparent',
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
                    marginBottom: 5,
                  }}
                >
                  <span
                    style={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      paddingRight: 8,
                    }}
                  >
                    {g.name}
                  </span>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color: textMuted,
                      flexShrink: 0,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    #{g.holder} · {g.steals} {g.steals === 1 ? 'steal' : 'steals'}
                  </span>
                </div>

                <div
                  style={{
                    height: 6,
                    width: '100%',
                    borderRadius: 999,
                    background: trackBg,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${g.steals === 0 ? 0 : pct}%`,
                      background: barColor,
                      borderRadius: 999,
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
