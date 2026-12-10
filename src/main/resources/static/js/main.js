import { DroneDashApi } from "./api.js";
import { SoundEngine } from "./audio.js";
import { DEFAULT_CONTROL_SETTINGS } from "./droneMovement.js";
import { DRONE_STATES, DroneCharacter } from "./droneRenderer.js";
import { DroneGameEngine } from "./gameEngine.js";
import { LevelManager } from "./levelManager.js";
import { LevelMechanicsSystem } from "./levelMechanics.js";
import { ProgressionSystem } from "./progressionSystem.js";
import { ScreenRouter } from "./router.js";

const STORAGE_KEYS = {
    pilotName: "dronedash.pilotName",
    muted: "dronedash.muted",
    volume: "dronedash.volume",
    selectedLevel: "dronedash.selectedLevel",
    fxQuality: "dronedash.fxQuality",
    showHints: "dronedash.showHints",
    controls: "dronedash.controls"
};

const sound = new SoundEngine();
const levelManager = new LevelManager(25);
const progression = new ProgressionSystem(25);
const mechanicsInspector = new LevelMechanicsSystem();

function loadSavedControls() {
    try {
        const parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.controls) || "null");
        if (parsed && typeof parsed === "object") {
            return {
                ...DEFAULT_CONTROL_SETTINGS,
                ...parsed,
                bindings: { ...DEFAULT_CONTROL_SETTINGS.bindings, ...(parsed.bindings || {}) }
            };
        }
    } catch {
        // Fallback to defaults if stored JSON is malformed
    }
    return {
        ...DEFAULT_CONTROL_SETTINGS,
        bindings: { ...DEFAULT_CONTROL_SETTINGS.bindings }
    };
}

function formatKeyCode(code) {
    if (!code) return "?";
    if (code === "Space") return "SPACE";
    if (code === "ArrowUp") return "↑";
    if (code === "ArrowDown") return "↓";
    if (code === "ArrowLeft") return "←";
    if (code === "ArrowRight") return "→";
    if (code.startsWith("Key")) return code.slice(3);
    if (code.startsWith("Digit")) return code.slice(5);
    return code.toUpperCase();
}

const appState = {
    levels: [{
        levelNumber: 1,
        name: "Beginner Sky",
        worldTheme: "azure",
        difficulty: "EASY",
        targetRings: 8,
        parTimeMs: 26000,
        timeLimitMs: 48000,
        baseSpeed: 0.92,
        batteryDrainPerSec: 1.75,
        accentColor: "#38bdf8",
        description: "Soar through bright blue skies and drifting clouds! Master basic controls, follow easy flight paths, reach checkpoints, and cross the finish line.",
        showFlightPath: true,
        hasFinishLine: true
    }],
    selectedLevelNumber: Number(localStorage.getItem(STORAGE_KEYS.selectedLevel)) || 1,
    pilotName: localStorage.getItem(STORAGE_KEYS.pilotName) || "AcePilot",
    muted: localStorage.getItem(STORAGE_KEYS.muted) === "true",
    volume: localStorage.getItem(STORAGE_KEYS.volume) !== null ? Number(localStorage.getItem(STORAGE_KEYS.volume)) : 0.85,
    fxQuality: localStorage.getItem(STORAGE_KEYS.fxQuality) || "high",
    showHints: localStorage.getItem(STORAGE_KEYS.showHints) !== "false",
    controlSettings: loadSavedControls(),
    difficultyFilter: "ALL",
    settingsReturnScreen: "home",
    backendAvailable: null,
    serverStatus: {
        status: "CONNECTING",
        totalLevels: 25,
        totalRunsRecorded: 0,
        serverTime: null
    }
};

