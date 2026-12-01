import React from 'react';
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
import {CameraMotionBlur} from '@remotion/motion-blur';
import {TransitionSeries, springTiming} from '@remotion/transitions';
import {slide} from '@remotion/transitions/slide';
import {loadFont} from '@remotion/google-fonts/PlusJakartaSans';

const {fontFamily} = loadFont('normal', {
  weights: ['500', '600', '700', '800'],
  subsets: ['latin'],
});

export const TEST_FPS = 30;
export const TEST_WIDTH = 1080;
export const TEST_HEIGHT = 1920;

// 110 + 75 + 85 - 15 - 15 = 240 frames (8.0s @ 30fps)
const SCENE1_DURATION = 110;
const SCENE2_DURATION = 75;
const SCENE3_DURATION = 85;
const TRANSITION_DURATION = 15;
export const TEST_TOTAL_FRAMES =
  SCENE1_DURATION + SCENE2_DURATION + SCENE3_DURATION - TRANSITION_DURATION * 2;

const COLORS = {
  blue: '#2563EB',
  blueBright: '#3B82F6',
  blueGlow: 'rgba(59, 130, 246, 0.58)',
  navyDeep: '#091124',
  navyMid: '#0E1F44',
  darkCard: '#141B2D',
  lightBg: '#EEF4FF',
  textDark: '#0F172A',
  textLight: '#F8FAFC',
};

const ASSETS = {
  baseVideo: 'assets/49351-test-base.mp4',
  fgMaskVideo: 'assets/49351-test-fg.mov',
  audio: 'assets/49351-audio.m4a',
};

