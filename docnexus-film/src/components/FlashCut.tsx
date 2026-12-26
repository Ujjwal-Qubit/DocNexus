import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';

export const FlashCut: React.FC<{ duration?: number; color?: string }> = ({
  duration = 10,
  color = '#ffffff',
}) => {
  const frame = useCurrentFrame();
  const half = Math.floor(duration / 2);
  const opacity = interpolate(
    frame,
    [0, half, duration],
    [0, 0.85, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: color,
        opacity,
        pointerEvents: 'none',
        zIndex: 100,
      }}
    />
  );
};
