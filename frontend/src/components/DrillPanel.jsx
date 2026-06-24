import { useEffect, useState } from 'react';
import { useRoverState } from '../useRoverState';

// Base URL pointing to your running FastAPI server
const API_BASE_URL = "http://localhost:8000/api/v1/hardware"; 

export function DrillPanel() {
  const roverState = useRoverState();

  // Local React state representing [direction/mode, speed]
  const [drillCommand, setDrillCommand] = useState([0, 0]);

  // --- NEW: API Client Handoff ---
  // Fires an HTTP POST request to FastAPI only when the command values actually change
  useEffect(() => {
    const sendDrillCommand = async () => {
      try {
        await fetch(`${API_BASE_URL}/drill`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          // Sends the array via JSON: { "values": [mode, speed] }
          body: JSON.stringify({ values: drillCommand }) 
        });
      } catch (err) {
        console.error("Failed to send drill command to backend:", err);
      }
    };

    sendDrillCommand();
  }, [drillCommand]);

  // Read the current live telemetry stream from the backend data store
  const drillPWM = roverState.drill?.magnitude ?? 0;

  return (
    <div className="border border-red-600 rounded-xl p-3 font-mono">
      <p className="text-gray-500 text-xs uppercase tracking-widest">
        Drill
      </p>
      <p className="text-gray-300 mb-2">
        PWM {drillPWM}
      </p>
      <div className="flex gap-2">
        <button
          onClick={() => setDrillCommand([1, 255])} // Mode 1 (Forward), Full Speed 255
          className="bg-green-700 px-2 py-1 text-white rounded hover:bg-green-600 transition-colors"
        >
          ON
        </button>
        <button
          onClick={() => setDrillCommand([0, 0])}   // Mode 0 (Stopped), Speed 0
          className="bg-gray-700 px-2 py-1 text-white rounded hover:bg-gray-600 transition-colors"
        >
          OFF
        </button>
        <button
          onClick={() => setDrillCommand([-1, 255])} // Mode -1 (Reverse), Full Speed 255
          className="bg-red-700 px-2 py-1 text-white rounded hover:bg-red-600 transition-colors"
        >
          REV
        </button>
      </div>
    </div>
  );
}