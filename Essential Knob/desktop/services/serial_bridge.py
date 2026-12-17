import sys
import time
import json
import threading
import asyncio
import os
import subprocess
from datetime import datetime

try:
    import serial
    import serial.tools.list_ports
    SERIAL_AVAILABLE = True
except ImportError:
    SERIAL_AVAILABLE = False

WINRT_BLE_AVAILABLE = False
BLEAK_BLE_AVAILABLE = False
if sys.platform == "win32":
    try:
        from winrt.windows.devices.bluetooth import (
            BluetoothLEDevice,
            BluetoothConnectionStatus,
            BluetoothCacheMode,
        )
        from winrt.windows.devices.bluetooth.genericattributeprofile import (
            GattClientCharacteristicConfigurationDescriptorValue,
            GattCommunicationStatus,
            GattWriteOption,
        )
        from winrt.windows.devices.enumeration import DeviceInformation
        from winrt.windows.storage.streams import DataWriter, DataReader
        WINRT_BLE_AVAILABLE = True
    except Exception:
        WINRT_BLE_AVAILABLE = False
elif os.environ.get("ESSENTIAL_KNOB_MAC_BLE") == "1":
    # Experimental: macOS cannot see a knob that is already connected as BLE HID keyboard.
    # Opt-in only, otherwise every port refresh would block on a 2s BLE scan.
    try:
        from bleak import BleakClient, BleakScanner
        BLEAK_BLE_AVAILABLE = True
    except Exception:
        BLEAK_BLE_AVAILABLE = False

BLE_AVAILABLE = WINRT_BLE_AVAILABLE or BLEAK_BLE_AVAILABLE

BLE_NUS_SERVICE_UUID = "6e400001-b5a3-f393-e0a9-e50e24dcca9e"
BLE_NUS_RX_UUID      = "6e400002-b5a3-f393-e0a9-e50e24dcca9e"
BLE_NUS_TX_UUID      = "6e400003-b5a3-f393-e0a9-e50e24dcca9e"

if sys.platform == "win32":
    import ctypes
    # Windows Virtual Key Codes
    VK_MAP = {
        "ctrl": 0x11, "control": 0x11, "alt": 0x12, "shift": 0x10,
        "tab": 0x09, "enter": 0x0D, "esc": 0x1B, "space": 0x20,
        "f1": 0x70, "f2": 0x71, "f3": 0x72, "f4": 0x73, "f5": 0x74, "f6": 0x75,
        "f7": 0x76, "f8": 0x77, "f9": 0x78, "f10": 0x79, "f11": 0x7A, "f12": 0x7B,
        "delete": 0x2E, "insert": 0x2D, "up": 0x26, "down": 0x28, "left": 0x25, "right": 0x27,
        "media_mute": 0xAD, "media_vol_down": 0xAE, "media_vol_up": 0xAF, "media_next": 0xB0,
        "media_prev": 0xB1, "media_stop": 0xB2, "media_play_pause": 0xB3
    }
    user32 = ctypes.windll.user32
    user32.VkKeyScanW.argtypes = [ctypes.c_wchar]
    user32.VkKeyScanW.restype = ctypes.c_short
    user32.keybd_event.argtypes = [ctypes.c_ubyte, ctypes.c_ubyte, ctypes.c_ulong, ctypes.c_void_p]
    user32.keybd_event.restype = None
else:
    VK_MAP = {}
    user32 = None

# On macOS the firmware (USB/BLE HID) cannot know the host OS, so shortcuts written for
# Windows (CTRL+T) must be translated to Cmd before they are sent to the knob.
# These Ctrl combos are real Ctrl shortcuts on macOS too (e.g. Chrome tab switching).
_MAC_KEEP_CTRL_KEYS = {"tab", "page_up", "page_down", "pageup", "pagedown"}


def translate_hotkey_for_host(hotkey_str: str) -> str:
    """Maps Windows-style 'ctrl' to 'cmd' on macOS. No-op elsewhere or if ESSENTIAL_KNOB_NO_CMD_MAP=1."""
    if sys.platform != "darwin" or not hotkey_str or os.environ.get("ESSENTIAL_KNOB_NO_CMD_MAP") == "1":
        return hotkey_str
    out = []
    for combo in str(hotkey_str).split(","):
        parts = [p.strip() for p in combo.split("+")]
        lower = [p.lower() for p in parts]
        has_ctrl = any(p in ("ctrl", "control") for p in lower)
        has_cmd = any(p in ("cmd", "command", "win", "gui", "meta", "super") for p in lower)
        keeps_ctrl = any(p in _MAC_KEEP_CTRL_KEYS for p in lower)
        if has_ctrl and not has_cmd and not keeps_ctrl:
            parts = ["CMD" if p.lower() in ("ctrl", "control") else p for p in parts]
        out.append("+".join(parts))
    return ",".join(out)


