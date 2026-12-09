import { WORLD_DOTS } from "@/lib/world-dots";

// Dotted world map for the corporate "Reach" section. Every land dot is dim; hovering the map
// lights up and pulses the countries Studiokado ships to (styles: .reach-map in globals.css).
// Touch screens have no hover, so there they are lit all the time.

const UNIT = 10; // viewBox units per grid cell
const R = 3.4; // dot radius

const parse = (dots: string) => dots.split(" ").map((p) => p.split(",").map(Number) as [number, number]);
const land = parse(WORLD_DOTS.land);
const reach = parse(WORLD_DOTS.reach);
const center = (n: number) => n * UNIT + UNIT / 2;

// The dim dots never change, so they are one path instead of ~1,700 elements.
const landPath = land
  .map(([x, y]) => `M${center(x) - R} ${center(y)}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0`)
  .join("");

export function ReachMap() {
  return (
    <svg
      viewBox={`0 0 ${WORLD_DOTS.cols * UNIT} ${WORLD_DOTS.rows * UNIT}`}
      className="reach-map h-auto w-full"
      aria-hidden
    >
      <path d={landPath} className="reach-land" />
      {reach.map(([x, y]) => (
        <circle
          key={`${x},${y}`}
          cx={center(x)}
          cy={center(y)}
          r={R}
          className="reach-dot"
          // West-to-east wave: each column starts its pulse a little later.
          style={{ animationDelay: `${((x / WORLD_DOTS.cols) * 1.2).toFixed(2)}s` }}
        />
      ))}
    </svg>
  );
}
