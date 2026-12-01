import React from 'react';
import {Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {IPhone} from '../components/IPhone';
import {LightUiBackdrop} from '../components/LightUiBackdrop';
import {DualHeadline} from '../components/Typography';
import {ASSETS, PALETTE, SAFE_ZONE} from '../data/timeline';

const METHODS = [
  {name: 'Dana', badge: 'DANA', color: '#118EEA'},
  {name: 'BCA', badge: 'BCA', color: '#00529C'},
  {name: 'GoPay', badge: 'gopay', color: '#00AED6'},
  {name: 'ShopeePay', badge: 'SPay', color: '#EE4D2D'},
];

export const Scene6Withdraw: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const phonePop = spring({frame: frame + 6, fps, config: {damping: 15, stiffness: 145}});
  const sheetPop = spring({frame: frame - 155, fps, config: {damping: 15, stiffness: 160}});
  const cashProgress = interpolate(frame, [245, 330], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const easedCash = Math.pow(cashProgress, 0.75);
  const currentBalance = 19883 + Math.round(easedCash * 4000000);
  const formatRp = (n: number) => 'Rp' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  const showCashBoost = frame >= 235;

  return (
    <LightUiBackdrop>
      <div
        style={{
          position: 'absolute',
          left: SAFE_ZONE.left,
          top: SAFE_ZONE.top + 36,
          width: SAFE_ZONE.width,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <DualHeadline lead="Cairin cuan lewat" keyword="MENU DOMPET" delay={-10} keywordSize={62} />

        <div
          style={{
            marginTop: 28,
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            transform: `scale(${interpolate(phonePop, [0, 1], [0.92, 1])})`,
          }}
        >
          <IPhone width={390}>
            <OffthreadVideo
              src={staticFile(ASSETS.withdrawFlow)}
              muted
              style={{width: '100%', height: '100%', objectFit: 'cover'}}
            />
          </IPhone>

          {/* Exact "Pilih Metode Withdraw" app layout card (matching 49380.png) */}
          {frame >= 150 && !showCashBoost && (
            <div
              style={{
                position: 'absolute',
                right: 12,
                bottom: 50,
                width: 400,
                padding: '20px 18px',
                borderRadius: 26,
                backgroundColor: '#16181D',
                border: '1.5px solid rgba(255,255,255,0.12)',
                boxShadow: '0 24px 54px rgba(0,0,0,0.45)',
                transform: `translateY(${interpolate(sheetPop, [0, 1], [60, 0])}px) scale(${interpolate(sheetPop, [0, 1], [0.92, 1])})`,
                opacity: interpolate(sheetPop, [0, 0.4, 1], [0, 1, 1], {extrapolateRight: 'clamp'}),
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 4,
                  borderRadius: 999,
                  backgroundColor: '#3A3F4B',
                  margin: '0 auto 14px',
                }}
              />
              <div
                style={{
                  fontFamily: 'Plus Jakarta Sans, sans-serif',
                  fontSize: 22,
                  fontWeight: 800,
                  color: '#FFFFFF',
                  marginBottom: 14,
                }}
              >
                Pilih Metode Withdraw
              </div>
              <div style={{display: 'flex', flexDirection: 'column', gap: 10}}>
                {METHODS.map((m, idx) => {
                  const isHighlighted = frame >= 175 + idx * 14 && frame < 175 + (idx + 1) * 14;
                  return (
                    <div
                      key={m.name}
                      style={{
                        padding: '10px 14px',
                        borderRadius: 14,
                        backgroundColor: isHighlighted ? '#232834' : '#1E2128',
                        border: isHighlighted ? `1.5px solid ${PALETTE.blue}` : '1px solid rgba(255,255,255,0.06)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
                        <div
                          style={{
                            width: 68,
                            height: 30,
                            borderRadius: 999,
                            backgroundColor: '#FFFFFF',
                            color: m.color,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontFamily: 'Plus Jakarta Sans, sans-serif',
                            fontSize: 13,
                            fontWeight: 800,
                          }}
                        >
                          {m.badge}
                        </div>
                        <span
                          style={{
                            fontFamily: 'Plus Jakarta Sans, sans-serif',
                            fontSize: 19,
                            fontWeight: 700,
                            color: '#FFFFFF',
                          }}
                        >
                          {m.name}
                        </span>
                      </div>
                      <span style={{color: '#94A3B8', fontSize: 18, fontWeight: 700}}>›</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Animated Money Increasing Card after withdraw ("langsung masuk ke rekening") */}
          {showCashBoost && (
            <div
              style={{
                position: 'absolute',
                right: 12,
                bottom: 90,
                width: 430,
                padding: '24px 26px',
                borderRadius: 26,
                backgroundColor: '#14171F',
                border: `2px solid ${PALETTE.green}`,
                boxShadow: '0 24px 60px rgba(16, 185, 129, 0.3)',
              }}
            >
              <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10}}>
                <span
                  style={{
                    fontFamily: 'Plus Jakarta Sans, sans-serif',
                    fontSize: 18,
                    fontWeight: 600,
                    color: '#94A3B8',
                  }}
                >
                  Saldo Tersedia
                </span>
                <span
                  style={{
                    padding: '4px 12px',
                    borderRadius: 999,
                    backgroundColor: 'rgba(16, 185, 129, 0.16)',
                    color: PALETTE.green,
                    fontFamily: 'Plus Jakarta Sans, sans-serif',
                    fontSize: 16,
                    fontWeight: 800,
                  }}
                >
                  +Rp4.000.000 Masuk ✓
                </span>
              </div>
              <div
                style={{
                  fontFamily: 'Plus Jakarta Sans, sans-serif',
                  fontSize: 44,
                  fontWeight: 800,
                  color: '#FF7A38',
                  letterSpacing: '-0.02em',
                }}
              >
                {formatRp(currentBalance)}
              </div>
              <div style={{marginTop: 12, display: 'flex', alignItems: 'center', gap: 10}}>
                <Img
                  src={staticFile(ASSETS.walletScreenshot)}
                  style={{width: 48, height: 48, borderRadius: 10, objectFit: 'cover', border: '1px solid rgba(255,255,255,0.15)'}}
                />
                <span
                  style={{
                    fontFamily: 'Plus Jakarta Sans, sans-serif',
                    fontSize: 16,
                    fontWeight: 600,
                    color: '#CBD5E1',
                  }}
                >
                  Langsung cair ke DANA / BCA / GoPay
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </LightUiBackdrop>
  );
};
