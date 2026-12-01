import React from 'react';
import {AbsoluteFill} from 'remotion';

export const Starter: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#091124',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#F8FAFC',
        fontFamily: 'sans-serif',
        fontSize: 48,
        fontWeight: 700,
      }}
    >
      Ready for New Project
    </AbsoluteFill>
  );
};
