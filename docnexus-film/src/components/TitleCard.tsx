import React from 'react';
import { interpolate, useCurrentFrame, Easing } from 'remotion';

export const TITLE_CARD_DEFAULTS = {
  kicker: 'DOCNEXUS PLATFORM',
  title: 'All Your Enterprise Knowledge,',
  highlight: 'Zero Hallucinations.',
  sub: 'Cryptographically grounded retrieval across multi-tier permission vaults',
};

export type TitleCardProps = Partial<typeof TITLE_CARD_DEFAULTS> & {
  duration?: number;
};

export const TitleCard: React.FC<TitleCardProps> = ({
  kicker = TITLE_CARD_DEFAULTS.kicker,
  title = TITLE_CARD_DEFAULTS.title,
  highlight = TITLE_CARD_DEFAULTS.highlight,
  sub = TITLE_CARD_DEFAULTS.sub,
  duration = 60,
}) => {
  const frame = useCurrentFrame();

  const opacity = interpolate(
    frame,
    [0, 12, duration - 12, duration],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const scale = interpolate(
    frame,
    [0, duration],
    [0.96, 1.02],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1) }
  );

  const words = title.split(' ');

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#06090e',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 120px',
        textAlign: 'center',
        opacity,
        transform: `scale(${scale})`,
        zIndex: 20,
      }}
    >
      {/* Background ambient radial glow */}
      <div
        style={{
          position: 'absolute',
          width: 700,
          height: 700,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(14, 165, 133, 0.12) 0%, rgba(6, 9, 14, 0) 70%)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 14,
          fontWeight: 700,
          color: '#0ea585',
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          marginBottom: 20,
        }}
      >
        {kicker}
      </div>

      <h1
        style={{
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontSize: 64,
          fontWeight: 800,
          color: '#f3f6fa',
          letterSpacing: '-0.025em',
          lineHeight: 1.15,
          maxWidth: 1100,
        }}
      >
        {title}{' '}
        <span
          style={{
            background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            display: 'inline-block',
          }}
        >
          {highlight}
        </span>
      </h1>

      {sub && (
        <p
          style={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontSize: 20,
            fontWeight: 500,
            color: '#94a3b8',
            marginTop: 24,
            maxWidth: 780,
            lineHeight: 1.5,
          }}
        >
          {sub}
        </p>
      )}
    </div>
  );
};
