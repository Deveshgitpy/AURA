import asyncio
import rclpy
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import subprocess

from .core.config import settings
from .api import deps
from concurrent.futures import ProcessPoolExecutor

from .api.v1 import hardware, telemetry, compute, camera
from .webrtc import router as webrtc_router
from .ros2.command_worker import CommandWorker
from .ros2.telemetry_worker import TelemetryWorker
from .ros2.ping_worker import infrastructure_ping_worker
from .database.influx_client import influx_logger_task
 

ffmpeg_process = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    rclpy.init()
    
    deps.process_executor = ProcessPoolExecutor(max_workers=2)

    # Start the three workers
    cmd_worker = CommandWorker(deps.command_queue)
    cmd_worker.start()
    
    tele_worker = TelemetryWorker()
    tele_worker.start()

    ping_task = asyncio.create_task(infrastructure_ping_worker())
    
    #optional
    #influx_task = asyncio.create_task(influx_logger_task())
    
    print("[Lifespan] All threads and tasks initialized.")

    global ffmpeg_process

    ffmpeg_process = subprocess.Popen([
       "ffmpeg",
       "-f", "v4l2",
       "-i", "/dev/video0",
       "-f", "mpegts",
       "udp://127.0.0.1:5000"
    ])

    print("[Camera] FFmpeg stream started.")
    
    yield  
    
    if ffmpeg_process:
        ffmpeg_process.terminate()
    print("[Camera] FFmpeg stream stopped.")
    
    # --- SHUTDOWN ---
    print("[Lifespan] Shutting down...")
    
    # Cleanly terminate the background network pinging task
    ping_task.cancel()
    try:
        await ping_task
    except asyncio.CancelledError:
        pass
        
    # Shutdown ProcessPool
    deps.process_executor.shutdown(wait=True)
    
    # ROS2 Cleanup
    rclpy.shutdown()
    
    print("[Lifespan] Shutdown complete.")

app = FastAPI(title="Rover Backend", lifespan=lifespan)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# API Routes
app.include_router(hardware.router, prefix="/api/v1/hardware", tags=["hardware"])
app.include_router(telemetry.router, prefix="/api/v1/telemetry", tags=["telemetry"])
app.include_router(compute.router, prefix="/api/v1/compute", tags=["compute"])
app.include_router(camera.router, prefix="/api/v1/camera", tags=["camera"])

app.include_router(
    webrtc_router,
    prefix="/webrtc",
    tags=["webrtc"]
)

@app.get("/")
async def root():
    return {"message": "Rover Backend Active", "version": "1.0.0"}