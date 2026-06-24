import { useState } from 'react';
import { useRoverState } from '../useRoverState';

const API_BASE_URL = "http://localhost:8000/api/v1/hardware";

export function LidPanel() {
  const roverState = useRoverState();
  
  // KEEP THIS: Purely a UI selection for the web browser dropdown
  const [selectedLid, setSelectedLid] = useState("lid1");

  // DYNAMIC COMPUTATION: Pull live values directly from your single source of truth
  const currentAngle = roverState[selectedLid]?.angle ?? 0;
  
  // Instead of a local state string, derive status directly from the real angle!
  const currentStatus = currentAngle > 90 ? "OPEN" : "CLOSED";

  const sendLidCommandToBackend = async (angleValue) => {
    const lidNumber = selectedLid.replace("lid", ""); 
    try {
      await fetch(`${API_BASE_URL}/lid/${lidNumber}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value: angleValue }) 
      });
    } catch (err) {
      console.error(`Failed to send command to Lid ${lidNumber}:`, err);
    }
  };

  return (
    <div className="border border-red-600 rounded-xl p-3 font-mono">
      <p className="text-red-600 text-m uppercase tracking-widest mb-3">Servo Lid</p>

      <select
        value={selectedLid}
        onChange={(e) => setSelectedLid(e.target.value)}
        className="bg-black border border-red-600 text-white p-1 rounded mb-3 w-full"
      >
        <option value="lid1">Lid 1</option>
        <option value="lid2">Lid 2</option>
        <option value="lid3">Lid 3</option>
      </select>

      {/* Reads purely from live telemetry now! */}
      <p className="text-gray-300">Status: {currentStatus}</p>
      <p className="text-gray-300 mb-3">Angle: {currentAngle}°</p>

      <div className="flex gap-2">
        <button onClick={() => sendLidCommandToBackend(180)} className="bg-green-700 px-2 py-1 text-white rounded">
          OPEN
        </button>
        <button onClick={() => sendBackendCommand(0)} className="bg-red-700 px-2 py-1 text-white rounded">
          CLOSE
        </button>
      </div>
    </div>
  );
}