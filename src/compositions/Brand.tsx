import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {CAPTIONS} from '../captions';

export const KC_COLORS = {
  orange: '#FF5A1F',
  orangeLight: '#FF8A00',
  orangeSoft: '#FFB067',
  orangeGlow: 'rgba(255, 90, 31, 0.56)',
  black: '#0A0A0A',
  darkCard: '#141416',
  darkGlass: 'rgba(14, 14, 18, 0.84)',
  darkBorder: 'rgba(255, 255, 255, 0.14)',
  lightBg: '#FFF7F2',
  white: '#FFFFFF',
  textMuted: '#A1A1AA',
  green: '#22C55E',
};

/** Safezone from Safezone.png: x 60..958, y 108..1600 (+24px inner margin). */
export const SAFEZONE = {
  left: 60,
  right: 958,
  top: 108,
  bottom: 1600,
  innerLeft: 84,
  innerRight: 934,
  innerTop: 132,
  innerBottom: 1576,
  innerWidth: 850,
  centerX: 509,
};

/**
 * Persistent top-left Konten.com logo inside a translucent dark pill.
 * Placed 50px inside the safezone (x=110, y=160) so it never crowds the safezone edge.
 */
export const KontencomLogo: React.FC = () => {
  return (
    <div
      style={{
        position: 'absolute',
        left: 110,
        top: 160,
        zIndex: 90,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '10px 20px',
        borderRadius: 999,
        backgroundColor: 'rgba(10, 10, 10, 0.76)',
        border: '1px solid rgba(255, 255, 255, 0.16)',
        boxShadow: '0 10px 28px rgba(0, 0, 0, 0.32)',
        backdropFilter: 'blur(10px)',
        pointerEvents: 'none',
      }}
    >
      <Img
        src={staticFile('assets/kc/logo.png')}
        style={{
          width: 224,
          height: 'auto',
          display: 'block',
          objectFit: 'contain',
        }}
      />
    </div>
  );
};

/**
 * Brand dark/light cutaway background with Konten.com orange mesh glow & subtle corner geometry.
 */
export const KontencomBg: React.FC<{
  mode?: 'dark' | 'light';
  children?: React.ReactNode;
}> = ({mode = 'dark', children}) => {
  const frame = useCurrentFrame();
  const driftX = Math.sin(frame / 42) * 38;
  const driftY = Math.cos(frame / 50) * 32;
  const isDark = mode === 'dark';

  return (
    <AbsoluteFill
      style={{
        backgroundColor: isDark ? KC_COLORS.black : KC_COLORS.lightBg,
        overflow: 'hidden',
      }}
    >
      {/* Top-right warm orange glow orb */}
      <div
        style={{
          position: 'absolute',
          right: -180 + driftX,
          top: -120 + driftY,
          width: 780,
          height: 780,
          borderRadius: '50%',
          background: isDark
            ? 'radial-gradient(circle, rgba(255, 90, 31, 0.34) 0%, rgba(10, 10, 10, 0) 68%)'
            : 'radial-gradient(circle, rgba(255, 138, 0, 0.28) 0%, rgba(255, 247, 242, 0) 70%)',
          pointerEvents: 'none',
        }}
      />
      {/* Bottom-left amber glow orb */}
      <div
        style={{
          position: 'absolute',
          left: -200 - driftX,
          bottom: -140 - driftY,
          width: 800,
          height: 800,
          borderRadius: '50%',
          background: isDark
            ? 'radial-gradient(circle, rgba(255, 138, 0, 0.24) 0%, rgba(10, 10, 10, 0) 70%)'
            : 'radial-gradient(circle, rgba(255, 90, 31, 0.22) 0%, rgba(255, 247, 242, 0) 70%)',
          pointerEvents: 'none',
        }}
      />
      {/* Subtle grid pattern */}
      <AbsoluteFill
        style={{
          backgroundImage: isDark
            ? 'radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)'
            : 'radial-gradient(rgba(10,10,10,0.06) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
          pointerEvents: 'none',
        }}
      />
      {/* Subtle corner geometric accents */}
      <svg
        width={260}
        height={260}
        viewBox="0 0 260 260"
        style={{position: 'absolute', top: -15, right: -15, opacity: 0.85, pointerEvents: 'none'}}
      >
        <path
          d="M80 0 C120 75 190 100 260 95 L260 0 Z"
          fill={KC_COLORS.orange}
          opacity={isDark ? 0.22 : 0.16}
        />
      </svg>
      {children}
    </AbsoluteFill>
  );
};