const dom = {
    serverDot: document.getElementById("serverDot"),
    serverStatusText: document.getElementById("serverStatusText"),
    activePilotPill: document.getElementById("activePilotPill"),
    activeCircuitPill: document.getElementById("activeCircuitPill"),
    headerMuteBtn: document.getElementById("headerMuteBtn"),
    playBtnSubtext: document.getElementById("playBtnSubtext"),
    statCircuits: document.getElementById("statCircuits"),
    statRuns: document.getElementById("statRuns"),
    droneStage: document.getElementById("droneStage"),
    playGameBtn: document.getElementById("playGameBtn"),
    hudLevel: document.getElementById("hudLevel"),
    hudLevelBadge: document.getElementById("hudLevelBadge"),
    gameMuteBtn: document.getElementById("gameMuteBtn"),
    gamePauseBtn: document.getElementById("gamePauseBtn"),
    gameRestartBtn: document.getElementById("gameRestartBtn"),
    mobileFlightPad: document.getElementById("mobileFlightPad"),
    controlsLegend: document.getElementById("controlsLegend"),
    levelDescription: document.getElementById("levelDescription"),
    briefingDifficulty: document.getElementById("briefingDifficulty"),
    briefingParTime: document.getElementById("briefingParTime"),
    briefingMechanics: document.getElementById("briefingMechanics"),
    leaderboardList: document.getElementById("leaderboardList"),
    refreshLeaderboardBtn: document.getElementById("refreshLeaderboardBtn"),
    levelsGrid: document.getElementById("levelsGrid"),
    achievementsBadgeList: document.getElementById("achievementsBadgeList"),
    progressionSummaryPill: document.getElementById("progressionSummaryPill"),
    resetProgressBtn: document.getElementById("resetProgressBtn"),
    levelsPlaySelectedBtn: document.getElementById("levelsPlaySelectedBtn"),
    instructionsPlayBtn: document.getElementById("instructionsPlayBtn"),
    settingsForm: document.getElementById("settingsForm"),
    settingsBackBtn: document.getElementById("settingsBackBtn"),
    settingPilotInput: document.getElementById("settingPilotInput"),
    settingAudioSelect: document.getElementById("settingAudioSelect"),
    settingVolumeRange: document.getElementById("settingVolumeRange"),
    settingVolumeLabel: document.getElementById("settingVolumeLabel"),
    testAudioBtn: document.getElementById("testAudioBtn"),
    settingFxSelect: document.getElementById("settingFxSelect"),
    settingHintsSelect: document.getElementById("settingHintsSelect"),
    settingDefaultLevelSelect: document.getElementById("settingDefaultLevelSelect"),
    settingUpDownArrowsSelect: document.getElementById("settingUpDownArrowsSelect"),
    settingLeftRightArrowsSelect: document.getElementById("settingLeftRightArrowsSelect"),
    settingResponsivenessSelect: document.getElementById("settingResponsivenessSelect"),
    settingGravitySelect: document.getElementById("settingGravitySelect"),
    legendUp: document.getElementById("legendUp"),
    legendDown: document.getElementById("legendDown"),
    legendLeft: document.getElementById("legendLeft"),
    legendRight: document.getElementById("legendRight"),
    legendSpecial: document.getElementById("legendSpecial"),
    settingsFeedback: document.getElementById("settingsFeedback"),
    resetSettingsBtn: document.getElementById("resetSettingsBtn"),
    aboutPlayBtn: document.getElementById("aboutPlayBtn"),
    refreshAboutBtn: document.getElementById("refreshAboutBtn"),
    aboutServerStatus: document.getElementById("aboutServerStatus"),
    aboutTotalLevels: document.getElementById("aboutTotalLevels"),
    aboutTotalRuns: document.getElementById("aboutTotalRuns"),
    aboutServerTime: document.getElementById("aboutServerTime"),
    pauseCircuitLabel: document.getElementById("pauseCircuitLabel"),
    pauseScore: document.getElementById("pauseScore"),
    pauseRings: document.getElementById("pauseRings"),
    pauseBattery: document.getElementById("pauseBattery"),
    pauseTime: document.getElementById("pauseTime"),
    pauseResumeBtn: document.getElementById("pauseResumeBtn"),
    pauseCheckpointBtn: document.getElementById("pauseCheckpointBtn"),
    pauseCheckpointLabel: document.getElementById("pauseCheckpointLabel"),
    pauseRestartBtn: document.getElementById("pauseRestartBtn"),
    pauseSettingsBtn: document.getElementById("pauseSettingsBtn"),
    pauseLevelsBtn: document.getElementById("pauseLevelsBtn"),
    pauseQuitBtn: document.getElementById("pauseQuitBtn"),
    gameoverCard: document.getElementById("gameoverCard"),
    gameoverBadge: document.getElementById("gameoverBadge"),
    gameoverTitle: document.getElementById("gameoverTitle"),
    gameoverStars: document.getElementById("gameoverStars"),
    gameoverMessage: document.getElementById("gameoverMessage"),
    gameoverScore: document.getElementById("gameoverScore"),
    gameoverRings: document.getElementById("gameoverRings"),
    gameoverTime: document.getElementById("gameoverTime"),
    gameoverLevel: document.getElementById("gameoverLevel"),
    gameoverSaveStatus: document.getElementById("gameoverSaveStatus"),
    gameoverLeaderboardList: document.getElementById("gameoverLeaderboardList"),
    gameoverFinalePanel: document.getElementById("gameoverFinalePanel"),
    gameoverCongrats: document.getElementById("gameoverCongrats"),
    finaleCompletedCount: document.getElementById("finaleCompletedCount"),
    finaleTotalStars: document.getElementById("finaleTotalStars"),
    finaleTotalScore: document.getElementById("finaleTotalScore"),
    finaleClearRate: document.getElementById("finaleClearRate"),
    gameoverCheckpointBtn: document.getElementById("gameoverCheckpointBtn"),
    gameoverRetryBtn: document.getElementById("gameoverRetryBtn"),
    gameoverNextBtn: document.getElementById("gameoverNextBtn")
};

