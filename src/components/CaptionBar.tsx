import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {CAPTION_PAGES} from '../data/captions';
import {PALETTE, SAFE_ZONE} from '../data/timeline';

export const CaptionBar: React.FC = () => {
  const frame = useCurrentFrame();

  const activePage = CAPTION_PAGES.find(
    (p) => frame >= p.startFrame && frame <= p.endFrame
  );

  if (!activePage || activePage.words.length === 0) {
    return null;
  }

  const totalChars = activePage.words.reduce((acc, w) => acc + w.text.length + 1, 0);
  const fontSize = Math.max(28, Math.min(40, Math.round(760 / Math.max(12, totalChars * 0.72))));

  const enterScale = interpolate(
    frame,
    [activePage.startFrame, activePage.startFrame + 5],
    [0.94, 1],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}
  );
  const enterOpacity = interpolate(
    frame,
    [activePage.startFrame, activePage.startFrame + 4],
    [0.2, 1],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}
  );

  return (
    <div
      style={{
        position: 'absolute',
        left: SAFE_ZONE.left,
        width: SAFE_ZONE.width,
        top: 1475,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 80,
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          padding: '12px 24px',
          borderRadius: 999,
          backgroundColor: 'rgba(255, 255, 255, 0.96)',
          border: `1.5px solid ${PALETTE.lightBorder}`,
          boxShadow: '0 14px 34px rgba(15, 23, 42, 0.16)',
          transform: `scale(${enterScale})`,
          opacity: enterOpacity,
          maxWidth: SAFE_ZONE.width - 24,
        }}
      >
        {activePage.words.map((word, idx) => {
          const isActive = frame >= word.startFrame && frame <= word.endFrame;
          return (
            <span
              key={`${word.text}-${idx}`}
              style={{
                fontFamily: 'Plus Jakarta Sans, sans-serif',
                fontSize,
                fontWeight: isActive ? 800 : 700,
                whiteSpace: 'nowrap',
                padding: isActive ? '4px 14px' : '4px 2px',
                borderRadius: 999,
                backgroundColor: isActive ? PALETTE.blue : 'transparent',
                color: isActive ? '#FFFFFF' : PALETTE.textMuted,
                boxShadow: isActive ? `0 4px 14px ${PALETTE.blueGlow}` : 'none',
              }}
            >
              {word.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
