import React from 'react';
import { interpolate, staticFile, useCurrentFrame, Easing, Img } from 'remotion';

export const SCENE_5_DEFAULTS = {
  kicker: 'LOCAL ENTITY EXTRACTION',
  title: 'Force-Directed Knowledge Graph',
  nodeCount: 3410,
  edgeCount: 8920,
};

export const Scene5KnowledgeGraph: React.FC<Partial<typeof SCENE_5_DEFAULTS>> = (props) => {
  const frame = useCurrentFrame();
  const { kicker, title, nodeCount, edgeCount } = { ...SCENE_5_DEFAULTS, ...props };

  // Orbit camera rotation: smooth continuous pan
  const camZoom = interpolate(frame, [0, 60, 160, 220], [1.15, 1.25, 1.05, 1.08], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const camRotY = interpolate(frame, [0, 220], [-10, 8], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.linear,
  });

  const camRotX = interpolate(frame, [0, 220], [8, -4], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.linear,
  });

  // Dynamic particle pulse along links (looping)
  const pulsePhase = (frame % 45) / 45;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#06090e',
        overflow: 'hidden',
        perspective: 1500,
      }}
    >
      {/* 3D Camera Stage */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `scale(${camZoom}) rotateX(${camRotX}deg) rotateY(${camRotY}deg)`,
          transformOrigin: '50% 50%',
          transformStyle: 'preserve-3d',
        }}
      >
        <Img
          src={staticFile('textures/live/graph-full.png')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />

        {/* Dynamic Energy Particles along Key Edges */}
        <svg
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
          }}
        >
          {/* Animated pulse dots traveling between hub and clusters */}
          <circle
            cx={820 + (620 - 820) * pulsePhase}
            cy={540 + (380 - 540) * pulsePhase}
            r="4"
            fill="#14A085"
            style={{ filter: 'drop-shadow(0 0 8px #14A085)' }}
          />
          <circle
            cx={820 + (1040 - 820) * pulsePhase}
            cy={540 + (400 - 540) * pulsePhase}
            r="4"
            fill="#D97706"
            style={{ filter: 'drop-shadow(0 0 8px #D97706)' }}
          />
          <circle
            cx={820 + (680 - 820) * pulsePhase}
            cy={540 + (720 - 540) * pulsePhase}
            r="4"
            fill="#7C5CD6"
            style={{ filter: 'drop-shadow(0 0 8px #7C5CD6)' }}
          />
          <circle
            cx={820 + (1020 - 820) * pulsePhase}
            cy={540 + (690 - 540) * pulsePhase}
            r="4"
            fill="#D64570"
            style={{ filter: 'drop-shadow(0 0 8px #D64570)' }}
          />
        </svg>
      </div>

      {/* Floating HUD Panel (Top Left) */}
      <div
        style={{
          position: 'absolute',
          top: 48,
          left: 320,
          background: 'rgba(6, 9, 14, 0.82)',
          backdropFilter: 'blur(16px)',
          padding: '16px 28px',
          borderRadius: 20,
          border: '1px solid rgba(25, 34, 48, 0.85)',
          boxShadow: '0 12px 36px rgba(0,0,0,0.6)',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          zIndex: 30,
        }}
      >
        <span
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 12,
            fontWeight: 700,
            color: '#0ea585',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
          }}
        >
          {kicker}
        </span>
        <h2
          style={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontSize: 32,
            fontWeight: 800,
            color: '#f3f6fa',
          }}
        >
          {title}
        </h2>
        <div
          style={{
            display: 'flex',
            gap: 12,
            marginTop: 8,
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 12,
            color: '#94a3b8',
          }}
        >
          <span>{nodeCount.toLocaleString()} Extracted Entities</span>
          <span>·</span>
          <span>{edgeCount.toLocaleString()} Relationships</span>
          <span>·</span>
          <span style={{ color: '#0ea585' }}>Local Ollama (qwen2.5:3b)</span>
        </div>
      </div>
    </div>
  );
};
