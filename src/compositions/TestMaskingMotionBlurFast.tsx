import React, {useId} from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  TransitionSeries,
  linearTiming,
  type TransitionPresentation,
  type TransitionPresentationComponentProps,
} from '@remotion/transitions';
import {loadFont} from '@remotion/google-fonts/PlusJakartaSans';

const {fontFamily} = loadFont('normal', {
  weights: ['500', '600', '700', '800'],
  subsets: ['latin'],
});

export const FAST_FPS = 30;
export const FAST_WIDTH = 1080;
export const FAST_HEIGHT = 1920;

// 110 + 75 + 85 - 15 - 15 = 240 frames (8.0s @ 30fps)
const SCENE1_DURATION = 110;
const SCENE2_DURATION = 75;
const SCENE3_DURATION = 85;
const TRANSITION_DURATION = 15;
export const FAST_TOTAL_FRAMES =
  SCENE1_DURATION + SCENE2_DURATION + SCENE3_DURATION - TRANSITION_DURATION * 2;

const COLORS = {
  blue: '#2563EB',
  blueBright: '#3B82F6',
  blueGlow: 'rgba(59, 130, 246, 0.58)',
  navyDeep: '#091124',
  navyMid: '#0E1F44',
  darkCard: '#141B2D',
  textDark: '#0F172A',
  textLight: '#F8FAFC',
};

const ASSETS = {
  baseVideo: 'assets/49351-test-base.mp4',
  fgMaskVideo: 'assets/49351-test-fg.mov',
  audio: 'assets/49351-audio.m4a',
};

/**
 * Lightweight directional motion blur using native SVG feGaussianBlur(dx, dy).
 * Runs in 2D Chromium without WebGL/swangle or multi-sample DOM duplication.
 */
const DirectionalBlur: React.FC<{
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
              <feGaussianBlur in="SourceGraphic" stdDeviation={`${dx.toFixed(1)} ${dy.toFixed(1)}`} />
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

/**
 * Custom fast directional-motion-blur slide transition for TransitionSeries.
 * Zero WebGL / HtmlInCanvas overhead — pure CSS translate + velocity-proportional SVG blur.
 */
type FastSlideProps = {
  direction: 'from-bottom' | 'from-right';
  maxBlur?: number;
};

const FastSlidePresentation: React.FC<TransitionPresentationComponentProps<FastSlideProps>> = ({
  children,
  presentationDirection,
  presentationProgress,
  passedProps: {direction, maxBlur = 26},
}) => {
  const eased = Easing.inOut(Easing.cubic)(presentationProgress);
  // Instantaneous velocity curve: 0 at start & end, peaks at 1.0 mid-transition
  const vel = Math.sin(presentationProgress * Math.PI);
  const blurAmount = vel * maxBlur;

  const isEntering = presentationDirection === 'entering';
  const isVertical = direction === 'from-bottom';

  const offsetPct = isEntering ? (1 - eased) * 100 : -eased * 100;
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

const fastDirectionalSlide = (props: FastSlideProps): TransitionPresentation<FastSlideProps> => ({
  component: FastSlidePresentation,
  props,
});

const CursorArrow: React.FC<{x: number; y: number; clicking?: boolean; vx?: number; vy?: number}> = ({
  x,
  y,
  clicking,
  vx = 0,
  vy = 0,
}) => {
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

const FocusPullKeyword: React.FC<{
  lead?: string;
  keyword: string;
  delay?: number;
  fontSize?: number;
  dark?: boolean;
  style?: React.CSSProperties;
}> = ({lead, keyword, delay = 0, fontSize = 112, dark = true, style}) => {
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
            fontSize: 36,
            fontWeight: 500,
            color: dark ? 'rgba(248, 250, 252, 0.92)' : COLORS.textDark,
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
          color: COLORS.blueBright,
          textShadow: `0 0 38px ${COLORS.blueGlow}, 0 6px 24px rgba(37, 99, 235, 0.45)`,
          filter: blurPx > 0.3 ? `blur(${blurPx.toFixed(1)}px)` : 'none',
        }}
      >
        {keyword}
      </div>
    </div>
  );
};

