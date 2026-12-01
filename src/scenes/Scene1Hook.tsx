import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {DualHeadline, FloatingPill} from '../components/Typography';
import {SAFE_ZONE} from '../data/timeline';

export const Scene1Hook: React.FC = () => {
  const frame = useCurrentFrame();

  // Badge group 1 (0 - 150): 100 Juta Pertama
  const showHookTitle = frame < 155;
  const hookOpacity = interpolate(frame, [130, 155], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Badge group 2 (145 - 315): Content Creator / Clipper / Gaji Manager
  const showRoles = frame >= 145 && frame < 325;
  const rolesOpacity = interpolate(frame, [145, 160, 300, 325], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Badge group 3 (315 - 480): Modal HP Kentang -> Sini gua ajarin
  const showPhoneHook = frame >= 315;
  const phoneHookOpacity = interpolate(frame, [315, 330, 465, 480], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: SAFE_ZONE.left,
          top: SAFE_ZONE.top + 30,
          width: SAFE_ZONE.width,
        }}
      >
        {showHookTitle && (
          <div style={{opacity: hookOpacity}}>
            <DualHeadline
              lead="Cara gua punya"
              keyword="100 JUTA PERTAMA"
              dark
              delay={-12}
              keywordSize={66}
            />
            <div style={{display: 'flex', justifyContent: 'center', marginTop: 28, gap: 16}}>
              <FloatingPill label="Umur 18 Tahun" icon="18" delay={8} accent="blue" />
              <FloatingPill label="@bosskiing" icon="★" delay={18} accent="dark" blurPx={1.5} scale={0.92} />
            </div>
          </div>
        )}

        {showRoles && (
          <div style={{opacity: rolesOpacity, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18}}>
            <DualHeadline
              lead="Full-time"
              keyword="CONTENT CLIPPER"
              dark
              delay={140}
              keywordSize={60}
            />
            <div style={{position: 'relative', width: '100%', height: 180, marginTop: 10}}>
              <FloatingPill
                label="Content Creator"
                icon="▶"
                delay={155}
                accent="dark"
                blurPx={2.5}
                scale={0.88}
                rotateDeg={-4}
                style={{position: 'absolute', left: 30, top: 10}}
              />
              <FloatingPill
                label="Gaji Setara Manager"
                icon="Rp"
                delay={180}
                accent="blue"
                scale={1.04}
                rotateDeg={2}
                style={{position: 'absolute', right: 30, top: 45}}
              />
            </div>
          </div>
        )}

        {showPhoneHook && (
          <div style={{opacity: phoneHookOpacity}}>
            <DualHeadline
              lead="Cuma modal"
              keyword="HP KENTANG"
              dark
              delay={310}
              keywordSize={66}
            />
            <div style={{display: 'flex', justifyContent: 'center', marginTop: 26}}>
              <FloatingPill label="Sini gua ajarin →" icon="✓" delay={335} accent="blue" />
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
