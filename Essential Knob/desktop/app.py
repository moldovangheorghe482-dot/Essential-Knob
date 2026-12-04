"""
Essential Studio Desktop Companion Application Server
Logitech Options+ styled desktop backend integrating 60 App Profiles,
Audio Controller, and Serial Bridge.
"""

import os
import sys
import json
import time
import threading
import asyncio
import copy

# Prevent Uvicorn formatter crashes when launched headless via pythonw.exe
if sys.stdout is None or sys.stderr is None:
    _log_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")
    _log_file = os.devnull
    try:
        os.makedirs(_log_dir, exist_ok=True)
        _candidate = os.path.join(_log_dir, "backend.log")
        if os.path.exists(_candidate) and os.path.getsize(_candidate) > 1024 * 1024:
            os.replace(_candidate, _candidate + ".old")
        _log_file = _candidate
    except Exception:
        _log_file = os.devnull
    _stream = open(_log_file, "a", encoding="utf-8", buffering=1)
    if sys.stdout is None:
        sys.stdout = _stream
    if sys.stderr is None:
        sys.stderr = _stream
from typing import Any, List, Optional
from datetime import datetime

# Ensure desktop/ is in sys.path
if getattr(sys, 'frozen', False):
    EXE_DIR = os.path.dirname(sys.executable)
    ROOT_DIR = getattr(sys, '_MEIPASS', EXE_DIR)
    
    DATA_DIR = os.path.join(ROOT_DIR, "data")
    DESKTOP_DIR = os.path.join(ROOT_DIR, "desktop")
    STATIC_DIR = os.path.join(DESKTOP_DIR, "static")
else:
    DESKTOP_DIR = os.path.dirname(os.path.abspath(__file__))
    ROOT_DIR = os.path.dirname(DESKTOP_DIR)
    
    DATA_DIR = os.path.join(DESKTOP_DIR, "data")
    ext_candidate = os.path.join(os.path.dirname(ROOT_DIR), "extension")
    STATIC_DIR = ext_candidate if os.path.exists(ext_candidate) else os.path.join(DESKTOP_DIR, "static")

if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse, FileResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from desktop.services.serial_bridge import SerialBridge
from desktop.services.firmware_flasher import FirmwareFlasher
from desktop.services.icon_converter import IconConverter

PROFILES_FILE = os.path.join(DATA_DIR, "profiles.json")
FACTORY_PROFILES_FILE = os.path.join(DATA_DIR, "factory_profiles.json")
ENABLED_PROFILES_FILE = os.path.join(DATA_DIR, "enabled_profiles.json")
ICONS_LIST_FILE = os.path.join(STATIC_DIR, "pixelarticons_list.json")
ICONS_BITMAPS_FILE = os.path.join(STATIC_DIR, "icons_bitmaps.json")
SETTINGS_FILE = os.path.join(DATA_DIR, "user_settings.json")

icon_converter = IconConverter(os.path.join(STATIC_DIR, "icons", "pixelarticons"))

# Load Initial Data
profiles_data = {"total": 0, "profiles": []}
if os.path.exists(PROFILES_FILE):
    with open(PROFILES_FILE, "r", encoding="utf-8") as f:
        profiles_data = json.load(f)

# Ensure factory profiles exist
if not os.path.exists(FACTORY_PROFILES_FILE) and os.path.exists(PROFILES_FILE):
    try:
        with open(FACTORY_PROFILES_FILE, "w", encoding="utf-8") as f:
            json.dump(profiles_data, f, indent=2, ensure_ascii=False)
    except Exception as e:
        print(f"Error creating FACTORY_PROFILES_FILE: {e}")

factory_profiles_data = {"total": 0, "profiles": []}
if os.path.exists(FACTORY_PROFILES_FILE):
    with open(FACTORY_PROFILES_FILE, "r", encoding="utf-8") as f:
        factory_profiles_data = json.load(f)
elif profiles_data["profiles"]:
    factory_profiles_data = copy.deepcopy(profiles_data)

icons_catalog_data = {"total": 0, "icons": []}
if os.path.exists(ICONS_LIST_FILE):
    with open(ICONS_LIST_FILE, "r", encoding="utf-8") as f:
        icons_catalog_data = json.load(f)