function getSelectedLevel() {
    return appState.levels.find((lvl) => lvl.levelNumber === appState.selectedLevelNumber) || appState.levels[0];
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

function playUiBeep(freq = 640) {
    if (!appState.muted) {
        sound.playTone(freq, 0.08, "triangle", 0.1);
    }
}

const gameEngine = new DroneGameEngine(
    document.getElementById("gameCanvas"),
    {
        level: dom.hudLevel,
        levelBadge: dom.hudLevelBadge,
        score: document.getElementById("hudScore"),
        rings: document.getElementById("hudRings"),
        healthFill: document.getElementById("hudHealthFill"),
        healthText: document.getElementById("hudHealthText"),
        batteryFill: document.getElementById("hudBatteryFill"),
        batteryText: document.getElementById("hudBatteryText"),
        batteryWarning: document.getElementById("hudBatteryWarning"),
        timeRemaining: document.getElementById("hudTimeRemaining"),
        progressFill: document.getElementById("hudProgressFill"),
        progressMarker: document.getElementById("hudProgressMarker"),
        progressText: document.getElementById("hudProgressText"),
        abilityState: document.getElementById("hudAbilityState")
    },
    sound,
    {
        onPauseRequested: (snapshot) => openPauseScreen(snapshot),
        onGameOver: (result) => handleGameOver(result)
    }
);

const router = new ScreenRouter((screenName, prevScreen) => {
    if (prevScreen === "game" && screenName !== "game" && screenName !== "pause" && gameEngine.running) {
        gameEngine.abort();
    }
    if (screenName === "levels") {
        renderLevelsGrid();
    } else if (screenName === "settings") {
        syncSettingsForm();
    } else if (screenName === "about") {
        refreshTelemetry();
    }
});

function applyPreferences() {
    sound.setVolume(appState.volume);
    if (sound.muted !== appState.muted) {
        sound.toggleMute();
    }
    document.body.classList.toggle("fx-lite", appState.fxQuality === "lite");
    document.body.classList.toggle("fx-high", appState.fxQuality !== "lite");
    dom.controlsLegend.classList.toggle("hidden", !appState.showHints);
    dom.headerMuteBtn.textContent = appState.muted ? "AUDIO: OFF" : "AUDIO: ON";
    if (dom.gameMuteBtn) {
        dom.gameMuteBtn.textContent = appState.muted ? "SFX: OFF" : `SFX: ${Math.round(appState.volume * 100)}%`;
    }

    if (!progression.isUnlocked(appState.selectedLevelNumber)) {
        appState.selectedLevelNumber = progression.getUnlockedMaxLevel();
    }

    const level = getSelectedLevel();
    dom.activePilotPill.textContent = `PILOT: ${appState.pilotName.toUpperCase()}`;
    dom.activeCircuitPill.textContent = `CIRCUIT: L${level.levelNumber} ${level.name.toUpperCase()}`;
    dom.playBtnSubtext.textContent = progression.isCompleted(level.levelNumber)
        ? `Replay L${level.levelNumber} · ${level.name}`
        : `Launch L${level.levelNumber} · ${level.name}`;

    dom.hudLevel.textContent = `L${level.levelNumber} · ${level.name}`;
    dom.hudLevelBadge.textContent = level.difficulty;
    dom.levelDescription.textContent = level.description;
    dom.briefingDifficulty.textContent = level.difficulty;
    dom.briefingParTime.textContent = `${(level.parTimeMs / 1000).toFixed(0)}s`;

    mechanicsInspector.configure(level.mechanics);
    dom.briefingMechanics.innerHTML = mechanicsInspector.getActiveTags()
        .map((tag) => `<span class="mech-tag">${escapeHtml(tag)}</span>`)
        .join("");

    gameEngine.setControlSettings(appState.controlSettings);
    const b = appState.controlSettings.bindings;
    dom.legendUp.textContent = appState.controlSettings.allowUpDownArrows ? `${formatKeyCode(b.up)} / ↑` : formatKeyCode(b.up);
    dom.legendDown.textContent = appState.controlSettings.allowUpDownArrows ? `${formatKeyCode(b.down)} / ↓` : formatKeyCode(b.down);
    dom.legendLeft.textContent = appState.controlSettings.allowLeftRightArrows ? `${formatKeyCode(b.left)} / ←` : formatKeyCode(b.left);
    dom.legendRight.textContent = appState.controlSettings.allowLeftRightArrows ? `${formatKeyCode(b.right)} / →` : formatKeyCode(b.right);
    dom.legendSpecial.textContent = formatKeyCode(b.special);
}

function isStaticOfflineError(err) {
    return !err || err.status === 0 || err.status === 404 || err.status === 405;
}

function startCircuit(levelNumber = appState.selectedLevelNumber) {
    if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
    }
    const safeLevelNum = progression.isUnlocked(levelNumber)
        ? levelNumber
        : progression.getUnlockedMaxLevel();
    appState.selectedLevelNumber = safeLevelNum;
    localStorage.setItem(STORAGE_KEYS.selectedLevel, String(safeLevelNum));
    applyPreferences();
    playUiBeep(840);
    router.navigate("game");
    const level = getSelectedLevel();
    gameEngine.start(level);
    loadLeaderboard(dom.leaderboardList, level.levelNumber);
    if (appState.backendAvailable !== false) {
        DroneDashApi.saveSelectedLevel(appState.pilotName, safeLevelNum).catch(() => {});
    }
}

function openPauseScreen(snapshot = gameEngine.getSnapshot()) {
    playUiBeep(480);
    dom.pauseCircuitLabel.textContent = `L${snapshot.level.levelNumber} · ${snapshot.level.name}`;
    dom.pauseScore.textContent = String(snapshot.score);
    dom.pauseRings.textContent = `${snapshot.ringsCollected} / ${snapshot.targetRings}`;
    dom.pauseBattery.textContent = `${snapshot.battery}%`;
    dom.pauseTime.textContent = `${(snapshot.elapsedMs / 1000).toFixed(1)}s`;

    const hasCp = Boolean(snapshot.checkpoint);
    dom.pauseCheckpointBtn.classList.toggle("hidden", !hasCp);
    if (hasCp) {
        dom.pauseCheckpointLabel.textContent = `Restore ${snapshot.checkpoint.label} (${snapshot.checkpoint.ringsCollected} rings)`;
    }

    router.navigate("pause", { pushHistory: false });
}

