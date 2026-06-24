import { useRoverState } from '../useRoverState';

const API_BASE_URL = "http://localhost:8000/api/v1/hardware"; 

const SLIDER_CSS = `/* ... your slider styles remain identical ... */`;

export function AstrobioPanel() {
  const roverState = useRoverState();

  // ALL LOCAL COMMAND STATES REMOVED! 
  // No more state sync issues.

  const sendBackendCommand = async (endpoint, data) => {
    try {
      await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } catch (err) {
      console.error(`Failed communicating with backend at ${endpoint}:`, err);
    }
  };

  // Compute live states from your single source of truth telemetry
  const drillMagnitude = roverState.drill?.magnitude ?? 0;
  const drillDirection = roverState.drill?.direction ?? 0;
  const drillState = drillMagnitude === 0 ? '—' : (drillDirection < 0 ? 'REV' : 'ON');

  const pumpPwm = roverState.pump ?? 0;
  const pumpState = pumpPwm === 0 ? '—' : (pumpPwm > 0 ? 'ON' : 'REV');
  
  // Real feedback loops for lids
  const lid1Status = (roverState.lid1?.angle ?? 0) > 90 ? "OPEN" : "CLOSED";
  const lid2Status = (roverState.lid2?.angle ?? 0) > 90 ? "OPEN" : "CLOSED";
  const lid3Status = (roverState.lid3?.angle ?? 0) > 90 ? "OPEN" : "CLOSED";
  const lidStatuses = [lid1Status, lid2Status, lid3Status];

  // Real feedback loop for your rack and pinion slider displacement
  const collectionBoxPos = roverState.stepper?.position ?? 0; 

  const weights = [
    { label: "Box 1", value: roverState.weights?.collection_box ?? null },
    { label: "Box 2", value: roverState.weights?.rock_box ?? null },
    { label: "Box 3", value: roverState.weights?.soil_box ?? null },
  ];

  const row  = "flex items-center";
  const label= "text-gray-300 text-sm w-20 shrink-0";
  const val  = "text-white text-xs w-8 text-right shrink-0";
  const base = "px-3 py-0.5 text-[10px] font-mono tracking-wider rounded border";
  const btnOn    = `${base} border-green-600 bg-green-900/30 text-green-400 hover:bg-green-700/50`;
  const btnOff   = `${base} border-gray-600  bg-gray-900/30  text-gray-400  hover:bg-gray-700/50`;
  const btnRev   = `${base} border-red-600   bg-red-900/30   text-red-400   hover:bg-red-700/50`;
  const btnOpen  = `${base} border-green-600 bg-green-900/30 text-green-400 hover:bg-green-700/50`;
  const btnClose = `${base} border-red-600   bg-red-900/30   text-red-400   hover:bg-red-700/50`;

  return (
    <>
      <style>{SLIDER_CSS}</style>
      <div className="bg-black/40 backdrop-blur-sm border-2 border-red-600 rounded-xl p-2 w-full h-full font-mono overflow-y-auto">
        <h2 className="text-red-600 font-semibold text-left mb-2 text-2xl border-b border-red-600">
          Controls Panel
        </h2>

        <div className="flex flex-col">
          <p className="text-gray-500 text-sm uppercase tracking-widest mb-1">Actuators</p>

          {/* DRILL */}
          <div className={row}>
            <span className={label}>Drill</span>
            <span className={val}>{drillState}</span>
          </div>

          {/* PUMP */}
          <div className={row}>
            <span className={label}>Pump</span>
            <span className={val}>{pumpState}</span>
            <div className="flex gap-1.5 ml-auto">
              <button onClick={() => sendBackendCommand("/pump", { value: 1 })}  className={btnOn}>ON</button>
              <button onClick={() => sendBackendCommand("/pump", { value: 0 })}  className={btnOff}>OFF</button>
              <button onClick={() => sendBackendCommand("/pump", { value: -1 })} className={btnRev}>REV</button>
            </div>
          </div>

          <p className="text-gray-500 text-sm uppercase tracking-widest mt-3 mb-1">Sample Boxes</p>

          {[1, 2, 3].map((id) => (
            <div key={id} className={row}>
              <span className={label}>Box {id}</span>
              <span className="text-gray-600 text-xs w-12">{lidStatuses[id - 1]}</span>
              <div className="flex ml-auto">
                <button onClick={() => sendBackendCommand(`/lid/${id}`, { value: 180 })} className={btnOpen}>OPEN</button>
                <button onClick={() => sendBackendCommand(`/lid/${id}`, { value: 0 })} className={btnClose}>CLOSE</button>
              </div>
            </div>
          ))}

          <p className="text-gray-500 text-sm uppercase tracking-widest mt-3 mb-1">Collection Box</p>

          {/* COLLECTION BOX SLIDER */}
          <div className={row}>
            <span className={label}>Position</span>
            <input
              type="range"
              min={0}
              max={15}
              step={0.5}
              value={collectionBoxPos}
              onChange={(e) => sendBackendCommand("/stepper", { value: Number(e.target.value) })}
              className="astro-slider flex-1 min-w-0"
            />
            <span className="text-gray-400 text-xs w-14 shrink-0 text-right tabular-nums">
              {collectionBoxPos} cm
            </span>
          </div>

          {/* WEIGHTS FEEDBACK */}
          <p className="text-gray-500 text-sm uppercase tracking-widest mt-3 mb-2">Weights</p>
          <div className="grid grid-cols-3 gap-x-4">
            {weights.map(({ label: boxLabel, value }) => (
              <div key={boxLabel} className="flex gap-2">
                <span className="text-white text-sm shrink-0">{boxLabel}</span>
                <span className="text-gray-500 text-sm tabular-nums">
                  {value !== null ? `${value.toFixed(1)} g` : '—'}
                </span>
              </div>
            ))}
          </div>

        </div>
      </div>
    </>
  );
}