import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {LightUiBackdrop} from '../components/LightUiBackdrop';
import {DualHeadline, FloatingPill} from '../components/Typography';
import {PALETTE, SAFE_ZONE} from '../data/timeline';

export const Scene4EminaMath: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const cardPop = spring({frame: frame + 6, fps, config: {damping: 15, stiffness: 150}});
  const mathProgress = interpolate(frame, [95, 210], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const eased = Math.pow(mathProgress, 0.75);

  const viewsCount = Math.round(eased * 1000000);
  const rupiahCount = Math.round(eased * 4000000);

  const formatNum = (n: number) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  return (
    <LightUiBackdrop>
      <div
        style={{
          position: 'absolute',
          left: SAFE_ZONE.left,
          top: SAFE_ZONE.top + 24,
          width: SAFE_ZONE.width,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <DualHeadline lead="Contoh bayaran" keyword="RP 4.000 / 1K VIEWS" delay={-10} keywordSize={60} />

        {/* Campaign Card */}
        <div
          style={{
            marginTop: 48,
            width: 780,
            padding: 36,
            borderRadius: 32,
            backgroundColor: PALETTE.lightSurface,
            border: `2px solid ${PALETTE.lightBorder}`,
            boxShadow: '0 24px 60px rgba(15, 23, 42, 0.1)',
            transform: `scale(${interpolate(cardPop, [0, 1], [0.92, 1])})`,
          }}
        >
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 18,
                  background: `linear-gradient(135deg, ${PALETTE.blue} 0%, #60A5FA 100%)`,
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'Plus Jakarta Sans, sans-serif',
                  fontSize: 28,
                  fontWeight: 800,
                }}
              >
                E
              </div>
              <div>
                <div
                  style={{
                    fontFamily: 'Plus Jakarta Sans, sans-serif',
                    fontSize: 30,
                    fontWeight: 800,
                    color: PALETTE.textDark,
                  }}
                >
                  Emina 20 Under 20
                </div>
                <div
                  style={{
                    fontFamily: 'Plus Jakarta Sans, sans-serif',
                    fontSize: 22,
                    fontWeight: 600,
                    color: PALETTE.textMuted,
                  }}
                >
                  Campaign Clipping Aktif
                </div>
              </div>
            </div>
            <div
              style={{
                padding: '10px 20px',
                borderRadius: 999,
                backgroundColor: PALETTE.blueSoft,
                color: PALETTE.blue,
                fontFamily: 'Plus Jakarta Sans, sans-serif',
                fontSize: 22,
                fontWeight: 800,
              }}
            >
              Rp4.000 / 1K
            </div>
          </div>

          {/* Synced Progress Bar + Counter */}
          <div style={{marginTop: 44}}>
            <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 14}}>
              <span
                style={{
                  fontFamily: 'Plus Jakarta Sans, sans-serif',
                  fontSize: 24,
                  fontWeight: 700,
                  color: PALETTE.textMuted,
                }}
              >
                Simulasi Views
              </span>
              <span
                style={{
                  fontFamily: 'Plus Jakarta Sans, sans-serif',
                  fontSize: 28,
                  fontWeight: 800,
                  color: PALETTE.textDark,
                }}
              >
                {formatNum(viewsCount)} Views
              </span>
            </div>

            <div
              style={{
                width: '100%',
                height: 22,
                borderRadius: 999,
                backgroundColor: '#E2E8F0',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${Math.round(eased * 100)}%`,
                  height: '100%',
                  borderRadius: 999,
                  background: `linear-gradient(90deg, ${PALETTE.blue} 0%, #3B82F6 100%)`,
                  boxShadow: `0 0 18px ${PALETTE.blueGlow}`,
                }}
              />
            </div>
          </div>

          {/* Result Box */}
          <div
            style={{
              marginTop: 40,
              padding: '28px 32px',
              borderRadius: 24,
              backgroundColor: '#F8FAFC',
              border: `2px solid ${PALETTE.blue}`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: 'Plus Jakarta Sans, sans-serif',
                  fontSize: 22,
                  fontWeight: 600,
                  color: PALETTE.textMuted,
                }}
              >
                Estimasi Bayaran
              </div>
              <div
                style={{
                  fontFamily: 'Plus Jakarta Sans, sans-serif',
                  fontSize: 54,
                  fontWeight: 800,
                  color: PALETTE.blue,
                  letterSpacing: '-0.02em',
                }}
              >
                Rp {formatNum(rupiahCount)}
              </div>
            </div>
            <div
              style={{
                padding: '12px 22px',
                borderRadius: 16,
                backgroundColor: PALETTE.orangeSoft,
                color: PALETTE.orange,
                fontFamily: 'Plus Jakarta Sans, sans-serif',
                fontSize: 22,
                fontWeight: 800,
              }}
            >
              ≈ UMR Jakarta
            </div>
          </div>
        </div>

        <div style={{marginTop: 42}}>
          <FloatingPill label="1 Video Viral = Jutaan Rupiah" icon="✓" delay={210} accent="blue" />
        </div>
      </div>
    </LightUiBackdrop>
  );
};
