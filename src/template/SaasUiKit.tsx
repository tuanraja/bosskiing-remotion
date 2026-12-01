import React from 'react';
import {Easing, Img, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {TECH_SAAS_COLORS} from './MotionPrimitives';

/**
 * Dark navy video thumbnail card with play icon and bottom progress bar.
 * Reusable for behind-head 3-up cards and 6-up search grids.
 */
export const VideoThumbCard: React.FC<{
  width?: number;
  height?: number;
  progress?: number;
  selected?: boolean;
  style?: React.CSSProperties;
}> = ({width = 250, height = 320, progress = 0.38, selected = false, style}) => {
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 24,
        background: 'linear-gradient(160deg, #182742 0%, #0E172A 100%)',
        border: selected
          ? `4px solid ${TECH_SAAS_COLORS.blueBright}`
          : '2px solid rgba(148, 163, 184, 0.25)',
        boxShadow: selected
          ? `0 22px 44px rgba(37, 99, 235, 0.35), 0 0 0 6px rgba(59, 130, 246, 0.22)`
          : '0 22px 44px rgba(9, 17, 36, 0.45)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
        ...style,
      }}
    >
      <div
        style={{
          width: Math.round(width * 0.3),
          height: Math.round(width * 0.3),
          borderRadius: '50%',
          border: '3px solid rgba(248, 250, 252, 0.72)',
          backgroundColor: 'rgba(255, 255, 255, 0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg width={28} height={28} viewBox="0 0 24 24" fill="#F8FAFC">
          <path d="M8 5.5v13l11-6.5-11-6.5z" />
        </svg>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 20,
          right: 20,
          bottom: 20,
          height: 8,
          borderRadius: 99,
          backgroundColor: 'rgba(148, 163, 184, 0.24)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${Math.round(progress * 100)}%`,
            height: '100%',
            borderRadius: 99,
            backgroundColor: TECH_SAAS_COLORS.blueBright,
          }}
        />
      </div>
    </div>
  );
};

export type PillIconType = 'clock' | 'copy' | 'x' | 'check' | 'none';

const PillIcon: React.FC<{type: PillIconType; color: string}> = ({type, color}) => {
  if (type === 'none') return null;
  if (type === 'clock') {
    return (
      <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2}>
        <circle cx={12} cy={12} r={9} />
        <path d="M12 7v5l3 2" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === 'copy') {
    return (
      <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2}>
        <rect x={9} y={9} width={11} height={11} rx={2.5} />
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
      </svg>
    );
  }
  if (type === 'x') {
    return (
      <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.4}>
        <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.4}>
      <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/**
 * Floating badge / pill card for problem callouts or behind-head tag orbit clouds.
 */
export const FloatingPill: React.FC<{
  label: string;
  fontFamily: string;
  tone?: 'light' | 'blue' | 'dark';
  icon?: PillIconType;
  fontSize?: number;
  style?: React.CSSProperties;
}> = ({label, fontFamily, tone = 'light', icon = 'none', fontSize = 28, style}) => {
  const bg =
    tone === 'blue'
      ? TECH_SAAS_COLORS.blue
      : tone === 'dark'
        ? TECH_SAAS_COLORS.darkCard
        : '#FFFFFF';
  const textColor = tone === 'light' ? TECH_SAAS_COLORS.textDark : '#FFFFFF';
  const iconColor = tone === 'light' ? TECH_SAAS_COLORS.blue : '#FFFFFF';

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 12,
        padding: '16px 26px',
        borderRadius: 18,
        backgroundColor: bg,
        color: textColor,
        fontFamily,
        fontSize,
        fontWeight: 600,
        whiteSpace: 'nowrap',
        boxShadow:
          tone === 'blue'
            ? '0 14px 30px rgba(37, 99, 235, 0.42)'
            : '0 14px 30px rgba(9, 17, 36, 0.28)',
        border:
          tone === 'dark' ? `1px solid ${TECH_SAAS_COLORS.darkBorder}` : '1px solid rgba(255,255,255,0.65)',
        ...style,
      }}
    >
      <PillIcon type={icon} color={iconColor} />
      <span>{label}</span>
    </div>
  );
};

export type SliderItemConfig = {
  label: string;
  fromPct: number;
  toPct: number;
  startFrame: number;
  endFrame: number;
};

/**
 * Glassmorphism control card with live-animated percentage sliders (e.g. "STYLE ANDA").
 */
