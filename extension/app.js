/**
 * Logitech Options+ · Essential Knob Studio Engine
 * Full Digital Twin (OLED views, 16 diffuse LEDs, Clock & Macro mode, Hold-to-Charge)
 * + 3D Morph GLB Macro Studio (Symmetrical LED fade, Three.js 3D knob turn & glide, 16-channel editor)
 * + Official 10-Profile Marketplace Hub (1-Click Install)
 */

// ============================================================
// 1. DATA: INSTALLED PROFILES & MARKETPLACE CATALOG
// ============================================================

// Loaded asynchronously from catalog.json; Google Chrome kept as instant startup fallback
const DEFAULT_CHROME_PROFILE = {
    "id": "google-chrome",
    "name": "Google Chrome",
    "process": "chrome.exe",
    "processes": [
        "chrome.exe",
        "google chrome"
    ],
    "keywords": [
        "google chrome",
        "google-chrome",
        "chrome"
    ],
    "backendId": 1,
    "category": "browser",
    "icon": "google-chrome.svg",
    "color": "#4285f4",
    "halo": "rgba(66, 133, 244, 0.45)",
    "author": "Essential Studio Verified",
    "desc": "Professionelles 16-Kanal Makro-Profil für Google Chrome mit nativer Windows-Erkennung.",
    "samplePills": [
        "New Tab",
        "Close Tab",
        "Reopen Tab",
        "Next Tab"
    ],
    "macros": [
        {
            "slot": 1,
            "name": "New Tab",
            "shortcut": "CTRL+T",
            "icon": "plus.svg",
            "type": "shortcut",
            "color": "#4285f4",
            "desc": "Google Chrome: New Tab"
        },
        {
            "slot": 2,
            "name": "Close Tab",
            "shortcut": "CTRL+W",
            "icon": "close.svg",
            "type": "shortcut",
            "color": "#4285f4",
            "desc": "Google Chrome: Close Tab"
        },
        {
            "slot": 3,
            "name": "Reopen Tab",
            "shortcut": "CTRL+SHIFT+T",
            "icon": "undo.svg",
            "type": "shortcut",
            "color": "#4285f4",
            "desc": "Google Chrome: Reopen Tab"
        },
        {
            "slot": 4,
            "name": "Next Tab",
            "shortcut": "CTRL+TAB",
            "icon": "arrow-right.svg",
            "type": "shortcut",
            "color": "#4285f4",
            "desc": "Google Chrome: Next Tab"
        },
        {
            "slot": 5,
            "name": "Prev Tab",
            "shortcut": "CTRL+SHIFT+TAB",
            "icon": "arrow-left.svg",
            "type": "shortcut",
            "color": "#4285f4",
            "desc": "Google Chrome: Prev Tab"
        },
        {
            "slot": 6,
            "name": "Reload Page",
            "shortcut": "CTRL+R",
            "icon": "reload.svg",
            "type": "shortcut",
            "color": "#4285f4",
            "desc": "Google Chrome: Reload Page"
        },
        {
            "slot": 7,
            "name": "Incognito",
            "shortcut": "CTRL+SHIFT+N",
            "icon": "eye.svg",
            "type": "shortcut",
            "color": "#4285f4",
            "desc": "Google Chrome: Incognito"
        },
        {
            "slot": 8,
            "name": "Bookmarks",
            "shortcut": "CTRL+SHIFT+O",
            "icon": "bookmark.svg",
            "type": "shortcut",
            "color": "#4285f4",
            "desc": "Google Chrome: Bookmarks"
        },
        {
            "slot": 9,
            "name": "History",
            "shortcut": "CTRL+H",
            "icon": "clock.svg",
            "type": "shortcut",
            "color": "#4285f4",
            "desc": "Google Chrome: History"
        },
        {
            "slot": 10,
            "name": "Downloads",
            "shortcut": "CTRL+J",
            "icon": "download.svg",
            "type": "shortcut",
            "color": "#4285f4",
            "desc": "Google Chrome: Downloads"
        },
        {
            "slot": 11,
            "name": "DevTools",
            "shortcut": "F12",
            "icon": "code.svg",
            "type": "shortcut",
            "color": "#4285f4",
            "desc": "Google Chrome: DevTools"
        },
        {
            "slot": 12,
            "name": "Find on Page",
            "shortcut": "CTRL+F",
            "icon": "search.svg",
            "type": "shortcut",
            "color": "#4285f4",
            "desc": "Google Chrome: Find on Page"
        },
        {
            "slot": 13,
            "name": "Zoom In",
            "shortcut": "CTRL+PLUS",
            "icon": "zoom-in.svg",
            "type": "shortcut",
            "color": "#4285f4",
            "desc": "Google Chrome: Zoom In"
        },
        {
            "slot": 14,
            "name": "Zoom Out",
            "shortcut": "CTRL+MINUS",
            "icon": "zoom-out.svg",
            "type": "shortcut",
            "color": "#4285f4",
            "desc": "Google Chrome: Zoom Out"
        },
        {
            "slot": 15,
            "name": "Reset Zoom",
            "shortcut": "CTRL+0",
            "icon": "aspect-ratio.svg",
            "type": "shortcut",
            "color": "#4285f4",
            "desc": "Google Chrome: Reset Zoom"
        },
        {
            "slot": 16,
            "name": "Home",
            "icon": "home.svg",
            "shortcut": "State 1",
            "type": "action",
            "color": "#ef4444",
            "desc": "Zurück zur Uhr / Home (State 1)"
        }
    ],
    "mode": "standard",
    "defaultMode": "standard"
};
let MARKETPLACE_CATALOG = [DEFAULT_CHROME_PROFILE];
let _catalogLoadPromise = null;
function ensureMarketplaceCatalogLoaded() {
    if (_catalogLoadPromise) return _catalogLoadPromise;
    _catalogLoadPromise = fetch("catalog.json")
        .then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
        .then(data => {
            if (Array.isArray(data) && data.length > 0) {
                MARKETPLACE_CATALOG = data;
                const mktStage = document.getElementById("marketplace-stage");
                if (mktStage && !mktStage.classList.contains("hidden")) {
                    renderMarketplaceCategories();
                    renderMarketplaceCards(document.getElementById("marketplace-search-input")?.value || "");
                }
            }
            return MARKETPLACE_CATALOG;
        })
        .catch(err => {
            console.warn("[Essential Studio] Failed to load catalog.json:", err);
            return MARKETPLACE_CATALOG;
        });
    return _catalogLoadPromise;
}
ensureMarketplaceCatalogLoaded();

function normalizeProfile(p) {
    if (!p.macros && p.slots) p.macros = p.slots;
    if (!p.slots && p.macros) p.slots = p.macros;
    if (!p.macros) p.macros = [];
    if (!p.mode) p.mode = "standard";
    if (!p.defaultMode) p.defaultMode = "standard";

    // Upgrade legacy generic placeholder macros (e.g. "Mozilla 1", "CTRL+2") from MARKETPLACE_CATALOG
    const hasLegacyPlaceholders = p.macros.length >= 2 && p.macros.slice(0, 15).some(m =>
        /\b\d+$/.test(String(m?.name || m?.label || "").trim()) &&
        String(m?.shortcut || m?.action || "") === "CTRL+2"
    );
    if (hasLegacyPlaceholders && typeof MARKETPLACE_CATALOG !== "undefined") {
        const preset = MARKETPLACE_CATALOG.find(item =>
            String(item.id) === String(p.id) ||
            String(item.name || "").trim().toLowerCase() === String(p.name || "").trim().toLowerCase()
        );
        if (preset && Array.isArray(preset.macros) && preset.macros.length >= 15) {
            p.macros = JSON.parse(JSON.stringify(preset.macros));
        }
    }

    while (p.macros.length < 15) {
        const idx = p.macros.length;
        p.macros.push({
            slot: idx + 1,
            name: "Makro " + (idx + 1),
            shortcut: "",
            icon: "zap.svg",
            type: "shortcut",
            color: p.color || "#00ead0",
            desc: "Standard-Makro " + (idx + 1)
        });
    }

    p.macros.forEach((m, idx) => {
        if (!m.slot) m.slot = idx + 1;
        if (!m.label) m.label = m.name || ("Macro " + (idx + 1));
        if (!m.name) m.name = m.label;
        if (!m.icon) m.icon = "zap.svg";
        if (!m.icon.endsWith(".svg")) m.icon += ".svg";
        if (!m.color) m.color = p.color || "#00ead0";
        if (!m.shortcut && m.action) m.shortcut = m.action;
        if (!m.shortcut) m.shortcut = "";
        if (!m.desc) m.desc = "";
    });
    // Slot 16 (Index 15) is ALWAYS Home Screen Return
    p.macros[15] = {
        slot: 16,
        name: "Home",
        icon: "home.svg",
        shortcut: "State 1",
        type: "action",
        color: "#ef4444",
        desc: "Zurück zur Uhr / Home (State 1)"
    };


    p.slots = p.macros;
    return p;
}

// Initial Installed Profiles: Only Google Chrome activated initially as requested!
function loadInstalledProfiles() {
    try {
        const raw = localStorage.getItem("essential_knob_installed_profiles_v2");
        if (raw) {
            const list = JSON.parse(raw);
            if (Array.isArray(list) && list.length > 0) {
                return list.map(item => normalizeProfile(item));
            }
        }
    } catch (e) {
        console.warn("[Essential Studio] Error reading installed profiles:", e);
    }
    const chromeItem = MARKETPLACE_CATALOG.find(p => p.id === "google-chrome") || MARKETPLACE_CATALOG[0];
    return [normalizeProfile(JSON.parse(JSON.stringify(chromeItem)))];
}

function saveInstalledProfiles() {
    try {
        localStorage.setItem("essential_knob_installed_profiles_v2", JSON.stringify(PROFILES));
    } catch (e) {
        console.warn("[Essential Studio] Error saving installed profiles:", e);
    }
}

let PROFILES = loadInstalledProfiles();

let FULL_ICON_LIBRARY = [];
let macroIconCategory = "all";
let macroIconSearchQuery = "";
let macroIconDisplayLimit = 96;

function classifyPixelarticonCategory(iconName) {
    const n = String(iconName || "").toLowerCase();
    if (/(arrow|chevron|caret|corner|move|undo|redo|switch|swap|external)/.test(n)) return "arrows";
    if (/(music|volume|play|pause|stop|mic|headphone|speaker|video|camera|audio|sound|film|track|disc)/.test(n)) return "media";
    if (/(cpu|battery|wifi|bluetooth|monitor|keyboard|mouse|usb|chip|printer|phone|laptop|server|clock|watch|device)/.test(n)) return "devices";
    if (/(code|terminal|bug|git|api|db|database|cloud|lock|shield|key|globe|link|browser|html|css|json|command|sliders)/.test(n)) return "tech";
    if (/(plus|minus|close|check|trash|edit|pencil|save|copy|paste|cut|scissor|search|zoom|reload|download|upload|send|fill|crop|brush|pipette|bookmark|heart|star|eye)/.test(n)) return "actions";
    return "general";
}

function normalizeIconCatalogEntry(entry) {
    if (typeof entry === "string") {
        const cleanFile = entry.endsWith(".svg") ? entry : (entry + ".svg");
        const cleanName = cleanFile.slice(0, -4);
        return {
            name: cleanName,
            file: cleanFile,
            category: classifyPixelarticonCategory(cleanName)
        };
    }
    if (entry && typeof entry === "object") {
        const raw = String(entry.file || entry.name || "").trim();
        if (!raw) return null;
        const cleanFile = raw.endsWith(".svg") ? raw : (raw + ".svg");
        const cleanName = cleanFile.slice(0, -4);
        return {
            name: cleanName,
            file: cleanFile,
            category: entry.category || classifyPixelarticonCategory(cleanName),
            keywords: entry.keywords || "",
            label: entry.label || ""
        };
    }
    return null;
}

async function loadFullIconLibrary() {
    try {
        const resp = await fetch('pixelarticons_list.json');
        if (resp.ok) {
            const data = await resp.json();
            if (data && Array.isArray(data.icons)) {
                FULL_ICON_LIBRARY = data.icons.map(normalizeIconCatalogEntry).filter(Boolean);
                console.log("[Essential Studio] " + FULL_ICON_LIBRARY.length + " Pixelarticons geladen.");
                const badge = document.getElementById("macro-icon-count-badge");
                if (badge) badge.innerText = FULL_ICON_LIBRARY.length.toLocaleString() + " Icons";
                if (document.getElementById("macro-icon-picker-grid")) {
                    renderMacroIconPickerGrid(macroIconSearchQuery || "");
                }
            }
        }
    } catch (e) {
        console.warn("pixelarticons_list.json Fallback aktiv", e);
    }
}

const AVAILABLE_ICONS = [
    "zap.svg", "sliders.svg", "pencil.svg", "trash.svg", "plus.svg", "close.svg",
    "search.svg", "clock.svg", "bullseye.svg", "arrow-right.svg", "arrow-left.svg", "arrow-up.svg",
    "reload.svg", "save.svg", "copy.svg", "download.svg", "code.svg", "terminal.svg",
    "play.svg", "pause.svg", "music.svg", "video.svg", "camera.svg", "heart.svg",
    "box.svg", "layout.svg", "grid-3x3.svg", "cut.svg", "frame-plus.svg", "sun.svg",
    "volume-1.svg", "volume-2.svg", "volume-3.svg", "volume-x.svg", "undo.svg", "eye.svg",
    "folder.svg", "battery.svg", "wifi.svg", "globe.svg", "cpu.svg", "bookmark.svg"
];

const AVAILABLE_COLORS = [
    { name: "Cyan", hex: "#00ead0" },
    { name: "Purple", hex: "#814efa" },
    { name: "Emerald", hex: "#10b981" },
    { name: "Amber", hex: "#f59e0b" },
    { name: "Crimson", hex: "#ef4444" },
    { name: "Sky", hex: "#38bdf8" },
    { name: "White", hex: "#ffffff" }
];

// ============================================================
// 2. STATE MACHINE: DIGITAL TWIN + LOGI OPTIONS+
// ============================================================

let appState = {
    mode: "work",
    current_state_id: 1, // 1: Clock, 4: Macro, 8: Volume, 6: Profiles (Always starts at Clock)
    current_state_name: "STATE 1 (CLOCK)",
    is_in_profile_carousel: false,
    active_profile_id: "google-chrome",
    active_profile: PROFILES.find(p => p.id === "google-chrome") || PROFILES[0],
    profile_scroll_index: 0,
    volume: 50,
    is_muted: false,
    audio_peak: 0.0,
    bass_pulse: 0.0,
    macro_slot_index: 0, // 0 to 15 (16 macros, 1 per LED!)
    is_charging_hold: false,
    hold_charge_level: 0,
    mode_transition_target: null,
    is_morphing: false,
    is_morphed: false
};

let currentTab = "clock";
let lastActiveMainTab = "clock";

function returnFromMarketplace() {
    switchTab(lastActiveMainTab || "clock");
}

let isMorphMode = false;
let isMorphAnimating = false;
let selectedEditSlot = 0; // 0 to 15 in Macro Studio
let activeMarketplaceCategory = "all";

let cachedLeds = [];
let cachedOledViews = null;
let lastOledViewKey = null;
let lastClockSec = -1;
let lastClockMin = -1;
let lastMacroKey = null;
let lastCarouselKey = null;
let lastVolKey = null;
let lastVisKey = null;
let lastTransKey = null;
let lastStaticLedKey = null;
let animFrameCount = 0;
let lastRenderTimestamp = 0;
let visVolFeedbackActive = false;

// ============================================================
// 3. DIGITAL TWIN HARDWARE DISPLAY ENGINE (From Backup)
// ============================================================

function createEmbeddedLeds() {
    const mainContainer = document.getElementById("diffuse-led-ring-overlay");
    if (!mainContainer) return;
    
    mainContainer.innerHTML = "";
    cachedLeds = [];
    
    const halo = document.getElementById("knob-halo-container");
    const oled = halo ? halo.querySelector(".oled-chamber-bezel") : null;
    
    const haloW = halo ? (halo.offsetWidth || halo.clientWidth || 340) : 340;
    const oledW = oled ? (oled.offsetWidth || oled.clientWidth || 226) : 226;
    
    const cx = haloW / 2;
    const cy = haloW / 2;
    const innerR = oledW / 2;
    const outerR = haloW / 2;
    const radius = innerR + (outerR - innerR) * 0.5;
    const ledSize = Math.max(48, Math.round((outerR - innerR) * 0.95));

    for (let i = 0; i < 16; i++) {
        const angle = (i / 16) * Math.PI * 2 - Math.PI / 2;
        const x = cx + Math.cos(angle) * radius;
        const y = cy + Math.sin(angle) * radius;

        const led = document.createElement("div");
        led.id = "halo-spot-" + i;
        led.className = "absolute pointer-events-none transform -translate-x-1/2 -translate-y-1/2 flex items-center justify-center";
        led.style.left = x + "px";
        led.style.top = y + "px";
        led.style.width = ledSize + "px";
        led.style.height = ledSize + "px";

        const glow = document.createElement("div");
        glow.className = "led-glow absolute inset-0 rounded-full blur-[12px]";
        glow.style.transition = "none";
        glow.style.willChange = "background-color, opacity, transform";
        glow.style.transform = "translateZ(0)";
        led.appendChild(glow);

        mainContainer.appendChild(led);
        cachedLeds.push(glow);
    }
}

function updateEmbeddedLeds(force = false) {
    if (appState.is_morphing || appState.is_morphed) return;
    if (cachedLeds.length < 16) createEmbeddedLeds();

    // 0a. Boot Dual-Comet Teal/Cyan LED Animation (State 0 · time-based, zero frame-drop stutter)
    if (appState.current_state_id === 0) {
        if (!window._bootAnimStartMs) window._bootAnimStartMs = performance.now();
        const head1 = Math.floor((performance.now() - window._bootAnimStartMs) / 55) % 16;
        if (!force && head1 === window._lastBootLedHead) return;
        window._lastBootLedHead = head1;
        const head2 = (head1 + 8) % 16;
        for (let i = 0; i < 16; i++) {
            const glow = cachedLeds[i];
            if (!glow) continue;
            const tail1 = (head1 + 16 - i) % 16;
            const tail2 = (head2 + 16 - i) % 16;
            let color = "#003540";
            let op = "0.25";
            let sc = "scale(0.9)";
            if (tail1 === 0) { color = "#e6fffb"; op = "1.0"; sc = "scale(1.45)"; }
            else if (tail1 === 1) { color = "#00ead0"; op = "0.95"; sc = "scale(1.25)"; }
            else if (tail1 === 2) { color = "#00b8a9"; op = "0.68"; sc = "scale(1.08)"; }
            else if (tail1 === 3) { color = "#007a82"; op = "0.42"; sc = "scale(0.95)"; }
            else if (tail2 === 0) { color = "#7dd3fc"; op = "0.95"; sc = "scale(1.3)"; }
            else if (tail2 === 1) { color = "#3b82f6"; op = "0.7"; sc = "scale(1.1)"; }
            else if (tail2 === 2) { color = "#1d4ed8"; op = "0.4"; sc = "scale(0.95)"; }
            glow.style.backgroundColor = color;
            glow.style.opacity = op;
            glow.style.transform = sc;
        }
        return;
    }

    // 0. Profile Carousel LED Ring (State 4b)
    if (appState.is_in_profile_carousel) {
        const count = (PROFILES && PROFILES.length > 0) ? PROFILES.length : 1;
        const curIdx = ((appState.profile_scroll_index % count) + count) % count;
        const activeLed = curIdx % 16;
        const p = PROFILES[curIdx] || PROFILES[0];
        const pColor = p.color || "#00ead0";
        for (let i = 0; i < 16; i++) {
            const glow = cachedLeds[i];
            if (!glow) continue;
            if (i === activeLed) {
                glow.style.backgroundColor = pColor;
                glow.style.opacity = "1.0";
                glow.style.transform = "scale(1.4)";
            } else {
                glow.style.backgroundColor = pColor;
                glow.style.opacity = "0.22";
                glow.style.transform = "scale(0.95)";
            }
        }
        return;
    }

    // 1. Hold-to-Charge Progress
    if (appState.is_charging_hold) {
        const filled = appState.hold_charge_level;
        const targetColor = "#00ead0";
        for (let i = 0; i < 16; i++) {
            const glow = cachedLeds[i];
            if (!glow) continue;
            if (i < filled) {
                glow.style.backgroundColor = targetColor;
                glow.style.opacity = "1.0";
                glow.style.transform = "scale(1.35)";
            } else {
                glow.style.backgroundColor = "transparent";
                glow.style.opacity = "0";
                glow.style.transform = "scale(1.0)";
            }
        }
        return;
    }

    // 2. Macro Mode: 1 Macro PRO LED!
    // Active macro slot lights up its matching LED (Slot 1 = LED 0, ..., Slot 16 = LED 15)
    if (appState.current_state_id === 4) {
        const activeIdx = appState.macro_slot_index % 16;
        const isHomeActive = (activeIdx === 15);
        const activeMacro = appState.active_profile.macros[activeIdx] || {};
        const activeColor = isHomeActive ? "#ef4444" : (activeMacro.color || appState.active_profile.color || "#00ead0");

        for (let i = 0; i < 16; i++) {
            const glow = cachedLeds[i];
            if (!glow) continue;
            if (i === activeIdx) {
                glow.style.backgroundColor = activeColor;
                glow.style.opacity = "1.0";
                glow.style.transform = "scale(1.35)";
            } else if (i === 15) {
                // Subtle red glow on LED 15 so Home slot position is always clearly visible
                glow.style.backgroundColor = "#ef4444";
                glow.style.opacity = "0.32";
                glow.style.transform = "scale(0.95)";
            } else {
                // Subtle ambient glow for other slots
                glow.style.backgroundColor = appState.active_profile.color || "#00ead0";
                glow.style.opacity = "0.18";
                glow.style.transform = "scale(0.95)";
            }
        }
        return;
    }

    // 4. Clock Mode
    if (appState.current_state_id === 1) {
        const breath = Math.sin(animFrameCount * 0.04) * 0.15 + 0.35;
        for (let i = 0; i < 16; i++) {
            const glow = cachedLeds[i];
            if (!glow) continue;
            glow.style.backgroundColor = "#00ead0";
            glow.style.opacity = breath.toFixed(2);
            glow.style.transform = "scale(1.0)";
        }
        return;
    }


}

function updateOledScreen(force = false) {
    if (appState.is_morphing || appState.is_morphed) return;

    if (!cachedOledViews) {
        cachedOledViews = {
            0: document.getElementById("screen-view-boot"),
            "trans": document.getElementById("screen-view-transition"),
            1: document.getElementById("screen-view-clock"),
            4: document.getElementById("screen-view-macro"),
            "profiles": document.getElementById("screen-view-profiles"),
            8: document.getElementById("screen-view-volume")
        };
    }

    const sId = appState.current_state_id;

    let targetKey = sId;
    if (appState.mode_transition_target) {
        targetKey = "trans";
    } else if (appState.is_in_profile_carousel) {
        targetKey = "profiles";
    }

    if (targetKey !== lastOledViewKey || force) {
        Object.values(cachedOledViews).forEach(v => {
            if (v) v.classList.add("hidden");
        });
        if (cachedOledViews[targetKey]) {
            cachedOledViews[targetKey].classList.remove("hidden");
        }
        lastOledViewKey = targetKey;
    }

    // View: Boot Infinity Screen (State 0 · pure GPU CSS animation on #boot-infinity-logo)
    if (targetKey === 0) {
        return;
    }

    // View: Mode Transition Screen
    if (targetKey === "trans") {
        const isWork = (appState.mode_transition_target === "macro" || appState.mode_transition_target === "work");
        const transKey = "" + appState.mode_transition_target;
        if (transKey !== lastTransKey || force) {
            lastTransKey = transKey;
            const iconImg = isWork ? "layout.svg" : "clock.svg";
            const iconC = document.getElementById("transition-icon-container");
            if (iconC) iconC.innerHTML = '<img src="icons/pixelarticons/' + iconImg + '" class="w-10 h-10 invert pixelated" alt="Mode">';
            const tTitle = document.getElementById("transition-title");
            if (tTitle) tTitle.innerText = isWork ? "WORK MODE" : "CLOCK MODE";
            const tSub = document.getElementById("transition-subtitle");
            if (tSub) tSub.innerText = isWork ? "16 MACROS READY" : "STANDBY TIME";
        }
        return;
    }

    // View: Profile Carousel Screen (State 4b)
    if (targetKey === "profiles" || appState.is_in_profile_carousel) {
        const count = (PROFILES && PROFILES.length > 0) ? PROFILES.length : 1;
        const curIdx = ((appState.profile_scroll_index % count) + count) % count;
        const p = PROFILES[curIdx] || PROFILES[0];
        const rawIcon = p.icon || "layout.svg";
        const cleanIcon = rawIcon.endsWith(".svg") ? rawIcon : rawIcon + ".svg";
        const carKey = curIdx + "_" + p.id + "_" + p.name + "_" + cleanIcon;
        if (carKey !== lastCarouselKey || force) {
            lastCarouselKey = carKey;
            const idxEl = document.getElementById("profile-scroll-idx");
            if (idxEl) idxEl.innerText = `PROFIL ${String(curIdx + 1).padStart(2, '0')}/${String(count).padStart(2, '0')}`;
            const iconC = document.getElementById("profile-scroll-icon");
            if (iconC) {
                iconC.innerHTML = `<img src="icons/pixelarticons/${cleanIcon}" class="w-11 h-11 invert pixelated" alt="${p.name}">`;
            }
            const nameEl = document.getElementById("profile-scroll-name");
            if (nameEl) nameEl.innerText = p.name.toUpperCase();
        }
        return;
    }

    // View: Clock Screen (State 1)
    if (targetKey === 1) {
        const now = new Date();
        const curSec = now.getSeconds();
        const curMin = now.getMinutes();

        if (curSec !== lastClockSec || force) {
            lastClockSec = curSec;
            if (curMin !== lastClockMin || force) {
                lastClockMin = curMin;
                const hrs = String(now.getHours()).padStart(2, '0');
                const mins = String(curMin).padStart(2, '0');
                const digitEl = document.getElementById("clock-digits-display");
                if (digitEl) digitEl.innerText = hrs + ":" + mins;
            }
            const secEl = document.getElementById("clock-seconds-display");
            if (secEl) secEl.innerText = "· " + String(curSec).padStart(2, '0') + " ·";
        }
        return;
    }

    // View: Macro Screen (State 4)
    if (targetKey === 4) {
        const prof = appState.active_profile;
        const slotIdx = appState.macro_slot_index % 16;
        const isHome = (slotIdx === 15);
        const slot = isHome 
            ? { name: "Home", icon: "home.svg", shortcut: "State 1" } 
            : (prof.macros[slotIdx] || { name: "Makro " + (slotIdx + 1), icon: "zap.svg" });
        const iconName = isHome ? "home.svg" : (slot.icon || "zap.svg");
        const macroKey = prof.id + "_" + slotIdx + "_" + slot.name + "_" + iconName;

        if (macroKey !== lastMacroKey || force) {
            lastMacroKey = macroKey;

            const hdr = document.getElementById("macro-app-header");
            if (hdr) {
                hdr.innerText = prof.name.toUpperCase() + " [" + (slotIdx + 1) + "/16]";
            }

            const iconC = document.getElementById("macro-icon-container");
            if (iconC) {
                const cleanIcon = iconName.endsWith(".svg") ? iconName : iconName + ".svg";
                iconC.innerHTML = '<img src="icons/pixelarticons/' + cleanIcon + '" class="w-10 h-10 invert pixelated" alt="Icon">';
            }
            
            const lbl = document.getElementById("macro-slot-label");
            if (lbl) {
                lbl.innerText = isHome ? "HOME" : (slot.name || ("MAKRO " + (slotIdx + 1))).toUpperCase();
            }
        }
        return;
    }

    // View: Volume Screen removed (User requested no volume control on device)
}

// Silky Smooth 60 FPS Render Loop
function loop(timestamp) {
    requestAnimationFrame(loop);
    if (document.hidden) return;

    if (timestamp && (timestamp - lastRenderTimestamp < 20)) return;
    lastRenderTimestamp = timestamp;

    animFrameCount++;

    if (currentTab === "marketplace") return;

    updateOledScreen();
    updateEmbeddedLeds();
}

// Mode Toggle via Hold-to-Charge Animation
function animateHoldChargeToggleMode() {
    if (appState.is_charging_hold) return;
    appState.is_charging_hold = true;
    appState.hold_charge_level = 0;
    
    // Toggle between Clock (State 1) and Macro mode (State 4)
    const targetStateId = (appState.current_state_id === 1) ? 4 : 1;
    appState.mode_transition_target = (targetStateId === 4) ? "macro" : "clock";

    const chargeInterval = setInterval(() => {
        appState.hold_charge_level++;
        if (appState.hold_charge_level >= 16) {
            clearInterval(chargeInterval);
            appState.is_charging_hold = false;
            appState.current_state_id = targetStateId;

            showToast(t(targetStateId === 4 ? "macro_mode_toast" : "clock_mode_toast"), "success");

            setTimeout(() => {
                appState.mode_transition_target = null;
                switchTab(targetStateId === 4 ? "macro" : "clock");
                updateOledScreen(true);
                updateEmbeddedLeds(true);
            }, 600);
        }
    }, 35);
}

// Macro Execution
function executeMacroSlot(slotIndex) {
    if (slotIndex % 16 === 15) {
        showToast(t("home_toast"), "info");
        switchTab("clock");
    updateConnectionUI(appState.connection_type || "usb");
        return;
    }

    const prof = appState.active_profile;
    const macro = prof.macros[slotIndex % 16];
    if (!macro) return;

    // Pulse OLED chamber bezel
    const oled = document.getElementById("oled-screen");
    if (oled) {
        oled.style.boxShadow = "0 0 0 6px #00ead0, inset 0 0 25px rgba(0, 234, 208, 0.4)";
        setTimeout(() => {
            oled.style.boxShadow = "";
        }, 220);
    }

    // Flash matching LED
    const ledGlow = cachedLeds[slotIndex % 16];
    if (ledGlow) {
        ledGlow.style.transform = "scale(1.7)";
        ledGlow.style.opacity = "1.0";
        setTimeout(() => {
            ledGlow.style.transform = "scale(1.35)";
        }, 240);
    }

    showToast(t("action_executed", { name: translateCatalogText(macro.name), action: macro.shortcut || t("drawer_action_type") }), "success");
}

