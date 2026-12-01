import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {PALETTE} from '../data/timeline';

interface LightUiBackdropProps {
  children: React.ReactNode;
  rackFocusInFrames?: number;
}

export const LightUiBackdrop: React.FC<LightUiBackdropProps> = ({
  children,
  rackFocusInFrames = 10,
}) => {
  const frame = useCurrentFrame();
  const blur = interpolate(frame, [0, rackFocusInFrames], [14, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const scale = interpolate(frame, [0, rackFocusInFrames], [1.04, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 25%, #FFFFFF 0%, ${PALETTE.lightBg} 65%, #E8EFFC 100%)`,
        overflow: 'hidden',
      }}
    >
      {/* Subtle SaaS dot grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'radial-gradient(rgba(29, 99, 255, 0.08) 1.5px, transparent 1.5px)',
          backgroundSize: '32px 32px',
          opacity: 0.75,
        }}
      />
      {/* Content with rack-focus entrance */}
      <AbsoluteFill
        style={{
          filter: blur > 0.2 ? `blur(${blur}px)` : 'none',
          transform: `scale(${scale})`,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
