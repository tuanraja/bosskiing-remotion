import React from 'react';
import {OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {IPhone} from '../components/IPhone';
import {LightUiBackdrop} from '../components/LightUiBackdrop';
import {DualHeadline, FloatingPill} from '../components/Typography';
import {ASSETS, SAFE_ZONE} from '../data/timeline';

export const Scene3Campaigns: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const tilt = spring({
    frame: frame + 6,
    fps,
    config: {damping: 16, stiffness: 120},
  });

  const rotateY = interpolate(tilt, [0, 1], [-12, -4]);
  const rotateX = interpolate(tilt, [0, 1], [6, 2]);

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
        <DualHeadline lead="Bebas pilih" keyword="CAMPAIGN CLIPPING" delay={-10} keywordSize={62} />

        <div
          style={{
            marginTop: 36,
            position: 'relative',
            perspective: 1200,
          }}
        >
          <div
            style={{
              transform: `rotateY(${rotateY}deg) rotateX(${rotateX}deg)`,
              transformStyle: 'preserve-3d',
            }}
          >
            <IPhone width={435}>
              <OffthreadVideo
                src={staticFile(ASSETS.campaignsScroll)}
                muted
                style={{width: '100%', height: '100%', objectFit: 'cover'}}
              />
            </IPhone>
          </div>

          <FloatingPill
            label="Bayaran Beragam"
            icon="Rp"
            delay={24}
            accent="blue"
            style={{position: 'absolute', right: -120, top: 180}}
          />
          <FloatingPill
            label="Tanpa Batas"
            icon="∞"
            delay={48}
            accent="orange"
            blurPx={1.5}
            scale={0.92}
            style={{position: 'absolute', left: -105, bottom: 230}}
          />
        </div>
      </div>
    </LightUiBackdrop>
  );
};
