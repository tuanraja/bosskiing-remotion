import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {LightUiBackdrop} from '../components/LightUiBackdrop';
import {DualHeadline} from '../components/Typography';
import {PALETTE, SAFE_ZONE} from '../data/timeline';

const STEPS = [
  {
    num: '01',
    title: 'Join Campaign',
    desc: 'Pilih campaign yang cocok & klik Join',
    badge: '✓ Terdaftar',
    triggerFrame: 35,
  },
  {
    num: '02',
    title: 'Baca Brief & Edit',
    desc: 'Ikuti aturan konten & edit di HP',
    badge: '✓ Siap Edit',
    triggerFrame: 120,
  },
  {
    num: '03',
    title: 'Posting ke Sosmed',
    desc: 'Upload ke TikTok, IG, atau Shorts',
    badge: '✓ Aktif',
    triggerFrame: 215,
  },
];

export const Scene5Workflow: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // Animated SaaS cursor moving down the 3 cards
  const cursorY = interpolate(frame, [20, 60, 110, 150, 200, 240], [280, 340, 520, 560, 740, 770], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cursorX = interpolate(frame, [20, 60, 150, 240], [560, 640, 620, 650], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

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
        <DualHeadline lead="Cara kerjain" keyword="CAMPAIGN" delay={-10} keywordSize={68} />

        <div
          style={{
            marginTop: 48,
            width: 780,
            display: 'flex',
            flexDirection: 'column',
            gap: 28,
            position: 'relative',
          }}
        >
          {STEPS.map((step, idx) => {
            const isActive = frame >= step.triggerFrame;
            const pop = spring({
              frame: frame - (idx * 12 - 6),
              fps,
              config: {damping: 16, stiffness: 150},
            });

            return (
              <div
                key={step.num}
                style={{
                  padding: '32px 34px',
                  borderRadius: 28,
                  backgroundColor: PALETTE.lightSurface,
                  border: `2.5px solid ${isActive ? PALETTE.blue : PALETTE.lightBorder}`,
                  boxShadow: isActive
                    ? `0 20px 44px ${PALETTE.blueGlow}`
                    : '0 10px 28px rgba(15, 23, 42, 0.06)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  transform: `scale(${interpolate(pop, [0, 1], [0.94, 1])})`,
                }}
              >
                <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
                  <div
                    style={{
                      width: 68,
                      height: 68,
                      borderRadius: 20,
                      backgroundColor: isActive ? PALETTE.blue : PALETTE.blueSoft,
                      color: isActive ? '#FFFFFF' : PALETTE.blue,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: 'Plus Jakarta Sans, sans-serif',
                      fontSize: 28,
                      fontWeight: 800,
                    }}
                  >
                    {step.num}
                  </div>
                  <div>
                    <div
                      style={{
                        fontFamily: 'Plus Jakarta Sans, sans-serif',
                        fontSize: 32,
                        fontWeight: 800,
                        color: PALETTE.textDark,
                      }}
                    >
                      {step.title}
                    </div>
                    <div
                      style={{
                        fontFamily: 'Plus Jakarta Sans, sans-serif',
                        fontSize: 22,
                        fontWeight: 500,
                        color: PALETTE.textMuted,
                        marginTop: 4,
                      }}
                    >
                      {step.desc}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    padding: '10px 18px',
                    borderRadius: 999,
                    backgroundColor: isActive ? PALETTE.blue : '#F1F5F9',
                    color: isActive ? '#FFFFFF' : PALETTE.textMuted,
                    fontFamily: 'Plus Jakarta Sans, sans-serif',
                    fontSize: 20,
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {step.badge}
                </div>
              </div>
            );
          })}
        </div>

        {/* Clean SaaS pointer arrow */}
        <div
          style={{
            position: 'absolute',
            left: cursorX,
            top: cursorY,
            width: 36,
            height: 36,
            pointerEvents: 'none',
            filter: 'drop-shadow(0 6px 12px rgba(15, 23, 42, 0.25))',
          }}
        >
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
            <path
              d="M4 3L19 11L12.5 13.5L10 20L4 3Z"
              fill={PALETTE.textDark}
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </LightUiBackdrop>
  );
};