ICONS_BITMAPS: dict = {}
for bm_path in (ICONS_BITMAPS_FILE, os.path.join(DESKTOP_DIR, "static", "icons_bitmaps.json")):
    if os.path.exists(bm_path):
        try:
            with open(bm_path, "r", encoding="utf-8") as f:
                loaded_bm = json.load(f)
                if isinstance(loaded_bm, dict):
                    ICONS_BITMAPS = loaded_bm
                    break
        except Exception as e:
            print(f"Error loading ICONS_BITMAPS from {bm_path}: {e}")


def _clean_icon_key(raw: Any) -> str:
    s = str(raw or "").strip().lower()
    if "/" in s or "\\" in s:
        s = os.path.basename(s.replace("\\", "/"))
    if s.endswith(".svg"):
        s = s[:-4]
    return s


def _get_icon_hex(icon_name: Any) -> str:
    k = _clean_icon_key(icon_name)
    if not k or k in ("0", "none", "null"):
        return ""
    for cand in (k, f"{k}-sharp", k[:-6] if k.endswith("-sharp") else ""):
        if cand and cand in ICONS_BITMAPS:
            val = ICONS_BITMAPS[cand]
            if isinstance(val, str) and len(val) == 144:
                return val
    # On-the-fly fallback conversion if SVG exists on disk
    try:
        raw_bytes = icon_converter.svg_to_bitmap_bytes(k)
        if raw_bytes and len(raw_bytes) == 72:
            hex_str = "".join(f"{b:02X}" for b in raw_bytes)
            ICONS_BITMAPS[k] = hex_str
            return hex_str
    except Exception:
        pass
    return ""


def _parse_rgb_color(color_val: Any) -> list:
    if isinstance(color_val, (list, tuple)) and len(color_val) >= 3:
        return [int(color_val[0]) & 0xFF, int(color_val[1]) & 0xFF, int(color_val[2]) & 0xFF]
    if isinstance(color_val, str):
        s = color_val.strip().lstrip("#")
        if len(s) == 6:
            try:
                return [int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16)]
            except ValueError:
                pass
    return [0, 234, 208]


def _normalize_profile(p: dict) -> dict:
    item = copy.deepcopy(p) if isinstance(p, dict) else {}
    name = str(item.get("name") or item.get("id") or "App").strip()
    if item.get("id") is None or item.get("id") == "":
        slug = "".join(ch if ch.isalnum() else "_" for ch in name.lower()).strip("_")
        item["id"] = slug or "app"
    item["name"] = name
    return item


for i, raw_prof in enumerate(profiles_data.get("profiles", [])):
    if isinstance(raw_prof, dict) and not raw_prof.get("id"):
        profiles_data["profiles"][i] = _normalize_profile(raw_prof)


enabled_profiles: List[dict] = []
if os.path.exists(ENABLED_PROFILES_FILE):
    try:
        with open(ENABLED_PROFILES_FILE, "r", encoding="utf-8") as f:
            loaded_ep = json.load(f)
            if isinstance(loaded_ep, list) and loaded_ep:
                enabled_profiles = [_normalize_profile(p) for p in loaded_ep if isinstance(p, dict)]
    except Exception as e:
        print(f"Error loading ENABLED_PROFILES_FILE: {e}")

if not enabled_profiles and profiles_data.get("profiles"):
    enabled_profiles = [_normalize_profile(profiles_data["profiles"][0])]


def save_enabled_profiles():
    try:
        os.makedirs(os.path.dirname(ENABLED_PROFILES_FILE), exist_ok=True)
        with open(ENABLED_PROFILES_FILE, "w", encoding="utf-8") as f:
            json.dump(enabled_profiles, f, indent=2, ensure_ascii=False)
    except Exception as e:
        print(f"Error saving ENABLED_PROFILES_FILE: {e}")

user_settings = {
    "custom_halo": {
        "color1": "#00ead0",
        "color2": "#3b82f6",
        "speed": 50,
        "brightness": 50,
        "style": "breathe"
    }
}
if os.path.exists(SETTINGS_FILE):
    try:
        with open(SETTINGS_FILE, "r", encoding="utf-8") as f:
            user_settings.update(json.load(f))
    except Exception:
        pass