const CursorArrow: React.FC<{x: number; y: number; clicking?: boolean}> = ({x, y, clicking}) => {
  const scale = clicking ? 0.86 : 1;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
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
            width: 44,
            height: 44,
            borderRadius: '50%',
            border: '3px solid rgba(59, 130, 246, 0.85)',
            backgroundColor: 'rgba(59, 130, 246, 0.18)',
          }}
        />
      )}
      <svg width="46" height="54" viewBox="0 0 28 34" fill="none">
        <path
          d="M3 2L24 18.5L14.5 20L19 30.5L14.5 32.5L10 22L3 28.5V2Z"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      </svg>
    </div>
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
  const f = Math.max(0, frame - delay);

  const reveal = spring({
    frame: f,
    fps,
    config: {damping: 16, stiffness: 140, mass: 0.9},
  });

  const blurPx = interpolate(f, [0, 11], [22, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const scale = interpolate(reveal, [0, 1], [0.84, 1]);
  const opacity = interpolate(f, [0, 6], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const leadBlur = interpolate(f, [0, 7], [10, 0], {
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
        fontFamily,
        ...style,
      }}
    >
      {lead && (
        <div
          style={{
            fontSize: 34,
            fontWeight: 600,
            color: dark ? 'rgba(248, 250, 252, 0.92)' : '#1E293B',
            marginBottom: 8,
            opacity,
            filter: leadBlur > 0.2 ? `blur(${leadBlur}px)` : 'none',
            textShadow: dark ? '0 4px 16px rgba(0,0,0,0.45)' : 'none',
          }}
        >
          {lead}
        </div>
      )}
      <div
        style={{
          fontSize,
          fontWeight: 800,
          letterSpacing: '-0.03em',
          lineHeight: 0.98,
          textTransform: 'uppercase',
          color: dark ? COLORS.blueBright : COLORS.blue,
          opacity,
          transform: `scale(${scale})`,
          filter: blurPx > 0.2 ? `blur(${blurPx}px)` : 'none',
          textShadow: dark
            ? `0 0 38px ${COLORS.blueGlow}, 0 8px 24px rgba(15, 23, 42, 0.55)`
            : `0 0 28px rgba(37, 99, 235, 0.28), 0 6px 18px rgba(37, 99, 235, 0.16)`,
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

  const p = spring({
    frame: frame - delay,
    fps,
    config: {damping: 13, stiffness: 155, mass: 0.85},
  });

  const x = interpolate(p, [0, 1], [540 - 110, targetX]);
  const y = interpolate(p, [0, 1], [780, targetY]);
  const scale = interpolate(p, [0, 1], [0.35, 1]);
  const rot = interpolate(p, [0, 1], [0, rotate]);
  const opacity = interpolate(frame - delay, [0, 4], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const floatY = Math.sin((frame + delay * 5) * 0.08) * 7;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y + floatY,
        width: 220,
        height: 270,
        borderRadius: 24,
        background: 'linear-gradient(155deg, #1E293B 0%, #0F172A 100%)',
        border: '2px solid rgba(96, 165, 250, 0.35)',
        boxShadow: '0 22px 44px rgba(2, 6, 23, 0.55)',
        transform: `scale(${scale}) rotate(${rot}deg)`,
        opacity,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 18,
      }}
    >
      <div
        style={{
          width: 72,
          height: 72,
          borderRadius: '50%',
          backgroundColor: 'rgba(148, 163, 184, 0.2)',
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
  );
};

// SCENE 1: Subject Masking (Text & Cards Behind Head) + Motion Blur Pop-out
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

      {/* Subtle moody dark gradient behind subject layers so neon blue pops */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(8,14,28,0.68) 0%, rgba(8,14,28,0.12) 45%, rgba(8,14,28,0.58) 100%)',
        }}
      />

      {/* LAYER 2 (MIDDLE — BEHIND SUBJECT!): Giant Text + Motion-Blurred Pop-out Cards */}
      <AbsoluteFill>
        {/* Positioned right across beanie/top of head (y ~ 420-590px) so head overlaps in front */}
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

        {/* Fast popping dark video cards with genuine shutter-angle motion blur during active motion */}
        <CameraMotionBlur shutterAngle={frame < 54 ? 200 : 0} samples={6}>
          <AbsoluteFill>
            <VideoThumbCard targetX={75} targetY={515} rotate={-11} delay={14} />
            <VideoThumbCard targetX={430} targetY={455} rotate={0} delay={18} />
            <VideoThumbCard targetX={785} targetY={520} rotate={11} delay={22} />
          </AbsoluteFill>
        </CameraMotionBlur>
      </AbsoluteFill>

      {/* LAYER 3 (FRONT): Transparent Foreground Subject Cutout (Beanie, Head, Shoulders, Hands) */}
      <AbsoluteFill>
        <OffthreadVideo
          src={staticFile(ASSETS.fgMaskVideo)}
          transparent
          muted
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      </AbsoluteFill>

      {/* LAYER 4 (TOP UI — IN FRONT OF SUBJECT): Depth contrast caption & status pill */}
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
          transform: `translateY(${interpolate(badgePop, [0, 1], [40, 0])}px) scale(${interpolate(badgePop, [0, 1], [0.85, 1])})`,
          opacity: interpolate(badgePop, [0, 0.3, 1], [0, 1, 1]),
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 14,
            padding: '18px 34px',
            borderRadius: 999,
            backgroundColor: 'rgba(255, 255, 255, 0.96)',
            boxShadow: '0 18px 40px rgba(2, 6, 23, 0.45)',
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
              boxShadow: `0 0 14px ${COLORS.blueGlow}`,
            }}
          />
          CPU Matting + Layer Depth Aktif
        </div>
      </div>
    </AbsoluteFill>
  );
};