async function handleGameOver(result) {
    const { victory, level, score, ringsCollected, targetRings, elapsedMs, reason, batteryBonus, checkpoint } = result;

    let earnedStars = victory
        ? (elapsedMs <= level.parTimeMs ? 3 : 2)
        : 1;

    let unlockNote = "";
    if (victory) {
        const progRes = progression.recordCompletion(level.levelNumber, {
            score,
            elapsedMs,
            stars: earnedStars
        });
        if (progRes.unlockedNextLevel) {
            unlockNote = ` · Level ${progRes.unlockedNextLevel} Unlocked!`;
        }
    }

    dom.gameoverCard.classList.toggle("is-victory", Boolean(victory));
    const isCampaignFinale = Boolean(victory && (level.isFinalMission || level.levelNumber === 25));
    dom.gameoverCard.classList.toggle("is-finale-victory", isCampaignFinale);
    if (dom.gameoverFinalePanel) {
        dom.gameoverFinalePanel.classList.toggle("hidden", !isCampaignFinale);
    }

    if (isCampaignFinale) {
        const summary = progression.getSummary();
        const completedCount = summary.completedCount;
        const clearPct = Math.min(100, Math.round((completedCount / 25) * 100));
        dom.gameoverBadge.textContent = "FINAL SKY MISSION COMPLETE · CAMPAIGN VICTORY";
        dom.gameoverTitle.textContent = "Congratulations, Sky Champion!";
        dom.gameoverMessage.textContent = `Cleared ${level.name} in ${(elapsedMs / 1000).toFixed(1)}s${batteryBonus ? ` · Battery Bonus +${batteryBonus} pts` : ""}`;
        if (dom.finaleCompletedCount) dom.finaleCompletedCount.textContent = `${completedCount} / 25`;
        if (dom.finaleTotalStars) dom.finaleTotalStars.textContent = `${summary.totalStars} / 75 ★`;
        if (dom.finaleTotalScore) dom.finaleTotalScore.textContent = summary.totalBestScore.toLocaleString();
        if (dom.finaleClearRate) dom.finaleClearRate.textContent = `${clearPct}%`;
        playUiBeep(880);
        setTimeout(() => playUiBeep(1046), 120);
        setTimeout(() => playUiBeep(1318), 240);
    } else {
        dom.gameoverBadge.textContent = victory ? "LEVEL COMPLETE" : "FLIGHT ENDED";
        dom.gameoverTitle.textContent = victory ? `${level.name} Cleared!` : "Mission Failed";
        dom.gameoverMessage.textContent = victory
            ? `Completed L${level.levelNumber} ${level.name} in ${(elapsedMs / 1000).toFixed(1)}s${batteryBonus ? ` · Battery Bonus +${batteryBonus} pts` : ""}${unlockNote}`
            : (reason || `Hull integrity failed on ${level.name}. Ready for another pass?`);
    }

    dom.gameoverScore.textContent = String(score);
    dom.gameoverRings.textContent = `${ringsCollected} / ${targetRings}`;
    dom.gameoverTime.textContent = `${(elapsedMs / 1000).toFixed(1)}s`;
    dom.gameoverLevel.textContent = `L${level.levelNumber}`;

    const nextLevelNum = level.levelNumber + 1;
    const hasUnlockedNext = appState.levels.some((lvl) => lvl.levelNumber === nextLevelNum)
        && progression.isUnlocked(nextLevelNum);
    dom.gameoverNextBtn.classList.toggle("hidden", !hasUnlockedNext);
    dom.gameoverNextBtn.textContent = `Next Level (L${nextLevelNum})`;
    dom.gameoverRetryBtn.textContent = victory ? "Replay Level" : "Fly Again";
    dom.gameoverCheckpointBtn.classList.toggle("hidden", victory || !checkpoint);
    if (checkpoint) {
        dom.gameoverCheckpointBtn.textContent = `Continue (${checkpoint.label})`;
    }

    dom.gameoverSaveStatus.textContent = "Saving...";
    dom.gameoverStars.textContent = "★".repeat(earnedStars) + "☆".repeat(3 - earnedStars);

    router.navigate("gameover", { pushHistory: false });

    if (appState.backendAvailable === false) {
        dom.gameoverSaveStatus.textContent = "Saved Locally (Offline Mode)";
        dom.gameoverLeaderboardList.innerHTML = `<li class="muted-copy">Offline / Static Mode — Progress & personal bests retained locally.</li>`;
        return;
    }

    try {
        const [saved, progRes] = await Promise.all([
            DroneDashApi.submitScore({
                pilotName: appState.pilotName,
                levelNumber: level.levelNumber,
                score,
                ringsCollected,
                completionTimeMs: elapsedMs
            }),
            DroneDashApi.saveLevelProgress({
                pilotName: appState.pilotName,
                levelNumber: level.levelNumber,
                score,
                ringsCollected,
                completionTimeMs: elapsedMs,
                victory: Boolean(victory),
                stars: earnedStars,
                customControlsUsed: hasCustomControls()
            })
        ]);
        if (victory) {
            earnedStars = Math.max(earnedStars, saved.stars);
            progression.recordCompletion(level.levelNumber, { score, elapsedMs, stars: earnedStars });
        }
        progression.hydrateFromServer(progRes);
        if (isCampaignFinale && dom.finaleCompletedCount) {
            const updatedSummary = progression.getSummary();
            dom.finaleCompletedCount.textContent = `${updatedSummary.completedCount} / 25`;
            dom.finaleTotalStars.textContent = `${updatedSummary.totalStars} / 75 ★`;
            dom.finaleTotalScore.textContent = updatedSummary.totalBestScore.toLocaleString();
        }
        dom.gameoverStars.textContent = "★".repeat(saved.stars) + "☆".repeat(3 - saved.stars);
        dom.gameoverSaveStatus.textContent = "Progress & Leaderboard Saved";
        await Promise.all([
            loadLeaderboard(dom.gameoverLeaderboardList, level.levelNumber, 5),
            refreshTelemetry()
        ]);
    } catch (err) {
        if (isStaticOfflineError(err)) {
            appState.backendAvailable = false;
            router.setHashMode(true);
        }
        dom.gameoverSaveStatus.textContent = isStaticOfflineError(err)
            ? "Offline (Local Saved)"
            : `Save Error: ${err.message}`;
        dom.gameoverLeaderboardList.innerHTML = `<li class="muted-copy">Backend sync unavailable — progress retained locally.</li>`;
    }
}

async function loadLeaderboard(targetEl, levelNumber, maxItems = 10) {
    if (appState.backendAvailable === false) {
        targetEl.innerHTML = `<li class="muted-copy">Offline / Static Mode — Personal bests saved locally in browser storage.</li>`;
        return;
    }
    try {
        const entries = await DroneDashApi.getLeaderboard(levelNumber);
        const sliced = entries.slice(0, maxItems);
        if (!sliced.length) {
            targetEl.innerHTML = `<li class="muted-copy">No runs recorded for this circuit yet.</li>`;
            return;
        }
        targetEl.innerHTML = sliced
            .map((entry, idx) => `
                <li class="leaderboard-item">
                    <div>
                        <strong>#${idx + 1} ${escapeHtml(entry.pilotName)}</strong>
                        <div class="leaderboard-meta">${entry.ringsCollected} rings · ${(entry.completionTimeMs / 1000).toFixed(1)}s · ${"★".repeat(entry.stars)}</div>
                    </div>
                    <strong>${entry.score}</strong>
                </li>
            `)
            .join("");
    } catch {
        targetEl.innerHTML = `<li class="muted-copy">Unable to reach leaderboard API.</li>`;
    }
}

