import React from 'react';
import {Composition} from 'remotion';
import {HookAkhirTahun, HOOK_TOTAL_FRAMES} from './compositions/HookAkhirTahun';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="HookAkhirTahun"
      component={HookAkhirTahun}
      durationInFrames={HOOK_TOTAL_FRAMES}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
