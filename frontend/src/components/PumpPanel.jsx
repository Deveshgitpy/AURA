import { useRoverState } from '../useRoverState';

// Base URL pointing to your running FastAPI server
const API_BASE_URL = "http://localhost:8000/api/v1/hardware";

export function PumpPanel() {
  const roverState = useRoverState();

  // --- NEW: Single-Fire API Client ---
  // Sends the structural payload { "value": X } down the FastAPI pipeline
  const sendPumpCommand = async (value) => {
    try {
      await fetch(`${API_BASE_URL}/pump`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value: value })
      });
    } catch (err) {
      console.error("Failed to transmit pump state command to backend:", err);
    }
  };

  // Pull live data dynamically from telemetry streaming via WebSockets
  // If your state.py handles it as a number (e.g. 0, 1, -1), let's map it cleanly to words:
  const pumpPwm = roverState.pump ?? 0;
  const pumpStateText = pumpPwm === 0 ? 'OFF' : (pumpPwm > 0 ? 'ON' : 'REV');

  return (
    <div className="border border-red-600 rounded-xl p-3 font-mono">
      <p className="text-gray-500 text-xs uppercase tracking-widest">
        Pump
      </p>

      {/* Reads from your live, single source of truth telemetry */}
      <p className="text-gray-300 mb-2">
        {pumpStateText}
      </p>

      <div className="flex gap-2">
        <button
          onClick={() => sendPumpCommand(1)} // Mode 1: ON (Forward)
          className="bg-green-700 px-2 py-1 text-white rounded hover:bg-green-600 transition-colors"
        >
          ON
        </button>

        <button
          onClick={() => sendPumpCommand(0)} // Mode 0: OFF (Stopped)
          className="bg-gray-700 px-2 py-1 text-white rounded hover:bg-gray-600 transition-colors"
        >
          OFF
        </button>

        <button
          onClick={() => sendPumpCommand(-1)} // Mode -1: REV (Reverse)
          className="bg-red-700 px-2 py-1 text-white rounded hover:bg-red-600 transition-colors"
        >
          REV
        </button>
      </div>
    </div>
  );
}