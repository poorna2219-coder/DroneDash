import { DroneDashApi } from "./api.js";
import { SoundEngine } from "./audio.js";

const sound = new SoundEngine();

const STORAGE_KEYS = {
    pilotName: "dronedash.pilotName",
    muted: "dronedash.muted",
    selectedLevel: "dronedash.selectedLevel",
    fxQuality: "dronedash.fxQuality"
};

const FALLBACK_LEVELS = [
    {
        levelNumber: 1,
        name: "First Flight",
        difficulty: "EASY",
        targetRings: 8,
        parTimeMs: 25000,
        description: "Calibrate thrusters and thread the neon skyway rings."
    },
    {
        levelNumber: 2,
        name: "Skyline Drift",
        difficulty: "MEDIUM",
        targetRings: 12,
        parTimeMs: 32000,
        description: "Weave past patrol pylons while conserving boost energy."
    },
    {
        levelNumber: 3,
        name: "Neon Circuit",
        difficulty: "HARD",
        targetRings: 16,
        parTimeMs: 40000,
        description: "High-velocity canyon run with tight energy gates."
    }
];

const ui = {
    serverDot: document.getElementById("serverDot"),
    serverStatusText: document.getElementById("serverStatusText"),
    activePilotPill: document.getElementById("activePilotPill"),
    activeCircuitPill: document.getElementById("activeCircuitPill"),
    playBtnSubtext: document.getElementById("playBtnSubtext"),
    statCircuits: document.getElementById("statCircuits"),
    statRuns: document.getElementById("statRuns"),
    droneStage: document.getElementById("droneStage"),
    playGameBtn: document.getElementById("playGameBtn"),
    selectLevelBtn: document.getElementById("selectLevelBtn"),
    instructionsBtn: document.getElementById("instructionsBtn"),
    settingsBtn: document.getElementById("settingsBtn"),
    aboutBtn: document.getElementById("aboutBtn"),
    modalBackdrop: document.getElementById("modalBackdrop"),
    modalTitle: document.getElementById("modalTitle"),
    modalBody: document.getElementById("modalBody"),
    closeModalBtn: document.getElementById("closeModalBtn")
};

const appState = {
    levels: [...FALLBACK_LEVELS],
    selectedLevelNumber: Number(localStorage.getItem(STORAGE_KEYS.selectedLevel)) || 1,
    pilotName: localStorage.getItem(STORAGE_KEYS.pilotName) || "AcePilot",
    muted: localStorage.getItem(STORAGE_KEYS.muted) === "true",
    fxQuality: localStorage.getItem(STORAGE_KEYS.fxQuality) || "high",
    serverStatus: {
        status: "OFFLINE",
        totalLevels: FALLBACK_LEVELS.length,
        totalRunsRecorded: 0
    }
};

function applyPreferences() {
    if (sound.muted !== appState.muted) {
        sound.toggleMute();
    }
    document.body.classList.toggle("fx-lite", appState.fxQuality === "lite");
    document.body.classList.toggle("fx-high", appState.fxQuality !== "lite");

    const selected = getSelectedLevel();
    ui.activePilotPill.textContent = `PILOT: ${appState.pilotName.toUpperCase()}`;
    ui.activeCircuitPill.textContent = `CIRCUIT: L${selected.levelNumber} ${selected.name.toUpperCase()}`;
    ui.playBtnSubtext.textContent = `Launch L${selected.levelNumber} · ${selected.name}`;
}

function getSelectedLevel() {
    return appState.levels.find((lvl) => lvl.levelNumber === appState.selectedLevelNumber) || appState.levels[0];
}

function playUiBeep(freq = 620) {
    if (!appState.muted) {
        sound.playTone(freq, 0.08, "triangle", 0.1);
    }
}

function launchGame(levelNumber = appState.selectedLevelNumber) {
    playUiBeep(840);
    localStorage.setItem(STORAGE_KEYS.pilotName, appState.pilotName);
    localStorage.setItem(STORAGE_KEYS.selectedLevel, String(levelNumber));
    window.location.href = `/play?level=${encodeURIComponent(levelNumber)}`;
}

