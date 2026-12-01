import React from 'react';
import {Composition} from 'remotion';
import {BosskiingAyahitooComposition, MainProps} from './Composition';
import {FPS, HEIGHT, TOTAL_FRAMES, WIDTH} from './data/timeline';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="BosskiingAyahitooStyle"
      component={BosskiingAyahitooComposition}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{
        useTalkingHeadPlaceholder: false,
      }}
    />
  );
};