// Direct Mouse Interactions on the Knob
function setupDirectMouseKnobInteractions() {
    const knob = document.getElementById("interactive-knob-container");
    if (!knob) return;

    // Mouse Wheel on Knob & Center Stage
    function handleKnobWheel(e) {
        if (isMorphMode) return;

        const delta = e.deltaY !== 0 ? e.deltaY : e.deltaX;
        if (delta === 0) return;

        // Profile Carousel Active: Spin through profiles!
        if (appState.is_in_profile_carousel) {
            e.preventDefault();
            e.stopPropagation();
            const count = (PROFILES && PROFILES.length > 0) ? PROFILES.length : 1;
            if (delta > 0) {
                appState.profile_scroll_index = (appState.profile_scroll_index + 1) % count;
            } else {
                appState.profile_scroll_index = (appState.profile_scroll_index - 1 + count) % count;
            }
            updateOledScreen(true);
            updateEmbeddedLeds(true);
            return;
        }

        if (appState.current_state_id === 4) {
            e.preventDefault();
            e.stopPropagation();
            // Macro Mode: cycle through 16 macro slots (1 macro per LED!)
            if (delta > 0) {
                appState.macro_slot_index = (appState.macro_slot_index + 1) % 16;
            } else {
                appState.macro_slot_index = (appState.macro_slot_index - 1 + 16) % 16;
            }
            updateOledScreen(true);
            updateEmbeddedLeds(true);
            return;
        }
    }

    const centerWrap = document.getElementById("knob-center-wrapper");
    if (centerWrap) {
        centerWrap.addEventListener("wheel", handleKnobWheel, { passive: false });
    } else {
        knob.addEventListener("wheel", handleKnobWheel, { passive: false });
    }

    // Mouse Click & Long-Press (Hold-to-charge) & Double Click
    let holdTimer = null;
    let isHolding = false;
    let clickTimeout = null;
    let clickCount = 0;
    let lastDoubleClickTime = 0;

    function handleKnobDoubleClick() {
        const now = Date.now();
        if (now - lastDoubleClickTime < 500) return;
        lastDoubleClickTime = now;

        if (appState.is_in_profile_carousel) {
            // Double-click inside carousel: cancel and return to Macro Mode
            appState.is_in_profile_carousel = false;
            updateOledScreen(true);
            updateEmbeddedLeds(true);
            showToast(t("carousel_closed"), "info");
            return;
        }

        if (appState.current_state_id === 4) {
            // Double-click in Macro Mode: Enter Profile Carousel Browser!
            appState.is_in_profile_carousel = true;
            const curId = appState.active_profile ? appState.active_profile.id : (PROFILES[0] ? PROFILES[0].id : "");
            const curIdx = PROFILES.findIndex(p => p.id === curId);
            appState.profile_scroll_index = (curIdx >= 0) ? curIdx : 0;
            updateOledScreen(true);
            updateEmbeddedLeds(true);
            showToast(t("carousel_open"), "info");
        }
    }

    knob.addEventListener("mousedown", (e) => {
        if (e.button !== 0) return;
        if (isMorphMode) {
            revertMorphSequence();
            return;
        }
        isHolding = false;

        holdTimer = setTimeout(() => {
            isHolding = true;
            animateHoldChargeToggleMode();
        }, 550);
    });

    knob.addEventListener("mouseup", (e) => {
        if (e.button !== 0) return;
        clearTimeout(holdTimer);

        if (isHolding) {
            isHolding = false;
            return;
        }

        clickCount++;
        if (clickCount === 1) {
            clickTimeout = setTimeout(() => {
                clickCount = 0;
                // Single Click in Profile Carousel: Confirm and activate profile!
                if (appState.is_in_profile_carousel) {
                    const count = (PROFILES && PROFILES.length > 0) ? PROFILES.length : 1;
                    const curIdx = ((appState.profile_scroll_index % count) + count) % count;
                    const selected = PROFILES[curIdx];
                    if (selected) {
                        selectProfile(selected.id);
                    }
                    appState.is_in_profile_carousel = false;
                    updateOledScreen(true);
                    updateEmbeddedLeds(true);
                    return;
                }

                // Single Click Actions
                if (appState.current_state_id === 4) {
                    if (appState.macro_slot_index % 16 === 15) {
                        showToast(t("home_toast"), "info");
                        switchTab("clock");
                    } else {
                        executeMacroSlot(appState.macro_slot_index);
                    }
                } else if (appState.current_state_id === 1) {
                    appState.current_state_id = 4;
                    switchTab("macro");
                }
            }, 260);
        } else if (clickCount >= 2) {
            clearTimeout(clickTimeout);
            clickCount = 0;
            handleKnobDoubleClick();
        }
    });

    knob.addEventListener("dblclick", (e) => {
        e.preventDefault();
    });

    knob.addEventListener("mouseleave", () => {
        clearTimeout(holdTimer);
    });
}

// ============================================================
// 4. 3D MORPH ANIMATION & 16-CHANNEL MACRO STUDIO DRAWER
// ============================================================

function toggleMorphMode() {
    if (isMorphAnimating) return;
    if (!isMorphMode) {
        startMorphSequence();
    } else {
        revertMorphSequence();
    }
}

function startMorphSequence() {
    if (isMorphAnimating) return;
    isMorphAnimating = true;
    isMorphMode = true;
    appState.is_morphing = true;
    appState.is_morphed = true;

    const knob = document.getElementById("interactive-knob-container");
    const halo = document.getElementById("knob-halo-container");
    const oled = halo ? halo.querySelector(".oled-chamber-bezel") : null;
    const editPin = document.getElementById("macro-edit-pin");
    const btnLabel = document.getElementById("morph-btn-label");
    const btnIndicator = document.getElementById("morph-btn-indicator");

    if (btnLabel) btnLabel.innerText = "Morph beenden · Zurück";
    if (btnIndicator) {
        btnIndicator.className = "w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)] animate-pulse";
    }
    if (editPin) editPin.classList.add("opacity-0", "pointer-events-none");

    // Step 1: Graceful OLED screen shutoff + diffuser fade (only when 3D WebGL knob replaces 2D Digital Twin)
    const has3DKnob = !!(window.knob3D && window.knob3D.isLoaded);
    if (has3DKnob) {
        if (oled) oled.classList.add("screen-off");
        if (halo) halo.classList.add("diffuser-dark");

        // Symmetrical LED power-off: Ausklingen einzeln paarweise aus der Mitte nach unten
        const ledSymmetricPairs = [
            [0],
            [1, 15],
            [2, 14],
            [3, 13],
            [4, 12],
            [5, 11],
            [6, 10],
            [7, 9],
            [8]
        ];

        if (cachedLeds && cachedLeds.length >= 16) {
            ledSymmetricPairs.forEach((pair, stepIndex) => {
                setTimeout(() => {
                    pair.forEach(ledIdx => {
                        const glow = cachedLeds[ledIdx];
                        if (glow) {
                            glow.style.transition = "opacity 240ms cubic-bezier(0.4, 0, 0.2, 1)";
                            glow.style.opacity = "0";
                        }
                    });
                }, stepIndex * 28);
            });
        }
    }

    // Step 2: GPU-composited Knob Morph glide + open Macro Studio Drawer
    const knobCenter = document.getElementById("knob-center-wrapper");
    if (knobCenter) knobCenter.classList.add("knob-drawer-open");

    setTimeout(() => {
        if (window.knob3D && window.knob3D.isLoaded) {
            window.knob3D.startMorph();
            if (knob) {
                knob.style.transition = "opacity 280ms cubic-bezier(0.16, 1, 0.3, 1)";
                knob.style.opacity = "0";
                knob.style.pointerEvents = "none";
            }
        }
        
        openMacroStudioDrawer();

        setTimeout(() => {
            isMorphAnimating = false;
        }, 280);
    }, 120);
}

function revertMorphSequence() {
    if (isMorphAnimating) return;
    isMorphAnimating = true;
    isMorphMode = false;

    const knobCenter = document.getElementById("knob-center-wrapper");
    if (knobCenter) knobCenter.classList.remove("knob-drawer-open");

    const knob = document.getElementById("interactive-knob-container");
    const halo = document.getElementById("knob-halo-container");
    const oled = halo ? halo.querySelector(".oled-chamber-bezel") : null;
    const editPin = document.getElementById("macro-edit-pin");
    const btnLabel = document.getElementById("morph-btn-label");
    const btnIndicator = document.getElementById("morph-btn-indicator");

    if (btnLabel) btnLabel.innerText = "16 Makros bearbeiten · 3D Morph";
    if (btnIndicator) {
        btnIndicator.className = "w-2 h-2 rounded-full bg-logi-teal shadow-[0_0_8px_rgba(0,234,208,0.8)]";
    }

    // Close Studio Drawer
    const drawer = document.getElementById("action-drawer");
    if (drawer) drawer.classList.add("drawer-closed");

    // Phase 1: 3D Knob gleitet zurück zur Mitte und richtet sich gerade aus
    if (window.knob3D && window.knob3D.isLoaded) {
        window.knob3D.revertMorph();
    }

    // Phase 2: Bei Ankunft in der Mitte Digital Twin wieder einblenden & LEDs/Screen aus der Mitte aufblühen lassen
    setTimeout(() => {
        if (knob) {
            knob.style.transition = "opacity 280ms ease";
            knob.style.opacity = "1";
            knob.style.pointerEvents = "auto";
        }
        if (oled) oled.classList.remove("screen-off");
        if (halo) halo.classList.remove("diffuser-dark");

        appState.is_morphing = false;
        appState.is_morphed = false;
        lastStaticLedKey = null;

        const ledSymmetricPairs = [
            [0],
            [1, 15],
            [2, 14],
            [3, 13],
            [4, 12],
            [5, 11],
            [6, 10],
            [7, 9],
            [8]
        ];

        if (cachedLeds && cachedLeds.length >= 16) {
            ledSymmetricPairs.forEach((pair, stepIndex) => {
                setTimeout(() => {
                    pair.forEach(ledIdx => {
                        const glow = cachedLeds[ledIdx];
                        if (glow) {
                            glow.style.transition = "opacity 200ms ease";
                            glow.style.opacity = (ledIdx === appState.macro_slot_index % 16) ? "1.0" : "0.18";
                        }
                    });
                }, stepIndex * 24);
            });
        }

        if (editPin && currentTab === "macro") {
            editPin.classList.remove("opacity-0", "pointer-events-none");
        }

        setTimeout(() => {
            isMorphAnimating = false;
            updateOledScreen(true);
            updateEmbeddedLeds(true);
        }, 320);
    }, 420);
}

function openMacroStudioDrawer() {
    const drawer = document.getElementById("action-drawer");
    if (!drawer) return;

    selectedEditSlot = appState.macro_slot_index % 16;
    renderMacroSlotsChips();
    populateMacroEditorForm(selectedEditSlot);

    const badge = document.getElementById("drawer-active-profile-badge");
    if (badge) badge.innerText = appState.active_profile.name;

    drawer.classList.remove("drawer-closed");
    sendLiveMacroUpdateToHardware(selectedEditSlot);
}

function closeControlDrawer() {
    if (isMorphMode) {
        revertMorphSequence();
    } else {
        const drawer = document.getElementById("action-drawer");
        if (drawer) drawer.classList.add("drawer-closed");
    }
}

// 16 Slot Chips Selector inside Drawer
function renderMacroDrawerSlots() {
    renderMacroSlotsChips();
}

function isSolidTealBackground(el) {
    if (!el || !el.classList) return false;
    // Red / Home buttons are never teal
    if (el.classList.contains("bg-[#ef4444]") || el.classList.contains("bg-red-500")) return false;
    // Marketplace back button orb is dark charcoal, never teal!
    if (el.id === "marketplace-back-btn" || el.closest && el.closest("#marketplace-back-btn")) return false;
    // Active pill
    if (el.classList.contains("active-pill")) return true;
    if (el.classList.contains("tile-active")) return true;
    // Exact classes (whole token, never hover: or active: pseudo classes)
    if (el.classList.contains("bg-[#00ead0]") || el.classList.contains("bg-logi-teal")) return true;
    return false;
}

function enforceIconColors() {
    try {
        const allPixelatedImgs = document.querySelectorAll('img.pixelated, .icon-white, .icon-black');
        allPixelatedImgs.forEach(img => {
            if (img.classList.contains('kb-key-icon') || img.classList.contains('kb-key-subicon')) return;
            if (img.closest('.hidden')) return;
            // OLED chamber bezel in Digital Twin is ALWAYS pure white
            if (img.closest('.oled-chamber-bezel, #interactive-knob-container')) {
                if (!img.classList.contains('icon-white')) {
                    img.style.setProperty('filter', 'invert(1) brightness(1.15)', 'important');
                    img.classList.remove('icon-black');
                    img.classList.add('icon-white');
                }
                return;
            }

            // Marketplace back orb button icon is ALWAYS pure white
            if (img.closest('#marketplace-back-btn')) {
                if (!img.classList.contains('icon-white')) {
                    img.style.setProperty('filter', 'invert(1) brightness(1.15)', 'important');
                    img.classList.remove('icon-black');
                    img.classList.add('icon-white');
                }
                return;
            }

            // Red / Home buttons ALWAYS stay pure white
            if (img.closest('button[class*="bg-[#ef4444]"], button[class*="bg-red-"]')) {
                if (!img.classList.contains('icon-white')) {
                    img.style.setProperty('filter', 'invert(1) brightness(1.15)', 'important');
                    img.classList.remove('icon-black');
                    img.classList.add('icon-white');
                }
                return;
            }

            // Walk up ancestors to check for solid teal fill (using exact classList token)
            let curr = img.parentElement;
            let isInsideTeal = false;
            while (curr && curr !== document.body) {
                if (isSolidTealBackground(curr)) {
                    isInsideTeal = true;
                    break;
                }
                curr = curr.parentElement;
            }

            if (isInsideTeal) {
                img.style.setProperty('filter', 'brightness(0) invert(0)', 'important');
                img.classList.remove('icon-white');
                img.classList.add('icon-black');
            } else {
                img.style.setProperty('filter', 'invert(1) brightness(1.15)', 'important');
                img.classList.remove('icon-black');
                img.classList.add('icon-white');
            }
        });
    } catch (e) {}
}

function renderMacroSlotsChips() {
    const container = document.getElementById("macro-slots-chips-container");
    if (!container) return;

    const prof = appState.active_profile;
    container.innerHTML = prof.macros.map((m, idx) => {
        const isSelected = (idx === selectedEditSlot);
        const isHome = (idx === 15);
        const padIdx = String(idx + 1).padStart(2, "0");
        let btnClass = "";
        let homeIconStyle = "";
        let homeIconClass = "";
        if (isSelected) {
            btnClass = isHome 
                ? "bg-[#ef4444] text-white shadow-md shadow-red-500/30 scale-105 rounded-full font-bold active-pill" 
                : "bg-[#00ead0] text-black shadow-md shadow-[#00ead0]/20 scale-105 rounded-full font-bold active-pill";
            homeIconStyle = isHome ? "filter: invert(1) brightness(1.15) !important;" : "filter: brightness(0) invert(0) !important;";
            homeIconClass = isHome ? "" : "icon-black";
        } else {
            btnClass = isHome 
                ? "bg-[#401818] hover:bg-[#521e1e] text-red-300 rounded-full" 
                : "bg-[#24242c] hover:bg-[#303038] text-slate-300 rounded-full";
            homeIconStyle = "filter: invert(1) brightness(1.15) !important;";
            homeIconClass = "";
        }
        const innerContent = isHome 
            ? '<img src="icons/pixelarticons/home.svg" class="w-3.5 h-3.5 pixelated mr-0.5 ' + homeIconClass + '" style="' + homeIconStyle + '" alt="Home">16' 
            : padIdx;
        return '<button type="button" data-click="selectMacroSlot(' + idx + ')" class="h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all cursor-pointer ' + btnClass + '">' + innerContent + '</button>';
    }).join("");

    const indicator = document.getElementById("selected-slot-indicator");
    if (indicator) {
        indicator.innerText = (selectedEditSlot === 15)
            ? t("home_slot_label")
            : t("slot_label", { slot: String(selectedEditSlot + 1).padStart(2, "0") });
    }
    enforceIconColors();
}

function selectMacroSlot(idx) {
    selectedEditSlot = idx;
    appState.macro_slot_index = idx;
    renderMacroSlotsChips();
    populateMacroEditorForm(idx);
    updateOledScreen(true);
    updateEmbeddedLeds(true);
    sendLiveMacroUpdateToHardware(idx);
}

function populateMacroEditorForm(idx) {
    const prof = appState.active_profile;
    const isHome = (idx === 15);
    const m = prof.macros[idx] || {};

    const nameInput = document.getElementById("edit-macro-name");
    if (nameInput) {
        nameInput.value = isHome ? "Home" : (m.name || "");
        nameInput.disabled = isHome;
    }

    const shortcutInput = document.getElementById("edit-macro-shortcut");
    if (shortcutInput) {
        shortcutInput.value = isHome ? t("home_shortcut_label") : (m.shortcut || "");
        shortcutInput.disabled = isHome;
    }

    const descInput = document.getElementById("edit-macro-desc");
    if (descInput) {
        descInput.value = isHome ? t("home_description") : (m.desc || "");
        descInput.disabled = isHome;
    }

    const sysSelect = document.getElementById("edit-macro-system");
    if (sysSelect) {
        sysSelect.value = isHome ? "State 1" : (m.shortcut || "Play / Pause");
        sysSelect.disabled = isHome;
    }

    const textInput = document.getElementById("edit-macro-text");
    if (textInput) {
        textInput.value = isHome ? "" : (m.shortcut || "");
        textInput.disabled = isHome;
    }

    setActionType(isHome ? "action" : (m.type || "shortcut"), false);
    populateIconPickerGrid(isHome ? "home.svg" : (m.icon || "zap.svg"));
    populateColorPickerRow(isHome ? "#ef4444" : (m.color || prof.color || "#00ead0"));
}

function setActionType(type, save = true) {
    const btnShortcut = document.getElementById("type-btn-shortcut");
    const btnAction = document.getElementById("type-btn-action");
    const btnText = document.getElementById("type-btn-text");
    const shortField = document.getElementById("field-shortcut-container");
    const actionField = document.getElementById("field-action-container");
    const textField = document.getElementById("field-text-container");

    [btnShortcut, btnAction, btnText].forEach(b => {
        if (b) {
            b.className = "px-4 py-2 rounded-full text-center text-xs font-semibold text-slate-300 bg-[#222228] hover:bg-[#2c2c34] transition cursor-pointer";
        }
    });

    const activeBtn = (type === "shortcut") ? btnShortcut : (type === "action" ? btnAction : btnText);
    if (activeBtn) {
        activeBtn.className = "px-4 py-2 rounded-full text-center text-xs font-extrabold transition cursor-pointer bg-[#00ead0] text-black shadow-sm active-pill";
    }

    if (shortField) shortField.classList.toggle("hidden", type !== "shortcut");
    if (actionField) actionField.classList.toggle("hidden", type !== "action");
    if (textField) textField.classList.toggle("hidden", type !== "text");

    if (save) {
        const prof = appState.active_profile;
        if (prof.macros[selectedEditSlot]) {
            prof.macros[selectedEditSlot].type = type;
            onMacroFormChange();
        }
    }
}

function recordMacroKey(e) {
    e.preventDefault();
    if (e.key === "Tab") return;

    const parts = [];
    if (e.ctrlKey) parts.push("Ctrl");
    if (e.altKey) parts.push("Alt");
    if (e.shiftKey) parts.push("Shift");
    if (e.metaKey) parts.push((/Mac|iPhone|iPad/i.test(navigator.platform || "")) ? "Cmd" : "Win");

    let keyName = e.key;
    if (["Control", "Alt", "Shift", "Meta"].includes(keyName)) {
        keyName = "";
    } else {
        if (keyName === " ") keyName = "Space";
        if (keyName.length === 1) keyName = keyName.toUpperCase();
    }

    if (keyName) parts.push(keyName);
    const combo = parts.join(" + ");
    if (combo) {
        const inp = document.getElementById("edit-macro-shortcut");
        if (inp) inp.value = combo;
        onMacroFormChange();
    }
}

function renderMacroIconCategories() {
    const bar = document.getElementById("macro-icon-category-bar");
    if (!bar) return;

    const cats = [
        { id: "all", label: "Alle" },
        { id: "actions", label: "Aktionen" },
        { id: "general", label: "Allgemein" },
        { id: "devices", label: "Hardware" },
        { id: "media", label: "Media & Audio" },
        { id: "arrows", label: "Pfeile" },
        { id: "tech", label: "Tech & Dev" }
    ];

    bar.innerHTML = cats.map(c => {
        const isSel = (c.id === macroIconCategory);
        const selClass = isSel ? "bg-[#00ead0] text-black font-extrabold active-pill" : "bg-[#24242c] hover:bg-[#303038] text-slate-200 font-semibold";
        return '<button type="button" data-click="setMacroIconCategory(\'' + c.id + '\')" class="px-2.5 py-1 rounded-full text-[10px] whitespace-nowrap transition cursor-pointer ' + selClass + '">' + c.label + '</button>';
    }).join("");
}

function setMacroIconCategory(cat) {
    macroIconCategory = cat;
    macroIconDisplayLimit = 96;
    renderMacroIconCategories();
    const query = document.getElementById("macro-icon-search-input")?.value || "";
    renderMacroIconPickerGrid(query);
}

function filterMacroIcons(query) {
    macroIconSearchQuery = query;
    macroIconDisplayLimit = 96;
    renderMacroIconPickerGrid(query);
}

function loadMoreMacroIcons() {
    macroIconDisplayLimit += 96;
    const query = document.getElementById("macro-icon-search-input")?.value || "";
    renderMacroIconPickerGrid(query);
}

function populateIconPickerGrid(activeIcon) {
    macroIconDisplayLimit = 96;
    renderMacroIconCategories();
    const searchInp = document.getElementById("macro-icon-search-input");
    const query = searchInp ? searchInp.value : "";
    renderMacroIconPickerGrid(query, activeIcon);
}

function renderMacroIconPickerGrid(query = "", overrideActive = null) {
    const grid = document.getElementById("macro-icon-picker-grid");
    if (!grid) return;

    const prof = appState.active_profile;
    const currentMacro = (prof.macros && prof.macros[selectedEditSlot]) ? prof.macros[selectedEditSlot] : {};
    const activeIcon = overrideActive || currentMacro.icon || "zap.svg";
    const cleanActive = activeIcon.endsWith(".svg") ? activeIcon : activeIcon + ".svg";

    // Update selected preview indicator
    const previewImg = document.getElementById("macro-icon-preview-mini");
    const previewName = document.getElementById("macro-icon-name-mini");
    if (previewImg) previewImg.src = "icons/pixelarticons/" + cleanActive;
    if (previewName) previewName.innerText = cleanActive;

    const q = query.trim().toLowerCase();

    let list = [];
    if (FULL_ICON_LIBRARY && FULL_ICON_LIBRARY.length > 0) {
        const filteredFiles = FULL_ICON_LIBRARY.filter(rawItem => {
            const item = typeof rawItem === "string" ? normalizeIconCatalogEntry(rawItem) : rawItem;
            if (!item || !item.name) return false;
            const cat = item.category || classifyPixelarticonCategory(item.name);
            const matchesCat = (macroIconCategory === "all" || cat === macroIconCategory);
            const matchesQuery = !q ||
                item.name.toLowerCase().includes(q) ||
                (item.keywords && item.keywords.toLowerCase().includes(q)) ||
                (item.label && item.label.toLowerCase().includes(q));
            return matchesCat && matchesQuery;
        }).map(rawItem => (typeof rawItem === "string" ? (rawItem.endsWith(".svg") ? rawItem : rawItem + ".svg") : rawItem.file));

        // Put curated diverse icons first when browsing "all" without search
        if (macroIconCategory === "all" && !q) {
            const seen = new Set(AVAILABLE_ICONS);
            list = AVAILABLE_ICONS.concat(filteredFiles.filter(f => !seen.has(f)));
        } else {
            list = filteredFiles;
        }
    } else {
        list = AVAILABLE_ICONS.filter(f => !q || f.toLowerCase().includes(q));
    }

    // Always ensure the active icon is displayed at top if not matched by search
    if (cleanActive && !list.includes(cleanActive)) {
        list.unshift(cleanActive);
    }

    const displayList = list.slice(0, macroIconDisplayLimit);

    if (displayList.length === 0) {
        grid.innerHTML = '<div class="col-span-full py-6 text-center text-slate-500 text-xs font-semibold">' + t("no_icons", { query: escapeHtml(query) }) + '</div>';
        return;
    }

    grid.innerHTML = displayList.map(iconFile => {
        const isSel = (iconFile === cleanActive);
        const selClass = isSel 
            ? "bg-[#00ead0] text-black shadow-[0_0_8px_rgba(0,234,208,0.6)] font-extrabold active-pill" 
            : "bg-[#24242c] hover:bg-[#303038] text-white";
        const invStyle = isSel 
            ? "filter: brightness(0) invert(0) !important;" 
            : "filter: invert(1) brightness(1.15) !important;";
        const invClass = isSel ? "icon-black" : "icon-white";
        return '<button type="button" data-click="selectMacroIcon(\'' + iconFile + '\')" class="w-8 h-8 rounded-lg flex items-center justify-center p-1.5 transition cursor-pointer ' + selClass + '" title="' + iconFile + '"><img src="icons/pixelarticons/' + iconFile + '" class="w-full h-full pixelated ' + invClass + '" style="' + invStyle + '" alt="Icon"></button>';
    }).join("");

    if (list.length > macroIconDisplayLimit) {
        const remaining = list.length - macroIconDisplayLimit;
        grid.innerHTML += '<button type="button" data-click="loadMoreMacroIcons()" class="col-span-full mt-1 py-1.5 px-3 rounded-lg bg-[#24242c] hover:bg-[#303038] text-[10px] text-[#00ead0] font-semibold cursor-pointer transition">' + t("more_icons", { count: Math.min(96, remaining), remaining }) + '</button>';
    }

    enforceIconColors();
}

function selectMacroIcon(iconFile) {
    const prof = appState.active_profile;
    if (prof.macros[selectedEditSlot]) {
        prof.macros[selectedEditSlot].icon = iconFile;
    }
    saveInstalledProfiles();
    const clean = iconFile.endsWith(".svg") ? iconFile : iconFile + ".svg";
    const previewImg = document.getElementById("macro-icon-preview-mini");
    const previewName = document.getElementById("macro-icon-name-mini");
    if (previewImg) previewImg.src = "icons/pixelarticons/" + clean;
    if (previewName) previewName.innerText = clean;

    const query = document.getElementById("macro-icon-search-input")?.value || "";
    renderMacroIconPickerGrid(query, iconFile);
    updateOledScreen(true);
    sendLiveMacroUpdateToHardware(selectedEditSlot);
}

function populateColorPickerRow(activeHex) {
    const row = document.getElementById("macro-color-picker-row");
    if (!row) return;

    row.innerHTML = AVAILABLE_COLORS.map(c => {
        const isSel = (c.hex.toLowerCase() === activeHex.toLowerCase());
        const selClass = isSel ? "ring-2 ring-white scale-110 shadow-lg" : "hover:scale-105 opacity-80";
        return '<button type="button" data-click="selectMacroColor(\'' + c.hex + '\')" class="w-6 h-6 rounded-full transition-all cursor-pointer ' + selClass + '" style="background-color: ' + c.hex + ';" title="' + c.name + '"></button>';
    }).join("");
}

function selectMacroColor(hex) {
    const prof = appState.active_profile;
    if (prof.macros[selectedEditSlot]) {
        prof.macros[selectedEditSlot].color = hex;
    }
    populateColorPickerRow(hex);
    updateEmbeddedLeds(true);
    sendLiveMacroUpdateToHardware(selectedEditSlot);
}

function onMacroFormChange() {
    const prof = appState.active_profile;
    const m = prof.macros[selectedEditSlot];
    if (!m) return;

    const nameInput = document.getElementById("edit-macro-name");
    const shortcutInput = document.getElementById("edit-macro-shortcut");
    const sysSelect = document.getElementById("edit-macro-system");
    const textInput = document.getElementById("edit-macro-text");
    const descInput = document.getElementById("edit-macro-desc");

    if (nameInput) m.name = nameInput.value;
    if (m.type === "action" && sysSelect) {
        m.shortcut = sysSelect.value;
    } else if (m.type === "text" && textInput) {
        m.shortcut = textInput.value;
    } else if (shortcutInput) {
        m.shortcut = shortcutInput.value;
    }
    if (descInput) m.desc = descInput.value;

    updateOledScreen(true);
    sendLiveMacroUpdateToHardware(selectedEditSlot);
}

function testCurrentEditedMacro() {
    if (selectedEditSlot === 15) {
        showToast(t("home_slot_toast"), "info");
        revertMorphSequence();
        switchTab("clock");
        return;
    }
    executeMacroSlot(selectedEditSlot);
}

function resetCurrentSlotToDefault() {
    const prof = appState.active_profile;
    if (selectedEditSlot === 15) {
        prof.macros[15] = {
            slot: 16,
            name: "Home",
            icon: "home.svg",
            shortcut: "State 1",
            type: "action",
            color: "#ef4444",
            desc: "Zurück zur Uhr / Home (State 1)"
        };
        populateMacroEditorForm(15);
        showToast(t("home_slot_reset"), "success");
        updateOledScreen(true);
        updateEmbeddedLeds(true);
        return;
    }
    const preset = (typeof MARKETPLACE_CATALOG !== "undefined")
        ? MARKETPLACE_CATALOG.find(item =>
            String(item.id) === String(prof.id) ||
            String(item.name || "").trim().toLowerCase() === String(prof.name || "").trim().toLowerCase()
        )
        : null;
    const presetSlot = preset && Array.isArray(preset.macros) ? preset.macros[selectedEditSlot] : null;
    if (presetSlot) {
        prof.macros[selectedEditSlot] = JSON.parse(JSON.stringify(presetSlot));
    } else {
        prof.macros[selectedEditSlot] = {
            slot: selectedEditSlot + 1,
            name: "Makro " + (selectedEditSlot + 1),
            shortcut: "",
            icon: "zap.svg",
            type: "shortcut",
            color: prof.color || "#00ead0",
            desc: "Standard-Makro"
        };
    }
    saveInstalledProfiles();
    populateMacroEditorForm(selectedEditSlot);
    sendLiveMacroUpdateToHardware(selectedEditSlot);
    showToast(t("slot_reset", { slot: selectedEditSlot + 1 }), "success");
    updateOledScreen(true);
    updateEmbeddedLeds(true);
}

// ============================================================
// 5. OFFICIAL 10-PROFILE MARKETPLACE ENGINE
// ============================================================

function renderMarketplaceView() {
    renderMarketplaceCategories();
    renderMarketplaceCards("");
}

function renderMarketplaceCategories() {
    const bar = document.getElementById("marketplace-category-bar");
    if (!bar) return;

    const categories = [
        { id: "all", label: t("category_all", { count: MARKETPLACE_CATALOG.length }) },
        { id: "creative", label: t("category_creative") },
        { id: "3d", label: t("category_3d") },
        { id: "developer", label: t("category_developer") },
        { id: "gaming", label: t("category_gaming") },
        { id: "music", label: t("category_music") },
        { id: "streaming", label: t("category_streaming") },
        { id: "productivity", label: t("category_productivity") },
        { id: "browser", label: t("category_browser") }
    ];

    bar.innerHTML = categories.map(c => {
        const isSel = (c.id === activeMarketplaceCategory);
        const selClass = isSel ? "bg-logi-teal text-black shadow-sm" : "bg-white/5 hover:bg-white/10 text-slate-300";
        return '<button type="button" data-click="filterMarketplaceCategory(\'' + c.id + '\')" class="px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ' + selClass + '">' + c.label + '</button>';
    }).join("");
}

function filterMarketplaceCategory(catId) {
    activeMarketplaceCategory = catId;
    renderMarketplaceCategories();
    const query = document.getElementById("marketplace-search-input")?.value || "";
    renderMarketplaceCards(query);
}

function filterMarketplaceCards(query) {
    renderMarketplaceCards(query);
}

