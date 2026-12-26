import React from 'react';
import { interpolate, useCurrentFrame, Easing } from 'remotion';

export const SCENE_6_DEFAULTS = {
  kicker: 'ENTERPRISE GOVERNANCE',
  title: 'Role-Based Access & Audit Trail',
};

export const Scene6GovernanceAudit: React.FC<Partial<typeof SCENE_6_DEFAULTS>> = (props) => {
  const frame = useCurrentFrame();
  const { kicker, title } = { ...SCENE_6_DEFAULTS, ...props };

  const enterProgress = interpolate(frame, [0, 25], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const zoom = interpolate(frame, [0, 120], [0.96, 1.02], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.linear,
  });

  const ROLES = [
    { name: 'Member', scope: 'Private Docs Only', color: '#94a3b8', badge: 'Tier 1' },
    { name: 'Senior Member', scope: 'Team Scope Uploads', color: '#38bdf8', badge: 'Tier 2' },
    { name: 'Team Leader', scope: 'Public Uploads + Team Roles', color: '#0ea585', badge: 'Tier 3' },
    { name: 'Admin', scope: 'Workspace Audit & Team Cascades', color: '#f59e0b', badge: 'Tier 4' },
  ];

  const AUDIT_LOGS = [
    { event: 'ROLE_PROMOTION', user: 'admin@docnexus.com', target: 'u.kaushik@docnexus.com', delta: 'Member → Team Leader', time: '14:38:02' },
    { event: 'SCOPE_ELEVATION', user: 't.leader@docnexus.com', target: 'SOC2_TypeII_Report.pdf', delta: 'Team → Public', time: '14:35:19' },
    { event: 'DOCUMENT_INGESTED', user: 'u.kaushik@docnexus.com', target: 'Master_Services_Agreement.pdf', delta: '48 pages chunked', time: '14:30:44' },
    { event: 'SECURITY_AUDIT', user: 'system_daemon', target: 'Crypto_Key_Rotation', delta: 'Zero Key Leak · Verified', time: '14:00:00' },
  ];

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
        padding: '0 100px',
      }}
    >
      {/* Background Radial Glow */}
      <div
        style={{
          position: 'absolute',
          width: 800,
          height: 800,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(245, 158, 11, 0.08) 0%, rgba(6, 9, 14, 0) 70%)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          width: 1200,
          display: 'flex',
          flexDirection: 'column',
          gap: 28,
          opacity: enterProgress,
          transform: `scale(${zoom})`,
          zIndex: 20,
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <span
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 12,
                fontWeight: 700,
                color: '#f59e0b',
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
              }}
            >
              {kicker}
            </span>
            <h2
              style={{
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                fontSize: 34,
                fontWeight: 800,
                color: '#f3f6fa',
                marginTop: 4,
              }}
            >
              {title}
            </h2>
          </div>

          <div
            style={{
              padding: '8px 16px',
              borderRadius: 12,
              background: 'rgba(14, 165, 133, 0.15)',
              border: '1px solid rgba(14, 165, 133, 0.3)',
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 12,
              fontWeight: 700,
              color: '#34d399',
            }}
          >
            ● Strict Server-Side Enforcement
          </div>
        </div>

        {/* 4 Permission Tiers */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          {ROLES.map((role, i) => {
            const roleStagger = interpolate(frame, [15 + i * 8, 30 + i * 8], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            });

            return (
              <div
                key={i}
                style={{
                  background: 'rgba(12, 17, 24, 0.94)',
                  border: `1.5px solid ${role.color}44`,
                  borderRadius: 18,
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  opacity: roleStagger,
                  transform: `translateY(${(1 - roleStagger) * 20}px)`,
                  boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: 10,
                      fontWeight: 700,
                      color: role.color,
                      padding: '2px 8px',
                      borderRadius: 6,
                      background: `${role.color}15`,
                    }}
                  >
                    {role.badge}
                  </span>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: role.color }} />
                </div>
                <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 16, fontWeight: 800, color: '#f3f6fa' }}>
                  {role.name}
                </div>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#94a3b8', lineHeight: 1.4 }}>
                  {role.scope}
                </div>
              </div>
            );
          })}
        </div>

        {/* Immutable Audit Trail Records */}
        <div
          style={{
            background: 'rgba(12, 17, 24, 0.96)',
            border: '1px solid rgba(25, 34, 48, 0.9)',
            borderRadius: 20,
            padding: '24px 28px',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            boxShadow: '0 16px 40px rgba(0,0,0,0.6)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, fontWeight: 700, color: '#f3f6fa' }}>
              IMMUTABLE AUDIT LEDGER
            </span>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#34d399', fontWeight: 600 }}>
              ✓ Tamper-Resistant Log Stream
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {AUDIT_LOGS.map((log, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'rgba(18, 25, 36, 0.8)',
                  border: '1px solid rgba(25, 34, 48, 0.7)',
                  borderRadius: 12,
                  padding: '12px 18px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: 10,
                      fontWeight: 700,
                      color: '#0ea585',
                      padding: '2px 8px',
                      borderRadius: 6,
                      background: 'rgba(14, 165, 133, 0.15)',
                    }}
                  >
                    {log.event}
                  </span>
                  <span style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 13, fontWeight: 600, color: '#f3f6fa' }}>
                    {log.target}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: '#94a3b8' }}>
                    {log.delta}
                  </span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#64748b' }}>
                    {log.time}
                  </span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#34d399', fontWeight: 700 }}>
                    ● VERIFIED
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
