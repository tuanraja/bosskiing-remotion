import React from 'react';
import {AbsoluteFill, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {IPhone} from '../components/IPhone';
import {LightUiBackdrop} from '../components/LightUiBackdrop';
import {DualHeadline, FloatingPill} from '../components/Typography';
import {ASSETS, PALETTE, SAFE_ZONE} from '../data/timeline';

export const Scene7Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // 0 - 75: Dark Talking Head ("Jadi bener-bener segampang itu")
  // 75 - 220: Light UI App Store Rating Video (49354.mp4) ("4.8★ Terbukti di App Store")
  // 220 - 355: Light UI @ayahitoo_ Prompt Bar ("Komen aja BELAJAR")
  // 355 - 434: Dark Talking Head ("Jangan lupa follow gua, sikat!")
  const isDarkTalking = frame < 75 || frame >= 355;
  const isRatingPhase = frame >= 75 && frame < 220;

  const promptPop = spring({
    frame: frame - 224,
    fps,
    config: {damping: 15, stiffness: 150},
  });

  const typed = 'BELAJAR'.slice(0, Math.min(7, Math.max(0, Math.floor((frame - 245) / 5))));

  if (isDarkTalking) {
    return (
      <AbsoluteFill style={{pointerEvents: 'none'}}>
        <div
          style={{
            position: 'absolute',
            left: SAFE_ZONE.left,
            top: SAFE_ZONE.top + 48,
            width: SAFE_ZONE.width,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          {frame < 75 ? (
            <DualHeadline lead="Bener-bener" keyword="SEGAMPANG ITU" dark delay={-8} keywordSize={64} />
          ) : (
            <>
              <DualHeadline lead="Jangan lupa" keyword="FOLLOW @BOSSKIING" dark delay={350} keywordSize={54} />
              <div style={{marginTop: 26}}>
                <FloatingPill label="Sikat! 🔥" icon="▶" delay={375} accent="blue" />
              </div>
            </>
          )}
        </div>
      </AbsoluteFill>
    );
  }

  if (isRatingPhase) {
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
          <DualHeadline lead="Rating tinggi di" keyword="APP STORE 4.8★" delay={70} keywordSize={60} />

          <div style={{marginTop: 26, position: 'relative'}}>
            <IPhone width={390}>
              <OffthreadVideo
                src={staticFile(ASSETS.appStoreReview)}
                muted
                style={{width: '100%', height: '100%', objectFit: 'cover'}}
              />
            </IPhone>
            <FloatingPill
              label="512+ Penilaian"
              icon="★"
              delay={95}
              accent="orange"
              style={{position: 'absolute', right: -120, top: 200}}
            />
          </div>
        </div>
      </LightUiBackdrop>
    );
  }

  return (
    <LightUiBackdrop>
      <div
        style={{
          position: 'absolute',
          left: SAFE_ZONE.left,
          top: SAFE_ZONE.top + 48,
          width: SAFE_ZONE.width,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <DualHeadline lead="Mau belajar bareng? Komen" keyword="BELAJAR" delay={215} keywordSize={74} />

        <div
          style={{
            marginTop: 64,
            width: 780,
            padding: '28px 32px',
            borderRadius: 32,
            backgroundColor: PALETTE.lightSurface,
            border: `2px solid ${PALETTE.lightBorder}`,
            boxShadow: '0 26px 64px rgba(15, 23, 42, 0.12)',
            transform: `scale(${interpolate(promptPop, [0, 1], [0.92, 1])})`,
          }}
        >
          <div
            style={{
              fontFamily: 'Plus Jakarta Sans, sans-serif',
              fontSize: 34,
              fontWeight: 700,
              color: PALETTE.textDark,
              minHeight: 48,
            }}
          >
            {typed || 'Ketik komentar...'}
            <span style={{color: PALETTE.blue}}>|</span>
          </div>

          <div
            style={{
              marginTop: 26,
              paddingTop: 20,
              borderTop: `1.5px solid ${PALETTE.lightBorder}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
              <div
                style={{
                  padding: '8px 18px',
                  borderRadius: 999,
                  backgroundColor: PALETTE.blueSoft,
                  color: PALETTE.blue,
                  fontFamily: 'Plus Jakarta Sans, sans-serif',
                  fontSize: 22,
                  fontWeight: 800,
                }}
              >
                ✓ Link Komunitas Gratis
              </div>
              <div
                style={{
                  padding: '8px 18px',
                  borderRadius: 999,
                  backgroundColor: PALETTE.orangeSoft,
                  color: PALETTE.orange,
                  fontFamily: 'Plus Jakarta Sans, sans-serif',
                  fontSize: 22,
                  fontWeight: 800,
                }}
              >
                @bosskiing
              </div>
            </div>

            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 16,
                backgroundColor: PALETTE.blue,
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 26,
                fontWeight: 800,
                boxShadow: `0 8px 20px ${PALETTE.blueGlow}`,
              }}
            >
              ↑
            </div>
          </div>
        </div>

        <div style={{position: 'relative', width: '100%', height: 220, marginTop: 36}}>
          <FloatingPill
            label="Belajar Bareng"
            icon="★"
            delay={250}
            accent="blue"
            style={{position: 'absolute', left: 50, top: 20}}
          />
          <FloatingPill
            label="Gratis Join"
            icon="✓"
            delay={275}
            accent="orange"
            blurPx={1.5}
            scale={0.92}
            style={{position: 'absolute', right: 50, top: 75}}
          />
        </div>
      </div>
    </LightUiBackdrop>
  );
};
