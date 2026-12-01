import React, {useId} from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from '@remotion/transitions';

export const TECH_SAAS_COLORS = {
  blue: '#2563EB',
  blueBright: '#3B82F6',
  blueSoft: '#60A5FA',
  blueGlow: 'rgba(59, 130, 246, 0.58)',
  navyDeep: '#091124',
  navyMid: '#0E1F44',
  darkCard: '#141B2D',
  darkGlass: 'rgba(18, 28, 52, 0.72)',
  darkBorder: 'rgba(148, 163, 184, 0.22)',
  lightBg: '#EEF4FF',
  lightBgAlt: '#DCEBFF',
  lightCard: '#FFFFFF',
  lightBorder: 'rgba(15, 23, 42, 0.08)',
  textDark: '#0F172A',
  textMuted: '#64748B',
  textLight: '#F8FAFC',
  accentOrange: '#D97757',
};

/**
 * Lightweight directional motion blur using native SVG feGaussianBlur(dx, dy).
 * Runs in 2D Chromium without WebGL/swangle or multi-sample DOM duplication.
 */
export const DirectionalBlur: React.FC<{
  dx: number;
  dy: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({dx, dy, children, style}) => {
  const rawId = useId();
  const filterId = `mb-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const active = dx > 0.6 || dy > 0.6;

  return (
    <div style={{position: 'relative', ...style}}>
      {active && (
        <svg
          width={0}
          height={0}
          style={{position: 'absolute', width: 0, height: 0, pointerEvents: 'none'}}
          aria-hidden="true"
        >
          <defs>
            <filter id={filterId} x="-35%" y="-35%" width="170%" height="170%">
              <feGaussianBlur
                in="SourceGraphic"
                stdDeviation={`${dx.toFixed(1)} ${dy.toFixed(1)}`}
              />
            </filter>
          </defs>
        </svg>
      )}
      <div style={{width: '100%', height: '100%', filter: active ? `url(#${filterId})` : 'none'}}>
        {children}
      </div>
    </div>
  );
};

export type FastSlideProps = {
  direction: 'from-bottom' | 'from-top' | 'from-right' | 'from-left';
  maxBlur?: number;
};

const FastSlidePresentation: React.FC<TransitionPresentationComponentProps<FastSlideProps>> = ({
  children,
  presentationDirection,
  presentationProgress,
  passedProps: {direction, maxBlur = 26},
}) => {
  const eased = Easing.inOut(Easing.cubic)(presentationProgress);
  const vel = Math.sin(presentationProgress * Math.PI);
  const blurAmount = vel * maxBlur;

  const isEntering = presentationDirection === 'entering';
  const isVertical = direction === 'from-bottom' || direction === 'from-top';
  const sign = direction === 'from-bottom' || direction === 'from-right' ? 1 : -1;

  const offsetPct = isEntering ? sign * (1 - eased) * 100 : -sign * eased * 100;
  const transform = isVertical ? `translateY(${offsetPct}%)` : `translateX(${offsetPct}%)`;

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <DirectionalBlur
        dx={isVertical ? 0 : blurAmount}
        dy={isVertical ? blurAmount : 0}
        style={{position: 'absolute', inset: 0, transform}}
      >
        {children}
      </DirectionalBlur>
    </AbsoluteFill>
  );
};

export const fastDirectionalSlide = (
  props: FastSlideProps
): TransitionPresentation<FastSlideProps> => ({
  component: FastSlidePresentation,
  props,
});

/**
 * Blur-dissolve wrapper for crisp focus-pull entrances and optional exits.
 */
