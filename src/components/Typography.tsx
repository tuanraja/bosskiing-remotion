import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {PALETTE} from '../data/timeline';

interface DualHeadlineProps {
  lead: string;
  keyword: string;
  dark?: boolean;
  delay?: number;
  keywordSize?: number;
  align?: 'center' | 'left';
}

export const DualHeadline: React.FC<DualHeadlineProps> = ({
  lead,
  keyword,
  dark = false,
  delay = -8,
  keywordSize = 68,
  align = 'center',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const progress = spring({
    frame: frame - delay,
    fps,
    config: {damping: 16, stiffness: 150, mass: 0.8},
  });

  const translateY = interpolate(progress, [0, 1], [28, 0]);
  const opacity = interpolate(progress, [0, 0.4, 1], [0, 1, 1], {extrapolateRight: 'clamp'});

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: align === 'center' ? 'center' : 'flex-start',
        textAlign: align,
        transform: `translateY(${translateY}px)`,
        opacity,
      }}
    >
      <div
        style={{
          fontFamily: 'Plus Jakarta Sans, sans-serif',
          fontSize: 32,
          fontWeight: 500,
          color: dark ? 'rgba(248, 250, 252, 0.88)' : PALETTE.textMuted,
          letterSpacing: '-0.01em',
          marginBottom: 4,
        }}
      >
        {lead}
      </div>
      <div
        style={{
          fontFamily: 'Plus Jakarta Sans, sans-serif',
          fontSize: keywordSize,
          fontWeight: 800,
          color: PALETTE.blue,
          letterSpacing: '-0.03em',
          lineHeight: 1.04,
          textTransform: 'uppercase',
          textShadow: `0 0 28px ${PALETTE.blueGlow}, 0 4px 16px rgba(29, 99, 255, 0.2)`,
        }}
      >
        {keyword}
      </div>
    </div>
  );
};

interface FloatingPillProps {
  label: string;
  icon?: string;
  blurPx?: number;
  scale?: number;
  rotateDeg?: number;
  delay?: number;
  accent?: 'blue' | 'orange' | 'dark';
  style?: React.CSSProperties;
}

export const FloatingPill: React.FC<FloatingPillProps> = ({
  label,
  icon,
  blurPx = 0,
  scale = 1,
  rotateDeg = 0,
  delay = 0,
  accent = 'blue',
  style,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const pop = spring({
    frame: frame - delay,
    fps,
    config: {damping: 14, stiffness: 170, mass: 0.75},
  });

  const floatY = Math.sin((frame + delay * 3) * 0.06) * 5;
  const s = interpolate(pop, [0, 1], [0.7, scale]);
  const opacity = interpolate(pop, [0, 0.35, 1], [0, 1, blurPx > 0 ? 0.86 : 1], {
    extrapolateRight: 'clamp',
  });

  const accentColor =
    accent === 'orange' ? PALETTE.orange : accent === 'dark' ? PALETTE.textDark : PALETTE.blue;
  const bg =
    accent === 'dark' ? 'rgba(22, 27, 38, 0.92)' : 'rgba(255, 255, 255, 0.96)';
  const textColor = accent === 'dark' ? '#FFFFFF' : PALETTE.textDark;

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        padding: '14px 24px',
        borderRadius: 999,
        backgroundColor: bg,
        border: `2px solid ${accent === 'dark' ? 'rgba(255,255,255,0.14)' : '#E2E8F0'}`,
        boxShadow:
          blurPx > 0
            ? '0 10px 25px rgba(15, 23, 42, 0.12)'
            : '0 16px 36px rgba(29, 99, 255, 0.16), 0 4px 12px rgba(15, 23, 42, 0.08)',
        transform: `translateY(${floatY}px) scale(${s}) rotate(${rotateDeg}deg)`,
        filter: blurPx > 0 ? `blur(${blurPx}px)` : 'none',
        opacity,
        ...style,
      }}
    >
      {icon && (
        <span
          style={{
            width: 28,
            height: 28,
            borderRadius: 999,
            backgroundColor: accentColor,
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 15,
            fontWeight: 800,
          }}
        >
          {icon}
        </span>
      )}
      <span
        style={{
          fontFamily: 'Plus Jakarta Sans, sans-serif',
          fontSize: 25,
          fontWeight: 700,
          color: textColor,
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </span>
    </div>
  );
};
