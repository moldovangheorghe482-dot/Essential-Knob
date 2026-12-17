#!/usr/bin/env bash
set -euo pipefail

HOST_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT_DIR="$(cd "$HOST_DIR/../.." && pwd)"
PARENT_DIR="$(dirname "$ROOT_DIR")"
HOST_NAME="com.essentialknob.companion"
HOST_SH="$HOST_DIR/essential_knob_host.sh"
EXT_ID_ARG="${1:-}"

chmod +x "$HOST_SH"

# Detect Extension IDs via Python (deterministic unpacked path hash + installed Chromium browser profiles)
DETECTED_IDS="$(python3 - "$PARENT_DIR" "$ROOT_DIR" "$EXT_ID_ARG" <<'PY'
import glob
import hashlib
import json
import os
import re
import sys

parent_dir, root_dir, manual_arg = sys.argv[1], sys.argv[2], sys.argv[3]
ids = []

def add_id(val: str):
    clean = re.sub(r"^chrome-extension://", "", (val or "").strip().strip("/"))
    if re.fullmatch(r"[a-p]{32}", clean) and clean not in ids:
        ids.append(clean)

# 1. Deterministic Chromium unpacked extension ID (UTF-8 path on macOS/Linux)
for folder in (os.path.join(parent_dir, "extension"), os.path.join(root_dir, "extension")):
    if os.path.isdir(folder):
        resolved = os.path.realpath(folder).rstrip("/")
        digest = hashlib.sha256(resolved.encode("utf-8")).digest()[:16]
        ext_id = "".join(chr(ord("a") + (b >> 4)) + chr(ord("a") + (b & 0x0F)) for b in digest)
        add_id(ext_id)

# 2. Scan macOS Chromium-based browser profiles
app_support = os.path.expanduser("~/Library/Application Support")
browser_dirs = [
    os.path.join(app_support, "Google/Chrome"),
    os.path.join(app_support, "Chromium"),
    os.path.join(app_support, "BraveSoftware/Brave-Browser"),
    os.path.join(app_support, "Microsoft Edge"),
    os.path.join(app_support, "Vivaldi"),
    os.path.join(app_support, "Arc/User Data"),
    os.path.join(app_support, "com.operasoftware.Opera"),
    os.path.join(app_support, "com.operasoftware.OperaGX"),
]
for base in browser_dirs:
    if not os.path.isdir(base):
        continue
    for pattern in ("*/Preferences", "*/Secure Preferences", "Preferences", "Secure Preferences"):
        for pf in glob.glob(os.path.join(base, pattern)):
            try:
                with open(pf, "r", encoding="utf-8", errors="ignore") as f:
                    raw = f.read()
                if "Essential Knob" not in raw:
                    continue
                data = json.loads(raw)
                exts = data.get("extensions", {})
                for key in ("settings", "opsettings"):
                    smap = exts.get(key) or {}
                    for eid, info in smap.items():
                        if not isinstance(info, dict):
                            continue
                        p = str(info.get("path") or "")
                        name = str((info.get("manifest") or {}).get("name") or "")
                        if "Essential Knob" in p or "Essential Knob" in name:
                            add_id(eid)
            except Exception:
                pass

if manual_arg:
    add_id(manual_arg)

print("\n".join(ids))
PY
)"

if [ -z "$DETECTED_IDS" ]; then
    echo ""
    echo "Keine installierte Essential-Knob-Extension automatisch erkannt."
    echo "Oeffne in Chrome/Brave/Edge/Opera 'chrome://extensions', kopiere die 32-stellige ID von 'Essential Knob Studio' und fuege sie hier ein:"
    read -r -p "Extension-ID: " MANUAL_ID
    MANUAL_ID="$(echo "$MANUAL_ID" | sed -E 's#^chrome-extension://##; s#/+$##; s/^[[:space:]]+|[[:space:]]+$//g')"
    if ! [[ "$MANUAL_ID" =~ ^[a-p]{32}$ ]]; then
        echo "Ungueltige Extension-ID '$MANUAL_ID'. Abgebrochen." >&2
        exit 1
    fi
    DETECTED_IDS="$MANUAL_ID"
fi

# Build Native Messaging Host manifest JSON
MANIFEST_JSON="$(python3 - "$HOST_NAME" "$HOST_SH" "$DETECTED_IDS" <<'PY'
import json
import sys

host_name, host_sh, raw_ids = sys.argv[1], sys.argv[2], sys.argv[3]
origins = [f"chrome-extension://{eid}/" for eid in raw_ids.splitlines() if eid.strip()]
manifest = {
    "name": host_name,
    "description": "Essential Knob Companion Auto-Starter",
    "path": host_sh,
    "type": "stdio",
    "allowed_origins": origins,
}
print(json.dumps(manifest, indent=2))
PY
)"

APP_SUPPORT="$HOME/Library/Application Support"
TARGETS=(
    "$APP_SUPPORT/Google/Chrome/NativeMessagingHosts"
    "$APP_SUPPORT/Chromium/NativeMessagingHosts"
    "$APP_SUPPORT/BraveSoftware/Brave-Browser/NativeMessagingHosts"
    "$APP_SUPPORT/Microsoft Edge/NativeMessagingHosts"
    "$APP_SUPPORT/Vivaldi/NativeMessagingHosts"
    "$APP_SUPPORT/Arc/User Data/NativeMessagingHosts"
    "$APP_SUPPORT/com.operasoftware.Opera/NativeMessagingHosts"
    "$APP_SUPPORT/com.operasoftware.OperaGX/NativeMessagingHosts"
)

REGISTERED=0
for dir in "${TARGETS[@]}"; do
    parent="$(dirname "$dir")"
    if [ -d "$parent" ] || [ "$dir" = "$APP_SUPPORT/Google/Chrome/NativeMessagingHosts" ]; then
        mkdir -p "$dir"
        printf "%s\n" "$MANIFEST_JSON" > "$dir/$HOST_NAME.json"
        echo "  [+] $dir/$HOST_NAME.json"
        REGISTERED=$((REGISTERED + 1))
    fi
done

echo ""
echo "OK! Native Messaging Host fuer macOS registriert ($REGISTERED Browser-Ziel(e))."
echo "  Host Script : $HOST_SH"
echo "  Extension IDs:"
echo "$DETECTED_IDS" | sed 's/^/    - /'
echo ""
echo "Hinweis: Fuer Makro-Shortcuts auf macOS muss Terminal/Python unter"
echo "Systemeinstellungen -> Datenschutz & Sicherheit -> Bedienungshilfen erlaubt sein."
