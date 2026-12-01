import React from 'react';
import {AbsoluteFill, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {IPhone} from '../components/IPhone';
import {LightUiBackdrop} from '../components/LightUiBackdrop';
import {DualHeadline, FloatingPill} from '../components/Typography';
import {ASSETS, PALETTE, SAFE_ZONE} from '../data/timeline';

export const Scene2Download: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // Phase A: 0 - 135 (App Store search 49353.mp4)
  // Phase B: 135 - 315 (Google login 49356.mp4 + social pills)
  const isPhaseB = frame >= 135;

  const phoneScale = spring({
    frame: frame + 6,
    fps,
    config: {damping: 15, stiffness: 140},
  });

  const phaseBTransition = interpolate(frame, [130, 145], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const typedText = 'konten.com'.slice(0, Math.min(10, Math.max(0, Math.floor((frame - 12) / 3))));

  return (
    <LightUiBackdrop>
      <div
        style={{
          position: 'absolute',
          left: SAFE_ZONE.left,
          top: SAFE_ZONE.top + 16,
          width: SAFE_ZONE.width,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        {!isPhaseB ? (
          <DualHeadline lead="Langkah pertama, cari" keyword="KONTEN.COM" delay={-10} keywordSize={66} />
        ) : (
          <DualHeadline lead="Daftar pakai" keyword="AKUN GOOGLE" delay={130} keywordSize={64} />
        )}

        {/* Search bar pill in Phase A */}
        {!isPhaseB && (
          <div
            style={{
              marginTop: 22,
              width: 620,
              height: 66,
              borderRadius: 999,
              backgroundColor: PALETTE.lightSurface,
              border: `2px solid ${PALETTE.blue}`,
              boxShadow: `0 12px 30px ${PALETTE.blueGlow}`,
              display: 'flex',
              alignItems: 'center',
              padding: '0 26px',
              gap: 14,
            }}
          >
            <span style={{fontSize: 26, color: PALETTE.blue, fontWeight: 800}}>⌕</span>
            <span
              style={{
                fontFamily: 'Plus Jakarta Sans, sans-serif',
                fontSize: 28,
                fontWeight: 700,
                color: PALETTE.textDark,
              }}
            >
              {typedText}
              <span style={{color: PALETTE.blue}}>|</span>
            </span>
          </div>
        )}

        {/* Center iPhone Mockup */}
        <div
          style={{
            marginTop: isPhaseB ? 34 : 24,
            position: 'relative',
            transform: `scale(${interpolate(phoneScale, [0, 1], [0.92, 1])})`,
          }}
        >
          <IPhone width={420}>
            <AbsoluteFill style={{opacity: 1 - phaseBTransition}}>
              <OffthreadVideo
                src={staticFile(ASSETS.appStoreSearch)}
                muted
                style={{width: '100%', height: '100%', objectFit: 'cover'}}
              />
            </AbsoluteFill>
            <AbsoluteFill style={{opacity: phaseBTransition}}>
              <OffthreadVideo
                src={staticFile(ASSETS.googleLogin)}
                muted
                style={{width: '100%', height: '100%', objectFit: 'cover'}}
              />
            </AbsoluteFill>
          </IPhone>

          {/* Floating DoF Social Pills in Phase B */}
          {isPhaseB && (
            <>
              <FloatingPill
                label="TikTok"
                icon="♪"
                delay={165}
                accent="dark"
                style={{position: 'absolute', left: -115, top: 210}}
              />
              <FloatingPill
                label="Instagram"
                icon="◎"
                delay={185}
                accent="orange"
                blurPx={1.5}
                scale={0.94}
                style={{position: 'absolute', right: -125, top: 340}}
              />
              <FloatingPill
                label="YouTube"
                icon="▶"
                delay={205}
                accent="blue"
                blurPx={2.5}
                scale={0.88}
                style={{position: 'absolute', left: -95, bottom: 210}}
              />
            </>
          )}
        </div>
      </div>
    </LightUiBackdrop>
  );
};