# Global State
state = {
    "mode": "work",
    "current_state_name": "HOME",
    "active_profile_id": "chrome",
    "active_profile": None,
    "macro_slot_index": 0,
    "device_connected": False,
    "com_port": None,
    "_hw_synced": False
}

_sync_lock = threading.Lock()
_hw_monitor_stop = threading.Event()
_hw_monitor_thread: Optional[threading.Thread] = None
_auto_connect_paused = False
_last_connected_port: Optional[str] = None
_last_time_keepalive_at = 0.0

if enabled_profiles:
    state["active_profile"] = enabled_profiles[0]
    state["active_profile_id"] = enabled_profiles[0]["id"]
elif profiles_data["profiles"]:
    first_prof = _normalize_profile(profiles_data["profiles"][0])
    state["active_profile"] = first_prof
    state["active_profile_id"] = first_prof["id"]

active_websockets: List[WebSocket] = []
main_loop = None

async def broadcast_ws(payload: dict):
    for ws in list(active_websockets):
        try:
            await ws.send_json(payload)
        except Exception:
            if ws in active_websockets:
                active_websockets.remove(ws)

def safe_broadcast(payload: dict):
    global main_loop
    if main_loop and main_loop.is_running():
        try:
            asyncio.run_coroutine_threadsafe(broadcast_ws(payload), main_loop)
        except Exception:
            pass


def _find_profile_by_id_or_name(identifier: Any, search_catalog: bool = True) -> Optional[dict]:
    if identifier is None:
        return None
    ident_str = str(identifier).strip()
    ident_low = ident_str.lower()
    for p in enabled_profiles:
        if p.get("id") == identifier or str(p.get("id", "")).strip() == ident_str or str(p.get("name", "")).strip().lower() == ident_low:
            return p
    if search_catalog:
        for p in profiles_data.get("profiles", []):
            if p.get("id") == identifier or str(p.get("id", "")).strip() == ident_str or str(p.get("name", "")).strip().lower() == ident_low:
                return p
    return None


def _serial_connected() -> bool:
    return bool(serial_bridge and serial_bridge.is_connected())


def _push_full_hardware_sync(settle_delay: float = 0.0):
    global _last_time_keepalive_at
    if settle_delay > 0:
        time.sleep(settle_delay)
    if not _serial_connected():
        return
    with _sync_lock:
        if not _serial_connected():
            return
        try:
            serial_bridge.sync_time()
            serial_bridge.send_catalogue(enabled_profiles, str(state.get("active_profile_id") or ""), ICONS_BITMAPS)
            active_p = state.get("active_profile")
            if active_p:
                serial_bridge.send_active_profile(active_p, ICONS_BITMAPS)
            saved_brightness = int((user_settings.get("custom_halo") or {}).get("brightness", 100))
            serial_bridge.send_json({"type": "set_brightness", "brightness": max(0, min(100, saved_brightness))})
            serial_bridge.sync_time()
            state["_hw_synced"] = True
            _last_time_keepalive_at = time.monotonic()
        except Exception as e:
            print(f"Error during full hardware sync: {e}")


def _post_connect_sync_worker(port_name: str):
    _push_full_hardware_sync(settle_delay=0.35)
    time.sleep(1.4)
    if _serial_connected() and serial_bridge.connected_port == port_name:
        serial_bridge.sync_time()


def on_serial_connect(port_name: str):
    global _last_connected_port, _auto_connect_paused
    _last_connected_port = port_name
    _auto_connect_paused = False
    state["device_connected"] = True
    state["com_port"] = port_name
    state["_hw_synced"] = False
    safe_broadcast({
        "event": "hardware_connected",
        "connected_port": port_name,
        "available_ports": serial_bridge.get_available_ports(),
        "state": state
    })
    threading.Thread(target=_post_connect_sync_worker, args=(port_name,), daemon=True).start()


def on_serial_disconnect(port_name: str):
    state["_hw_synced"] = False
    state["device_connected"] = False
    state["com_port"] = None
    safe_broadcast({
        "event": "hardware_disconnected",
        "port": port_name,
        "connected_port": None,
        "available_ports": serial_bridge.get_available_ports(),
        "state": state
    })