function renderLevelsGrid() {
    const summary = progression.getSummary();
    dom.progressionSummaryPill.textContent = `UNLOCKED: ${summary.unlockedMaxLevel} / ${appState.levels.length} · ${summary.totalStars} ★`;

    const filtered = appState.levels.filter((lvl) => {
        if (appState.difficultyFilter === "ALL") return true;
        if (appState.difficultyFilter === "EASY") return lvl.difficulty.startsWith("EASY");
        if (appState.difficultyFilter === "MEDIUM") return lvl.difficulty.startsWith("MEDIUM");
        if (appState.difficultyFilter === "HARD") return lvl.difficulty === "HARD";
        return lvl.difficulty === appState.difficultyFilter;
    });

    dom.levelsGrid.innerHTML = filtered
        .map((lvl) => {
            const unlocked = progression.isUnlocked(lvl.levelNumber);
            const completed = progression.isCompleted(lvl.levelNumber);
            const rec = progression.getRecord(lvl.levelNumber);
            const selected = lvl.levelNumber === appState.selectedLevelNumber;

            mechanicsInspector.configure(lvl.mechanics);
            const mechHtml = mechanicsInspector.getActiveTags()
                .map((tag) => `<span class="mech-tag">${escapeHtml(tag)}</span>`)
                .join("");

            const starsHtml = completed && rec
                ? `<span class="circuit-stars">${"★".repeat(rec.stars)}${"☆".repeat(3 - rec.stars)}</span>`
                : "";

            return `
                <article class="circuit-card ${selected ? "selected" : ""} ${!unlocked ? "locked" : ""}">
                    <div>
                        <div class="circuit-card-head">
                            <h3>L${lvl.levelNumber}: ${escapeHtml(lvl.name)}</h3>
                            <span class="level-badge">${escapeHtml(lvl.difficulty)}</span>
                        </div>
                        <p class="muted-copy">${escapeHtml(lvl.description)}</p>
                        <div class="mechanics-tags">${mechHtml}</div>
                    </div>

                    <div class="circuit-stats">
                        <div><span>Rings</span><strong>${lvl.targetRings}</strong></div>
                        <div><span>Par Time</span><strong>${(lvl.parTimeMs / 1000).toFixed(0)}s</strong></div>
                        <div><span>${completed ? "Best" : "Drain"}</span><strong>${completed && rec ? rec.bestScore : `${lvl.batteryDrainPerSec}/s`}</strong></div>
                    </div>

                    <div class="toolbar-actions">
                        ${unlocked ? `
                            <button class="mini-btn" type="button" data-select-circuit="${lvl.levelNumber}">
                                ${selected ? "Active" : "Set Active"}
                            </button>
                            <button class="mini-btn mini-btn-primary" type="button" data-launch-circuit="${lvl.levelNumber}">
                                ${completed ? "Replay" : "Launch"}
                            </button>
                            ${starsHtml}
                        ` : `
                            <button class="mini-btn" type="button" disabled>
                                Locked · Clear L${lvl.levelNumber - 1}
                            </button>
                        `}
                    </div>
                </article>
            `;
        })
        .join("");

    dom.levelsGrid.querySelectorAll("[data-select-circuit]").forEach((btn) => {
        btn.addEventListener("click", () => {
            appState.selectedLevelNumber = Number(btn.getAttribute("data-select-circuit"));
            localStorage.setItem(STORAGE_KEYS.selectedLevel, String(appState.selectedLevelNumber));
            if (appState.backendAvailable !== false) {
                DroneDashApi.saveSelectedLevel(appState.pilotName, appState.selectedLevelNumber).catch(() => {});
            }
            playUiBeep(620);
            applyPreferences();
            renderLevelsGrid();
        });
    });

    if (dom.achievementsBadgeList) {
        const badges = progression.getAchievements();
        dom.achievementsBadgeList.innerHTML = badges.length > 0
            ? badges.map((a) => `<span class="achievement-pill" title="${escapeHtml(a.description || "")}">★ ${escapeHtml(a.title)}</span>`).join("")
            : `<span class="muted-copy">Complete missions to unlock achievements.</span>`;
    }

    dom.levelsGrid.querySelectorAll("[data-launch-circuit]").forEach((btn) => {
        btn.addEventListener("click", () => {
            startCircuit(Number(btn.getAttribute("data-launch-circuit")));
        });
    });
}

function syncSettingsForm() {
    dom.settingPilotInput.value = appState.pilotName;
    dom.settingAudioSelect.value = appState.muted ? "off" : "on";
    if (dom.settingVolumeRange) {
        const pct = Math.round((appState.volume ?? 0.85) * 100);
        dom.settingVolumeRange.value = String(pct);
        if (dom.settingVolumeLabel) dom.settingVolumeLabel.textContent = `${pct}%`;
    }
    dom.settingFxSelect.value = appState.fxQuality;
    dom.settingHintsSelect.value = appState.showHints ? "show" : "hide";

    const unlockedLevels = appState.levels.filter((lvl) => progression.isUnlocked(lvl.levelNumber));
    dom.settingDefaultLevelSelect.innerHTML = unlockedLevels
        .map((lvl) => `<option value="${lvl.levelNumber}">L${lvl.levelNumber}: ${escapeHtml(lvl.name)}</option>`)
        .join("");
    dom.settingDefaultLevelSelect.value = String(appState.selectedLevelNumber);

    dom.settingUpDownArrowsSelect.value = appState.controlSettings.allowUpDownArrows ? "on" : "off";
    dom.settingLeftRightArrowsSelect.value = appState.controlSettings.allowLeftRightArrows ? "on" : "off";
    dom.settingResponsivenessSelect.value = appState.controlSettings.responsiveness;
    dom.settingGravitySelect.value = appState.controlSettings.gravityMode;

    document.querySelectorAll("[data-rebind]").forEach((btn) => {
        const action = btn.getAttribute("data-rebind");
        btn.classList.remove("listening");
        btn.textContent = formatKeyCode(appState.controlSettings.bindings[action]);
    });

    dom.settingsFeedback.textContent = "";
}

async function refreshTelemetry() {
    try {
        const status = await DroneDashApi.getStatus();
        appState.backendAvailable = true;
        appState.serverStatus = status;
        const levels = await levelManager.loadAllLevels();
        if (Array.isArray(levels) && levels.length > 0) {
            appState.levels = levels;
        }
        dom.serverDot.className = "pulse-dot online";
        dom.serverStatusText.textContent = `SYSTEM ${status.status}`;
        dom.statCircuits.textContent = String(status.totalLevels);
        dom.statRuns.textContent = String(status.totalRunsRecorded);

        dom.aboutServerStatus.textContent = status.status;
        dom.aboutTotalLevels.textContent = String(status.totalLevels);
        dom.aboutTotalRuns.textContent = String(status.totalRunsRecorded);
        dom.aboutServerTime.textContent = new Date(status.serverTime).toLocaleTimeString();
    } catch {
        appState.backendAvailable = false;
        router.setHashMode(true);
        try {
            const localLevels = await levelManager.loadAllLevels({ preferStatic: true });
            if (Array.isArray(localLevels) && localLevels.length > 0) {
                appState.levels = localLevels;
            }
        } catch {
            // Retain default level 1 if both backend and static files are unreachable
        }
        dom.serverDot.className = "pulse-dot offline";
        dom.serverStatusText.textContent = "OFFLINE DEMO MODE";
        dom.aboutServerStatus.textContent = "OFFLINE";
    }
    applyPreferences();
}

