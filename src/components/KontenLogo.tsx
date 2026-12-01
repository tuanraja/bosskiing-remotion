import React from 'react';
import {Img, staticFile} from 'remotion';
import {SAFE_ZONE} from '../data/timeline';

interface KontenLogoProps {
  lightBackdrop?: boolean;
}

export const KontenLogo: React.FC<KontenLogoProps> = ({lightBackdrop = false}) => {
  return (
    <div
      style={{
        position: 'absolute',
        left: SAFE_ZONE.left + 6,
        top: SAFE_ZONE.top + 6,
        zIndex: 90,
        padding: lightBackdrop ? '8px 16px' : '4px 8px',
        borderRadius: 14,
        backgroundColor: lightBackdrop ? 'rgba(13, 16, 23, 0.88)' : 'rgba(13, 16, 23, 0.45)',
        backdropFilter: 'blur(8px)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <Img
        src={staticFile('assets/49379.png')}
        style={{
          height: 30,
          width: 'auto',
          objectFit: 'contain',
        }}
      />
    </div>
  );
};