/**
 * Giant Konten.com orange-glow focus-pull headline placed behind the speaker's head.
 */
export const OrangeGlowKeyword: React.FC<{
  lead?: string;
  keyword: string;
  sub?: string;
  fontFamily: string;
  delay?: number;
  exitFrame?: number;
  fontSize?: number;
  top?: number;
}> = ({
  lead,
  keyword,
  sub,
  fontFamily,
  delay = 0,
  exitFrame,
  fontSize = 118,
  top = 250,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = Math.max(0, frame - delay);
  if (frame < delay) return null;

  const pop = spring({
    frame: local,
    fps,
    config: {damping: 15, stiffness: 170, mass: 0.75},
  });
  const exitT =
    exitFrame !== undefined
      ? interpolate(frame, [exitFrame, exitFrame + 9], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.in(Easing.cubic),
        })
      : 1;

  if (exitT <= 0.01) return null;

  const blurPx =
    interpolate(local, [0, 10], [18, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    }) +
    (1 - exitT) * 14;

  const scale = interpolate(pop, [0, 1], [0.85, 1]) * interpolate(exitT, [0, 1], [0.92, 1]);
  const opacity = Math.min(1, local / 6) * exitT;

  return (
    <div
      style={{
        position: 'absolute',
        left: SAFEZONE.innerLeft,
        width: SAFEZONE.innerWidth,
        top,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        opacity,
        transform: `scale(${scale.toFixed(4)})`,
        filter: blurPx > 0.35 ? `blur(${blurPx.toFixed(1)}px)` : 'none',
        pointerEvents: 'none',
      }}
    >
      {lead && (
        <div
          style={{
            fontFamily,
            fontSize: 34,
            fontWeight: 700,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: KC_COLORS.black,
            backgroundColor: 'rgba(255, 255, 255, 0.88)',
            padding: '6px 20px',
            borderRadius: 999,
            marginBottom: 10,
            boxShadow: '0 6px 20px rgba(0, 0, 0, 0.14)',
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
          lineHeight: 0.94,
          letterSpacing: '-0.04em',
          textTransform: 'uppercase',
          background: `linear-gradient(180deg, ${KC_COLORS.orangeLight} 0%, ${KC_COLORS.orange} 100%)`,
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          filter: `drop-shadow(0 0 26px ${KC_COLORS.orangeGlow}) drop-shadow(0 8px 18px rgba(0, 0, 0, 0.35))`,
        }}
      >
        {keyword}
      </div>
      {sub && (
        <div
          style={{
            fontFamily,
            fontSize: 30,
            fontWeight: 700,
            color: KC_COLORS.white,
            backgroundColor: 'rgba(10, 10, 10, 0.82)',
            padding: '8px 22px',
            borderRadius: 14,
            marginTop: 12,
            border: `1.5px solid rgba(255, 138, 0, 0.55)`,
            boxShadow: '0 10px 24px rgba(0, 0, 0, 0.25)',
          }}
        >
          {sub}
        </div>
      )}
    </div>
  );
};

/**
 * Konten.com themed floating pill badge.
 */
export const OrangePill: React.FC<{
  text: string;
  fontFamily: string;
  variant?: 'orange' | 'dark' | 'white';
  badge?: string;
}> = ({text, fontFamily, variant = 'dark', badge}) => {
  const bg =
    variant === 'orange'
      ? `linear-gradient(135deg, ${KC_COLORS.orange} 0%, ${KC_COLORS.orangeLight} 100%)`
      : variant === 'white'
      ? 'rgba(255, 255, 255, 0.95)'
      : 'rgba(14, 14, 18, 0.9)';
  const color = variant === 'white' ? KC_COLORS.black : KC_COLORS.white;
  const border =
    variant === 'orange'
      ? '1.5px solid rgba(255, 255, 255, 0.28)'
      : variant === 'white'
      ? '1.5px solid rgba(255, 90, 31, 0.35)'
      : '1.5px solid rgba(255, 138, 0, 0.45)';

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        padding: '13px 24px',
        borderRadius: 999,
        background: bg,
        border,
        color,
        fontFamily,
        fontSize: 28,
        fontWeight: 700,
        whiteSpace: 'nowrap',
        boxShadow:
          variant === 'orange'
            ? '0 14px 32px rgba(255, 90, 31, 0.4)'
            : '0 14px 32px rgba(0, 0, 0, 0.34)',
      }}
    >
      {badge && (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 26,
            height: 26,
            borderRadius: '50%',
            backgroundColor: variant === 'orange' ? 'rgba(255,255,255,0.22)' : KC_COLORS.orange,
            color: KC_COLORS.white,
            fontSize: 16,
            fontWeight: 800,
          }}
        >
          {badge}
        </span>
      )}
      <span>{text}</span>
    </div>
  );
};

