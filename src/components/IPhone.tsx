import React from 'react';
import {PALETTE} from '../data/timeline';

interface IPhoneProps {
  width?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}

export const IPhone: React.FC<IPhoneProps> = ({width = 430, children, style}) => {
  const height = Math.round(width * 2.055);
  const borderRadius = Math.round(width * 0.152);
  const inset = Math.round(width * 0.022);
  const innerRadius = borderRadius - inset;

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        borderRadius,
        padding: inset,
        background:
          'linear-gradient(150deg, #9A9A9F 0%, #3A3A3C 22%, #1C1C1E 50%, #48484A 78%, #86868B 100%)',
        boxShadow:
          '0 32px 70px rgba(15, 23, 42, 0.25), 0 8px 20px rgba(15, 23, 42, 0.14), inset 0 0 0 2px rgba(255,255,255,0.2)',
        boxSizing: 'border-box',
        ...style,
      }}
    >
      {/* Side hardware buttons */}
      <div
        style={{
          position: 'absolute',
          left: -4,
          top: height * 0.18,
          width: 4,
          height: height * 0.055,
          borderRadius: '3px 0 0 3px',
          backgroundColor: '#5A5A5E',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: -4,
          top: height * 0.26,
          width: 4,
          height: height * 0.08,
          borderRadius: '3px 0 0 3px',
          backgroundColor: '#5A5A5E',
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: -4,
          top: height * 0.23,
          width: 4,
          height: height * 0.105,
          borderRadius: '0 3px 3px 0',
          backgroundColor: '#5A5A5E',
        }}
      />

      {/* Screen container */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          borderRadius: innerRadius,
          overflow: 'hidden',
          backgroundColor: '#0B0D12',
        }}
      >
        {children}

        {/* Clean iOS Status Bar overlay (covers cropped original status bar) */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: Math.round(width * 0.115),
            padding: `0 ${Math.round(width * 0.075)}px`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'linear-gradient(180deg, rgba(11,13,18,0.92) 0%, rgba(11,13,18,0.45) 75%, rgba(11,13,18,0) 100%)',
            zIndex: 20,
          }}
        >
          <span
            style={{
              fontFamily: 'Plus Jakarta Sans, sans-serif',
              fontSize: Math.round(width * 0.036),
              fontWeight: 700,
              color: '#FFFFFF',
            }}
          >
            9:41
          </span>

          {/* Dynamic Island */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: Math.round(width * 0.025),
              transform: 'translateX(-50%)',
              width: Math.round(width * 0.29),
              height: Math.round(width * 0.078),
              borderRadius: 999,
              backgroundColor: '#000000',
              boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.08)',
            }}
          />

          {/* Signal / Battery */}
          <div style={{display: 'flex', alignItems: 'center', gap: 6}}>
            <div style={{display: 'flex', alignItems: 'flex-end', gap: 2}}>
              {[5, 7, 9, 11].map((h, i) => (
                <div
                  key={i}
                  style={{
                    width: 3,
                    height: h,
                    borderRadius: 1,
                    backgroundColor: '#FFFFFF',
                  }}
                />
              ))}
            </div>
            <div
              style={{
                width: 22,
                height: 11,
                borderRadius: 3,
                border: '1.5px solid rgba(255,255,255,0.85)',
                padding: 1.5,
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <div
                style={{
                  width: '85%',
                  height: '100%',
                  borderRadius: 1.5,
                  backgroundColor: PALETTE.green,
                }}
              />
            </div>
          </div>
        </div>

        {/* Home Indicator */}
        <div
          style={{
            position: 'absolute',
            bottom: Math.round(width * 0.024),
            left: '50%',
            transform: 'translateX(-50%)',
            width: Math.round(width * 0.34),
            height: 5,
            borderRadius: 999,
            backgroundColor: 'rgba(255,255,255,0.65)',
            zIndex: 20,
          }}
        />
      </div>
    </div>
  );
};