function renderMarketplaceCards(query = "") {
    const grid = document.getElementById("marketplace-grid");
    if (!grid) return;

    const q = query.trim().toLowerCase();
    const filtered = MARKETPLACE_CATALOG.filter(item => {
        const matchesCat = activeMarketplaceCategory === "all" || item.category === activeMarketplaceCategory;
        const matchesQuery = !q || item.name.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q) || item.samplePills.some(p => p.toLowerCase().includes(q));
        return matchesCat && matchesQuery;
    });

    if (filtered.length === 0) {
        grid.innerHTML = '<div class="col-span-full py-16 text-center text-slate-400"><img src="icons/pixelarticons/search.svg" class="w-8 h-8 pixelated mx-auto mb-2 opacity-50" alt="Not found"><p class="text-sm font-semibold">' + t("no_profiles", { query: escapeHtml(query) }) + '</p><p class="text-xs text-slate-500 mt-1">' + t("try_other_search") + '</p></div>';
        return;
    }

    grid.innerHTML = filtered.map(item => {
        const isInstalled = PROFILES.some(p => p.id === item.id);
        const isActive = (appState.active_profile_id === item.id);

        const btnClass = isActive
            ? "bg-[#103a2e] text-[#34d399] cursor-default rounded-full"
            : (isInstalled ? "bg-[#282832] hover:bg-[#343440] text-white rounded-full cursor-pointer" : "bg-[#00ead0] text-black hover:brightness-110 shadow-sm active-pill rounded-full cursor-pointer");
        const iconName = isInstalled ? "check.svg" : "download.svg";
        const iconStyle = isInstalled ? (isActive ? "filter: invert(72%) sepia(61%) saturate(465%) hue-rotate(101deg) brightness(95%) contrast(92%) !important;" : "filter: invert(1) brightness(0.9) !important;") : "filter: brightness(0) invert(0) !important;";
        const iconClass = isInstalled ? "" : "icon-black";
        const btnLabel = isActive ? t("active_label") : (isInstalled ? t("activate_profile") : t("install_profile"));
        const btnAttr = isActive
            ? 'disabled title="Dieses Profil ist aktuell aktiv."'
            : 'data-click="installMarketplacePreset(\'' + item.id + '\')"';

        const pillsHtml = item.samplePills.map(pill => {
            return '<span class="text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-[#25252c] text-slate-300">' + pill + '</span>';
        }).join("");

        const uninstallBtnHtml = (isInstalled && PROFILES.length > 1)
            ? '<button type="button" data-click="uninstallProfile(\'' + item.id + '\', event)" title="' + t("remove_profile") + '" aria-label="' + t("remove_profile") + '" class="w-9 h-9 rounded-full bg-[#24242c] hover:bg-rose-500/25 flex items-center justify-center shrink-0 transition cursor-pointer">' +
                '<img src="icons/pixelarticons/trash.svg" class="w-4 h-4 pixelated icon-white" style="filter: invert(1) brightness(1.15) !important;" alt="Remove">' +
              '</button>'
            : '';

        return '<div class="h-full bg-[#18181d] hover:bg-[#1e1e24] rounded-3xl p-5 flex flex-col justify-between transition-all duration-200 group hover:shadow-2xl">' +
            '<div>' +
                '<div class="flex items-start justify-between gap-2">' +
                    '<div class="w-11 h-11 rounded-2xl bg-[#24242c] flex items-center justify-center p-2 group-hover:scale-105 transition-transform shrink-0">' +
                        '<img src="icons/pixelarticons/' + item.icon + '" class="w-6 h-6 pixelated invert icon-white" style="filter: invert(1) brightness(1.15) !important;" alt="' + item.name + '">' +
                    '</div>' +
                    '<div class="flex flex-col items-end gap-1">' +
                        '<span class="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#25252c] text-slate-400">' + t("category_" + item.category) + '</span>' +
                    '</div>' +
                '</div>' +
                '<h3 class="text-sm font-bold text-white tracking-wide mt-3 group-hover:text-logi-teal transition-colors">' + item.name + '</h3>' +
                '<p class="text-[10px] text-slate-400 mt-0.5">' + t("authored_by", { name: item.author }) + '</p>' +
                '<p class="text-xs text-slate-300 mt-2 line-clamp-2 leading-relaxed">' + translateCatalogText(item.desc) + '</p>' +
                '<div class="flex flex-wrap gap-1.5 mt-3">' + pillsHtml + '</div>' +
            '</div>' +
            '<div class="pt-4 mt-4 flex items-center gap-2">' +
                '<button type="button" ' + btnAttr + ' class="flex-1 py-2 rounded-full text-xs font-bold transition flex items-center justify-center space-x-1.5 ' + btnClass + '">' +
                    '<img src="icons/pixelarticons/' + iconName + '" class="w-3.5 h-3.5 pixelated ' + iconClass + '" style="' + iconStyle + '" alt="Action">' +
                    '<span>' + btnLabel + '</span>' +
                '</button>' +
                uninstallBtnHtml +
            '</div>' +
        '</div>';
    }).join("");
    enforceIconColors();
}

function installMarketplacePreset(id) {
    const existing = PROFILES.find(p => p.id === id);
    if (existing) {
        existing.mode = existing.mode || "standard";
        existing.defaultMode = "standard";
        appState.active_profile = existing;
        appState.active_profile_id = existing.id;
        appState.macro_slot_index = 0;
        updateProfileUI();
        syncActivatedProfilesToBackend();
        showToast(t("profile_enabled", { name: existing.name }), "success");
        switchTab("macro");
        return;
    }

    const preset = MARKETPLACE_CATALOG.find(p => p.id === id);
    if (!preset) return;

    const cloned = normalizeProfile(JSON.parse(JSON.stringify(preset)));
    cloned.mode = "standard";
    cloned.defaultMode = "standard";
    PROFILES.push(cloned);
    saveInstalledProfiles();
    appState.active_profile = cloned;
    appState.active_profile_id = cloned.id;
    appState.macro_slot_index = 0;

    updateProfileUI();
    renderMarketplaceCards(document.getElementById("marketplace-search-input")?.value || "");
    syncActivatedProfilesToBackend();
    showToast(t("profile_enabled", { name: cloned.name }), "success");

    switchTab("macro");
}

function uninstallProfile(id, event) {
    if (event) {
        event.stopPropagation();
        event.preventDefault();
    }
    if (PROFILES.length <= 1) {
        showToast(t("min_profile"), "warning");
        return;
    }
    const idx = PROFILES.findIndex(p => p.id === id);
    if (idx === -1) return;
    const removedName = PROFILES[idx].name;
    PROFILES.splice(idx, 1);
    saveInstalledProfiles();

    if (appState.active_profile_id === id) {
        selectProfile(PROFILES[0].id);
    } else {
        updateProfileUI();
    }
    renderProfileDropdownList();
    renderMarketplaceCards(document.getElementById("marketplace-search-input")?.value || "");
    syncActivatedProfilesToBackend();
    showToast(t("profile_deactivated", { name: removedName }), "info");
}
window.uninstallProfile = uninstallProfile;

// ============================================================
// 6. LOGITECH OPTIONS+ NAVIGATION, DEVICE & PROFILE SELECTOR
// ============================================================

function switchTab(tabId) {
    if (currentTab && currentTab !== "marketplace") {
        lastActiveMainTab = currentTab;
    }
    currentTab = tabId;

    const tabs = [
        { id: "clock", label: t("nav_clock"), icon: "clock.svg" },
        { id: "macro", label: t("nav_macro"), icon: "grid-3x3.svg" },
        { id: "marketplace", label: t("nav_marketplace"), icon: "appstore.svg" }
    ];

    tabs.forEach(t => {
        const btn = document.getElementById("nav-tab-" + t.id);
        if (btn) {
            const isActive = (t.id === tabId);
            if (isActive) {
                btn.className = "w-full px-4 py-2.5 rounded-full flex items-center space-x-3 text-xs font-bold transition-all group bg-[#00ead0] text-black shadow-md shadow-[#00ead0]/20 cursor-pointer active-pill";
                btn.innerHTML = '<img src="icons/pixelarticons/' + t.icon + '" class="w-4 h-4 pixelated icon-black" style="filter: brightness(0) invert(0) !important;" alt="' + t.label + '">' +
                    '<span>' + t.label + '</span>';
            } else {
                btn.className = "w-full px-4 py-2.5 rounded-full flex items-center space-x-3 text-xs font-semibold text-slate-300 bg-[#1e1e24] hover:bg-[#282830] transition-all group cursor-pointer";
                btn.innerHTML = '<img src="icons/pixelarticons/' + t.icon + '" class="w-4 h-4 pixelated opacity-70 group-hover:opacity-100" style="filter: invert(1) brightness(1.15) !important;" alt="' + t.label + '">' +
                    '<span>' + t.label + '</span>';
            }
        }
    });

    const mktStage = document.getElementById("marketplace-stage");
    const editPin = document.getElementById("macro-edit-pin");
    const knobCenter = document.getElementById("knob-center-wrapper");

    if (tabId === "marketplace") {
        if (mktStage) {
            mktStage.classList.remove("hidden");
            mktStage.scrollTop = 0;
        }
        const mktScroll = document.getElementById("marketplace-scroll-container");
        if (mktScroll) mktScroll.scrollTop = 0;
        if (editPin) editPin.classList.add("hidden");
        if (knobCenter) { knobCenter.classList.add("hidden"); knobCenter.style.display = "none"; }
        renderMarketplaceView();
        enforceIconColors();
        return;
    }

    if (mktStage) mktStage.classList.add("hidden");
    if (knobCenter) { knobCenter.classList.remove("hidden"); knobCenter.style.display = ""; }

    if (tabId === "macro") {
        appState.mode = "work";
        appState.current_state_id = 4;
        if (editPin && !isMorphMode) editPin.classList.remove("hidden", "opacity-0", "pointer-events-none");
    } else if (tabId === "clock") {
        appState.mode = "work";
        appState.current_state_id = 1;
        if (editPin) editPin.classList.add("hidden");
    }

    updateOledScreen(true);
    updateEmbeddedLeds(true);
    enforceIconColors();
}

function updateProfileUI() {
    const prof = appState.active_profile;
    const nameEl = document.getElementById("active-profile-name");
    const iconEl = document.getElementById("active-profile-icon");
    const drawerBadge = document.getElementById("drawer-active-profile-badge");

    if (nameEl) nameEl.innerText = prof.name;
    if (iconEl) iconEl.src = "icons/pixelarticons/" + prof.icon;
    if (drawerBadge) drawerBadge.innerText = prof.name;

    renderProfileDropdownList();
    updateOledScreen(true);
    updateEmbeddedLeds(true);
    enforceIconColors();
}

function renderProfileDropdownList() {
    const container = document.getElementById("profile-list-container");
    if (!container) return;

    const hintBanner = '<div class="px-3.5 py-2 mb-1.5 flex items-center justify-between text-[11px] text-slate-300 bg-[#222228] rounded-2xl">' +
        '<div class="flex items-center space-x-2 min-w-0">' +
            '<span class="w-1.5 h-1.5 rounded-full bg-[#00ead0] shrink-0"></span>' +
            '<span class="font-medium text-slate-300">' + t("double_click_profile") + '</span>' +
        '</div>' +
        '<span class="text-[10px] text-logi-teal font-bold uppercase tracking-wider bg-[#103a2e] px-2 py-0.5 rounded-full">' + t("active_label") + '</span>' +
    '</div>';

    const items = PROFILES.map(p => {
        const isActive = (p.id === appState.active_profile_id);
        const activeClass = isActive 
            ? "bg-[#00ead0] text-black font-extrabold shadow-sm active-pill rounded-full my-0.5" 
            : "text-slate-200 bg-[#24242c] hover:bg-[#303038] rounded-full my-0.5";
        const iconClass = isActive ? "icon-black" : "icon-white";
        const canDelete = (PROFILES.length > 1);
        const isCustomProfile = (String(p.id || "").startsWith("custom_") || p.author === "Benutzer");
        return '<button type="button" data-click="selectProfile(\'' + p.id + '\')" class="w-full px-4 py-2 text-left text-xs font-semibold flex items-center justify-between transition cursor-pointer ' + activeClass + '">' +
            '<div class="flex items-center space-x-3 min-w-0">' +
                '<img src="icons/pixelarticons/' + p.icon + '" class="w-4 h-4 pixelated shrink-0 ' + iconClass + '" style="' + (isActive ? 'filter: brightness(0) invert(0) !important;' : 'filter: invert(1) brightness(1.15) !important;') + '" alt="' + p.name + '">' +
                '<span class="truncate">' + p.name + '</span>' +
            '</div>' +
            '<div class="flex items-center space-x-1.5 shrink-0">' +
                (isActive ? '<img src="icons/pixelarticons/check.svg" class="w-3.5 h-3.5 pixelated brightness-0" style="filter: brightness(0) invert(0) !important;" alt="Active">' : '') +
                (isCustomProfile ? '<span data-click="renameProfilePrompt(\'' + p.id + '\', event)" class="p-1 hover:text-[#00ead0] opacity-70 hover:opacity-100 transition cursor-pointer" title="Profil umbenennen"><img src="icons/pixelarticons/edit.svg" class="w-3.5 h-3.5 pixelated ' + (isActive ? 'brightness-0' : 'invert') + '" style="' + (isActive ? 'filter: brightness(0) invert(0) !important;' : 'filter: invert(1) brightness(1.15) !important;') + '" alt="Umbenennen"></span>' : '') +
                (canDelete ? '<span data-click="uninstallProfile(\'' + p.id + '\', event)" class="p-1 hover:text-rose-400 opacity-70 hover:opacity-100 transition cursor-pointer" title="' + t("remove_profile") + '"><img src="icons/pixelarticons/trash.svg" class="w-3.5 h-3.5 pixelated ' + (isActive ? 'brightness-0' : 'invert') + '" style="' + (isActive ? 'filter: brightness(0) invert(0) !important;' : 'filter: invert(1) brightness(1.15) !important;') + '" alt="X"></span>' : '') +
            '</div>' +
        '</button>';
    }).join("");

    container.innerHTML = hintBanner + items;
}

function toggleProfileDropdown() {
    const menu = document.getElementById("profile-dropdown-menu");
    if (!menu) return;
    menu.classList.toggle("hidden");
    if (!menu.classList.contains("hidden")) {
        renderProfileDropdownList();
    }
}

function selectProfile(id) {
    const prof = PROFILES.find(p => p.id === id);
    if (!prof) return;
    appState.active_profile = prof;
    appState.active_profile_id = prof.id;
    appState.macro_slot_index = 0;
    const dropMenu = document.getElementById("profile-dropdown-menu");
    if (dropMenu && !dropMenu.classList.contains("hidden")) {
        dropMenu.classList.add("hidden");
    }
    updateProfileUI();
    if (appState.current_state_id === 4) {
        updateOledScreen(true);
        updateEmbeddedLeds(true);
    }
    if (isMorphMode) {
        renderMacroDrawerSlots();
        renderMacroSlotsChips();
        populateMacroEditorForm(selectedEditSlot);
    }
    sendActiveProfileToHardware(prof);
    showToast(t("profile_changed", { name: prof.name }), "success");
}

function cycleNextProfile() {
    if (!PROFILES || PROFILES.length === 0) return;
    const currentId = appState.active_profile ? appState.active_profile.id : PROFILES[0].id;
    const currentIndex = PROFILES.findIndex(p => p.id === currentId);
    const nextIndex = (currentIndex + 1) % PROFILES.length;
    const nextProf = PROFILES[nextIndex];

    appState.active_profile = nextProf;
    appState.active_profile_id = nextProf.id;
    appState.macro_slot_index = 0;

    updateProfileUI();
    if (appState.current_state_id === 4) {
        updateOledScreen(true);
        updateEmbeddedLeds(true);
    }
    if (isMorphMode) {
        renderMacroDrawerSlots();
        renderMacroSlotsChips();
        populateMacroEditorForm(selectedEditSlot);
    }

    sendActiveProfileToHardware(nextProf);

    showToast(t("profile_cycle", { name: nextProf.name, index: nextIndex + 1, total: PROFILES.length }), "success");
}

let editingProfileId = null;

function addNewProfilePrompt() {
    editingProfileId = null;
    const menu = document.getElementById("profile-dropdown-menu");
    if (menu && !menu.classList.contains("hidden")) {
        menu.classList.add("hidden");
    }
    const modal = document.getElementById("new-profile-modal");
    const inp = document.getElementById("new-profile-name-input");
    const titleEl = document.getElementById("new-profile-modal-title");
    const confirmBtn = document.getElementById("new-profile-modal-confirm");
    if (!modal || !inp) return;
    if (titleEl) titleEl.textContent = "Neues Profil erstellen";
    if (confirmBtn) confirmBtn.textContent = "Erstellen";
    inp.value = "Eigene Anwendung";
    modal.classList.remove("hidden");
    setTimeout(() => {
        inp.focus();
        inp.select();
    }, 30);
}

function renameProfilePrompt(id, evt) {
    if (evt) {
        evt.preventDefault();
        evt.stopPropagation();
    }
    const prof = PROFILES.find(p => p.id === id);
    if (!prof) return;
    editingProfileId = prof.id;

    const menu = document.getElementById("profile-dropdown-menu");
    if (menu && !menu.classList.contains("hidden")) {
        menu.classList.add("hidden");
    }
    const modal = document.getElementById("new-profile-modal");
    const inp = document.getElementById("new-profile-name-input");
    const titleEl = document.getElementById("new-profile-modal-title");
    const confirmBtn = document.getElementById("new-profile-modal-confirm");
    if (!modal || !inp) return;
    if (titleEl) titleEl.textContent = "Profil umbenennen";
    if (confirmBtn) confirmBtn.textContent = "Speichern";
    inp.value = prof.name || "";
    modal.classList.remove("hidden");
    setTimeout(() => {
        inp.focus();
        inp.select();
    }, 30);
}

function handleNewProfileKeydown(e) {
    if (!e) return;
    if (e.key === "Enter") {
        e.preventDefault();
        confirmNewProfileModal();
    } else if (e.key === "Escape") {
        e.preventDefault();
        closeNewProfileModal();
    }
}

function closeNewProfileModal() {
    editingProfileId = null;
    const modal = document.getElementById("new-profile-modal");
    if (modal) modal.classList.add("hidden");
}

function confirmNewProfileModal() {
    const inp = document.getElementById("new-profile-name-input");
    const name = inp ? inp.value.trim() : "";
    if (!name) {
        showToast("Bitte einen Profilnamen eingeben.", "warning");
        if (inp) inp.focus();
        return;
    }

    if (editingProfileId) {
        const targetId = editingProfileId;
        closeNewProfileModal();
        const prof = PROFILES.find(p => p.id === targetId);
        if (!prof) return;
        prof.name = name;
        if (appState.active_profile && appState.active_profile.id === prof.id) {
            appState.active_profile.name = name;
        }
        saveInstalledProfiles();
        updateProfileUI();
        renderProfileDropdownList();
        syncActivatedProfilesToBackend();
        showToast("Profil in \"" + name + "\" umbenannt.", "success");
        return;
    }

    closeNewProfileModal();

    const newId = "custom_" + Date.now();
    const newProf = normalizeProfile({
        id: newId,
        name: name,
        category: "creative",
        icon: "layout.svg",
        color: "#00ead0",
        halo: "rgba(0, 234, 208, 0.4)",
        author: "Benutzer",
        desc: t("empty_profile_desc"),
        samplePills: ["Makro 1", "Makro 2", "Makro 3"],
        macros: Array.from({ length: 16 }, (_, i) => ({
            slot: i + 1,
            name: "Aktion " + (i + 1),
            shortcut: "",
            icon: "zap.svg",
            type: "shortcut",
            color: "#00ead0",
            desc: "Makro Slot " + (i + 1)
        }))
    });

    PROFILES.push(newProf);
    saveInstalledProfiles();
    appState.active_profile = newProf;
    appState.active_profile_id = newProf.id;
    updateProfileUI();
    syncActivatedProfilesToBackend();
    showToast(t("profile_created", { name }), "success");
}

function showToast(msg, type = "success") {
    const container = document.getElementById("toast-container");
    if (!container) return;
    while (container.children.length >= 2) {
        container.firstElementChild.remove();
    }
    const dotClass = type === "success"
        ? "bg-logi-teal shadow-[0_0_8px_rgba(0,234,208,0.8)]"
        : (type === "info" ? "bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.7)]"
            : (type === "warning" ? "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.7)]"
                : "bg-rose-500"));
    const toast = document.createElement("div");
    toast.className = "px-5 py-2.5 rounded-full text-xs font-semibold shadow-2xl flex items-center space-x-2.5 bg-[#18181e] text-white transition-all duration-300 transform translate-y-3 opacity-0";
    toast.innerHTML = '<span class="w-2 h-2 rounded-full shrink-0 ' + dotClass + '"></span><span>' + msg + '</span>';
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.remove("translate-y-3", "opacity-0");
    }, 10);

    setTimeout(() => {
        toast.classList.add("opacity-0", "translate-y-2");
        setTimeout(() => toast.remove(), 300);
    }, 2800);
}

// Global Keyboard Shortcut Listener
window.addEventListener("keydown", (e) => {
    if (["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;

    if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        toggleMorphMode();
    } else if (e.key === "Escape") {
        if (isMorphMode) {
            revertMorphSequence();
        }
    }
});

// Window click outside profile dropdown to close it
window.addEventListener("click", (e) => {
    const btn = document.getElementById("profile-dropdown-btn");
    const menu = document.getElementById("profile-dropdown-menu");
    if (menu && !menu.classList.contains("hidden")) {
        if (btn && !btn.contains(e.target) && !menu.contains(e.target)) {
            menu.classList.add("hidden");
        }
    }
});


// ============================================================
// REAL-TIME WINDOWS ACTIVE APPLICATION TRACKING & WEBSOCKET BRIDGE
// ============================================================

let ws = null;
let wsReconnectTimer = null;
let statusPollTimer = null;
let lastDetectedProcess = "";

const IS_MAC_HOST = /Mac/i.test((navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "");

function nativeHostSetupHint() {
    return IS_MAC_HOST
        ? "bash desktop/native_host/register_host_mac.sh"
        : "desktop\\native_host\\setup_autostart.bat";
}

// Windows-only presets make no sense on macOS (Win = Cmd there): hide them.
if (IS_MAC_HOST) {
    const hideWinPresets = () => {
        document.querySelectorAll('option[value="Bildschirm sperren"], option[value="Snipping Tool"]').forEach(o => o.remove());
    };
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", hideWinPresets);
    } else {
        hideWinPresets();
    }
}

function getBackendHost() {
    if (window.location.protocol === "file:" || window.location.protocol.startsWith("chrome-extension") || (window.location.port && window.location.port !== "8000")) {
        return "127.0.0.1:8000";
    }
    return window.location.host;
}

function getBackendApiUrl(path) {
    if (window.location.protocol === "file:" || window.location.protocol.startsWith("chrome-extension") || (window.location.port && window.location.port !== "8000")) {
        return "http://127.0.0.1:8000" + path;
    }
    return path;
}


// ============================================================
// DYNAMIC HARDWARE CONNECTION CONTROLLER (USB CABLE & BLUETOOTH BLE)
// ============================================================

function updateConnectionUI(type, portName = null) {
    appState.connection_type = type;
    if (portName) appState.connected_port_name = portName;

    const pill = document.getElementById("device-connection-pill");
    const icon = document.getElementById("connection-pill-icon");
    const label = document.getElementById("connection-pill-label");
    const dot = document.getElementById("connection-pill-dot");
    const badge = document.getElementById("connection-mode-badge");
    const checkUsb = document.getElementById("conn-check-usb");
    const checkBt = document.getElementById("conn-check-bt");
    const portLabel = document.getElementById("conn-active-port-label");

    if (!pill || !icon || !label || !dot) return;

    if (type === "bluetooth" || type === "ble") {
        icon.src = "icons/pixelarticons/bluetooth.svg";
        label.innerText = t("conn_bt_connected");
        dot.className = "w-1.5 h-1.5 rounded-full bg-sky-400 shadow-[0_0_6px_rgba(56,189,248,0.8)]";
        pill.className = "flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#132d4b] text-[#38bdf8] hover:bg-[#1a3d66] transition-all cursor-pointer shadow-sm active:scale-95";
        pill.title = t("conn_bt_title");

        if (badge) {
            badge.innerText = "Bluetooth BLE";
            badge.className = "text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#132d4b] text-[#38bdf8]";
        }
        if (checkUsb) checkUsb.className = "w-2 h-2 rounded-full bg-transparent";
        if (checkBt) checkBt.className = "w-2 h-2 rounded-full bg-sky-400";
        if (portLabel) portLabel.innerText = t("conn_bt_port");

    } else if (type === "usb") {
        icon.src = "icons/pixelarticons/cable.svg";
        label.innerText = t("conn_usb_connected");
        dot.className = "w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]";
        pill.className = "flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#103a2e] text-[#34d399] hover:bg-[#164d3d] transition-all cursor-pointer shadow-sm active:scale-95";
        pill.title = t("conn_usb_title");

        if (badge) {
            badge.innerText = t("conn_usb_badge");
            badge.className = "text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#103a2e] text-[#34d399]";
        }
        if (checkUsb) checkUsb.className = "w-2 h-2 rounded-full bg-emerald-400";
        if (checkBt) checkBt.className = "w-2 h-2 rounded-full bg-transparent";
        if (portLabel) portLabel.innerText = portName ? t("usb_port_label", { name: portName }) : t("usb_default_port_label");

    } else {
        icon.src = "icons/pixelarticons/reload.svg";
        label.innerText = t("conn_disconnected");
        dot.className = "w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse";
        pill.className = "flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#282832] text-slate-400 hover:bg-[#32323e] transition-all cursor-pointer shadow-sm active:scale-95";
        pill.title = t("conn_disconnected_title");

        if (badge) {
            badge.innerText = t("conn_disconnected_badge");
            badge.className = "text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#282832] text-slate-400";
        }
        if (checkUsb) checkUsb.className = "w-2 h-2 rounded-full bg-transparent";
        if (checkBt) checkBt.className = "w-2 h-2 rounded-full bg-transparent";
        if (portLabel) portLabel.innerText = t("conn_searching");
    }
}

// ============================================================
// CHROME EXTENSION WEB SERIAL API DIRECT HARDWARE DRIVER
// ============================================================
let activeSerialPort = null;
let isReadingSerial = false;
let activeSerialReader = null;
let activeSerialPipePromise = null;
let hwWebSerialSynced = false;
let webSerialWriteChain = Promise.resolve();
let webSerialWanted = false;
let webSerialTimeSyncTimer = null;
let webSerialReconnectTimer = null;
let backendConnectedPort = null;

// ============================================================
// CHROME EXTENSION WEB BLUETOOTH (BLE NUS) DIRECT HARDWARE DRIVER
// ============================================================
const BLE_NUS_SERVICE_UUID = "6e400001-b5a3-f393-e0a9-e50e24dcca9e";
const BLE_NUS_RX_UUID = "6e400002-b5a3-f393-e0a9-e50e24dcca9e";
const BLE_NUS_TX_UUID = "6e400003-b5a3-f393-e0a9-e50e24dcca9e";

let activeBleDevice = null;
let activeBleServer = null;
let activeBleRxChar = null;
let activeBleTxChar = null;
let bleWriteChain = Promise.resolve();
let bleRxBuffer = "";

function isBleHardwareConnected() {
    return Boolean(activeBleDevice && activeBleDevice.gatt && activeBleDevice.gatt.connected && activeBleRxChar);
}

function isDirectHardwareConnected() {
    return Boolean((activeSerialPort && activeSerialPort.writable) || isBleHardwareConnected());
}

function handleBleTxNotification(event) {
    try {
        const value = event && event.target ? event.target.value : null;
        if (!value) return;
        const decoder = new TextDecoder();
        bleRxBuffer += decoder.decode(value);
        const lines = bleRxBuffer.split("\n");
        bleRxBuffer = lines.pop() || "";
        for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
                try {
                    handleIncomingHardwarePacket(JSON.parse(trimmed));
                } catch (_) {}
            }
        }
    } catch (e) {
        console.warn("[WebBLE] Notification parse error:", e);
    }
}

async function releaseWebBluetooth() {
    const txChar = activeBleTxChar;
    const device = activeBleDevice;
    activeBleTxChar = null;
    activeBleRxChar = null;
    activeBleServer = null;
    activeBleDevice = null;
    bleRxBuffer = "";
    try {
        if (txChar) {
            txChar.removeEventListener("characteristicvaluechanged", handleBleTxNotification);
            await txChar.stopNotifications().catch(() => {});
        }
        if (device && device.gatt && device.gatt.connected) {
            device.gatt.disconnect();
        }
    } catch (_) {}
    if (!activeSerialPort) {
        hwWebSerialSynced = false;
    }
}

function sendWebBluetoothData(payload) {
    if (!isBleHardwareConnected()) return Promise.resolve(false);
    const job = bleWriteChain.then(async () => {
        if (!isBleHardwareConnected()) return false;
        try {
            const text = JSON.stringify(payload) + "\n";
            const bytes = new TextEncoder().encode(text);
            const chunkSize = 20;
            for (let offset = 0; offset < bytes.length; offset += chunkSize) {
                if (!isBleHardwareConnected()) return false;
                const slice = bytes.slice(offset, offset + chunkSize);
                if (typeof activeBleRxChar.writeValueWithoutResponse === "function") {
                    await activeBleRxChar.writeValueWithoutResponse(slice);
                } else {
                    await activeBleRxChar.writeValue(slice);
                }
                if (offset + chunkSize < bytes.length) {
                    await new Promise(r => setTimeout(r, 12));
                }
            }
            return true;
        } catch (e) {
            console.warn("[WebBLE] Write error:", e);
            return false;
        }
    });
    bleWriteChain = job.catch(() => false);
    return job;
}

async function connectDirectWebBluetooth() {
    if (typeof navigator === "undefined" || !navigator.bluetooth) {
        showToast("Web Bluetooth wird von diesem Browser nicht unterstützt.", "error");
        return false;
    }
    try {
        const device = await navigator.bluetooth.requestDevice({
            filters: [
                { services: [BLE_NUS_SERVICE_UUID] },
                { namePrefix: "Essential Knob" }
            ],
            optionalServices: [BLE_NUS_SERVICE_UUID]
        });
        if (!device) return false;

        if (activeBleDevice && activeBleDevice !== device) {
            await releaseWebBluetooth();
        }

        const server = await device.gatt.connect();
        const service = await server.getPrimaryService(BLE_NUS_SERVICE_UUID);
        const rxChar = await service.getCharacteristic(BLE_NUS_RX_UUID);
        const txChar = await service.getCharacteristic(BLE_NUS_TX_UUID);

        activeBleDevice = device;
        activeBleServer = server;
        activeBleRxChar = rxChar;
        activeBleTxChar = txChar;
        bleRxBuffer = "";
        hwWebSerialSynced = false;

        txChar.addEventListener("characteristicvaluechanged", handleBleTxNotification);
        await txChar.startNotifications();

        device.addEventListener("gattserverdisconnected", () => {
            if (activeBleDevice === device) {
                activeBleTxChar = null;
                activeBleRxChar = null;
                activeBleServer = null;
                activeBleDevice = null;
                bleRxBuffer = "";
                if (!activeSerialPort && !backendConnectedPort) {
                    updateConnectionUI("disconnected");
                }
            }
        });

        updateConnectionUI("bluetooth", device.name || "Essential Knob BLE");
        startWebSerialTimeSyncTimer();
        await syncActivatedProfilesToBackend();
        showToast(t("bluetooth_enabled"), "success");
        return true;
    } catch (err) {
        if (err && err.name === "NotFoundError") {
            return false;
        }
        showToast(t("connection_error", { error: err ? err.message : "BLE Fehler" }), "error");
        return false;
    }
}

function startWebSerialTimeSyncTimer() {
    if (webSerialTimeSyncTimer) clearInterval(webSerialTimeSyncTimer);
    webSerialTimeSyncTimer = setInterval(() => {
        if (isDirectHardwareConnected()) {
            sendWebSerialTimeSync();
        }
    }, 60000);
}

async function sendWebSerialTimeSync() {
    if (!isDirectHardwareConnected()) return false;
    const now = new Date();
    return sendWebSerialData({
        type: "sync_time",
        h: now.getHours(),
        m: now.getMinutes(),
        s: now.getSeconds()
    });
}

async function releaseWebSerialPort() {
    if (webSerialTimeSyncTimer) {
        clearInterval(webSerialTimeSyncTimer);
        webSerialTimeSyncTimer = null;
    }
    const portToClose = activeSerialPort;
    activeSerialPort = null;
    try {
        if (activeSerialReader) {
            await activeSerialReader.cancel().catch(() => {});
            activeSerialReader = null;
        }
        if (activeSerialPipePromise) {
            await activeSerialPipePromise.catch(() => {});
            activeSerialPipePromise = null;
        }
        if (portToClose) {
            await portToClose.close().catch(() => {});
        }
    } catch (_) {}
    isReadingSerial = false;
    hwWebSerialSynced = false;
}

function lookupIconBitmapHex(rawIcon) {
    let k = String(rawIcon || "").trim().toLowerCase();
    if (k.includes("/")) k = k.split("/").pop();
    if (k.endsWith(".svg")) k = k.slice(0, -4);
    if (!k) return "";
    if (ALL_ICONS_BITMAPS[k]) return ALL_ICONS_BITMAPS[k];
    if (ALL_ICONS_BITMAPS[k + "-sharp"]) return ALL_ICONS_BITMAPS[k + "-sharp"];
    if (k.endsWith("-sharp") && ALL_ICONS_BITMAPS[k.slice(0, -6)]) return ALL_ICONS_BITMAPS[k.slice(0, -6)];
    return "";
}