/**
 * Clean smartphone bezel frame sized to fit comfortably inside the safezone.
 */
export const PhoneMockup: React.FC<{
  width?: number;
  height?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({width = 430, height = 910, children, style}) => {
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 52,
        padding: 13,
        background: 'linear-gradient(145deg, #27272A 0%, #09090B 100%)',
        border: '2px solid rgba(255, 255, 255, 0.18)',
        boxShadow:
          '0 30px 70px rgba(0, 0, 0, 0.58), 0 0 0 1px rgba(255, 90, 31, 0.22), 0 0 42px rgba(255, 90, 31, 0.18)',
        position: 'relative',
        ...style,
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: 40,
          overflow: 'hidden',
          backgroundColor: '#000',
          position: 'relative',
        }}
      >
        {children}
        {/* Dynamic island pill */}
        <div
          style={{
            position: 'absolute',
            top: 12,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 108,
            height: 26,
            borderRadius: 999,
            backgroundColor: '#09090B',
            zIndex: 10,
          }}
        />
      </div>
    </div>
  );
};

/**
 * Word-by-word active-highlight caption track strictly inside the safezone.
 * Automatically lifts slightly during the final CTA section so it never overlaps CTA widgets.
 */
export const KontencomCaptions: React.FC<{fontFamily: string}> = ({fontFamily}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const active = CAPTIONS.find((c) => frame >= c.s && frame < c.e);
  if (!active) return null;

  const local = frame - active.s;
  const pop = spring({
    frame: local,
    fps,
    config: {damping: 18, stiffness: 240, mass: 0.65},
  });
  const scale = interpolate(pop, [0, 1], [0.92, 1]);

  // Lift captions during 1:13..1:25.5 when bottom comment/follow CTA widgets are visible
  const inBottomCta = frame >= 2195;
  const topY = inBottomCta ? 1200 : 1365;

  return (
    <div
      style={{
        position: 'absolute',
        left: SAFEZONE.innerLeft,
        width: SAFEZONE.innerWidth,
        top: topY,
        zIndex: 80,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '8px 12px',
          padding: '14px 26px',
          borderRadius: 22,
          backgroundColor: 'rgba(10, 10, 10, 0.78)',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          boxShadow: '0 14px 36px rgba(0, 0, 0, 0.42)',
          transform: `scale(${scale.toFixed(4)})`,
          maxWidth: SAFEZONE.innerWidth - 20,
        }}
      >
        {active.words.map((word, idx) => {
          const isSpoken = frame >= word.s;
          const nextStart = active.words[idx + 1]?.s ?? active.e;
          const isCurrent = frame >= word.s && frame < nextStart;

          const color = isCurrent
            ? KC_COLORS.orangeLight
            : word.hl && isSpoken
            ? KC_COLORS.orange
            : isSpoken
            ? KC_COLORS.white
            : 'rgba(255, 255, 255, 0.42)';

          return (
            <span
              key={`${active.s}-${idx}`}
              style={{
                fontFamily,
                fontSize: 44,
                fontWeight: 800,
                lineHeight: 1.15,
                letterSpacing: '-0.02em',
                color,
                transform: isCurrent ? 'scale(1.06)' : 'scale(1)',
                textShadow: isCurrent
                  ? `0 0 22px ${KC_COLORS.orangeGlow}, 0 3px 10px rgba(0,0,0,0.65)`
                  : '0 2px 8px rgba(0,0,0,0.6)',
              }}
            >
              {word.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};
