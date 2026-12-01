import React from 'react';
import {Audio} from '@remotion/media';
import {Sequence, staticFile} from 'remotion';
import {SFX_CUES} from '../data/timeline';

export const SfxTrack: React.FC = () => {
  return (
    <>
      {SFX_CUES.map((cue, idx) => (
        <Sequence key={`${cue.name}-${cue.frame}-${idx}`} from={cue.frame} durationInFrames={30}>
          <Audio src={staticFile(`sfx/${cue.name}.wav`)} volume={cue.volume ?? 0.45} />
        </Sequence>
      ))}
    </>
  );
};