def simulate_hotkey(hotkey_str: str):
    """Cross-platform keystroke simulator for macro combinations like 'ctrl+shift+t'"""
    if not hotkey_str:
        return

    if sys.platform == "win32":
        _simulate_windows_hotkey(hotkey_str)
    elif sys.platform == "darwin":
        _simulate_macos_hotkey(hotkey_str)
    else:
        _simulate_linux_hotkey(hotkey_str)

def _simulate_windows_hotkey(hotkey_str: str):
    sub_actions = hotkey_str.split(",")
    for action in sub_actions:
        keys = [k.strip().lower() for k in action.split("+")]
        pressed_vk = []

        for k in keys:
            if k in VK_MAP:
                vk = VK_MAP[k]
            elif len(k) == 1:
                vk = user32.VkKeyScanW(k) & 0xFF
            else:
                continue

            user32.keybd_event(vk, 0, 0, None)
            pressed_vk.append(vk)
            time.sleep(0.01)

        time.sleep(0.03)

        for vk in reversed(pressed_vk):
            user32.keybd_event(vk, 0, 2, None)
            time.sleep(0.01)

        time.sleep(0.05)

MACOS_KEY_CODES = {
    "enter": 36, "return": 36, "tab": 48, "space": 49, "delete": 51, "backspace": 51,
    "esc": 53, "escape": 53, "left": 123, "right": 124, "down": 125, "up": 126,
    "f1": 122, "f2": 120, "f3": 99, "f4": 118, "f5": 96, "f6": 97,
    "f7": 98, "f8": 100, "f9": 101, "f10": 109, "f11": 103, "f12": 111,
    "forward_delete": 117, "home": 115, "end": 119, "page_up": 116, "page_down": 121,
}

def _simulate_macos_hotkey(hotkey_str: str):
    sub_actions = hotkey_str.split(",")
    for action in sub_actions:
        keys = [k.strip().lower() for k in action.split("+") if k.strip()]
        if not keys:
            continue

        # Handle media volume keys directly via AppleScript
        if len(keys) == 1 and keys[0] in ("media_mute", "media_vol_up", "media_vol_down"):
            k = keys[0]
            try:
                if k == "media_mute":
                    script = "set volume output muted not (output muted of (get volume settings))"
                elif k == "media_vol_up":
                    script = "set volume output volume ((output volume of (get volume settings)) + 6)"
                else:
                    script = "set volume output volume ((output volume of (get volume settings)) - 6)"
                subprocess.run(["osascript", "-e", script], capture_output=True, timeout=0.8)
            except Exception:
                pass
            time.sleep(0.05)
            continue

        modifiers = []
        char_key = ""
        for k in keys:
            if k in ("ctrl", "control", "cmd", "command", "meta", "super"):
                if "command down" not in modifiers:
                    modifiers.append("command down")
            elif k in ("alt", "option"):
                if "option down" not in modifiers:
                    modifiers.append("option down")
            elif k == "shift":
                if "shift down" not in modifiers:
                    modifiers.append("shift down")
            else:
                char_key = k

        if char_key:
            try:
                mod_clause = f" using {{{', '.join(modifiers)}}}" if modifiers else ""
                if char_key in MACOS_KEY_CODES:
                    script = f'tell application "System Events" to key code {MACOS_KEY_CODES[char_key]}{mod_clause}'
                else:
                    escaped = char_key.replace("\\", "\\\\").replace('"', '\\"')
                    script = f'tell application "System Events" to keystroke "{escaped}"{mod_clause}'
                subprocess.run(["osascript", "-e", script], capture_output=True, timeout=0.8)
            except Exception:
                pass
        time.sleep(0.05)

def _simulate_linux_hotkey(hotkey_str: str):
    try:
        sub_actions = hotkey_str.split(",")
        for action in sub_actions:
            keys = action.strip().replace("+", " ")
            subprocess.run(["xdotool", "key", keys], capture_output=True, timeout=0.5)
    except Exception:
        pass

