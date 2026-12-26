import { useEffect, useState } from 'react';

const LETTERS = ['M', 'u', 'd', 'i', 'c', 'h', 'u'];

const SPARKS = [
  { tx: '-68px', ty: '-54px', rot: '-25deg', delay: '1.08s' },
  { tx: '72px', ty: '-48px', rot: '35deg', delay: '1.1s' },
  { tx: '-82px', ty: '12px', rot: '-45deg', delay: '1.12s' },
  { tx: '84px', ty: '16px', rot: '40deg', delay: '1.14s' },
  { tx: '-54px', ty: '64px', rot: '20deg', delay: '1.11s' },
  { tx: '58px', ty: '62px', rot: '-30deg', delay: '1.13s' },
  { tx: '0px', ty: '-86px', rot: '12deg', delay: '1.09s' },
  { tx: '0px', ty: '82px', rot: '45deg', delay: '1.15s' },
];

export function SplashIntro({ onDone }) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const exitTimer = window.setTimeout(() => setExiting(true), 2250);
    const doneTimer = window.setTimeout(() => onDone?.(), 2750);
    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onDone]);

  return (
    <div
      className={`splash-screen ${exiting ? 'splash-exit' : ''}`}
      onClick={() => {
        setExiting(true);
        window.setTimeout(() => onDone?.(), 360);
      }}
      role="presentation"
    >
      <div className="splash-grid-bg" />
      <div className="splash-orb splash-orb-1" />
      <div className="splash-orb splash-orb-2" />

      <div className="splash-center">
        <div className="splash-stage">
          {/* Act 1: Three mini task cards get checked off & collapse into the emblem */}
          <div className="splash-cards">
            <div className="splash-mini-card card-1">
              <span className="mini-dot" />
              <span className="mini-line" />
            </div>
            <div className="splash-mini-card card-2">
              <span className="mini-dot" />
              <span className="mini-line short" />
            </div>
            <div className="splash-mini-card card-3">
              <span className="mini-dot" />
              <span className="mini-line" />
            </div>
          </div>

          {/* Act 2: Blue spark burst + morphing Mudichu emblem */}
          <div className="splash-sparks" aria-hidden="true">
            {SPARKS.map((sp, i) => (
              <span
                key={i}
                className="splash-spark"
                style={{
                  '--tx': sp.tx,
                  '--ty': sp.ty,
                  '--rot': sp.rot,
                  animationDelay: sp.delay,
                }}
              />
            ))}
          </div>

          <div className="splash-logo">
            <svg viewBox="0 0 64 64" width="52" height="52" aria-hidden="true">
              <path
                className="splash-check"
                d="M17 33.5 L27.5 44 L47 21"
                fill="none"
                stroke="#ffffff"
                strokeWidth="6.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        {/* Act 3: Letter-by-letter kinetic Mudichu wordmark */}
        <h1 className="splash-wordmark" aria-label="Mudichu">
          {LETTERS.map((ch, idx) => (
            <span
              key={idx}
              className="splash-letter"
              style={{ animationDelay: `${1.18 + idx * 0.045}s` }}
            >
              {ch}
            </span>
          ))}
        </h1>
        <p className="splash-credit">by Lalith Kishore</p>
      </div>
    </div>
  );
}
