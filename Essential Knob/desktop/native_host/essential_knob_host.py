"""
Chrome / Opera Native Messaging Host for Essential Knob Studio.
Checks whether http://127.0.0.1:8000/api/status is reachable; if not, launches
desktop/app.py silently in an independent background process via .venv pythonw.exe
(using WMI Win32_Process.Create so the process escapes the browser's Job Object)
and waits until the API responds before returning control to the extension.
"""

import datetime
import json
import os
import struct
import subprocess
import sys
import time
import urllib.request

if sys.platform == "win32":
    import msvcrt
    try:
        msvcrt.setmode(sys.stdin.fileno(), os.O_BINARY)
        msvcrt.setmode(sys.stdout.fileno(), os.O_BINARY)
    except Exception:
        pass

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DESKTOP_DIR = os.path.dirname(SCRIPT_DIR)
ROOT_DIR = os.path.dirname(DESKTOP_DIR)
APP_PY = os.path.join(DESKTOP_DIR, "app.py")
DATA_DIR = os.path.join(DESKTOP_DIR, "data")
LOG_FILE = os.path.join(DATA_DIR, "backend.log")
HOST_LOG_FILE = os.path.join(DATA_DIR, "native_host.log")
STATUS_URL = "http://127.0.0.1:8000/api/status"


def log_host(message: str):
    try:
        os.makedirs(DATA_DIR, exist_ok=True)
        ts = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S.%f")[:-3]
        with open(HOST_LOG_FILE, "a", encoding="utf-8") as fh:
            fh.write(f"[{ts}] [py] {message}\n")
    except Exception:
        pass


def read_native_message():
    raw_len = sys.stdin.buffer.read(4)
    if not raw_len or len(raw_len) < 4:
        return None
    msg_len = struct.unpack("<I", raw_len)[0]
    if msg_len == 0 or msg_len > 1024 * 1024:
        return None
    payload = sys.stdin.buffer.read(msg_len)
    return json.loads(payload.decode("utf-8"))


def send_native_message(obj: dict):
    encoded = json.dumps(obj, ensure_ascii=False).encode("utf-8")
    sys.stdout.buffer.write(struct.pack("<I", len(encoded)))
    sys.stdout.buffer.write(encoded)
    sys.stdout.buffer.flush()


def is_backend_online(timeout: float = 0.5) -> bool:
    try:
        with urllib.request.urlopen(STATUS_URL, timeout=timeout) as resp:
            return resp.status == 200
    except Exception:
        return False


def find_venv_pythonw() -> str:
    if sys.platform == "win32":
        candidates = [
            os.path.join(ROOT_DIR, ".venv", "Scripts", "pythonw.exe"),
            os.path.join(ROOT_DIR, ".venv", "Scripts", "python.exe"),
            sys.executable,
        ]
    else:
        candidates = [
            os.path.join(ROOT_DIR, ".venv", "bin", "python3"),
            os.path.join(ROOT_DIR, ".venv", "bin", "python"),
            sys.executable,
        ]
    for cand in candidates:
        if cand and os.path.isfile(cand):
            return cand
    return sys.executable


def _spawn_via_wmi(py_exe: str) -> tuple:
    import win32com.client
    wmi = win32com.client.GetObject(r"winmgmts:\\.\root\cimv2")
    startup = wmi.Get("Win32_ProcessStartup").SpawnInstance_()
    startup.ShowWindow = 0
    proc_cls = wmi.Get("Win32_Process")
    in_params = proc_cls.Methods_("Create").InParameters.SpawnInstance_()
    in_params.CommandLine = f'"{py_exe}" "{APP_PY}"'
    in_params.CurrentDirectory = ROOT_DIR
    in_params.ProcessStartupInformation = startup
    out_params = proc_cls.ExecMethod_("Create", in_params)
    return int(out_params.ReturnValue), int(out_params.ProcessId or 0)


def start_backend_detached() -> tuple:
    if is_backend_online(0.45):
        return (True, False, "already_running")

    os.makedirs(DATA_DIR, exist_ok=True)
    py_exe = find_venv_pythonw()
    spawn_method = "wmi"

    if sys.platform == "win32":
        try:
            ret, pid = _spawn_via_wmi(py_exe)
            if ret != 0:
                raise RuntimeError(f"WMI Win32_Process.Create returned {ret}")
            log_host(f"Spawned backend via WMI pid={pid}")
        except Exception as wmi_exc:
            log_host(f"WMI spawn fallback needed: {wmi_exc}")
            spawn_method = "popen"
            DETACHED_PROCESS = 0x00000008
            CREATE_NEW_PROCESS_GROUP = 0x00000200
            CREATE_BREAKAWAY_FROM_JOB = 0x01000000
            startupinfo = subprocess.STARTUPINFO()
            startupinfo.dwFlags |= subprocess.STARTF_USESHOWWINDOW
            startupinfo.wShowWindow = 0
            log_handle = open(LOG_FILE, "a", encoding="utf-8", buffering=1)
            try:
                for extra_flag in (CREATE_BREAKAWAY_FROM_JOB, 0):
                    try:
                        proc = subprocess.Popen(
                            [py_exe, APP_PY],
                            cwd=ROOT_DIR,
                            stdin=subprocess.DEVNULL,
                            stdout=log_handle,
                            stderr=log_handle,
                            creationflags=DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP | extra_flag,
                            startupinfo=startupinfo,
                            close_fds=True,
                        )
                        log_host(f"Spawned backend via Popen flags={extra_flag} pid={proc.pid}")
                        break
                    except PermissionError:
                        if extra_flag == 0:
                            raise
            except Exception as exc:
                log_handle.close()
                return (False, False, f"spawn_failed: {exc}")
            log_handle.close()
    else:
        spawn_method = "posix"
        log_handle = open(LOG_FILE, "a", encoding="utf-8", buffering=1)
        try:
            proc = subprocess.Popen(
                [py_exe, APP_PY],
                cwd=ROOT_DIR,
                stdin=subprocess.DEVNULL,
                stdout=log_handle,
                stderr=log_handle,
                start_new_session=True,
                close_fds=True,
            )
            log_host(f"Spawned backend via POSIX Popen pid={proc.pid}")
        except Exception as exc:
            log_handle.close()
            return (False, False, f"spawn_failed: {exc}")
        log_handle.close()

    # Poll until uvicorn accepts connections (up to 10s)
    deadline = time.monotonic() + 10.0
    while time.monotonic() < deadline:
        if is_backend_online(0.4):
            return (True, True, f"started:{spawn_method}")
        time.sleep(0.2)

    return (False, True, "startup_timeout_check_backend_log")


def main():
    log_host(f"Invoked argv={sys.argv}")
    msg = read_native_message()
    if msg is None:
        log_host("No stdin native message received (EOF)")
        return

    action = str(msg.get("action") or msg.get("type") or "ensure_backend").lower()
    if action in ("ensure_backend", "ping", "start"):
        ok, started, detail = start_backend_detached()
        resp = {
            "ok": ok,
            "started": started,
            "detail": detail,
            "url": "http://127.0.0.1:8000",
        }
        log_host(f"Response: {resp}")
        send_native_message(resp)
    else:
        resp = {"ok": False, "error": f"Unknown action: {action}"}
        log_host(f"Response: {resp}")
        send_native_message(resp)


if __name__ == "__main__":
    main()
