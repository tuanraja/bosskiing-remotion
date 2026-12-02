import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {loadFont} from '@remotion/google-fonts/PlusJakartaSans';
import {
  CameraRig,
  MaskedTalkingHead,
  OrbitBehindHead,
  SfxCueTrack,
  type SfxCue,
} from '../template';
import {
  KC_COLORS,
  KontencomCaptions,
  KontencomLogo,
  OrangeGlowKeyword,
} from './Brand';

const {fontFamily} = loadFont('normal', {
  weights: ['500', '600', '700', '800'],
  subsets: ['latin'],
});

/** 4.40s @ 30fps */
export const HOOK_TOTAL_FRAMES = 132;

// Beat 1 "Gue Bosking" 0.00-1.95s | Beat 2 "…100 juta di akhir tahun" 2.07-4.40s
const BEAT2 = 62;

/** Small tilted proof card, cropped to the amount row so it stays legible. */
const ProofCard: React.FC<{src: string; width?: number}> = ({src, width = 240}) => (
  <div
    style={{
      width,
      height: Math.round(width * 1.58),
      borderRadius: 20,
      overflow: 'hidden',
      border: `2.5px solid ${KC_COLORS.orangeLight}`,
      boxShadow: '0 22px 46px rgba(0, 0, 0, 0.48)',
      backgroundColor: '#111',
    }}
  >
    <Img
      src={src}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        objectPosition: '50% 24%',
        display: 'block',
      }}
    />
  </div>
);

const SFX_CUES: SfxCue[] = [
  {frame: 0, src: staticFile('sfx/whoosh.wav'), volume: 0.4},
  {frame: 10, src: staticFile('sfx/pop.wav'), volume: 0.38},
  {frame: 18, src: staticFile('sfx/pop.wav'), volume: 0.3},
  {frame: BEAT2 - 4, src: staticFile('sfx/whoosh.wav'), volume: 0.42},
  {frame: BEAT2 + 2, src: staticFile('sfx/pop.wav'), volume: 0.4},
  {frame: 118, src: staticFile('sfx/chime.wav'), volume: 0.34},
];

export const HookAkhirTahun: React.FC = () => {
  const frame = useCurrentFrame();

  const fadeIn = interpolate(frame, [0, 5], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(frame, [HOOK_TOTAL_FRAMES - 7, HOOK_TOTAL_FRAMES - 1], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{backgroundColor: KC_COLORS.black}}>
      <Audio src={staticFile('assets/kc/hook-src.mp4')} volume={1} />
      <SfxCueTrack cues={SFX_CUES} />

      <CameraRig
        keyframes={[
          {frame: 0, x: 0, y: 0, scale: 1.0},
          {frame: BEAT2, x: 0, y: -8, scale: 1.05},
          {frame: HOOK_TOTAL_FRAMES, x: 0, y: -14, scale: 1.09},
        ]}
        blurStrength={0.16}
      >
        <MaskedTalkingHead
          baseSrc={staticFile('assets/kc/hook-base.mp4')}
          matteSrc={staticFile('assets/kc/hook-fg.mov')}
          baseMuted
          vignetteOpacity={0.2}
          behindSubject={
            <AbsoluteFill>
              {/* Beat 1: GUE BOSKING */}
              <OrangeGlowKeyword
                lead="GUE"
                keyword="BOSKING"
                fontFamily={fontFamily}
                delay={8}
                exitFrame={BEAT2 - 6}
                fontSize={124}
                top={232}
              />

              {/* Beat 2: AKHIR TAHUN + 100 JUTA */}
              <OrangeGlowKeyword
                lead="AKHIR TAHUN"
                keyword="100 JUTA"
                fontFamily={fontFamily}
                delay={BEAT2}
                fontSize={128}
                top={232}
              />

              {/* Owner's proof cards, floating and tilted, kept inside the safezone */}
              <OrbitBehindHead
                floatAmplitude={7}
                items={[
                  {
                    id: 'proof-3jt',
                    x: 232,
                    y: 1090,
                    rotate: -9,
                    delay: 14,
                    content: (
                      <ProofCard src={staticFile('assets/kc/ornamen-1.jpg')} width={236} />
                    ),
                  },
                  {
                    id: 'proof-15jt',
                    x: 790,
                    y: 1030,
                    rotate: 8,
                    delay: 22,
                    content: (
                      <ProofCard src={staticFile('assets/kc/ornamen-2.jpg')} width={236} />
                    ),
                  },
                ]}
              />
            </AbsoluteFill>
          }
        />
      </CameraRig>

      <KontencomCaptions fontFamily={fontFamily} />
      <KontencomLogo />

      <AbsoluteFill
        style={{backgroundColor: '#000', opacity: 1 - fadeIn * fadeOut, pointerEvents: 'none'}}
      />
    </AbsoluteFill>
  );
};