function hexToRgbArray(colorStr) {
    const s = String(colorStr || "").trim().replace(/^#/, "");
    if (s.length === 6) {
        const r = parseInt(s.slice(0, 2), 16);
        const g = parseInt(s.slice(2, 4), 16);
        const b = parseInt(s.slice(4, 6), 16);
        if (!isNaN(r) && !isNaN(g) && !isNaN(b)) return [r, g, b];
    }
    return [0, 234, 208];
}

function sendWebSerialData(payload) {
    if (activeSerialPort && activeSerialPort.writable) {
        const job = webSerialWriteChain.then(async () => {
            if (!activeSerialPort || !activeSerialPort.writable) return false;
            let writer = null;
            try {
                const text = JSON.stringify(payload) + "\n";
                const encoder = new TextEncoder();
                writer = activeSerialPort.writable.getWriter();
                await writer.write(encoder.encode(text));
                return true;
            } catch (e) {
                console.warn("[WebSerial] Write error:", e);
                return false;
            } finally {
                if (writer) {
                    try { writer.releaseLock(); } catch (_) {}
                }
            }
        });
        webSerialWriteChain = job.catch(() => false);
        return job;
    }
    if (isBleHardwareConnected()) {
        return sendWebBluetoothData(payload);
    }
    return Promise.resolve(false);
}

async function startWebSerialReadLoop() {
    if (isReadingSerial || !activeSerialPort || !activeSerialPort.readable) return;
    const currentPort = activeSerialPort;
    isReadingSerial = true;
    try {
        const textDecoder = new TextDecoderStream();
        activeSerialPipePromise = currentPort.readable.pipeTo(textDecoder.writable).catch(() => {});
        const reader = textDecoder.readable.getReader();
        activeSerialReader = reader;
        let buffer = "";

        while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            if (value) {
                buffer += value;
                const lines = buffer.split("\n");
                buffer = lines.pop();
                for (const line of lines) {
                    const trimmed = line.trim();
                    if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
                        try {
                            const data = JSON.parse(trimmed);
                            handleIncomingHardwarePacket(data);
                        } catch (err) {}
                    }
                }
            }
        }
    } catch (e) {
        console.warn("[WebSerial] Read loop error:", e);
    } finally {
        isReadingSerial = false;
        if (activeSerialPort === currentPort) {
            await releaseWebSerialPort();
            if (!backendConnectedPort) {
                updateConnectionUI("disconnected");
            }
        }
    }
}

function handleIncomingHardwarePacket(data) {
    if (!data) return;
    if (data.type === "heartbeat") {
        const freshBoot = (typeof data.uptime_ms !== "number") || data.uptime_ms < 5000 || data.time_synced === false;
        if (!hwWebSerialSynced || freshBoot) {
            syncActivatedProfilesToBackend();
        }
    } else if (data.type === "profile_selected") {
        let prof = null;
        if (data.name) {
            const rawName = String(data.name).trim().toLowerCase();
            prof = PROFILES.find(p => String(p.name || "").trim().toLowerCase() === rawName) || null;
        }
        if (!prof) {
            const pIdx = Number(data.index);
            if (!isNaN(pIdx) && pIdx >= 0 && pIdx < PROFILES.length) {
                prof = PROFILES[pIdx];
            }
        }
        if (prof) {
            appState.active_profile = prof;
            appState.active_profile_id = prof.id;
            appState.macro_slot_index = 0;
            updateProfileUI();
            if (appState.current_state_id === 4) {
                updateOledScreen(true);
                updateEmbeddedLeds(true);
            }
            if (isMorphMode) {
                renderMacroDrawerSlots();
                renderMacroSlotsChips();
                populateMacroEditorForm(selectedEditSlot);
            }
            sendActiveProfileToHardware(prof);
            showToast(t("hardware_profile_enabled", { name: prof.name }), "success");
        }
    } else if (data.type === "macro_trigger") {
        if (data.slot !== undefined) {
            appState.macro_slot_index = data.slot;
            updateEmbeddedLeds(true);
            updateOledScreen(true);
        }
        if (data.usb_hid === false && data.action) {
            fetch(getBackendApiUrl("/api/macros/trigger"), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    profile_id: String(data.profile || appState.active_profile_id || "google-chrome"),
                    slot_id: Number(data.slot || 0) + 1,
                    action: String(data.action)
                })
            }).catch(() => {});
        }
    }
}

async function openWebSerialPort(port, showSuccessToast = false) {
    if (!port) return false;
    if (activeSerialPort && activeSerialPort !== port) {
        await releaseWebSerialPort();
    }
    if (!port.readable || !port.writable) {
        await port.open({ baudRate: 115200 });
    }
    activeSerialPort = port;
    hwWebSerialSynced = false;
    webSerialWanted = true;
    updateConnectionUI("usb", "USB WebSerial");
    if (showSuccessToast) {
        showToast(t("usb_connected_toast"), "success");
    }
    startWebSerialReadLoop();
    startWebSerialTimeSyncTimer();
    await syncActivatedProfilesToBackend();
    setTimeout(() => {
        if (activeSerialPort === port && activeSerialPort.writable) {
            sendWebSerialTimeSync();
        }
    }, 1500);
    return true;
}

async function connectDirectWebSerial() {
    if (!navigator.serial) {
        showToast(t("web_serial_unavailable"), "error");
        return false;
    }
    try {
        const selectedPort = await navigator.serial.requestPort().catch(() => null);
        if (!selectedPort) return false;
        try {
            return await openWebSerialPort(selectedPort, true);
        } catch (openErr) {
            if (backendOnlineState || backendConnectedPort) {
                await fetch(getBackendApiUrl("/api/ports/disconnect"), { method: "POST" }).catch(() => {});
                await new Promise(r => setTimeout(r, 250));
                return await openWebSerialPort(selectedPort, true);
            }
            throw openErr;
        }
    } catch (err) {
        showToast(t("connection_error", { error: err.message }), "error");
        return false;
    }
}

if (typeof navigator !== "undefined" && navigator.serial && typeof navigator.serial.addEventListener === "function") {
    navigator.serial.addEventListener("disconnect", async (event) => {
        if (activeSerialPort && (!event.target || event.target === activeSerialPort)) {
            await releaseWebSerialPort();
            if (!backendConnectedPort) {
                updateConnectionUI("disconnected");
            }
        }
    });

    navigator.serial.addEventListener("connect", (event) => {
        const port = event.target;
        if (!port) return;
        clearTimeout(webSerialReconnectTimer);
        webSerialReconnectTimer = setTimeout(async () => {
            if (activeSerialPort && activeSerialPort.writable) return;
            if (!webSerialWanted && backendConnectedPort) return;
            try {
                await openWebSerialPort(port, false);
            } catch (_) {}
        }, 700);
    });
}

async function syncActivatedProfilesToBackend() {
    if (bitmapsLoadPromise && Object.keys(ALL_ICONS_BITMAPS).length === 0) {
        try { await bitmapsLoadPromise; } catch (_) {}
    }
    const syncList = (PROFILES || []).map(p => ({
        id: p.id,
        name: p.name,
        icon: p.icon,
        color: p.color,
        process: p.process || "",
        macros: p.macros || []
    }));

    // 1. Sync to Desktop Companion Backend
    fetch(getBackendApiUrl("/api/hardware/sync-profiles"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            profiles: syncList,
            active_profile_id: appState.active_profile_id
        })
    }).catch(() => {});

    // 2. Also stream time, catalogue and active profile directly over WebSerial or Web Bluetooth if open in browser
    if (isDirectHardwareConnected()) {
        await sendWebSerialTimeSync();
        await sendWebSerialData({ type: "set_catalogue_clear" });
        await new Promise(r => setTimeout(r, 20));
        for (let i = 0; i < syncList.length; i++) {
            const p = syncList[i];
            const rgb = hexToRgbArray(p.color);
            await sendWebSerialData({
                type: "set_catalogue_item",
                index: i,
                id: p.id,
                name: String(p.name || "App").slice(0, 23),
                r: rgb[0],
                g: rgb[1],
                b: rgb[2],
                bitmap: lookupIconBitmapHex(p.icon),
                active: (p.id === appState.active_profile_id)
            });
            await new Promise(r => setTimeout(r, 25));
        }
        await sendActiveProfileToHardware(appState.active_profile || PROFILES[0]);
        await sendWebSerialTimeSync();
        hwWebSerialSynced = true;
    }
}

async function sendActiveProfileToHardware(prof) {
    if (!prof) return;
    const rawMacros = prof.macros || prof.slots || [];
    const compactSlots = rawMacros.slice(0, 15).map((m, i) => ({
        name: String(m.name || m.label || `Makro ${i + 1}`).slice(0, 15),
        shortcut: String(m.shortcut || m.action || "").slice(0, 24),
        color: m.color || prof.color || "#00ead0"
    }));
    const payload = {
        type: "set_active_profile",
        id: prof.id || 1,
        name: prof.name || "App",
        process: prof.process || "",
        color: prof.color || "#00ead0",
        slots: compactSlots
    };
    if (isDirectHardwareConnected()) {
        await sendWebSerialData(payload);
        await new Promise(r => setTimeout(r, 60));
        for (let i = 0; i < Math.min(rawMacros.length, 15); i++) {
            const m = rawMacros[i] || {};
            await sendWebSerialData({
                type: "live_macro",
                slot: i,
                name: String(m.name || m.label || `Makro ${i + 1}`).slice(0, 15),
                bitmap: lookupIconBitmapHex(m.icon || "zap"),
                color: hexToRgbArray(m.color || prof.color || "#00ead0")
            });
            await new Promise(r => setTimeout(r, 25));
        }
    }
    if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
            type: "profile_change",
            profile_id: prof.id
        }));
    }
}

function toggleConnectionDropdown() {
    const menu = document.getElementById("connection-dropdown-menu");
    if (!menu) return;
    menu.classList.toggle("hidden");
}

async function setConnectionType(type) {
    toggleConnectionDropdown();
    if (type === "usb") {
        if (navigator.serial) {
            await connectDirectWebSerial();
            return;
        }
    } else if (type === "bluetooth" || type === "ble") {
        if (typeof navigator !== "undefined" && navigator.bluetooth) {
            await connectDirectWebBluetooth();
            return;
        }
    }
    updateConnectionUI(type);
    showToast(t((type === "bluetooth" || type === "ble") ? "bluetooth_enabled" : "usb_enabled"), "success");
}

document.addEventListener("click", (e) => {
    const pill = document.getElementById("device-connection-pill");
    const menu = document.getElementById("connection-dropdown-menu");
    if (menu && !menu.classList.contains("hidden")) {
        if (pill && !pill.contains(e.target) && !menu.contains(e.target)) {
            menu.classList.add("hidden");
        }
    }
});

let backendBootInFlight = null;
let lastBackendBootAttemptAt = 0;
let backendOnlineState = null;
let consecutiveOfflinePolls = 0;
let reloadHintShown = false;

function invokeNativeEnsureBackendDirect() {
    return new Promise((resolve) => {
        if (typeof chrome === "undefined" || !chrome.runtime || typeof chrome.runtime.sendNativeMessage !== "function") {
            resolve({
                ok: false,
                reloadNeeded: true,
                error: "nativeMessaging noch nicht aktiv — Erweiterung einmal unter opera://extensions bzw. chrome://extensions neu laden",
                extensionId: (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.id) ? chrome.runtime.id : ""
            });
            return;
        }
        try {
            chrome.runtime.sendNativeMessage(
                "com.essentialknob.companion",
                { action: "ensure_backend" },
                (response) => {
                    if (chrome.runtime.lastError) {
                        resolve({
                            ok: false,
                            error: chrome.runtime.lastError.message,
                            extensionId: chrome.runtime.id
                        });
                        return;
                    }
                    resolve({
                        ok: Boolean(response && response.ok),
                        started: Boolean(response && response.started),
                        detail: response ? response.detail : "",
                        extensionId: chrome.runtime.id
                    });
                }
            );
        } catch (e) {
            resolve({ ok: false, error: e.message, extensionId: chrome.runtime.id });
        }
    });
}

function invokeEnsureBackendFromRuntime() {
    return new Promise((resolve) => {
        if (typeof chrome === "undefined" || !chrome.runtime || !chrome.runtime.id) {
            resolve({ ok: false, error: "no_extension_runtime" });
            return;
        }
        let settled = false;
        const finish = (res) => {
            if (settled) return;
            settled = true;
            resolve(res);
        };
        const timer = setTimeout(() => {
            invokeNativeEnsureBackendDirect().then(finish);
        }, 11000);

        if (chrome.runtime.sendMessage) {
            try {
                chrome.runtime.sendMessage({ type: "ensure_backend" }, (resp) => {
                    clearTimeout(timer);
                    if (chrome.runtime.lastError || !resp) {
                        invokeNativeEnsureBackendDirect().then(finish);
                        return;
                    }
                    if (!resp.ok && typeof chrome.runtime.sendNativeMessage !== "function") {
                        resp.reloadNeeded = true;
                    }
                    finish(resp);
                });
                return;
            } catch (_) {
                clearTimeout(timer);
            }
        }
        clearTimeout(timer);
        invokeNativeEnsureBackendDirect().then(finish);
    });
}

function maybeRefreshPortsIfPlaceholder() {
    const portSelect = document.getElementById("settings-flasher-port");
    if (!portSelect) return;
    const currentText = (portSelect.options[portSelect.selectedIndex] && portSelect.options[portSelect.selectedIndex].text) || "";
    if (!portSelect.value || currentText.includes("nicht erreichbar") || currentText.includes("Starte Backend")) {
        refreshFlasherPorts(true);
    }
}

async function ensureBackendRunningFromExtension(force = false) {
    if (backendBootInFlight) return backendBootInFlight;
    const now = Date.now();
    if (!force && lastBackendBootAttemptAt > 0 && (now - lastBackendBootAttemptAt) < 12000) {
        return false;
    }
    if (typeof chrome === "undefined" || !chrome.runtime || !chrome.runtime.id) {
        return false;
    }

    lastBackendBootAttemptAt = now;
    backendBootInFlight = (async () => {
        const resp = await invokeEnsureBackendFromRuntime();
        if (resp && resp.ok) {
            backendOnlineState = true;
            consecutiveOfflinePolls = 0;
            reloadHintShown = false;
            if (resp.started) {
                showToast(t("backend_started"), "success");
            }
            connectWebSocket();
            syncStatusFromBackend();
            maybeRefreshPortsIfPlaceholder();
            return true;
        }

        const extId = (resp && resp.extensionId) || chrome.runtime.id || "";
        const errMsg = (resp && resp.error) || "unbekannt";
        if (resp && resp.reloadNeeded) {
            console.warn("[Essential Studio] " + errMsg);
            if (!reloadHintShown) {
                reloadHintShown = true;
                showToast(t("reload_extension"), "info");
            }
        } else {
            console.warn(
                "[Essential Studio] Native Host Autostart fehlgeschlagen (" +
                errMsg + "). Falls noetig ausfuehren: " + nativeHostSetupHint() + " " + extId
            );
        }
        return false;
    })().finally(() => {
        backendBootInFlight = null;
    });

    return backendBootInFlight;
}

function initActiveWindowTracking() {
    ensureBackendRunningFromExtension(true);
    connectWebSocket();
    startStatusPolling();

    window.addEventListener("focus", () => {
        syncStatusFromBackend();
        if (backendOnlineState === false) {
            ensureBackendRunningFromExtension(false);
        }
    });
}

function connectWebSocket() {
    if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
        return;
    }
    try {
        const host = getBackendHost();
        const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
        const wsUrl = proto + "//" + host + "/ws";

        ws = new WebSocket(wsUrl);

        ws.onopen = () => {
            console.log("[Essential Studio] WebSocket verbunden mit Desktop-Companion:", wsUrl);
            backendOnlineState = true;
            consecutiveOfflinePolls = 0;
            syncActivatedProfilesToBackend();
            maybeRefreshPortsIfPlaceholder();
        };

        ws.onmessage = (evt) => {
            try {
                const msg = JSON.parse(evt.data);
                handleBackendMessage(msg);
            } catch (err) {
                console.error("[Essential Studio] WS parse error:", err);
            }
        };

        ws.onerror = () => {
            // Handled cleanly in static web / Live Server mode
        };

        ws.onclose = () => {
            ws = null;
            clearTimeout(wsReconnectTimer);
            wsReconnectTimer = setTimeout(connectWebSocket, 3500);
        };
    } catch (e) {
        clearTimeout(wsReconnectTimer);
        wsReconnectTimer = setTimeout(connectWebSocket, 4000);
    }
}

function startStatusPolling() {
    if (statusPollTimer) clearTimeout(statusPollTimer);
    const scheduleNext = () => {
        const delay = backendOnlineState ? 1500 : (consecutiveOfflinePolls >= 3 ? 10000 : 4000);
        statusPollTimer = setTimeout(async () => {
            if (!document.hidden) {
                await syncStatusFromBackend();
            }
            scheduleNext();
        }, delay);
    };
    scheduleNext();
}

async function syncStatusFromBackend() {
    if (ws && ws.readyState === WebSocket.OPEN) {
        backendOnlineState = true;
        consecutiveOfflinePolls = 0;
        return;
    }
    try {
        const url = getBackendApiUrl("/api/status");
        const res = await fetch(url, { signal: AbortSignal.timeout(900) });
        if (!res.ok) return;
        const data = await res.json();
        const wasOffline = (backendOnlineState === false);
        backendOnlineState = true;
        consecutiveOfflinePolls = 0;
        if (wasOffline) {
            maybeRefreshPortsIfPlaceholder();
            connectWebSocket();
        }
        if (data && data.state) {
            handleBackendStatus(data);
        }
    } catch (err) {
        backendOnlineState = false;
        consecutiveOfflinePolls += 1;
        if (consecutiveOfflinePolls >= 2) {
            ensureBackendRunningFromExtension(false);
        }
    }
}

function handleBackendMessage(msg) {
    if (!msg) return;

    if (msg.event === "flash_progress") {
        handleFlasherProgress(msg);
        return;
    }

    if (msg.event === "profile_changed") {
        if (msg.profile) {
            const pId = typeof msg.profile === "object" ? msg.profile.id : msg.profile;
            const pName = typeof msg.profile === "object" ? String(msg.profile.name || "").trim().toLowerCase() : "";
            const p = PROFILES.find(x =>
                String(x.id) === String(pId) ||
                x.name.toLowerCase() === String(pId).toLowerCase() ||
                (pName && x.name.toLowerCase() === pName)
            );
            if (p && p.id !== appState.active_profile_id) {
                appState.active_profile = p;
                appState.active_profile_id = p.id;
                appState.macro_slot_index = 0;
                updateProfileUI();
                if (appState.current_state_id === 4) {
                    updateOledScreen(true);
                    updateEmbeddedLeds(true);
                }
                if (isMorphMode) {
                    renderMacroDrawerSlots();
                    renderMacroSlotsChips();
                    if (selectedEditSlot === 15) {
                        const homeDescription = document.getElementById("edit-macro-desc");
                        if (homeDescription) homeDescription.value = t("home_description");
                    }
                }
            }
        }
    } else if (msg.event === "hardware_event" && msg.data) {
        if (msg.data.type === "macro_trigger" && msg.data.slot !== undefined) {
            appState.macro_slot_index = Number(msg.data.slot);
            if (appState.current_state_id === 4) {
                updateEmbeddedLeds(true);
                updateOledScreen(true);
            }
        }
    } else if (msg.event === "init" || msg.event === "simulator_updated") {
        if (msg.state) {
            if (msg.state.volume !== undefined) appState.volume = msg.state.volume;
            if (msg.state.is_muted !== undefined) appState.is_muted = Boolean(msg.state.is_muted);
        }
        if (msg.event === "init") {
            handleBackendStatus(msg);
        }
        updateOledScreen(true);
        updateEmbeddedLeds(true);
    } else if (msg.event === "hardware_connected") {
        handleBackendStatus(msg);
        syncActivatedProfilesToBackend();
    } else if (msg.event === "hardware_disconnected") {
        backendConnectedPort = null;
        if (!isDirectHardwareConnected()) {
            updateConnectionUI("disconnected");
        }
    } else if (msg.event === "volume_changed") {
        appState.volume = msg.volume;
        appState.is_muted = Boolean(msg.muted);
        if (appState.current_state_id === 8 || appState.current_state_id === 1) {
            updateOledScreen(true);
            updateEmbeddedLeds(true);
        }
    }
}

function handleBackendStatus(data) {
    if (!data) return;
    const st = data.state || {};
    if (st.volume !== undefined) appState.volume = st.volume;
    if (st.is_muted !== undefined) appState.is_muted = Boolean(st.is_muted);

    if (data.connected_port) {
        backendConnectedPort = data.connected_port;
        const available = data.available_ports || [];
        const portObj = available.find(p => p.port === data.connected_port);
        const isBluetooth = portObj ? Boolean(portObj.is_bluetooth) : (String(data.connected_port).toLowerCase().includes("bth") || String(data.connected_port).toLowerCase().includes("bluetooth"));
        if (!isDirectHardwareConnected()) {
            updateConnectionUI(isBluetooth ? "bluetooth" : "usb", data.connected_port);
        }
    } else {
        backendConnectedPort = null;
        if (!isDirectHardwareConnected()) {
            updateConnectionUI("disconnected");
        }
    }
}

function installPresetToProfiles(preset) {
    const existing = PROFILES.find(p => p.id === preset.id);
    if (existing) return existing;
    const cloned = normalizeProfile(JSON.parse(JSON.stringify(preset)));
    PROFILES.push(cloned);
    return cloned;
}

function matchProfileForApp(query) {
    if (!query) return null;

    let targetProc = "";
    let targetName = "";
    let targetId = "";

    if (typeof query === "string") {
        targetProc = query.toLowerCase().trim();
        targetName = query.toLowerCase().trim();
        targetId = query.toLowerCase().trim();
    } else if (typeof query === "object") {
        targetProc = (query.process || "").toLowerCase().trim();
        targetName = (query.name || "").toLowerCase().trim();
        targetId = String(query.id || "").toLowerCase().trim();
    }

    // 1. Search in installed PROFILES
    for (const p of PROFILES) {
        const pId = String(p.id || "").toLowerCase();
        const pProc = (p.process || "").toLowerCase();
        const pName = (p.name || "").toLowerCase();
        const procs = (p.processes || []).map(x => x.toLowerCase());
        const kws = (p.keywords || []).map(x => x.toLowerCase());

        if (targetId && (pId === targetId || String(p.backendId) === targetId)) return p;
        if (targetProc && (pProc === targetProc || procs.includes(targetProc))) return p;
        if (targetName && (pName === targetName || pName.includes(targetName) || targetName.includes(pName))) return p;
        if (targetProc && kws.some(k => targetProc.includes(k))) return p;
        if (targetName && kws.some(k => targetName.includes(k))) return p;
    }

    // 2. Search in MARKETPLACE_CATALOG presets
    for (const preset of MARKETPLACE_CATALOG) {
        const pId = String(preset.id || "").toLowerCase();
        const pProc = (preset.process || "").toLowerCase();
        const pName = (preset.name || "").toLowerCase();
        const procs = (preset.processes || []).map(x => x.toLowerCase());
        const kws = (preset.keywords || []).map(x => x.toLowerCase());

        if (targetId && (pId === targetId || String(preset.backendId) === targetId)) {
            return installPresetToProfiles(preset);
        }
        if (targetProc && (pProc === targetProc || procs.includes(targetProc))) {
            return installPresetToProfiles(preset);
        }
        if (targetName && (pName === targetName || pName.includes(targetName) || targetName.includes(pName))) {
            return installPresetToProfiles(preset);
        }
        if (targetProc && kws.some(k => targetProc.includes(k))) {
            return installPresetToProfiles(preset);
        }
        if (targetName && kws.some(k => targetName.includes(k))) {
            return installPresetToProfiles(preset);
        }
    }

    // 3. Dynamic fallback for backend profiles
    if (typeof query === "object" && query.name) {
        const adapted = normalizeProfile({
            id: "auto_" + (query.id || Date.now()),
            name: query.name,
            process: query.process || "",
            processes: query.process ? [query.process] : [],
            keywords: [query.name.toLowerCase()],
            category: query.category || "creative",
            icon: "layout.svg",
            color: query.color || "#00ead0",
            halo: "rgba(0, 234, 208, 0.4)",
            author: "Windows Auto-Detect",
            desc: "Automatisch erkanntes Windows-Anwendungsprofil.",
            samplePills: ["Aktion 1", "Aktion 2"],
            macros: Array.isArray(query.macros) && query.macros.length > 0 
                ? query.macros.slice(0, 15).map((m, i) => ({
                    slot: i + 1,
                    name: m.name || ("Makro " + (i + 1)),
                    icon: m.icon || "zap.svg",
                    shortcut: m.shortcut || "",
                    type: "shortcut",
                    color: query.color || "#00ead0",
                    desc: m.desc || ""
                }))
                : Array.from({ length: 15 }, (_, i) => ({
                    slot: i + 1,
                    name: "Makro " + (i + 1),
                    icon: "zap.svg",
                    shortcut: "",
                    type: "shortcut",
                    color: query.color || "#00ead0",
                    desc: "Makro Slot " + (i + 1)
                }))
        });
        PROFILES.push(adapted);
        return adapted;
    }

    return null;
}

function matchAndApplyProfile(query, isAuto = false) {
    const matched = matchProfileForApp(query);
    if (!matched) return null;

    if (appState.active_profile_id === matched.id) {
        return matched;
    }

    appState.active_profile = matched;
    appState.active_profile_id = matched.id;
    appState.macro_slot_index = 0;

    updateProfileUI();

    if (isMorphMode) {
        renderMacroDrawerSlots();
    }

    if (appState.current_state_id === 4) {
        updateOledScreen(true);
        updateEmbeddedLeds(true);
    }

    if (isAuto) {
        showToast(t("auto_adjusted", { name: matched.name }), "success");
    }

    return matched;
}

// ============================================================
// 8. SETTINGS, ESP32-S3 FIRMWARE FLASHER & BITMAP CONVERTER
// ============================================================

let flasherLogLines = [];
let currentSettingsTab = "flasher";

function openSettingsModal() {
    const modal = document.getElementById("settings-modal");
    if (!modal) return;
    modal.classList.remove("hidden");
    switchSettingsTab(currentSettingsTab || "flasher");
    refreshFlasherPorts();
    enforceIconColors();
}

function closeSettingsModal() {
    const modal = document.getElementById("settings-modal");
    if (!modal) return;
    modal.classList.add("hidden");
}

function switchSettingsTab(tabName) {
    currentSettingsTab = tabName;
    const tabs = ["flasher", "params"];
    tabs.forEach(t => {
        const btn = document.getElementById("tab-settings-" + t);
        if (btn) {
            if (t === tabName) {
                btn.className = "px-4 py-2 rounded-full bg-[#00ead0] text-black text-xs font-extrabold transition flex items-center space-x-2 cursor-pointer active-pill shadow-sm";
            } else {
                btn.className = "px-4 py-2 rounded-full bg-[#24242c] hover:bg-[#303038] text-slate-300 hover:text-white text-xs font-semibold transition flex items-center space-x-2 cursor-pointer";
            }
        }
    });

    const vFlasher = document.getElementById("settings-view-flasher");
    const vParams = document.getElementById("settings-view-params");

    if (vFlasher) vFlasher.style.display = (tabName === "flasher") ? "block" : "none";
    if (vParams) vParams.style.display = (tabName === "params") ? "block" : "none";

    if (tabName === "flasher") {
        refreshFlasherPorts();
    }
    enforceIconColors();
}

async function refreshFlasherPorts(retriedAfterBoot = false) {
    const portSelect = document.getElementById("settings-flasher-port");
    const targetInfo = document.getElementById("flasher-target-info");
    if (!portSelect) return;

    try {
        const resp = await fetch(getBackendApiUrl("/api/firmware/info"));
        if (resp.ok) {
            const data = await resp.json();
            if (targetInfo && data.target_mcu) {
                targetInfo.innerText = t("flasher_target_label", { name: data.target_mcu });
            }

            const ports = data.available_ports || [];
            const connected = data.connected_port;

            portSelect.innerHTML = "";

            if (ports.length === 0) {
                const opt = document.createElement("option");
                opt.value = connected || "";
                opt.setAttribute("data-i18n", connected ? "flasher_connected_port" : "flasher_no_port");
                if (connected) opt.setAttribute("data-i18n-name", connected);
                opt.text = connected ? t("flasher_connected_port", { name: connected }) : t("flasher_no_port");
                opt.selected = true;
                portSelect.appendChild(opt);
            } else {
                ports.forEach((p, idx) => {
                    const opt = document.createElement("option");
                    const portName = p.port || p;
                    opt.value = portName;
                    if (p.description && String(p.description).startsWith(portName)) {
                        opt.text = p.description;
                    } else {
                        const desc = p.description ? ` (${p.description})` : "";
                        opt.text = `${portName}${desc}`;
                    }
                    if ((connected && portName === connected) || (!connected && idx === 0)) {
                        opt.selected = true;
                    }
                    portSelect.appendChild(opt);
                });
            }
        }
        syncCustomDropdown("settings-flasher-port");
    } catch (e) {
        if (!retriedAfterBoot) {
            portSelect.innerHTML = "";
            const bootOpt = document.createElement("option");
            bootOpt.value = "";
            bootOpt.setAttribute("data-i18n", "flasher_starting_backend");
            bootOpt.text = t("flasher_starting_backend");
            bootOpt.selected = true;
            portSelect.appendChild(bootOpt);
            syncCustomDropdown("settings-flasher-port");

            const started = await ensureBackendRunningFromExtension(true);
            if (started) {
                return refreshFlasherPorts(true);
            }
        }
        console.warn("Fehler beim Abrufen der Flasher-Ports:", e);
        portSelect.innerHTML = "";
        const opt = document.createElement("option");
        opt.setAttribute("data-i18n", "flasher_backend_unreachable");
        opt.value = "";
        opt.text = t("flasher_backend_unreachable");
        opt.selected = true;
        portSelect.appendChild(opt);
        syncCustomDropdown("settings-flasher-port");
        if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.id) {
            if (typeof chrome.runtime.sendNativeMessage !== "function") {
                appendFlasherLog("[AUTOSTART] Bitte Erweiterung einmalig unter opera://extensions (bzw. chrome://extensions) neu laden.");
            } else {
                appendFlasherLog("[AUTOSTART] Falls noetig Native Host registrieren: " + nativeHostSetupHint() + " " + chrome.runtime.id);
            }
        }
    }
}

async function startFirmwareFlash() {
    const portSelect = document.getElementById("settings-flasher-port");
    const chipSelect = document.getElementById("settings-flasher-chip");
    const baudSelect = document.getElementById("settings-flasher-baud");
    const displaySelect = document.getElementById("settings-flasher-display");
    const compileRadio = document.querySelector('input[name="flash_source_mode"]:checked');

    const port = portSelect ? portSelect.value : "";
    const chip = chipSelect ? chipSelect.value : "esp32";
    const baud = baudSelect ? baudSelect.value : "921600";
    const displayType = displaySelect ? displaySelect.value : "ssd1306";
    const compileFirst = compileRadio ? (compileRadio.value === "compile") : false;

    // Reset progress UI
    const bar = document.getElementById("flasher-progress-bar");
    const pct = document.getElementById("flasher-percent-label");
    const step = document.getElementById("flasher-step-label");

    if (bar) bar.style.width = "5%";
    if (pct) pct.innerText = "5%";
    if (step) step.innerText = "Starte Flasher...";

    appendFlasherLog(`[FLASHER] Starte Flash-Vorgang für SoC ${chip.toUpperCase()} (${displayType.toUpperCase()}) an Port ${port || "Auto"} @ ${baud} Baud...`);
    if (compileFirst) {
        appendFlasherLog("[FLASHER] Quellcode-Kompilierung angefordert (PlatformIO)...");
    } else {
        appendFlasherLog("[FLASHER] Direktes Factory Firmware Image wird geflasht...");
    }

    if (activeSerialPort) {
        appendFlasherLog("[FLASHER] Gebe offene WebSerial-Verbindung für esptool frei...");
        await releaseWebSerialPort();
    }

    try {
        const resp = await fetch(getBackendApiUrl("/api/firmware/flash"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                port: port,
                chip: chip,
                baud: baud,
                display_type: displayType,
                compile_first: compileFirst
            })
        });
        const res = await resp.json();
        if (res.success) {
            showToast(t("flash_started"), "success");
        } else {
            showToast(t("flash_error", { error: res.error || t("flash_start_error") }), "error");
            appendFlasherLog("[ERROR] " + (res.error || "Fehler beim Start"));
        }
    } catch (e) {
        showToast(t("flash_network_error"), "error");
        appendFlasherLog("[ERROR] Netzwerkfehler: " + e.message);
    }
}