function wireEvents() {
    document.querySelectorAll("[data-nav]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const target = btn.getAttribute("data-nav");
            playUiBeep(600);
            if (target === "settings") {
                appState.settingsReturnScreen = "home";
            }
            router.navigate(target);
        });
    });

    dom.playGameBtn.addEventListener("click", () => startCircuit());
    dom.levelsPlaySelectedBtn.addEventListener("click", () => startCircuit());
    dom.instructionsPlayBtn.addEventListener("click", () => startCircuit());
    dom.aboutPlayBtn.addEventListener("click", () => startCircuit());

    dom.resetProgressBtn.addEventListener("click", async () => {
        progression.resetAll();
        appState.selectedLevelNumber = 1;
        localStorage.setItem(STORAGE_KEYS.selectedLevel, "1");
        if (appState.backendAvailable !== false) {
            try {
                await DroneDashApi.resetProgress(appState.pilotName);
            } catch {
                // Keep local reset even if backend is offline
            }
        }
        playUiBeep(460);
        applyPreferences();
        renderLevelsGrid();
    });

    const toggleAudioState = () => {
        appState.muted = !appState.muted;
        localStorage.setItem(STORAGE_KEYS.muted, String(appState.muted));
        applyPreferences();
        if (appState.backendAvailable !== false) {
            DroneDashApi.saveSettings(buildSettingsPayload()).catch(() => {});
        }
        playUiBeep(700);
    };

    dom.headerMuteBtn.addEventListener("click", toggleAudioState);
    if (dom.gameMuteBtn) {
        dom.gameMuteBtn.addEventListener("click", toggleAudioState);
    }
    if (dom.settingVolumeRange) {
        dom.settingVolumeRange.addEventListener("input", () => {
            const pct = Math.max(0, Math.min(100, Number(dom.settingVolumeRange.value) || 0));
            appState.volume = pct / 100;
            sound.setVolume(appState.volume);
            if (dom.settingVolumeLabel) dom.settingVolumeLabel.textContent = `${pct}%`;
        });
    }
    if (dom.mobileFlightPad) {
        dom.mobileFlightPad.querySelectorAll("[data-touch-action]").forEach((btn) => {
            const action = btn.getAttribute("data-touch-action");
            const resolveCode = () => appState.controlSettings.bindings[action];
            const press = (ev) => {
                ev.preventDefault();
                gameEngine.setTouchKey(resolveCode(), true);
            };
            const release = (ev) => {
                ev.preventDefault();
                gameEngine.setTouchKey(resolveCode(), false);
            };
            btn.addEventListener("pointerdown", press);
            btn.addEventListener("pointerup", release);
            btn.addEventListener("pointerleave", release);
            btn.addEventListener("pointercancel", release);
        });
    }

    dom.gamePauseBtn.addEventListener("click", () => {
        if (gameEngine.running) {
            gameEngine.pause();
            openPauseScreen();
        }
    });
    dom.gameRestartBtn.addEventListener("click", () => startCircuit(appState.selectedLevelNumber));
    dom.refreshLeaderboardBtn.addEventListener("click", () => {
        loadLeaderboard(dom.leaderboardList, appState.selectedLevelNumber);
    });

    document.querySelectorAll(".filter-chip").forEach((chip) => {
        chip.addEventListener("click", () => {
            document.querySelectorAll(".filter-chip").forEach((c) => c.classList.remove("active"));
            chip.classList.add("active");
            appState.difficultyFilter = chip.getAttribute("data-difficulty") || "ALL";
            playUiBeep(560);
            renderLevelsGrid();
        });
    });

    dom.testAudioBtn.addEventListener("click", () => {
        const prevMuted = appState.muted;
        if (sound.muted) {
            sound.toggleMute();
        }
        sound.playRingCollect();
        if (prevMuted && !sound.muted) {
            setTimeout(() => sound.toggleMute(), 250);
        }
    });

    let activeRebindAction = null;
    document.querySelectorAll("[data-rebind]").forEach((btn) => {
        btn.addEventListener("click", () => {
            activeRebindAction = btn.getAttribute("data-rebind");
            document.querySelectorAll("[data-rebind]").forEach((b) => b.classList.remove("listening"));
            btn.classList.add("listening");
            btn.textContent = "PRESS KEY";
            dom.settingsFeedback.textContent = `Press a new key for ${activeRebindAction.toUpperCase()} (Esc to cancel).`;
        });
    });

    window.addEventListener("keydown", (event) => {
        if (!activeRebindAction || router.currentScreen !== "settings") {
            return;
        }
        event.preventDefault();
        event.stopPropagation();
        if (event.code !== "Escape" && event.code !== "KeyP" && event.code !== "KeyR") {
            const bindings = appState.controlSettings.bindings;
            const prevKey = bindings[activeRebindAction];
            const conflictAction = Object.keys(bindings).find((act) => act !== activeRebindAction && bindings[act] === event.code);
            if (conflictAction) {
                bindings[conflictAction] = prevKey;
            }
            bindings[activeRebindAction] = event.code;
            playUiBeep(740);
        }
        activeRebindAction = null;
        syncSettingsForm();
    }, true);

    dom.settingsForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        appState.pilotName = dom.settingPilotInput.value.trim() || "AcePilot";
        appState.muted = dom.settingAudioSelect.value === "off";
        if (dom.settingVolumeRange) {
            appState.volume = Math.max(0, Math.min(100, Number(dom.settingVolumeRange.value) || 0)) / 100;
        }
        appState.fxQuality = dom.settingFxSelect.value;
        appState.showHints = dom.settingHintsSelect.value === "show";
        appState.selectedLevelNumber = Number(dom.settingDefaultLevelSelect.value) || 1;

        appState.controlSettings = {
            ...appState.controlSettings,
            allowUpDownArrows: dom.settingUpDownArrowsSelect.value === "on",
            allowLeftRightArrows: dom.settingLeftRightArrowsSelect.value === "on",
            responsiveness: dom.settingResponsivenessSelect.value,
            gravityMode: dom.settingGravitySelect.value
        };

        localStorage.setItem(STORAGE_KEYS.pilotName, appState.pilotName);
        localStorage.setItem(STORAGE_KEYS.muted, String(appState.muted));
        localStorage.setItem(STORAGE_KEYS.volume, String(appState.volume));
        localStorage.setItem(STORAGE_KEYS.fxQuality, appState.fxQuality);
        localStorage.setItem(STORAGE_KEYS.showHints, String(appState.showHints));
        localStorage.setItem(STORAGE_KEYS.selectedLevel, String(appState.selectedLevelNumber));
        localStorage.setItem(STORAGE_KEYS.controls, JSON.stringify(appState.controlSettings));

        applyPreferences();
        playUiBeep(820);
        if (appState.backendAvailable === false) {
            dom.settingsFeedback.textContent = "Preferences saved locally (offline / static mode).";
            return;
        }
        try {
            const progRes = await DroneDashApi.saveSettings(buildSettingsPayload());
            progression.hydrateFromServer(progRes);
            dom.settingsFeedback.textContent = "Preferences, controls & backend progress saved.";
        } catch (err) {
            if (isStaticOfflineError(err)) {
                appState.backendAvailable = false;
                router.setHashMode(true);
            }
            dom.settingsFeedback.textContent = isStaticOfflineError(err)
                ? "Preferences saved locally (backend offline)."
                : `Settings Error: ${err.message}`;
        }
    });

    dom.resetSettingsBtn.addEventListener("click", async () => {
        appState.pilotName = "AcePilot";
        appState.muted = false;
        appState.volume = 0.85;
        appState.fxQuality = "high";
        appState.showHints = true;
        appState.selectedLevelNumber = 1;
        appState.controlSettings = {
            ...DEFAULT_CONTROL_SETTINGS,
            bindings: { ...DEFAULT_CONTROL_SETTINGS.bindings }
        };
        Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
        applyPreferences();
        syncSettingsForm();
        playUiBeep(540);
        if (appState.backendAvailable !== false) {
            try {
                await DroneDashApi.saveSettings(buildSettingsPayload());
            } catch {
                // Keep local defaults if backend is offline
            }
        }
        dom.settingsFeedback.textContent = "Restored default settings & controls.";
    });

    dom.settingsBackBtn.addEventListener("click", () => {
        activeRebindAction = null;
        playUiBeep(580);
        router.navigate(appState.settingsReturnScreen || "home", { pushHistory: false });
    });

    dom.refreshAboutBtn.addEventListener("click", () => {
        playUiBeep(660);
        refreshTelemetry();
    });

    dom.pauseResumeBtn.addEventListener("click", () => {
        playUiBeep(760);
        router.navigate("game", { pushHistory: false });
        gameEngine.resume();
    });
    dom.pauseCheckpointBtn.addEventListener("click", () => {
        playUiBeep(780);
        router.navigate("game", { pushHistory: false });
        gameEngine.resumeFromCheckpoint();
    });
    dom.pauseRestartBtn.addEventListener("click", () => startCircuit(appState.selectedLevelNumber));
    dom.pauseSettingsBtn.addEventListener("click", () => {
        playUiBeep(620);
        appState.settingsReturnScreen = "pause";
        router.navigate("settings", { pushHistory: false, preservePrevious: true });
    });
    dom.pauseLevelsBtn.addEventListener("click", () => {
        gameEngine.abort();
        playUiBeep(600);
        router.navigate("levels");
    });
    dom.pauseQuitBtn.addEventListener("click", () => {
        gameEngine.abort();
        playUiBeep(460);
        router.navigate("home");
    });

    dom.gameoverCheckpointBtn.addEventListener("click", () => {
        playUiBeep(780);
        router.navigate("game", { pushHistory: false });
        gameEngine.resumeFromCheckpoint();
    });
    dom.gameoverRetryBtn.addEventListener("click", () => startCircuit(appState.selectedLevelNumber));
    dom.gameoverNextBtn.addEventListener("click", () => {
        const nextLevel = appState.selectedLevelNumber + 1;
        if (progression.isUnlocked(nextLevel) && appState.levels.some((lvl) => lvl.levelNumber === nextLevel)) {
            startCircuit(nextLevel);
        }
    });

    const homeCanvas = document.getElementById("homeDroneCanvas");
    const homeCtx = homeCanvas.getContext("2d");
    const homeDrone = new DroneCharacter({ scale: 2.35, initialState: DRONE_STATES.IDLE });
    const droneStateReadout = document.getElementById("droneStateReadout");
    let previewState = DRONE_STATES.IDLE;
    let lastPreviewTime = performance.now();

    document.querySelectorAll("[data-drone-state]").forEach((btn) => {
        btn.addEventListener("click", () => {
            previewState = btn.getAttribute("data-drone-state") || DRONE_STATES.IDLE;
            homeDrone.setState(previewState);
            homeDrone.particles = [];
            document.querySelectorAll("[data-drone-state]").forEach((chip) => {
                chip.classList.toggle("active", chip === btn);
            });
            droneStateReadout.textContent = `STATE: ${previewState.toUpperCase()}`;
            playUiBeep(previewState === DRONE_STATES.DAMAGED ? 320 : 680);
        });
    });

    function renderHomeDroneLoop(now) {
        const dt = Math.max(0, Math.min(0.05, (now - lastPreviewTime) / 1000));
        lastPreviewTime = now;

        if (router.currentScreen === "home") {
            const simulatedMotion = {
                x: homeCanvas.width * 0.5,
                y: homeCanvas.height * 0.44,
                vx: previewState === DRONE_STATES.ACCELERATING ? 320 : previewState === DRONE_STATES.FLYING ? 160 : 0,
                vy: previewState === DRONE_STATES.FLYING ? Math.sin(now * 0.003) * 85 : 0
            };
            homeDrone.update(dt, simulatedMotion);
            homeCtx.clearRect(0, 0, homeCanvas.width, homeCanvas.height);
            homeDrone.render(homeCtx, simulatedMotion.x, simulatedMotion.y, {
                shadowOffsetY: 96,
                showShadow: true
            });
        }
        requestAnimationFrame(renderHomeDroneLoop);
    }
    requestAnimationFrame(renderHomeDroneLoop);

    dom.droneStage.addEventListener("mousemove", (event) => {
        const rect = dom.droneStage.getBoundingClientRect();
        const normX = ((event.clientX - rect.left) / rect.width - 0.5) * 10;
        const normY = ((event.clientY - rect.top) / rect.height - 0.5) * -10;
        dom.droneStage.style.transform = `perspective(900px) rotateX(${normY.toFixed(2)}deg) rotateY(${normX.toFixed(2)}deg)`;
    });
    dom.droneStage.addEventListener("mouseleave", () => {
        dom.droneStage.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
    });
}

