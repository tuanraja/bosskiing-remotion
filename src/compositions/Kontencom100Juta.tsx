import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {loadFont} from '@remotion/google-fonts/PlusJakartaSans';
import {
  AnimatedCursorPath,
  BlurDissolve,
  CameraRig,
  DirectionalBlur,
  MaskedTalkingHead,
  OrbitBehindHead,
  SfxCueTrack,
  type SfxCue,
} from '../template';
import {
  KC_COLORS,
  KontencomBg,
  KontencomCaptions,
  KontencomLogo,
  OrangeGlowKeyword,
  OrangePill,
  PhoneMockup,
  SAFEZONE,
} from './KontencomBrand';

const {fontFamily} = loadFont('normal', {
  weights: ['500', '600', '700', '800'],
  subsets: ['latin'],
});

export const KONTENCOM_TOTAL_FRAMES = 2564; // 85.47s @ 30fps

// Exact scene boundaries aligned to 30fps talking-head transcript
const S1_END = 495; // 16.5s (Masked Talking Head 1: Hook + Bio + Hape Kentang + Sini gue ajarin)
const S2_START = 495; // 16.5s -> 21.0s (Cutaway: Search konten.com + Cari kontencom)
const S2_DUR = 135;
const S3_START = 630; // 21.0s -> 26.4s (Cutaway: Tampilan awal apk -> Login Google + Sosmed)
const S3_DUR = 162;
const S4_START = 792; // 26.4s -> 34.9s (Cutaway: Campaign scroll video)
const S4_DUR = 255;
const S5_START = 1047; // 34.9s -> 39.5s (Cutaway: Card Campaign Emina Rp4.000/1000 views)
const S5_DUR = 138;
const S6_START = 1185; // 39.5s -> 47.5s (Masked Talking Head 2: 1 Juta Views = 4 Juta + UMR Jakarta)
const S6_DUR = 240;
const S7_START = 1425; // 47.5s -> 58.5s (Cutaway: 4-Step Dashboard Checklist)
const S7_DUR = 330;
const S8_START = 1755; // 58.5s -> 71.0s (Cutaway: Dompet -> Withdraw -> Rekening -> Bukti BCA)
const S8_DUR = 375;
const S9_START = 2130; // 71.0s -> 85.47s (Masked Talking Head 3: Segampang Itu + Komen Belajar + Rating + Follow)
const S9_DUR = KONTENCOM_TOTAL_FRAMES - S9_START;

