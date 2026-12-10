/**
 * Lightweight REST client for the Drone Dash Spring Boot backend with structured error handling.
 */
async function requestJson(url, options = {}) {
    let response;
    try {
        response = await fetch(url, options);
    } catch (networkErr) {
        const err = new Error(`Network error reaching ${url}: ${networkErr?.message || "offline"}`);
        err.status = 0;
        err.isNetworkError = true;
        throw err;
    }

    let payload = null;
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
        try {
            payload = await response.json();
        } catch {
            payload = null;
        }
    }

    if (!response.ok) {
        const msg = payload?.message || `Request failed with HTTP ${response.status}`;
        const err = new Error(msg);
        err.status = response.status;
        err.details = payload?.details || {};
        throw err;
    }

    return payload;
}

export const DroneDashApi = {
    getStatus() {
        return requestJson("/api/game/status");
    },

    getLevels() {
        return requestJson("/api/game/levels");
    },

    getLeaderboard(levelNumber = null) {
        const query = levelNumber ? `?levelNumber=${encodeURIComponent(levelNumber)}` : "";
        return requestJson(`/api/scores${query}`);
    },

    submitScore(payload) {
        return requestJson("/api/scores", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
    },

    getProgress(pilotName = "AcePilot") {
        const query = pilotName ? `?pilotName=${encodeURIComponent(pilotName)}` : "";
        return requestJson(`/api/progress${query}`);
    },

    saveLevelProgress(payload) {
        return requestJson("/api/progress/levels", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
    },

    saveSettings(payload) {
        return requestJson("/api/progress/settings", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
    },

    saveSelectedLevel(pilotName, selectedLevelNumber) {
        return requestJson("/api/progress/selected-level", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ pilotName, selectedLevelNumber })
        });
    },

    getAchievements(pilotName = "AcePilot") {
        const query = pilotName ? `?pilotName=${encodeURIComponent(pilotName)}` : "";
        return requestJson(`/api/progress/achievements${query}`);
    },

    resetProgress(pilotName = "AcePilot") {
        const query = pilotName ? `?pilotName=${encodeURIComponent(pilotName)}` : "";
        return requestJson(`/api/progress${query}`, { method: "DELETE" });
    }
};
