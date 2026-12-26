import React from 'react';
import { interpolate, staticFile, useCurrentFrame, Easing, Img } from 'remotion';

export const SCENE_2_DEFAULTS = {
  kicker: 'ENTERPRISE INGESTION PIPELINE',
  title: 'Multi-Format Ingestion & Scope Vault',
  totalDocs: 1280,
  privateCount: 412,
  teamCount: 568,
  publicCount: 300,
};

export const Scene2DeckDeal: React.FC<Partial<typeof SCENE_2_DEFAULTS>> = (props) => {
  const frame = useCurrentFrame();
  const { kicker, title, totalDocs, privateCount, teamCount, publicCount } = {
    ...SCENE_2_DEFAULTS,
    ...props,
  };

  // Phase 1: Pile orbit / tilt view (f0 -> f35)
  // Phase 2: Deck deal hard-accelerating (f35 -> f125)
  // Phase 3: Panoramic runway climb & hold (f125 -> f210)

  // Camera dynamics
  const camZoom = interpolate(frame, [0, 40, 125, 175], [1.3, 1.25, 0.95, 0.98], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const camRotX = interpolate(frame, [0, 40, 130], [38, 32, 14], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const camRotY = interpolate(frame, [0, 40, 130], [-18, -12, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Rolling counter: frame 35 -> frame 130
  const counterValue = Math.floor(
    interpolate(frame, [35, 130], [0, totalDocs], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.bezier(0.16, 1, 0.3, 1),
    })
  );

  // Distribution bar progress
  const barProgress = interpolate(frame, [50, 140], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Simulated cascading card items (12 cards dealing into place)
  const CARDS = [
    { title: 'Master_Services_Agreement_2026.pdf', scope: 'Public', format: 'PDF', pages: '48p', color: '#3b82f6' },
    { title: 'SOC2_TypeII_Security_Audit.pdf', scope: 'Team', format: 'PDF', pages: '94p', color: '#0ea585' },
    { title: 'Cloud_Infrastructure_Runbook.docx', scope: 'Team', format: 'DOCX', pages: '32p', color: '#0ea585' },
    { title: 'Q3_Financial_Model_Forecast.pptx', scope: 'Private', format: 'PPTX', pages: '60p', color: '#94a3b8' },
    { title: 'Data_Retention_Policy_v4.md', scope: 'Public', format: 'MD', pages: '12p', color: '#3b82f6' },
    { title: 'Customer_Data_Processing_Addendum.pdf', scope: 'Team', format: 'PDF', pages: '28p', color: '#0ea585' },
    { title: 'Incident_Response_Escalation_Plan.docx', scope: 'Team', format: 'DOCX', pages: '18p', color: '#0ea585' },
    { title: 'API_Gateway_Security_Spec.md', scope: 'Public', format: 'MD', pages: '15p', color: '#3b82f6' },
    { title: 'Executive_Board_Minutes_Q2.pdf', scope: 'Private', format: 'PDF', pages: '22p', color: '#94a3b8' },
    { title: 'Zero_Trust_Network_Architecture.pptx', scope: 'Team', format: 'PPTX', pages: '45p', color: '#0ea585' },
    { title: 'Vendor_Risk_Assessment_Matrix.xlsx', scope: 'Team', format: 'XLSX', pages: '14p', color: '#0ea585' },
    { title: 'Employee_Code_of_Conduct_2026.pdf', scope: 'Public', format: 'PDF', pages: '36p', color: '#3b82f6' },
  ];

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#06090e',
        overflow: 'hidden',
        perspective: 1600,
      }}
    >
      {/* Background Dashboard Texture */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.22,
          filter: 'blur(3px) brightness(0.5)',
          transform: `scale(${camZoom})`,
        }}
      >
        <Img
          src={staticFile('textures/live/dashboard-full.png')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>

      {/* Camera Stage */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${camZoom}) rotateX(${camRotX}deg) rotateY(${camRotY}deg)`,
          transformOrigin: '50% 50%',
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Top Floating Stats HUD */}
        <div
          style={{
            width: 1140,
            background: 'rgba(12, 17, 24, 0.94)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(25, 34, 48, 0.9)',
            borderRadius: 24,
            padding: '24px 36px',
            boxShadow: '0 20px 50px rgba(0,0,0,0.6)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 28,
            transform: 'translateZ(30px)',
          }}
        >
          <div>
            <div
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
            </div>
            <h2
              style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontSize: 26,
                fontWeight: 800,
                color: '#f3f6fa',
                marginTop: 2,
              }}
            >
              {title}
            </h2>
          </div>

          {/* Rolling Count & Scope Bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
            <div style={{ textAlign: 'right' }}>
              <div
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 38,
                  fontWeight: 800,
                  color: '#ffffff',
                  lineHeight: 1,
                }}
              >
                {counterValue.toLocaleString()}
              </div>
              <div
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 11,
                  color: '#94a3b8',
                  marginTop: 4,
                }}
              >
                INDEXED CORPUS FILES
              </div>
            </div>

            {/* Visual Mini Progress Bar */}
            <div style={{ width: 220 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 10,
                  color: '#94a3b8',
                  marginBottom: 6,
                }}
              >
                <span>Priv {Math.floor(privateCount * barProgress)}</span>
                <span style={{ color: '#0ea585' }}>Team {Math.floor(teamCount * barProgress)}</span>
                <span style={{ color: '#3b82f6' }}>Pub {Math.floor(publicCount * barProgress)}</span>
              </div>
              <div
                style={{
                  width: '100%',
                  height: 8,
                  borderRadius: 9999,
                  background: '#1a2332',
                  overflow: 'hidden',
                  display: 'flex',
                }}
              >
                <div style={{ width: `${32 * barProgress}%`, background: '#94a3b8' }} />
                <div style={{ width: `${44 * barProgress}%`, background: '#0ea585' }} />
                <div style={{ width: `${24 * barProgress}%`, background: '#3b82f6' }} />
              </div>
            </div>
          </div>
        </div>

        {/* 3D Grid of Cards (Dealing cascade) */}
        <div
          style={{
            width: 1140,
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 16,
            transformStyle: 'preserve-3d',
          }}
        >
          {CARDS.map((card, i) => {
            // Hard acceleration formula for deal stagger:
            // Stagger cue = 30 + i * 5 - i * 0.15
            const cue = 30 + i * 5 - i * 0.15;
            const dealT = interpolate(frame, [cue, cue + 12], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: Easing.bezier(0.2, 1.2, 0.3, 1),
            });

            const cardY = (1 - dealT) * 180;
            const cardZ = (1 - dealT) * 120;
            const cardOpacity = interpolate(frame, [cue, cue + 6], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });

            return (
              <div
                key={i}
                style={{
                  background: 'rgba(12, 17, 24, 0.92)',
                  border: '1px solid rgba(25, 34, 48, 0.8)',
                  borderRadius: 16,
                  padding: '16px 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  opacity: cardOpacity,
                  transform: `translateY(${cardY}px) translateZ(${cardZ}px)`,
                  boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
                  transition: 'border-color 0.2s',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: 10,
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: 6,
                      background: `${card.color}22`,
                      color: card.color,
                      border: `1px solid ${card.color}44`,
                    }}
                  >
                    {card.scope}
                  </span>
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: 10,
                      color: '#64748b',
                    }}
                  >
                    {card.format} · {card.pages}
                  </span>
                </div>

                <div
                  style={{
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                    fontSize: 13,
                    fontWeight: 700,
                    color: '#f3f6fa',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {card.title}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderTop: '1px solid rgba(25, 34, 48, 0.6)',
                    paddingTop: 8,
                    fontSize: 10,
                    fontFamily: "'JetBrains Mono', monospace",
                    color: '#64748b',
                  }}
                >
                  <span>LibreOffice → PDF</span>
                  <span style={{ color: '#0ea585' }}>✓ Embedded</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
