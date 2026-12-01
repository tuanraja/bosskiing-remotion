import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {TECH_SAAS_COLORS} from './MotionPrimitives';

/**
 * Canonical 4-layer subject masking stack:
 *   1. Base full talking-head video
 *   2. behindSubject (text, floating cards, tag orbit behind the speaker's head)
 *   3. Foreground ProRes 4444 alpha matte wrapped inside <AbsoluteFill>
 *   4. frontOverlay (captions, CTA buttons, cursor in front of the speaker)
 */
export const MaskedTalkingHead: React.FC<{
  baseSrc: string;
  matteSrc?: string;
  startFrom?: number;
  endAt?: number;
  baseMuted?: boolean;
  vignetteOpacity?: number;
  behindSubject?: React.ReactNode;
  frontOverlay?: React.ReactNode;
}> = ({
  baseSrc,
  matteSrc,
  startFrom,
  endAt,
  baseMuted = false,
  vignetteOpacity = 0.25,
  behindSubject,
  frontOverlay,
}) => {
  return (
    <AbsoluteFill style={{backgroundColor: TECH_SAAS_COLORS.navyDeep, overflow: 'hidden'}}>
      {/* Layer 1: Base video */}
      <AbsoluteFill>
        <OffthreadVideo
          src={baseSrc}
          startFrom={startFrom}
          endAt={endAt}
          muted={baseMuted}
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      </AbsoluteFill>

      {/* Subtle top/bottom vignette to improve contrast for behind-head elements & captions */}
      {vignetteOpacity > 0 && (
        <AbsoluteFill
          style={{
            background: `linear-gradient(180deg, rgba(9, 17, 36, ${vignetteOpacity}) 0%, rgba(9, 17, 36, 0) 32%, rgba(9, 17, 36, 0) 70%, rgba(9, 17, 36, ${vignetteOpacity * 1.15}) 100%)`,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Layer 2: Elements placed behind the speaker's head */}
      {behindSubject && <AbsoluteFill>{behindSubject}</AbsoluteFill>}

      {/* Layer 3: Foreground alpha cutout — MUST stay inside <AbsoluteFill> to avoid drift */}
      {matteSrc && (
        <AbsoluteFill style={{pointerEvents: 'none'}}>
          <OffthreadVideo
            src={matteSrc}
            transparent
            muted
            startFrom={startFrom}
            endAt={endAt}
            style={{width: '100%', height: '100%', objectFit: 'cover'}}
          />
        </AbsoluteFill>
      )}

      {/* Layer 4: Foreground overlays (captions, CTA buttons, cursor) */}
      {frontOverlay && <AbsoluteFill>{frontOverlay}</AbsoluteFill>}
    </AbsoluteFill>
  );
};

/**
 * Animated radial mesh glow background for dark navy and light ice SaaS UI scenes.
 */
export const AmbientGlowBg: React.FC<{
  mode?: 'dark' | 'light';
  geometricAccents?: boolean;
  children?: React.ReactNode;
}> = ({mode = 'light', geometricAccents = false, children}) => {
  const frame = useCurrentFrame();
  const driftX = Math.sin(frame / 45) * 42;
  const driftY = Math.cos(frame / 55) * 36;

  const isDark = mode === 'dark';

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isDark ? TECH_SAAS_COLORS.navyDeep : TECH_SAAS_COLORS.lightBg,
        overflow: 'hidden',
      }}
    >
      {/* Top-left glow orb */}
      <div
        style={{
          position: 'absolute',
          left: -180 + driftX,
          top: -160 + driftY,
          width: 760,
          height: 760,
          borderRadius: '50%',
          background: isDark
            ? 'radial-gradient(circle, rgba(37, 99, 235, 0.42) 0%, rgba(14, 31, 68, 0) 68%)'
            : 'radial-gradient(circle, rgba(96, 165, 250, 0.36) 0%, rgba(238, 244, 255, 0) 70%)',
          pointerEvents: 'none',
        }}
      />

      {/* Bottom-right glow orb */}
      <div
        style={{
          position: 'absolute',
          right: -200 - driftX,
          bottom: -180 - driftY,
          width: 820,
          height: 820,
          borderRadius: '50%',
          background: isDark
            ? 'radial-gradient(circle, rgba(59, 130, 246, 0.34) 0%, rgba(9, 17, 36, 0) 70%)'
            : 'radial-gradient(circle, rgba(59, 130, 246, 0.3) 0%, rgba(238, 244, 255, 0) 70%)',
          pointerEvents: 'none',
        }}
      />

      {/* Optional crisp curved geometric corner accents (editorial cutaway style) */}
      {geometricAccents && (
        <>
          <svg
            width={340}
            height={340}
            viewBox="0 0 340 340"
            style={{position: 'absolute', top: -20, right: -20, pointerEvents: 'none'}}
          >
            <path d="M100 0 C150 95 245 125 340 120 L340 0 Z" fill="#0F172A" opacity={isDark ? 0.45 : 0.92} />
            <path
              d="M170 115 Q265 135 320 90 Q275 205 245 280 Q215 190 170 115 Z"
              fill={TECH_SAAS_COLORS.blue}
            />
          </svg>
          <svg
            width={320}
            height={320}
            viewBox="0 0 320 320"
            style={{position: 'absolute', bottom: -25, left: -25, pointerEvents: 'none'}}
          >
            <path d="M0 155 Q120 140 190 320 L0 320 Z" fill={TECH_SAAS_COLORS.blue} />
            <path d="M25 90 Q110 75 170 155 Q100 135 25 90 Z" fill="#0F172A" opacity={isDark ? 0.45 : 0.9} />
          </svg>
        </>
      )}

      {children}
    </AbsoluteFill>
  );
};

export type OrbitItem = {
  id: string;
  x: number;
  y: number;
  rotate?: number;
  delay?: number;
  content: React.ReactNode;
};

/**
 * Places staggered floating cards or pill tags around/behind the speaker's head
 * with focus-pull spring entrance and subtle ambient float.
 */
export const OrbitBehindHead: React.FC<{
  items: OrbitItem[];
  exitFrame?: number;
  floatAmplitude?: number;
}> = ({items, exitFrame, floatAmplitude = 6}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {items.map((item, idx) => {
        const delay = item.delay ?? idx * 3;
        const local = Math.max(0, frame - delay);
        const pop = spring({
          frame: local,
          fps,
          config: {damping: 15, stiffness: 160, mass: 0.8},
        });
        const exitT =
          exitFrame !== undefined
            ? interpolate(frame, [exitFrame, exitFrame + 8], [1, 0], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
                easing: Easing.in(Easing.cubic),
              })
            : 1;
        const blurPx =
          interpolate(local, [0, 10], [12, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }) +
          (1 - exitT) * 12;

        const floatY = Math.sin(frame / 18 + idx * 1.4) * floatAmplitude;
        const opacity = Math.min(1, pop * 1.35) * exitT;
        const scale = interpolate(pop, [0, 1], [0.76, 1]) * interpolate(exitT, [0, 1], [0.85, 1]);

        if (opacity <= 0.001) {
          return null;
        }

        return (
          <div
            key={item.id}
            style={{
              position: 'absolute',
              left: item.x,
              top: item.y + floatY,
              opacity,
              transform: `translate(-50%, -50%) scale(${scale.toFixed(4)}) rotate(${item.rotate ?? 0}deg)`,
              filter: blurPx > 0.35 ? `blur(${blurPx.toFixed(1)}px)` : 'none',
            }}
          >
            {item.content}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export type SfxCue = {
  frame: number;
  src: string;
  volume?: number;
  durationInFrames?: number;
};

/**
 * Declarative SFX cue track (whoosh, click, type, pop, chime).
 */
export const SfxCueTrack: React.FC<{cues: SfxCue[]}> = ({cues}) => {
  return (
    <>
      {cues.map((cue, idx) => (
        <Sequence
          key={`${cue.frame}-${idx}`}
          from={cue.frame}
          durationInFrames={cue.durationInFrames ?? 45}
        >
          <Audio src={cue.src} volume={cue.volume ?? 0.55} />
        </Sequence>
      ))}
    </>
  );
};

/**
 * Background music bed with automatic fade-in and fade-out.
 */
export const BgmTrack: React.FC<{
  src: string;
  volume?: number;
  fadeInFrames?: number;
  fadeOutFrames?: number;
  loop?: boolean;
}> = ({src, volume = 0.14, fadeInFrames = 20, fadeOutFrames = 30, loop = true}) => {
  const {durationInFrames} = useVideoConfig();

  return (
    <Audio
      src={src}
      loop={loop}
      volume={(f) => {
        const fadeIn = interpolate(f, [0, fadeInFrames], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        const fadeOut = interpolate(
          f,
          [Math.max(0, durationInFrames - fadeOutFrames), durationInFrames],
          [1, 0],
          {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }
        );
        return volume * fadeIn * fadeOut;
      }}
    />
  );
};