def _hardware_monitor_loop():
    global _last_time_keepalive_at
    prev_port_names = set()
    cooldown_until = {}

    while not _hw_monitor_stop.wait(1.2):
        try:
            if firmware_flasher.is_flashing:
                continue

            if _serial_connected():
                now = time.monotonic()
                if (now - _last_time_keepalive_at) >= 60.0:
                    if serial_bridge.sync_time():
                        _last_time_keepalive_at = now
                if serial_bridge.connected_port:
                    prev_port_names.add(serial_bridge.connected_port)
                continue

            if _auto_connect_paused:
                continue

            ports = serial_bridge.get_available_ports()
            current_port_names = {p["port"] for p in ports if p.get("port")}

            for stale_port in list(cooldown_until.keys()):
                if stale_port not in current_port_names:
                    del cooldown_until[stale_port]

            candidate = None
            if _last_connected_port and _last_connected_port in current_port_names:
                matched = next((p for p in ports if p.get("port") == _last_connected_port), None)
                if matched and (not matched.get("is_bluetooth") or matched.get("is_target")):
                    candidate = _last_connected_port

            if not candidate:
                for p in ports:
                    if p.get("is_target") and not p.get("is_bluetooth"):
                        candidate = p.get("port")
                        break

            if not candidate:
                for p in ports:
                    if p.get("is_target") and p.get("is_bluetooth"):
                        candidate = p.get("port")
                        break

            now = time.monotonic()
            if candidate and cooldown_until.get(candidate, 0.0) <= now:
                if candidate not in prev_port_names:
                    if _hw_monitor_stop.wait(0.6):
                        break
                    if firmware_flasher.is_flashing or _serial_connected():
                        continue
                if not serial_bridge.connect(candidate):
                    cooldown_until[candidate] = time.monotonic() + 5.0

            prev_port_names = current_port_names
        except Exception as e:
            print(f"Hardware monitor error: {e}")


def _activate_profile_obj(p: dict, push_serial: bool = True):
    norm_p = _normalize_profile(p)
    state["active_profile_id"] = norm_p["id"]
    state["active_profile"] = norm_p
    state["macro_slot_index"] = 0
    if push_serial and _serial_connected():
        serial_bridge.send_active_profile(norm_p, ICONS_BITMAPS)
    safe_broadcast({
        "event": "profile_changed",
        "profile": norm_p
    })


def on_serial_message(data: dict):
    msg_type = data.get("type", "")

    if msg_type == "mode_change":
        state["mode"] = "work"
    elif msg_type == "macro_trigger":
        if "slot" in data:
            try:
                state["macro_slot_index"] = int(data["slot"])
            except (TypeError, ValueError):
                pass
    elif msg_type == "heartbeat":
        uptime_ms = data.get("uptime_ms", data.get("uptime", None))
        time_synced = data.get("time_synced", None)
        fresh_boot = (uptime_ms is None) or (isinstance(uptime_ms, (int, float)) and uptime_ms < 5000) or (time_synced is False)
        if not state.get("_hw_synced") or fresh_boot:
            threading_sync = getattr(on_serial_message, "_sync_thread", None)
            if threading_sync is None or not threading_sync.is_alive():
                t = threading.Thread(target=_push_full_hardware_sync, daemon=True)
                on_serial_message._sync_thread = t
                t.start()
    elif msg_type == "profile_selected":
        target_p = None
        raw_name = str(data.get("name", "")).strip().lower()
        if raw_name and enabled_profiles:
            target_p = next(
                (p for p in enabled_profiles if str(p.get("name", "")).strip().lower() == raw_name),
                None
            )
        if target_p is None:
            try:
                p_idx = int(data.get("index", 0))
            except (TypeError, ValueError):
                p_idx = 0
            source_list = enabled_profiles if enabled_profiles else profiles_data.get("profiles", [])
            if 0 <= p_idx < len(source_list):
                target_p = source_list[p_idx]
        if target_p is not None:
            _activate_profile_obj(target_p, push_serial=True)

    safe_broadcast({
        "event": "hardware_event",
        "data": data
    })

# Instantiate Services
serial_bridge = SerialBridge(on_serial_message, on_serial_disconnect, on_serial_connect)
firmware_flasher = FirmwareFlasher(DATA_DIR, ROOT_DIR, serial_bridge, safe_broadcast)

