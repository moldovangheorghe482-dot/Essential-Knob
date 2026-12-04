"""
Essential Knob Firmware Flasher Service
Enables 1-click firmware flashing directly from the desktop companion app.
Zero-Touch Bootloader: Requires NO physical Boot or Reset buttons!
Supports:
1. Direct Factory Image Flash (esptool, ~10 seconds)
2. PlatformIO Source Compilation & Flash
3. 1200-Baud CDC Touch Reset + Protocol-level reboot_bootloader
4. Real-time WebSocket progress streaming (0-100%) and auto-reconnect
5. Works both when running directly via Python and inside PyInstaller frozen .exe
6. 100% Silent & Headless Execution: Absolutely NO cmd.exe / conhost windows pop up on Windows.
"""

import os
import sys
import time
import json
import re
import threading
import subprocess
import shutil
from typing import Optional, Callable, List

try:
    import serial
    import serial.tools.list_ports
    SERIAL_AVAILABLE = True
except ImportError:
    SERIAL_AVAILABLE = False


def _subprocess_hidden_kwargs() -> dict:
    """Returns subprocess kwargs that completely hide and prevent creation of console/cmd windows on Windows."""
    kwargs = {}
    if sys.platform == "win32":
        kwargs["creationflags"] = subprocess.CREATE_NO_WINDOW
        si = subprocess.STARTUPINFO()
        si.dwFlags |= subprocess.STARTF_USESHOWWINDOW
        si.wShowWindow = subprocess.SW_HIDE
        kwargs["startupinfo"] = si
    return kwargs


