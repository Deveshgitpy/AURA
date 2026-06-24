import { useEffect, useState } from 'react';
import { useRoverState } from '../useRoverState';

const API_BASE_URL = "http://localhost:8000/api/v1/hardware";

export function NetworkStatus() {
  const roverState = useRoverState();
  
  // Local state to hold the IPs we discover from config.py
  const [ipConfig, setIpConfig] = useState(null);

  // 1. One-time fetch to pull IPs straight out of the backend config.py file
  useEffect(() => {
    const fetchIps = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/network/config`);
        if (res.ok) {
          const data = await res.json();
          setIpConfig(data); // Saves: { base_mikrotik: "11.11.11.1", ... }
        }
      } catch (err) {
        console.error("Failed to load network IPs from backend config:", err);
      }
    };
    fetchIps();
  }, []);

  // 2. Read live true/false connections from our telemetry WebSocket stream
  const connections = roverState.connected_topics ?? {};

  // 3. Structural layout blueprint (No hardcoded IP strings here!)
  const devices = [
    { key: "base_mikrotik",  name: "Base Mikrotik" },
    { key: "rover_mikrotik", name: "Rover Mikrotik" },
    { key: "orin",    name: "Jetson Orin" },
  ];

  const dotColor = (online) => {
    if (online === undefined || online === null) return 'bg-gray-500 animate-pulse';
    return online ? 'bg-green-600 shadow-[0_0_8px_#16a34a]' : 'bg-red-600 shadow-[0_0_8px_#dc2626]';
  };

  return (
    <div className="bg-black border-2 border-red-600 rounded-xl p-3 flex flex-col gap-2 h-full min-h-0 w-full font-mono">
      <h2 className="text-red-600 font-semibold text-left mb-1 text-2xl border-b border-red-600/40 pb-1">
        Network Status
      </h2>
      
      {devices.map(device => {
        const isOnline = connections[device.key];
        
        // Look up the IP dynamically from our fetched config state using the device key
        const ipAddress = ipConfig ? ipConfig[device.key] : "Loading IP...";

        return (
          <div key={device.key} className="grid grid-cols-[1fr_1.1fr_0.25fr] items-center px-2 py-1 border-b border-zinc-900 last:border-0">
            <span className="text-gray-300 font-bold text-sm text-left">{device.name}</span>
            <span className="text-gray-500 text-xs font-mono text-center">{ipAddress}</span>
            <div className="flex justify-end">
              <div className={`w-3 h-3 rounded-full transition-all duration-300 ${dotColor(isOnline)}`} />
            </div>
          </div>
        );
      })}
    </div>
  );
}