export const SliderControlCard: React.FC<{
  title?: string;
  sliders: SliderItemConfig[];
  fontFamily: string;
  mode?: 'dark' | 'light';
  width?: number;
  style?: React.CSSProperties;
}> = ({title, sliders, fontFamily, mode = 'dark', width = 880, style}) => {
  const frame = useCurrentFrame();
  const isDark = mode === 'dark';

  return (
    <div
      style={{
        width,
        padding: '38px 42px',
        borderRadius: 32,
        backgroundColor: isDark ? TECH_SAAS_COLORS.darkGlass : '#FFFFFF',
        border: isDark
          ? `1.5px solid ${TECH_SAAS_COLORS.darkBorder}`
          : `1.5px solid ${TECH_SAAS_COLORS.lightBorder}`,
        boxShadow: isDark
          ? '0 28px 64px rgba(4, 10, 26, 0.55)'
          : '0 24px 56px rgba(37, 99, 235, 0.14)',
        display: 'flex',
        flexDirection: 'column',
        gap: 30,
        ...style,
      }}
    >
      {title && (
        <div
          style={{
            fontFamily,
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: isDark ? 'rgba(191, 219, 254, 0.72)' : TECH_SAAS_COLORS.textMuted,
          }}
        >
          {title}
        </div>
      )}

      {sliders.map((item) => {
        const pct = interpolate(frame, [item.startFrame, item.endFrame], [item.fromPct, item.toPct], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.inOut(Easing.cubic),
        });
        const clamped = Math.max(0, Math.min(100, pct));

        return (
          <div key={item.label} style={{display: 'flex', flexDirection: 'column', gap: 14}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
              <span
                style={{
                  fontFamily,
                  fontSize: 32,
                  fontWeight: 600,
                  color: isDark ? TECH_SAAS_COLORS.textLight : TECH_SAAS_COLORS.textDark,
                }}
              >
                {item.label}
              </span>
              <span
                style={{
                  fontFamily,
                  fontSize: 30,
                  fontWeight: 700,
                  fontVariantNumeric: 'tabular-nums',
                  color: TECH_SAAS_COLORS.blueBright,
                }}
              >
                {Math.round(clamped)}%
              </span>
            </div>

            <div
              style={{
                position: 'relative',
                height: 12,
                borderRadius: 99,
                backgroundColor: isDark ? 'rgba(148, 163, 184, 0.25)' : '#E2E8F0',
              }}
            >
              <div
                style={{
                  width: `${clamped.toFixed(1)}%`,
                  height: '100%',
                  borderRadius: 99,
                  background: `linear-gradient(90deg, ${TECH_SAAS_COLORS.blue} 0%, ${TECH_SAAS_COLORS.blueSoft} 100%)`,
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: `${clamped.toFixed(1)}%`,
                  top: '50%',
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  backgroundColor: '#FFFFFF',
                  border: `4px solid ${TECH_SAAS_COLORS.blueBright}`,
                  boxShadow: '0 6px 18px rgba(37, 99, 235, 0.45)',
                  transform: 'translate(-50%, -50%)',
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

/**
 * Interactive ON <-> OFF toggle card (e.g. "Referensi" switched off by cursor).
 */
export const ToggleSwitchCard: React.FC<{
  label: string;
  fontFamily: string;
  initialOn?: boolean;
  toggleFrame: number;
  width?: number;
  style?: React.CSSProperties;
}> = ({label, fontFamily, initialOn = true, toggleFrame, width = 560, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const toggleProgress = spring({
    frame: Math.max(0, frame - toggleFrame),
    fps,
    config: {damping: 16, stiffness: 210, mass: 0.65},
  });

  const onFraction = initialOn ? 1 - toggleProgress : toggleProgress;
  const knobX = interpolate(onFraction, [0, 1], [6, 52]);
  const trackBg = onFraction > 0.5 ? TECH_SAAS_COLORS.blueBright : '#CBD5E1';

  return (
    <div
      style={{
        width,
        padding: '26px 34px',
        borderRadius: 24,
        backgroundColor: '#FFFFFF',
        boxShadow: '0 22px 48px rgba(9, 17, 36, 0.4)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        ...style,
      }}
    >
      <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            backgroundColor: '#EEF4FF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={TECH_SAAS_COLORS.blue} strokeWidth={2.2}>
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <path d="M14 2v6h6" />
          </svg>
        </div>
        <span
          style={{
            fontFamily,
            fontSize: 32,
            fontWeight: 600,
            color: TECH_SAAS_COLORS.textDark,
          }}
        >
          {label}
        </span>
      </div>

      <div
        style={{
          width: 102,
          height: 56,
          borderRadius: 99,
          backgroundColor: trackBg,
          position: 'relative',
          padding: 6,
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: knobX,
            top: 6,
            width: 44,
            height: 44,
            borderRadius: '50%',
            backgroundColor: '#FFFFFF',
            boxShadow: '0 4px 12px rgba(15, 23, 42, 0.22)',
          }}
        />
      </div>
    </div>
  );
};

/**
 * Animated typewriter input bar supporting Search, AI Chat, and Comment CTA styles.
 */
export const TypingInputBar: React.FC<{
  variant: 'search' | 'chat' | 'comment';
  placeholder: string;
  typedText: string;
  typeStartFrame: number;
  typeEndFrame: number;
  fontFamily: string;
  attachedFile?: {name: string; meta: string; visibleFromFrame?: number};
  modelLabel?: string;
  submitClickFrame?: number;
  width?: number;
  style?: React.CSSProperties;
}> = ({
  variant,
  placeholder,
  typedText,
  typeStartFrame,
  typeEndFrame,
  fontFamily,
  attachedFile,
  modelLabel,
  submitClickFrame,
  width = 880,
  style,
}) => {
  const frame = useCurrentFrame();
  const chars = Math.round(
    interpolate(frame, [typeStartFrame, typeEndFrame], [0, typedText.length], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const visibleText = typedText.slice(0, chars);
  const showCaret = frame >= typeStartFrame && frame <= typeEndFrame + 12 && Math.floor(frame / 10) % 2 === 0;
  const isSubmitting =
    submitClickFrame !== undefined && frame >= submitClickFrame && frame < submitClickFrame + 8;

  if (variant === 'search') {
    return (
      <div
        style={{
          width,
          padding: '26px 34px',
          borderRadius: 99,
          backgroundColor: '#FFFFFF',
          boxShadow: '0 20px 50px rgba(37, 99, 235, 0.16)',
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          ...style,
        }}
      >
        <svg width={32} height={32} viewBox="0 0 24 24" fill="none" stroke={TECH_SAAS_COLORS.blue} strokeWidth={2.4}>
          <circle cx={11} cy={11} r={7} />
          <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
        </svg>
        <div
          style={{
            fontFamily,
            fontSize: 32,
            fontWeight: 500,
            color: visibleText ? TECH_SAAS_COLORS.textDark : TECH_SAAS_COLORS.textMuted,
          }}
        >
          {visibleText || placeholder}
          {showCaret && <span style={{color: TECH_SAAS_COLORS.blue}}>|</span>}
        </div>
      </div>
    );
  }

  if (variant === 'comment') {
    return (
      <div
        style={{
          width,
          padding: '16px 20px',
          borderRadius: 99,
          backgroundColor: '#FFFFFF',
          boxShadow: '0 18px 42px rgba(9, 17, 36, 0.45)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 18,
          ...style,
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              background: `linear-gradient(135deg, ${TECH_SAAS_COLORS.blueBright}, ${TECH_SAAS_COLORS.blue})`,
            }}
          />
          <div
            style={{
              fontFamily,
              fontSize: 30,
              fontWeight: 500,
              color: visibleText ? TECH_SAAS_COLORS.textDark : TECH_SAAS_COLORS.textMuted,
            }}
          >
            {visibleText || placeholder}
            {showCaret && <span style={{color: TECH_SAAS_COLORS.blue}}>|</span>}
          </div>
        </div>
        <div
          style={{
            width: 60,
            height: 60,
            borderRadius: '50%',
            backgroundColor: TECH_SAAS_COLORS.blue,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `scale(${isSubmitting ? 0.88 : 1})`,
          }}
        >
          <svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2.6}>
            <path d="M12 19V5M5 12l7-7 7 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    );
  }

  // Chat variant (Claude / AI assistant box)
  const fileVisible =
    attachedFile && (attachedFile.visibleFromFrame === undefined || frame >= attachedFile.visibleFromFrame);

  return (
    <div
      style={{
        width,
        padding: '32px 34px 26px',
        borderRadius: 32,
        backgroundColor: '#FFFFFF',
        border: `1.5px solid ${TECH_SAAS_COLORS.lightBorder}`,
        boxShadow: '0 26px 64px rgba(37, 99, 235, 0.16)',
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
        ...style,
      }}
    >
      <div
        style={{
          fontFamily,
          fontSize: 34,
          fontWeight: 500,
          minHeight: 46,
          color: visibleText ? TECH_SAAS_COLORS.textDark : TECH_SAAS_COLORS.textMuted,
        }}
      >
        {visibleText || placeholder}
        {showCaret && <span style={{color: TECH_SAAS_COLORS.accentOrange}}>|</span>}
      </div>

      {fileVisible && attachedFile && (
        <div
          style={{
            alignSelf: 'flex-start',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 14,
            padding: '14px 22px',
            borderRadius: 18,
            backgroundColor: '#F8FAFC',
            border: '1.5px solid #E2E8F0',
          }}
        >
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              backgroundColor: '#DBEAFE',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={TECH_SAAS_COLORS.blue} strokeWidth={2.2}>
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <path d="M14 2v6h6" />
            </svg>
          </div>
          <div style={{display: 'flex', flexDirection: 'column'}}>
            <span style={{fontFamily, fontSize: 24, fontWeight: 700, color: TECH_SAAS_COLORS.textDark}}>
              {attachedFile.name}
            </span>
            <span style={{fontFamily, fontSize: 18, fontWeight: 500, color: TECH_SAAS_COLORS.textMuted}}>
              {attachedFile.meta}
            </span>
          </div>
        </div>
      )}

      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 18, color: TECH_SAAS_COLORS.textMuted}}>
          <span style={{fontFamily, fontSize: 32, fontWeight: 400}}>+</span>
          {modelLabel && <span style={{fontFamily, fontSize: 24, fontWeight: 500}}>{modelLabel}</span>}
        </div>
        <div
          style={{
            width: 58,
            height: 58,
            borderRadius: 16,
            backgroundColor: TECH_SAAS_COLORS.accentOrange,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `scale(${isSubmitting ? 0.88 : 1})`,
          }}
        >
          <svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={2.6}>
            <path d="M12 19V5M5 12l7-7 7 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </div>
  );
};

/**
 * File chip dragged by cursor from (fromX, fromY) to (toX, toY).
 */
export const DraggableFileChip: React.FC<{
  name: string;
  meta: string;
  fontFamily: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  dragStartFrame: number;
  dragEndFrame: number;
  hideAfterDrop?: boolean;
}> = ({
  name,
  meta,
  fontFamily,
  fromX,
  fromY,
  toX,
  toY,
  dragStartFrame,
  dragEndFrame,
  hideAfterDrop = true,
}) => {
  const frame = useCurrentFrame();
  if (hideAfterDrop && frame >= dragEndFrame) {
    return null;
  }
  const t = interpolate(frame, [dragStartFrame, dragEndFrame], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  const x = fromX + (toX - fromX) * t;
  const y = fromY + (toY - fromY) * t - Math.sin(t * Math.PI) * 36;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: 'translate(-50%, -50%)',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 14,
        padding: '16px 24px',
        borderRadius: 20,
        backgroundColor: '#FFFFFF',
        border: `2px solid ${TECH_SAAS_COLORS.blueBright}`,
        boxShadow: '0 22px 48px rgba(37, 99, 235, 0.25)',
        zIndex: 30,
      }}
    >
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: 10,
          backgroundColor: '#DBEAFE',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={TECH_SAAS_COLORS.blue} strokeWidth={2.2}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6" />
        </svg>
      </div>
      <div style={{display: 'flex', flexDirection: 'column'}}>
        <span style={{fontFamily, fontSize: 25, fontWeight: 700, color: TECH_SAAS_COLORS.textDark}}>
          {name}
        </span>
        <span style={{fontFamily, fontSize: 18, fontWeight: 500, color: TECH_SAAS_COLORS.textMuted}}>
          {meta}
        </span>
      </div>
    </div>
  );
};

/**
 * Animated file generation / export progress card (0% -> 100% + blue check badge).
 */
export const ProgressExportCard: React.FC<{
  fileName: string;
  fontFamily: string;
  startFrame: number;
  completeFrame: number;
  width?: number;
  style?: React.CSSProperties;
}> = ({fileName, fontFamily, startFrame, completeFrame, width = 820, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const pct = interpolate(frame, [startFrame, completeFrame], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const done = frame >= completeFrame;
  const checkScale = done
    ? spring({frame: frame - completeFrame, fps, config: {damping: 12, stiffness: 200}})
    : 0;

  return (
    <div
      style={{
        width,
        padding: '30px 34px',
        borderRadius: 28,
        backgroundColor: '#FFFFFF',
        boxShadow: '0 24px 56px rgba(37, 99, 235, 0.16)',
        display: 'flex',
        flexDirection: 'column',
        gap: 22,
        ...style,
      }}
    >
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              backgroundColor: '#EEF4FF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke={TECH_SAAS_COLORS.blue} strokeWidth={2.2}>
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <path d="M14 2v6h6" />
            </svg>
          </div>
          <span style={{fontFamily, fontSize: 34, fontWeight: 700, color: TECH_SAAS_COLORS.textDark}}>
            {fileName}
          </span>
        </div>

        {done ? (
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: '50%',
              backgroundColor: TECH_SAAS_COLORS.blue,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${checkScale.toFixed(3)})`,
            }}
          >
            <svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={3}>
              <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        ) : (
          <span
            style={{
              fontFamily,
              fontSize: 30,
              fontWeight: 700,
              fontVariantNumeric: 'tabular-nums',
              color: TECH_SAAS_COLORS.blue,
            }}
          >
            {Math.round(pct)}%
          </span>
        )}
      </div>

      <div
        style={{
          width: '100%',
          height: 12,
          borderRadius: 99,
          backgroundColor: '#E2E8F0',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${pct.toFixed(1)}%`,
            height: '100%',
            borderRadius: 99,
            background: `linear-gradient(90deg, ${TECH_SAAS_COLORS.blue} 0%, ${TECH_SAAS_COLORS.blueSoft} 100%)`,
          }}
        />
      </div>
    </div>
  );
};

export type DashboardStep = {
  id: string;
  label: string;
  subtitle?: string;
  completionPct: number;
  panelContent: React.ReactNode;
  phonePreviewText?: string;
};

/**
 * Multi-step SaaS application window with blue header progress bar,
 * interactive sidebar steps, main panel, and embedded 9:16 phone preview.
 */
export const MultiStepDashboardWindow: React.FC<{
  title: string;
  steps: DashboardStep[];
  activeIndex: number;
  fontFamily: string;
  width?: number;
  height?: number;
  style?: React.CSSProperties;
}> = ({title, steps, activeIndex, fontFamily, width = 940, height = 1080, style}) => {
  const safeIndex = Math.max(0, Math.min(steps.length - 1, activeIndex));
  const current = steps[safeIndex];

  return (
    <div
      style={{
        width,
        height,
        borderRadius: 34,
        backgroundColor: '#FFFFFF',
        boxShadow: '0 32px 80px rgba(37, 99, 235, 0.2)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        border: '1.5px solid rgba(255, 255, 255, 0.85)',
        ...style,
      }}
    >
      {/* Blue Header */}
      <div
        style={{
          padding: '28px 34px',
          background: `linear-gradient(90deg, ${TECH_SAAS_COLORS.blue} 0%, ${TECH_SAAS_COLORS.blueBright} 100%)`,
          color: '#FFFFFF',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <span style={{fontFamily, fontSize: 32, fontWeight: 700}}>{title}</span>
          <span style={{fontFamily, fontSize: 22, fontWeight: 600, opacity: 0.92}}>
            Kelengkapan {current.completionPct}%
          </span>
        </div>
        <div style={{height: 8, borderRadius: 99, backgroundColor: 'rgba(255, 255, 255, 0.28)', overflow: 'hidden'}}>
          <div
            style={{
              width: `${current.completionPct}%`,
              height: '100%',
              borderRadius: 99,
              backgroundColor: '#FFFFFF',
            }}
          />
        </div>
      </div>

      {/* Body: Sidebar + Content + Phone Preview */}
      <div style={{flex: 1, display: 'flex', minHeight: 0}}>
        {/* Sidebar */}
        <div
          style={{
            width: 330,
            padding: '24px 18px',
            backgroundColor: '#F8FAFC',
            borderRight: '1.5px solid #E2E8F0',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          {steps.map((step, idx) => {
            const isActive = idx === safeIndex;
            return (
              <div
                key={step.id}
                style={{
                  padding: '14px 18px',
                  borderRadius: 14,
                  backgroundColor: isActive ? '#DBEAFE' : 'transparent',
                  color: isActive ? TECH_SAAS_COLORS.blue : '#475569',
                  fontFamily,
                  fontSize: 22,
                  fontWeight: isActive ? 700 : 500,
                }}
              >
                {step.label}
              </div>
            );
          })}
        </div>

        {/* Right panel */}
        <div
          style={{
            flex: 1,
            padding: '28px 30px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 20,
          }}
        >
          <div style={{display: 'flex', flexDirection: 'column', gap: 14}}>
            <div style={{fontFamily, fontSize: 28, fontWeight: 700, color: TECH_SAAS_COLORS.textDark}}>
              {current.label}
            </div>
            {current.subtitle && (
              <div style={{fontFamily, fontSize: 20, color: TECH_SAAS_COLORS.textMuted}}>
                {current.subtitle}
              </div>
            )}
            <div>{current.panelContent}</div>
          </div>

          {/* Embedded 9:16 phone preview */}
          <div
            style={{
              alignSelf: 'center',
              width: 300,
              height: 430,
              borderRadius: 34,
              border: '8px solid #0F172A',
              background: 'linear-gradient(180deg, #1E3A8A 0%, #091124 100%)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 24,
              textAlign: 'center',
              boxShadow: '0 20px 44px rgba(15, 23, 42, 0.25)',
            }}
          >
            <div style={{fontFamily, fontSize: 28, fontWeight: 700, color: '#FFFFFF'}}>
              {current.phonePreviewText ?? 'Preview Gaya Anda'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Interactive Save / Bookmark CTA pill button ("Simpan" -> "Tersimpan").
 */
export const BookmarkCtaButton: React.FC<{
  idleLabel?: string;
  savedLabel?: string;
  clickFrame: number;
  fontFamily: string;
  style?: React.CSSProperties;
}> = ({idleLabel = 'Simpan', savedLabel = 'Tersimpan', clickFrame, fontFamily, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const saved = frame >= clickFrame;
  const bounce = saved
    ? spring({frame: frame - clickFrame, fps, config: {damping: 12, stiffness: 220}})
    : 1;
  const scale = saved ? interpolate(bounce, [0, 0.5, 1], [0.9, 1.06, 1]) : 1;

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 14,
        padding: '18px 36px',
        borderRadius: 20,
        backgroundColor: saved ? TECH_SAAS_COLORS.blue : 'rgba(255, 255, 255, 0.16)',
        border: `2px solid ${saved ? TECH_SAAS_COLORS.blueSoft : 'rgba(255, 255, 255, 0.35)'}`,
        color: '#FFFFFF',
        fontFamily,
        fontSize: 32,
        fontWeight: 700,
        transform: `scale(${scale.toFixed(3)})`,
        boxShadow: saved ? '0 18px 40px rgba(37, 99, 235, 0.45)' : '0 12px 28px rgba(9, 17, 36, 0.35)',
        ...style,
      }}
    >
      <svg
        width={28}
        height={28}
        viewBox="0 0 24 24"
        fill={saved ? '#FFFFFF' : 'none'}
        stroke="#FFFFFF"
        strokeWidth={2.4}
      >
        <path d="M6 4h12v17l-6-4-6 4V4z" strokeLinejoin="round" />
      </svg>
      <span>{saved ? savedLabel : idleLabel}</span>
    </div>
  );
};

/**
 * Editorial visual cutout stage with thin circular arc framing (for user-supplied PNG cutouts or SVGs).
 */
export const EditorialCutoutStage: React.FC<{
  imageSrc?: string;
  customVisual?: React.ReactNode;
  size?: number;
  arcOpacity?: number;
  rotateRange?: [number, number];
  style?: React.CSSProperties;
}> = ({imageSrc, customVisual, size = 460, arcOpacity = 0.35, rotateRange = [-4, 4], style}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const rot = interpolate(frame, [0, Math.max(1, durationInFrames)], rotateRange, {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'relative',
        width: size,
        height: size,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...style,
      }}
    >
      <svg
        width={size * 1.45}
        height={size * 1.45}
        viewBox="0 0 400 400"
        style={{position: 'absolute', pointerEvents: 'none', opacity: arcOpacity}}
      >
        <circle cx={200} cy={200} r={185} fill="none" stroke="#93C5FD" strokeWidth={1.5} />
      </svg>
      <div
        style={{
          transform: `rotate(${rot.toFixed(2)}deg)`,
          filter: 'drop-shadow(0 28px 46px rgba(4, 10, 26, 0.55))',
        }}
      >
        {imageSrc ? (
          <Img src={imageSrc} style={{width: size, height: size, objectFit: 'contain'}} />
        ) : (
          customVisual
        )}
      </div>
    </div>
  );
};
