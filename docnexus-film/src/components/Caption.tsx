import React from 'react';
import { interpolate, useCurrentFrame, Easing } from 'remotion';

export const CAPTION_DEFAULTS = {
  fontSize: 60,
  color: '#f3f6fa',
  accent: '#0ea585',
};

export type CaptionProps = Partial<typeof CAPTION_DEFAULTS> & {
  text: string;
  sub?: string;
  bottom?: number;
  duration?: number;
};

export const Caption: React.FC<CaptionProps> = ({
  text,
  sub,
  bottom = 80,
  duration = 50,
  fontSize = 60,
  color = '#f3f6fa',
  accent = '#0ea585',
}) => {
  const frame = useCurrentFrame();

  // Entrance 0-10f, Hold, Exit last 10f
  const opacity = interpolate(
    frame,
    [0, 10, duration - 10, duration],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const translateY = interpolate(
    frame,
    [0, 10, duration - 10, duration],
    [15, 0, 0, -10],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1) }
  );

  return (
    <div
      style={{
        position: 'absolute',
        bottom,
        left: 0,
        right: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
        opacity,
        transform: `translateY(${translateY}px)`,
        zIndex: 50,
      }}
    >
      <div
        style={{
          background: 'rgba(6, 9, 14, 0.92)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(25, 34, 48, 0.95)',
          boxShadow: '0 16px 48px rgba(0,0,0,0.7), 0 0 24px rgba(14, 165, 133, 0.2)',
          padding: '18px 44px',
          borderRadius: 9999,
          display: 'flex',
          alignItems: 'center',
          gap: 20,
        }}
      >
        <div
          style={{
            width: 14,
            height: 14,
            borderRadius: '50%',
            background: accent,
            boxShadow: `0 0 16px ${accent}`,
          }}
        />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span
            style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize,
              fontWeight: 700,
              color,
              letterSpacing: '-0.01em',
              lineHeight: 1.15,
            }}
          >
            {text}
          </span>
          {sub && (
            <span
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 32,
                fontWeight: 600,
                color: '#94a3b8',
                letterSpacing: '0.04em',
                marginTop: 6,
              }}
            >
              {sub}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
