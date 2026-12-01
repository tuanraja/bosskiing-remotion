import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/google-fonts/PlusJakartaSans';
import {CaptionBar} from './components/CaptionBar';
import {SfxTrack} from './components/Fx';
import {KontenLogo} from './components/KontenLogo';
import {TalkingHeadLayer} from './components/TalkingHeadLayer';
import {SCENES} from './data/timeline';
import {Scene1Hook} from './scenes/Scene1Hook';
import {Scene2Download} from './scenes/Scene2Download';
import {Scene3Campaigns} from './scenes/Scene3Campaigns';
import {Scene4EminaMath} from './scenes/Scene4EminaMath';
import {Scene5Workflow} from './scenes/Scene5Workflow';
import {Scene6Withdraw} from './scenes/Scene6Withdraw';
import {Scene7Cta} from './scenes/Scene7Cta';

loadFont('normal', {
  weights: ['500', '600', '700', '800'],
  subsets: ['latin'],
});

export interface MainProps {
  useTalkingHeadPlaceholder?: boolean;
}

export const BosskiingAyahitooComposition: React.FC<MainProps> = ({
  useTalkingHeadPlaceholder = false,
}) => {
  const frame = useCurrentFrame();

  const isTalkingHeadVisible =
    frame < SCENES.download.from ||
    (frame >= SCENES.cta.from && frame < SCENES.cta.from + 75) ||
    frame >= SCENES.cta.from + 355;

  return (
    <AbsoluteFill style={{backgroundColor: '#0D1017'}}>
      <TalkingHeadLayer
        visibleVideo={isTalkingHeadVisible}
        includeAudio={!useTalkingHeadPlaceholder}
        usePlaceholder={useTalkingHeadPlaceholder}
      />

      <Sequence from={SCENES.hook.from} durationInFrames={SCENES.hook.duration}>
        <Scene1Hook />
      </Sequence>

      <Sequence from={SCENES.download.from} durationInFrames={SCENES.download.duration}>
        <Scene2Download />
      </Sequence>

      <Sequence from={SCENES.campaigns.from} durationInFrames={SCENES.campaigns.duration}>
        <Scene3Campaigns />
      </Sequence>

      <Sequence from={SCENES.eminaMath.from} durationInFrames={SCENES.eminaMath.duration}>
        <Scene4EminaMath />
      </Sequence>

      <Sequence from={SCENES.workflow.from} durationInFrames={SCENES.workflow.duration}>
        <Scene5Workflow />
      </Sequence>

      <Sequence from={SCENES.withdraw.from} durationInFrames={SCENES.withdraw.duration}>
        <Scene6Withdraw />
      </Sequence>

      <Sequence from={SCENES.cta.from} durationInFrames={SCENES.cta.duration}>
        <Scene7Cta />
      </Sequence>

      {/* Top-Left Konten.com Logo strictly inside 9:16 Safe Zone */}
      <KontenLogo lightBackdrop={!isTalkingHeadVisible} />

      {/* Single-line VO-synced captions inside TikTok Safe Zone */}
      <CaptionBar />

      {/* Synchronized UI Sound Effects */}
      <SfxTrack />
    </AbsoluteFill>
  );
};