// SCENE 2: Full-Screen Dark Blue SaaS Slider Card with Fast Motion Blur
const Scene2MotionBlurCard: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const cardEnter = spring({
    frame: frame - 4,
    fps,
    config: {damping: 14, stiffness: 170, mass: 0.85},
  });

  const slider1 = interpolate(frame, [16, 42], [28, 92], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const slider2 = interpolate(frame, [20, 48], [18, 86], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const slider3 = interpolate(frame, [26, 54], [64, 38], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  const cursorX = interpolate(frame, [18, 48], [320, 745], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const cursorY = interpolate(frame, [18, 28, 48], [1160, 1020, 1020], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  const sliders = [
    {label: 'Masking', pct: slider1},
    {label: 'Motion Blur', pct: slider2},
    {label: 'Highlight', pct: slider3},
  ];

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 28% 22%, #1D4ED8 0%, ${COLORS.navyMid} 42%, ${COLORS.navyDeep} 100%)`,
        overflow: 'hidden',
      }}
    >
      {/* Subtle light glow orb */}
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

      {/* Animated Glassmorphic UI Card & Cursor wrapped in CameraMotionBlur (gated to active motion) */}
      <CameraMotionBlur shutterAngle={frame < 56 ? 210 : 0} samples={6}>
        <AbsoluteFill>
          <div
            style={{
              position: 'absolute',
              left: 72,
              right: 72,
              top: 660,
              padding: '54px 48px',
              borderRadius: 36,
              backgroundColor: 'rgba(20, 36, 72, 0.72)',
              border: '2px solid rgba(147, 197, 253, 0.22)',
              boxShadow: '0 32px 72px rgba(2, 6, 23, 0.55)',
              transform: `translateY(${interpolate(cardEnter, [0, 1], [460, 0])}px) scale(${interpolate(cardEnter, [0, 1], [0.88, 1])})`,
              opacity: interpolate(cardEnter, [0, 0.3, 1], [0, 1, 1]),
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

          <CursorArrow x={cursorX} y={cursorY} clicking={frame >= 24 && frame <= 48} />
        </AbsoluteFill>
      </CameraMotionBlur>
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
  const cursorX = interpolate(frame, [38, 56], [760, 555], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const cursorY = interpolate(frame, [38, 56], [1690, 1515], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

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

      {/* LAYER 2 (BEHIND SUBJECT!): 8 Pills bursting outward from behind head with motion blur */}
      <AbsoluteFill>
        <CameraMotionBlur shutterAngle={frame < 50 ? 200 : 0} samples={6}>
          <AbsoluteFill>
            {PILL_CLOUD.map((pill) => {
              const p = spring({
                frame: frame - pill.delay,
                fps,
                config: {damping: 12, stiffness: 165, mass: 0.75},
              });
              const x = interpolate(p, [0, 1], [460, pill.x]);
              const y = interpolate(p, [0, 1], [760, pill.y]);
              const scale = interpolate(p, [0, 1], [0.25, 1]);
              const opacity = interpolate(frame - pill.delay, [0, 4], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
              const floatY = Math.sin((frame + pill.delay * 4) * 0.09) * 6;

              return (
                <div
                  key={pill.label}
                  style={{
                    position: 'absolute',
                    left: x,
                    top: y + floatY,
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
                    transform: `scale(${scale})`,
                    opacity,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {pill.label}
                </div>
              );
            })}
          </AbsoluteFill>
        </CameraMotionBlur>
      </AbsoluteFill>

      {/* LAYER 3 (FRONT): Transparent Foreground Subject Cutout (exact startFrom=110 sync!) */}
      <AbsoluteFill>
        <OffthreadVideo
          src={staticFile(ASSETS.fgMaskVideo)}
          startFrom={110}
          transparent
          muted
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      </AbsoluteFill>

      {/* LAYER 4 (IN FRONT OF SUBJECT, BOTTOM): Kinetic Keyword + Interactive Button */}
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
        <CursorArrow x={cursorX} y={cursorY} clicking={frame >= 55 && frame <= 62} />
      )}
    </AbsoluteFill>
  );
};

export const TestMaskingMotionBlur: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: '#0A0F1C'}}>
      {/* Voice audio track (first 8 seconds of original clip) */}
      <Audio src={staticFile(ASSETS.audio)} volume={0.95} />

      {/* Micro-SFX aligned to motion beats */}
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
      <Sequence from={165} durationInFrames={30}>
        <Audio src={staticFile('sfx/pop.wav')} volume={0.45} />
      </Sequence>
      <Sequence from={210} durationInFrames={30}>
        <Audio src={staticFile('sfx/chime.wav')} volume={0.5} />
      </Sequence>

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={SCENE1_DURATION}>
          <Scene1MaskingBehindHead />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({direction: 'from-bottom'})}
          timing={springTiming({config: {damping: 200}, durationInFrames: TRANSITION_DURATION})}
          motionBlur={{shutterAngle: 180, samples: 12}}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE2_DURATION}>
          <Scene2MotionBlurCard />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({direction: 'from-right'})}
          timing={springTiming({config: {damping: 200}, durationInFrames: TRANSITION_DURATION})}
          motionBlur={{shutterAngle: 180, samples: 12}}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE3_DURATION}>
          <Scene3PillCloudMasking />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