async function triggerBootloaderReset() {
    const portSelect = document.getElementById("settings-flasher-port");
    const chipSelect = document.getElementById("settings-flasher-chip");
    const port = portSelect ? portSelect.value : "";
    const chip = chipSelect ? chipSelect.value : "esp32";
    appendFlasherLog(`[CDC-RESET] Sende Bootloader-Reset an ${port || "aktuellen Port"} (${chip})...`);
    if (activeSerialPort) {
        await releaseWebSerialPort();
    }

    try {
        const resp = await fetch(getBackendApiUrl("/api/firmware/reboot-bootloader"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ port: port, chip: chip })
        });
        const res = await resp.json();
        if (res.success) {
            showToast(t("bootloader_started"), "success");
            appendFlasherLog("[CDC-RESET] Erfolgreich! Gerät befindet sich im ROM-Bootloader.");
            setTimeout(refreshFlasherPorts, 1200);
        } else {
            showToast(t("bootloader_failed"), "error");
            appendFlasherLog("[CDC-RESET] Fehler: Reset konnte nicht bestätigt werden.");
        }
    } catch (e) {
        appendFlasherLog("[CDC-RESET] Fehler: " + e.message);
    }
}

function handleFlasherProgress(msg) {
    if (!msg) return;
    const bar = document.getElementById("flasher-progress-bar");
    const pct = document.getElementById("flasher-percent-label");
    const step = document.getElementById("flasher-step-label");

    if (msg.progress !== undefined) {
        const p = Math.min(100, Math.max(0, msg.progress));
        if (bar) bar.style.width = p + "%";
        if (pct) pct.innerText = p + "%";
    }
    if (msg.step && step) {
        step.innerText = msg.step;
    }
    if (msg.log) {
        appendFlasherLog(msg.log);
    }
    if (msg.status === "complete") {
        showToast(t("firmware_success"), "success");
        appendFlasherLog("[SUCCESS] Flash-Vorgang abgeschlossen! Gerät startet neu.");
    } else if (msg.status === "error") {
        showToast(t("flash_failed"), "error");
        appendFlasherLog("[ERROR] " + (msg.error || "Flash fehlgeschlagen"));
    }
}

function appendFlasherLog(text) {
    const out = document.getElementById("flasher-log-output");
    if (!out) return;
    const time = new Date().toLocaleTimeString();
    out.innerText += `[${time}] ${text}\n`;
    out.scrollTop = out.scrollHeight;
}

function clearFlasherLog() {
    const out = document.getElementById("flasher-log-output");
    if (out) out.innerText = "";
}

// ============================================================
// 9. INITIALIZATION ON DOM READY & GLOBAL SHORTCUTS
// ============================================================

// Global Keyboard Shortcut: ESC returns from Settings, Marketplace or closes 3D Morph Drawer
window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        const settingsModal = document.getElementById("settings-modal");
        if (settingsModal && !settingsModal.classList.contains("hidden")) {
            closeSettingsModal();
            return;
        }
        if (currentTab === "marketplace") {
            returnFromMarketplace();
        } else if (isMorphMode) {
            revertMorphSequence();
        }
    }
});


// ============================================================
// LOGITECH OPTIONS+ CUSTOM SOLID PILL DROPDOWNS CONTROLLER
// ============================================================

function initCustomDropdowns() {
    const containers = document.querySelectorAll(".custom-select-container");
    containers.forEach(container => {
        const selectId = container.getAttribute("data-select-id");
        const select = document.getElementById(selectId);
        const trigger = container.querySelector(".custom-select-trigger");
        const arrow = container.querySelector(".custom-select-arrow");
        const menu = container.querySelector(".custom-select-dropdown");
        if (!select || !trigger || !menu) return;

        trigger.onclick = (e) => {
            e.stopPropagation();
            const isCurrentlyOpen = !menu.classList.contains("hidden");
            closeAllCustomDropdowns();
            if (!isCurrentlyOpen) {
                syncCustomDropdown(selectId);
                menu.classList.remove("hidden");
                if (arrow) arrow.classList.add("rotate-180");
            }
        };

        syncCustomDropdown(selectId);
    });
}

function syncCustomDropdown(selectId) {
    const container = document.querySelector(`.custom-select-container[data-select-id="${selectId}"]`);
    if (!container) return;
    const select = document.getElementById(selectId);
    const label = container.querySelector(".custom-select-label");
    const menu = container.querySelector(".custom-select-dropdown");
    if (!select || !menu) return;

    if (select.options.length > 0) {
        const selectedOpt = select.selectedIndex >= 0 ? select.options[select.selectedIndex] : select.options[0];
        if (label && selectedOpt) {
            label.textContent = selectedOpt.textContent;
        }
    }

    menu.innerHTML = Array.from(select.options).map(opt => {
        const isSelected = opt.value === select.value;
        const activeClass = isSelected 
            ? "bg-[#282832] text-[#00ead0] font-semibold" 
            : "text-slate-300 hover:text-white hover:bg-[#282832]";
        const checkIcon = isSelected 
            ? '<svg class="w-3.5 h-3.5 text-[#00ead0] shrink-0 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>'
            : "";
        return `
            <button type="button" 
                    data-value="${opt.value}" 
                    class="custom-select-option w-full text-left px-3.5 py-2 rounded-xl text-xs transition cursor-pointer flex items-center justify-between select-none ${activeClass}">
                <span class="truncate">${opt.textContent}</span>
                ${checkIcon}
            </button>
        `;
    }).join("");

    menu.querySelectorAll(".custom-select-option").forEach(btn => {
        btn.onclick = (e) => {
            e.stopPropagation();
            const val = btn.getAttribute("data-value");
            select.value = val;
            select.dispatchEvent(new Event("change"));
            syncCustomDropdown(selectId);
            closeAllCustomDropdowns();
        };
    });
}

function closeAllCustomDropdowns() {
    document.querySelectorAll(".custom-select-dropdown").forEach(m => m.classList.add("hidden"));
    document.querySelectorAll(".custom-select-arrow").forEach(a => a.classList.remove("rotate-180"));
}

document.addEventListener("click", (e) => {
    if (!e.target.closest(".custom-select-container")) {
        closeAllCustomDropdowns();
    }
});

// ============================================================
// 5,600+ PIXELARTICONS LIVE HARDWARE BITMAP SYNCHRONIZATION
// ============================================================

let ALL_ICONS_BITMAPS = {};
let bitmapsLoadPromise = null;
async function loadAllIconsBitmaps() {
    if (bitmapsLoadPromise) return bitmapsLoadPromise;
    bitmapsLoadPromise = (async () => {
        try {
            const resp = await fetch("icons_bitmaps.json");
            if (resp.ok) {
                ALL_ICONS_BITMAPS = await resp.json();
                console.log(`[BITMAPS] ${Object.keys(ALL_ICONS_BITMAPS).length} Monochrome 24x24 Bitmaps für Live-Hardware geladen.`);
                syncActivatedProfilesToBackend();
            }
        } catch (e) {
            console.warn("Could not load icons_bitmaps.json:", e);
        }
    })();
    return bitmapsLoadPromise;
}

let liveHardwareSyncTimer = null;
function sendLiveMacroUpdateToHardware(slotIndex) {
    clearTimeout(liveHardwareSyncTimer);
    liveHardwareSyncTimer = setTimeout(() => {
        const prof = appState.active_profile;
        if (!prof || !prof.macros || !prof.macros[slotIndex]) return;
        const m = prof.macros[slotIndex];

        const iconKey = (m.icon || "zap").replace(".svg", "").toLowerCase();
        const hexBmp = lookupIconBitmapHex(m.icon || "zap");

        let rgb = hexToRgbArray(m.color || prof.color || "#00ead0");

        const payload = {
            slot: slotIndex,
            name: m.name || `Makro ${slotIndex + 1}`,
            icon: iconKey,
            bitmap: hexBmp,
            color: rgb
        };

        // Direct Web Serial streaming (0ms latency direct USB from browser extension!)
        sendWebSerialData({ type: "live_macro", ...payload });

        fetch(getBackendApiUrl("/api/hardware/live-macro"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        }).catch(() => {});
    }, 40);
}

// ============================================================
// I18N (DEUTSCH / ENGLISH) & CUSTOM RANGE SLIDER PROGRESS
// ============================================================
const I18N = {
    de: {
        conn_pill_title: "Verbindungsstatus (Kabel / Bluetooth). Klicken für Optionen.",
        conn_usb_connected: "USB Verbunden",
        conn_bt_connected: "Bluetooth Verbunden",
        conn_disconnected: "Nicht verbunden",
        conn_usb_title: "Über USB-Kabel direkt verbunden. Klicken für Optionen.",
        conn_bt_title: "Drahtlos über Bluetooth Low Energy (BLE) verbunden. Klicken für Optionen.",
        conn_disconnected_title: "Keine Verbindung erkannt. Klicken zum Verbinden.",
        conn_disconnected_badge: "Getrennt",
        conn_searching: "Status: Suche nach USB / BLE...",
        conn_bt_port: "Verbindung: BLE Wireless (2.4 GHz)",
        conn_type_title: "Verbindungstyp",
        conn_usb_badge: "USB Kabel",
        conn_usb_opt: "USB-Kabel",
        conn_usb_desc: "0ms Latenz & Firmware Flash",
        conn_bt_desc: "Drahtlos am Arbeitsplatz",
        profile_menu_title: "Profile & Apps",
        profile_menu_mode: "Options+ Modus",
        profile_add_marketplace: "Aus Marketplace hinzufügen...",
        profile_create_empty: "Leeres Profil erstellen...",
        settings_btn_title: "Einstellungen & ESP32-S3 Firmware Flasher",
        nav_section_title: "Modi & Funktionen",
        nav_clock: "Uhr / Standby",
        nav_macro: "Makro-Modus",
        nav_marketplace: "Marketplace",
        specs_firmware: "Firmware",
        specs_polling: "Abtastrate",
        macro_edit_pin_title: "16 Makros im 3D-Morph Studio bearbeiten [M]",
        marketplace_back_title: "Zurück zum Knob [Esc]",
        marketplace_search_placeholder: "Programme durchsuchen (z.B. Blender, Photoshop)...",
        drawer_title: "16-Kanal Makro Editor",
        drawer_close_title: "Schließen & Morph beenden",
        drawer_slots_label: "LED-Slot wählen (1 bis 16)",
        drawer_macro_name: "Makro-Name",
        drawer_macro_name_placeholder: "z.B. Nächster Tab, Extrude, Snipping Tool...",
        drawer_action_type: "Aktionstyp",
        drawer_type_shortcut: "Shortcut",
        drawer_type_system: "System",
        drawer_type_text: "Textbaustein",
        drawer_shortcut_label: "Tastenkombination",
        drawer_shortcut_hint: "Klicken & Taste drücken zum Aufzeichnen",
        drawer_shortcut_placeholder: "z.B. Ctrl + Tab oder Win + Shift + S",
        drawer_icon_label: "Icon wählen",
        drawer_icon_search_placeholder: "Über 5.600 Icons durchsuchen (z.B. zap, save, volume)...",
        drawer_icon_selected: "Ausgewählt:",
        drawer_led_color: "LED-Farbe für diesen Slot",
        drawer_desc_label: "Beschreibung & Tooltip",
        drawer_desc_placeholder: "Kurze Funktionserklärung...",
        drawer_test_btn: "Dieses Makro auf dem Knob testen",
        drawer_reset_btn: "Slot zurücksetzen",
        drawer_done_btn: "Fertig & Schließen",
        settings_title: "Essential Knob Studio · Einstellungen",
        settings_subtitle: "Hardware-Konfiguration, ESP32-S3 Firmware-Flasher & Bitmap-Tools",
        settings_close: "Schließen [Esc]",
        settings_tab_bitmap: "Bitmap & C-Code Generator",
        settings_tab_params: "Geräte-Parameter",
        flasher_banner_title: "ESP32 / ESP32-S3 Flasher Engine Bereit",
        flasher_banner_desc: "Ziel-MCU: ESP32 / ESP32-S3 · Zero-Touch Bootloader",
        flasher_banner_badge: "esptool Ready",
        flasher_chip_iface: "Chip & Schnittstelle",
        flasher_target_chip: "Ziel-Chip (SoC)",
        flasher_com_port: "Serieller COM-Port",
        flasher_scan_ports: "Ports scannen",
        flasher_display_driver: "Display-Größe & Treiber",
        flasher_source_title: "Firmware-Quelle",
        flasher_opt_factory_title: "Direktes Factory Image (firmware.factory.bin)",
        flasher_opt_factory_desc: "Offiziell verifiziertes Release-Image. Blitzschneller Flash in ca. 10 Sekunden ohne Kompilierung.",
        flasher_opt_compile_title: "Quellcode kompilieren & flashen (PlatformIO)",
        flasher_opt_compile_desc: "Baut die aktuellen Änderungen aus /src neu und flasht die frisch kompilierte Firmware.",
        flasher_no_buttons: "Keine physischen Tasten nötig:",
        flasher_bootloader_btn: "In Bootloader neustarten",
        flasher_start_btn: "Firmware jetzt auf ESP32 flashen",
        flasher_ready_status: "Bereit zum Flashen",
        flasher_log_title: "esptool Terminal Live-Log",
        flasher_log_clear: "Log leeren",
        flasher_log_wait: "Warte auf Flasher-Start...",
        bitmap_title: "24×24 Pixelarticons Bitmap Konverter",
        bitmap_desc: "Konvertiert beliebige der 5.646 Pixelarticons in monochrome 1-Bit PROGMEM C-Byte-Arrays (72 Bytes, 3 Bytes/Zeile) für den OLED-Display Renderer (src/icons.cpp).",
        bitmap_choose_icon: "Icon zum Konvertieren wählen",
        bitmap_search_placeholder: "Icon suchen (z.B. zap, coffee, box, camera)...",
        bitmap_c_array_label: "Generierter C-Array (icons.cpp Format)",
        bitmap_copy_short: "Code kopieren",
        bitmap_copy_btn: "In Zwischenablage kopieren",
        bitmap_export_btn: "Als .h Header exportieren",
        params_section_title: "System & Verhalten",
        params_language_title: "Sprache",
        params_language_desc: "Anzeigesprache der Benutzeroberfläche.",
        params_startup_title: "Standard-Startbildschirm beim Einschalten",
        params_startup_desc: "Der Digital Twin und das Hardware-OLED starten immer in diesem Modus.",
        params_startup_clock: "Uhr / Standby (State 1)",
        params_startup_macro: "Makro-Modus (State 4)",
        params_polling_title: "USB HID Abtastrate (Polling Rate)",
        params_polling_desc: "Reaktionszeit der Drehencoder- und Klick-Eingaben.",
        params_polling_1000: "1000 Hz (1 ms - Gaming & Studio)",
        params_polling_500: "500 Hz (2 ms)",
        params_polling_250: "250 Hz (4 ms)",
        params_halo_brightness: "Halo LED Helligkeit",
        lang_changed_toast: "Sprache auf Deutsch geändert"
    },
    en: {
        conn_pill_title: "Connection status (Cable / Bluetooth). Click for options.",
        conn_usb_connected: "USB Connected",
        conn_bt_connected: "Bluetooth Connected",
        conn_disconnected: "Not connected",
        conn_usb_title: "Directly connected via USB cable. Click for options.",
        conn_bt_title: "Connected wirelessly via Bluetooth Low Energy (BLE). Click for options.",
        conn_disconnected_title: "No connection detected. Click to connect.",
        conn_disconnected_badge: "Disconnected",
        conn_searching: "Status: Searching for USB / BLE...",
        conn_bt_port: "Connection: BLE Wireless (2.4 GHz)",
        conn_type_title: "Connection Type",
        conn_usb_badge: "USB Cable",
        conn_usb_opt: "USB Cable",
        conn_usb_desc: "0ms Latency & Firmware Flash",
        conn_bt_desc: "Wireless on your desk",
        profile_menu_title: "Profiles & Apps",
        profile_menu_mode: "Options+ Mode",
        profile_add_marketplace: "Add from Marketplace...",
        profile_create_empty: "Create empty profile...",
        settings_btn_title: "Settings & ESP32-S3 Firmware Flasher",
        nav_section_title: "Modes & Features",
        nav_clock: "Clock / Standby",
        nav_macro: "Macro Mode",
        nav_marketplace: "Marketplace",
        specs_firmware: "Firmware",
        specs_polling: "Polling Rate",
        macro_edit_pin_title: "Edit 16 Macros in 3D Morph Studio [M]",
        marketplace_back_title: "Back to Knob [Esc]",
        marketplace_search_placeholder: "Search apps (e.g. Blender, Photoshop)...",
        drawer_title: "16-Channel Macro Editor",
        drawer_close_title: "Close & exit Morph",
        drawer_slots_label: "Select LED Slot (1 to 16)",
        drawer_macro_name: "Macro Name",
        drawer_macro_name_placeholder: "e.g. Next Tab, Extrude, Snipping Tool...",
        drawer_action_type: "Action Type",
        drawer_type_shortcut: "Shortcut",
        drawer_type_system: "System",
        drawer_type_text: "Text Snippet",
        drawer_shortcut_label: "Key Combination",
        drawer_shortcut_hint: "Click & press keys to record",
        drawer_shortcut_placeholder: "e.g. Ctrl + Tab or Win + Shift + S",
        drawer_icon_label: "Choose Icon",
        drawer_icon_search_placeholder: "Search 5,600+ icons (e.g. zap, save, volume)...",
        drawer_icon_selected: "Selected:",
        drawer_led_color: "LED Color for this Slot",
        drawer_desc_label: "Description & Tooltip",
        drawer_desc_placeholder: "Short description...",
        drawer_test_btn: "Test this macro on the Knob",
        drawer_reset_btn: "Reset slot",
        drawer_done_btn: "Done & Close",
        settings_title: "Essential Knob Studio · Settings",
        settings_subtitle: "Hardware Configuration, ESP32-S3 Firmware Flasher & Bitmap Tools",
        settings_close: "Close [Esc]",
        settings_tab_bitmap: "Bitmap & C-Code Generator",
        settings_tab_params: "Device Parameters",
        flasher_banner_title: "ESP32 / ESP32-S3 Flasher Engine Ready",
        flasher_banner_desc: "Target MCU: ESP32 / ESP32-S3 · Zero-Touch Bootloader",
        flasher_banner_badge: "esptool Ready",
        flasher_chip_iface: "Chip & Interface",
        flasher_target_chip: "Target Chip (SoC)",
        flasher_com_port: "Serial COM Port",
        flasher_scan_ports: "Scan ports",
        flasher_display_driver: "Display Size & Driver",
        flasher_source_title: "Firmware Source",
        flasher_opt_factory_title: "Direct Factory Image (firmware.factory.bin)",
        flasher_opt_factory_desc: "Officially verified release image. Fast ~10s flash without compiling.",
        flasher_opt_compile_title: "Compile & Flash Source (PlatformIO)",
        flasher_opt_compile_desc: "Rebuilds current changes from /src and flashes the freshly compiled firmware.",
        flasher_no_buttons: "No physical buttons needed:",
        flasher_bootloader_btn: "Reboot to Bootloader",
        flasher_start_btn: "Flash Firmware to ESP32 Now",
        flasher_ready_status: "Ready to flash",
        flasher_log_title: "esptool Terminal Live Log",
        flasher_log_clear: "Clear log",
        flasher_log_wait: "Waiting for flasher start...",
        bitmap_title: "24×24 Pixelarticons Bitmap Converter",
        bitmap_desc: "Converts any of the 5,646 Pixelarticons into monochrome 1-bit PROGMEM C byte arrays (72 bytes, 3 bytes/row) for the OLED display renderer (src/icons.cpp).",
        bitmap_choose_icon: "Choose icon to convert",
        bitmap_search_placeholder: "Search icon (e.g. zap, coffee, box, camera)...",
        bitmap_c_array_label: "Generated C Array (icons.cpp format)",
        bitmap_copy_short: "Copy code",
        bitmap_copy_btn: "Copy to clipboard",
        bitmap_export_btn: "Export as .h Header",
        params_section_title: "System & Behavior",
        params_language_title: "Language",
        params_language_desc: "Display language of the user interface.",
        params_startup_title: "Default Startup Screen on Power-On",
        params_startup_desc: "The Digital Twin and hardware OLED always start in this mode.",
        params_startup_clock: "Clock / Standby (State 1)",
        params_startup_macro: "Macro Mode (State 4)",
        params_polling_title: "USB HID Polling Rate",
        params_polling_desc: "Response time of rotary encoder and click inputs.",
        params_polling_1000: "1000 Hz (1 ms - Gaming & Studio)",
        params_polling_500: "500 Hz (2 ms)",
        params_polling_250: "250 Hz (4 ms)",
        params_halo_brightness: "Halo LED Brightness",
        lang_changed_toast: "Language changed to English"
    }
};

