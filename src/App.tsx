import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, RotateCcw } from 'lucide-react';
import { computeBoardAtStep, GAME_EVENTS } from './data';
import { PlinthScene } from './PlinthScene';
import { GiftBarChart } from './GiftBarChart';
import { DnBSynth } from './dnbAudio';

export const App: React.FC = () => {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<1 | 2 | 5>(1);
  const [raveMode, setRaveMode] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const dnbRef = useRef<DnBSynth | null>(null);

  useEffect(() => {
    if (!dnbRef.current) dnbRef.current = new DnBSynth();
    if (raveMode) {
      dnbRef.current.start();
    } else {
      dnbRef.current.stop();
    }
    return () => {
      dnbRef.current?.stop();
    };
  }, [raveMode]);

  const snapshot = useMemo(() => computeBoardAtStep(step), [step]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing && !raveMode) {
      audio.play().catch(() => {
        // Ignore autoplay restrictions if not triggered by user gesture
      });
    } else {
      audio.pause();
    }
  }, [playing, raveMode]);

  useEffect(() => {
    if (!playing) return;
    if (step >= GAME_EVENTS.length) {
      setPlaying(false);
      return;
    }
    const ms = speed === 1 ? 1100 : speed === 2 ? 550 : 220;
    const timer = setTimeout(() => {
      setStep((s) => Math.min(GAME_EVENTS.length, s + 1));
    }, ms);
    return () => clearTimeout(timer);
  }, [playing, step, speed]);

  const ev = snapshot.currentEvent;
  const headerText = !ev
    ? 'Ready to start: 42 players, 42 gifts'
    : ev.type === 'unwrap'
    ? `Player #${ev.player} unwrapped ${ev.gift}`
    : `Player #${ev.player} stole ${ev.gift} from #${ev.fromPlayer}!`;

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        display: 'flex',
        overflow: 'hidden',
        background: raveMode ? '#05050a' : '#f8f4ec',
        fontFamily: "'Manrope', system-ui, -apple-system, sans-serif",
      }}
    >
      {/* Left: 3D Plinth + HUD */}
      <div style={{ flex: 1, position: 'relative', height: '100%' }}>
        <PlinthScene snapshot={snapshot} raveMode={raveMode} />

        {/* Top Event Banner */}
        <div
          style={{
            position: 'absolute',
            top: 16,
            left: 16,
            right: 16,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              pointerEvents: 'auto',
              background: raveMode ? 'rgba(13,13,22,0.92)' : '#1b1b1f',
              border: `2px solid ${raveMode ? '#00f5d4' : '#d4af37'}`,
              borderRadius: 4,
              padding: '10px 16px',
              animation: `festivePulse ${raveMode ? '0.35s' : playing ? '0.5s' : '1.4s'} ease-in-out infinite`,
            }}
          >
            <div style={{ fontSize: 48, fontWeight: 800, letterSpacing: '0.02em', lineHeight: 1.05 }}>
              {'White Elephant'.split('').map((ch, idx) => {
                const colors = ['#1b8a3b', '#d62828', '#ffffff'];
                const shadows = ['2px 2px 0 #d62828', '2px 2px 0 #ffffff', '2px 2px 0 #1b8a3b'];
                return (
                  <span
                    key={idx}
                    style={{
                      color: colors[idx % 3],
                      textShadow: ch === ' ' ? 'none' : shadows[idx % 3],
                    }}
                  >
                    {ch}
                  </span>
                );
              })}
            </div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 500,
                color: '#d8cfc0',
                marginTop: 5,
              }}
            >
              Drag to orbit · Scroll to zoom · Right-click to pan
            </div>
          </div>

          <button
            onClick={() => setRaveMode((r) => !r)}
            style={{
              pointerEvents: 'auto',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 16px',
              borderRadius: 2,
              border: `2px solid ${raveMode ? '#00f5d4' : '#1b1b1f'}`,
              background: raveMode ? '#0b0b12' : '#fbf9f4',
              color: raveMode ? '#00f5d4' : '#1b1b1f',
              fontWeight: 800,
              fontSize: 12,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              boxShadow: raveMode ? '0 0 20px rgba(0,245,212,0.35)' : 'none',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" style={{ flexShrink: 0 }}>
              <circle
                cx="8"
                cy="8"
                r="6.5"
                fill="none"
                stroke={raveMode ? '#00f5d4' : '#1b1b1f'}
                strokeWidth="2"
              />
              <rect
                x="5"
                y="5"
                width="6"
                height="6"
                transform="rotate(45 8 8)"
                fill={raveMode ? '#ff006e' : '#d9432f'}
              />
            </svg>
            {raveMode ? 'Rave: On' : 'Rave Mode'}
          </button>
        </div>

        {/* Bottom-Left Legend */}
        <div
          style={{
            position: 'absolute',
            bottom: 18,
            left: 16,
            background: raveMode ? 'rgba(13,13,22,0.92)' : '#ffffff',
            border: `1px solid ${raveMode ? '#26263a' : '#e4dccb'}`,
            borderRadius: 4,
            padding: '10px 14px',
            color: raveMode ? '#f5f5fa' : '#1b1b1f',
            fontSize: 12,
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: 6 }}>Box Size and Colour</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontVariantNumeric: 'tabular-nums' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 8, height: 8, borderRadius: 2, background: '#1b4332', display: 'inline-block' }} />
              <span>0 steals (1.0x)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 11, height: 11, borderRadius: 2, background: '#c85a32', display: 'inline-block' }} />
              <span>1 to 4 steals (1.1x–1.6x)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 14, height: 14, borderRadius: 2, background: '#9e2a2b', display: 'inline-block' }} />
              <span>5+ steals (1.7x–2.4x)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 11, height: 11, borderRadius: 2, background: '#d4af37', display: 'inline-block' }} />
              <span>Active turn</span>
            </div>
          </div>
        </div>

        {/* Bottom Playback Controls */}
        <div
          style={{
            position: 'absolute',
            bottom: 18,
            left: '50%',
            transform: 'translateX(-50%)',
            background: raveMode ? 'rgba(13,13,22,0.94)' : '#ffffff',
            border: `1px solid ${raveMode ? '#26263a' : '#e4dccb'}`,
            borderRadius: 4,
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            minWidth: 460,
          }}
        >
          <button
            onClick={() => {
              setPlaying(false);
              setStep(0);
              if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current.currentTime = 0;
              }
            }}
            title="Reset"
            style={iconBtnStyle(raveMode)}
          >
            <RotateCcw size={16} />
          </button>

          <button
            onClick={() => {
              setPlaying(false);
              setStep((s) => Math.max(0, s - 1));
            }}
            title="Step Back"
            style={iconBtnStyle(raveMode)}
          >
            <SkipBack size={16} />
          </button>

          <button
            onClick={() => {
              if (step >= GAME_EVENTS.length) setStep(0);
              setPlaying((p) => !p);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 36,
              height: 36,
              borderRadius: 4,
              border: 'none',
              background: raveMode ? '#00f5d4' : '#9e2a2b',
              color: raveMode ? '#05050a' : '#ffffff',
              cursor: 'pointer',
            }}
          >
            {playing ? <Pause size={18} /> : <Play size={18} />}
          </button>

          <button
            onClick={() => {
              setPlaying(false);
              setStep((s) => Math.min(GAME_EVENTS.length, s + 1));
            }}
            title="Step Forward"
            style={iconBtnStyle(raveMode)}
          >
            <SkipForward size={16} />
          </button>

          <input
            type="range"
            min={0}
            max={GAME_EVENTS.length}
            value={step}
            onChange={(e) => {
              setPlaying(false);
              setStep(Number(e.target.value));
            }}
            style={{ flex: 1, accentColor: raveMode ? '#00f5d4' : '#9e2a2b', cursor: 'pointer' }}
          />

          <div style={{ display: 'flex', gap: 4 }}>
            {([1, 2, 5] as const).map((s) => (
              <button
                key={s}
                onClick={() => setSpeed(s)}
                style={{
                  padding: '4px 8px',
                  borderRadius: 4,
                  border: `1px solid ${raveMode ? '#26263a' : '#d8cfc0'}`,
                  background:
                    speed === s
                      ? raveMode
                        ? '#00f5d4'
                        : '#1b4332'
                      : 'transparent',
                  color:
                    speed === s
                      ? raveMode
                        ? '#05050a'
                        : '#ffffff'
                      : raveMode
                      ? '#9b9bb5'
                      : '#1b1b1f',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Gift List & Steal Bar Chart */}
      <GiftBarChart snapshot={snapshot} raveMode={raveMode} />
      <audio ref={audioRef} src="/all-i-want-for-christmas.mp3" loop preload="auto" />
    </div>
  );
};

function iconBtnStyle(raveMode: boolean): React.CSSProperties {
  return {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 32,
    height: 32,
    borderRadius: 4,
    border: `1px solid ${raveMode ? '#26263a' : '#e4dccb'}`,
    background: 'transparent',
    color: raveMode ? '#f5f5fa' : '#1b1b1f',
    cursor: 'pointer',
  };
}
