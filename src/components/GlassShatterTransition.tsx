import { useEffect, type CSSProperties } from 'react';

interface GlassShatterTransitionProps {
  /** Incremented each time a meaningful view/route switch occurs */
  transitionKey: number;
  onComplete: () => void;
}

const SHARDS = [
  { clip: 'polygon(0% 0%, 34% 0%, 24% 38%, 0% 30%)', tx: '-18vw', ty: '-16vh', rot: '-16deg', alt: false },
  { clip: 'polygon(34% 0%, 68% 0%, 54% 32%, 24% 38%)', tx: '-4vw', ty: '-22vh', rot: '11deg', alt: true },
  { clip: 'polygon(68% 0%, 100% 0%, 100% 34%, 54% 32%)', tx: '18vw', ty: '-18vh', rot: '18deg', alt: false },
  { clip: 'polygon(0% 30%, 24% 38%, 32% 72%, 0% 68%)', tx: '-24vw', ty: '2vh', rot: '-14deg', alt: true },
  { clip: 'polygon(24% 38%, 54% 32%, 58% 66%, 32% 72%)', tx: '-8vw', ty: '14vh', rot: '12deg', alt: false },
  { clip: 'polygon(54% 32%, 100% 34%, 80% 70%, 58% 66%)', tx: '16vw', ty: '8vh', rot: '-10deg', alt: true },
  { clip: 'polygon(0% 68%, 32% 72%, 40% 100%, 0% 100%)', tx: '-20vw', ty: '22vh', rot: '-20deg', alt: false },
  { clip: 'polygon(32% 72%, 58% 66%, 72% 100%, 40% 100%)', tx: '4vw', ty: '24vh', rot: '15deg', alt: true },
  { clip: 'polygon(58% 66%, 100% 34%, 100% 100%, 72% 100%)', tx: '22vw', ty: '20vh', rot: '19deg', alt: false },
];

/**
 * Lightweight pure-CSS polygon glass-shatter transition used exclusively
 * for meaningful route/view switches (Validator <-> Reference Guide <-> 404).
 */
export function GlassShatterTransition({
  transitionKey,
  onComplete,
}: GlassShatterTransitionProps) {
  useEffect(() => {
    if (transitionKey === 0) return;
    const timer = window.setTimeout(onComplete, 590);
    return () => window.clearTimeout(timer);
  }, [transitionKey, onComplete]);

  if (transitionKey === 0) return null;

  return (
    <div key={transitionKey} aria-hidden="true" className="shatter-layer">
      {SHARDS.map((shard, index) => {
        const style = {
          clipPath: shard.clip,
          backgroundColor: shard.alt ? 'var(--shard-fill-a)' : 'var(--shard-fill-b)',
          '--tx': shard.tx,
          '--ty': shard.ty,
          '--rot': shard.rot,
          animationDelay: `${(index % 3) * 18}ms`,
        } as CSSProperties;
        return <div key={index} className="shatter-shard" style={style} />;
      })}
    </div>
  );
}
