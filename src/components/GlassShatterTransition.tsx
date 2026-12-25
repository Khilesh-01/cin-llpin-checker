import { useEffect, useMemo, type CSSProperties } from 'react';

export interface ShatterTrigger {
  key: number;
  originX: number; // viewport % 0..100
  originY: number; // viewport % 0..100
}

interface GlassShatterTransitionProps {
  trigger: ShatterTrigger | null;
  onComplete: () => void;
}

interface ShardDef {
  id: number;
  clipPath: string;
  tx: string;
  ty: string;
  tz: string;
  rx: string;
  ry: string;
  rz: string;
  delayMs: number;
  gradientAngle: number;
  alt: boolean;
}

interface CrackSegment {
  d: string;
  strokeWidth: number;
  opacity: number;
  delayMs: number;
}

/** Deterministic PRNG seeded by transition key so every fracture looks organic & unique */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateFractureField(seed: number, ox: number, oy: number, compact: boolean) {
  const rand = mulberry32(seed * 9973 + 31);
  const rayCount = compact ? 9 : 13;
  const ringRadii = compact ? [18, 48, 125] : [14, 34, 62, 132];

  // Build irregular angular rays around impact point (ox, oy)
  const angles: number[] = [];
  for (let i = 0; i < rayCount; i += 1) {
    const base = (i / rayCount) * Math.PI * 2;
    const jitter = ((rand() - 0.5) * Math.PI * 1.1) / rayCount;
    angles.push(base + jitter);
  }
  angles.sort((a, b) => a - b);

  // Build concentric jittered vertices on each ray
  const rings: Array<Array<{ x: number; y: number }>> = ringRadii.map((radius, ringIdx) =>
    angles.map((angle) => {
      const radialJitter =
        ringIdx === ringRadii.length - 1 ? 1.18 : 0.72 + rand() * 0.56;
      const r = radius * radialJitter;
      // Aspect-correct slightly so fractures look realistic on widescreen
      const x = ox + Math.cos(angle) * r;
      const y = oy + Math.sin(angle) * r * 1.15;
      return {
        x: Math.round(x * 10) / 10,
        y: Math.round(y * 10) / 10,
      };
    }),
  );

  const shards: ShardDef[] = [];
  const cracks: CrackSegment[] = [];

  // Radial main crack rays spreading outward from exact impact point
  angles.forEach((angle, i) => {
    let d = `M ${ox} ${oy}`;
    for (let r = 0; r < rings.length; r += 1) {
      const pt = rings[r]![i]!;
      d += ` L ${pt.x} ${pt.y}`;
    }
    cracks.push({
      d,
      strokeWidth: i % 3 === 0 ? 0.36 : 0.2,
      opacity: i % 2 === 0 ? 0.92 : 0.65,
      delayMs: Math.round(rand() * 110),
    });
    void angle;
  });

  // Concentric jagged ring cracks & irregular quadrilateral / wedge shards
  for (let r = 0; r < rings.length; r += 1) {
    const inner = r === 0 ? null : rings[r - 1]!;
    const outer = rings[r]!;

    // Concentric crack segments (skip outer boundary ring)
    if (r < rings.length - 1) {
      for (let i = 0; i < rayCount; i += 1) {
        if (rand() < 0.16 && r > 0) continue; // organic partial crack gaps
        const a = outer[i]!;
        const b = outer[(i + 1) % rayCount]!;
        cracks.push({
          d: `M ${a.x} ${a.y} L ${b.x} ${b.y}`,
          strokeWidth: r === 0 ? 0.3 : 0.18,
          opacity: 0.72,
          delayMs: 85 + r * 70 + Math.round(rand() * 60),
        });
      }
    }

    for (let i = 0; i < rayCount; i += 1) {
      const nextIdx = (i + 1) % rayCount;
      const o1 = outer[i]!;
      const o2 = outer[nextIdx]!;

      const points = inner
        ? [inner[i]!, o1, o2, inner[nextIdx]!]
        : [{ x: ox, y: oy }, o1, o2];

      const cx = points.reduce((sum, p) => sum + p.x, 0) / points.length;
      const cy = points.reduce((sum, p) => sum + p.y, 0) / points.length;
      const dx = cx - ox;
      const dy = cy - oy;
      const dist = Math.hypot(dx, dy) || 1;
      const dirX = dx / dist;
      const dirY = dy / dist;

      // Closer shards burst outward faster with sharper 3D tumble
      const impulse = (compact ? 18 : 26) * (r === 0 ? 1.15 : 0.65 + rand() * 0.6);
      const tx = Math.round(dirX * impulse * (0.85 + rand() * 0.6));
      const ty = Math.round(dirY * impulse * 0.65 + (rand() - 0.15) * 14);
      const tz = Math.round((rand() * 140 + 40) * (r === 0 ? 1.25 : 0.8));
      const rx = Math.round((rand() - 0.5) * 95);
      const ry = Math.round((rand() - 0.5) * 95);
      const rz = Math.round((rand() - 0.5) * 72);

      shards.push({
        id: r * 100 + i,
        clipPath: `polygon(${points.map((p) => `${p.x}% ${p.y}%`).join(', ')})`,
        tx: `${tx}vw`,
        ty: `${ty}vh`,
        tz: `${tz}px`,
        rx: `${rx}deg`,
        ry: `${ry}deg`,
        rz: `${rz}deg`,
        delayMs: 120 + r * 55 + Math.round(rand() * 110),
        gradientAngle: Math.round(rand() * 360),
        alt: (i + r) % 2 === 0,
      });
    }
  }

  return { shards, cracks };
}

