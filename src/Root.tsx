import React from 'react';
import {Composition} from 'remotion';
import {Kontencom100Juta, KONTENCOM_TOTAL_FRAMES} from './compositions/Kontencom100Juta';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Kontencom100Juta"
      component={Kontencom100Juta}
      durationInFrames={KONTENCOM_TOTAL_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