const VideoThumbCard: React.FC<{
  targetX: number;
  targetY: number;
  rotate: number;
  delay: number;
}> = ({targetX, targetY, rotate, delay}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const evalPos = (f: number) => {
    const p = spring({
      frame: f - delay,
      fps,
      config: {damping: 13, stiffness: 150, mass: 0.8},
    });
    return {
      x: interpolate(p, [0, 1], [420, targetX]),
      y: interpolate(p, [0, 1], [700, targetY]),
      scale: interpolate(p, [0, 1], [0.45, 1]),
      rot: interpolate(p, [0, 1], [0, rotate]),
    };
  };

  const curr = evalPos(frame);
  const prev = evalPos(Math.max(0, frame - 1));
  const vx = Math.min(18, Math.abs(curr.x - prev.x) * 0.42);
  const vy = Math.min(18, Math.abs(curr.y - prev.y) * 0.42);
  const opacity = interpolate(frame - delay, [0, 5], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <DirectionalBlur
      dx={vx}
      dy={vy}
      style={{
        position: 'absolute',
        left: curr.x,
        top: curr.y,
        width: 220,
        height: 280,
        opacity,
        transform: `scale(${curr.scale}) rotate(${curr.rot}deg)`,
      }}
    >
      <div
        style={{
          width: 220,
          height: 280,
          borderRadius: 28,
          background: 'linear-gradient(155deg, #1E2A45 0%, #0F172A 100%)',
          border: '2px solid rgba(147, 197, 253, 0.28)',
          boxShadow: '0 24px 50px rgba(2, 6, 23, 0.65)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
        }}
      >
        <div
          style={{
            width: 68,
            height: 68,
            borderRadius: '50%',
            backgroundColor: 'rgba(255, 255, 255, 0.14)',
            border: '2px solid rgba(255, 255, 255, 0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              width: 0,
              height: 0,
              marginLeft: 6,
              borderTop: '14px solid transparent',
              borderBottom: '14px solid transparent',
              borderLeft: '24px solid #F8FAFC',
            }}
          />
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: 20,
            left: 20,
            right: 20,
            height: 8,
            borderRadius: 99,
            backgroundColor: 'rgba(148, 163, 184, 0.25)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: '48%',
              height: '100%',
              borderRadius: 99,
              backgroundColor: COLORS.blueBright,
            }}
          />
        </div>
      </div>
    </DirectionalBlur>
  );
};

// SCENE 1: Subject Masking (Text & Cards Behind Head) + Directional Motion Blur
const Scene1MaskingBehindHead: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const badgePop = spring({
    frame: frame - 28,
    fps,
    config: {damping: 15, stiffness: 160},
  });

  return (
    <AbsoluteFill style={{backgroundColor: '#0A0F1C'}}>
      {/* LAYER 1 (BACK): Original talking head video */}
      <AbsoluteFill>
        <OffthreadVideo
          src={staticFile(ASSETS.baseVideo)}
          muted
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(8,14,28,0.68) 0%, rgba(8,14,28,0.12) 45%, rgba(8,14,28,0.58) 100%)',
        }}
      />

      {/* LAYER 2 (MIDDLE — BEHIND SUBJECT!): Giant Text + Directional-Blurred Pop-out Cards */}
      <AbsoluteFill>
        <FocusPullKeyword
          keyword="MASKING"
          delay={4}
          fontSize={164}
          dark
          style={{
            position: 'absolute',
            top: 425,
            left: 0,
            right: 0,
          }}
        />
        <VideoThumbCard targetX={75} targetY={515} rotate={-11} delay={14} />
        <VideoThumbCard targetX={430} targetY={455} rotate={0} delay={18} />
        <VideoThumbCard targetX={785} targetY={520} rotate={11} delay={22} />
      </AbsoluteFill>

      {/* LAYER 3 (FRONT): Transparent Foreground Subject Cutout */}
      <AbsoluteFill>
        <OffthreadVideo
          src={staticFile(ASSETS.fgMaskVideo)}
          transparent
          muted
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      </AbsoluteFill>

      {/* LAYER 4 (TOP UI — IN FRONT OF SUBJECT) */}
      <div
        style={{
          position: 'absolute',
          top: 290,
          left: 64,
          right: 64,
          textAlign: 'center',
          fontFamily,
          fontSize: 36,
          fontWeight: 600,
          color: '#F8FAFC',
          textShadow: '0 4px 20px rgba(0,0,0,0.65)',
          opacity: interpolate(frame, [0, 10], [0, 1], {extrapolateRight: 'clamp'}),
        }}
      >
        Teks &amp; kartu di belakang subjek
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: 290,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          transform: `translateY(${interpolate(badgePop, [0, 1], [40, 0])}px) scale(${interpolate(
            badgePop,
            [0, 1],
            [0.85, 1]
          )})`,
          opacity: interpolate(badgePop, [0, 0.35, 1], [0, 1, 1]),
        }}
      >
        <div
          style={{
            padding: '18px 34px',
            borderRadius: 22,
            backgroundColor: 'rgba(255, 255, 255, 0.96)',
            boxShadow: '0 20px 44px rgba(2, 6, 23, 0.5)',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            fontFamily,
            fontSize: 30,
            fontWeight: 700,
            color: COLORS.textDark,
          }}
        >
          <span
            style={{
              width: 18,
              height: 18,
              borderRadius: '50%',
              backgroundColor: COLORS.blue,
              boxShadow: `0 0 14px ${COLORS.blueBright}`,
            }}
          />
          Fast Mode • Masking + Motion Blur
        </div>
      </div>
    </AbsoluteFill>
  );
};

