import React from 'react';
import { interpolate, useCurrentFrame, Easing } from 'remotion';

export const SCENE_7_DEFAULTS = {
  brandName: 'DocNexus',
  tagline: 'Enterprise Document Intelligence & Grounded Vault',
  url: 'docnexus.internal',
};

export const Scene7EnsembleFinale: React.FC<Partial<typeof SCENE_7_DEFAULTS>> = (props) => {
  const frame = useCurrentFrame();
  const { brandName, tagline, url } = { ...SCENE_7_DEFAULTS, ...props };

  // Phase 1: Convergence fly-in from 4 directions (f10 -> f70)
  // Phase 2: Apex impact slam at f70
  // Phase 3: Pristine stillness hold (f75 -> f160) - 85 frames (almost 3 seconds)

  const converge = interpolate(frame, [10, 68], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Crane pull-back camera
  const craneScale = interpolate(frame, [0, 70, 160], [1.18, 1.0, 0.98], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Logo badge entrance
  const logoScale = interpolate(frame, [30, 70], [0.4, 1.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.2, 1.25, 0.3, 1), // snappy pop
  });
  const logoOpacity = interpolate(frame, [30, 60], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Brand text entrance: f50 -> f75
  const textOpacity = interpolate(frame, [50, 75], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const textY = interpolate(frame, [50, 75], [25, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // 4 Corner element offsets
  const tlX = (1 - converge) * -450;
  const tlY = (1 - converge) * -350;

  const trX = (1 - converge) * 450;
  const trY = (1 - converge) * -350;

  const blX = (1 - converge) * -450;
  const blY = (1 - converge) * 350;

  const brX = (1 - converge) * 450;
  const brY = (1 - converge) * 350;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#06090e',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Background Volumetric Stage Glow */}
      <div
        style={{
          position: 'absolute',
          width: 1000,
          height: 1000,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(14, 165, 133, 0.18) 0%, rgba(14, 165, 133, 0.05) 50%, rgba(6, 9, 14, 0) 75%)',
          pointerEvents: 'none',
        }}
      />

      {/* Main Assembly Stage */}
      <div
        style={{
          width: 1280,
          height: 720,
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${craneScale})`,
          transformOrigin: '50% 50%',
        }}
      >
        {/* Top-Left: Grounded Citation Chip */}
        <div
          style={{
            position: 'absolute',
            top: 60,
            left: 40,
            width: 320,
            background: 'rgba(12, 17, 24, 0.94)',
            border: '1.5px solid rgba(52, 211, 153, 0.4)',
            borderRadius: 18,
            padding: '18px 22px',
            boxShadow: '0 16px 40px rgba(0,0,0,0.6), 0 0 20px rgba(52, 211, 153, 0.15)',
            transform: `translate(${tlX}px, ${tlY}px)`,
            opacity: converge,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span
              style={{
                background: 'rgba(52, 211, 153, 0.15)',
                color: '#34d399',
                fontFamily: "'JetBrains Mono', monospace",
                fontWeight: 800,
                fontSize: 12,
                padding: '3px 8px',
                borderRadius: 6,
              }}
            >
              CITATION [1]
            </span>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: '#34d399' }}>
              ✓ Page 14 · Chunk #42
            </span>
          </div>
          <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 13, fontWeight: 700, color: '#f3f6fa', marginTop: 10 }}>
            Master_Services_Agreement.pdf
          </div>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#94a3b8', marginTop: 2 }}>
            100% Traceable Grounded Passages
          </div>
        </div>

        {/* Top-Right: Triple-Tier Scope Vault */}
        <div
          style={{
            position: 'absolute',
            top: 60,
            right: 40,
            width: 320,
            background: 'rgba(12, 17, 24, 0.94)',
            border: '1.5px solid rgba(59, 130, 246, 0.4)',
            borderRadius: 18,
            padding: '18px 22px',
            boxShadow: '0 16px 40px rgba(0,0,0,0.6), 0 0 20px rgba(59, 130, 246, 0.15)',
            transform: `translate(${trX}px, ${trY}px)`,
            opacity: converge,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#60a5fa', fontWeight: 700 }}>
              ENTERPRISE CORPUS
            </span>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#f3f6fa', fontWeight: 800 }}>
              1,280 Files
            </span>
          </div>
          <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 13, fontWeight: 700, color: '#f3f6fa', marginTop: 10 }}>
            Private · Team · Public Scopes
          </div>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#94a3b8', marginTop: 2 }}>
            Server-Enforced Access Boundaries
          </div>
        </div>

        {/* Bottom-Left: Knowledge Graph Cluster */}
        <div
          style={{
            position: 'absolute',
            bottom: 60,
            left: 40,
            width: 320,
            background: 'rgba(12, 17, 24, 0.94)',
            border: '1.5px solid rgba(124, 92, 214, 0.4)',
            borderRadius: 18,
            padding: '18px 22px',
            boxShadow: '0 16px 40px rgba(0,0,0,0.6), 0 0 20px rgba(124, 92, 214, 0.15)',
            transform: `translate(${blX}px, ${blY}px)`,
            opacity: converge,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#a78bfa', fontWeight: 700 }}>
              LOCAL KNOWLEDGE GRAPH
            </span>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#a78bfa' }}>
              qwen2.5:3b
            </span>
          </div>
          <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 13, fontWeight: 700, color: '#f3f6fa', marginTop: 10 }}>
            3,410 Entities · 8,920 Relations
          </div>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#94a3b8', marginTop: 2 }}>
            Force-Directed Relational Matrix
          </div>
        </div>

        {/* Bottom-Right: Immutable Audit Shield */}
        <div
          style={{
            position: 'absolute',
            bottom: 60,
            right: 40,
            width: 320,
            background: 'rgba(12, 17, 24, 0.94)',
            border: '1.5px solid rgba(245, 158, 11, 0.4)',
            borderRadius: 18,
            padding: '18px 22px',
            boxShadow: '0 16px 40px rgba(0,0,0,0.6), 0 0 20px rgba(245, 158, 11, 0.15)',
            transform: `translate(${brX}px, ${brY}px)`,
            opacity: converge,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#f59e0b', fontWeight: 700 }}>
              IMMUTABLE AUDIT LOG
            </span>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#34d399', fontWeight: 700 }}>
              ● Verified
            </span>
          </div>
          <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 13, fontWeight: 700, color: '#f3f6fa', marginTop: 10 }}>
            4-Tier RBAC & Audit Trail
          </div>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#94a3b8', marginTop: 2 }}>
            Irreversible Administrative Logging
          </div>
        </div>

        {/* Centerpiece: Gleaming DocNexus Emblem & Wordmark */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            zIndex: 30,
          }}
        >
          {/* Emblem */}
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: 28,
              background: 'linear-gradient(135deg, #0ea585 0%, #047857 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 20px 60px rgba(14, 165, 133, 0.5), 0 0 40px rgba(14, 165, 133, 0.3)',
              transform: `scale(${logoScale})`,
              opacity: logoOpacity,
              marginBottom: 24,
            }}
          >
            <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>

          {/* Wordmark Typography */}
          <div
            style={{
              opacity: textOpacity,
              transform: `translateY(${textY}px)`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <h1
              style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontSize: 84,
                fontWeight: 800,
                letterSpacing: '-0.035em',
                color: '#ffffff',
                lineHeight: 1,
              }}
            >
              {brandName}
            </h1>

            <p
              style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontSize: 28,
                fontWeight: 600,
                color: '#94a3b8',
                letterSpacing: '-0.01em',
                maxWidth: 820,
              }}
            >
              {tagline}
            </p>

            <div
              style={{
                marginTop: 24,
                padding: '12px 36px',
                borderRadius: 9999,
                background: 'rgba(14, 165, 133, 0.2)',
                border: '1.5px solid rgba(14, 165, 133, 0.5)',
                boxShadow: '0 0 24px rgba(14, 165, 133, 0.25)',
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 32,
                fontWeight: 700,
                color: '#34d399',
                letterSpacing: '0.06em',
              }}
            >
              {url}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
