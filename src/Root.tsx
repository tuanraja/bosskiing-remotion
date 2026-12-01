import React from 'react';
import {Composition} from 'remotion';
import {Starter} from './compositions/Starter';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Starter"
      component={Starter}
      durationInFrames={90}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
