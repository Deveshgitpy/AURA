import { useState, useCallback } from "react";

// ─── Config ───────────────────────────────────────────────────────────────────

const CAMERAS = [
  { id: 1, label: "Camera 1" },
  { id: 2, label: "Camera 2" },
  { id: 3, label: "Camera 3" },
  { id: 4, label: "Camera 4" },
];

const CONTROLS = [
  { key: "brightness", label: "Brightness", min: 0,  max: 100, default: 50 },
  { key: "contrast",   label: "Contrast",   min: 0,  max: 100, default: 50 },
  { key: "zoom",       label: "Zoom",       min: 1,  max: 10,  default: 1  },
];

const formatValue = (key, val) => key === "zoom" ? `${val}x` : val;

const makeDefaults = () => Object.fromEntries(CONTROLS.map((c) => [c.key, c.default]));

const SLIDER_CSS = `
  .cam-slider {
    -webkit-appearance: none;
    appearance: none;
    height: 3px;
    background: #1f2937;
    outline: none;
    border-radius: 0;
    cursor: pointer;
  }
  .cam-slider::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 8px;
    height: 8px;
    background: #dc2626;
    border-radius: 1px;
    cursor: pointer;
    margin-top: -3px;
  }
  .cam-slider::-moz-range-track { height: 3px; background: #1f2937; }
  .cam-slider::-moz-range-thumb { width: 8px; height: 8px; background: #dc2626; border: none; border-radius: 1px; }
`;

// ─── Sub-components ───────────────────────────────────────────────────────────
function Slider({ ctrl, value, onChange }) {
  return (
    <div className="flex items-center gap-2 min-w-0">
      <span className="text-white text-sm w-22 shrink-0">{ctrl.label}</span>
      <input
        type="range"
        min={ctrl.min}
        max={ctrl.max}
        value={value}
        onChange={(e) => onChange(ctrl.key, Number(e.target.value))}
        className="cam-slider flex-1 min-w-0"
      />
      <span className="text-gray-400 text-sm w-6 shrink-0 text-right tabular-nums">
        {formatValue(ctrl.key, value)}
      </span>
    </div>
  );
}

function CameraBlock({ cam, values, onChange }) {
  const handleChange = useCallback(
    (key, val) => onChange(cam.id, key, val),
    [cam.id, onChange]
  );

  return (
    <div className="flex flex-col gap-1">
      {CONTROLS.map((ctrl) => (
        <Slider key={ctrl.key} ctrl={ctrl} value={values[ctrl.key]} onChange={handleChange} />
      ))}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function CameraPanel({ cameras = CAMERAS }) {
  const [selectedId, setSelectedId] = useState(1);
  const [state, setState] = useState(
    () => Object.fromEntries(cameras.map((cam) => [cam.id, makeDefaults()]))
  );

  const handleChange = useCallback((camId, key, value) => {
    setState((prev) => ({
      ...prev,
      [camId]: { ...prev[camId], [key]: value },
    }));
  }, []);

  return (
    <>
      <style>{SLIDER_CSS}</style>
      <div className="bg-black backdrop-blur-sm border-2 border-red-600 rounded-xl p-3 font-mono h-full w-full flex flex-col overflow-hidden">
        <h2 className="text-red-600 text-2xl font-bold border-b border-red-600 pb-1 mb-1.5">
          Camera Panel
        </h2>
        <select
          value={selectedId}
          onChange={(e) => setSelectedId(Number(e.target.value))}
          className="bg-black text-white border border-red-600 rounded px-2 py-1 mb-3 text-sm w-full"
        >
          {cameras.map((cam) => (
            <option key={cam.id} value={cam.id}>{cam.label}</option>
          ))}
        </select>
        <div className="grid grid-cols-1 gap-x-4 gap-y-4 text-sm">
          {cameras
            .filter((cam) => cam.id === selectedId)
            .map((cam) => (
              <CameraBlock
                key={cam.id}
                cam={cam}
                values={state[cam.id]}
                onChange={handleChange}
              />
            ))}
        </div>
      </div>
    </>
  );
}