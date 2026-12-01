import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, staticFile} from 'remotion';
import {ASSETS, PALETTE} from '../data/timeline';

interface TalkingHeadLayerProps {
  visibleVideo: boolean;
  includeAudio: boolean;
  usePlaceholder?: boolean;
}

export const TalkingHeadLayer: React.FC<TalkingHeadLayerProps> = ({
  visibleVideo,
  includeAudio,
  usePlaceholder = false,
}) => {
  return (
    <>
      {/* VO audio lives on its own track so the heavy 1080x1920 video only
          mounts while it is on screen. Keeps render memory low on small VMs. */}
      {includeAudio && !usePlaceholder ? <Audio src={staticFile(ASSETS.talkingHeadAudio)} /> : null}

      <AbsoluteFill
        style={{
          backgroundColor: PALETTE.darkBg,
          opacity: visibleVideo ? 1 : 0,
          pointerEvents: 'none',
        }}
      >
        {!usePlaceholder && visibleVideo ? (
          <OffthreadVideo
            src={staticFile(ASSETS.talkingHead)}
            muted
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
        ) : null}

        {usePlaceholder ? (
        <AbsoluteFill
          style={{
            background: 'radial-gradient(circle at 50% 42%, #232A3B 0%, #0D1017 75%)',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              padding: '24px 36px',
              borderRadius: 24,
              border: '1.5px solid rgba(255,255,255,0.14)',
              backgroundColor: 'rgba(22, 27, 38, 0.85)',
              color: '#94A3B8',
              fontFamily: 'Plus Jakarta Sans, sans-serif',
              fontSize: 26,
              fontWeight: 600,
              textAlign: 'center',
            }}
          >
            Talking Head Slot (public/assets/49351.mp4)
          </div>
        </AbsoluteFill>
        ) : null}

        {/* Moody @ayahitoo_ dark contrast vignette for crisp white/blue overlays */}
        <AbsoluteFill
          style={{
            background:
              'linear-gradient(180deg, rgba(13,16,23,0.68) 0%, rgba(13,16,23,0.08) 38%, rgba(13,16,23,0.18) 70%, rgba(13,16,23,0.78) 100%)',
          }}
        />
      </AbsoluteFill>
    </>
  );
};