// SCENE 2: Dark-Blue Tech SaaS Slider Card + Directional Motion Blur
const Scene2MotionBlurSliders: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const evalCardY = (f: number) => {
    const enter = spring({
      frame: f - 4,
      fps,
      config: {damping: 16, stiffness: 140},
    });
    return interpolate(enter, [0, 1], [140, 0]);
  };
  const cardY = evalCardY(frame);
  const cardVy = Math.min(18, Math.abs(cardY - evalCardY(Math.max(0, frame - 1))) * 0.55);

  const s1 = interpolate(frame, [8, 38], [28, 92], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const s2 = interpolate(frame, [16, 48], [18, 78], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const s3 = interpolate(frame, [24, 54], [64, 44], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  const evalCursor = (f: number) => ({
    x: interpolate(f, [14, 26, 48, 62], [320, 290, 740, 480], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    }),
    y: interpolate(f, [14, 26, 48, 62], [1230, 995, 995, 1140], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    }),
  });
  const cCurr = evalCursor(frame);
  const cPrev = evalCursor(Math.max(0, frame - 1));

  const sliders = [
    {label: 'Masking', pct: s1},
    {label: 'Motion Blur', pct: s2},
    {label: 'Highlight', pct: s3},
  ];

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 25% 18%, #1E40AF 0%, ${COLORS.navyMid} 42%, ${COLORS.navyDeep} 100%)`,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          width: 720,
          height: 720,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(59,130,246,0.34) 0%, transparent 70%)',
          top: 120,
          left: -120,
        }}
      />

      <FocusPullKeyword
        lead="Atur kehalusan gerak"
        keyword="MOTION BLUR"
        delay={4}
        fontSize={106}
        dark
        style={{position: 'absolute', top: 310, left: 60, right: 60}}
      />

      <DirectionalBlur
        dx={0}
        dy={cardVy}
        style={{
          position: 'absolute',
          left: 72,
          right: 72,
          top: 660,
          transform: `translateY(${cardY}px)`,
        }}
      >
        <div
          style={{
            padding: '54px 48px',
            borderRadius: 36,
            backgroundColor: 'rgba(20, 36, 72, 0.72)',
            border: '2px solid rgba(147, 197, 253, 0.22)',
            boxShadow: '0 30px 70px rgba(2, 6, 23, 0.55)',
            fontFamily,
          }}
        >
          <div
            style={{
              fontSize: 28,
              fontWeight: 700,
              letterSpacing: '0.12em',
              color: 'rgba(191, 219, 254, 0.85)',
              marginBottom: 42,
            }}
          >
            STYLE ANDA
          </div>

          {sliders.map((s) => (
            <div key={s.label} style={{marginBottom: 46}}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  marginBottom: 18,
                }}
              >
                <span style={{fontSize: 34, fontWeight: 600, color: '#F8FAFC'}}>{s.label}</span>
                <span style={{fontSize: 34, fontWeight: 700, color: '#93C5FD'}}>
                  {Math.round(s.pct)}%
                </span>
              </div>
              <div
                style={{
                  position: 'relative',
                  height: 14,
                  borderRadius: 999,
                  backgroundColor: 'rgba(148, 163, 184, 0.25)',
                }}
              >
                <div
                  style={{
                    width: `${s.pct}%`,
                    height: '100%',
                    borderRadius: 999,
                    background: 'linear-gradient(90deg, #2563EB 0%, #60A5FA 100%)',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    left: `calc(${s.pct}% - 22px)`,
                    top: -15,
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    backgroundColor: '#FFFFFF',
                    boxShadow: '0 4px 16px rgba(59, 130, 246, 0.55)',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </DirectionalBlur>

      <CursorArrow
        x={cCurr.x}
        y={cCurr.y}
        vx={cCurr.x - cPrev.x}
        vy={cCurr.y - cPrev.y}
        clicking={frame >= 24 && frame <= 48}
      />
    </AbsoluteFill>
  );
};

// SCENE 3: Talking Head + 8 Pills Bursting Out Behind Head + Interactive Button
const PILL_CLOUD = [
  {label: 'Fondasi', x: 85, y: 560, blue: true, delay: 4},
  {label: 'Warna', x: 280, y: 485, blue: false, delay: 7},
  {label: 'Caption', x: 565, y: 490, blue: false, delay: 10},
  {label: 'Elemen', x: 780, y: 565, blue: true, delay: 13},
  {label: 'Gerak', x: 65, y: 745, blue: false, delay: 16},
  {label: 'Motion', x: 795, y: 745, blue: false, delay: 19},
  {label: 'Ritme', x: 115, y: 925, blue: true, delay: 22},
  {label: 'Kamera', x: 745, y: 930, blue: true, delay: 25},
];

const Scene3PillCloudMasking: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const btnPop = spring({
    frame: frame - 32,
    fps,
    config: {damping: 14, stiffness: 170},
  });
  const isClicked = frame >= 56;
  const evalCursor = (f: number) => ({
    x: interpolate(f, [38, 56], [760, 555], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    }),
    y: interpolate(f, [38, 56], [1690, 1515], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    }),
  });
  const cCurr = evalCursor(frame);
  const cPrev = evalCursor(Math.max(0, frame - 1));

  return (
    <AbsoluteFill style={{backgroundColor: '#0A0F1C'}}>
      {/* LAYER 1 (BACK): Continuing talking head video */}
      <AbsoluteFill>
        <OffthreadVideo
          src={staticFile(ASSETS.baseVideo)}
          startFrom={110}
          muted
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(8,14,28,0.55) 0%, rgba(8,14,28,0.10) 42%, rgba(8,14,28,0.72) 100%)',
        }}
      />

      {/* LAYER 2 (BEHIND SUBJECT!): 8 Pills bursting outward with directional motion blur */}
      <AbsoluteFill>
        {PILL_CLOUD.map((pill) => {
          const evalPill = (f: number) => {
            const p = spring({
              frame: f - pill.delay,
              fps,
              config: {damping: 12, stiffness: 165, mass: 0.75},
            });
            return {
              x: interpolate(p, [0, 1], [460, pill.x]),
              y: interpolate(p, [0, 1], [760, pill.y]),
              scale: interpolate(p, [0, 1], [0.25, 1]),
            };
          };
          const curr = evalPill(frame);
          const prev = evalPill(Math.max(0, frame - 1));
          const vx = Math.min(18, Math.abs(curr.x - prev.x) * 0.42);
          const vy = Math.min(18, Math.abs(curr.y - prev.y) * 0.42);
          const opacity = interpolate(frame - pill.delay, [0, 4], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const floatY = Math.sin((frame + pill.delay * 4) * 0.09) * 6;

          return (
            <DirectionalBlur
              key={pill.label}
              dx={vx}
              dy={vy}
              style={{
                position: 'absolute',
                left: curr.x,
                top: curr.y + floatY,
                transform: `scale(${curr.scale})`,
                opacity,
              }}
            >
              <div
                style={{
                  padding: '16px 32px',
                  borderRadius: 18,
                  backgroundColor: pill.blue ? COLORS.blue : '#FFFFFF',
                  color: pill.blue ? '#FFFFFF' : COLORS.textDark,
                  fontFamily,
                  fontSize: 32,
                  fontWeight: 700,
                  boxShadow: pill.blue
                    ? '0 14px 32px rgba(37, 99, 235, 0.5)'
                    : '0 14px 32px rgba(2, 6, 23, 0.35)',
                  whiteSpace: 'nowrap',
                }}
              >
                {pill.label}
              </div>
            </DirectionalBlur>
          );
        })}
      </AbsoluteFill>

      {/* LAYER 3 (FRONT): Transparent Foreground Subject Cutout */}
      <AbsoluteFill>
        <OffthreadVideo
          src={staticFile(ASSETS.fgMaskVideo)}
          startFrom={110}
          transparent
          muted
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      </AbsoluteFill>

      {/* LAYER 4 (IN FRONT OF SUBJECT, BOTTOM) */}
      <FocusPullKeyword
        lead="Kustomisasi bebas"
        keyword="SIAP PAKAI"
        delay={12}
        fontSize={102}
        dark
        style={{position: 'absolute', bottom: 420, left: 60, right: 60}}
      />

      <div
        style={{
          position: 'absolute',
          bottom: 270,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          transform: `scale(${interpolate(btnPop, [0, 1], [0.75, isClicked ? 0.94 : 1])})`,
          opacity: interpolate(btnPop, [0, 0.3, 1], [0, 1, 1]),
        }}
      >
        <div
          style={{
            padding: '22px 54px',
            borderRadius: 999,
            background: isClicked
              ? 'linear-gradient(90deg, #1D4ED8 0%, #3B82F6 100%)'
              : 'linear-gradient(90deg, #2563EB 0%, #60A5FA 100%)',
            boxShadow: `0 18px 40px ${COLORS.blueGlow}`,
            fontFamily,
            fontSize: 34,
            fontWeight: 800,
            color: '#FFFFFF',
          }}
        >
          {isClicked ? '✓ Tersimpan sebagai Template' : 'Simpan Template'}
        </div>
      </div>

      {frame >= 38 && (
        <CursorArrow
          x={cCurr.x}
          y={cCurr.y}
          vx={cCurr.x - cPrev.x}
          vy={cCurr.y - cPrev.y}
          clicking={frame >= 55 && frame <= 62}
        />
      )}
    </AbsoluteFill>
  );
};