class FirmwareFlasher:
    def __init__(self, data_dir: str, root_dir: str, serial_bridge, broadcast_callback: Optional[Callable] = None):
        self.data_dir = data_dir
        self.root_dir = root_dir
        self.serial_bridge = serial_bridge
        self.broadcast_callback = broadcast_callback
        self.is_flashing = False
        self.lock = threading.Lock()
        self.thread: Optional[threading.Thread] = None

        # Cached detection to prevent repeated subprocess calls and window flashing
        self._cached_project_root: Optional[str] = None
        self._cached_python_cmd: Optional[List[str]] = None
        self._cached_pio_cmd: Optional[List[str]] = None
        self._cached_esptool_cmd: Optional[List[str]] = None

        # Firmware binary paths
        self.factory_bin = os.path.join(self.data_dir, "firmware", "firmware.factory.bin")
        self.pio_factory_bin = os.path.join(self.root_dir, ".pio", "build", "adafruit_qtpy_esp32s2", "firmware.factory.bin")

    def _log(self, text: str, progress: int = -1, step: str = "", status: str = "running"):
        payload = {
            "event": "flash_progress",
            "status": status,
            "log": text,
            "timestamp": time.strftime("%H:%M:%S")
        }
        if progress >= 0:
            payload["progress"] = min(100, max(0, progress))
        if step:
            payload["step"] = step

        if self.broadcast_callback:
            self.broadcast_callback(payload)

    def _find_project_root(self) -> Optional[str]:
        """Find the directory containing platformio.ini by searching upwards."""
        if self._cached_project_root and os.path.isfile(os.path.join(self._cached_project_root, "platformio.ini")):
            return self._cached_project_root

        candidates = [
            self.root_dir,
            os.getcwd(),
        ]
        if getattr(sys, 'frozen', False):
            exe_dir = os.path.dirname(sys.executable)
            candidates.extend([
                exe_dir,
                os.path.dirname(exe_dir),
                os.path.dirname(os.path.dirname(exe_dir)),
            ])
        cur = os.path.dirname(os.path.abspath(__file__))
        for _ in range(4):
            candidates.append(cur)
            cur = os.path.dirname(cur)

        for cand in candidates:
            if cand and os.path.isfile(os.path.join(cand, "platformio.ini")):
                self._cached_project_root = os.path.abspath(cand)
                return self._cached_project_root
        return None

    def _get_python_cmd(self) -> Optional[List[str]]:
        """Returns command arguments to invoke system Python interpreter (not frozen exe), completely hidden."""
        if self._cached_python_cmd is not None:
            return self._cached_python_cmd if self._cached_python_cmd else None

        hidden_kw = _subprocess_hidden_kwargs()

        # If running from normal python interpreter
        if not getattr(sys, 'frozen', False):
            try:
                res = subprocess.run([sys.executable, "-c", "import sys; print(1)"], capture_output=True, text=True, timeout=2, **hidden_kw)
                if res.returncode == 0:
                    self._cached_python_cmd = [sys.executable]
                    return self._cached_python_cmd
            except Exception:
                pass

        # Check system PATH via shutil.which first (zero subprocesses spawned!)
        for candidate_name in ["python", "py", "python3"]:
            found = shutil.which(candidate_name)
            if found:
                try:
                    res = subprocess.run([found, "-c", "import sys; print(1)"], capture_output=True, text=True, timeout=2, **hidden_kw)
                    if res.returncode == 0:
                        self._cached_python_cmd = [found]
                        return self._cached_python_cmd
                except Exception:
                    pass

        # Check standard Windows installation paths
        local_app_data = os.environ.get("LOCALAPPDATA", "")
        user_profile = os.environ.get("USERPROFILE", "")
        paths = [
            os.path.join(local_app_data, "Programs", "Python", "Python313", "python.exe"),
            os.path.join(local_app_data, "Programs", "Python", "Python312", "python.exe"),
            os.path.join(local_app_data, "Programs", "Python", "Python311", "python.exe"),
            os.path.join(local_app_data, "Programs", "Python", "Python310", "python.exe"),
            os.path.join(local_app_data, "Microsoft", "WindowsApps", "python.exe"),
            os.path.join(local_app_data, "Microsoft", "WindowsApps", "py.exe"),
            os.path.join(user_profile, ".platformio", "penv", "Scripts", "python.exe")
        ]
        for p in paths:
            if os.path.isfile(p):
                try:
                    res = subprocess.run([p, "-c", "import sys; print(1)"], capture_output=True, text=True, timeout=2, **hidden_kw)
                    if res.returncode == 0:
                        self._cached_python_cmd = [p]
                        return self._cached_python_cmd
                except Exception:
                    continue

        self._cached_python_cmd = []
        return None

    def _get_platformio_cmd(self) -> Optional[List[str]]:
        """Finds command to execute platformio CLI, completely hidden without CMD window."""
        if self._cached_pio_cmd is not None:
            return self._cached_pio_cmd if self._cached_pio_cmd else None

        hidden_kw = _subprocess_hidden_kwargs()

        # 1. Check CLI in PATH first (instant via shutil.which)
        for cli in ["pio", "platformio"]:
            found = shutil.which(cli)
            if found:
                try:
                    res = subprocess.run([found, "--version"], capture_output=True, text=True, timeout=3, **hidden_kw)
                    if res.returncode == 0:
                        self._cached_pio_cmd = [found]
                        return self._cached_pio_cmd
                except Exception:
                    pass

        # 2. Check via python -m platformio
        py_cmd = self._get_python_cmd()
        if py_cmd:
            try:
                res = subprocess.run(py_cmd + ["-m", "platformio", "--version"], capture_output=True, text=True, timeout=3, **hidden_kw)
                if res.returncode == 0:
                    self._cached_pio_cmd = py_cmd + ["-m", "platformio"]
                    return self._cached_pio_cmd
            except Exception:
                pass

        # 3. Check PlatformIO virtualenv
        home = os.path.expanduser("~")
        pio_penv = os.path.join(home, ".platformio", "penv", "Scripts", "platformio.exe")
        if os.path.isfile(pio_penv):
            try:
                res = subprocess.run([pio_penv, "--version"], capture_output=True, text=True, timeout=3, **hidden_kw)
                if res.returncode == 0:
                    self._cached_pio_cmd = [pio_penv]
                    return self._cached_pio_cmd
            except Exception:
                pass

        self._cached_pio_cmd = []
        return None

    def _get_esptool_cmd(self) -> Optional[List[str]]:
        """Finds command to execute esptool via subprocess, completely hidden without CMD window."""
        if self._cached_esptool_cmd is not None:
            return self._cached_esptool_cmd if self._cached_esptool_cmd else None

        hidden_kw = _subprocess_hidden_kwargs()

        for cli in ["esptool.py", "esptool"]:
            found = shutil.which(cli)
            if found:
                try:
                    res = subprocess.run([found, "version"], capture_output=True, text=True, timeout=3, **hidden_kw)
                    if res.returncode == 0:
                        self._cached_esptool_cmd = [found]
                        return self._cached_esptool_cmd
                except Exception:
                    pass

        py_cmd = self._get_python_cmd()
        if py_cmd:
            try:
                res = subprocess.run(py_cmd + ["-m", "esptool", "version"], capture_output=True, text=True, timeout=3, **hidden_kw)
                if res.returncode == 0:
                    self._cached_esptool_cmd = py_cmd + ["-m", "esptool"]
                    return self._cached_esptool_cmd
            except Exception:
                pass

        # Fallback: PlatformIO's bundled penv & tool-esptoolpy
        pio_py = os.path.expanduser(os.path.join("~", ".platformio", "penv", "Scripts", "python.exe")) if sys.platform == "win32" else os.path.expanduser(os.path.join("~", ".platformio", "penv", "bin", "python"))
        pio_esptool = os.path.expanduser(os.path.join("~", ".platformio", "packages", "tool-esptoolpy", "esptool.py"))
        if os.path.isfile(pio_py):
            for candidate_args in (
                [pio_py, "-m", "esptool"],
                [pio_py, pio_esptool] if os.path.isfile(pio_esptool) else None,
            ):
                if not candidate_args:
                    continue
                try:
                    res = subprocess.run(candidate_args + ["version"], capture_output=True, text=True, timeout=3, **hidden_kw)
                    if res.returncode == 0:
                        self._cached_esptool_cmd = candidate_args
                        return self._cached_esptool_cmd
                except Exception:
                    pass

        self._cached_esptool_cmd = []
        return None

    @staticmethod
    def _resolve_target(chip: Optional[str]) -> tuple:
        """Maps a chip/board identifier to (esptool_chip, pio_env, display_name)."""
        c = (chip or "esp32s2").strip().lower()
        if c in ("esp32", "esp32dev", "wroom", "esp32-wroom"):
            return ("esp32", "esp32dev", "Standard ESP32 (esp32dev)")
        if c in ("esp32s3", "esp32-s3", "esp32s3_ble", "adafruit_qtpy_esp32s3"):
            return ("esp32s3", "esp32s3", "ESP32-S3 (USB + BLE)")
        if c in ("esp32s2", "qtpy", "adafruit_qtpy_esp32s2"):
            return ("esp32s2", "adafruit_qtpy_esp32s2", "Adafruit QT Py ESP32-S2")
        if c == "auto":
            return ("auto", "adafruit_qtpy_esp32s2", "Auto-Detect")
        return (c, "adafruit_qtpy_esp32s2", c.upper())

    @staticmethod
    def _resolve_display(display_type: Optional[str], pio_env: str) -> tuple:
        """Maps a display_type string to (display_key, display_id, is_default_for_env)."""
        default_key, default_id = ("sh1106", 3) if pio_env == "esp32dev" else ("ssd1306", 1)
        d = (display_type or "auto").strip().lower()
        if d in ("", "auto", "default"):
            return (default_key, default_id, True)
        if d in ("ssd1306", "0.96", "oled_096", "1"):
            return ("ssd1306", 1, pio_env in ("adafruit_qtpy_esp32s2", "esp32s3"))
        if d in ("gc9a01a", "tft", "1.28", "round", "2"):
            return ("gc9a01a", 2, False)
        if d in ("sh1106", "1.3", "oled_13", "3"):
            return ("sh1106", 3, pio_env == "esp32dev")
        return (default_key, default_id, True)

    def _find_factory_binary(self, pio_env: str = "adafruit_qtpy_esp32s2", display_key: Optional[str] = None) -> Optional[str]:
        """Find the pre-compiled firmware.factory.bin across multiple search paths."""
        candidates = []
        project_root = self._find_project_root()
        cur_dir = os.path.dirname(os.path.abspath(__file__))

        if display_key:
            # Strict lookup for display-specific binary (never fall back to default env binary)
            if self.data_dir:
                candidates.append(os.path.join(self.data_dir, "firmware", f"{pio_env}_{display_key}", "firmware.factory.bin"))
            if project_root:
                candidates.append(os.path.join(project_root, "desktop", "data", "firmware", f"{pio_env}_{display_key}", "firmware.factory.bin"))
            if getattr(sys, 'frozen', False):
                exe_dir = os.path.dirname(sys.executable)
                candidates.append(os.path.join(exe_dir, "_internal", "desktop", "data", "firmware", f"{pio_env}_{display_key}", "firmware.factory.bin"))
                candidates.append(os.path.join(exe_dir, "_internal", "data", "firmware", f"{pio_env}_{display_key}", "firmware.factory.bin"))
                candidates.append(os.path.join(exe_dir, "desktop", "data", "firmware", f"{pio_env}_{display_key}", "firmware.factory.bin"))
                candidates.append(os.path.join(exe_dir, "data", "firmware", f"{pio_env}_{display_key}", "firmware.factory.bin"))
            candidates.append(os.path.join(cur_dir, "..", "data", "firmware", f"{pio_env}_{display_key}", "firmware.factory.bin"))
            candidates.append(os.path.join(cur_dir, "..", "..", "desktop", "data", "firmware", f"{pio_env}_{display_key}", "firmware.factory.bin"))

            for path in candidates:
                norm_path = os.path.normpath(os.path.abspath(path))
                if os.path.isfile(norm_path) and os.path.getsize(norm_path) > 10000:
                    return norm_path
            return None

        if self.data_dir:
            candidates.append(os.path.join(self.data_dir, "firmware", pio_env, "firmware.factory.bin"))
            if pio_env == "adafruit_qtpy_esp32s2":
                candidates.append(os.path.join(self.data_dir, "firmware", "firmware.factory.bin"))
                candidates.append(os.path.join(self.data_dir, "firmware.factory.bin"))

        if project_root:
            candidates.append(os.path.join(project_root, "desktop", "data", "firmware", pio_env, "firmware.factory.bin"))
            if pio_env == "adafruit_qtpy_esp32s2":
                candidates.append(os.path.join(project_root, "desktop", "data", "firmware", "firmware.factory.bin"))
            candidates.append(os.path.join(project_root, ".pio", "build", pio_env, "firmware.factory.bin"))

        if getattr(sys, 'frozen', False):
            exe_dir = os.path.dirname(sys.executable)
            candidates.append(os.path.join(exe_dir, "_internal", "desktop", "data", "firmware", pio_env, "firmware.factory.bin"))
            candidates.append(os.path.join(exe_dir, "_internal", "data", "firmware", pio_env, "firmware.factory.bin"))
            candidates.append(os.path.join(exe_dir, "desktop", "data", "firmware", pio_env, "firmware.factory.bin"))
            candidates.append(os.path.join(exe_dir, "data", "firmware", pio_env, "firmware.factory.bin"))
            if pio_env == "adafruit_qtpy_esp32s2":
                candidates.append(os.path.join(exe_dir, "_internal", "desktop", "data", "firmware", "firmware.factory.bin"))
                candidates.append(os.path.join(exe_dir, "_internal", "data", "firmware", "firmware.factory.bin"))
                candidates.append(os.path.join(exe_dir, "desktop", "data", "firmware", "firmware.factory.bin"))
                candidates.append(os.path.join(exe_dir, "data", "firmware", "firmware.factory.bin"))

        candidates.append(os.path.join(cur_dir, "..", "data", "firmware", pio_env, "firmware.factory.bin"))
        candidates.append(os.path.join(cur_dir, "..", "..", "desktop", "data", "firmware", pio_env, "firmware.factory.bin"))
        if pio_env == "adafruit_qtpy_esp32s2":
            candidates.append(os.path.join(cur_dir, "..", "data", "firmware", "firmware.factory.bin"))
            candidates.append(os.path.join(cur_dir, "..", "..", "desktop", "data", "firmware", "firmware.factory.bin"))

        for path in candidates:
            norm_path = os.path.normpath(os.path.abspath(path))
            if os.path.isfile(norm_path) and os.path.getsize(norm_path) > 10000:
                return norm_path
        return None

    def _find_compiled_binary(self, project_root: Optional[str] = None, pio_env: str = "adafruit_qtpy_esp32s2") -> Optional[str]:
        """Find the compiled firmware.factory.bin in .pio build directory."""
        if not project_root:
            project_root = self._find_project_root()
        if not project_root:
            return None
        candidate = os.path.join(project_root, ".pio", "build", pio_env, "firmware.factory.bin")
        if os.path.isfile(candidate) and os.path.getsize(candidate) > 10000:
            return os.path.normpath(os.path.abspath(candidate))
        return None

    def _run_esptool_flash(self, port: str, baud: str, binary_path: str, progress_regex, chip: str = "auto") -> bool:
        """Executes esptool write-flash via subprocess or in-process fallback completely hidden without console window."""
        esptool_cmd_prefix = self._get_esptool_cmd()
        args = [
            "--chip", chip if chip and chip != "auto" else "auto",
            "--port", port,
            "--baud", baud,
            "--before", "default-reset",
            "--after", "hard-reset",
            "write-flash",
            "-z",
            "0x0",
            binary_path
        ]

        if esptool_cmd_prefix:
            cmd = esptool_cmd_prefix + args
            self._log(f"Executing: {' '.join(cmd)}")
            proc = subprocess.Popen(
                cmd,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                bufsize=1,
                **_subprocess_hidden_kwargs()
            )
            for line in proc.stdout:
                line_str = line.strip()
                if not line_str:
                    continue
                m = progress_regex.search(line_str)
                if m:
                    pct = int(m.group(1))
                    overall_pct = 40 + int(pct * 0.55)
                    self._log(f"[ESPTOOL] {line_str}", overall_pct, f"Schreiben ({pct}%)")
                else:
                    self._log(f"[ESPTOOL] {line_str}")
            proc.wait()
            return proc.returncode == 0
        else:
            # In-process esptool fallback
            self._log("Verwende eingebettetes esptool-Modul...", 35)
            try:
                import esptool
                class StreamLogger:
                    def __init__(sl, log_fn):
                        sl.log_fn = log_fn
                        sl.buf = ""
                    def write(sl, text):
                        sl.buf += text
                        while "\n" in sl.buf or "\r" in sl.buf:
                            i1 = sl.buf.find("\n")
                            i2 = sl.buf.find("\r")
                            idx = min(i1, i2) if (i1 != -1 and i2 != -1) else (i1 if i1 != -1 else i2)
                            raw = sl.buf[:idx].strip()
                            sl.buf = sl.buf[idx + 1:]
                            if raw:
                                m = progress_regex.search(raw)
                                if m:
                                    pct = int(m.group(1))
                                    overall_pct = 40 + int(pct * 0.55)
                                    sl.log_fn(f"[ESPTOOL] {raw}", overall_pct, f"Schreiben ({pct}%)")
                                else:
                                    sl.log_fn(f"[ESPTOOL] {raw}")
                    def flush(sl):
                        raw = sl.buf.strip()
                        if raw:
                            sl.log_fn(f"[ESPTOOL] {raw}")
                        sl.buf = ""

                old_stdout = sys.stdout
                old_stderr = sys.stderr
                logger = StreamLogger(self._log)
                sys.stdout = logger
                sys.stderr = logger
                try:
                    esptool.main(args)
                    return True
                except SystemExit as se:
                    return se.code == 0 or se.code is None
                except Exception as e:
                    self._log(f"[ESPTOOL ERROR] {e}")
                    return False
                finally:
                    sys.stdout = old_stdout
                    sys.stderr = old_stderr
            except Exception as ex:
                self._log(f"[ESPTOOL ERROR] Unable to run esptool: {ex}")
                return False

    def get_firmware_info(self) -> dict:
        """Returns details about embedded and compiled firmware availability (cached and non-intrusive)."""
        factory_path = self._find_factory_binary("adafruit_qtpy_esp32s2")
        factory_exists = factory_path is not None and os.path.exists(factory_path)
        factory_size = os.path.getsize(factory_path) if factory_exists else 0
        factory_time = os.path.getmtime(factory_path) if factory_exists else 0

        esp32_factory_path = self._find_factory_binary("esp32dev")
        esp32_factory_exists = esp32_factory_path is not None and os.path.exists(esp32_factory_path)

        esp32s3_factory_path = self._find_factory_binary("esp32s3")
        esp32s3_factory_exists = esp32s3_factory_path is not None and os.path.exists(esp32s3_factory_path)

        project_root = self._find_project_root()
        pio_cmd = self._get_platformio_cmd()
        pio_available = pio_cmd is not None
        source_compile_available = (project_root is not None) and pio_available

        return {
            "target_mcu": "ESP32-S3 (BLE) / QT Py ESP32-S2 / Standard ESP32 (240MHz)",
            "flash_mode": "DIO 80MHz (4MB+ Flash)",
            "factory_firmware_available": factory_exists,
            "factory_firmware_size": factory_size,
            "factory_firmware_date": time.strftime("%d.%m.%Y %H:%M:%S", time.localtime(factory_time)) if factory_exists else "Nicht gefunden",
            "factory_firmware_path": factory_path or "Nicht gefunden",
            "esp32_factory_firmware_available": esp32_factory_exists,
            "esp32_factory_firmware_path": esp32_factory_path or "Nicht gefunden",
            "esp32s3_factory_firmware_available": esp32s3_factory_exists,
            "esp32s3_factory_firmware_path": esp32s3_factory_path or "Nicht gefunden",
            "supported_targets": [
                {"chip": "esp32s3", "env": "esp32s3", "name": "ESP32-S3 (USB + BLE)", "factory_available": esp32s3_factory_exists},
                {"chip": "esp32s2", "env": "adafruit_qtpy_esp32s2", "name": "Adafruit QT Py ESP32-S2", "factory_available": factory_exists},
                {"chip": "esp32", "env": "esp32dev", "name": "Standard ESP32 (esp32dev)", "factory_available": esp32_factory_exists},
            ],
            "platformio_available": pio_available,
            "source_compile_available": source_compile_available,
            "project_root": project_root or "Nicht gefunden"
        }

    def trigger_software_bootloader(self, port_name: str, chip: str = "esp32s2") -> bool:
        """
        Forces the target ESP32 into ROM Download Bootloader:
        1. Sends JSON command {"type":"reboot_bootloader"} if port is open.
        2. Closes serial connection.
        3. For native USB chips (ESP32-S2/S3), sends 1200-baud touch reset.
           Standard ESP32 uses DTR/RTS auto-reset handled directly by esptool.
        """
        self._log("Sende Software-Befehl 'reboot_bootloader' an Essential Knob...", 10, "Software-Reset")

        # 1. Send JSON command if connected
        if self.serial_bridge and self.serial_bridge.ser and self.serial_bridge.ser.is_open:
            try:
                self.serial_bridge.send_json({"type": "reboot_bootloader"})
                time.sleep(0.15)
            except Exception:
                pass

        # 2. Release port completely in serial bridge
        if self.serial_bridge:
            self.serial_bridge.disconnect()
        time.sleep(0.2)

        # 3. 1200-baud touch reset (only needed for native USB CDC chips like ESP32-S2/S3)
        if SERIAL_AVAILABLE and chip != "esp32":
            try:
                self._log(f"Executing 1200-baud touch reset on {port_name}...", 15, "1200-Baud Touch")
                with serial.Serial(port_name, 1200, timeout=0.5) as ser:
                    ser.dtr = False
                    ser.rts = True
                    time.sleep(0.1)
                time.sleep(0.3)
            except Exception as e:
                self._log(f"1200-Baud Hinweis: {e}")

        return True

    def find_bootloader_port(self, preferred_port: Optional[str] = None, chip: str = "esp32s2") -> str:
        """
        Scans for the ESP32 COM port after reset.
        For native USB (ESP32-S2/S3), looks for Espressif VID 303a or Adafruit VID 239a.
        For standard ESP32, USB-UART bridges (CP210x/CH340/FTDI) keep the same COM port.
        """
        if not SERIAL_AVAILABLE:
            return preferred_port or ""

        if chip == "esp32" and preferred_port:
            return preferred_port

        self._log("Warte auf Re-Enumerierung des Bootloaders...", 20, "Port-Erkennung")
        start_time = time.time()

        # Poll ports for up to 8 seconds
        while time.time() - start_time < 8.0:
            ports = serial.tools.list_ports.comports()
            for p in ports:
                hwid = (p.hwid or "").lower()
                desc = (p.description or "").lower()
                # Espressif ROM bootloader (303a:1001 / 303a:0002), Adafruit, or USB-UART bridges
                if "303a:" in hwid or "239a:" in hwid or "10c4:" in hwid or "1a86:" in hwid or "esp32" in desc or "bootloader" in desc or "cp210" in desc or "ch340" in desc:
                    self._log(f"Bootloader detected on {p.device} ({p.description})", 25, "Port Ready")
                    return p.device
            time.sleep(0.4)

        # Fallback to the user's selected port if available
        if preferred_port:
            return preferred_port

        # Last resort: first available COM port
        ports = serial.tools.list_ports.comports()
        if ports:
            return ports[0].device

        return ""

    def start_flash(self, port_name: Optional[str] = None, compile_first: bool = False, chip: str = "esp32s2", baud: str = "921600", display_type: str = "auto"):
        """Starts the flashing sequence in a daemon thread"""
        with self.lock:
            if self.is_flashing:
                return {"success": False, "message": "Flashing already in progress"}
            self.is_flashing = True

        self.thread = threading.Thread(target=self._run_flash_thread, args=(port_name, compile_first, chip, baud, display_type), daemon=True)
        self.thread.start()
        return {"success": True, "message": "Flash process started"}

    def _run_flash_thread(self, port_name: Optional[str], compile_first: bool, chip: str = "esp32s2", baud: str = "921600", display_type: str = "auto"):
        try:
            esptool_chip, pio_env, board_label = self._resolve_target(chip)
            display_key, display_id, is_default_display = self._resolve_display(display_type, pio_env)
            self._log(f"=== Essential Knob Flasher Started ({board_label}, env: {pio_env}, display: {display_key}) ===", 0, "Initializing", "running")

            # 1. Determine Port
            active_port = port_name
            if not active_port and self.serial_bridge and self.serial_bridge.connected_port:
                active_port = self.serial_bridge.connected_port

            if not active_port:
                if SERIAL_AVAILABLE:
                    ports = serial.tools.list_ports.comports()
                    for p in ports:
                        hwid = (p.hwid or "").lower()
                        desc_l = (p.description or "").lower()
                        if "239a:8111" in hwid or "303a:" in hwid or "10c4:" in hwid or "1a86:" in hwid or "esp32" in desc_l or "cp210" in desc_l or "ch340" in desc_l:
                            active_port = p.device
                            break
                    if not active_port and ports:
                        active_port = ports[0].device

            if not active_port:
                raise RuntimeError("No USB COM port found! Please connect Essential Knob via USB cable.")

            self._log(f"Selected target port: {active_port}", 5)

            project_root = self._find_project_root()
            pio_cmd = self._get_platformio_cmd()
            binary_to_flash = None

            # Auto-compile if a non-default display driver is requested and not yet cached
            cached_display_bin = None if is_default_display else self._find_factory_binary(pio_env, display_key=display_key)
            if not is_default_display and not cached_display_bin and not compile_first:
                if project_root and pio_cmd:
                    self._log(f"Display '{display_key}' weicht vom Standard ab – kompiliere passende Firmware...", 7, "Compiling")
                    compile_first = True

            # 2. Compile from source if requested
            if compile_first:
                if not project_root:
                    self._log("[WARN] platformio.ini not found. Falling back to Direct Flash with release image...", 10)
                    binary_to_flash = self._find_factory_binary(pio_env, display_key=None if is_default_display else display_key)
                elif not pio_cmd:
                    self._log("[WARN] PlatformIO not available. Falling back to Direct Flash with release image...", 10)
                    binary_to_flash = self._find_factory_binary(pio_env, display_key=None if is_default_display else display_key)
                else:
                    self._log(f"Compiling Essential Knob firmware ({pio_env}, DISPLAY_TYPE={display_id}/{display_key}) with PlatformIO...", 8, "Compiling")
                    cmd = pio_cmd + ["run", "-e", pio_env]
                    pio_env_vars = os.environ.copy()
                    pio_env_vars["PLATFORMIO_BUILD_FLAGS"] = f"-DDISPLAY_TYPE={display_id}"
                    proc = subprocess.Popen(
                        cmd,
                        cwd=project_root,
                        env=pio_env_vars,
                        stdout=subprocess.PIPE,
                        stderr=subprocess.STDOUT,
                        text=True,
                        bufsize=1,
                        **_subprocess_hidden_kwargs()
                    )
                    for line in proc.stdout:
                        line_clean = line.strip()
                        if line_clean:
                            self._log(f"[PIO] {line_clean}")

                    proc.wait()
                    if proc.returncode != 0:
                        factory_fb = self._find_factory_binary(pio_env, display_key=None if is_default_display else display_key)
                        if factory_fb:
                            self._log(f"[WARN] PlatformIO compilation failed (Code {proc.returncode}).", 15)
                            self._log(f"[FALLBACK] Using precompiled factory image instead.", 18)
                            binary_to_flash = factory_fb
                        else:
                            raise RuntimeError(f"PlatformIO compilation failed (Code {proc.returncode}) and no fallback image found.")
                    else:
                        compiled_bin = self._find_compiled_binary(project_root, pio_env)
                        if compiled_bin:
                            binary_to_flash = compiled_bin
                            self._log("Compilation completed successfully!", 20, "Compiled")
                            # Cache in data_dir
                            try:
                                disp_dest_dir = os.path.join(self.data_dir, "firmware", f"{pio_env}_{display_key}")
                                os.makedirs(disp_dest_dir, exist_ok=True)
                                shutil.copy2(compiled_bin, os.path.join(disp_dest_dir, "firmware.factory.bin"))
                                if is_default_display:
                                    env_dest_dir = os.path.join(self.data_dir, "firmware", pio_env)
                                    os.makedirs(env_dest_dir, exist_ok=True)
                                    shutil.copy2(compiled_bin, os.path.join(env_dest_dir, "firmware.factory.bin"))
                                    if pio_env == "adafruit_qtpy_esp32s2":
                                        shutil.copy2(compiled_bin, os.path.join(self.data_dir, "firmware", "firmware.factory.bin"))
                            except Exception:
                                pass
                        else:
                            self._log("[WARN] Newly compiled firmware.factory.bin not found. Searching firmware storage...", 18)
                            binary_to_flash = self._find_factory_binary(pio_env, display_key=None if is_default_display else display_key)

            if not binary_to_flash:
                binary_to_flash = self._find_factory_binary(pio_env, display_key=None if is_default_display else display_key)

            if not binary_to_flash and is_default_display:
                binary_to_flash = self._find_compiled_binary(project_root, pio_env)

            if not binary_to_flash or not os.path.exists(binary_to_flash):
                raise RuntimeError(f"Compiled firmware file 'firmware.factory.bin' for '{pio_env}' not found in any directory!")

            file_size_kb = round(os.path.getsize(binary_to_flash) / 1024, 1)
            self._log(f"Preparing factory image: {os.path.basename(binary_to_flash)} ({file_size_kb} KB)", 20)

            # 3. Trigger Zero-Touch Software Bootloader Entry
            self.trigger_software_bootloader(active_port, chip=esptool_chip)

            # 4. Detect and verify Bootloader Port
            bootloader_port = self.find_bootloader_port(active_port, chip=esptool_chip)
            if not bootloader_port:
                bootloader_port = active_port
            self._log(f"Flashing on bootloader port: {bootloader_port}", 30, "Connecting")

            time.sleep(0.5)

            # 5. Run esptool write-flash
            self._log(f"Starting esptool flash on {esptool_chip} ({baud or '921600'} Baud)...", 35, "Flashing")
            progress_regex = re.compile(r"\((\d+)\s*%\)")

            target_baud = baud or "921600"
            success = self._run_esptool_flash(bootloader_port, target_baud, binary_to_flash, progress_regex, chip=esptool_chip)
            if not success:
                self._log("Warning: High speed flash failed. Retrying fallback at 460800 Baud...", 38)
                time.sleep(0.5)
                success = self._run_esptool_flash(bootloader_port, "460800", binary_to_flash, progress_regex, chip=esptool_chip)

            if not success:
                self._log("Warning: 460800 Baud failed. Retrying fallback at 115200 Baud...", 39)
                time.sleep(0.5)
                success = self._run_esptool_flash(bootloader_port, "115200", binary_to_flash, progress_regex, chip=esptool_chip)

            if not success:
                raise RuntimeError("Flashing with esptool failed. Please verify USB connection and try again.")

            self._log("Firmware write completed successfully!", 95, "Rebooting")
            self._log(f"{esptool_chip.upper()} restarting into new firmware...", 97, "Reboot")

            # 6. Wait for device reboot & auto-reconnect
            time.sleep(2.5)
            if self.serial_bridge:
                self._log(f"Reconnecting Essential Studio to {active_port}...", 98, "Connecting")
                connected = self.serial_bridge.connect(active_port)
                if not connected:
                    time.sleep(1.0)
                    connected = self.serial_bridge.connect(active_port)

                if connected:
                    self._log("Essential Knob successfully reconnected! All profiles & LED effects active.", 100, "Done", "success")
                else:
                    self._log(f"Firmware flashed! Please connect to '{active_port}' in the 'Hardware & Flasher' tab.", 100, "Done", "success")
            else:
                self._log("Firmware flashed successfully!", 100, "Done", "success")

        except Exception as e:
            err_msg = str(e)
            self._log(f"ERROR during flashing: {err_msg}", -1, "Error", "error")
        finally:
            with self.lock:
                self.is_flashing = False
