import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {TECH_SAAS_COLORS} from './MotionPrimitives';

export type CaptionSegment = {
  startFrame: number;
  endFrame: number;
  words: string[];
  /** Optional emphasis style for this segment */
  variant?: 'clean' | 'editorial-wide';
  /** Vertical placement so captions avoid colliding with cards or microphone */
  placement?: 'top' | 'upper-mid' | 'lower-mid' | 'bottom';
  /** Override theme when placed over light cutaway scenes */
  darkText?: boolean;
};

const PLACEMENT_TOP: Record<NonNullable<CaptionSegment['placement']>, string> = {
  top: '15%',
  'upper-mid': '24%',
  'lower-mid': '74%',
  bottom: '84%',
};

/**
 * Dynamic word-by-word talking-head caption track.
 * Supports clean centered phrases and ALL CAPS wide-tracking editorial lines.
 */
export const WordCaptionTrack: React.FC<{
  segments: CaptionSegment[];
  fontFamily: string;
  fontSize?: number;
  maxWidth?: number;
}> = ({segments, fontFamily, fontSize = 38, maxWidth = 860}) => {
  const frame = useCurrentFrame();

  const active = segments.find((seg) => frame >= seg.startFrame && frame < seg.endFrame);
  if (!active || active.words.length === 0) {
    return null;
  }

  const totalFrames = Math.max(1, active.endFrame - active.startFrame);
  const localFrame = frame - active.startFrame;
  const framesPerWord = totalFrames / active.words.length;
  const revealedCount = Math.min(active.words.length, Math.floor(localFrame / framesPerWord) + 1);

  const fadeOut = interpolate(frame, [active.endFrame - 4, active.endFrame], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const isEditorial = active.variant === 'editorial-wide';
  const top = PLACEMENT_TOP[active.placement ?? 'lower-mid'];
  const baseColor = active.darkText ? TECH_SAAS_COLORS.textDark : TECH_SAAS_COLORS.textLight;

  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top,
        transform: 'translate(-50%, -50%)',
        width: maxWidth,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        columnGap: isEditorial ? 16 : 12,
        rowGap: 8,
        textAlign: 'center',
        opacity: fadeOut,
        pointerEvents: 'none',
        zIndex: 35,
      }}
    >
      {active.words.slice(0, revealedCount).map((word, idx) => {
        const wordStart = idx * framesPerWord;
        const wordLocal = Math.max(0, localFrame - wordStart);
        const wordOpacity = interpolate(wordLocal, [0, 4], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.cubic),
        });
        const wordY = interpolate(wordLocal, [0, 5], [8, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.cubic),
        });
        const isCurrent = idx === revealedCount - 1;

        return (
          <span
            key={`${active.startFrame}-${idx}`}
            style={{
              fontFamily,
              fontSize: isEditorial ? Math.round(fontSize * 0.78) : fontSize,
              fontWeight: isEditorial ? 500 : 600,
              letterSpacing: isEditorial ? '0.2em' : '-0.01em',
              textTransform: isEditorial ? 'uppercase' : 'none',
              color: baseColor,
              opacity: isEditorial && !isCurrent ? wordOpacity * 0.78 : wordOpacity,
              transform: `translateY(${wordY.toFixed(1)}px)`,
              textShadow: active.darkText
                ? 'none'
                : '0 4px 18px rgba(9, 17, 36, 0.78), 0 1px 4px rgba(0, 0, 0, 0.65)',
              display: 'inline-block',
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

/**
 * Thin vertical side caption accent used in editorial cutaway frames.
 */
export const VerticalEdgeLabel: React.FC<{
  text: string;
  fontFamily: string;
  side?: 'left' | 'right';
  dark?: boolean;
  delay?: number;
}> = ({text, fontFamily, side = 'left', dark = false, delay = 0}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [delay, delay + 12], [0, 0.72], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        [side]: 24,
        top: '56%',
        transform: 'translateY(-50%)',
        writingMode: 'vertical-rl',
        textOrientation: 'mixed',
        fontFamily,
        fontSize: 20,
        fontWeight: 500,
        letterSpacing: '0.24em',
        textTransform: 'uppercase',
        color: dark ? 'rgba(248, 250, 252, 0.65)' : 'rgba(15, 23, 42, 0.55)',
        opacity,
        pointerEvents: 'none',
      }}
    >
      {text}
    </div>
  );
};