export const TestMaskingMotionBlurFast: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: '#0A0F1C'}}>
      <Audio src={staticFile(ASSETS.audio)} volume={0.95} />

      <Sequence from={16} durationInFrames={30}>
        <Audio src={staticFile('sfx/pop.wav')} volume={0.45} />
      </Sequence>
      <Sequence from={95} durationInFrames={30}>
        <Audio src={staticFile('sfx/whoosh.wav')} volume={0.55} />
      </Sequence>
      <Sequence from={120} durationInFrames={30}>
        <Audio src={staticFile('sfx/click.wav')} volume={0.45} />
      </Sequence>
      <Sequence from={155} durationInFrames={30}>
        <Audio src={staticFile('sfx/whoosh.wav')} volume={0.55} />
      </Sequence>
      <Sequence from={176} durationInFrames={30}>
        <Audio src={staticFile('sfx/pop.wav')} volume={0.45} />
      </Sequence>
      <Sequence from={211} durationInFrames={30}>
        <Audio src={staticFile('sfx/click.wav')} volume={0.55} />
      </Sequence>

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={SCENE1_DURATION}>
          <Scene1MaskingBehindHead />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fastDirectionalSlide({direction: 'from-bottom', maxBlur: 28})}
          timing={linearTiming({durationInFrames: TRANSITION_DURATION})}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE2_DURATION}>
          <Scene2MotionBlurSliders />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fastDirectionalSlide({direction: 'from-right', maxBlur: 28})}
          timing={linearTiming({durationInFrames: TRANSITION_DURATION})}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE3_DURATION}>
          <Scene3PillCloudMasking />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