function openModal(title, htmlContent) {
    playUiBeep(660);
    ui.modalTitle.textContent = title;
    ui.modalBody.innerHTML = htmlContent;
    ui.modalBackdrop.classList.remove("hidden");
}

function closeModal() {
    ui.modalBackdrop.classList.add("hidden");
}

function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, (ch) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[ch]);
}

function openLevelModal() {
    const cardsHtml = appState.levels
        .map((lvl) => {
            const isSelected = lvl.levelNumber === appState.selectedLevelNumber;
            return `
                <article class="level-card ${isSelected ? "selected" : ""}">
                    <div>
                        <h3>L${lvl.levelNumber}: ${escapeHtml(lvl.name)} <span class="level-badge">${escapeHtml(lvl.difficulty)}</span></h3>
                        <p>${escapeHtml(lvl.description)}</p>
                        <small>${lvl.targetRings} rings · Par ${(lvl.parTimeMs / 1000).toFixed(0)}s</small>
                    </div>
                    <div class="level-actions">
                        <button class="mini-btn" type="button" data-select-level="${lvl.levelNumber}">
                            ${isSelected ? "Selected" : "Select"}
                        </button>
                        <button class="mini-btn mini-btn-primary" type="button" data-launch-level="${lvl.levelNumber}">
                            Launch
                        </button>
                    </div>
                </article>
            `;
        })
        .join("");

    openModal("Select Sky Circuit", `<div class="level-cards">${cardsHtml}</div>`);

    ui.modalBody.querySelectorAll("[data-select-level]").forEach((btn) => {
        btn.addEventListener("click", () => {
            appState.selectedLevelNumber = Number(btn.getAttribute("data-select-level"));
            localStorage.setItem(STORAGE_KEYS.selectedLevel, String(appState.selectedLevelNumber));
            applyPreferences();
            openLevelModal();
        });
    });

    ui.modalBody.querySelectorAll("[data-launch-level]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const levelNum = Number(btn.getAttribute("data-launch-level"));
            launchGame(levelNum);
        });
    });
}

function openInstructionsModal() {
    openModal(
        "Flight Manual & Controls",
        `
        <p>Steer your pulse drone through glowing sky rings while avoiding red patrol pylons.</p>
        <div class="controls-grid">
            <div class="control-item">
                <strong>WASD / Arrow Keys</strong>
                <span>Steer thruster vector in 360° airspace</span>
            </div>
            <div class="control-item">
                <strong>SPACEBAR</strong>
                <span>Engage plasma boost (drains battery)</span>
            </div>
            <div class="control-item">
                <strong>P / R</strong>
                <span>Pause mid-flight or quick restart run</span>
            </div>
            <div class="control-item">
                <strong>3-Star Target</strong>
                <span>Collect all circuit rings under par time</span>
            </div>
        </div>
        `
    );
}

function openSettingsModal() {
    openModal(
        "Pilot & System Settings",
        `
        <form id="settingsForm" class="settings-form">
            <label class="setting-row">
                <span>Pilot Callsign</span>
                <input id="settingPilotInput" type="text" maxlength="32" value="${escapeHtml(appState.pilotName)}" required>
            </label>
            <label class="setting-row">
                <span>Sound Effects</span>
                <select id="settingAudioSelect">
                    <option value="on" ${!appState.muted ? "selected" : ""}>Enabled (Web Audio)</option>
                    <option value="off" ${appState.muted ? "selected" : ""}>Muted</option>
                </select>
            </label>
            <label class="setting-row">
                <span>Atmospheric FX</span>
                <select id="settingFxSelect">
                    <option value="high" ${appState.fxQuality === "high" ? "selected" : ""}>High (Clouds &amp; Streaks)</option>
                    <option value="lite" ${appState.fxQuality === "lite" ? "selected" : ""}>Performance Mode</option>
                </select>
            </label>
            <div class="level-actions">
                <button class="mini-btn mini-btn-primary" type="submit">Save Preferences</button>
            </div>
        </form>
        `
    );

    const form = document.getElementById("settingsForm");
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const pilotInput = document.getElementById("settingPilotInput").value.trim();
        appState.pilotName = pilotInput || "AcePilot";
        appState.muted = document.getElementById("settingAudioSelect").value === "off";
        appState.fxQuality = document.getElementById("settingFxSelect").value;

        localStorage.setItem(STORAGE_KEYS.pilotName, appState.pilotName);
        localStorage.setItem(STORAGE_KEYS.muted, String(appState.muted));
        localStorage.setItem(STORAGE_KEYS.fxQuality, appState.fxQuality);

        applyPreferences();
        playUiBeep(780);
        closeModal();
    });
}

