import React from 'react';
import { interpolate, staticFile, useCurrentFrame, Easing, Img } from 'remotion';

export const SCENE_4_DEFAULTS = {
  kicker: 'GROUNDED VERIFICATION ENGINE',
  title: 'Inline Source Citations & PDF Drawer',
};

export const Scene4GroundedChat: React.FC<Partial<typeof SCENE_4_DEFAULTS>> = (props) => {
  const frame = useCurrentFrame();
  const { kicker, title } = { ...SCENE_4_DEFAULTS, ...props };

  // Phase 1: Camera glides over answer bubble (f0 -> f55)
  // Phase 2: Citation chip [1] pulses, click event occurs (f55 -> f75)
  // Phase 3: Source passage drawer slides in from the right (f70 -> f105)
  // Phase 4: Long static hold for readability (f105 -> f210)

  // Camera pan & zoom
  const zoom = interpolate(frame, [0, 60, 105], [1.1, 1.05, 1.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const panX = interpolate(frame, [70, 105], [0, -80], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Drawer slide-in from right (width: 540px)
  const drawerX = interpolate(frame, [70, 100], [560, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Citation [1] pulse glow
  const citePulse = Math.sin(frame * 0.25) * 0.5 + 0.5;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#06090e',
        overflow: 'hidden',
      }}
    >
      {/* Background Chat Texture */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `scale(${zoom}) translateX(${panX}px)`,
          transformOrigin: '40% 50%',
        }}
      >
        <Img
          src={staticFile('textures/live/chat-full.png')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>

      {/* Floating Spotlight overlay on Citation Chip [1] */}
      {frame >= 25 && frame <= 75 && (
        <div
          style={{
            position: 'absolute',
            left: 780 + panX,
            top: 420,
            width: 140,
            height: 50,
            borderRadius: 12,
            border: '2px solid #34d399',
            boxShadow: `0 0 ${20 + citePulse * 20}px rgba(52, 211, 153, 0.8)`,
            pointerEvents: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(52, 211, 153, 0.1)',
            zIndex: 40,
          }}
        >
          <span
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 11,
              fontWeight: 700,
              color: '#34d399',
              letterSpacing: '0.08em',
            }}
          >
            CLICK TO VERIFY
          </span>
        </div>
      )}

      {/* Verified Source Passage Drawer (Overlaid for razor-sharp fidelity) */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: 520,
          height: 1080,
          background: 'rgba(12, 17, 24, 0.98)',
          backdropFilter: 'blur(24px)',
          borderLeft: '1px solid rgba(25, 34, 48, 0.9)',
          boxShadow: '-20px 0 60px rgba(0,0,0,0.8), -2px 0 20px rgba(14, 165, 133, 0.2)',
          padding: '40px 36px',
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
          transform: `translateX(${drawerX}px)`,
          zIndex: 50,
        }}
      >
        {/* Drawer Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 20, borderBottom: '1px solid rgba(25, 34, 48, 0.8)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                background: 'rgba(52, 211, 153, 0.15)',
                color: '#34d399',
                border: '1px solid rgba(52, 211, 153, 0.4)',
                fontFamily: "'JetBrains Mono', monospace",
                fontWeight: 800,
                fontSize: 13,
                padding: '4px 10px',
                borderRadius: 8,
              }}
            >
              [1]
            </div>
            <div>
              <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 16, fontWeight: 800, color: '#f3f6fa' }}>
                Verified Passage
              </div>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#94a3b8' }}>
                Cryptographic Match
              </div>
            </div>
          </div>
          <span
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 11,
              fontWeight: 700,
              padding: '4px 10px',
              borderRadius: 9999,
              background: 'rgba(59, 130, 246, 0.15)',
              color: '#60a5fa',
              border: '1px solid rgba(59, 130, 246, 0.3)',
            }}
          >
            Page 14 · ¶3
          </span>
        </div>

        {/* Source File Info Box */}
        <div
          style={{
            padding: '16px 20px',
            borderRadius: 16,
            background: 'rgba(18, 25, 36, 0.9)',
            border: '1px solid rgba(25, 34, 48, 0.8)',
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: '#0ea585', fontWeight: 700 }}>
            SOURCE DOCUMENT
          </span>
          <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 14, fontWeight: 700, color: '#f3f6fa' }}>
            Master_Services_Agreement_2026.pdf
          </div>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#64748b' }}>
            Chunk #42 · Embedding BAAI/bge-small-en-v1.5
          </div>
        </div>

        {/* PDF Raw Text Extract with Emerald Highlighter */}
        <div
          style={{
            flex: 1,
            borderRadius: 18,
            background: 'rgba(6, 9, 14, 0.85)',
            border: '1px solid rgba(25, 34, 48, 0.9)',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#64748b', textTransform: 'uppercase' }}>
              pdfplumber High-Precision Extraction
            </span>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#34d399', fontWeight: 700 }}>
              ✓ 100% Grounded
            </span>
          </div>

          <div
            style={{
              padding: '20px',
              borderRadius: 14,
              background: 'rgba(14, 165, 133, 0.08)',
              borderLeft: '4px solid #0ea585',
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 13.5,
              lineHeight: 1.8,
              color: '#f3f6fa',
            }}
          >
            "14.2{' '}
            <mark style={{ background: 'rgba(14, 165, 133, 0.35)', color: '#ffffff', padding: '2px 4px', borderRadius: 4 }}>
              Aggregate Liability Cap
            </mark>
            . EXCEPT FOR BREACHES OF SECTION 8 OR INDEMNIFICATION UNDER SECTION 14.4, NEITHER PARTY'S AGGREGATE LIABILITY ARISING OUT OF OR IN CONNECTION WITH THIS AGREEMENT SHALL EXCEED{' '}
            <mark style={{ background: 'rgba(14, 165, 133, 0.35)', color: '#ffffff', padding: '2px 4px', borderRadius: 4 }}>
              TWO TIMES (2X) THE FEES ACTUALLY PAID
            </mark>{' '}
            BY CUSTOMER IN THE PRECEDING TWELVE (12) MONTHS."
          </div>

          <p style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 12, color: '#94a3b8', lineHeight: 1.6 }}>
            Every citation can be traced back to the physical page and highlighted coordinate with one click.
          </p>
        </div>

        {/* Action Button */}
        <button
          style={{
            background: '#0ea585',
            color: '#ffffff',
            border: 'none',
            borderRadius: 14,
            padding: '14px',
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontSize: 14,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            cursor: 'pointer',
            boxShadow: '0 4px 20px rgba(14, 165, 133, 0.4)',
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          <span>Open in Document Viewer</span>
        </button>
      </div>
    </div>
  );
};
