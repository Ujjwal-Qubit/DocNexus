import React from 'react';
import { interpolate, staticFile, useCurrentFrame, Easing, Img } from 'remotion';

export const SCENE_1_DEFAULTS = {
  kicker: 'ENTERPRISE RETRIEVAL ENGINE',
  title: 'DocNexus Intelligence Vault',
  annotationLine1: 'Grounded Citations.',
  annotationLine2: 'Zero Hallucinations.',
};

export const Scene1Spotlight: React.FC<Partial<typeof SCENE_1_DEFAULTS>> = (props) => {
  const frame = useCurrentFrame();
  const { kicker, title, annotationLine1, annotationLine2 } = { ...SCENE_1_DEFAULTS, ...props };

  // Spotlight roving positions (frame 0 -> 45)
  // Roves around, then locks onto screen center [960, 540] at f45
  const spotX = interpolate(frame, [0, 18, 32, 45], [720, 1140, 880, 960], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.33, 0, 0.15, 1),
  });
  const spotY = interpolate(frame, [0, 18, 32, 45], [420, 680, 480, 540], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.33, 0, 0.15, 1),
  });
  const spotRadius = interpolate(frame, [0, 45, 55], [480, 320, 360], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Camera push and tilt (frame 45 -> 75)
  const zoom = interpolate(frame, [45, 75, 175], [1.0, 1.65, 1.68], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const rotY = interpolate(frame, [45, 75], [0, 18], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const rotX = interpolate(frame, [45, 75], [0, 7], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Card rise, hover, and reseat
  // Lift: f60 -> f75, Hover: f75 -> f135, Reseat: f135 -> f146
  const lift = interpolate(frame, [60, 75], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.2, 1.25, 0.3, 1), // snappy pop with overshoot
  });

  const hoverSin = frame >= 75 && frame <= 135 ? Math.sin((frame - 75) * 0.1) * 6 : 0;

  const reseat = interpolate(frame, [135, 146], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.4, 0, 0.2, 1.05),
  });

  const cardZ = (lift * 70 + hoverSin) * (1 - reseat);
  const cardScale = 1 + (lift * 0.04) * (1 - reseat);

  // Contour laser beam: 2 laps around card (lap1: 75 -> 100, lap2: 100 -> 130)
  const beamProgress1 = interpolate(frame, [75, 100], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });
  const beamProgress2 = interpolate(frame, [100, 130], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });

  // 3D Annotation entrance: f80 -> f95
  const noteOpacity = interpolate(frame, [80, 95, 140, 150], [0, 1, 1, 0.9], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const noteX = interpolate(frame, [80, 95], [-40, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Brand header entrance (f0 -> f35)
  const headerOpacity = interpolate(frame, [5, 25, 140, 150], [0, 1, 1, 0.8], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#06090e',
        overflow: 'hidden',
        perspective: 1400,
      }}
    >
      {/* Background Dashboard Texture at muted opacity */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.18,
          filter: 'blur(2px) brightness(0.6)',
          transform: `scale(${zoom * 0.95})`,
          transformOrigin: 'center center',
        }}
      >
        <Img
          src={staticFile('textures/live/dashboard-full.png')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>

      {/* Volumetric roving light beam */}
      <div
        style={{
          position: 'absolute',
          left: spotX - spotRadius,
          top: spotY - spotRadius,
          width: spotRadius * 2,
          height: spotRadius * 2,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(14, 165, 133, 0.22) 0%, rgba(14, 165, 133, 0.08) 50%, rgba(6, 9, 14, 0) 75%)',
          pointerEvents: 'none',
          mixBlendMode: 'screen',
        }}
      />

      {/* Top Header Label */}
      <div
        style={{
          position: 'absolute',
          top: 60,
          left: 100,
          opacity: headerOpacity,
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
            letterSpacing: '0.12em',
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
            letterSpacing: '-0.02em',
          }}
        >
          {title}
        </h2>
      </div>

      {/* 3D Camera Stage for Hero Card & Annotations */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${zoom}) rotateX(${rotX}deg) rotateY(${rotY}deg)`,
          transformOrigin: '55% 52%',
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Left Side 3D Annotation */}
        <div
          style={{
            position: 'absolute',
            left: 380,
            top: 400,
            maxWidth: 340,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            opacity: noteOpacity,
            transform: `translateX(${noteX}px) translateZ(50px)`,
            zIndex: 40,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              padding: '6px 14px',
              borderRadius: 8,
              background: 'rgba(14, 165, 133, 0.15)',
              border: '1px solid rgba(14, 165, 133, 0.35)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              width: 'fit-content',
            }}
          >
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#34d399' }} />
            <span
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 11,
                fontWeight: 700,
                color: '#34d399',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
            >
              Exact Page Pinpointing
            </span>
          </div>

          <div
            style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: 30,
              fontWeight: 800,
              color: '#ffffff',
              lineHeight: 1.15,
              textShadow: '0 4px 20px rgba(0,0,0,0.8)',
            }}
          >
            {annotationLine1}
            <br />
            <span
              style={{
                background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              {annotationLine2}
            </span>
          </div>
        </div>

        {/* Hero Card Container */}
        <div
          style={{
            position: 'relative',
            width: 640,
            height: 380,
            marginLeft: 260,
            transform: `translateZ(${cardZ}px) scale(${cardScale})`,
            transformStyle: 'preserve-3d',
            transition: 'transform 0.05s linear',
          }}
        >
          {/* Ambient 3D Drop Shadow */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 24,
              boxShadow: `0 ${30 + cardZ * 0.8}px ${60 + cardZ * 1.2}px rgba(0,0,0,${0.6 + lift * 0.25})`,
              pointerEvents: 'none',
            }}
          />

          {/* Card PNG Cutout */}
          <Img
            src={staticFile('textures/live/card-hero.png')}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              display: 'block',
              borderRadius: 24,
            }}
          />

          {/* Laser Contour Scan Beam SVG (Lap 1 & Lap 2) */}
          {(beamProgress1 > 0 || beamProgress2 > 0) && (
            <svg
              style={{
                position: 'absolute',
                inset: -2,
                width: 'calc(100% + 4px)',
                height: 'calc(100% + 4px)',
                pointerEvents: 'none',
                overflow: 'visible',
              }}
            >
              <rect
                x="2"
                y="2"
                width="640"
                height="380"
                rx="24"
                ry="24"
                fill="none"
                stroke="#34d399"
                strokeWidth="3.5"
                strokeDasharray="200 1840"
                strokeDashoffset={-beamProgress1 * 2040 - beamProgress2 * 2040}
                style={{
                  filter: 'drop-shadow(0 0 10px #10b981)',
                  opacity: beamProgress2 > 0 ? 0.7 : 0.95,
                }}
              />
            </svg>
          )}
        </div>
      </div>
    </div>
  );
};
