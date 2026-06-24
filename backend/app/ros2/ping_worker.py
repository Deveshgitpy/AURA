# Create a new background worker task or add this to your lifespan/telemetry worker
import asyncio
import platform
import subprocess
from app.core.state import state_lock, RoverState
from app.core.config import settings

HARDWARE_IPS = {
    "base_mikrotik": settings.IP_BASE_MIKROTIK,
    "rover_mikrotik": settings.IP_ROVER_MIKROTIK,
    "orin": settings.IP_JETSON_ORIN
}

async def infrastructure_ping_worker():
    """
    Background loop that continuously pings raw hardware infrastructure
    independent of whether ROS2 or any software code is running.
    """
    # Determine ping flag based on operating system
    ping_flag = "-n" if platform.system().lower() == "windows" else "-c"
    
    while True:
        for device_name, ip_address in HARDWARE_IPS.items():
            try:
                # Run a low-level system ping command (1 packet, 1-second timeout)
                # command looks like: ping -c 1 -W 1 11.11.11.3
                process = await asyncio.create_subprocess_exec(
                    "ping", ping_flag, "1", "-W", "1", ip_address,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL
                )
                await process.wait()
                
                # If return code is 0, the device answered!
                is_alive = (process.returncode == 0)
                
                # Store it straight into RoverState so the frontend can read it
                with state_lock:
                    RoverState["connected_topics"][device_name] = is_alive
                    
            except Exception as e:
                print(f"[Ping Error] Failed to ping {device_name}: {e}")
                with state_lock:
                    RoverState["connected_topics"][device_name] = False
                    
        # Pause for 2 seconds before checking the whole network chain again
        await asyncio.sleep(2)