app = FastAPI(title="Essential Studio Desktop API", version="2.4.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    global main_loop, _hw_monitor_thread
    main_loop = asyncio.get_running_loop()
    _hw_monitor_stop.clear()
    if _hw_monitor_thread is None or not _hw_monitor_thread.is_alive():
        _hw_monitor_thread = threading.Thread(target=_hardware_monitor_loop, daemon=True)
        _hw_monitor_thread.start()

@app.on_event("shutdown")
def shutdown_event():
    _hw_monitor_stop.set()
    serial_bridge.disconnect()

# ==========================================
# REST API Endpoints
# ==========================================
@app.get("/api/status")
def get_system_status():
    return {
        "status": "online",
        "state": state,
        "audio_peak": 0.0,
        "bass_pulse": 0.0,
        "is_silent": True,
        "connected_port": serial_bridge.connected_port,
        "available_ports": serial_bridge.get_available_ports()
    }

@app.get("/api/profiles")
def get_profiles():
    return profiles_data

@app.get("/api/profiles/defaults")
def get_default_profiles():
    return factory_profiles_data

class MacroSlotUpdate(BaseModel):
    name: str
    shortcut: str
    icon: str
    type: str = "shortcut"
    color: str = "#00ead0"
    desc: str = ""

@app.post("/api/profiles/{profile_id}/slots/{slot_id}")
def update_profile_slot(profile_id: str, slot_id: int, slot: MacroSlotUpdate):
    for p in profiles_data["profiles"]:
        if p["id"] == profile_id:
            while len(p.get("slots", [])) < slot_id:
                p["slots"].append({
                    "slot": len(p["slots"]) + 1,
                    "name": f"Slot {len(p['slots']) + 1}",
                    "shortcut": "",
                    "icon": "zap.svg",
                    "type": "shortcut",
                    "color": p.get("color", "#00ead0"),
                    "desc": ""
                })
            idx = slot_id - 1
            p["slots"][idx] = {
                "slot": slot_id,
                "name": slot.name,
                "shortcut": slot.shortcut,
                "icon": slot.icon,
                "type": slot.type,
                "color": slot.color,
                "desc": slot.desc
            }
            save_profiles(profiles_data)
            if state["active_profile_id"] == profile_id:
                state["active_profile"] = p
                if _serial_connected():
                    serial_bridge.send_active_profile(p, ICONS_BITMAPS)
            safe_broadcast({
                "event": "slot_updated",
                "profile_id": profile_id,
                "slot_id": slot_id,
                "slot": p["slots"][idx]
            })
            return {"status": "ok", "slot": p["slots"][idx]}
    raise HTTPException(status_code=404, detail="Profile not found")

class ProfileMetadataUpdate(BaseModel):
    name: Optional[str] = None
    icon: Optional[str] = None
    color: Optional[str] = None
    desc: Optional[str] = None

@app.post("/api/profiles/{profile_id}/meta")
def update_profile_metadata(profile_id: str, meta: ProfileMetadataUpdate):
    for p in profiles_data["profiles"]:
        if p["id"] == profile_id:
            if meta.name is not None: p["name"] = meta.name
            if meta.icon is not None: p["icon"] = meta.icon
            if meta.color is not None: p["color"] = meta.color
            if meta.desc is not None: p["desc"] = meta.desc
            save_profiles(profiles_data)
            if state["active_profile_id"] == profile_id:
                state["active_profile"] = p
                if _serial_connected():
                    serial_bridge.send_active_profile(p, ICONS_BITMAPS)
            safe_broadcast({
                "event": "profile_updated",
                "profile": p
            })
            return {"status": "ok", "profile": p}
    raise HTTPException(status_code=404, detail="Profile not found")

class CreateProfileRequest(BaseModel):
    id: str
    name: str
    icon: str = "briefcase.svg"
    color: str = "#00ead0"
    desc: str = ""

@app.post("/api/profiles/create")
def create_profile(req: CreateProfileRequest):
    for p in profiles_data["profiles"]:
        if p["id"] == req.id:
            raise HTTPException(status_code=400, detail="Profile ID already exists")

    new_p = {
        "id": req.id,
        "name": req.name,
        "icon": req.icon,
        "color": req.color,
        "desc": req.desc,
        "slots": [
            {
                "slot": i + 1,
                "name": f"Aktion {i + 1}" if i < 15 else "Home",
                "shortcut": "" if i < 15 else "State 1",
                "icon": "zap.svg" if i < 15 else "home.svg",
                "type": "shortcut",
                "color": req.color if i < 15 else "#ef4444",
                "desc": ""
            } for i in range(16)
        ]
    }
    profiles_data["profiles"].append(new_p)
    profiles_data["total"] = len(profiles_data["profiles"])
    save_profiles(profiles_data)
    safe_broadcast({
        "event": "profile_created",
        "profile": new_p
    })
    return {"status": "created", "profile": new_p}

@app.delete("/api/profiles/{profile_id}")
def delete_profile(profile_id: str):
    if len(profiles_data["profiles"]) <= 1:
        raise HTTPException(status_code=400, detail="Cannot delete last profile")

    found_idx = -1
    for i, p in enumerate(profiles_data["profiles"]):
        if p["id"] == profile_id:
            found_idx = i
            break
    if found_idx == -1:
        raise HTTPException(status_code=404, detail="Profile not found")

    deleted = profiles_data["profiles"].pop(found_idx)
    profiles_data["total"] = len(profiles_data["profiles"])
    save_profiles(profiles_data)

    if state["active_profile_id"] == profile_id:
        new_active = profiles_data["profiles"][0]
        set_active_profile(new_active["id"])

    safe_broadcast({
        "event": "profile_deleted",
        "profile_id": profile_id
    })
    return {"status": "deleted", "profile_id": profile_id}

@app.post("/api/profiles/{profile_id}/active")
def set_active_profile(profile_id: str):
    p = _find_profile_by_id_or_name(profile_id, search_catalog=True)
    if p is not None:
        _activate_profile_obj(p, push_serial=True)
        return {"status": "ok", "active_profile": state["active_profile"]}
    raise HTTPException(status_code=404, detail="Profile not found")

def save_profiles(data: dict):
    with open(PROFILES_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

def save_settings(data: dict):
    with open(SETTINGS_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

class CustomHaloSettings(BaseModel):
    color1: str
    color2: str
    speed: int
    brightness: int
    style: str

class BrightnessSettings(BaseModel):
    brightness: int

@app.post("/api/settings/brightness")
def update_brightness_settings(req: BrightnessSettings):
    pct = max(0, min(100, int(req.brightness)))
    halo_cfg = user_settings.get("custom_halo") or {}
    halo_cfg["brightness"] = pct
    user_settings["custom_halo"] = halo_cfg
    save_settings(user_settings)
    if serial_bridge:
        serial_bridge.send_json({"type": "set_brightness", "brightness": pct})
    safe_broadcast({
        "event": "halo_color_changed",
        "halo": user_settings["custom_halo"]
    })
    return {"status": "saved", "brightness": pct}

@app.post("/api/settings/halo")
def update_halo_settings(halo: CustomHaloSettings):
    user_settings["custom_halo"] = halo.dict()
    save_settings(user_settings)
    if serial_bridge:
        serial_bridge.send_json({
            "type": "set_brightness",
            "brightness": max(0, min(100, int(halo.brightness)))
        })
    safe_broadcast({
        "event": "halo_color_changed",
        "halo": user_settings["custom_halo"]
    })
    return {"status": "saved", "halo": user_settings["custom_halo"]}

@app.get("/api/icons")
def get_icons():
    if os.path.exists(ICONS_LIST_FILE):
        with open(ICONS_LIST_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    return icons_catalog_data

class MacroTriggerRequest(BaseModel):
    profile_id: str
    slot_id: int
    action: str = ""

@app.post("/api/macros/trigger")
def trigger_macro(req: MacroTriggerRequest):
    act = req.action.strip().lower()
    if not act:
        for p in profiles_data["profiles"]:
            if p["id"] == req.profile_id and len(p.get("slots", [])) >= req.slot_id:
                act = p["slots"][req.slot_id - 1].get("action", "").strip().lower()
                break
    
    if act and act != "home":
        try:
            from desktop.services.serial_bridge import simulate_hotkey
            simulate_hotkey(act)
            return {"status": "executed", "action": act}
        except Exception as e:
            return {"status": "error", "error": str(e)}
    return {"status": "noop"}

class ModeRequest(BaseModel):
    mode: str = "work"

@app.post("/api/mode")
def set_operating_mode(req: ModeRequest):
    mode = "work"
    state["mode"] = mode
    state["current_state_name"] = "HOME"
    if serial_bridge:
        serial_bridge.send_mode(mode)
    safe_broadcast({
        "event": "mode_changed",
        "mode": mode,
        "state": state
    })
    return {"mode": mode, "state": state}

class ConnectPortRequest(BaseModel):
    port: str

@app.get("/api/ports")
def get_ports():
    return {
        "available_ports": serial_bridge.get_available_ports(),
        "connected_port": serial_bridge.connected_port,
        "device_connected": state.get("device_connected", False)
    }

@app.post("/api/ports/connect")
def connect_port(req: ConnectPortRequest):
    global _auto_connect_paused
    _auto_connect_paused = False
    state["_hw_synced"] = False
    success = serial_bridge.connect(req.port)
    state["device_connected"] = success
    state["com_port"] = req.port if success else None
    return {"success": success, "port": req.port, "connected_port": serial_bridge.connected_port}

@app.post("/api/ports/disconnect")
def disconnect_port():
    global _auto_connect_paused
    _auto_connect_paused = True
    state["_hw_synced"] = False
    serial_bridge.disconnect()
    state["device_connected"] = False
    state["com_port"] = None
    safe_broadcast({
        "event": "hardware_disconnected",
        "port": None,
        "connected_port": None,
        "available_ports": serial_bridge.get_available_ports(),
        "state": state
    })
    return {"success": True}

# ==========================================
# Hardware Profile Catalogue & Live Macro Sync
# ==========================================
class SyncProfilesRequest(BaseModel):
    profiles: List[dict]
    active_profile_id: Optional[Any] = None

@app.post("/api/hardware/sync-profiles")
def sync_profiles_to_hardware(req: SyncProfilesRequest):
    global enabled_profiles
    normalized = [_normalize_profile(p) for p in req.profiles if isinstance(p, dict)]
    if normalized:
        enabled_profiles = normalized
        save_enabled_profiles()

        req_id = req.active_profile_id or state.get("active_profile_id")
        active_p = _find_profile_by_id_or_name(req_id, search_catalog=False) or enabled_profiles[0]
        state["active_profile"] = active_p
        state["active_profile_id"] = active_p["id"]

        if _serial_connected():
            _push_full_hardware_sync()

    return {
        "status": "ok",
        "count": len(enabled_profiles),
        "active_profile_id": state.get("active_profile_id")
    }

class LiveMacroRequest(BaseModel):
    slot: int
    name: str = ""
    bitmap: str = ""
    color: Optional[Any] = None
    icon: Optional[str] = None

@app.post("/api/hardware/live-macro")
def send_live_macro_endpoint(req: LiveMacroRequest):
    bitmap_hex = (req.bitmap or "").strip()
    if len(bitmap_hex) != 144 and req.icon:
        bitmap_hex = _get_icon_hex(req.icon)
    rgb = _parse_rgb_color(req.color)
    sent = False
    if _serial_connected():
        sent = serial_bridge.send_live_macro(req.slot, req.name, bitmap_hex, rgb)
    return {"status": "ok", "sent": sent, "slot": req.slot}

# ==========================================
# Firmware Flashing & Bootloader Control
# ==========================================
class FlashFirmwareRequest(BaseModel):
    port: Optional[str] = None
    compile_first: bool = False
    chip: Optional[str] = "esp32s2"
    baud: Optional[str] = "921600"
    display_type: Optional[str] = "auto"

@app.get("/api/firmware/info")
def get_firmware_info_endpoint():
    info = firmware_flasher.get_firmware_info()
    info["is_flashing"] = firmware_flasher.is_flashing
    info["connected_port"] = serial_bridge.connected_port
    info["available_ports"] = serial_bridge.get_available_ports()
    return info

@app.post("/api/firmware/flash")
def flash_firmware_endpoint(req: FlashFirmwareRequest):
    port = req.port or serial_bridge.connected_port
    chip = req.chip or "esp32s2"
    baud = req.baud or "921600"
    display_type = req.display_type or "auto"
    res = firmware_flasher.start_flash(port, req.compile_first, chip=chip, baud=baud, display_type=display_type)
    return res

@app.post("/api/firmware/reboot-bootloader")
def reboot_bootloader_endpoint(req: FlashFirmwareRequest):
    target_port = req.port or serial_bridge.connected_port
    if not target_port:
        raise HTTPException(status_code=400, detail="No COM port selected")
    ok = firmware_flasher.trigger_software_bootloader(target_port, chip=req.chip or "esp32s2")
    return {"success": ok, "port": target_port}

# ==========================================
# Pixelarticons & Bitmap Converter
# ==========================================
class ConvertIconRequest(BaseModel):
    name: str

@app.post("/api/icons/convert")
def convert_icon_endpoint(req: ConvertIconRequest):
    bytes_res = icon_converter.svg_to_bitmap_bytes(req.name)
    if not bytes_res:
        raise HTTPException(status_code=404, detail=f"Icon '{req.name}' not found")
    c_code = icon_converter.generate_c_array(req.name, bytes_res)
    return {
        "success": True,
        "name": req.name,
        "width": 24,
        "height": 24,
        "bytes_count": len(bytes_res),
        "bytes": bytes_res,
        "c_code": c_code
    }

# ==========================================
# Simulator Hardware Actions (Digital Twin)
# ==========================================
class SimulatorActionRequest(BaseModel):
    action: str

@app.post("/api/simulator/action")
async def simulator_action(req: SimulatorActionRequest):
    act = req.action
    cur_state = state["current_state_name"]

    if act == "hold":
        state["current_state_name"] = "MACRO_MENU" if cur_state == "HOME" else "HOME"
        state["mode"] = "work"
        if serial_bridge:
            serial_bridge.send_mode("work")
    elif cur_state == "BOOT":
        if act in ["single_click", "double_click"]:
            state["current_state_name"] = "HOME"
    elif cur_state == "HOME":
        if act == "single_click":
            state["current_state_name"] = "MACRO_MENU"
            state["macro_slot_index"] = 0
        elif act == "double_click":
            state["current_state_name"] = "VOLUME_MODE"
    elif cur_state == "MACRO_MENU":
        if act == "rotate_cw":
            state["macro_slot_index"] = (state["macro_slot_index"] + 1) % 16
        elif act == "rotate_ccw":
            state["macro_slot_index"] = (state["macro_slot_index"] - 1 + 16) % 16
        elif act == "single_click":
            if state["macro_slot_index"] == 15:
                state["current_state_name"] = "HOME"
        elif act == "double_click":
            # Direct Profile Switch in Macro Menu
            p_list = enabled_profiles if enabled_profiles else profiles_data["profiles"]
            if p_list:
                curr_id = state["active_profile_id"]
                curr_idx = next((i for i, p in enumerate(p_list) if p.get("id") == curr_id), 0)
                next_p = p_list[(curr_idx + 1) % len(p_list)]
                set_active_profile(next_p["id"])

    await broadcast_ws({
        "event": "simulator_updated",
        "state": state
    })
    return {"status": "ok", "state": state}

# WebSocket Endpoint
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    global main_loop
    main_loop = asyncio.get_running_loop()
    await websocket.accept()
    active_websockets.append(websocket)
    try:
        await websocket.send_json({
            "event": "init",
            "state": state,
            "connected_port": serial_bridge.connected_port,
            "available_ports": serial_bridge.get_available_ports()
        })
        while True:
            raw_msg = await websocket.receive_text()
            try:
                msg = json.loads(raw_msg)
            except Exception:
                continue
            if not isinstance(msg, dict):
                continue
            m_type = msg.get("type", "")
            if m_type == "profile_change":
                target_id = msg.get("profile_id") or msg.get("profile")
                target_p = _find_profile_by_id_or_name(target_id, search_catalog=True)
                if target_p is not None:
                    _activate_profile_obj(target_p, push_serial=True)
            elif m_type == "sync_profiles" and isinstance(msg.get("profiles"), list):
                sync_profiles_to_hardware(SyncProfilesRequest(
                    profiles=msg.get("profiles", []),
                    active_profile_id=msg.get("active_profile_id")
                ))
    except WebSocketDisconnect:
        if websocket in active_websockets:
            active_websockets.remove(websocket)

# Mount Static Files (Frontend)
os.makedirs(STATIC_DIR, exist_ok=True)
app.mount("/", StaticFiles(directory=STATIC_DIR, html=True), name="static")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
