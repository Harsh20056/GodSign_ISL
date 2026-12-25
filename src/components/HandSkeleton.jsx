import { HAND_CONNECTIONS } from '../utils/handSkeleton';

/** Draws hands as joined points. Points use 0–1 coordinates scaled to width × height. */
export default function HandSkeleton({ hands, width, height, color = '#39ff88', outline = '#073b22' }) {
  const unit = Math.min(width, height) / 100;

  return hands.map((hand, handIndex) => (
    <g key={handIndex}>
      {HAND_CONNECTIONS.map(([from, to]) => (
        <line
          key={`${from}-${to}`}
          x1={hand[from].x * width}
          y1={hand[from].y * height}
          x2={hand[to].x * width}
          y2={hand[to].y * height}
          stroke={color}
          strokeWidth={unit * 0.8}
          strokeLinecap="round"
        />
      ))}
      {hand.map((point, index) => (
        <circle
          key={index}
          cx={point.x * width}
          cy={point.y * height}
          r={unit}
          fill={color}
          stroke={outline}
          strokeWidth={unit * 0.3}
        />
      ))}
    </g>
  ));
}
