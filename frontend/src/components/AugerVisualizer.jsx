import { useEffect, useRef, useState } from 'react';
import { useRoverState } from '../useRoverState';

export function AugerVisualizer() {

  const roverState = useRoverState();
  const pwm = (roverState.drill?.direction ?? 0) * (roverState.drill?.magnitude ?? 0);
  const stepperValue = roverState.stepper ?? 0;

  const [depth, setDepth] = useState(0);
  const lastTimeRef = useRef(Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const dt = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;
      const velocity = (pwm * stepperValue) / 510;
      setDepth((prevDepth) => {
        let newDepth = prevDepth + velocity * dt;
        newDepth = Math.max(0, Math.min(35, newDepth));
        return newDepth;
      });
    }, 50);
    return () => clearInterval(interval);
  }, [pwm, stepperValue]);

  /*
    0 cm  -> top    (y = 30)
    35 cm -> bottom (y = 270)
  */
  const arrowY = 30 + (depth / 35) * 240;

  const marks = [0, 5, 10, 15, 20, 25, 30, 35];

  return (
    <div className="bg-black/40 backdrop-blur-sm border-2 border-red-600 rounded-xl p-3 font-mono h-full w-full flex flex-col">
      <h2 className="text-red-600 font-semibold text-left mb-1 text-2xl border-b">
        Auger Visualizer
      </h2>
      <div className="flex-1 min-h-0">
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 200 300"
          preserveAspectRatio="xMidYMid meet"
          className="bg-zinc-900 rounded-lg"
        >
          {/* Vertical scale line */}
          <line x1="80" y1="30" x2="80" y2="270" stroke="#ef4444" strokeWidth="4" />

          {/* Scale markings — labels to the right */}
          {marks.map((mark) => {
            const y = 30 + (mark / 35) * 240;
            return (
              <g key={mark}>
                <line x1="70" y1={y} x2="90" y2={y} stroke="#ffffff" strokeWidth="2" />
                <text x="98" y={y + 4} fill="white" fontSize="12">
                  {mark} cm
                </text>
              </g>
            );
          })}

          {/* Arrow pointing RIGHT, starting from left of scale */}
          {/* Shaft: x=20 to x=65, tip arrowhead at x=75 */}
          <line
            x1="20"
            y1={arrowY}
            x2="65"
            y2={arrowY}
            stroke="#ef4444"
            strokeWidth="3"
          />
          {/* Arrowhead pointing right, tip at x=75 */}
          <polygon
            points={`75,${arrowY} 61,${arrowY - 7} 61,${arrowY + 7}`}
            fill="#ef4444"
          />
        </svg>
      </div>

      <div className="mt-2 text-sm text-gray-300">Depth: {depth.toFixed(2)} cm</div>
      <div className="text-sm text-gray-500">PWM: {pwm}</div>
      <div className="text-sm text-gray-500">Stepper: {stepperValue}</div>
    </div>
  );
}