Object.assign(I18N, {
    fr: Object.assign({}, I18N.en, {
        conn_pill_title: "État de la connexion (câble / Bluetooth). Cliquez pour les options.",
        conn_usb_connected: "USB connecté", conn_bt_connected: "Bluetooth connecté",
        conn_disconnected: "Non connecté", conn_usb_title: "Connexion directe par câble USB. Cliquez pour les options.",
        conn_bt_title: "Connecté sans fil via Bluetooth Low Energy (BLE). Cliquez pour les options.",
        conn_disconnected_title: "Aucune connexion détectée. Cliquez pour connecter.",
        conn_disconnected_badge: "Déconnecté", conn_searching: "État : recherche USB / BLE...",
        conn_bt_port: "Connexion : BLE sans fil (2,4 GHz)", conn_type_title: "Type de connexion",
        conn_usb_badge: "Câble USB", conn_usb_opt: "Câble USB", conn_usb_desc: "Latence 0 ms et flash du firmware",
        conn_bt_desc: "Sans fil sur votre bureau", profile_menu_title: "Profils et applications",
        profile_menu_mode: "Mode Options+", profile_add_marketplace: "Ajouter depuis le Marketplace...",
        profile_create_empty: "Créer un profil vide...", settings_btn_title: "Paramètres et flasheur ESP32-S3",
        nav_section_title: "Modes et fonctions", nav_clock: "Horloge / Veille", nav_macro: "Mode Macro",
        specs_polling: "Fréquence d'interrogation", macro_edit_pin_title: "Modifier 16 macros dans le studio 3D Morph [M]",
        marketplace_back_title: "Retour au Knob [Esc]", marketplace_search_placeholder: "Rechercher des applications (ex. Blender, Photoshop)...",
        drawer_title: "Éditeur de macros 16 canaux", drawer_close_title: "Fermer et quitter Morph",
        drawer_slots_label: "Choisir un emplacement LED (1 à 16)", drawer_macro_name: "Nom de la macro",
        drawer_macro_name_placeholder: "ex. Onglet suivant, extrusion, outil Capture...",
        drawer_action_type: "Type d'action", drawer_type_shortcut: "Raccourci", drawer_type_system: "Système",
        drawer_type_text: "Bloc de texte", drawer_shortcut_label: "Combinaison de touches",
        drawer_shortcut_hint: "Cliquez puis appuyez sur les touches pour enregistrer",
        drawer_shortcut_placeholder: "ex. Ctrl + Tab ou Win + Maj + S", drawer_icon_label: "Choisir une icône",
        drawer_icon_search_placeholder: "Rechercher parmi plus de 5 600 icônes (ex. zap, save, volume)...",
        drawer_icon_selected: "Sélection :", drawer_led_color: "Couleur LED pour cet emplacement",
        drawer_desc_label: "Description et infobulle", drawer_desc_placeholder: "Description courte...",
        drawer_test_btn: "Tester cette macro sur le Knob", drawer_reset_btn: "Réinitialiser l'emplacement",
        drawer_done_btn: "Terminé et fermer", settings_title: "Essential Knob Studio · Paramètres",
        settings_subtitle: "Configuration matérielle, flasheur ESP32-S3 et outils bitmap",
        settings_close: "Fermer [Esc]", settings_tab_bitmap: "Générateur bitmap et C-Code",
        settings_tab_params: "Paramètres de l'appareil", flasher_banner_title: "Flasheur ESP32-S3 / S2 prêt",
        flasher_banner_desc: "MCU cible : Adafruit QT Py ESP32-S3 / S2 · Bootloader CDC Zero-Touch",
        flasher_chip_iface: "Puce et interface", flasher_target_chip: "Puce cible (SoC)",
        flasher_com_port: "Port série COM", flasher_scan_ports: "Rechercher les ports",
        flasher_display_driver: "Taille et pilote d'écran", flasher_source_title: "Source du firmware",
        flasher_opt_factory_title: "Image usine directe (firmware.factory.bin)",
        flasher_opt_factory_desc: "Image de version officielle vérifiée. Flash rapide en environ 10 secondes, sans compilation.",
        flasher_opt_compile_title: "Compiler et flasher le code source (PlatformIO)",
        flasher_opt_compile_desc: "Recompile les modifications de /src et flashe le nouveau firmware.",
        flasher_no_buttons: "Aucun bouton physique nécessaire :", flasher_bootloader_btn: "Redémarrer en bootloader",
        flasher_start_btn: "Flasher le firmware sur ESP32", flasher_ready_status: "Prêt à flasher",
        flasher_log_title: "Journal en direct du terminal esptool", flasher_log_clear: "Effacer le journal",
        flasher_log_wait: "En attente du démarrage du flasheur...",
        bitmap_title: "Convertisseur bitmap Pixelarticons 24×24",
        bitmap_desc: "Convertit les 5 646 Pixelarticons en tableaux d'octets C PROGMEM monochromes 1 bit (72 octets, 3 octets/ligne) pour l'écran OLED (src/icons.cpp).",
        bitmap_choose_icon: "Choisir une icône à convertir", bitmap_search_placeholder: "Rechercher une icône (ex. zap, coffee, box, camera)...",
        bitmap_c_array_label: "Tableau C généré (format icons.cpp)", bitmap_copy_short: "Copier le code",
        bitmap_copy_btn: "Copier dans le presse-papiers", bitmap_export_btn: "Exporter comme en-tête .h",
        params_section_title: "Système et comportement", params_language_title: "Langue",
        params_language_desc: "Langue d'affichage de l'interface.",
        params_startup_title: "Écran de démarrage par défaut", params_startup_desc: "Le Digital Twin et l'écran OLED démarrent toujours dans ce mode.",
        params_startup_clock: "Horloge / Veille (State 1)", params_startup_macro: "Mode Macro (State 4)",
        params_polling_title: "Fréquence USB HID (Polling Rate)",
        params_polling_desc: "Temps de réponse de l'encodeur rotatif et des clics.",
        params_halo_brightness: "Luminosité du halo LED", lang_changed_toast: "Langue définie sur le français"
    }),
    es: Object.assign({}, I18N.en, {
        conn_pill_title: "Estado de conexión (cable / Bluetooth). Haz clic para ver opciones.",
        conn_usb_connected: "USB conectado", conn_bt_connected: "Bluetooth conectado",
        conn_disconnected: "No conectado", conn_usb_title: "Conectado directamente por USB. Haz clic para ver opciones.",
        conn_bt_title: "Conectado de forma inalámbrica por Bluetooth Low Energy (BLE). Haz clic para ver opciones.",
        conn_disconnected_title: "No se detecta conexión. Haz clic para conectar.",
        conn_disconnected_badge: "Desconectado", conn_searching: "Estado: buscando USB / BLE...",
        conn_bt_port: "Conexión: BLE inalámbrica (2,4 GHz)", conn_type_title: "Tipo de conexión",
        conn_usb_badge: "Cable USB", conn_usb_opt: "Cable USB", conn_usb_desc: "Latencia de 0 ms y flash de firmware",
        conn_bt_desc: "Inalámbrico en tu escritorio", profile_menu_title: "Perfiles y aplicaciones",
        profile_menu_mode: "Modo Options+", profile_add_marketplace: "Añadir desde Marketplace...",
        profile_create_empty: "Crear perfil vacío...", settings_btn_title: "Ajustes y flasher de firmware ESP32-S3",
        nav_section_title: "Modos y funciones", nav_clock: "Reloj / espera", nav_macro: "Modo macro",
        specs_polling: "Frecuencia de sondeo", macro_edit_pin_title: "Editar 16 macros en el estudio 3D Morph [M]",
        marketplace_back_title: "Volver al Knob [Esc]", marketplace_search_placeholder: "Buscar aplicaciones (p. ej., Blender, Photoshop)...",
        drawer_title: "Editor de macros de 16 canales", drawer_close_title: "Cerrar y salir de Morph",
        drawer_slots_label: "Selecciona la ranura LED (1 a 16)", drawer_macro_name: "Nombre de macro",
        drawer_macro_name_placeholder: "p. ej., Pestaña siguiente, Extruir, Recortes...",
        drawer_action_type: "Tipo de acción", drawer_type_shortcut: "Acceso directo", drawer_type_system: "Sistema",
        drawer_type_text: "Fragmento de texto", drawer_shortcut_label: "Combinación de teclas",
        drawer_shortcut_hint: "Haz clic y pulsa las teclas para grabar",
        drawer_shortcut_placeholder: "p. ej., Ctrl + Tab o Win + Shift + S", drawer_icon_label: "Elegir icono",
        drawer_icon_search_placeholder: "Busca entre más de 5600 iconos (p. ej., zap, save, volume)...",
        drawer_icon_selected: "Seleccionado:", drawer_led_color: "Color LED para esta ranura",
        drawer_desc_label: "Descripción e información", drawer_desc_placeholder: "Descripción breve...",
        drawer_test_btn: "Probar esta macro en el Knob", drawer_reset_btn: "Restablecer ranura",
        drawer_done_btn: "Listo y cerrar", settings_title: "Essential Knob Studio · Ajustes",
        settings_subtitle: "Configuración de hardware, flasher ESP32-S3 y herramientas de mapas de bits",
        settings_close: "Cerrar [Esc]", settings_tab_bitmap: "Generador de bitmap y C-Code",
        settings_tab_params: "Parámetros del dispositivo", flasher_banner_title: "Flasher ESP32-S3 / S2 listo",
        flasher_banner_desc: "MCU objetivo: Adafruit QT Py ESP32-S3 / S2 · Bootloader CDC Zero-Touch",
        flasher_chip_iface: "Chip e interfaz", flasher_target_chip: "Chip objetivo (SoC)",
        flasher_com_port: "Puerto serie COM", flasher_scan_ports: "Buscar puertos",
        flasher_display_driver: "Tamaño y controlador de pantalla", flasher_source_title: "Origen del firmware",
        flasher_opt_factory_title: "Imagen de fábrica directa (firmware.factory.bin)",
        flasher_opt_factory_desc: "Imagen oficial verificada. Flash rápido en unos 10 segundos sin compilar.",
        flasher_opt_compile_title: "Compilar y flashear código fuente (PlatformIO)",
        flasher_opt_compile_desc: "Reconstruye los cambios de /src y flashea el firmware recién compilado.",
        flasher_no_buttons: "No se necesitan botones físicos:", flasher_bootloader_btn: "Reiniciar en bootloader",
        flasher_start_btn: "Flashear firmware en ESP32", flasher_ready_status: "Listo para flashear",
        flasher_log_title: "Registro en vivo del terminal esptool", flasher_log_clear: "Borrar registro",
        flasher_log_wait: "Esperando a que se inicie el flasher...",
        bitmap_title: "Conversor bitmap Pixelarticons 24×24",
        bitmap_desc: "Convierte cualquiera de los 5646 Pixelarticons en matrices C PROGMEM monocromas de 1 bit (72 bytes, 3 bytes/fila) para la pantalla OLED (src/icons.cpp).",
        bitmap_choose_icon: "Elegir icono para convertir", bitmap_search_placeholder: "Buscar icono (p. ej., zap, coffee, box, camera)...",
        bitmap_c_array_label: "Matriz C generada (formato icons.cpp)", bitmap_copy_short: "Copiar código",
        bitmap_copy_btn: "Copiar al portapapeles", bitmap_export_btn: "Exportar como encabezado .h",
        params_section_title: "Sistema y comportamiento", params_language_title: "Idioma",
        params_language_desc: "Idioma de visualización de la interfaz.",
        params_startup_title: "Pantalla de inicio predeterminada", params_startup_desc: "El Digital Twin y la pantalla OLED siempre se inician en este modo.",
        params_startup_clock: "Reloj / espera (State 1)", params_startup_macro: "Modo macro (State 4)",
        params_polling_title: "Frecuencia USB HID (Polling Rate)",
        params_polling_desc: "Tiempo de respuesta del codificador giratorio y los clics.",
        params_halo_brightness: "Brillo del halo LED", lang_changed_toast: "Idioma cambiado a español"
    }),
    it: Object.assign({}, I18N.en, {
        conn_pill_title: "Stato della connessione (cavo / Bluetooth). Clicca per le opzioni.",
        conn_usb_connected: "USB connesso", conn_bt_connected: "Bluetooth connesso",
        conn_disconnected: "Non connesso", conn_usb_title: "Connesso direttamente tramite USB. Clicca per le opzioni.",
        conn_bt_title: "Connesso in modalità wireless tramite Bluetooth Low Energy (BLE). Clicca per le opzioni.",
        conn_disconnected_title: "Nessuna connessione rilevata. Clicca per connettere.",
        conn_disconnected_badge: "Disconnesso", conn_searching: "Stato: ricerca USB / BLE...",
        conn_bt_port: "Connessione: BLE wireless (2,4 GHz)", conn_type_title: "Tipo di connessione",
        conn_usb_badge: "Cavo USB", conn_usb_opt: "Cavo USB", conn_usb_desc: "Latenza 0 ms e flash firmware",
        conn_bt_desc: "Wireless sulla scrivania", profile_menu_title: "Profili e app",
        profile_menu_mode: "Modalità Options+", profile_add_marketplace: "Aggiungi dal Marketplace...",
        profile_create_empty: "Crea un profilo vuoto...", settings_btn_title: "Impostazioni e flasher firmware ESP32-S3",
        nav_section_title: "Modalità e funzioni", nav_clock: "Orologio / Standby", nav_macro: "Modalità Macro",
        specs_polling: "Frequenza di polling", macro_edit_pin_title: "Modifica 16 macro nello studio 3D Morph [M]",
        marketplace_back_title: "Torna al Knob [Esc]", marketplace_search_placeholder: "Cerca app (ad es. Blender, Photoshop)...",
        drawer_title: "Editor di macro a 16 canali", drawer_close_title: "Chiudi ed esci da Morph",
        drawer_slots_label: "Seleziona slot LED (da 1 a 16)", drawer_macro_name: "Nome macro",
        drawer_macro_name_placeholder: "ad es. Scheda successiva, Estrudi, Strumento Cattura...",
        drawer_action_type: "Tipo di azione", drawer_type_shortcut: "Scorciatoia", drawer_type_system: "Sistema",
        drawer_type_text: "Blocco di testo", drawer_shortcut_label: "Combinazione di tasti",
        drawer_shortcut_hint: "Clicca e premi i tasti per registrare",
        drawer_shortcut_placeholder: "ad es. Ctrl + Tab oppure Win + Shift + S", drawer_icon_label: "Scegli icona",
        drawer_icon_search_placeholder: "Cerca tra oltre 5.600 icone (ad es. zap, save, volume)...",
        drawer_icon_selected: "Selezionata:", drawer_led_color: "Colore LED per questo slot",
        drawer_desc_label: "Descrizione e tooltip", drawer_desc_placeholder: "Descrizione breve...",
        drawer_test_btn: "Prova questa macro sul Knob", drawer_reset_btn: "Ripristina slot",
        drawer_done_btn: "Fatto e chiudi", settings_title: "Essential Knob Studio · Impostazioni",
        settings_subtitle: "Configurazione hardware, flasher ESP32-S3 e strumenti bitmap",
        settings_close: "Chiudi [Esc]", settings_tab_bitmap: "Generatore bitmap e C-Code",
        settings_tab_params: "Parametri dispositivo", flasher_banner_title: "Flasher ESP32-S3 / S2 pronto",
        flasher_banner_desc: "MCU target: Adafruit QT Py ESP32-S3 / S2 · Bootloader CDC Zero-Touch",
        flasher_chip_iface: "Chip e interfaccia", flasher_target_chip: "Chip target (SoC)",
        flasher_com_port: "Porta seriale COM", flasher_scan_ports: "Cerca porte",
        flasher_display_driver: "Dimensioni e driver display", flasher_source_title: "Origine firmware",
        flasher_opt_factory_title: "Immagine factory diretta (firmware.factory.bin)",
        flasher_opt_factory_desc: "Immagine ufficiale verificata. Flash rapido in circa 10 secondi senza compilazione.",
        flasher_opt_compile_title: "Compila e flasha il codice sorgente (PlatformIO)",
        flasher_opt_compile_desc: "Ricompila le modifiche in /src e flasha il firmware appena compilato.",
        flasher_no_buttons: "Non servono pulsanti fisici:", flasher_bootloader_btn: "Riavvia in bootloader",
        flasher_start_btn: "Flash firmware su ESP32", flasher_ready_status: "Pronto per il flash",
        flasher_log_title: "Log live del terminale esptool", flasher_log_clear: "Cancella log",
        flasher_log_wait: "In attesa dell'avvio del flasher...",
        bitmap_title: "Convertitore bitmap Pixelarticons 24×24",
        bitmap_desc: "Converte i 5.646 Pixelarticons in array di byte C PROGMEM monocromatici a 1 bit (72 byte, 3 byte/riga) per il display OLED (src/icons.cpp).",
        bitmap_choose_icon: "Scegli icona da convertire", bitmap_search_placeholder: "Cerca icona (ad es. zap, coffee, box, camera)...",
        bitmap_c_array_label: "Array C generato (formato icons.cpp)", bitmap_copy_short: "Copia codice",
        bitmap_copy_btn: "Copia negli appunti", bitmap_export_btn: "Esporta come header .h",
        params_section_title: "Sistema e comportamento", params_language_title: "Lingua",
        params_language_desc: "Lingua di visualizzazione dell'interfaccia.",
        params_startup_title: "Schermata iniziale predefinita", params_startup_desc: "Digital Twin e display OLED hardware si avviano sempre in questa modalità.",
        params_startup_clock: "Orologio / Standby (State 1)", params_startup_macro: "Modalità Macro (State 4)",
        params_polling_title: "Frequenza USB HID (Polling Rate)",
        params_polling_desc: "Tempo di risposta dell'encoder rotativo e dei clic.",
        params_halo_brightness: "Luminosità Halo LED", lang_changed_toast: "Lingua impostata su italiano"
    }),
    pt: Object.assign({}, I18N.en, {
        conn_pill_title: "Status da conexão (cabo / Bluetooth). Clique para ver opções.",
        conn_usb_connected: "USB conectado", conn_bt_connected: "Bluetooth conectado",
        conn_disconnected: "Não conectado", conn_usb_title: "Conectado diretamente via USB. Clique para ver opções.",
        conn_bt_title: "Conectado sem fio via Bluetooth Low Energy (BLE). Clique para ver opções.",
        conn_disconnected_title: "Nenhuma conexão detectada. Clique para conectar.",
        conn_disconnected_badge: "Desconectado", conn_searching: "Status: procurando USB / BLE...",
        conn_bt_port: "Conexão: BLE sem fio (2,4 GHz)", conn_type_title: "Tipo de conexão",
        conn_usb_badge: "Cabo USB", conn_usb_opt: "Cabo USB", conn_usb_desc: "Latência de 0 ms e flash de firmware",
        conn_bt_desc: "Sem fio na sua mesa", profile_menu_title: "Perfis e aplicativos",
        profile_menu_mode: "Modo Options+", profile_add_marketplace: "Adicionar do Marketplace...",
        profile_create_empty: "Criar perfil vazio...", settings_btn_title: "Configurações e flasher de firmware ESP32-S3",
        nav_section_title: "Modos e recursos", nav_clock: "Relógio / espera", nav_macro: "Modo Macro",
        specs_polling: "Taxa de consulta", macro_edit_pin_title: "Editar 16 macros no estúdio 3D Morph [M]",
        marketplace_back_title: "Voltar ao Knob [Esc]", marketplace_search_placeholder: "Pesquisar aplicativos (por ex., Blender, Photoshop)...",
        drawer_title: "Editor de macros de 16 canais", drawer_close_title: "Fechar e sair do Morph",
        drawer_slots_label: "Selecione o slot de LED (1 a 16)", drawer_macro_name: "Nome do macro",
        drawer_macro_name_placeholder: "por ex., Próxima aba, Extrudar, Ferramenta de Captura...",
        drawer_action_type: "Tipo de ação", drawer_type_shortcut: "Atalho", drawer_type_system: "Sistema",
        drawer_type_text: "Trecho de texto", drawer_shortcut_label: "Combinação de teclas",
        drawer_shortcut_hint: "Clique e pressione as teclas para gravar",
        drawer_shortcut_placeholder: "por ex., Ctrl + Tab ou Win + Shift + S", drawer_icon_label: "Escolher ícone",
        drawer_icon_search_placeholder: "Pesquise entre mais de 5.600 ícones (por ex., zap, save, volume)...",
        drawer_icon_selected: "Selecionado:", drawer_led_color: "Cor do LED para este slot",
        drawer_desc_label: "Descrição e dica de ferramenta", drawer_desc_placeholder: "Descrição curta...",
        drawer_test_btn: "Testar este macro no Knob", drawer_reset_btn: "Redefinir slot",
        drawer_done_btn: "Concluído e fechar", settings_title: "Essential Knob Studio · Configurações",
        settings_subtitle: "Configuração de hardware, flasher ESP32-S3 e ferramentas bitmap",
        settings_close: "Fechar [Esc]", settings_tab_bitmap: "Gerador bitmap e C-Code",
        settings_tab_params: "Parâmetros do dispositivo", flasher_banner_title: "Flasher ESP32-S3 / S2 pronto",
        flasher_banner_desc: "MCU alvo: Adafruit QT Py ESP32-S3 / S2 · Bootloader CDC Zero-Touch",
        flasher_chip_iface: "Chip e interface", flasher_target_chip: "Chip alvo (SoC)",
        flasher_com_port: "Porta serial COM", flasher_scan_ports: "Procurar portas",
        flasher_display_driver: "Tamanho e driver do display", flasher_source_title: "Origem do firmware",
        flasher_opt_factory_title: "Imagem factory direta (firmware.factory.bin)",
        flasher_opt_factory_desc: "Imagem oficial verificada. Flash rápido em cerca de 10 segundos sem compilação.",
        flasher_opt_compile_title: "Compilar e gravar o código-fonte (PlatformIO)",
        flasher_opt_compile_desc: "Recompila as alterações de /src e grava o firmware recém-compilado.",
        flasher_no_buttons: "Não são necessários botões físicos:", flasher_bootloader_btn: "Reiniciar no bootloader",
        flasher_start_btn: "Gravar firmware no ESP32", flasher_ready_status: "Pronto para gravar",
        flasher_log_title: "Registro ao vivo do terminal esptool", flasher_log_clear: "Limpar registro",
        flasher_log_wait: "Aguardando o início do flasher...",
        bitmap_title: "Conversor bitmap Pixelarticons 24×24",
        bitmap_desc: "Converte qualquer um dos 5.646 Pixelarticons em matrizes C PROGMEM monocromáticas de 1 bit (72 bytes, 3 bytes/linha) para o display OLED (src/icons.cpp).",
        bitmap_choose_icon: "Escolher ícone para converter", bitmap_search_placeholder: "Pesquisar ícone (por ex., zap, coffee, box, camera)...",
        bitmap_c_array_label: "Matriz C gerada (formato icons.cpp)", bitmap_copy_short: "Copiar código",
        bitmap_copy_btn: "Copiar para a área de transferência", bitmap_export_btn: "Exportar como cabeçalho .h",
        params_section_title: "Sistema e comportamento", params_language_title: "Idioma",
        params_language_desc: "Idioma de exibição da interface.",
        params_startup_title: "Tela inicial padrão", params_startup_desc: "O Digital Twin e o OLED de hardware sempre iniciam neste modo.",
        params_startup_clock: "Relógio / espera (State 1)", params_startup_macro: "Modo Macro (State 4)",
        params_polling_title: "Taxa de consulta USB HID (Polling Rate)",
        params_polling_desc: "Tempo de resposta do encoder rotativo e dos cliques.",
        params_halo_brightness: "Brilho do Halo LED", lang_changed_toast: "Idioma alterado para português"
    })
});

Object.assign(I18N, {
    nl: Object.assign({}, I18N.en, {
        conn_pill_title: "Verbindingsstatus (kabel / Bluetooth). Klik voor opties.",
        conn_usb_connected: "USB verbonden", conn_bt_connected: "Bluetooth verbonden",
        conn_disconnected: "Niet verbonden", conn_usb_title: "Rechtstreeks verbonden via USB-kabel. Klik voor opties.",
        conn_bt_title: "Draadloos verbonden via Bluetooth Low Energy (BLE). Klik voor opties.",
        conn_disconnected_title: "Geen verbinding gevonden. Klik om te verbinden.",
        conn_disconnected_badge: "Verbroken", conn_searching: "Status: zoeken naar USB / BLE...",
        conn_bt_port: "Verbinding: BLE draadloos (2,4 GHz)", conn_type_title: "Verbindingstype",
        conn_usb_badge: "USB-kabel", conn_usb_opt: "USB-kabel", conn_usb_desc: "0 ms latentie en firmware flashen",
        conn_bt_desc: "Draadloos op je bureau", profile_menu_title: "Profielen en apps",
        profile_menu_mode: "Options+-modus", profile_add_marketplace: "Toevoegen vanuit de Marketplace...",
        profile_create_empty: "Leeg profiel maken...", settings_btn_title: "Instellingen en ESP32-S3-firmwareflasher",
        nav_section_title: "Modi en functies", nav_clock: "Klok / Stand-by", nav_macro: "Macromodus",
        specs_polling: "Pollingsnelheid", macro_edit_pin_title: "Bewerk 16 macro's in de 3D Morph Studio [M]",
        marketplace_back_title: "Terug naar de Knob [Esc]", marketplace_search_placeholder: "Zoek apps (bijv. Blender, Photoshop)...",
        drawer_title: "16-kanaals macro-editor", drawer_close_title: "Sluiten en Morph afsluiten",
        drawer_slots_label: "Kies LED-slot (1 tot 16)", drawer_macro_name: "Macronaam",
        drawer_macro_name_placeholder: "bijv. Volgend tabblad, Extrude, Knipprogramma...",
        drawer_action_type: "Actietype", drawer_type_shortcut: "Sneltoets", drawer_type_system: "Systeem",
        drawer_type_text: "Tekstfragment", drawer_shortcut_label: "Toetsencombinatie",
        drawer_shortcut_hint: "Klik en druk toetsen in om op te nemen",
        drawer_shortcut_placeholder: "bijv. Ctrl + Tab of Win + Shift + S", drawer_icon_label: "Pictogram kiezen",
        drawer_icon_search_placeholder: "Zoek tussen 5.600+ pictogrammen (bijv. zap, save, volume)...",
        drawer_icon_selected: "Geselecteerd:", drawer_led_color: "LED-kleur voor dit slot",
        drawer_desc_label: "Beschrijving en tooltip", drawer_desc_placeholder: "Korte beschrijving...",
        drawer_test_btn: "Deze macro op de Knob testen", drawer_reset_btn: "Slot resetten",
        drawer_done_btn: "Gereed en sluiten", settings_title: "Essential Knob Studio · Instellingen",
        settings_subtitle: "Hardwareconfiguratie, ESP32-S3-firmwareflasher en bitmaptools",
        settings_close: "Sluiten [Esc]", settings_tab_bitmap: "Bitmap- en C-codegenerator",
        settings_tab_params: "Apparaatparameters", flasher_banner_title: "ESP32-S3 / S2-flasher gereed",
        flasher_banner_desc: "Doel-MCU: Adafruit QT Py ESP32-S3 / S2 · Zero-Touch CDC-bootloader",
        flasher_chip_iface: "Chip en interface", flasher_target_chip: "Doelchip (SoC)",
        flasher_com_port: "Seriële COM-poort", flasher_scan_ports: "Poorten zoeken",
        flasher_display_driver: "Schermformaat en driver", flasher_source_title: "Firmwarebron",
        flasher_opt_factory_title: "Directe fabrieksimage (firmware.factory.bin)",
        flasher_opt_factory_desc: "Officieel geverifieerde release-image. Snel flashen in circa 10 seconden zonder compileren.",
        flasher_opt_compile_title: "Broncode compileren en flashen (PlatformIO)",
        flasher_opt_compile_desc: "Bouwt wijzigingen uit /src opnieuw en flasht de nieuw gecompileerde firmware.",
        flasher_no_buttons: "Geen fysieke knoppen nodig:", flasher_bootloader_btn: "Opnieuw opstarten in bootloader",
        flasher_start_btn: "Firmware nu naar ESP32 flashen", flasher_ready_status: "Gereed om te flashen",
        flasher_log_title: "esptool-terminal live-log", flasher_log_clear: "Log wissen",
        flasher_log_wait: "Wachten op start van flasher...",
        bitmap_title: "24×24 Pixelarticons-bitmapconverter",
        bitmap_desc: "Converteert 5.646 Pixelarticons naar monochrome 1-bits PROGMEM C-bytearrays (72 bytes, 3 bytes/rij) voor het OLED-scherm (src/icons.cpp).",
        bitmap_choose_icon: "Pictogram kiezen om te converteren", bitmap_search_placeholder: "Pictogram zoeken (bijv. zap, coffee, box, camera)...",
        bitmap_c_array_label: "Gegenereerde C-array (icons.cpp-indeling)", bitmap_copy_short: "Code kopiëren",
        bitmap_copy_btn: "Kopiëren naar klembord", bitmap_export_btn: "Exporteren als .h-header",
        params_section_title: "Systeem en gedrag", params_language_title: "Taal",
        params_language_desc: "Weergavetaal van de gebruikersinterface.",
        params_startup_title: "Standaard startscherm bij inschakelen", params_startup_desc: "De Digital Twin en hardware-OLED starten altijd in deze modus.",
        params_startup_clock: "Klok / stand-by (State 1)", params_startup_macro: "Macromodus (State 4)",
        params_polling_title: "USB HID-pollingsnelheid", params_polling_desc: "Reactietijd van de draaiknop en klikbediening.",
        params_halo_brightness: "Halo-ledhelderheid", lang_changed_toast: "Taal gewijzigd naar Nederlands"
    }),
    pl: Object.assign({}, I18N.en, {
        conn_pill_title: "Status połączenia (kabel / Bluetooth). Kliknij, aby zobaczyć opcje.",
        conn_usb_connected: "Połączono przez USB", conn_bt_connected: "Połączono przez Bluetooth",
        conn_disconnected: "Nie połączono", conn_usb_title: "Bezpośrednie połączenie przez USB. Kliknij, aby zobaczyć opcje.",
        conn_bt_title: "Połączono bezprzewodowo przez Bluetooth Low Energy (BLE). Kliknij, aby zobaczyć opcje.",
        conn_disconnected_title: "Nie wykryto połączenia. Kliknij, aby połączyć.",
        conn_disconnected_badge: "Rozłączono", conn_searching: "Status: wyszukiwanie USB / BLE...",
        conn_bt_port: "Połączenie: BLE bezprzewodowe (2,4 GHz)", conn_type_title: "Typ połączenia",
        conn_usb_badge: "Kabel USB", conn_usb_opt: "Kabel USB", conn_usb_desc: "Opóźnienie 0 ms i flashowanie firmware",
        conn_bt_desc: "Bezprzewodowo na biurku", profile_menu_title: "Profile i aplikacje",
        profile_menu_mode: "Tryb Options+", profile_add_marketplace: "Dodaj z Marketplace...",
        profile_create_empty: "Utwórz pusty profil...", settings_btn_title: "Ustawienia i flasher firmware ESP32-S3",
        nav_section_title: "Tryby i funkcje", nav_clock: "Zegar / Tryb gotowości", nav_macro: "Tryb makr",
        specs_polling: "Częstotliwość odpytywania", macro_edit_pin_title: "Edytuj 16 makr w studiu 3D Morph [M]",
        marketplace_back_title: "Wróć do Knob [Esc]", marketplace_search_placeholder: "Szukaj aplikacji (np. Blender, Photoshop)...",
        drawer_title: "Edytor makr 16-kanałowy", drawer_close_title: "Zamknij i zakończ Morph",
        drawer_slots_label: "Wybierz slot LED (od 1 do 16)", drawer_macro_name: "Nazwa makra",
        drawer_macro_name_placeholder: "np. Następna karta, Ekstruzja, Narzędzie wycinania...",
        drawer_action_type: "Typ akcji", drawer_type_shortcut: "Skrót", drawer_type_system: "System",
        drawer_type_text: "Fragment tekstu", drawer_shortcut_label: "Kombinacja klawiszy",
        drawer_shortcut_hint: "Kliknij i naciśnij klawisze, aby nagrywać",
        drawer_shortcut_placeholder: "np. Ctrl + Tab lub Win + Shift + S", drawer_icon_label: "Wybierz ikonę",
        drawer_icon_search_placeholder: "Szukaj wśród ponad 5600 ikon (np. zap, save, volume)...",
        drawer_icon_selected: "Wybrano:", drawer_led_color: "Kolor LED dla tego slotu",
        drawer_desc_label: "Opis i podpowiedź", drawer_desc_placeholder: "Krótki opis...",
        drawer_test_btn: "Przetestuj to makro na Knob", drawer_reset_btn: "Resetuj slot",
        drawer_done_btn: "Gotowe i zamknij", settings_title: "Essential Knob Studio · Ustawienia",
        settings_subtitle: "Konfiguracja sprzętu, flasher ESP32-S3 i narzędzia bitmap",
        settings_close: "Zamknij [Esc]", settings_tab_bitmap: "Generator bitmap i C-Code",
        settings_tab_params: "Parametry urządzenia", flasher_banner_title: "Flasher ESP32-S3 / S2 gotowy",
        flasher_banner_desc: "Docelowy MCU: Adafruit QT Py ESP32-S3 / S2 · Bootloader CDC Zero-Touch",
        flasher_chip_iface: "Układ i interfejs", flasher_target_chip: "Układ docelowy (SoC)",
        flasher_com_port: "Port szeregowy COM", flasher_scan_ports: "Skanuj porty",
        flasher_display_driver: "Rozmiar i sterownik wyświetlacza", flasher_source_title: "Źródło firmware",
        flasher_opt_factory_title: "Bezpośredni obraz fabryczny (firmware.factory.bin)",
        flasher_opt_factory_desc: "Oficjalny, zweryfikowany obraz wydania. Szybkie flashowanie w ok. 10 sekund bez kompilacji.",
        flasher_opt_compile_title: "Kompiluj i flashuj kod źródłowy (PlatformIO)",
        flasher_opt_compile_desc: "Ponownie buduje zmiany z /src i wgrywa świeżo skompilowane firmware.",
        flasher_no_buttons: "Nie są potrzebne fizyczne przyciski:", flasher_bootloader_btn: "Uruchom ponownie w bootloaderze",
        flasher_start_btn: "Wgraj firmware na ESP32", flasher_ready_status: "Gotowy do flashowania",
        flasher_log_title: "Dziennik terminala esptool na żywo", flasher_log_clear: "Wyczyść dziennik",
        flasher_log_wait: "Oczekiwanie na uruchomienie flashowania...",
        bitmap_title: "Konwerter bitmap Pixelarticons 24×24",
        bitmap_desc: "Konwertuje 5646 ikon Pixelarticons do monochromatycznych tablic bajtów C PROGMEM 1-bit (72 bajty, 3 bajty/wiersz) dla wyświetlacza OLED (src/icons.cpp).",
        bitmap_choose_icon: "Wybierz ikonę do konwersji", bitmap_search_placeholder: "Szukaj ikony (np. zap, coffee, box, camera)...",
        bitmap_c_array_label: "Wygenerowana tablica C (format icons.cpp)", bitmap_copy_short: "Kopiuj kod",
        bitmap_copy_btn: "Kopiuj do schowka", bitmap_export_btn: "Eksportuj jako nagłówek .h",
        params_section_title: "System i zachowanie", params_language_title: "Język",
        params_language_desc: "Język interfejsu użytkownika.",
        params_startup_title: "Domyślny ekran startowy po włączeniu", params_startup_desc: "Digital Twin i sprzętowy OLED zawsze uruchamiają się w tym trybie.",
        params_startup_clock: "Zegar / tryb gotowości (State 1)", params_startup_macro: "Tryb makr (State 4)",
        params_polling_title: "Częstotliwość USB HID (Polling Rate)",
        params_polling_desc: "Czas reakcji enkodera obrotowego i kliknięć.",
        params_halo_brightness: "Jasność diod Halo LED", lang_changed_toast: "Język zmieniono na polski"
    }),
    tr: Object.assign({}, I18N.en, {
        conn_pill_title: "Bağlantı durumu (kablo / Bluetooth). Seçenekler için tıklayın.",
        conn_usb_connected: "USB bağlı", conn_bt_connected: "Bluetooth bağlı",
        conn_disconnected: "Bağlı değil", conn_usb_title: "USB kablosuyla doğrudan bağlı. Seçenekler için tıklayın.",
        conn_bt_title: "Bluetooth Low Energy (BLE) ile kablosuz bağlı. Seçenekler için tıklayın.",
        conn_disconnected_title: "Bağlantı bulunamadı. Bağlanmak için tıklayın.",
        conn_disconnected_badge: "Bağlantı yok", conn_searching: "Durum: USB / BLE aranıyor...",
        conn_bt_port: "Bağlantı: BLE kablosuz (2,4 GHz)", conn_type_title: "Bağlantı türü",
        conn_usb_badge: "USB kablosu", conn_usb_opt: "USB kablosu", conn_usb_desc: "0 ms gecikme ve yazılım yükleme",
        conn_bt_desc: "Masanızda kablosuz", profile_menu_title: "Profiller ve uygulamalar",
        profile_menu_mode: "Options+ modu", profile_add_marketplace: "Marketplace'den ekle...",
        profile_create_empty: "Boş profil oluştur...", settings_btn_title: "Ayarlar ve ESP32-S3 yazılım yükleyici",
        nav_section_title: "Modlar ve özellikler", nav_clock: "Saat / Bekleme", nav_macro: "Makro modu",
        specs_polling: "Yoklama hızı", macro_edit_pin_title: "3D Morph Stüdyosu'nda 16 makroyu düzenle [M]",
        marketplace_back_title: "Knob'a dön [Esc]", marketplace_search_placeholder: "Uygulama ara (ör. Blender, Photoshop)...",
        drawer_title: "16 kanallı makro düzenleyici", drawer_close_title: "Kapat ve Morph'tan çık",
        drawer_slots_label: "LED yuvası seçin (1 ile 16)", drawer_macro_name: "Makro adı",
        drawer_macro_name_placeholder: "ör. Sonraki sekme, Extrude, Ekran Alıntısı Aracı...",
        drawer_action_type: "Eylem türü", drawer_type_shortcut: "Kısayol", drawer_type_system: "Sistem",
        drawer_type_text: "Metin parçası", drawer_shortcut_label: "Tuş bileşimi",
        drawer_shortcut_hint: "Kaydetmek için tıklayın ve tuşlara basın",
        drawer_shortcut_placeholder: "ör. Ctrl + Tab veya Win + Shift + S", drawer_icon_label: "Simge seçin",
        drawer_icon_search_placeholder: "5.600+ simge arasında ara (ör. zap, save, volume)...",
        drawer_icon_selected: "Seçildi:", drawer_led_color: "Bu yuva için LED rengi",
        drawer_desc_label: "Açıklama ve ipucu", drawer_desc_placeholder: "Kısa açıklama...",
        drawer_test_btn: "Bu makroyu Knob üzerinde test et", drawer_reset_btn: "Yuvayı sıfırla",
        drawer_done_btn: "Bitti ve kapat", settings_title: "Essential Knob Studio · Ayarlar",
        settings_subtitle: "Donanım yapılandırması, ESP32-S3 yazılım yükleyici ve bitmap araçları",
        settings_close: "Kapat [Esc]", settings_tab_bitmap: "Bitmap ve C-Code oluşturucu",
        settings_tab_params: "Cihaz parametreleri", flasher_banner_title: "ESP32-S3 / S2 yükleyici hazır",
        flasher_banner_desc: "Hedef MCU: Adafruit QT Py ESP32-S3 / S2 · Zero-Touch CDC önyükleyici",
        flasher_chip_iface: "Yonga ve arayüz", flasher_target_chip: "Hedef yonga (SoC)",
        flasher_com_port: "Seri COM bağlantı noktası", flasher_scan_ports: "Bağlantı noktalarını tara",
        flasher_display_driver: "Ekran boyutu ve sürücüsü", flasher_source_title: "Yazılım kaynağı",
        flasher_opt_factory_title: "Doğrudan fabrika imajı (firmware.factory.bin)",
        flasher_opt_factory_desc: "Resmî olarak doğrulanmış sürüm imajı. Derleme olmadan yaklaşık 10 saniyede yüklenir.",
        flasher_opt_compile_title: "Kaynak kodunu derle ve yükle (PlatformIO)",
        flasher_opt_compile_desc: "/src içindeki değişiklikleri yeniden derler ve yeni yazılımı yükler.",
        flasher_no_buttons: "Fiziksel düğme gerekmez:", flasher_bootloader_btn: "Önyükleyiciyi yeniden başlat",
        flasher_start_btn: "Yazılımı şimdi ESP32'ye yükle", flasher_ready_status: "Yüklemeye hazır",
        flasher_log_title: "esptool terminal canlı günlüğü", flasher_log_clear: "Günlüğü temizle",
        flasher_log_wait: "Yükleyicinin başlaması bekleniyor...",
        bitmap_title: "24×24 Pixelarticons bitmap dönüştürücü",
        bitmap_desc: "5.646 Pixelarticons simgesini OLED ekranı için tek renkli 1 bit PROGMEM C bayt dizilerine dönüştürür (72 bayt, satır başına 3 bayt; src/icons.cpp).",
        bitmap_choose_icon: "Dönüştürülecek simgeyi seçin", bitmap_search_placeholder: "Simge ara (ör. zap, coffee, box, camera)...",
        bitmap_c_array_label: "Oluşturulan C dizisi (icons.cpp biçimi)", bitmap_copy_short: "Kodu kopyala",
        bitmap_copy_btn: "Panoya kopyala", bitmap_export_btn: ".h başlığı olarak dışa aktar",
        params_section_title: "Sistem ve davranış", params_language_title: "Dil",
        params_language_desc: "Kullanıcı arayüzü görüntüleme dili.",
        params_startup_title: "Açılışta varsayılan ekran", params_startup_desc: "Digital Twin ve donanım OLED'i her zaman bu modda başlar.",
        params_startup_clock: "Saat / Bekleme (State 1)", params_startup_macro: "Makro modu (State 4)",
        params_polling_title: "USB HID yoklama hızı",
        params_polling_desc: "Döner kodlayıcı ve tıklama girişlerinin tepki süresi.",
        params_halo_brightness: "Halo LED parlaklığı", lang_changed_toast: "Dil Türkçe olarak değiştirildi"
    })
});