/**
 * Procedural 3D Glass-Shatter transition driven by an impact-origin crack web,
 * irregular radial/concentric fragments, layered specular refraction gradients,
 * and perspective fall physics (~2.65s cinematic settle).
 */
export function GlassShatterTransition({
  trigger,
  onComplete,
}: GlassShatterTransitionProps) {
  const isCompact =
    typeof window !== 'undefined' && window.innerWidth < 640;

  const fracture = useMemo(() => {
    if (!trigger) return null;
    return generateFractureField(
      trigger.key,
      trigger.originX,
      trigger.originY,
      isCompact,
    );
  }, [trigger, isCompact]);

  useEffect(() => {
    if (!trigger) return;
    const timer = window.setTimeout(onComplete, 2750);
    return () => window.clearTimeout(timer);
  }, [trigger, onComplete]);

  if (!trigger || !fracture) return null;

  const stageStyle = {
    '--impact-x': `${trigger.originX}%`,
    '--impact-y': `${trigger.originY}%`,
  } as CSSProperties;

  return (
    <div
      key={trigger.key}
      aria-hidden="true"
      className="glass-shatter-stage"
      style={stageStyle}
    >
      {/* Impact flash */}
      <div className="glass-impact-flash" />

      {/* Irregular translucent 3D glass fragments */}
      {fracture.shards.map((shard) => {
        const bg = shard.alt
          ? `linear-gradient(${shard.gradientAngle}deg, var(--glass-tint-a) 0%, rgba(255,255,255,0.22) 48%, var(--glass-tint-b) 100%)`
          : `linear-gradient(${shard.gradientAngle}deg, var(--glass-tint-b) 0%, var(--glass-tint-a) 60%, rgba(255,255,255,0.18) 100%)`;

        const shardStyle = {
          clipPath: shard.clipPath,
          background: bg,
          animationDelay: `${shard.delayMs}ms`,
          '--tx': shard.tx,
          '--ty': shard.ty,
          '--tz': shard.tz,
          '--rx': shard.rx,
          '--ry': shard.ry,
          '--rz': shard.rz,
        } as CSSProperties;

        return <div key={shard.id} className="glass-shard-3d" style={shardStyle} />;
      })}

      {/* Impact-origin specular fracture web */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="glass-crack-svg"
      >
        {fracture.cracks.map((crack, idx) => (
          <path
            key={idx}
            d={crack.d}
            pathLength="1"
            fill="none"
            stroke={idx % 4 === 0 ? 'var(--glass-crack-accent)' : 'var(--glass-crack)'}
            strokeWidth={crack.strokeWidth}
            strokeOpacity={crack.opacity}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="glass-crack-line"
            style={{ animationDelay: `${crack.delayMs}ms` }}
          />
        ))}
      </svg>
    </div>
  );
}