function hasCustomControls() {
    const def = DEFAULT_CONTROL_SETTINGS.bindings;
    const cur = appState.controlSettings.bindings || {};
    return Object.keys(def).some((k) => cur[k] && cur[k] !== def[k]);
}

function buildSettingsPayload() {
    const b = appState.controlSettings.bindings || DEFAULT_CONTROL_SETTINGS.bindings;
    return {
        pilotName: appState.pilotName || "AcePilot",
        muted: Boolean(appState.muted),
        fxQuality: appState.fxQuality || "high",
        showHints: Boolean(appState.showHints),
        selectedLevelNumber: Math.max(1, Math.min(25, Number(appState.selectedLevelNumber) || 1)),
        allowUpDownArrows: Boolean(appState.controlSettings.allowUpDownArrows),
        allowLeftRightArrows: Boolean(appState.controlSettings.allowLeftRightArrows),
        responsiveness: appState.controlSettings.responsiveness || "balanced",
        gravityMode: appState.controlSettings.gravityMode || "standard",
        keyUp: b.up || DEFAULT_CONTROL_SETTINGS.bindings.up,
        keyDown: b.down || DEFAULT_CONTROL_SETTINGS.bindings.down,
        keyLeft: b.left || DEFAULT_CONTROL_SETTINGS.bindings.left,
        keyRight: b.right || DEFAULT_CONTROL_SETTINGS.bindings.right,
        keySpecial: b.special || DEFAULT_CONTROL_SETTINGS.bindings.special
    };
}