export const BlurDissolve: React.FC<{
  delay?: number;
  enterDuration?: number;
  exitFrame?: number;
  exitDuration?: number;
  maxBlur?: number;
  fromY?: number;
  fromScale?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({
  delay = 0,
  enterDuration = 12,
  exitFrame,
  exitDuration = 10,
  maxBlur = 16,
  fromY = 18,
  fromScale = 0.94,
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  const enterProgress = interpolate(frame, [delay, delay + enterDuration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const exitProgress =
    exitFrame !== undefined
      ? interpolate(frame, [exitFrame, exitFrame + exitDuration], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.in(Easing.cubic),
        })
      : 0;

  const visibility = enterProgress * (1 - exitProgress);
  const blurPx = (1 - enterProgress) * maxBlur + exitProgress * maxBlur;
  const translateY = (1 - enterProgress) * fromY - exitProgress * (fromY * 0.6);
  const scale = interpolate(enterProgress, [0, 1], [fromScale, 1]) * interpolate(exitProgress, [0, 1], [1, 0.96]);

  if (visibility <= 0.001) {
    return null;
  }

  return (
    <div
      style={{
        opacity: visibility,
        transform: `translateY(${translateY.toFixed(1)}px) scale(${scale.toFixed(4)})`,
        filter: blurPx > 0.35 ? `blur(${blurPx.toFixed(1)}px)` : 'none',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export type CameraKeyframe = {
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  rotate?: number;
};

function sampleCamera(keyframes: CameraKeyframe[], frame: number) {
  if (keyframes.length === 0) {
    return {x: 0, y: 0, scale: 1, rotate: 0};
  }
  const sorted = [...keyframes].sort((a, b) => a.frame - b.frame);
  if (frame <= sorted[0].frame) {
    return {
      x: sorted[0].x ?? 0,
      y: sorted[0].y ?? 0,
      scale: sorted[0].scale ?? 1,
      rotate: sorted[0].rotate ?? 0,
    };
  }
  const last = sorted[sorted.length - 1];
  if (frame >= last.frame) {
    return {
      x: last.x ?? 0,
      y: last.y ?? 0,
      scale: last.scale ?? 1,
      rotate: last.rotate ?? 0,
    };
  }
  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i];
    const b = sorted[i + 1];
    if (frame >= a.frame && frame <= b.frame) {
      const span = Math.max(1, b.frame - a.frame);
      const t = Easing.inOut(Easing.cubic)((frame - a.frame) / span);
      return {
        x: (a.x ?? 0) + ((b.x ?? 0) - (a.x ?? 0)) * t,
        y: (a.y ?? 0) + ((b.y ?? 0) - (a.y ?? 0)) * t,
        scale: (a.scale ?? 1) + ((b.scale ?? 1) - (a.scale ?? 1)) * t,
        rotate: (a.rotate ?? 0) + ((b.rotate ?? 0) - (a.rotate ?? 0)) * t,
      };
    }
  }
  return {x: 0, y: 0, scale: 1, rotate: 0};
}

/**
 * Keyframed 2D camera rig for dynamic push-in, pan, and UI focus tracking.
 * Applies lightweight directional blur only during fast camera pans.
 */
export const CameraRig: React.FC<{
  keyframes: CameraKeyframe[];
  blurStrength?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({keyframes, blurStrength = 0.25, children, style}) => {
  const frame = useCurrentFrame();
  const curr = sampleCamera(keyframes, frame);
  const prev = sampleCamera(keyframes, Math.max(0, frame - 1));

  const dx = Math.min(14, Math.abs(curr.x - prev.x) * blurStrength);
  const dy = Math.min(14, Math.abs(curr.y - prev.y) * blurStrength);

  return (
    <AbsoluteFill style={{overflow: 'hidden', ...style}}>
      <DirectionalBlur
        dx={dx}
        dy={dy}
        style={{
          position: 'absolute',
          inset: 0,
          transformOrigin: 'center center',
          transform: `translate3d(${curr.x.toFixed(1)}px, ${curr.y.toFixed(1)}px, 0) scale(${curr.scale.toFixed(4)}) rotate(${curr.rotate.toFixed(2)}deg)`,
        }}
      >
        {children}
      </DirectionalBlur>
    </AbsoluteFill>
  );
};

export const FocusPullKeyword: React.FC<{
  lead?: string;
  keyword: string;
  sub?: string;
  fontFamily: string;
  delay?: number;
  fontSize?: number;
  leadSize?: number;
  dark?: boolean;
  color?: string;
  style?: React.CSSProperties;
}> = ({
  lead,
  keyword,
  sub,
  fontFamily,
  delay = 0,
  fontSize = 112,
  leadSize = 36,
  dark = true,
  color = TECH_SAAS_COLORS.blueBright,
  style,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = Math.max(0, frame - delay);

  const pop = spring({
    frame: local,
    fps,
    config: {damping: 16, stiffness: 170, mass: 0.75},
  });

  const blurPx = interpolate(local, [0, 12], [20, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const scale = interpolate(pop, [0, 1], [0.88, 1]);
  const opacity = interpolate(local, [0, 7], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        opacity,
        transform: `scale(${scale})`,
        ...style,
      }}
    >
      {lead && (
        <div
          style={{
            fontFamily,
            fontSize: leadSize,
            fontWeight: 500,
            color: dark ? 'rgba(248, 250, 252, 0.92)' : TECH_SAAS_COLORS.textDark,
            letterSpacing: '-0.01em',
            marginBottom: 8,
            filter: blurPx > 0.3 ? `blur(${(blurPx * 0.6).toFixed(1)}px)` : 'none',
          }}
        >
          {lead}
        </div>
      )}
      <div
        style={{
          fontFamily,
          fontSize,
          fontWeight: 800,
          lineHeight: 0.96,
          letterSpacing: '-0.03em',
          textTransform: 'uppercase',
          color,
          textShadow: `0 0 38px ${TECH_SAAS_COLORS.blueGlow}, 0 6px 24px rgba(37, 99, 235, 0.45)`,
          filter: blurPx > 0.3 ? `blur(${blurPx.toFixed(1)}px)` : 'none',
        }}
      >
        {keyword}
      </div>
      {sub && (
        <div
          style={{
            fontFamily,
            fontSize: Math.round(leadSize * 0.85),
            fontWeight: 500,
            color: dark ? 'rgba(203, 213, 225, 0.88)' : TECH_SAAS_COLORS.textMuted,
            marginTop: 10,
            filter: blurPx > 0.3 ? `blur(${(blurPx * 0.5).toFixed(1)}px)` : 'none',
          }}
        >
          {sub}
        </div>
      )}
    </div>
  );
};

export const CursorArrow: React.FC<{
  x: number;
  y: number;
  clicking?: boolean;
  vx?: number;
  vy?: number;
  opacity?: number;
}> = ({x, y, clicking, vx = 0, vy = 0, opacity = 1}) => {
  const scale = clicking ? 0.86 : 1;
  return (
    <DirectionalBlur
      dx={Math.min(12, Math.abs(vx) * 0.35)}
      dy={Math.min(12, Math.abs(vy) * 0.35)}
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: 56,
        height: 56,
        opacity,
        transform: `scale(${scale})`,
        transformOrigin: 'top left',
        pointerEvents: 'none',
        zIndex: 40,
        filter: 'drop-shadow(0 8px 16px rgba(15, 23, 42, 0.35))',
      }}
    >
      {clicking && (
        <div
          style={{
            position: 'absolute',
            left: -18,
            top: -18,
            width: 48,
            height: 48,
            borderRadius: '50%',
            border: '3px solid rgba(59, 130, 246, 0.8)',
            backgroundColor: 'rgba(59, 130, 246, 0.22)',
          }}
        />
      )}
      <svg width={52} height={52} viewBox="0 0 36 36" fill="none">
        <path
          d="M6 4L28 18.5L17.5 21L13 31L6 4Z"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth={2.6}
          strokeLinejoin="round"
        />
      </svg>
    </DirectionalBlur>
  );
};

export type CursorWaypoint = {
  frame: number;
  x: number;
  y: number;
  clickAt?: boolean;
  holdClickFrames?: number;
};

function sampleCursor(waypoints: CursorWaypoint[], frame: number) {
  const sorted = [...waypoints].sort((a, b) => a.frame - b.frame);
  if (sorted.length === 0) {
    return {x: -100, y: -100, clicking: false};
  }
  const clicking = sorted.some(
    (w) => w.clickAt && frame >= w.frame && frame < w.frame + (w.holdClickFrames ?? 6)
  );
  if (frame <= sorted[0].frame) {
    return {x: sorted[0].x, y: sorted[0].y, clicking};
  }
  const last = sorted[sorted.length - 1];
  if (frame >= last.frame) {
    return {x: last.x, y: last.y, clicking};
  }
  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i];
    const b = sorted[i + 1];
    if (frame >= a.frame && frame <= b.frame) {
      const span = Math.max(1, b.frame - a.frame);
      const t = Easing.inOut(Easing.cubic)((frame - a.frame) / span);
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        clicking,
      };
    }
  }
  return {x: last.x, y: last.y, clicking};
}

/**
 * Animates CursorArrow across waypoints with automatic velocity-driven motion blur.
 */
export const AnimatedCursorPath: React.FC<{
  waypoints: CursorWaypoint[];
  enterFrame?: number;
  exitFrame?: number;
}> = ({waypoints, enterFrame = 0, exitFrame}) => {
  const frame = useCurrentFrame();
  if (frame < enterFrame) {
    return null;
  }
  if (exitFrame !== undefined && frame > exitFrame + 8) {
    return null;
  }
  const curr = sampleCursor(waypoints, frame);
  const prev = sampleCursor(waypoints, Math.max(enterFrame, frame - 1));
  const enterOpacity = interpolate(frame, [enterFrame, enterFrame + 6], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const exitOpacity =
    exitFrame !== undefined
      ? interpolate(frame, [exitFrame, exitFrame + 8], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  return (
    <CursorArrow
      x={curr.x}
      y={curr.y}
      clicking={curr.clicking}
      vx={curr.x - prev.x}
      vy={curr.y - prev.y}
      opacity={enterOpacity * exitOpacity}
    />
  );
};