class SerialBridge:
    def __init__(self, on_message_callback=None, on_disconnect_callback=None, on_connect_callback=None):
        self.callback = on_message_callback
        self.on_disconnect_callback = on_disconnect_callback
        self.on_connect_callback = on_connect_callback
        self.ser = None
        self.connected_port = None
        self.running = False
        self.thread = None
        self.lock = threading.Lock()
        self._conn_lock = threading.Lock()

        # BLE NUS transport state (Windows WinRT or macOS/Linux Bleak)
        self._ble_loop = None
        self._ble_thread = None
        self._ble_device = None
        self._ble_service = None
        self._ble_rx_char = None
        self._ble_tx_char = None
        self._ble_client = None
        self._ble_connected = False
        self._ble_rx_buf = ""
        self._ble_devices_by_port = {}
        self._ble_tx_token = None
        self._ble_status_token = None

    def _ensure_ble_loop(self):
        if not BLE_AVAILABLE:
            return None
        if self._ble_loop is None:
            loop = asyncio.new_event_loop()
            t = threading.Thread(target=loop.run_forever, daemon=True)
            t.start()
            self._ble_loop = loop
            self._ble_thread = t
        return self._ble_loop

    def _run_ble_coro(self, coro, timeout: float = 5.0):
        loop = self._ensure_ble_loop()
        if not loop:
            return None
        fut = asyncio.run_coroutine_threadsafe(coro, loop)
        return fut.result(timeout=timeout)

    async def _discover_connected_ble_async(self):
        found = []
        seen_ids = set()
        if WINRT_BLE_AVAILABLE:
            # Include all paired Essential Knob BLE devices (Windows often reports paired BLE HID
            # devices as DISCONNECTED until a GATT client opens a service on them).
            for aqs in (
                BluetoothLEDevice.get_device_selector_from_connection_status(BluetoothConnectionStatus.CONNECTED),
                BluetoothLEDevice.get_device_selector(),
            ):
                try:
                    devs = await DeviceInformation.find_all_async_aqs_filter(aqs)
                    for d in devs:
                        name = (d.name or "").strip()
                        if "essential" in name.lower() and d.id not in seen_ids:
                            seen_ids.add(d.id)
                            found.append((name, d.id))
                except Exception:
                    pass
        elif BLEAK_BLE_AVAILABLE:
            try:
                devs = await BleakScanner.discover(timeout=2.0)
                for d in devs:
                    name = (d.name or "").strip()
                    if "essential" in name.lower() and d.address not in seen_ids:
                        seen_ids.add(d.address)
                        found.append((name, d.address))
            except Exception:
                pass
        return found

    def is_connected(self) -> bool:
        return bool(
            (self.ser and self.ser.is_open)
            or (self._ble_connected and (self._ble_rx_char is not None or self._ble_client is not None))
        )

    def get_available_ports(self):
        result = []
        if SERIAL_AVAILABLE:
            ports = serial.tools.list_ports.comports()
            if sys.platform == "darwin":
                # macOS lists every device twice (/dev/cu.* and /dev/tty.*); keep the cu.* callout device.
                names = {p.device for p in ports}
                ports = [p for p in ports if not (p.device.startswith("/dev/tty.") and p.device.replace("/dev/tty.", "/dev/cu.", 1) in names)]
            for p in ports:
                desc = p.description or p.device
                hwid = p.hwid or ""
                hwid_lower = hwid.lower()
                desc_lower = desc.lower()

                is_bt = "bth" in hwid_lower or "bluetooth" in desc_lower or "bt" in desc_lower or "btenum" in hwid_lower
                
                # Identify known maker boards
                board_hint = ""
                if "239a:8111" in hwid_lower or "qt py esp32-s2" in desc_lower:
                    board_hint = " (Adafruit QT Py ESP32-S2)"
                elif "239a:" in hwid_lower or "adafruit" in desc_lower:
                    board_hint = " (Adafruit Board)"
                elif "303a:" in hwid_lower or "esp32" in desc_lower:
                    board_hint = " (ESP32-S2/S3 Native USB)"
                elif "2e8a:" in hwid_lower or "rp2040" in desc_lower:
                    board_hint = " (RP2040 / Pico)"
                elif "ch340" in desc_lower or "cp210" in desc_lower or "10c4:" in hwid_lower or "1a86:" in hwid_lower:
                    board_hint = " (ESP32 USB Serial)"
                elif is_bt:
                    board_hint = " (Bluetooth)"

                formatted_desc = f"{p.device}{board_hint}" if board_hint else f"{p.device} - {desc}"
                
                dev_lower = (p.device or "").lower()
                is_macos_usb = (
                    "usbmodem" in dev_lower
                    or "usbserial" in dev_lower
                    or "slab_usbtouart" in dev_lower
                    or "wchusbserial" in dev_lower
                )

                result.append({
                    "port": p.device,
                    "description": formatted_desc,
                    "hwid": hwid,
                    "is_bluetooth": is_bt,
                    "is_target": bool(
                        "239a:8111" in hwid_lower
                        or "303a:" in hwid_lower
                        or "esp32" in desc_lower
                        or "239a:" in hwid_lower
                        or "10c4:" in hwid_lower
                        or "1a86:" in hwid_lower
                        or "cp210" in desc_lower
                        or "ch340" in desc_lower
                        or is_macos_usb
                    )
                })

        # Also detect BLE Essential Knob (Windows WinRT or macOS/Linux Bleak)
        if BLE_AVAILABLE:
            try:
                ble_devs = self._run_ble_coro(self._discover_connected_ble_async(), timeout=3.0) or []
                new_map = {}
                for name, dev_id in ble_devs:
                    port_label = f"Bluetooth BLE ({name})"
                    new_map[port_label] = dev_id
                    result.append({
                        "port": port_label,
                        "description": f"{port_label} - Wireless BLE",
                        "hwid": dev_id,
                        "is_bluetooth": True,
                        "is_target": True,
                    })
                self._ble_devices_by_port = new_map
            except Exception:
                pass

        # Sort targeted microcontroller ports to top, then bluetooth
        result.sort(key=lambda x: (not x.get("is_target", False), x["is_bluetooth"]))
        return result

    async def _connect_ble_async(self, port_name: str, dev_id: str) -> bool:
        if BLEAK_BLE_AVAILABLE and not WINRT_BLE_AVAILABLE:
            def _on_bleak_disconnect(_client):
                self._handle_ble_connection_lost(port_name)

            client = BleakClient(dev_id, disconnected_callback=_on_bleak_disconnect)
            await client.connect(timeout=8.0)
            if not client.is_connected:
                return False

            def _on_bleak_tx(_sender, data: bytearray):
                try:
                    self._ble_rx_buf += bytes(data).decode("utf-8", errors="ignore")
                    lines = self._ble_rx_buf.split("\n")
                    self._ble_rx_buf = lines.pop()
                    for ln in lines:
                        t = ln.strip()
                        if t.startswith("{") and t.endswith("}"):
                            try:
                                self._handle_incoming_packet(json.loads(t))
                            except Exception:
                                pass
                except Exception:
                    pass

            self._ble_client = client
            self._ble_rx_buf = ""
            try:
                await client.start_notify(BLE_NUS_TX_UUID, _on_bleak_tx)
            except Exception:
                pass
            return True

        ble = await BluetoothLEDevice.from_id_async(dev_id)
        if not ble:
            return False

        # Use UNCACHED when not yet connected so Windows actively establishes the BLE link
        # (and returns UNREACHABLE cleanly if the Knob is powered off / out of range).
        if ble.connection_status == BluetoothConnectionStatus.CONNECTED:
            svcs_res = await ble.get_gatt_services_async()
        else:
            svcs_res = await ble.get_gatt_services_async(BluetoothCacheMode.UNCACHED)

        if svcs_res.status != GattCommunicationStatus.SUCCESS or ble.connection_status != BluetoothConnectionStatus.CONNECTED:
            return False
        nus_svc = None
        for s in svcs_res.services:
            if str(s.uuid).lower() == BLE_NUS_SERVICE_UUID:
                nus_svc = s
                break
        if not nus_svc:
            return False

        chars_res = await nus_svc.get_characteristics_async()
        rx_char = None
        tx_char = None
        for c in chars_res.characteristics:
            u = str(c.uuid).lower()
            if u == BLE_NUS_RX_UUID:
                rx_char = c
            elif u == BLE_NUS_TX_UUID:
                tx_char = c
        if not rx_char:
            return False

        self._ble_device = ble
        self._ble_service = nus_svc
        self._ble_rx_char = rx_char
        self._ble_tx_char = tx_char
        self._ble_rx_buf = ""

        if tx_char:
            def _on_tx_changed(sender, args):
                try:
                    buf = args.characteristic_value
                    reader = DataReader.from_buffer(buf)
                    raw = bytes(reader.read_byte() for _ in range(buf.length))
                    self._ble_rx_buf += raw.decode("utf-8", errors="ignore")
                    lines = self._ble_rx_buf.split("\n")
                    self._ble_rx_buf = lines.pop()
                    for ln in lines:
                        t = ln.strip()
                        if t.startswith("{") and t.endswith("}"):
                            try:
                                self._handle_incoming_packet(json.loads(t))
                            except Exception:
                                pass
                except Exception:
                    pass

            self._ble_tx_token = tx_char.add_value_changed(_on_tx_changed)
            try:
                await tx_char.write_client_characteristic_configuration_descriptor_async(
                    GattClientCharacteristicConfigurationDescriptorValue.NOTIFY
                )
            except Exception:
                pass

        def _on_status_changed(sender, args):
            try:
                if sender.connection_status != BluetoothConnectionStatus.CONNECTED:
                    self._handle_ble_connection_lost(port_name)
            except Exception:
                pass

        self._ble_status_token = ble.add_connection_status_changed(_on_status_changed)
        return True

    async def _disconnect_ble_async(self):
        client = self._ble_client
        self._ble_client = None
        if client is not None:
            try:
                if client.is_connected:
                    try:
                        await client.stop_notify(BLE_NUS_TX_UUID)
                    except Exception:
                        pass
                    await client.disconnect()
            except Exception:
                pass
        tx_char = self._ble_tx_char
        ble = self._ble_device
        tx_tok = self._ble_tx_token
        st_tok = self._ble_status_token
        self._ble_tx_char = None
        self._ble_rx_char = None
        self._ble_service = None
        self._ble_device = None
        self._ble_tx_token = None
        self._ble_status_token = None
        self._ble_connected = False
        self._ble_rx_buf = ""
        try:
            if tx_char and tx_tok is not None:
                tx_char.remove_value_changed(tx_tok)
        except Exception:
            pass
        try:
            if ble and st_tok is not None:
                ble.remove_connection_status_changed(st_tok)
        except Exception:
            pass

    async def _write_ble_async(self, text: str) -> bool:
        if self._ble_client is not None and self._ble_connected:
            client = self._ble_client
            data = text.encode("utf-8")
            chunk_size = 20
            for offset in range(0, len(data), chunk_size):
                if not self._ble_connected or self._ble_client is not client:
                    return False
                chunk = data[offset:offset + chunk_size]
                await client.write_gatt_char(BLE_NUS_RX_UUID, chunk, response=False)
                if offset + chunk_size < len(data):
                    await asyncio.sleep(0.01)
            return True

        rx_char = self._ble_rx_char
        if not rx_char or not self._ble_connected:
            return False
        data = text.encode("utf-8")
        chunk_size = 20
        for offset in range(0, len(data), chunk_size):
            if not self._ble_connected or self._ble_rx_char is not rx_char:
                return False
            chunk = data[offset:offset + chunk_size]
            writer = DataWriter()
            writer.write_bytes(chunk)
            buf = writer.detach_buffer()
            await rx_char.write_value_with_option_async(buf, GattWriteOption.WRITE_WITHOUT_RESPONSE)
            if offset + chunk_size < len(data):
                await asyncio.sleep(0.01)
        return True

    def _handle_ble_connection_lost(self, lost_port: str):
        with self._conn_lock:
            if not self._ble_connected or self.connected_port != lost_port:
                return
            self._ble_connected = False
            self.connected_port = None
        try:
            self._run_ble_coro(self._disconnect_ble_async(), timeout=2.0)
        except Exception:
            pass
        if lost_port and self.on_disconnect_callback:
            try:
                self.on_disconnect_callback(lost_port)
            except Exception:
                pass

    def connect(self, port_name: str, baud_rate: int = 115200) -> bool:
        if port_name and (port_name.startswith("Bluetooth BLE") or port_name in self._ble_devices_by_port):
            if not BLE_AVAILABLE:
                return False
            self.disconnect()
            dev_id = self._ble_devices_by_port.get(port_name)
            if not dev_id:
                self.get_available_ports()
                dev_id = self._ble_devices_by_port.get(port_name)
            if not dev_id:
                return False
            try:
                ok = self._run_ble_coro(self._connect_ble_async(port_name, dev_id), timeout=8.0)
                if not ok:
                    return False
                with self._conn_lock:
                    self._ble_connected = True
                    self.connected_port = port_name
                self.sync_time()
                if self.on_connect_callback:
                    try:
                        self.on_connect_callback(port_name)
                    except Exception:
                        pass
                return True
            except Exception:
                with self._conn_lock:
                    self._ble_connected = False
                    self.connected_port = None
                return False

        if not SERIAL_AVAILABLE:
            return False

        self.disconnect()
        try:
            ser = serial.Serial(port_name, baud_rate, timeout=0.5, write_timeout=1.0)
            with self._conn_lock:
                self.ser = ser
                self.connected_port = port_name
                self.running = True
                self.thread = threading.Thread(target=self._rx_loop, daemon=True)
                self.thread.start()

            # Send initial time sync packet and notify listeners
            self.sync_time()
            if self.on_connect_callback:
                try:
                    self.on_connect_callback(port_name)
                except Exception:
                    pass
            return True
        except Exception:
            with self._conn_lock:
                self.ser = None
                self.connected_port = None
                self.running = False
            return False

    def disconnect(self):
        was_ble = self._ble_connected
        with self._conn_lock:
            self.running = False
            ser = self.ser
            self.ser = None
            self._ble_connected = False
            self.connected_port = None
        if ser:
            try:
                ser.close()
            except Exception:
                pass
        if was_ble or self._ble_device is not None or self._ble_client is not None:
            try:
                self._run_ble_coro(self._disconnect_ble_async(), timeout=2.0)
            except Exception:
                pass

    def _handle_connection_lost(self, failed_ser):
        lost_port = None
        with self._conn_lock:
            if self.ser is not failed_ser:
                return
            lost_port = self.connected_port
            self.running = False
            self.ser = None
            self.connected_port = None
        if failed_ser:
            try:
                failed_ser.close()
            except Exception:
                pass
        if lost_port and self.on_disconnect_callback:
            try:
                self.on_disconnect_callback(lost_port)
            except Exception:
                pass

    def send_json(self, payload: dict) -> bool:
        if self._ble_connected and (self._ble_rx_char is not None or self._ble_client is not None):
            try:
                line = json.dumps(payload, separators=(',', ':')) + "\n"
                with self.lock:
                    return bool(self._run_ble_coro(self._write_ble_async(line), timeout=4.0))
            except Exception:
                return False

        ser = self.ser
        if not ser or not ser.is_open:
            return False

        try:
            line = json.dumps(payload, separators=(',', ':')) + "\n"
            with self.lock:
                if self.ser is not ser or not ser.is_open:
                    return False
                ser.write(line.encode('utf-8'))
                ser.flush()
            return True
        except (serial.SerialException, OSError):
            self._handle_connection_lost(ser)
            return False
        except Exception:
            return False

    def sync_time(self) -> bool:
        now = datetime.now()
        return self.send_json({
            "type": "sync_time",
            "h": now.hour,
            "m": now.minute,
            "s": now.second
        })

    @staticmethod
    def _parse_color_rgb(color_val) -> list:
        if isinstance(color_val, (list, tuple)) and len(color_val) >= 3:
            return [int(color_val[0]), int(color_val[1]), int(color_val[2])]
        if isinstance(color_val, str) and color_val.startswith("#") and len(color_val) >= 7:
            try:
                return [int(color_val[1:3], 16), int(color_val[3:5], 16), int(color_val[5:7], 16)]
            except Exception:
                pass
        return [0, 200, 255]

    @staticmethod
    def _lookup_icon_hex(icon_name: str, icons_bitmaps: dict = None) -> str:
        if not icon_name or not icons_bitmaps:
            return ""
        key = str(icon_name).replace(".svg", "").strip().lower()
        return icons_bitmaps.get(key, "")

    def send_catalogue(self, profiles: list, active_profile_id: str = "", icons_bitmaps: dict = None):
        """Syncs ONLY the currently activated/installed profiles to the hardware carousel."""
        if not self.is_connected():
            return False
        self.send_json({"type": "set_catalogue_clear"})
        time.sleep(0.02)
        for idx, prof in enumerate((profiles or [])[:60]):
            rgb = self._parse_color_rgb(prof.get("color"))
            bmp_hex = self._lookup_icon_hex(prof.get("icon_name") or prof.get("icon", ""), icons_bitmaps)
            p_id = str(prof.get("id") or prof.get("name", ""))
            self.send_json({
                "type": "set_catalogue_item",
                "index": idx,
                "name": str(prof.get("name", "App"))[:23],
                "r": rgb[0],
                "g": rgb[1],
                "b": rgb[2],
                "bitmap": bmp_hex,
                "active": (p_id == str(active_profile_id))
            })
            time.sleep(0.03)
        return True

    def send_active_profile(self, profile: dict, icons_bitmaps: dict = None):
        if not profile:
            return
        rgb = self._parse_color_rgb(profile.get("color"))
        raw_slots = profile.get("slots") or profile.get("macros") or []
        compact_slots = []
        for s in raw_slots[:15]:
            compact_slots.append({
                "label": str(s.get("label") or s.get("name") or "Macro")[:23],
                "action": translate_hotkey_for_host(str(s.get("action") or s.get("shortcut") or ""))[:15]
            })
        backend_id = profile.get("backendId") or profile.get("id") or 1
        try:
            numeric_id = int(backend_id)
        except Exception:
            numeric_id = 1
        self.send_json({
            "type": "set_active_profile",
            "id": numeric_id,
            "name": str(profile.get("name", "App"))[:31],
            "process": str(profile.get("process", ""))[:31],
            "color": rgb,
            "icon": 0,
            "slots": compact_slots
        })
        time.sleep(0.06)

        # Stream exact 24x24 pixelarticon bitmaps for all 15 macro slots
        for idx, s in enumerate(raw_slots[:15]):
            slot_name = str(s.get("label") or s.get("name") or f"Makro {idx + 1}")[:31]
            icon_name = s.get("icon") or "zap"
            bmp_hex = self._lookup_icon_hex(icon_name, icons_bitmaps)
            slot_rgb = self._parse_color_rgb(s.get("color") or rgb)
            if bmp_hex or slot_name:
                self.send_live_macro(idx, slot_name, bmp_hex, slot_rgb)
                time.sleep(0.025)

    def send_live_macro(self, slot: int, name: str, bitmap: str = "", color: list = None) -> bool:
        """Streams real-time dynamic macro update (name, 24x24 monochrome bitmap, color) to hardware"""
        payload = {
            "type": "live_macro",
            "slot": slot,
            "name": name,
            "bitmap": bitmap
        }
        if color is not None:
            payload["color"] = color
        return self.send_json(payload)

    def send_media(self, media_payload: dict):
        self.send_json(media_payload)

    def send_volume(self, volume: int, muted: bool):
        self.send_json({
            "type": "set_volume",
            "vol": volume,
            "muted": muted
        })

    def send_mode(self, mode: str):
        self.send_json({
            "type": "set_mode",
            "mode": mode
        })

    def _rx_loop(self):
        ser = self.ser
        port_name = self.connected_port
        last_port_check = time.monotonic()

        while self.running and self.ser is ser and ser and ser.is_open:
            try:
                raw_bytes = ser.readline()
            except (serial.SerialException, OSError, ValueError, TypeError):
                self._handle_connection_lost(ser)
                break
            except Exception:
                time.sleep(0.05)
                continue

            if raw_bytes:
                try:
                    line = raw_bytes.decode('utf-8', errors='ignore').strip()
                    if line and line.startswith('{') and line.endswith('}'):
                        data = json.loads(line)
                        self._handle_incoming_packet(data)
                except Exception:
                    pass
                time.sleep(0.005)
            else:
                now = time.monotonic()
                if (now - last_port_check) >= 1.5:
                    last_port_check = now
                    try:
                        _ = ser.in_waiting
                        available = {p.device for p in serial.tools.list_ports.comports()}
                        if port_name and port_name not in available:
                            self._handle_connection_lost(ser)
                            break
                    except (serial.SerialException, OSError, ValueError, TypeError):
                        self._handle_connection_lost(ser)
                        break
                    except Exception:
                        pass

    def _handle_incoming_packet(self, data: dict):
        msg_type = data.get("type", "")

        if msg_type == "macro_trigger":
            # Only simulate via PC if hardware has no native USB HID (e.g., standard ESP32)
            if data.get("usb_hid") is False:
                action = data.get("action", "")
                if action:
                    simulate_hotkey(action)

        if self.callback:
            self.callback(data)