/** Subtle directional blur whip-in wrapper for snappy cutaway transitions. */
const WhipIn: React.FC<{
  direction?: 'up' | 'left' | 'right';
  duration?: number;
  children: React.ReactNode;
}> = ({direction = 'up', duration = 10, children}) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const blur = Math.sin(t * Math.PI) * 18;
  const dist = (1 - t) * 120;
  const tx = direction === 'left' ? dist : direction === 'right' ? -dist : 0;
  const ty = direction === 'up' ? dist : 0;

  return (
    <AbsoluteFill>
      <DirectionalBlur
        dx={direction === 'up' ? 0 : blur}
        dy={direction === 'up' ? blur : 0}
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`,
        }}
      >
        {children}
      </DirectionalBlur>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * SCENE 1: Masked Talking Head 1 (0:00 – 0:16.5 | f 0–495)
 * Hook "100 JUTA" + Bukti BCA behind head -> Bio Pills -> "HAPE KENTANG"
 * ==========================================================================*/
const Scene1HookMasked: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <CameraRig
      keyframes={[
        {frame: 0, x: 0, y: 0, scale: 1.0},
        {frame: 120, x: 0, y: -12, scale: 1.06},
        {frame: 310, x: 0, y: 0, scale: 1.02},
        {frame: 400, x: 0, y: -10, scale: 1.07},
        {frame: 495, x: 0, y: 0, scale: 1.0},
      ]}
      blurStrength={0.18}
    >
      <MaskedTalkingHead
        baseSrc={staticFile('assets/kc/matte1-base.mp4')}
        matteSrc={staticFile('assets/kc/matte1-fg.mov')}
        baseMuted
        vignetteOpacity={0.18}
        behindSubject={
          <AbsoluteFill>
            {/* 0:00-0:04.3 (f 0-130): 100 JUTA glow + Bukti transfer BCA tilted behind head */}
            <OrangeGlowKeyword
              lead="UMUR 18 TAHUN"
              keyword="100 JUTA"
              sub="PERTAMA"
              fontFamily={fontFamily}
              delay={14}
              exitFrame={124}
              fontSize={126}
              top={250}
            />
            <OrbitBehindHead
              exitFrame={124}
              floatAmplitude={8}
              items={[
                {
                  id: 'bca-1',
                  x: 215,
                  y: 660,
                  rotate: -9,
                  delay: 24,
                  content: (
                    <div
                      style={{
                        width: 215,
                        borderRadius: 20,
                        overflow: 'hidden',
                        border: `2.5px solid ${KC_COLORS.orangeLight}`,
                        boxShadow: '0 20px 44px rgba(0,0,0,0.45)',
                        backgroundColor: '#111',
                      }}
                    >
                      <Img
                        src={staticFile('assets/kc/bukti-ornamen-1.jpg')}
                        style={{width: '100%', height: 320, objectFit: 'cover', display: 'block'}}
                      />
                    </div>
                  ),
                },
                {
                  id: 'bca-2',
                  x: 805,
                  y: 635,
                  rotate: 8,
                  delay: 34,
                  content: (
                    <div
                      style={{
                        width: 205,
                        borderRadius: 20,
                        overflow: 'hidden',
                        border: `2.5px solid ${KC_COLORS.orange}`,
                        boxShadow: '0 20px 44px rgba(0,0,0,0.45)',
                        backgroundColor: '#111',
                      }}
                    >
                      <Img
                        src={staticFile('assets/kc/bukti-ornamen-2.jpg')}
                        style={{width: '100%', height: 300, objectFit: 'cover', display: 'block'}}
                      />
                    </div>
                  ),
                },
              ]}
            />

            {/* 0:04.4-0:10.3 (f 133-310): Bio Pill Tags behind head */}
            {frame >= 130 && frame <= 322 && (
              <OrbitBehindHead
                exitFrame={306}
                floatAmplitude={7}
                items={[
                  {
                    id: 'pill-creator',
                    x: 255,
                    y: 410,
                    rotate: -5,
                    delay: 145,
                    content: (
                      <OrangePill
                        text="Content Creator"
                        fontFamily={fontFamily}
                        variant="dark"
                        badge="★"
                      />
                    ),
                  },
                  {
                    id: 'pill-clipper',
                    x: 785,
                    y: 470,
                    rotate: 5,
                    delay: 185,
                    content: (
                      <OrangePill
                        text="Content Clipper"
                        fontFamily={fontFamily}
                        variant="orange"
                        badge="✂"
                      />
                    ),
                  },
                  {
                    id: 'pill-gaji',
                    x: 265,
                    y: 635,
                    rotate: -4,
                    delay: 252,
                    content: (
                      <OrangePill
                        text="Gaji ≈ Manager"
                        fontFamily={fontFamily}
                        variant="white"
                        badge="Rp"
                      />
                    ),
                  },
                ]}
              />
            )}

            {/* 0:10.4-0:13.8 (f 314-415): HAPE KENTANG focus-pull behind head */}
            {frame >= 314 && (
              <OrangeGlowKeyword
                lead="CUMA MODAL"
                keyword="HAPE KENTANG"
                fontFamily={fontFamily}
                delay={334}
                exitFrame={408}
                fontSize={96}
                top={275}
              />
            )}
          </AbsoluteFill>
        }
      />
    </CameraRig>
  );
};

/* ============================================================================
 * SCENE 2: Cutaway Search konten.com (0:16.5 – 0:21.0 | f 495–630, dur 135)
 * ==========================================================================*/
const Scene2SearchStore: React.FC = () => {
  const frame = useCurrentFrame();
  const query = 'konten.com';
  const typedLen = Math.floor(
    interpolate(frame, [8, 42], [0, query.length], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const typed = query.slice(0, typedLen);

  return (
    <WhipIn direction="up">
      <KontencomBg mode="dark">
        <CameraRig
          keyframes={[
            {frame: 0, x: 0, y: 0, scale: 1.0},
            {frame: 52, x: 0, y: 12, scale: 1.03},
            {frame: 95, x: -55, y: -40, scale: 1.18},
            {frame: 135, x: -55, y: -40, scale: 1.2},
          ]}
        >
          {/* Animated Search Bar inside safezone */}
          <BlurDissolve
            delay={4}
            enterDuration={10}
            style={{
              position: 'absolute',
              left: SAFEZONE.innerLeft + 45,
              top: 265,
              width: SAFEZONE.innerWidth - 90,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                padding: '18px 26px',
                borderRadius: 999,
                backgroundColor: KC_COLORS.white,
                boxShadow: '0 20px 50px rgba(0,0,0,0.45), 0 0 0 3px rgba(255, 90, 31, 0.35)',
              }}
            >
              <svg width={28} height={28} viewBox="0 0 24 24" fill="none">
                <circle cx={11} cy={11} r={7} stroke={KC_COLORS.orange} strokeWidth={2.6} />
                <path d="M20 20l-4-4" stroke={KC_COLORS.orange} strokeWidth={2.6} strokeLinecap="round" />
              </svg>
              <span
                style={{
                  fontFamily,
                  fontSize: 32,
                  fontWeight: 700,
                  color: KC_COLORS.black,
                  flex: 1,
                }}
              >
                {typed}
                <span style={{color: KC_COLORS.orange, opacity: frame % 16 < 8 ? 1 : 0}}>|</span>
              </span>
              <span
                style={{
                  fontFamily,
                  fontSize: 20,
                  fontWeight: 700,
                  color: KC_COLORS.white,
                  background: `linear-gradient(135deg, ${KC_COLORS.orange}, ${KC_COLORS.orangeLight})`,
                  padding: '8px 18px',
                  borderRadius: 999,
                }}
              >
                App Store / Play Store
              </span>
            </div>
          </BlurDissolve>

          {/* Phone with cari-kontencom.jpg */}
          <BlurDissolve
            delay={34}
            enterDuration={14}
            fromY={60}
            style={{
              position: 'absolute',
              left: SAFEZONE.centerX - 215,
              top: 385,
            }}
          >
            <PhoneMockup width={430} height={890}>
              <Img
                src={staticFile('assets/kc/cari-kontencom.jpg')}
                style={{width: '100%', height: '100%', objectFit: 'cover'}}
              />
            </PhoneMockup>
          </BlurDissolve>

          <AnimatedCursorPath
            enterFrame={56}
            waypoints={[
              {frame: 56, x: 760, y: 980},
              {frame: 92, x: 640, y: 690, clickAt: true, holdClickFrames: 10},
              {frame: 130, x: 640, y: 690},
            ]}
          />
        </CameraRig>
      </KontencomBg>
    </WhipIn>
  );
};

/* ============================================================================
 * SCENE 3: Cutaway Login Google + Connect Sosmed (0:21.0 – 0:26.4 | f 630–792, dur 162)
 * ==========================================================================*/
const Scene3LoginSosmed: React.FC = () => {
  const frame = useCurrentFrame();
  const loginProgress = interpolate(frame, [46, 62], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  return (
    <WhipIn direction="left">
      <KontencomBg mode="light">
        <CameraRig
          keyframes={[
            {frame: 0, x: 0, y: 0, scale: 1.0},
            {frame: 55, x: 0, y: -30, scale: 1.08},
            {frame: 110, x: 0, y: -70, scale: 1.15},
            {frame: 162, x: 0, y: -20, scale: 1.06},
          ]}
        >
          {/* Step Header Pill */}
          <BlurDissolve
            delay={4}
            style={{
              position: 'absolute',
              left: SAFEZONE.innerLeft,
              width: SAFEZONE.innerWidth,
              top: 255,
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <OrangePill
              text={frame < 55 ? '1. Daftar Pakai Akun Google' : '2. Sambungkan Akun Sosmed'}
              fontFamily={fontFamily}
              variant="orange"
              badge="✓"
            />
          </BlurDissolve>

          {/* Phone transitioning tampilan-awal-apk -> tampilan-login */}
          <div
            style={{
              position: 'absolute',
              left: SAFEZONE.centerX - 215,
              top: 360,
            }}
          >
            <PhoneMockup width={430} height={900}>
              <Img
                src={staticFile('assets/kc/tampilan-awal-apk.jpg')}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  opacity: 1 - loginProgress,
                }}
              />
              <Img
                src={staticFile('assets/kc/tampilan-login.jpg')}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  opacity: loginProgress,
                }}
              />
            </PhoneMockup>
          </div>

          {/* Floating social badge on right side inside safezone */}
          <BlurDissolve
            delay={108}
            enterDuration={10}
            style={{
              position: 'absolute',
              left: 550,
              top: 940,
            }}
          >
            <OrangePill text="TikTok • IG • YT" fontFamily={fontFamily} variant="dark" badge="+" />
          </BlurDissolve>

          <AnimatedCursorPath
            enterFrame={22}
            waypoints={[
              {frame: 22, x: 760, y: 1120},
              {frame: 44, x: 515, y: 1080, clickAt: true, holdClickFrames: 8},
              {frame: 88, x: 515, y: 920, clickAt: true, holdClickFrames: 10},
              {frame: 155, x: 640, y: 960},
            ]}
          />
        </CameraRig>
      </KontencomBg>
    </WhipIn>
  );
};

/* ============================================================================
 * SCENE 4: Cutaway Campaign Scroll Video (0:26.4 – 0:34.9 | f 792–1047, dur 255)
 * ==========================================================================*/
const Scene4CampaignScroll: React.FC = () => {
  return (
    <WhipIn direction="up">
      <KontencomBg mode="dark">
        <CameraRig
          keyframes={[
            {frame: 0, x: 0, y: 0, scale: 1.0},
            {frame: 110, x: 0, y: -25, scale: 1.08},
            {frame: 255, x: 0, y: 15, scale: 1.04},
          ]}
        >
          <BlurDissolve
            delay={6}
            style={{
              position: 'absolute',
              left: SAFEZONE.innerLeft,
              width: SAFEZONE.innerWidth,
              top: 252,
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <OrangePill text="Banyak Campaign Clipping" fontFamily={fontFamily} variant="orange" badge="🔥" />
          </BlurDissolve>

          <div
            style={{
              position: 'absolute',
              left: SAFEZONE.centerX - 215,
              top: 355,
            }}
          >
            <PhoneMockup width={430} height={910}>
              <OffthreadVideo
                src={staticFile('assets/kc/campaign-scroll.mp4')}
                muted
                playbackRate={0.78}
                style={{width: '100%', height: '100%', objectFit: 'cover'}}
              />
            </PhoneMockup>
          </div>

          {/* Floating callout pills strictly inside safezone */}
          <BlurDissolve
            delay={55}
            style={{position: 'absolute', left: 96, top: 600}}
          >
            <OrangePill text="Bebas Pilih" fontFamily={fontFamily} variant="white" />
          </BlurDissolve>
          <BlurDissolve
            delay={125}
            style={{position: 'absolute', left: 575, top: 820}}
          >
            <OrangePill text="Bayaran Beda-Beda" fontFamily={fontFamily} variant="dark" badge="Rp" />
          </BlurDissolve>
        </CameraRig>
      </KontencomBg>
    </WhipIn>
  );
};

/* ============================================================================
 * SCENE 5: Cutaway Card Campaign Emina (0:34.9 – 0:39.5 | f 1047–1185, dur 138)
 * ==========================================================================*/
const Scene5EminaCard: React.FC = () => {
  const frame = useCurrentFrame();
  const rateVal = Math.round(
    interpolate(frame, [42, 92], [0, 4000], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    })
  );

  return (
    <WhipIn direction="right">
      <KontencomBg mode="dark">
        <CameraRig
          keyframes={[
            {frame: 0, x: 0, y: 0, scale: 0.96},
            {frame: 50, x: 0, y: -15, scale: 1.06},
            {frame: 138, x: 0, y: -20, scale: 1.1},
          ]}
        >
          <BlurDissolve
            delay={4}
            style={{
              position: 'absolute',
              left: SAFEZONE.innerLeft,
              width: SAFEZONE.innerWidth,
              top: 255,
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <OrangePill text="Contoh: Campaign Emina" fontFamily={fontFamily} variant="orange" badge="★" />
          </BlurDissolve>

          {/* Hero Emina Card */}
          <BlurDissolve
            delay={10}
            enterDuration={12}
            style={{
              position: 'absolute',
              left: SAFEZONE.centerX - 245,
              top: 365,
              width: 490,
            }}
          >
            <div
              style={{
                borderRadius: 30,
                overflow: 'hidden',
                border: `3px solid ${KC_COLORS.orangeLight}`,
                boxShadow: `0 28px 64px rgba(0,0,0,0.58), 0 0 44px ${KC_COLORS.orangeGlow}`,
                backgroundColor: '#111',
              }}
            >
              <Img
                src={staticFile('assets/kc/card-emina.jpg')}
                style={{width: '100%', height: 'auto', display: 'block'}}
              />
            </div>
          </BlurDissolve>

          {/* Animated Rate Counter Card */}
          <BlurDissolve
            delay={38}
            enterDuration={10}
            style={{
              position: 'absolute',
              left: SAFEZONE.innerLeft + 55,
              width: SAFEZONE.innerWidth - 110,
              top: 1090,
            }}
          >
            <div
              style={{
                padding: '22px 30px',
                borderRadius: 24,
                background: 'rgba(18, 18, 22, 0.94)',
                border: `2px solid ${KC_COLORS.orange}`,
                boxShadow: '0 20px 44px rgba(0,0,0,0.48)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span style={{fontFamily, fontSize: 28, fontWeight: 700, color: KC_COLORS.textMuted}}>
                Rate Campaign
              </span>
              <span
                style={{
                  fontFamily,
                  fontSize: 40,
                  fontWeight: 800,
                  color: KC_COLORS.orangeLight,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                Rp{rateVal.toLocaleString('id-ID')} / 1.000 views
              </span>
            </div>
          </BlurDissolve>
        </CameraRig>
      </KontencomBg>
    </WhipIn>
  );
};

/* ============================================================================
 * SCENE 6: Masked Talking Head 2 (0:39.5 – 0:47.5 | f 1185–1425, dur 240)
 * 1 Juta Views = Rp4.000.000 + "≈ UMR JAKARTA" behind head
 * ==========================================================================*/
const Scene6MathAndUmrMasked: React.FC = () => {
  const frame = useCurrentFrame();
  const payout = Math.round(
    interpolate(frame, [40, 108], [4000, 4000000], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    })
  );

  return (
    <CameraRig
      keyframes={[
        {frame: 0, x: 0, y: 0, scale: 1.0},
        {frame: 115, x: 0, y: -10, scale: 1.06},
        {frame: 240, x: 0, y: 0, scale: 1.02},
      ]}
      blurStrength={0.18}
    >
      <MaskedTalkingHead
        baseSrc={staticFile('assets/kc/matte2-base.mp4')}
        matteSrc={staticFile('assets/kc/matte2-fg.mov')}
        baseMuted
        vignetteOpacity={0.18}
        behindSubject={
          <AbsoluteFill>
            {/* f 0..136 (39.5s-44.0s): Emina card tilted behind shoulder + live payout badge */}
            <OrbitBehindHead
              exitFrame={134}
              floatAmplitude={6}
              items={[
                {
                  id: 'emina-behind',
                  x: 225,
                  y: 625,
                  rotate: -8,
                  delay: 6,
                  content: (
                    <div
                      style={{
                        width: 235,
                        borderRadius: 20,
                        overflow: 'hidden',
                        border: `2.5px solid ${KC_COLORS.orangeLight}`,
                        boxShadow: '0 18px 40px rgba(0,0,0,0.45)',
                      }}
                    >
                      <Img
                        src={staticFile('assets/kc/card-emina.jpg')}
                        style={{width: '100%', height: 'auto', display: 'block'}}
                      />
                    </div>
                  ),
                },
                {
                  id: 'views-pill',
                  x: 780,
                  y: 440,
                  rotate: 5,
                  delay: 22,
                  content: (
                    <OrangePill text="1 JUTA VIEWS" fontFamily={fontFamily} variant="orange" badge="▶" />
                  ),
                },
              ]}
            />

            {/* f 142..240 (44.2s-47.5s): ≈ UMR JAKARTA behind head */}
            <OrangeGlowKeyword
              lead="HAMPIR SETARA"
              keyword="≈ UMR JAKARTA"
              fontFamily={fontFamily}
              delay={142}
              fontSize={96}
              top={265}
            />
          </AbsoluteFill>
        }
        frontOverlay={
          frame < 142 ? (
            <BlurDissolve
              delay={34}
              exitFrame={132}
              style={{
                position: 'absolute',
                left: SAFEZONE.innerLeft + 80,
                width: SAFEZONE.innerWidth - 160,
                top: 1120,
              }}
            >
              <div
                style={{
                  padding: '20px 28px',
                  borderRadius: 24,
                  background: 'rgba(10, 10, 10, 0.88)',
                  border: `2px solid ${KC_COLORS.orangeLight}`,
                  boxShadow: `0 18px 42px rgba(0,0,0,0.45), 0 0 30px ${KC_COLORS.orangeGlow}`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <span
                  style={{
                    fontFamily,
                    fontSize: 24,
                    fontWeight: 700,
                    color: KC_COLORS.orangeSoft,
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                  }}
                >
                  Rp4.000 × 1.000 (1 Juta Views)
                </span>
                <span
                  style={{
                    fontFamily,
                    fontSize: 54,
                    fontWeight: 800,
                    color: KC_COLORS.white,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  Rp{payout.toLocaleString('id-ID')}
                </span>
              </div>
            </BlurDissolve>
          ) : null
        }
      />
    </CameraRig>
  );
};

/* ============================================================================
 * SCENE 7: Cutaway 4-Step Dashboard Checklist (0:47.5 – 0:58.5 | f 1425–1755, dur 330)
 * ==========================================================================*/
const WORKFLOW_STEPS = [
  {num: '01', title: 'Pilih & Join Campaign', desc: 'Pilih brand yang cocok, lalu klik Join Campaign', checkAt: 145},
  {num: '02', title: 'Baca Brief Campaign', desc: 'Cek aturan, hashtag, dan format video', checkAt: 215},
  {num: '03', title: 'Edit Video Konten', desc: 'Edit singkat langsung dari HP', checkAt: 258},
  {num: '04', title: 'Posting ke Sosmed', desc: 'Upload ke TikTok / Reels & mulai kumpulkan views', checkAt: 292},
];

const Scene7WorkflowDashboard: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const completedCount = WORKFLOW_STEPS.filter((s) => frame >= s.checkAt).length;
  const pct = Math.round(
    interpolate(
      completedCount,
      [0, 1, 2, 3, 4],
      [12, 25, 50, 75, 100],
      {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}
    )
  );

  return (
    <WhipIn direction="up">
      <KontencomBg mode="dark">
        <CameraRig
          keyframes={[
            {frame: 0, x: 0, y: 0, scale: 1.0},
            {frame: 145, x: 0, y: 30, scale: 1.07},
            {frame: 215, x: 0, y: -10, scale: 1.08},
            {frame: 292, x: 0, y: -55, scale: 1.08},
            {frame: 330, x: 0, y: -15, scale: 1.03},
          ]}
        >
          {/* Dashboard Card strictly inside safezone */}
          <div
            style={{
              position: 'absolute',
              left: SAFEZONE.innerLeft + 20,
              width: SAFEZONE.innerWidth - 40,
              top: 295,
              borderRadius: 32,
              backgroundColor: 'rgba(18, 18, 22, 0.94)',
              border: '1.5px solid rgba(255, 255, 255, 0.14)',
              boxShadow: '0 32px 72px rgba(0, 0, 0, 0.56)',
              overflow: 'hidden',
            }}
          >
            {/* Header + Orange Progress Bar */}
            <div
              style={{
                padding: '28px 32px 24px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                <div>
                  <div
                    style={{
                      fontFamily,
                      fontSize: 20,
                      fontWeight: 700,
                      color: KC_COLORS.orangeLight,
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                    }}
                  >
                    WORKFLOW CLIPPER
                  </div>
                  <div style={{fontFamily, fontSize: 34, fontWeight: 800, color: KC_COLORS.white, marginTop: 4}}>
                    Cara Kerjain Campaign
                  </div>
                </div>
                <div
                  style={{
                    fontFamily,
                    fontSize: 34,
                    fontWeight: 800,
                    color: KC_COLORS.orangeLight,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {pct}%
                </div>
              </div>
              <div
                style={{
                  marginTop: 18,
                  height: 12,
                  borderRadius: 999,
                  backgroundColor: 'rgba(255,255,255,0.1)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${pct}%`,
                    height: '100%',
                    borderRadius: 999,
                    background: `linear-gradient(90deg, ${KC_COLORS.orange} 0%, ${KC_COLORS.orangeLight} 100%)`,
                  }}
                />
              </div>
            </div>

            {/* 4 Checklist Rows */}
            <div style={{padding: '24px 28px 30px', display: 'flex', flexDirection: 'column', gap: 18}}>
              {WORKFLOW_STEPS.map((step, i) => {
                const done = frame >= step.checkAt;
                const checkPop = done
                  ? spring({
                      frame: frame - step.checkAt,
                      fps,
                      config: {damping: 14, stiffness: 220},
                    })
                  : 0;
                const activeRow =
                  (i === 0 && frame < 200) ||
                  (i === 1 && frame >= 200 && frame < 248) ||
                  (i === 2 && frame >= 248 && frame < 282) ||
                  (i === 3 && frame >= 282);

                return (
                  <div
                    key={step.num}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 20,
                      padding: '22px 24px',
                      borderRadius: 22,
                      backgroundColor: activeRow
                        ? 'rgba(255, 90, 31, 0.14)'
                        : 'rgba(255, 255, 255, 0.04)',
                      border: activeRow
                        ? `2px solid ${KC_COLORS.orange}`
                        : done
                        ? '1.5px solid rgba(34, 197, 94, 0.45)'
                        : '1.5px solid rgba(255, 255, 255, 0.08)',
                    }}
                  >
                    <div
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: 16,
                        background: done
                          ? `linear-gradient(135deg, ${KC_COLORS.orange}, ${KC_COLORS.orangeLight})`
                          : 'rgba(255,255,255,0.08)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: KC_COLORS.white,
                        fontFamily,
                        fontSize: 24,
                        fontWeight: 800,
                        flexShrink: 0,
                        transform: done ? `scale(${interpolate(checkPop, [0, 1], [0.75, 1])})` : 'scale(1)',
                      }}
                    >
                      {done ? '✓' : step.num}
                    </div>
                    <div style={{flex: 1}}>
                      <div style={{fontFamily, fontSize: 30, fontWeight: 800, color: KC_COLORS.white}}>
                        {step.title}
                      </div>
                      <div
                        style={{
                          fontFamily,
                          fontSize: 22,
                          fontWeight: 500,
                          color: KC_COLORS.textMuted,
                          marginTop: 4,
                        }}
                      >
                        {step.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <AnimatedCursorPath
            enterFrame={90}
            waypoints={[
              {frame: 90, x: 820, y: 1120},
              {frame: 145, x: 480, y: 530, clickAt: true, holdClickFrames: 8},
              {frame: 215, x: 480, y: 695, clickAt: true, holdClickFrames: 8},
              {frame: 258, x: 480, y: 860, clickAt: true, holdClickFrames: 8},
              {frame: 292, x: 480, y: 1025, clickAt: true, holdClickFrames: 8},
              {frame: 325, x: 600, y: 1050},
            ]}
          />
        </CameraRig>
      </KontencomBg>
    </WhipIn>
  );
};