async function restoreBackendProgress() {
    try {
        const prog = await DroneDashApi.getProgress(appState.pilotName);
        progression.hydrateFromServer(prog);

        if (prog.completedLevelsCount > 0 || prog.totalRuns > 0 || prog.unlockedMaxLevel > 1) {
            if (!localStorage.getItem(STORAGE_KEYS.selectedLevel) && prog.selectedLevelNumber) {
                appState.selectedLevelNumber = prog.selectedLevelNumber;
                localStorage.setItem(STORAGE_KEYS.selectedLevel, String(appState.selectedLevelNumber));
            }
        } else {
            // Backfill locally completed circuits into H2 when server starts fresh
            const entries = Object.entries(progression.state.records || {});
            for (const [lvlKey, rec] of entries) {
                if (rec?.completed) {
                    await DroneDashApi.saveLevelProgress({
                        pilotName: appState.pilotName,
                        levelNumber: Number(lvlKey),
                        score: rec.bestScore || 0,
                        ringsCollected: 0,
                        completionTimeMs: Math.max(100, rec.bestTimeMs || 15000),
                        victory: true,
                        stars: Math.max(1, Math.min(3, rec.stars || 1)),
                        customControlsUsed: hasCustomControls()
                    });
                }
            }
        }

        if (prog.settings && typeof prog.settings === "object") {
            const hasLocalSettings = localStorage.getItem(STORAGE_KEYS.controls) !== null || localStorage.getItem(STORAGE_KEYS.muted) !== null;
            if (!hasLocalSettings) {
                appState.muted = Boolean(prog.settings.muted);
                appState.fxQuality = prog.settings.fxQuality || appState.fxQuality;
                appState.showHints = prog.settings.showHints !== false;
                appState.controlSettings = {
                    allowUpDownArrows: Boolean(prog.settings.allowUpDownArrows),
                    allowLeftRightArrows: Boolean(prog.settings.allowLeftRightArrows),
                    responsiveness: prog.settings.responsiveness || "balanced",
                    gravityMode: prog.settings.gravityMode || "standard",
                    bindings: { ...DEFAULT_CONTROL_SETTINGS.bindings, ...(prog.settings.bindings || {}) }
                };
                localStorage.setItem(STORAGE_KEYS.muted, String(appState.muted));
                localStorage.setItem(STORAGE_KEYS.fxQuality, appState.fxQuality);
                localStorage.setItem(STORAGE_KEYS.showHints, String(appState.showHints));
                localStorage.setItem(STORAGE_KEYS.controls, JSON.stringify(appState.controlSettings));
            } else {
                await DroneDashApi.saveSettings(buildSettingsPayload());
            }
        }
    } catch {
        // Fallback to saved localStorage state cleanly when backend is unreachable
    }
}

async function init() {
    applyPreferences();
    wireEvents();
    await refreshTelemetry();
    if (appState.backendAvailable) {
        await restoreBackendProgress();
    }
    applyPreferences();

    const params = new URLSearchParams(window.location.search);
    const requestedLevel = Number(params.get("level"));
    if (requestedLevel && progression.isUnlocked(requestedLevel) && appState.levels.some((lvl) => lvl.levelNumber === requestedLevel)) {
        appState.selectedLevelNumber = requestedLevel;
        applyPreferences();
    }

    const userNavigatedDuringInit = router.currentScreen !== "home" || gameEngine.running;
    if (!userNavigatedDuringInit) {
        const initialScreen = router.resolveInitialScreen();
        if (initialScreen === "game") {
            startCircuit(appState.selectedLevelNumber);
        } else {
            router.navigate(initialScreen, { pushHistory: false });
        }
    }
}

init();