const DYNAMIC_I18N = {
    de: {
        settings_tab_flasher: "ESP32-S3 Flasher",
        no_icons: "Keine Icons gefunden für „{query}“",
        more_icons: "+{count} weitere Icons laden ({remaining} übrig)",
        no_profiles: "Keine Profile gefunden für „{query}“",
        try_other_search: "Versuche eine andere Kategorie oder einen anderen Suchbegriff.",
        remove_profile: "Profil entfernen",
        double_click_profile: "Makro-Doppelklick wechselt Profil",
        home_description: "Kehrt dauerhaft zum Home-Bildschirm (Uhr / Standby) zurück",
        generic_macro: "Makro {slot}", standard_macro_desc: "Standard-Makro {slot}",
        macro_slot_desc: "Makro Slot {slot}", active_label: "Aktiv",
        profile_enabled: "{name} (Standard-Modus · 15 Makros) aktiviert",
        hardware_profile_enabled: "Hardware: {name} aktiviert",
        backend_started: "Desktop-Backend automatisch gestartet!",
        reload_extension: "Bitte Erweiterung einmal unter opera://extensions (bzw. chrome://extensions) neu laden!",
        macro_mode_toast: "Makro-Modus aktiviert (16 Makros)",
        clock_mode_toast: "Uhr / Standby aktiviert",
        home_toast: "Zurück zum Home-Bildschirm (Uhr)",
        action_executed: "{name} ({action}) ausgeführt",
        carousel_closed: "Profil-Karussell beendet",
        carousel_open: "Profil-Karussell geöffnet: Drehen zum Wechseln, Klick zum Bestätigen",
        home_slot_toast: "Slot 16: Zurück zum Home-Bildschirm (Uhr)",
        home_slot_reset: "Slot 16 (Home) zurückgesetzt",
        slot_reset: "Slot {slot} auf Standard zurückgesetzt",
        min_profile: "Mindestens ein Profil muss aktiviert bleiben.",
        profile_deactivated: "{name} deaktiviert",
        profile_changed: "Profil gewechselt: {name}",
        profile_cycle: "Profil: {name} ({index}/{total})",
        new_profile_prompt: "Name für neues App-Profil eingeben:",
        empty_profile_desc: "Benutzerdefiniertes Profil mit 16 anpassbaren Makros.",
        profile_created: "Profil „{name}“ erstellt!",
        usb_connected_toast: "Essential Knob direkt über USB verbunden!",
        web_serial_unavailable: "Web Serial API nicht verfügbar in diesem Browser",
        connection_error: "Verbindungsfehler: {error}",
        bluetooth_enabled: "Bluetooth (BLE) Verbindung aktiviert",
        usb_enabled: "USB-Kabel Verbindung aktiviert",
        auto_adjusted: "Automatisch angepasst: {name}",
        profile_desc: "Professionelles 16-Kanal Makro-Profil für {name} mit nativer Windows-Erkennung.",
        home_catalog_desc: "Zurück zur Uhr / Home (State 1)",
        catalog_action_copy: "Kopieren", catalog_action_regenerate: "Neu generieren",
        catalog_action_close_tab: "Tab schließen", catalog_action_enlarge: "Text vergrößern",
        catalog_action_undo: "Rückgängig", catalog_action_clear_prompt: "Prompt leeren",
        catalog_action_filament: "Filament wählen", catalog_action_device_monitor: "Geräte-Monitor",
        catalog_action_clear_plate: "Platte leeren", catalog_action_support: "Stützstruktur",
        catalog_action_emboss: "Text-Prägung", catalog_action_preview: "Vorschau-Modus",
        catalog_action_reset: "Zurücksetzen", catalog_action_audio: "Audiolautstärke",
        catalog_action_fps: "FPS-Zähler", catalog_action_camera: "Kamera umschalten",
        catalog_action_terminal: "Terminal", catalog_action_split_terminal: "Terminal teilen",
        flash_started: "Firmware-Flash erfolgreich gestartet!",
        flash_error: "Flash-Fehler: {error}", flash_start_error: "Fehler beim Start",
        flash_network_error: "Netzwerkfehler beim Flash-Start",
        bootloader_started: "Bootloader-Modus ausgelöst (Zero-Touch CDC Reset)!",
        bootloader_failed: "Bootloader-Reset fehlgeschlagen",
        firmware_success: "Firmware erfolgreich geflasht!",
        flash_failed: "Flash-Fehler aufgetreten!", flash_failed_short: "Flash fehlgeschlagen",
        copy_unavailable: "Kein C-Code zum Kopieren vorhanden",
        copy_success: "C-Code in Zwischenablage kopiert!", code_copied: "C-Code kopiert!",
        bitmap_unavailable: "Kein Icon zum Herunterladen konvertiert",
        header_downloaded: "Header-Datei {name} heruntergeladen!"
    },
    en: {
        settings_tab_flasher: "ESP32-S3 Flasher",
        no_icons: "No icons found for “{query}”",
        more_icons: "+{count} more icons ({remaining} remaining)",
        no_profiles: "No profiles found for “{query}”",
        try_other_search: "Try another category or search term.",
        remove_profile: "Remove profile",
        double_click_profile: "Double-click a macro to switch profiles",
        home_description: "Permanently return to the Home screen (Clock / Standby)",
        generic_macro: "Macro {slot}", standard_macro_desc: "Default macro {slot}",
        macro_slot_desc: "Macro slot {slot}", active_label: "Active",
        profile_enabled: "{name} (Standard Mode · 15 macros) enabled",
        hardware_profile_enabled: "Hardware: {name} enabled",
        backend_started: "Desktop backend started automatically!",
        reload_extension: "Please reload the extension once at opera://extensions (or chrome://extensions)!",
        macro_mode_toast: "Macro Mode enabled (16 macros)",
        clock_mode_toast: "Clock / Standby enabled",
        home_toast: "Returning to the Home screen (Clock)",
        action_executed: "{name} ({action}) executed",
        carousel_closed: "Profile carousel closed",
        carousel_open: "Profile carousel opened: Turn to switch, click to confirm",
        home_slot_toast: "Slot 16: Return to Home screen (Clock)",
        home_slot_reset: "Slot 16 (Home) reset",
        slot_reset: "Slot {slot} reset to default",
        min_profile: "At least one profile must remain active.",
        profile_deactivated: "{name} deactivated",
        profile_changed: "Profile switched: {name}",
        profile_cycle: "Profile: {name} ({index}/{total})",
        new_profile_prompt: "Enter a name for the new app profile:",
        empty_profile_desc: "Custom profile with 16 customizable macros.",
        profile_created: "Profile “{name}” created!",
        usb_connected_toast: "Essential Knob connected directly via USB!",
        web_serial_unavailable: "Web Serial API is not available in this browser",
        connection_error: "Connection error: {error}",
        bluetooth_enabled: "Bluetooth (BLE) connection enabled",
        usb_enabled: "USB cable connection enabled",
        auto_adjusted: "Automatically adjusted: {name}",
        profile_desc: "Professional 16-channel macro profile for {name} with native Windows detection.",
        home_catalog_desc: "Return to Clock / Home (State 1)",
        catalog_action_copy: "Copy", catalog_action_regenerate: "Regenerate",
        catalog_action_close_tab: "Close Tab", catalog_action_enlarge: "Enlarge Text",
        catalog_action_undo: "Undo", catalog_action_clear_prompt: "Clear Prompt",
        catalog_action_filament: "Select Filament", catalog_action_device_monitor: "Device Monitor",
        catalog_action_clear_plate: "Clear Plate", catalog_action_support: "Support Structure",
        catalog_action_emboss: "Text Emboss", catalog_action_preview: "Preview Mode",
        catalog_action_reset: "Reset", catalog_action_audio: "Audio Volume",
        catalog_action_fps: "FPS Counter", catalog_action_camera: "Toggle Camera",
        catalog_action_terminal: "Terminal", catalog_action_split_terminal: "Split Terminal",
        flash_started: "Firmware flash started successfully!",
        flash_error: "Flash error: {error}", flash_start_error: "Failed to start",
        flash_network_error: "Network error while starting flash",
        bootloader_started: "Bootloader mode triggered (Zero-Touch CDC reset)!",
        bootloader_failed: "Bootloader reset failed",
        firmware_success: "Firmware flashed successfully!",
        flash_failed: "A flash error occurred!", flash_failed_short: "Flash failed",
        copy_unavailable: "No C code available to copy",
        copy_success: "C code copied to clipboard!", code_copied: "C code copied!",
        bitmap_unavailable: "No icon converted for download",
        header_downloaded: "Header file {name} downloaded!"
    },
    fr: {
        settings_tab_flasher: "Flasheur ESP32-S3", no_icons: "Aucune icône trouvée pour « {query} »",
        more_icons: "+Charger {count} icônes de plus ({remaining} restantes)",
        no_profiles: "Aucun profil trouvé pour « {query} »",
        try_other_search: "Essayez une autre catégorie ou un autre terme de recherche.",
        remove_profile: "Supprimer le profil", double_click_profile: "Double-cliquez sur une macro pour changer de profil",
        home_description: "Revenir toujours à l'écran d'accueil (horloge / veille)",
        generic_macro: "Macro {slot}", standard_macro_desc: "Macro par défaut {slot}",
        macro_slot_desc: "Emplacement de macro {slot}", active_label: "Actif",
        profile_enabled: "{name} (mode standard · 15 macros) activé",
        hardware_profile_enabled: "Matériel : {name} activé",
        backend_started: "Backend de bureau démarré automatiquement !",
        reload_extension: "Veuillez recharger l'extension une fois sur opera://extensions (ou chrome://extensions) !",
        macro_mode_toast: "Mode Macro activé (16 macros)", clock_mode_toast: "Horloge / veille activée",
        home_toast: "Retour à l'écran d'accueil (horloge)", action_executed: "{name} ({action}) exécuté",
        carousel_closed: "Carrousel de profils fermé",
        carousel_open: "Carrousel ouvert : tournez pour changer, cliquez pour confirmer",
        home_slot_toast: "Slot 16 : retour à l'écran d'accueil (horloge)",
        home_slot_reset: "Slot 16 (Accueil) réinitialisé", slot_reset: "Slot {slot} réinitialisé par défaut",
        min_profile: "Au moins un profil doit rester actif.", profile_deactivated: "{name} désactivé",
        profile_changed: "Profil changé : {name}", profile_cycle: "Profil : {name} ({index}/{total})",
        new_profile_prompt: "Saisissez un nom pour le nouveau profil d'application :",
        empty_profile_desc: "Profil personnalisé avec 16 macros configurables.",
        profile_created: "Profil « {name} » créé !", usb_connected_toast: "Essential Knob connecté directement par USB !",
        web_serial_unavailable: "Web Serial API indisponible dans ce navigateur",
        connection_error: "Erreur de connexion : {error}", bluetooth_enabled: "Connexion Bluetooth (BLE) activée",
        usb_enabled: "Connexion par câble USB activée", auto_adjusted: "Ajustement automatique : {name}",
        profile_desc: "Profil macro professionnel à 16 canaux pour {name} avec détection Windows native.",
        home_catalog_desc: "Retour à l'horloge / accueil (State 1)",
        catalog_action_copy: "Copier", catalog_action_regenerate: "Régénérer", catalog_action_close_tab: "Fermer l'onglet",
        catalog_action_enlarge: "Agrandir le texte", catalog_action_undo: "Annuler", catalog_action_clear_prompt: "Effacer le prompt",
        catalog_action_filament: "Choisir le filament", catalog_action_device_monitor: "Moniteur d'appareil",
        catalog_action_clear_plate: "Vider le plateau", catalog_action_support: "Structure de support",
        catalog_action_emboss: "Gravure de texte", catalog_action_preview: "Mode aperçu",
        catalog_action_reset: "Réinitialiser", catalog_action_audio: "Volume audio",
        catalog_action_fps: "Compteur FPS", catalog_action_camera: "Basculer la caméra",
        catalog_action_terminal: "Terminal", catalog_action_split_terminal: "Diviser le terminal",
        flash_started: "Flash du firmware démarré avec succès !", flash_error: "Erreur de flash : {error}",
        flash_start_error: "Échec du démarrage", flash_network_error: "Erreur réseau au démarrage du flash",
        bootloader_started: "Mode bootloader activé (réinitialisation CDC Zero-Touch) !",
        bootloader_failed: "Échec de la réinitialisation du bootloader",
        firmware_success: "Firmware flashé avec succès !", flash_failed: "Une erreur de flash est survenue !",
        flash_failed_short: "Échec du flash", copy_unavailable: "Aucun code C à copier",
        copy_success: "Code C copié dans le presse-papiers !", code_copied: "Code C copié !",
        bitmap_unavailable: "Aucune icône convertie à télécharger",
        header_downloaded: "Fichier d'en-tête {name} téléchargé !"
    },
    es: {
        settings_tab_flasher: "Flasher ESP32-S3", no_icons: "No se encontraron iconos para «{query}»",
        more_icons: "+Cargar {count} iconos más ({remaining} restantes)",
        no_profiles: "No se encontraron perfiles para «{query}»",
        try_other_search: "Prueba otra categoría o término de búsqueda.",
        remove_profile: "Eliminar perfil", double_click_profile: "Haz doble clic en una macro para cambiar de perfil",
        home_description: "Volver siempre a la pantalla de inicio (reloj / espera)",
        generic_macro: "Macro {slot}", standard_macro_desc: "Macro predeterminada {slot}",
        macro_slot_desc: "Ranura de macro {slot}", active_label: "Activo",
        profile_enabled: "{name} (modo estándar · 15 macros) activado",
        hardware_profile_enabled: "Hardware: {name} activado",
        backend_started: "¡Backend de escritorio iniciado automáticamente!",
        reload_extension: "Recarga la extensión una vez en opera://extensions (o chrome://extensions).",
        macro_mode_toast: "Modo macro activado (16 macros)", clock_mode_toast: "Reloj / espera activado",
        home_toast: "Volviendo a la pantalla de inicio (reloj)", action_executed: "{name} ({action}) ejecutado",
        carousel_closed: "Carrusel de perfiles cerrado",
        carousel_open: "Carrusel abierto: gira para cambiar y haz clic para confirmar",
        home_slot_toast: "Ranura 16: volver a la pantalla de inicio (reloj)",
        home_slot_reset: "Ranura 16 (Inicio) restablecida", slot_reset: "Ranura {slot} restablecida",
        min_profile: "Debe quedar al menos un perfil activo.", profile_deactivated: "{name} desactivado",
        profile_changed: "Perfil cambiado: {name}", profile_cycle: "Perfil: {name} ({index}/{total})",
        new_profile_prompt: "Introduce un nombre para el nuevo perfil de aplicación:",
        empty_profile_desc: "Perfil personalizado con 16 macros configurables.",
        profile_created: "¡Perfil «{name}» creado!", usb_connected_toast: "¡Essential Knob conectado directamente por USB!",
        web_serial_unavailable: "Web Serial API no disponible en este navegador",
        connection_error: "Error de conexión: {error}", bluetooth_enabled: "Conexión Bluetooth (BLE) activada",
        usb_enabled: "Conexión por cable USB activada", auto_adjusted: "Ajuste automático: {name}",
        profile_desc: "Perfil profesional de macros de 16 canales para {name} con detección nativa de Windows.",
        home_catalog_desc: "Volver al reloj / inicio (State 1)",
        catalog_action_copy: "Copiar", catalog_action_regenerate: "Regenerar", catalog_action_close_tab: "Cerrar pestaña",
        catalog_action_enlarge: "Aumentar texto", catalog_action_undo: "Deshacer", catalog_action_clear_prompt: "Borrar prompt",
        catalog_action_filament: "Elegir filamento", catalog_action_device_monitor: "Monitor del dispositivo",
        catalog_action_clear_plate: "Limpiar placa", catalog_action_support: "Estructura de soporte",
        catalog_action_emboss: "Relieve de texto", catalog_action_preview: "Modo de vista previa",
        catalog_action_reset: "Restablecer", catalog_action_audio: "Volumen de audio",
        catalog_action_fps: "Contador de FPS", catalog_action_camera: "Alternar cámara",
        catalog_action_terminal: "Terminal", catalog_action_split_terminal: "Dividir terminal",
        flash_started: "¡Flash de firmware iniciado correctamente!", flash_error: "Error de flash: {error}",
        flash_start_error: "Error al iniciar", flash_network_error: "Error de red al iniciar el flash",
        bootloader_started: "¡Modo bootloader activado (reinicio CDC Zero-Touch)!",
        bootloader_failed: "Error al reiniciar el bootloader", firmware_success: "¡Firmware instalado correctamente!",
        flash_failed: "¡Se produjo un error de flash!", flash_failed_short: "Error de flash",
        copy_unavailable: "No hay código C para copiar", copy_success: "¡Código C copiado al portapapeles!",
        code_copied: "¡Código C copiado!", bitmap_unavailable: "No se convirtió ningún icono para descargar",
        header_downloaded: "¡Archivo de encabezado {name} descargado!"
    },
    it: {
        settings_tab_flasher: "Flasher ESP32-S3", no_icons: "Nessuna icona trovata per «{query}»",
        more_icons: "+Carica altri {count} icon ({remaining} rimanenti)",
        no_profiles: "Nessun profilo trovato per «{query}»",
        try_other_search: "Prova un'altra categoria o un altro termine di ricerca.",
        remove_profile: "Rimuovi profilo", double_click_profile: "Fai doppio clic su una macro per cambiare profilo",
        home_description: "Torna sempre alla schermata Home (orologio / standby)",
        generic_macro: "Macro {slot}", standard_macro_desc: "Macro predefinita {slot}",
        macro_slot_desc: "Slot macro {slot}", active_label: "Attivo",
        profile_enabled: "{name} (modalità standard · 15 macro) attivato",
        hardware_profile_enabled: "Hardware: {name} attivato",
        backend_started: "Backend desktop avviato automaticamente!",
        reload_extension: "Ricarica l'estensione una volta su opera://extensions (o chrome://extensions).",
        macro_mode_toast: "Modalità Macro attivata (16 macro)", clock_mode_toast: "Orologio / standby attivato",
        home_toast: "Ritorno alla schermata Home (orologio)", action_executed: "{name} ({action}) eseguito",
        carousel_closed: "Carosello profili chiuso",
        carousel_open: "Carosello aperto: gira per cambiare, clicca per confermare",
        home_slot_toast: "Slot 16: torna alla schermata Home (orologio)",
        home_slot_reset: "Slot 16 (Home) ripristinato", slot_reset: "Slot {slot} ripristinato",
        min_profile: "Almeno un profilo deve rimanere attivo.", profile_deactivated: "{name} disattivato",
        profile_changed: "Profilo cambiato: {name}", profile_cycle: "Profilo: {name} ({index}/{total})",
        new_profile_prompt: "Inserisci un nome per il nuovo profilo app:",
        empty_profile_desc: "Profilo personalizzato con 16 macro configurabili.",
        profile_created: "Profilo «{name}» creato!", usb_connected_toast: "Essential Knob connesso direttamente via USB!",
        web_serial_unavailable: "Web Serial API non disponibile in questo browser",
        connection_error: "Errore di connessione: {error}", bluetooth_enabled: "Connessione Bluetooth (BLE) attivata",
        usb_enabled: "Connessione via cavo USB attivata", auto_adjusted: "Adattato automaticamente: {name}",
        profile_desc: "Profilo macro professionale a 16 canali per {name} con rilevamento Windows nativo.",
        home_catalog_desc: "Torna all'orologio / Home (State 1)",
        catalog_action_copy: "Copia", catalog_action_regenerate: "Rigenera", catalog_action_close_tab: "Chiudi scheda",
        catalog_action_enlarge: "Ingrandisci testo", catalog_action_undo: "Annulla", catalog_action_clear_prompt: "Cancella prompt",
        catalog_action_filament: "Scegli filamento", catalog_action_device_monitor: "Monitor dispositivo",
        catalog_action_clear_plate: "Svuota piano", catalog_action_support: "Struttura di supporto",
        catalog_action_emboss: "Rilievo testo", catalog_action_preview: "Modalità anteprima",
        catalog_action_reset: "Ripristina", catalog_action_audio: "Volume audio",
        catalog_action_fps: "Contatore FPS", catalog_action_camera: "Attiva/disattiva videocamera",
        catalog_action_terminal: "Terminale", catalog_action_split_terminal: "Dividi terminale",
        flash_started: "Flash firmware avviato correttamente!", flash_error: "Errore flash: {error}",
        flash_start_error: "Errore all'avvio", flash_network_error: "Errore di rete all'avvio del flash",
        bootloader_started: "Modalità bootloader avviata (reset CDC Zero-Touch)!",
        bootloader_failed: "Reset bootloader non riuscito", firmware_success: "Firmware flashato correttamente!",
        flash_failed: "Si è verificato un errore flash!", flash_failed_short: "Flash non riuscito",
        copy_unavailable: "Nessun codice C da copiare", copy_success: "Codice C copiato negli appunti!",
        code_copied: "Codice C copiato!", bitmap_unavailable: "Nessuna icona convertita da scaricare",
        header_downloaded: "File header {name} scaricato!"
    },
    pt: {
        settings_tab_flasher: "Flasher ESP32-S3", no_icons: "Nenhum ícone encontrado para “{query}”",
        more_icons: "+Carregar mais {count} ícones ({remaining} restantes)",
        no_profiles: "Nenhum perfil encontrado para “{query}”",
        try_other_search: "Tente outra categoria ou termo de pesquisa.",
        remove_profile: "Remover perfil", double_click_profile: "Clique duas vezes em uma macro para trocar de perfil",
        home_description: "Voltar sempre à tela inicial (relógio / espera)",
        generic_macro: "Macro {slot}", standard_macro_desc: "Macro padrão {slot}",
        macro_slot_desc: "Slot de macro {slot}", active_label: "Ativo",
        profile_enabled: "{name} (modo padrão · 15 macros) ativado",
        hardware_profile_enabled: "Hardware: {name} ativado",
        backend_started: "Backend de desktop iniciado automaticamente!",
        reload_extension: "Recarregue a extensão uma vez em opera://extensions (ou chrome://extensions).",
        macro_mode_toast: "Modo Macro ativado (16 macros)", clock_mode_toast: "Relógio / espera ativado",
        home_toast: "Voltando à tela inicial (relógio)", action_executed: "{name} ({action}) executado",
        carousel_closed: "Carrossel de perfis fechado",
        carousel_open: "Carrossel aberto: gire para trocar e clique para confirmar",
        home_slot_toast: "Slot 16: voltar à tela inicial (relógio)",
        home_slot_reset: "Slot 16 (Início) redefinido", slot_reset: "Slot {slot} redefinido para o padrão",
        min_profile: "Pelo menos um perfil deve permanecer ativo.", profile_deactivated: "{name} desativado",
        profile_changed: "Perfil alterado: {name}", profile_cycle: "Perfil: {name} ({index}/{total})",
        new_profile_prompt: "Digite um nome para o novo perfil de aplicativo:",
        empty_profile_desc: "Perfil personalizado com 16 macros configuráveis.",
        profile_created: "Perfil “{name}” criado!", usb_connected_toast: "Essential Knob conectado diretamente via USB!",
        web_serial_unavailable: "Web Serial API não disponível neste navegador",
        connection_error: "Erro de conexão: {error}", bluetooth_enabled: "Conexão Bluetooth (BLE) ativada",
        usb_enabled: "Conexão por cabo USB ativada", auto_adjusted: "Ajustado automaticamente: {name}",
        profile_desc: "Perfil profissional de macros de 16 canais para {name} com detecção nativa do Windows.",
        home_catalog_desc: "Voltar ao relógio / início (State 1)",
        catalog_action_copy: "Copiar", catalog_action_regenerate: "Gerar novamente", catalog_action_close_tab: "Fechar aba",
        catalog_action_enlarge: "Aumentar texto", catalog_action_undo: "Desfazer", catalog_action_clear_prompt: "Limpar prompt",
        catalog_action_filament: "Selecionar filamento", catalog_action_device_monitor: "Monitor do dispositivo",
        catalog_action_clear_plate: "Limpar mesa", catalog_action_support: "Estrutura de suporte",
        catalog_action_emboss: "Relevo de texto", catalog_action_preview: "Modo de pré-visualização",
        catalog_action_reset: "Redefinir", catalog_action_audio: "Volume de áudio",
        catalog_action_fps: "Contador de FPS", catalog_action_camera: "Alternar câmera",
        catalog_action_terminal: "Terminal", catalog_action_split_terminal: "Dividir terminal",
        flash_started: "Flash do firmware iniciado com sucesso!", flash_error: "Erro de flash: {error}",
        flash_start_error: "Falha ao iniciar", flash_network_error: "Erro de rede ao iniciar o flash",
        bootloader_started: "Modo bootloader iniciado (reset CDC Zero-Touch)!",
        bootloader_failed: "Falha ao redefinir o bootloader", firmware_success: "Firmware gravado com sucesso!",
        flash_failed: "Ocorreu um erro de flash!", flash_failed_short: "Falha no flash",
        copy_unavailable: "Não há código C para copiar", copy_success: "Código C copiado para a área de transferência!",
        code_copied: "Código C copiado!", bitmap_unavailable: "Nenhum ícone convertido para baixar",
        header_downloaded: "Arquivo de cabeçalho {name} baixado!"
    },
    nl: {
        settings_tab_flasher: "ESP32-S3-flasher", no_icons: "Geen pictogrammen gevonden voor ‘{query}’",
        more_icons: "+Nog {count} pictogrammen laden ({remaining} resterend)",
        no_profiles: "Geen profielen gevonden voor ‘{query}’",
        try_other_search: "Probeer een andere categorie of zoekterm.",
        remove_profile: "Profiel verwijderen", double_click_profile: "Dubbelklik op een macro om van profiel te wisselen",
        home_description: "Altijd terugkeren naar het startscherm (klok / stand-by)",
        generic_macro: "Macro {slot}", standard_macro_desc: "Standaardmacro {slot}",
        macro_slot_desc: "Macroslot {slot}", active_label: "Actief",
        profile_enabled: "{name} (standaardmodus · 15 macro's) ingeschakeld",
        hardware_profile_enabled: "Hardware: {name} ingeschakeld",
        backend_started: "Desktopbackend automatisch gestart!",
        reload_extension: "Laad de extensie opnieuw via opera://extensions (of chrome://extensions).",
        macro_mode_toast: "Macromodus ingeschakeld (16 macro's)", clock_mode_toast: "Klok / stand-by ingeschakeld",
        home_toast: "Terug naar het startscherm (klok)", action_executed: "{name} ({action}) uitgevoerd",
        carousel_closed: "Profielcarrousel gesloten",
        carousel_open: "Profielcarrousel geopend: draai om te wisselen, klik om te bevestigen",
        home_slot_toast: "Slot 16: terug naar startscherm (klok)",
        home_slot_reset: "Slot 16 (Home) gereset", slot_reset: "Slot {slot} teruggezet naar standaard",
        min_profile: "Er moet minimaal één profiel actief blijven.", profile_deactivated: "{name} uitgeschakeld",
        profile_changed: "Profiel gewijzigd: {name}", profile_cycle: "Profiel: {name} ({index}/{total})",
        new_profile_prompt: "Voer een naam in voor het nieuwe app-profiel:",
        empty_profile_desc: "Aangepast profiel met 16 aanpasbare macro's.",
        profile_created: "Profiel ‘{name}’ gemaakt!", usb_connected_toast: "Essential Knob rechtstreeks via USB verbonden!",
        web_serial_unavailable: "Web Serial API is niet beschikbaar in deze browser",
        connection_error: "Verbindingsfout: {error}", bluetooth_enabled: "Bluetooth-verbinding (BLE) ingeschakeld",
        usb_enabled: "USB-kabelverbinding ingeschakeld", auto_adjusted: "Automatisch aangepast: {name}",
        profile_desc: "Professioneel 16-kanaals macroprofiel voor {name} met native Windows-detectie.",
        home_catalog_desc: "Terug naar klok / Home (State 1)",
        catalog_action_copy: "Kopiëren", catalog_action_regenerate: "Opnieuw genereren", catalog_action_close_tab: "Tabblad sluiten",
        catalog_action_enlarge: "Tekst vergroten", catalog_action_undo: "Ongedaan maken", catalog_action_clear_prompt: "Prompt wissen",
        catalog_action_filament: "Filament kiezen", catalog_action_device_monitor: "Apparaatmonitor",
        catalog_action_clear_plate: "Plaat leegmaken", catalog_action_support: "Ondersteuningsstructuur",
        catalog_action_emboss: "Tekst reliëf", catalog_action_preview: "Voorbeeldmodus",
        catalog_action_reset: "Resetten", catalog_action_audio: "Audiovolume",
        catalog_action_fps: "FPS-teller", catalog_action_camera: "Camera wisselen",
        catalog_action_terminal: "Terminal", catalog_action_split_terminal: "Terminal splitsen",
        flash_started: "Firmware-flashen gestart!", flash_error: "Flashfout: {error}",
        flash_start_error: "Starten mislukt", flash_network_error: "Netwerkfout bij starten van flash",
        bootloader_started: "Bootloadermodus gestart (Zero-Touch CDC-reset)!",
        bootloader_failed: "Bootloader-reset mislukt", firmware_success: "Firmware succesvol geflasht!",
        flash_failed: "Er is een flashfout opgetreden!", flash_failed_short: "Flashen mislukt",
        copy_unavailable: "Geen C-code om te kopiëren", copy_success: "C-code naar klembord gekopieerd!",
        code_copied: "C-code gekopieerd!", bitmap_unavailable: "Geen pictogram geconverteerd om te downloaden",
        header_downloaded: "Headerbestand {name} gedownload!"
    },
    pl: {
        settings_tab_flasher: "Flasher ESP32-S3", no_icons: "Nie znaleziono ikon dla „{query}”",
        more_icons: "+Załaduj jeszcze {count} ikon ({remaining} pozostało)",
        no_profiles: "Nie znaleziono profili dla „{query}”",
        try_other_search: "Spróbuj wybrać inną kategorię lub wpisać inne hasło.",
        remove_profile: "Usuń profil", double_click_profile: "Kliknij dwukrotnie makro, aby zmienić profil",
        home_description: "Zawsze wracaj do ekranu głównego (zegar / tryb gotowości)",
        generic_macro: "Makro {slot}", standard_macro_desc: "Domyślne makro {slot}",
        macro_slot_desc: "Slot makra {slot}", active_label: "Aktywny",
        profile_enabled: "{name} (tryb standardowy · 15 makr) włączono",
        hardware_profile_enabled: "Sprzęt: włączono {name}",
        backend_started: "Backend komputera uruchomiono automatycznie!",
        reload_extension: "Uruchom ponownie rozszerzenie na opera://extensions (lub chrome://extensions).",
        macro_mode_toast: "Tryb makr włączony (16 makr)", clock_mode_toast: "Zegar / tryb gotowości włączony",
        home_toast: "Powrót do ekranu głównego (zegar)", action_executed: "Wykonano: {name} ({action})",
        carousel_closed: "Karuzela profili zamknięta",
        carousel_open: "Karuzela otwarta: obracaj, aby zmienić, kliknij, aby zatwierdzić",
        home_slot_toast: "Slot 16: powrót do ekranu głównego (zegar)",
        home_slot_reset: "Slot 16 (Home) zresetowany", slot_reset: "Slot {slot} przywrócony do domyślnego",
        min_profile: "Co najmniej jeden profil musi pozostać aktywny.", profile_deactivated: "{name} wyłączono",
        profile_changed: "Zmieniono profil: {name}", profile_cycle: "Profil: {name} ({index}/{total})",
        new_profile_prompt: "Wpisz nazwę nowego profilu aplikacji:",
        empty_profile_desc: "Profil niestandardowy z 16 konfigurowalnymi makrami.",
        profile_created: "Utworzono profil „{name}”!", usb_connected_toast: "Essential Knob połączono bezpośrednio przez USB!",
        web_serial_unavailable: "Web Serial API jest niedostępne w tej przeglądarce",
        connection_error: "Błąd połączenia: {error}", bluetooth_enabled: "Włączono połączenie Bluetooth (BLE)",
        usb_enabled: "Włączono połączenie kablem USB", auto_adjusted: "Automatycznie dopasowano: {name}",
        profile_desc: "Profesjonalny 16-kanałowy profil makr dla {name} z natywnym wykrywaniem Windows.",
        home_catalog_desc: "Powrót do zegara / ekranu głównego (State 1)",
        catalog_action_copy: "Kopiuj", catalog_action_regenerate: "Wygeneruj ponownie", catalog_action_close_tab: "Zamknij kartę",
        catalog_action_enlarge: "Powiększ tekst", catalog_action_undo: "Cofnij", catalog_action_clear_prompt: "Wyczyść prompt",
        catalog_action_filament: "Wybierz filament", catalog_action_device_monitor: "Monitor urządzenia",
        catalog_action_clear_plate: "Wyczyść platformę", catalog_action_support: "Struktura podporowa",
        catalog_action_emboss: "Wytłoczenie tekstu", catalog_action_preview: "Tryb podglądu",
        catalog_action_reset: "Resetuj", catalog_action_audio: "Głośność",
        catalog_action_fps: "Licznik FPS", catalog_action_camera: "Przełącz kamerę",
        catalog_action_terminal: "Terminal", catalog_action_split_terminal: "Podziel terminal",
        flash_started: "Rozpoczęto flashowanie firmware!", flash_error: "Błąd flashowania: {error}",
        flash_start_error: "Nie udało się uruchomić", flash_network_error: "Błąd sieci podczas uruchamiania flashowania",
        bootloader_started: "Uruchomiono tryb bootloadera (reset CDC Zero-Touch)!",
        bootloader_failed: "Reset bootloadera nie powiódł się", firmware_success: "Pomyślnie wgrano firmware!",
        flash_failed: "Wystąpił błąd flashowania!", flash_failed_short: "Flashowanie nie powiodło się",
        copy_unavailable: "Brak kodu C do skopiowania", copy_success: "Skopiowano kod C do schowka!",
        code_copied: "Skopiowano kod C!", bitmap_unavailable: "Nie przekonwertowano ikony do pobrania",
        header_downloaded: "Pobrano plik nagłówkowy {name}!"
    },
    tr: {
        settings_tab_flasher: "ESP32-S3 yükleyici", no_icons: "“{query}” için simge bulunamadı",
        more_icons: "+{count} simge daha yükle ({remaining} kaldı)",
        no_profiles: "“{query}” için profil bulunamadı",
        try_other_search: "Başka bir kategori veya arama terimi deneyin.",
        remove_profile: "Profili kaldır", double_click_profile: "Profili değiştirmek için makroya çift tıklayın",
        home_description: "Her zaman ana ekrana dön (Saat / Bekleme)",
        generic_macro: "Makro {slot}", standard_macro_desc: "Varsayılan makro {slot}",
        macro_slot_desc: "Makro yuvası {slot}", active_label: "Etkin",
        profile_enabled: "{name} (Standart mod · 15 makro) etkinleştirildi",
        hardware_profile_enabled: "Donanım: {name} etkinleştirildi",
        backend_started: "Masaüstü arka ucu otomatik başlatıldı!",
        reload_extension: "Lütfen uzantıyı opera://extensions (veya chrome://extensions) üzerinden yeniden yükleyin!",
        macro_mode_toast: "Makro modu etkinleştirildi (16 makro)", clock_mode_toast: "Saat / Bekleme etkinleştirildi",
        home_toast: "Ana ekrana dönülüyor (Saat)", action_executed: "{name} ({action}) çalıştırıldı",
        carousel_closed: "Profil karuseli kapatıldı",
        carousel_open: "Profil karuseli açıldı: değiştirmek için çevirin, onaylamak için tıklayın",
        home_slot_toast: "Yuva 16: ana ekrana dön (Saat)",
        home_slot_reset: "Yuva 16 (Ana Sayfa) sıfırlandı", slot_reset: "Yuva {slot} varsayılana sıfırlandı",
        min_profile: "En az bir profil etkin kalmalıdır.", profile_deactivated: "{name} devre dışı bırakıldı",
        profile_changed: "Profil değiştirildi: {name}", profile_cycle: "Profil: {name} ({index}/{total})",
        new_profile_prompt: "Yeni uygulama profili için bir ad girin:",
        empty_profile_desc: "16 özelleştirilebilir makro içeren özel profil.",
        profile_created: "“{name}” profili oluşturuldu!", usb_connected_toast: "Essential Knob doğrudan USB ile bağlandı!",
        web_serial_unavailable: "Bu tarayıcıda Web Serial API kullanılamıyor",
        connection_error: "Bağlantı hatası: {error}", bluetooth_enabled: "Bluetooth (BLE) bağlantısı etkinleştirildi",
        usb_enabled: "USB kablo bağlantısı etkinleştirildi", auto_adjusted: "Otomatik ayarlandı: {name}",
        profile_desc: "Windows algılamalı, {name} için profesyonel 16 kanallı makro profili.",
        home_catalog_desc: "Saat / Ana Sayfa ekranına dön (State 1)",
        catalog_action_copy: "Kopyala", catalog_action_regenerate: "Yeniden oluştur", catalog_action_close_tab: "Sekmeyi kapat",
        catalog_action_enlarge: "Metni büyüt", catalog_action_undo: "Geri al", catalog_action_clear_prompt: "İstemi temizle",
        catalog_action_filament: "Filament seç", catalog_action_device_monitor: "Cihaz monitörü",
        catalog_action_clear_plate: "Tablayı temizle", catalog_action_support: "Destek yapısı",
        catalog_action_emboss: "Kabartma metin", catalog_action_preview: "Önizleme modu",
        catalog_action_reset: "Sıfırla", catalog_action_audio: "Ses seviyesi",
        catalog_action_fps: "FPS sayacı", catalog_action_camera: "Kamerayı değiştir",
        catalog_action_terminal: "Terminal", catalog_action_split_terminal: "Terminali böl",
        flash_started: "Yazılım yükleme başarıyla başlatıldı!", flash_error: "Yükleme hatası: {error}",
        flash_start_error: "Başlatma başarısız", flash_network_error: "Yükleme başlatılırken ağ hatası",
        bootloader_started: "Önyükleyici modu başlatıldı (Zero-Touch CDC sıfırlama)!",
        bootloader_failed: "Önyükleyici sıfırlanamadı", firmware_success: "Yazılım başarıyla yüklendi!",
        flash_failed: "Yükleme hatası oluştu!", flash_failed_short: "Yükleme başarısız",
        copy_unavailable: "Kopyalanacak C kodu yok", copy_success: "C kodu panoya kopyalandı!",
        code_copied: "C kodu kopyalandı!", bitmap_unavailable: "İndirmek için dönüştürülmüş simge yok",
        header_downloaded: "{name} başlık dosyası indirildi!"
    }
};

