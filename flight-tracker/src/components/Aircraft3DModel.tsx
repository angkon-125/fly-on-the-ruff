'use client';

interface Aircraft3DModelProps {
  heading: number | null;
  altitude: number | null;
  onGround: boolean;
  size?: number;
}

/**
 * Aircraft3DModel
 * Renders a 3D-looking aircraft SVG with CSS transforms for heading rotation.
 * Uses SVG gradients and filters for a 3D glass effect.
 */
export default function Aircraft3DModel({
  heading,
  altitude,
  onGround,
  size = 40,
}: Aircraft3DModelProps) {
  const rotation = heading ?? 0;
  const altitudeColor = onGround
    ? '#f59e0b'
    : altitude && altitude > 30000
      ? '#818cf8'
      : altitude && altitude > 15000
        ? '#38bdf8'
        : '#0ea5e9';

  return (
    <div
      className="aircraft-3d-wrapper"
      style={{
        transform: `rotate(${rotation}deg)`,
        width: size,
        height: size,
        transition: 'transform 1.5s cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient
            id="planeGrad"
            x1="20"
            y1="2"
            x2="20"
            y2="38"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor={altitudeColor} />
            <stop offset="1" stopColor={altitudeColor} stopOpacity="0.6" />
          </linearGradient>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="1" stdDeviation="2" floodColor="#000" floodOpacity="0.4" />
          </filter>
        </defs>

        {/* Fuselage */}
        <path
          d="M20 2L21.5 14H18.5L20 2Z"
          fill="url(#planeGrad)"
          filter="url(#shadow)"
        />
        <path
          d="M19 14H21L22 36H18L19 14Z"
          fill="url(#planeGrad)"
          filter="url(#shadow)"
        />

        {/* Wings */}
        <path
          d="M20 16L32 21H28L20 17.5V22.5L12 21H8L20 16Z"
          fill="url(#planeGrad)"
          filter="url(#glow)"
        />

        {/* Tail */}
        <path
          d="M18 28L14 34H19L20 29L21 34H26L22 28H18Z"
          fill="url(#planeGrad)"
          filter="url(#shadow)"
        />

        {/* Center glow */}
        <circle cx="20" cy="20" r="3" fill={altitudeColor} opacity="0.8" filter="url(#glow)" />
      </svg>
    </div>
  );
}