function openAboutModal() {
    openModal(
        "About Drone Dash",
        `
        <p>
            <strong>Drone Dash</strong> is a browser-based futuristic arcade racer built with a
            Java 21 + Spring Boot REST backend and an HTML5 Canvas / CSS3 frontend.
        </p>
        <p>
            Server Link: <strong>${escapeHtml(appState.serverStatus.status)}</strong> ·
            Circuits Available: <strong>${appState.serverStatus.totalLevels}</strong> ·
            Leaderboard Runs Recorded: <strong>${appState.serverStatus.totalRunsRecorded}</strong>
        </p>
        <div class="tech-pills">
            <span class="tech-pill">Java 21</span>
            <span class="tech-pill">Spring Boot 3.4</span>
            <span class="tech-pill">HTML5 Canvas</span>
            <span class="tech-pill">CSS3 Animations</span>
            <span class="tech-pill">ES6 JavaScript</span>
            <span class="tech-pill">H2 Leaderboard</span>
        </div>
        `
    );
}

async function loadTelemetry() {
    try {
        const [status, levels] = await Promise.all([
            DroneDashApi.getStatus(),
            DroneDashApi.getLevels()
        ]);
        appState.serverStatus = status;
        if (Array.isArray(levels) && levels.length > 0) {
            appState.levels = levels;
        }
        ui.serverDot.classList.add("online");
        ui.serverStatusText.textContent = `SYSTEM ${status.status}`;
        ui.statCircuits.textContent = String(status.totalLevels);
        ui.statRuns.textContent = String(status.totalRunsRecorded);
    } catch {
        ui.serverDot.classList.add("offline");
        ui.serverStatusText.textContent = "OFFLINE DEMO MODE";
    }
    applyPreferences();
}

function wireNavigation() {
    ui.playGameBtn.addEventListener("click", () => launchGame());
    ui.selectLevelBtn.addEventListener("click", openLevelModal);
    ui.instructionsBtn.addEventListener("click", openInstructionsModal);
    ui.settingsBtn.addEventListener("click", openSettingsModal);
    ui.aboutBtn.addEventListener("click", openAboutModal);

    ui.closeModalBtn.addEventListener("click", closeModal);
    ui.modalBackdrop.addEventListener("click", (event) => {
        if (event.target === ui.modalBackdrop) {
            closeModal();
        }
    });

    window.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !ui.modalBackdrop.classList.contains("hidden")) {
            closeModal();
        }
    });

    // Subtle 3D tilt parallax on the showcase drone card
    ui.droneStage.addEventListener("mousemove", (event) => {
        const rect = ui.droneStage.getBoundingClientRect();
        const normX = ((event.clientX - rect.left) / rect.width - 0.5) * 10;
        const normY = ((event.clientY - rect.top) / rect.height - 0.5) * -10;
        ui.droneStage.style.transform = `perspective(900px) rotateX(${normY.toFixed(2)}deg) rotateY(${normX.toFixed(2)}deg)`;
    });

    ui.droneStage.addEventListener("mouseleave", () => {
        ui.droneStage.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
    });
}

applyPreferences();
wireNavigation();
loadTelemetry();