Object.keys(DYNAMIC_I18N).forEach(lang => Object.assign(I18N[lang], DYNAMIC_I18N[lang]));

const SLOT_LABEL_I18N = {
    de: { home_slot_label: "Slot 16 (Home)", slot_label: "Slot {slot}", home_shortcut_label: "State 1 (Clock Screen)" },
    en: { home_slot_label: "Slot 16 (Home)", slot_label: "Slot {slot}", home_shortcut_label: "State 1 (Clock Screen)" },
    fr: { home_slot_label: "Slot 16 (Accueil)", slot_label: "Emplacement {slot}", home_shortcut_label: "State 1 (écran horloge)" },
    es: { home_slot_label: "Ranura 16 (Inicio)", slot_label: "Ranura {slot}", home_shortcut_label: "State 1 (pantalla de reloj)" },
    it: { home_slot_label: "Slot 16 (Home)", slot_label: "Slot {slot}", home_shortcut_label: "State 1 (schermata orologio)" },
    pt: { home_slot_label: "Slot 16 (Início)", slot_label: "Slot {slot}", home_shortcut_label: "State 1 (tela do relógio)" },
    nl: { home_slot_label: "Slot 16 (Home)", slot_label: "Slot {slot}", home_shortcut_label: "State 1 (klokscherm)" },
    pl: { home_slot_label: "Slot 16 (Home)", slot_label: "Slot {slot}", home_shortcut_label: "State 1 (ekran zegara)" },
    tr: { home_slot_label: "Yuva 16 (Ana Sayfa)", slot_label: "Yuva {slot}", home_shortcut_label: "State 1 (saat ekranı)" }
};
Object.keys(SLOT_LABEL_I18N).forEach(lang => Object.assign(I18N[lang], SLOT_LABEL_I18N[lang]));

const MARKETPLACE_I18N = {
    de: { category_all: "Alle {count} Vorlagen", category_creative: "Kreativ & Foto", category_3d: "3D & CAD", category_developer: "Entwickler & Web", category_gaming: "Gaming & Launchers", category_music: "Musik & Audio", category_streaming: "Streaming & Social", category_productivity: "Office & Notizen", category_browser: "Browser", authored_by: "Von {name}", activate_profile: "Aktivieren", install_profile: "Profil installieren" },
    en: { category_all: "All {count} presets", category_creative: "Creative & Photo", category_3d: "3D & CAD", category_developer: "Developer & Web", category_gaming: "Gaming & Launchers", category_music: "Music & Audio", category_streaming: "Streaming & Social", category_productivity: "Office & Notes", category_browser: "Browser", authored_by: "By {name}", activate_profile: "Activate", install_profile: "Install Profile" },
    fr: { category_all: "Les {count} modèles", category_creative: "Création et photo", category_3d: "3D et CAO", category_developer: "Développement et Web", category_gaming: "Jeux et lanceurs", category_music: "Musique et audio", category_streaming: "Streaming et réseaux sociaux", category_productivity: "Bureau et notes", category_browser: "Navigateur", authored_by: "Par {name}", activate_profile: "Activer", install_profile: "Installer le profil" },
    es: { category_all: "Las {count} plantillas", category_creative: "Creatividad y foto", category_3d: "3D y CAD", category_developer: "Desarrollo y web", category_gaming: "Juegos y lanzadores", category_music: "Música y audio", category_streaming: "Streaming y redes sociales", category_productivity: "Oficina y notas", category_browser: "Navegador", authored_by: "Por {name}", activate_profile: "Activar", install_profile: "Instalar perfil" },
    it: { category_all: "Tutti i {count} modelli", category_creative: "Creatività e foto", category_3d: "3D e CAD", category_developer: "Sviluppo e Web", category_gaming: "Giochi e launcher", category_music: "Musica e audio", category_streaming: "Streaming e social", category_productivity: "Ufficio e note", category_browser: "Browser", authored_by: "Di {name}", activate_profile: "Attiva", install_profile: "Installa profilo" },
    pt: { category_all: "Todos os {count} modelos", category_creative: "Criatividade e foto", category_3d: "3D e CAD", category_developer: "Desenvolvimento e web", category_gaming: "Jogos e inicializadores", category_music: "Música e áudio", category_streaming: "Streaming e redes sociais", category_productivity: "Escritório e notas", category_browser: "Navegador", authored_by: "Por {name}", activate_profile: "Ativar", install_profile: "Instalar perfil" },
    nl: { category_all: "Alle {count} sjablonen", category_creative: "Creatief en foto", category_3d: "3D en CAD", category_developer: "Ontwikkelaar en web", category_gaming: "Gaming en launchers", category_music: "Muziek en audio", category_streaming: "Streaming en sociaal", category_productivity: "Kantoor en notities", category_browser: "Browser", authored_by: "Door {name}", activate_profile: "Activeren", install_profile: "Profiel installeren" },
    pl: { category_all: "Wszystkie szablony ({count})", category_creative: "Kreatywność i zdjęcia", category_3d: "3D i CAD", category_developer: "Programowanie i WWW", category_gaming: "Gry i launchery", category_music: "Muzyka i audio", category_streaming: "Streaming i społeczności", category_productivity: "Biuro i notatki", category_browser: "Przeglądarka", authored_by: "Autor: {name}", activate_profile: "Aktywuj", install_profile: "Zainstaluj profil" },
    tr: { category_all: "{count} hazır profilin tümü", category_creative: "Yaratıcılık ve fotoğraf", category_3d: "3D ve CAD", category_developer: "Geliştirici ve web", category_gaming: "Oyun ve başlatıcılar", category_music: "Müzik ve ses", category_streaming: "Yayın ve sosyal", category_productivity: "Ofis ve notlar", category_browser: "Tarayıcı", authored_by: "{name} tarafından", activate_profile: "Etkinleştir", install_profile: "Profili yükle" }
};
Object.keys(MARKETPLACE_I18N).forEach(lang => Object.assign(I18N[lang], MARKETPLACE_I18N[lang]));

const CONNECTION_I18N = {
    de: { usb_port_label: "Port: {name} (1000 Hz)", usb_default_port_label: "Port: USB Serial (1000 Hz)" },
    en: { usb_port_label: "Port: {name} (1000 Hz)", usb_default_port_label: "Port: USB Serial (1000 Hz)" },
    fr: { usb_port_label: "Port : {name} (1000 Hz)", usb_default_port_label: "Port : USB série (1000 Hz)" },
    es: { usb_port_label: "Puerto: {name} (1000 Hz)", usb_default_port_label: "Puerto: USB serie (1000 Hz)" },
    it: { usb_port_label: "Porta: {name} (1000 Hz)", usb_default_port_label: "Porta: USB seriale (1000 Hz)" },
    pt: { usb_port_label: "Porta: {name} (1000 Hz)", usb_default_port_label: "Porta: USB serial (1000 Hz)" },
    nl: { usb_port_label: "Poort: {name} (1000 Hz)", usb_default_port_label: "Poort: USB serieel (1000 Hz)" },
    pl: { usb_port_label: "Port: {name} (1000 Hz)", usb_default_port_label: "Port: USB szeregowy (1000 Hz)" },
    tr: { usb_port_label: "Port: {name} (1000 Hz)", usb_default_port_label: "Port: USB seri (1000 Hz)" }
};
Object.keys(CONNECTION_I18N).forEach(lang => Object.assign(I18N[lang], CONNECTION_I18N[lang]));

const FLASHER_DYNAMIC_I18N = {
    de: {
        flasher_chip_esp32: "ESP32 (Standard · ESP32-WROOM / DevKit)",
        flasher_chip_auto: "Auto-Detect (Liest Chip-ROM Bootloader)",
        flasher_baud_460800: "460800 Baud (Standard)", flasher_baud_115200: "115200 Baud (Sicher)",
        flasher_target_label: "Ziel-MCU: {name} · Zero-Touch Bootloader",
        flasher_connected_port: "{name} (Aktiv Verbunden)",
        flasher_no_port: "Kein Port erkannt (ESP32 per USB anschließen)",
        flasher_starting_backend: "Starte Backend...",
        flasher_backend_unreachable: "Backend nicht erreichbar (127.0.0.1:8000)"
    },
    en: {
        flasher_chip_esp32: "ESP32 (Standard · ESP32-WROOM / DevKit)",
        flasher_chip_auto: "Auto-detect (reads chip ROM bootloader)",
        flasher_baud_460800: "460800 Baud (Standard)", flasher_baud_115200: "115200 Baud (Safe)",
        flasher_target_label: "Target MCU: {name} · Zero-Touch Bootloader",
        flasher_connected_port: "{name} (Connected)",
        flasher_no_port: "No port detected (connect ESP32 via USB)",
        flasher_starting_backend: "Starting backend...",
        flasher_backend_unreachable: "Backend unavailable (127.0.0.1:8000)"
    },
    fr: {
        flasher_chip_esp32: "ESP32 (standard · ESP32-WROOM / DevKit)",
        flasher_chip_auto: "Détection automatique (lit le bootloader ROM)",
        flasher_baud_460800: "460800 bauds (standard)", flasher_baud_115200: "115200 bauds (sécurisé)",
        flasher_target_label: "MCU cible : {name} · Bootloader Zero-Touch",
        flasher_connected_port: "{name} (connecté)",
        flasher_no_port: "Aucun port détecté (connectez l'ESP32 en USB)",
        flasher_starting_backend: "Démarrage du backend...",
        flasher_backend_unreachable: "Backend inaccessible (127.0.0.1:8000)"
    },
    es: {
        flasher_chip_esp32: "ESP32 (estándar · ESP32-WROOM / DevKit)",
        flasher_chip_auto: "Detección automática (lee el bootloader ROM)",
        flasher_baud_460800: "460800 baudios (estándar)", flasher_baud_115200: "115200 baudios (seguro)",
        flasher_target_label: "MCU objetivo: {name} · Bootloader Zero-Touch",
        flasher_connected_port: "{name} (conectado)",
        flasher_no_port: "No se detecta ningún puerto (conecta el ESP32 por USB)",
        flasher_starting_backend: "Iniciando backend...",
        flasher_backend_unreachable: "Backend no disponible (127.0.0.1:8000)"
    },
    it: {
        flasher_chip_esp32: "ESP32 (standard · ESP32-WROOM / DevKit)",
        flasher_chip_auto: "Rilevamento automatico (legge il bootloader ROM)",
        flasher_baud_460800: "460800 baud (standard)", flasher_baud_115200: "115200 baud (sicuro)",
        flasher_target_label: "MCU target: {name} · Bootloader Zero-Touch",
        flasher_connected_port: "{name} (connesso)",
        flasher_no_port: "Nessuna porta rilevata (collega ESP32 via USB)",
        flasher_starting_backend: "Avvio backend...",
        flasher_backend_unreachable: "Backend non raggiungibile (127.0.0.1:8000)"
    },
    pt: {
        flasher_chip_esp32: "ESP32 (padrão · ESP32-WROOM / DevKit)",
        flasher_chip_auto: "Detecção automática (lê o bootloader ROM)",
        flasher_baud_460800: "460800 baud (padrão)", flasher_baud_115200: "115200 baud (seguro)",
        flasher_target_label: "MCU alvo: {name} · Bootloader Zero-Touch",
        flasher_connected_port: "{name} (conectado)",
        flasher_no_port: "Nenhuma porta detectada (conecte o ESP32 via USB)",
        flasher_starting_backend: "Iniciando backend...",
        flasher_backend_unreachable: "Backend inacessível (127.0.0.1:8000)"
    },
    nl: {
        flasher_chip_esp32: "ESP32 (standaard · ESP32-WROOM / DevKit)",
        flasher_chip_auto: "Automatisch detecteren (leest chip-ROM-bootloader)",
        flasher_baud_460800: "460800 baud (standaard)", flasher_baud_115200: "115200 baud (veilig)",
        flasher_target_label: "Doel-MCU: {name} · Zero-Touch-bootloader",
        flasher_connected_port: "{name} (verbonden)",
        flasher_no_port: "Geen poort gevonden (sluit ESP32 via USB aan)",
        flasher_starting_backend: "Backend starten...",
        flasher_backend_unreachable: "Backend niet bereikbaar (127.0.0.1:8000)"
    },
    pl: {
        flasher_chip_esp32: "ESP32 (standard · ESP32-WROOM / DevKit)",
        flasher_chip_auto: "Wykryj automatycznie (odczytuje bootloader ROM)",
        flasher_baud_460800: "460800 bodów (standard)", flasher_baud_115200: "115200 bodów (bezpiecznie)",
        flasher_target_label: "Docelowy MCU: {name} · Bootloader Zero-Touch",
        flasher_connected_port: "{name} (połączono)",
        flasher_no_port: "Nie wykryto portu (podłącz ESP32 przez USB)",
        flasher_starting_backend: "Uruchamianie backendu...",
        flasher_backend_unreachable: "Backend jest niedostępny (127.0.0.1:8000)"
    },
    tr: {
        flasher_chip_esp32: "ESP32 (standart · ESP32-WROOM / DevKit)",
        flasher_chip_auto: "Otomatik algıla (yonga ROM önyükleyicisini okur)",
        flasher_baud_460800: "460800 baud (standart)", flasher_baud_115200: "115200 baud (güvenli)",
        flasher_target_label: "Hedef MCU: {name} · Zero-Touch önyükleyici",
        flasher_connected_port: "{name} (bağlı)",
        flasher_no_port: "Bağlantı noktası bulunamadı (ESP32'yi USB ile bağlayın)",
        flasher_starting_backend: "Arka uç başlatılıyor...",
        flasher_backend_unreachable: "Arka uca erişilemiyor (127.0.0.1:8000)"
    }
};
Object.keys(FLASHER_DYNAMIC_I18N).forEach(lang => Object.assign(I18N[lang], FLASHER_DYNAMIC_I18N[lang]));

let currentLanguage = localStorage.getItem("essential_knob_lang") || "de";
if (!I18N[currentLanguage]) currentLanguage = "de";

function t(key, params = {}) {
    let value = (I18N[currentLanguage] && I18N[currentLanguage][key]) || I18N.de[key] || key;
    return value.replace(/\{(\w+)\}/g, (match, name) =>
        Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match
    );
}

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\"": "&quot;",
        "'": "&#39;"
    })[char]);
}

function translateCatalogText(value) {
    if (currentLanguage === "de" || typeof value !== "string") return value;
    if (value === "Zurück zur Uhr / Home (State 1)") return t("home_catalog_desc");
    if (value === "Benutzerdefiniertes Profil mit 16 anpassbaren Makros.") return t("empty_profile_desc");

    const defaultMacro = value.match(/^Makro (\d+)$/);
    if (defaultMacro) return t("generic_macro", { slot: defaultMacro[1] });
    const standardMacro = value.match(/^Standard-Makro(?: (\d+))?$/);
    if (standardMacro) return t("standard_macro_desc", { slot: standardMacro[1] || "" });
    const macroSlotDesc = value.match(/^Makro Slot (\d+)$/);
    if (macroSlotDesc) return t("macro_slot_desc", { slot: macroSlotDesc[1] });

    const profileDesc = value.match(/^Professionelles 16-Kanal Makro-Profil für (.+) mit nativer Windows-Erkennung\.$/);
    if (profileDesc) return t("profile_desc", { name: profileDesc[1] });

    const actionKeys = {
        "Kopieren": "catalog_action_copy",
        "Neu generieren": "catalog_action_regenerate",
        "Tab schließen": "catalog_action_close_tab",
        "Text vergrößern": "catalog_action_enlarge",
        "Rückgängig": "catalog_action_undo",
        "Prompt leeren": "catalog_action_clear_prompt",
        "Filament wählen": "catalog_action_filament",
        "Geräte-Monitor": "catalog_action_device_monitor",
        "Platte leeren": "catalog_action_clear_plate",
        "Stützstruktur": "catalog_action_support",
        "Text Prägung": "catalog_action_emboss",
        "Vorschau Modus": "catalog_action_preview",
        "Zurücksetzen": "catalog_action_reset",
        "Audiolautstärke": "catalog_action_audio",
        "FPS Zähler": "catalog_action_fps",
        "Kamera Toggle": "catalog_action_camera",
        "Terminal": "catalog_action_terminal",
        "Split Terminal": "catalog_action_split_terminal"
    };
    if (actionKeys[value]) return t(actionKeys[value]);

    const separator = value.indexOf(": ");
    if (separator > 0) {
        const action = value.slice(separator + 2);
        if (actionKeys[action]) return value.slice(0, separator + 2) + t(actionKeys[action]);
    }
    return value;
}

function applyLanguage(lang) {
    if (!I18N[lang]) lang = "de";
    currentLanguage = lang;
    localStorage.setItem("essential_knob_lang", lang);
    document.documentElement.lang = lang;

    document.querySelectorAll("[data-i18n]").forEach(el => {
        const key = el.getAttribute("data-i18n");
        if (key) el.textContent = t(key, { name: el.getAttribute("data-i18n-name") || "" });
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
        const key = el.getAttribute("data-i18n-placeholder");
        if (key) el.setAttribute("placeholder", t(key));
    });

    document.querySelectorAll("[data-i18n-title]").forEach(el => {
        const key = el.getAttribute("data-i18n-title");
        if (key) el.setAttribute("title", t(key));
    });

    const langSelect = document.getElementById("settings-language");
    if (langSelect && langSelect.value !== lang) {
        langSelect.value = lang;
    }

    ["settings-language", "settings-default-mode", "settings-polling-rate", "settings-flasher-chip", "settings-flasher-baud", "settings-flasher-port"].forEach(id => {
        if (typeof syncCustomDropdown === "function") syncCustomDropdown(id);
    });

    [
        ["clock", "nav_clock"],
        ["macro", "nav_macro"],
        ["marketplace", "nav_marketplace"]
    ].forEach(([id, key]) => {
        const button = document.getElementById("nav-tab-" + id);
        const label = button && button.querySelector("span");
        if (label) {
            label.textContent = t(key);
            const icon = button.querySelector("img");
            if (icon) icon.alt = t(key);
        }
    });

    if (typeof updateConnectionUI === "function") {
        updateConnectionUI(appState.connection_type || "usb", appState.connected_port_name || null);
    }
    if (typeof renderProfileDropdownList === "function") renderProfileDropdownList();
    if (document.getElementById("marketplace-category-bar")) {
        renderMarketplaceCategories();
        renderMarketplaceCards(document.getElementById("marketplace-search-input")?.value || "");
    }
    const iconSearch = document.getElementById("macro-icon-search-input");
    if (document.getElementById("macro-icon-picker-grid")) {
        renderMacroIconPickerGrid(iconSearch ? iconSearch.value : "");
    }
    if (isMorphMode) {
        renderMacroDrawerSlots();
        renderMacroSlotsChips();
        populateMacroEditorForm(selectedEditSlot);
    }
}

function updateRangeSliderProgress(input) {
    if (!input) return;
    const min = parseFloat(input.min || "0");
    const max = parseFloat(input.max || "100");
    const val = parseFloat(input.value || "0");
    const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
    input.style.setProperty("--range-progress", `${Math.max(0, Math.min(100, pct))}%`);
}

function initRangeSliders() {
    document.querySelectorAll('input[type="range"]').forEach(slider => {
        updateRangeSliderProgress(slider);
        slider.addEventListener("input", () => updateRangeSliderProgress(slider));
    });
}

// ============================================================
// CSP-SAFE ACTION DISPATCHER & EVENT DELEGATION (Chrome MV3 Compliant)
// ============================================================
let _brightnessSyncTimer = null;
function syncHaloBrightnessToHardware(rawVal) {
    const pct = Math.max(0, Math.min(100, Math.round(Number(rawVal) || 0)));
    try { localStorage.setItem("essential_halo_brightness", String(pct)); } catch (_) {}
    if (_brightnessSyncTimer) clearTimeout(_brightnessSyncTimer);
    _brightnessSyncTimer = setTimeout(() => {
        fetch(getBackendApiUrl("/api/settings/brightness"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ brightness: pct })
        }).catch(() => {});
    }, 60);
}

// Restore saved Halo LED brightness on load
window.addEventListener("DOMContentLoaded", () => {
    try {
        const saved = localStorage.getItem("essential_halo_brightness");
        if (saved !== null) {
            const slider = document.getElementById("settings-halo-brightness");
            const span = document.getElementById("settings-halo-brightness-val");
            if (slider) slider.value = saved;
            if (span) span.innerText = saved + "%";
        }
    } catch (_) {}
});

function executeAction(expr, target, event) {
    if (!expr) return;
    if (expr.includes("settings-halo-brightness-val")) {
        const span = document.getElementById("settings-halo-brightness-val");
        if (span && target) span.innerText = target.value + "%";
        if (target) syncHaloBrightnessToHardware(target.value);
        return;
    }
    const parts = expr.split(";").map(s => s.trim()).filter(Boolean);
    for (const part of parts) {
        const match = part.match(/^([a-zA-Z0-9_$]+)\((.*)\)$/);
        if (match) {
            const fnName = match[1];
            const rawArgs = match[2].trim();
            const args = [];
            if (rawArgs !== "") {
                // Split comma-separated arguments while respecting quotes
                const tokens = rawArgs.match(/(?:'[^']*'|"[^"]*"|[^,]+)/g) || [];
                for (const tok of tokens) {
                    const tArg = tok.trim();
                    if (tArg === "this.value") {
                        args.push(target ? target.value : undefined);
                    } else if (tArg === "event") {
                        args.push(event);
                    } else if ((tArg.startsWith("'") && tArg.endsWith("'")) || (tArg.startsWith('"') && tArg.endsWith('"'))) {
                        args.push(tArg.slice(1, -1));
                    } else {
                        args.push(isNaN(Number(tArg)) ? tArg : Number(tArg));
                    }
                }
            }
            if (typeof window[fnName] === "function") {
                window[fnName](...args);
            } else {
                console.warn("[Essential Studio] Action not found:", fnName);
            }
        }
    }
}

document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-click]");
    if (el) {
        executeAction(el.getAttribute("data-click"), el, e);
    }
});

document.addEventListener("input", (e) => {
    const el = e.target.closest("[data-input]");
    if (el) {
        executeAction(el.getAttribute("data-input"), el, e);
    }
});

document.addEventListener("keydown", (e) => {
    const el = e.target.closest("[data-keydown]");
    if (el) {
        executeAction(el.getAttribute("data-keydown"), el, e);
    }
});

// Global image load error fallback (replaces inline onerror handlers)
window.addEventListener("error", (e) => {
    if (e.target && e.target.tagName === "IMG" && e.target.src && !e.target.src.endsWith("zap.svg")) {
        e.target.src = "icons/pixelarticons/zap.svg";
    }
}, true);

// Expose public functions to window for CSP-safe delegation
window.toggleConnectionDropdown = toggleConnectionDropdown;
window.setConnectionType = setConnectionType;
window.toggleProfileDropdown = toggleProfileDropdown;
window.selectProfile = selectProfile;
window.cycleNextProfile = cycleNextProfile;
window.addNewProfilePrompt = addNewProfilePrompt;
window.renameProfilePrompt = renameProfilePrompt;
window.handleNewProfileKeydown = handleNewProfileKeydown;
window.closeNewProfileModal = closeNewProfileModal;
window.confirmNewProfileModal = confirmNewProfileModal;
window.openSettingsModal = openSettingsModal;
window.closeSettingsModal = closeSettingsModal;
window.switchTab = switchTab;
window.toggleMorphMode = toggleMorphMode;
window.returnFromMarketplace = returnFromMarketplace;
window.closeControlDrawer = closeControlDrawer;
window.selectMacroSlot = selectMacroSlot;
window.setActionType = setActionType;
window.recordMacroKey = recordMacroKey;
window.setMacroIconCategory = setMacroIconCategory;
window.selectMacroIcon = selectMacroIcon;
window.loadMoreMacroIcons = loadMoreMacroIcons;
window.selectMacroColor = selectMacroColor;
window.filterMacroIcons = filterMacroIcons;
window.onMacroFormChange = onMacroFormChange;
window.testCurrentEditedMacro = testCurrentEditedMacro;
window.resetCurrentSlotToDefault = resetCurrentSlotToDefault;
window.filterMarketplaceCategory = filterMarketplaceCategory;
window.filterMarketplaceCards = filterMarketplaceCards;
window.installMarketplacePreset = installMarketplacePreset;
window.switchSettingsTab = switchSettingsTab;
window.refreshFlasherPorts = refreshFlasherPorts;
window.triggerBootloaderReset = triggerBootloaderReset;
window.startFirmwareFlash = startFirmwareFlash;
window.clearFlasherLog = clearFlasherLog;

window.addEventListener("DOMContentLoaded", () => {
    // Only run i18n DOM pass on boot if non-default language is active (HTML is already DE)
    if (currentLanguage && currentLanguage !== "de") {
        applyLanguage(currentLanguage);
    }

    const langSelect = document.getElementById("settings-language");
    if (langSelect) {
        langSelect.addEventListener("change", (e) => {
            applyLanguage(e.target.value);
            if (typeof showToast === "function") {
                showToast(t("lang_changed_toast"));
            }
        });
    }

    createEmbeddedLeds();
    updateProfileUI();
    setupDirectMouseKnobInteractions();

    // Play Bootup Infinity + LED Ring animation cleanly AFTER initial paint settles
    appState.current_state_id = 0;
    appState.current_state_name = "STATE 0 (BOOT)";
    const editPin = document.getElementById("macro-edit-pin");
    if (editPin) editPin.classList.add("hidden");
    updateOledScreen(true);

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            window._bootAnimStartMs = performance.now();
            window._lastBootLedHead = -1;
            updateEmbeddedLeds(true);
            requestAnimationFrame(loop);
        });
    });

    setTimeout(() => {
        if (appState.current_state_id === 0) {
            switchTab("clock");
        }
    }, 2000);

    // Defer all non-critical startup work until AFTER the 2s boot animation so boot stays locked at 60fps
    setTimeout(() => {
        initCustomDropdowns();
        initRangeSliders();
        enforceIconColors();
        initActiveWindowTracking();
        loadAllIconsBitmaps();
        loadFullIconLibrary();

        if (navigator.serial) {
            navigator.serial.getPorts().then(ports => {
                if (ports && ports.length > 0 && !backendConnectedPort) {
                    openWebSerialPort(ports[0], false).catch(() => {});
                }
            }).catch(() => {});
        }
    }, 2150);
});