/* ============================================================================
 * SCENE 8: Cutaway Dompet -> Withdraw -> Rekening -> Bukti BCA (0:58.5 – 1:11.0 | f 1755–2130, dur 375)
 * ==========================================================================*/
const Scene8WithdrawAndProof: React.FC = () => {
  const frame = useCurrentFrame();

  // Sub-phases inside 375 frames:
  // 0..105   (58.5-62.0s): dompet.jpg (push-in to Withdraw)
  // 105..219 (62.0-65.8s): menu-rekening.jpg
  // 219..297 (65.8-68.4s): pilihan-rekening.jpg + DANA / GoPay / BCA pills
  // 297..375 (68.4-71.0s): Bukti transfer BCA 1 & 2 pop in!
  const stepLabel =
    frame < 105
      ? 'Menu Dompet → Withdraw'
      : frame < 219
      ? 'Pilih / Tambah Rekening'
      : frame < 297
      ? 'DANA • GoPay • BCA'
      : 'Langsung Masuk Rekening ✓';

  return (
    <WhipIn direction="left">
      <KontencomBg mode="dark">
        <CameraRig
          keyframes={[
            {frame: 0, x: 0, y: 0, scale: 1.0},
            {frame: 80, x: 0, y: 40, scale: 1.15},
            {frame: 115, x: 0, y: 0, scale: 1.02},
            {frame: 215, x: 0, y: -20, scale: 1.08},
            {frame: 300, x: 0, y: 0, scale: 1.04},
            {frame: 375, x: 0, y: -12, scale: 1.08},
          ]}
        >
          <BlurDissolve
            delay={4}
            style={{
              position: 'absolute',
              left: SAFEZONE.innerLeft,
              width: SAFEZONE.innerWidth,
              top: 252,
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <OrangePill text={stepLabel} fontFamily={fontFamily} variant="orange" badge="Rp" />
          </BlurDissolve>

          {/* Phone screens for frames 0..297 */}
          {frame < 302 && (
            <div
              style={{
                position: 'absolute',
                left: SAFEZONE.centerX - 215,
                top: 355,
              }}
            >
              <PhoneMockup width={430} height={910}>
                {frame < 105 && (
                  <Img
                    src={staticFile('assets/kc/dompet.jpg')}
                    style={{width: '100%', height: '100%', objectFit: 'cover'}}
                  />
                )}
                {frame >= 105 && frame < 219 && (
                  <Img
                    src={staticFile('assets/kc/menu-rekening.jpg')}
                    style={{width: '100%', height: '100%', objectFit: 'cover'}}
                  />
                )}
                {frame >= 219 && (
                  <Img
                    src={staticFile('assets/kc/pilihan-rekening.jpg')}
                    style={{width: '100%', height: '100%', objectFit: 'cover'}}
                  />
                )}
              </PhoneMockup>
            </div>
          )}

          {/* Bank / E-wallet pills during pilihan-rekening (f 225..296) */}
          {frame >= 225 && frame < 300 && (
            <>
              <BlurDissolve delay={226} style={{position: 'absolute', left: 96, top: 530}}>
                <OrangePill text="DANA" fontFamily={fontFamily} variant="white" />
              </BlurDissolve>
              <BlurDissolve delay={242} style={{position: 'absolute', left: 710, top: 680}}>
                <OrangePill text="GoPay" fontFamily={fontFamily} variant="white" />
              </BlurDissolve>
              <BlurDissolve delay={258} style={{position: 'absolute', left: 105, top: 860}}>
                <OrangePill text="BCA" fontFamily={fontFamily} variant="orange" badge="✓" />
              </BlurDissolve>
            </>
          )}

          {/* BCA Transfer Proofs popping in (f 297..375) — shown as-is per owner approval */}
          {frame >= 295 && (
            <div
              style={{
                position: 'absolute',
                left: SAFEZONE.innerLeft + 25,
                width: SAFEZONE.innerWidth - 50,
                top: 380,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 28,
              }}
            >
              <BlurDissolve delay={297} enterDuration={10} fromY={45}>
                <div
                  style={{
                    width: 365,
                    borderRadius: 26,
                    overflow: 'hidden',
                    border: `3px solid ${KC_COLORS.orangeLight}`,
                    boxShadow: `0 26px 60px rgba(0,0,0,0.55), 0 0 36px ${KC_COLORS.orangeGlow}`,
                    transform: 'rotate(-2.5deg)',
                  }}
                >
                  <Img
                    src={staticFile('assets/kc/bukti-ornamen-1.jpg')}
                    style={{width: '100%', height: 670, objectFit: 'cover', display: 'block'}}
                  />
                </div>
              </BlurDissolve>
              <BlurDissolve delay={310} enterDuration={10} fromY={45}>
                <div
                  style={{
                    width: 365,
                    borderRadius: 26,
                    overflow: 'hidden',
                    border: `3px solid ${KC_COLORS.green}`,
                    boxShadow: '0 26px 60px rgba(0,0,0,0.55), 0 0 32px rgba(34, 197, 94, 0.35)',
                    transform: 'rotate(2.5deg)',
                  }}
                >
                  <Img
                    src={staticFile('assets/kc/bukti-ornamen-2.jpg')}
                    style={{width: '100%', height: 670, objectFit: 'cover', display: 'block'}}
                  />
                </div>
              </BlurDissolve>
            </div>
          )}

          {frame < 290 && (
            <AnimatedCursorPath
              enterFrame={35}
              exitFrame={275}
              waypoints={[
                {frame: 35, x: 760, y: 1050},
                {frame: 82, x: 520, y: 690, clickAt: true, holdClickFrames: 10},
                {frame: 165, x: 520, y: 840, clickAt: true, holdClickFrames: 10},
                {frame: 245, x: 520, y: 760, clickAt: true, holdClickFrames: 10},
              ]}
            />
          )}
        </CameraRig>
      </KontencomBg>
    </WhipIn>
  );
};

/* ============================================================================
 * SCENE 9: Masked Talking Head 3 (1:11.0 – 1:25.47 | f 2130–2564, dur 434)
 * "SEGAMPANG ITU" -> Komen "belajar" + Komunitas Gratis -> Rating 5★ -> Follow + Bookmark
 * ==========================================================================*/
const Scene9CtaMasked: React.FC = () => {
  const frame = useCurrentFrame();

  // Comment typing "belajar" at local frames 95..140 (absolute 2225..2270)
  const commentWord = 'belajar';
  const typedCount = Math.floor(
    interpolate(frame, [92, 138], [0, commentWord.length], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const typedComment = commentWord.slice(0, typedCount);
  const sent = frame >= 158;
  const saved = frame >= 392;

  return (
    <CameraRig
      keyframes={[
        {frame: 0, x: 0, y: 0, scale: 1.0},
        {frame: 60, x: 0, y: -12, scale: 1.06},
        {frame: 260, x: 0, y: 0, scale: 1.02},
        {frame: 434, x: 0, y: -10, scale: 1.06},
      ]}
      blurStrength={0.18}
    >
      <MaskedTalkingHead
        baseSrc={staticFile('assets/kc/matte3-base.mp4')}
        matteSrc={staticFile('assets/kc/matte3-fg.mov')}
        baseMuted
        vignetteOpacity={0.2}
        behindSubject={
          <AbsoluteFill>
            {/* f 0..68 (1:11-1:13.2): SEGAMPANG ITU */}
            <OrangeGlowKeyword
              lead="BENER-BENER"
              keyword="SEGAMPANG ITU"
              fontFamily={fontFamily}
              delay={10}
              exitFrame={64}
              fontSize={98}
              top={265}
            />

            {/* f 75..365 (1:13.5-1:23.2): Komunitas Gratis pills behind head */}
            {frame >= 72 && (
              <OrbitBehindHead
                exitFrame={362}
                floatAmplitude={7}
                items={[
                  {
                    id: 'komunitas-pill',
                    x: 245,
                    y: 430,
                    rotate: -5,
                    delay: 82,
                    content: (
                      <OrangePill
                        text="Komunitas Gratis"
                        fontFamily={fontFamily}
                        variant="orange"
                        badge="★"
                      />
                    ),
                  },
                  {
                    id: 'free-pill',
                    x: 790,
                    y: 485,
                    rotate: 5,
                    delay: 168,
                    content: (
                      <OrangePill
                        text="Link Gratis"
                        fontFamily={fontFamily}
                        variant="dark"
                        badge="↗"
                      />
                    ),
                  },
                  {
                    id: 'member-pill',
                    x: 250,
                    y: 650,
                    rotate: -4,
                    delay: 268,
                    content: (
                      <OrangePill
                        text="Belajar Bareng"
                        fontFamily={fontFamily}
                        variant="white"
                        badge="+"
                      />
                    ),
                  },
                ]}
              />
            )}
          </AbsoluteFill>
        }
        frontOverlay={
          <AbsoluteFill>
            {/* 5-star Rating Social Proof Card (f 255..365) inside safezone */}
            {frame >= 250 && frame <= 378 && (
              <BlurDissolve
                delay={255}
                exitFrame={360}
                style={{
                  position: 'absolute',
                  left: SAFEZONE.innerLeft + 540,
                  top: 675,
                  width: 285,
                }}
              >
                <div
                  style={{
                    borderRadius: 22,
                    overflow: 'hidden',
                    border: `2.5px solid ${KC_COLORS.orangeLight}`,
                    boxShadow: '0 22px 46px rgba(0,0,0,0.48)',
                    backgroundColor: '#FFF',
                  }}
                >
                  <Img
                    src={staticFile('assets/kc/rating.jpg')}
                    style={{width: '100%', height: 'auto', display: 'block'}}
                  />
                </div>
              </BlurDissolve>
            )}

            {/* Interactive Comment Bar typing "belajar" (f 75..362) strictly inside safezone */}
            {frame >= 72 && frame <= 372 && (
              <BlurDissolve
                delay={78}
                exitFrame={358}
                style={{
                  position: 'absolute',
                  left: SAFEZONE.innerLeft + 45,
                  width: SAFEZONE.innerWidth - 90,
                  top: 1385,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    padding: '16px 22px',
                    borderRadius: 999,
                    backgroundColor: 'rgba(14, 14, 18, 0.92)',
                    border: `2px solid ${sent ? KC_COLORS.green : KC_COLORS.orange}`,
                    boxShadow: '0 18px 44px rgba(0, 0, 0, 0.48)',
                  }}
                >
                  <span style={{fontFamily, fontSize: 24, fontWeight: 700, color: KC_COLORS.textMuted}}>
                    Komen:
                  </span>
                  <span
                    style={{
                      fontFamily,
                      fontSize: 32,
                      fontWeight: 800,
                      color: KC_COLORS.white,
                      flex: 1,
                    }}
                  >
                    {typedComment || 'Tulis komentar...'}
                    {!sent && (
                      <span style={{color: KC_COLORS.orangeLight, opacity: frame % 16 < 8 ? 1 : 0}}>
                        |
                      </span>
                    )}
                  </span>
                  <div
                    style={{
                      padding: '10px 24px',
                      borderRadius: 999,
                      background: sent
                        ? KC_COLORS.green
                        : `linear-gradient(135deg, ${KC_COLORS.orange}, ${KC_COLORS.orangeLight})`,
                      color: KC_COLORS.white,
                      fontFamily,
                      fontSize: 24,
                      fontWeight: 800,
                    }}
                  >
                    {sent ? 'Terkirim ✓' : 'Kirim'}
                  </div>
                </div>
              </BlurDissolve>
            )}

            {/* Final CTA: Follow + Simpan (f 365..434) strictly inside safezone */}
            {frame >= 362 && (
              <BlurDissolve
                delay={366}
                style={{
                  position: 'absolute',
                  left: SAFEZONE.innerLeft + 45,
                  width: SAFEZONE.innerWidth - 90,
                  top: 1385,
                  display: 'flex',
                  justifyContent: 'center',
                  gap: 20,
                }}
              >
                <div
                  style={{
                    padding: '18px 34px',
                    borderRadius: 999,
                    background: `linear-gradient(135deg, ${KC_COLORS.orange}, ${KC_COLORS.orangeLight})`,
                    color: KC_COLORS.white,
                    fontFamily,
                    fontSize: 30,
                    fontWeight: 800,
                    boxShadow: `0 16px 36px ${KC_COLORS.orangeGlow}`,
                  }}
                >
                  + Follow @bosskiing
                </div>
                <div
                  style={{
                    padding: '18px 30px',
                    borderRadius: 999,
                    backgroundColor: saved ? KC_COLORS.white : 'rgba(14, 14, 18, 0.92)',
                    border: `2px solid ${KC_COLORS.orangeLight}`,
                    color: saved ? KC_COLORS.orange : KC_COLORS.white,
                    fontFamily,
                    fontSize: 30,
                    fontWeight: 800,
                    boxShadow: '0 16px 36px rgba(0, 0, 0, 0.42)',
                  }}
                >
                  {saved ? '★ Tersimpan' : '☆ Simpan'}
                </div>
              </BlurDissolve>
            )}

            {/* Cursor clicking Send ("belajar") and Save ("Simpan") */}
            <AnimatedCursorPath
              enterFrame={120}
              exitFrame={425}
              waypoints={[
                {frame: 120, x: 860, y: 1520},
                {frame: 158, x: 790, y: 1425, clickAt: true, holdClickFrames: 10},
                {frame: 220, x: 870, y: 1500},
                {frame: 370, x: 820, y: 1500},
                {frame: 392, x: 740, y: 1425, clickAt: true, holdClickFrames: 10},
                {frame: 425, x: 740, y: 1425},
              ]}
            />
          </AbsoluteFill>
        }
      />
    </CameraRig>
  );
};

/* ============================================================================
 * SFX CUES (all from repo public/sfx/)
 * ==========================================================================*/
const SFX_CUES: SfxCue[] = [
  {frame: 14, src: staticFile('sfx/whoosh.wav'), volume: 0.45},
  {frame: 24, src: staticFile('sfx/pop.wav'), volume: 0.4},
  {frame: 34, src: staticFile('sfx/pop.wav'), volume: 0.4},
  {frame: 145, src: staticFile('sfx/pop.wav'), volume: 0.35},
  {frame: 185, src: staticFile('sfx/pop.wav'), volume: 0.35},
  {frame: 252, src: staticFile('sfx/pop.wav'), volume: 0.38},
  {frame: 334, src: staticFile('sfx/whoosh.wav'), volume: 0.42},
  // Cutaway 1: Search
  {frame: S2_START, src: staticFile('sfx/whoosh.wav'), volume: 0.5},
  {frame: S2_START + 10, src: staticFile('sfx/type.wav'), volume: 0.38},
  {frame: S2_START + 22, src: staticFile('sfx/type.wav'), volume: 0.38},
  {frame: S2_START + 34, src: staticFile('sfx/type.wav'), volume: 0.38},
  {frame: S2_START + 92, src: staticFile('sfx/click.wav'), volume: 0.55},
  // Cutaway 2: Login
  {frame: S3_START, src: staticFile('sfx/whoosh.wav'), volume: 0.48},
  {frame: S3_START + 44, src: staticFile('sfx/click.wav'), volume: 0.52},
  {frame: S3_START + 88, src: staticFile('sfx/click.wav'), volume: 0.52},
  {frame: S3_START + 108, src: staticFile('sfx/pop.wav'), volume: 0.42},
  // Cutaway 3: Campaign scroll
  {frame: S4_START, src: staticFile('sfx/whoosh.wav'), volume: 0.48},
  {frame: S4_START + 55, src: staticFile('sfx/pop.wav'), volume: 0.38},
  {frame: S4_START + 125, src: staticFile('sfx/pop.wav'), volume: 0.38},
  // Cutaway 4: Emina
  {frame: S5_START, src: staticFile('sfx/whoosh.wav'), volume: 0.48},
  {frame: S5_START + 42, src: staticFile('sfx/coin.wav'), volume: 0.42},
  // Talking head 2: 1M views & UMR
  {frame: S6_START, src: staticFile('sfx/whoosh.wav'), volume: 0.45},
  {frame: S6_START + 108, src: staticFile('sfx/chime.wav'), volume: 0.42},
  {frame: S6_START + 142, src: staticFile('sfx/whoosh.wav'), volume: 0.45},
  // Cutaway 5: 4-step dashboard
  {frame: S7_START, src: staticFile('sfx/whoosh.wav'), volume: 0.48},
  {frame: S7_START + 145, src: staticFile('sfx/click.wav'), volume: 0.52},
  {frame: S7_START + 215, src: staticFile('sfx/click.wav'), volume: 0.52},
  {frame: S7_START + 258, src: staticFile('sfx/click.wav'), volume: 0.52},
  {frame: S7_START + 292, src: staticFile('sfx/chime.wav'), volume: 0.48},
  // Cutaway 6: Dompet -> Withdraw -> BCA Proof
  {frame: S8_START, src: staticFile('sfx/whoosh.wav'), volume: 0.48},
  {frame: S8_START + 82, src: staticFile('sfx/click.wav'), volume: 0.52},
  {frame: S8_START + 165, src: staticFile('sfx/click.wav'), volume: 0.52},
  {frame: S8_START + 226, src: staticFile('sfx/pop.wav'), volume: 0.38},
  {frame: S8_START + 242, src: staticFile('sfx/pop.wav'), volume: 0.38},
  {frame: S8_START + 258, src: staticFile('sfx/pop.wav'), volume: 0.38},
  {frame: S8_START + 297, src: staticFile('sfx/coin.wav'), volume: 0.5},
  {frame: S8_START + 310, src: staticFile('sfx/chime.wav'), volume: 0.5},
  // Talking head 3: CTA
  {frame: S9_START, src: staticFile('sfx/whoosh.wav'), volume: 0.45},
  {frame: S9_START + 92, src: staticFile('sfx/type.wav'), volume: 0.38},
  {frame: S9_START + 115, src: staticFile('sfx/type.wav'), volume: 0.38},
  {frame: S9_START + 158, src: staticFile('sfx/click.wav'), volume: 0.55},
  {frame: S9_START + 255, src: staticFile('sfx/pop.wav'), volume: 0.42},
  {frame: S9_START + 392, src: staticFile('sfx/chime.wav'), volume: 0.5},
];

export const Kontencom100Juta: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: KC_COLORS.black}}>
      {/* Continuous voice track from original talking-head video */}
      <Audio src={staticFile('assets/kc/talking-head.mp4')} volume={1} />
      <SfxCueTrack cues={SFX_CUES} />

      <Sequence from={0} durationInFrames={S1_END}>
        <Scene1HookMasked />
      </Sequence>

      <Sequence from={S2_START} durationInFrames={S2_DUR}>
        <Scene2SearchStore />
      </Sequence>

      <Sequence from={S3_START} durationInFrames={S3_DUR}>
        <Scene3LoginSosmed />
      </Sequence>

      <Sequence from={S4_START} durationInFrames={S4_DUR}>
        <Scene4CampaignScroll />
      </Sequence>

      <Sequence from={S5_START} durationInFrames={S5_DUR}>
        <Scene5EminaCard />
      </Sequence>

      <Sequence from={S6_START} durationInFrames={S6_DUR}>
        <Scene6MathAndUmrMasked />
      </Sequence>

      <Sequence from={S7_START} durationInFrames={S7_DUR}>
        <Scene7WorkflowDashboard />
      </Sequence>

      <Sequence from={S8_START} durationInFrames={S8_DUR}>
        <Scene8WithdrawAndProof />
      </Sequence>

      <Sequence from={S9_START} durationInFrames={S9_DUR}>
        <Scene9CtaMasked />
      </Sequence>

      {/* Word-by-word synced captions strictly inside safezone */}
      <KontencomCaptions fontFamily={fontFamily} />

      {/* Mandatory static top-left Konten.com logo (not hugging safezone) */}
      <KontencomLogo />
    </AbsoluteFill>
  );
};
