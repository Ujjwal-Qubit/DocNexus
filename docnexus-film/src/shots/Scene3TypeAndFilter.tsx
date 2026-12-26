import React from 'react';
import { interpolate, staticFile, useCurrentFrame, Easing, Img } from 'remotion';

export const SCENE_3_DEFAULTS = {
  query: 'What are the liability limits under Section 14?',
  targetDoc: 'Master_Services_Agreement_2026.pdf',
};

export const Scene3TypeAndFilter: React.FC<Partial<typeof SCENE_3_DEFAULTS>> = (props) => {
  const frame = useCurrentFrame();
  const { query, targetDoc } = { ...SCENE_3_DEFAULTS, ...props };

  // Typing logic: starts at f25, 3 frames per char
  const TYPE_START = 25;
  const PER_CHAR = 2.4;
  const charCount = Math.min(
    query.length,
    Math.max(0, Math.floor((frame - TYPE_START) / PER_CHAR))
  );
  const typedText = query.slice(0, charCount);
  const typingDoneFrame = TYPE_START + Math.floor(query.length * PER_CHAR);

  // Blinking cursor
  const showCursor = frame < typingDoneFrame || Math.floor(frame / 8) % 2 === 0;

  // Filter effect starts at f125 (after a clear breath pause)
  const FILTER_START = 120;
  const filterProgress = interpolate(frame, [FILTER_START, FILTER_START + 25], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Pointer movement & click: f145 -> f175
  const pointerX = interpolate(frame, [140, 165], [600, 960], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const pointerY = interpolate(frame, [140, 165], [780, 560], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const clickFrame = 165;
  const isClicked = frame >= clickFrame;
  const ripple1 = interpolate(frame, [clickFrame, clickFrame + 18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0, 0, 0.2, 1),
  });
  const ripple2 = interpolate(frame, [clickFrame + 3, clickFrame + 22], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0, 0, 0.2, 1),
  });

  // Camera zoom in on search bar first, then zoom slightly out to show filtering
  const zoom = interpolate(frame, [0, 30, FILTER_START, FILTER_START + 25], [1.15, 1.15, 1.0, 1.05], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#06090e',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Background Dashboard Texture */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.15,
          filter: 'blur(3px) brightness(0.4)',
          transform: `scale(${zoom})`,
        }}
      >
        <Img
          src={staticFile('textures/live/dashboard-full.png')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>

      {/* Main Focus Stage */}
      <div
        style={{
          width: 1040,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 32,
          zIndex: 20,
          transform: `scale(${zoom})`,
          transformOrigin: '50% 45%',
        }}
      >
        {/* Top Eyebrow */}
        <div style={{ textAlign: 'center' }}>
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
            NATURAL LANGUAGE RETRIEVAL
          </span>
          <h2
            style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: 34,
              fontWeight: 800,
              color: '#f3f6fa',
              marginTop: 6,
            }}
          >
            Ask Anything. Ground Every Claim.
          </h2>
        </div>

        {/* Search Bar Input Container */}
        <div
          style={{
            width: '100%',
            background: 'rgba(12, 17, 24, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1.5px solid rgba(14, 165, 133, 0.5)',
            borderRadius: 22,
            padding: '16px 24px',
            boxShadow: '0 16px 40px rgba(0,0,0,0.6), 0 0 30px rgba(14, 165, 133, 0.2)',
            display: 'flex',
            alignItems: 'center',
            gap: 16,
          }}
        >
          {/* Search Icon */}
          <div style={{ color: '#0ea585', display: 'flex' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </div>

          {/* Typing Text */}
          <div
            style={{
              flex: 1,
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: 18,
              fontWeight: 600,
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <span>{typedText}</span>
            {showCursor && (
              <span
                style={{
                  display: 'inline-block',
                  width: 2.5,
                  height: 22,
                  background: '#0ea585',
                  marginLeft: 4,
                  boxShadow: '0 0 8px #0ea585',
                }}
              />
            )}
          </div>

          <button
            style={{
              background: '#0ea585',
              color: '#ffffff',
              border: 'none',
              borderRadius: 14,
              padding: '10px 24px',
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: 14,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              boxShadow: '0 4px 16px rgba(14, 165, 133, 0.4)',
            }}
          >
            <span>Query</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* Dynamic Filtered Target Card */}
        <div
          style={{
            width: '100%',
            opacity: filterProgress,
            transform: `translateY(${(1 - filterProgress) * 40}px)`,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 12,
              color: '#94a3b8',
              padding: '0 8px',
            }}
          >
            <span>MATCHING REPOSITORY PASSAGE FOUND:</span>
            <span style={{ color: '#34d399', fontWeight: 700 }}>● 98.4% Relevance Score</span>
          </div>

          {/* Highlighted Contract Card */}
          <div
            style={{
              background: 'rgba(12, 17, 24, 0.96)',
              border: `1.5px solid ${isClicked ? '#34d399' : 'rgba(25, 34, 48, 0.9)'}`,
              borderRadius: 20,
              padding: '24px 30px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              boxShadow: isClicked
                ? '0 0 40px rgba(52, 211, 153, 0.3), 0 20px 40px rgba(0,0,0,0.6)'
                : '0 12px 36px rgba(0,0,0,0.5)',
              transform: isClicked ? 'scale(1.02)' : 'scale(1)',
              transition: 'all 0.15s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: 'rgba(14, 165, 133, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#0ea585',
                }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6" />
                </svg>
              </div>
              <div>
                <h4 style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 16, fontWeight: 700, color: '#f3f6fa' }}>
                  {targetDoc}
                </h4>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: '#64748b', marginTop: 4 }}>
                  Section 14: Limitation of Liability · Page 14, Chunk #42
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 11,
                  padding: '4px 10px',
                  borderRadius: 9999,
                  background: 'rgba(59, 130, 246, 0.15)',
                  color: '#60a5fa',
                  border: '1px solid rgba(59, 130, 246, 0.3)',
                  fontWeight: 600,
                }}
              >
                Public Scope
              </span>
              <button
                style={{
                  background: isClicked ? '#34d399' : 'rgba(14, 165, 133, 0.2)',
                  color: isClicked ? '#06090e' : '#0ea585',
                  border: '1px solid rgba(14, 165, 133, 0.4)',
                  padding: '8px 18px',
                  borderRadius: 12,
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Inspect
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Simulated Mouse Pointer & Click Ripple */}
      {frame >= 140 && (
        <div
          style={{
            position: 'absolute',
            left: pointerX,
            top: pointerY,
            pointerEvents: 'none',
            zIndex: 60,
          }}
        >
          {/* Concentric Click Ripples */}
          {ripple1 > 0 && (
            <div
              style={{
                position: 'absolute',
                left: -30 * ripple1,
                top: -30 * ripple1,
                width: 60 * ripple1,
                height: 60 * ripple1,
                borderRadius: '50%',
                border: '2px solid #34d399',
                opacity: 1 - ripple1,
                boxShadow: '0 0 16px #34d399',
              }}
            />
          )}
          {ripple2 > 0 && (
            <div
              style={{
                position: 'absolute',
                left: -45 * ripple2,
                top: -45 * ripple2,
                width: 90 * ripple2,
                height: 90 * ripple2,
                borderRadius: '50%',
                border: '2px solid #10b981',
                opacity: 1 - ripple2,
              }}
            />
          )}

          {/* Mouse Pointer Arrow SVG */}
          <svg width="28" height="28" viewBox="0 0 24 24" fill="#ffffff" stroke="#06090e" strokeWidth="1.5">
            <path d="m3 3 7 18 3-7 7-3L3 3z" />
          </svg>
        </div>
      )}
    </div>
  );
};
