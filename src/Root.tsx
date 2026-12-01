import React from 'react';
import {Composition} from 'remotion';
import {BosskiingAyahitooComposition} from './Composition';
import {
  TEST_FPS,
  TEST_HEIGHT,
  TEST_TOTAL_FRAMES,
  TEST_WIDTH,
  TestMaskingMotionBlur,
} from './compositions/TestMaskingMotionBlur';
import {
  FAST_FPS,
  FAST_HEIGHT,
  FAST_TOTAL_FRAMES,
  FAST_WIDTH,
  TestMaskingMotionBlurFast,
} from './compositions/TestMaskingMotionBlurFast';
import {FPS, HEIGHT, TOTAL_FRAMES, WIDTH} from './data/timeline';

export const RemotionRoot: React.FC = () => {
  return (
    <>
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
      <Composition
        id="TestMaskingMotionBlur"
        component={TestMaskingMotionBlur}
        durationInFrames={TEST_TOTAL_FRAMES}
        fps={TEST_FPS}
        width={TEST_WIDTH}
        height={TEST_HEIGHT}
      />
      <Composition
        id="TestMaskingMotionBlurFast"
        component={TestMaskingMotionBlurFast}
        durationInFrames={FAST_TOTAL_FRAMES}
        fps={FAST_FPS}
        width={FAST_WIDTH}
        height={FAST_HEIGHT}
      />
    </>
  );
};
