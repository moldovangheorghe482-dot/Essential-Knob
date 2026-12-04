// Essential Knob Studio - Chrome Extension Background Service Worker
// Launches the Studio as a dedicated standalone Application Window
// and ensures the local Python companion backend is running via Native Messaging.

const NATIVE_HOST_NAME = "com.essentialknob.companion";
const BACKEND_STATUS_URL = "http://127.0.0.1:8000/api/status";
let backendBootPromise = null;

async function isBackendAlive() {
    try {
        const ctrl = new AbortController();
        const tid = setTimeout(() => ctrl.abort(), 700);
        const resp = await fetch(BACKEND_STATUS_URL, { signal: ctrl.signal });
        clearTimeout(tid);
        return resp.ok;
    } catch (_) {
        return false;
    }
}

function ensureCompanionBackend() {
    if (backendBootPromise) return backendBootPromise;
    backendBootPromise = (async () => {
        if (await isBackendAlive()) {
            return { ok: true, alreadyRunning: true, extensionId: chrome.runtime.id };
        }
        return await new Promise((resolve) => {
            try {
                chrome.runtime.sendNativeMessage(
                    NATIVE_HOST_NAME,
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
    })().finally(() => {
        setTimeout(() => { backendBootPromise = null; }, 500);
    });
    return backendBootPromise;
}

chrome.runtime.onInstalled.addListener(() => {
    ensureCompanionBackend();
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg && msg.type === "ensure_backend") {
        ensureCompanionBackend().then(sendResponse);
        return true;
    }
});

chrome.action.onClicked.addListener(async () => {
    ensureCompanionBackend();
    const appUrl = chrome.runtime.getURL("index.html");
    const windows = await chrome.windows.getAll({ populate: true });
    for (const win of windows) {
        for (const tab of (win.tabs || [])) {
            if (tab.url && tab.url.startsWith(appUrl)) {
                chrome.windows.update(win.id, { focused: true });
                return;
            }
        }
    }
    // Launch as dedicated standalone Application window (no browser clutter, full native look)
    chrome.windows.create({
        url: appUrl,
        type: "popup",
        width: 1260,
        height: 840,
        focused: true
    });
});
