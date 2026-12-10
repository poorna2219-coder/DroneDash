import { DroneDashApi } from "./api.js";
import { SoundEngine } from "./audio.js";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const elements = {
    pilotNameInput: document.getElementById("pilotNameInput"),
    levelSelect: document.getElementById("levelSelect"),
    muteBtn: document.getElementById("muteBtn"),
    serverStatusBadge: document.getElementById("serverStatusBadge"),
    hudScore: document.getElementById("hudScore"),
    hudRings: document.getElementById("hudRings"),
    hudBatteryFill: document.getElementById("hudBatteryFill"),
    hudTime: document.getElementById("hudTime"),
    gameOverlay: document.getElementById("gameOverlay"),
    overlayTitle: document.getElementById("overlayTitle"),
    overlayMessage: document.getElementById("overlayMessage"),
    startBtn: document.getElementById("startBtn"),
    restartBtn: document.getElementById("restartBtn"),
    levelDescription: document.getElementById("levelDescription"),
    briefingDifficulty: document.getElementById("briefingDifficulty"),
    briefingParTime: document.getElementById("briefingParTime"),
    leaderboardList: document.getElementById("leaderboardList"),
    refreshLeaderboardBtn: document.getElementById("refreshLeaderboardBtn")
};

const sound = new SoundEngine();
const keys = new Set();

const state = {
    levels: [],
    currentLevel: {
        levelNumber: 1,
        name: "First Flight",
        difficulty: "EASY",
        targetRings: 8,
        parTimeMs: 25000,
        baseSpeed: 1.0,
        accentColor: "#38bdf8",
        description: "Calibrate thrusters and thread the neon skyway rings."
    },
    running: false,
    paused: false,
    lastFrameTime: 0,
    elapsedMs: 0,
    score: 0,
    ringsCollected: 0,
    battery: 100,
    drone: { x: 160, y: 270, vx: 0, vy: 0, radius: 16 },
    stars: Array.from({ length: 70 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: 1 + Math.random() * 2,
        speed: 25 + Math.random() * 75
    })),
    rings: [],
    obstacles: [],
    spawnRingTimer: 0,
    spawnObstacleTimer: 0
};

function resetRun() {
    state.elapsedMs = 0;
    state.score = 0;
    state.ringsCollected = 0;
    state.battery = 100;
    state.drone = { x: 160, y: canvas.height / 2, vx: 0, vy: 0, radius: 16 };
    state.rings = [];
    state.obstacles = [];
    state.spawnRingTimer = 0.2;
    state.spawnObstacleTimer = 0.8;
    spawnRing();
    updateHud();
}

function spawnRing() {
    state.rings.push({
        x: canvas.width + 40,
        y: 70 + Math.random() * (canvas.height - 140),
        radius: 22,
        speed: 220 * state.currentLevel.baseSpeed
    });
}

function spawnObstacle() {
    const height = 65 + Math.random() * 90;
    state.obstacles.push({
        x: canvas.width + 40,
        y: 35 + Math.random() * (canvas.height - height - 70),
        width: 26,
        height,
        speed: 260 * state.currentLevel.baseSpeed
    });
}

function updateHud() {
    elements.hudScore.textContent = String(Math.floor(state.score));
    elements.hudRings.textContent = `${state.ringsCollected} / ${state.currentLevel.targetRings}`;
    elements.hudBatteryFill.style.width = `${Math.max(0, Math.min(100, state.battery))}%`;
    elements.hudTime.textContent = `${(state.elapsedMs / 1000).toFixed(1)}s`;
}

function showOverlay(title, message, showRestart = false) {
    elements.overlayTitle.textContent = title;
    elements.overlayMessage.innerHTML = message;
    elements.startBtn.classList.toggle("hidden", showRestart);
    elements.restartBtn.classList.toggle("hidden", !showRestart);
    elements.gameOverlay.classList.remove("hidden");
}

function hideOverlay() {
    elements.gameOverlay.classList.add("hidden");
}

function startGame() {
    sound.ensureContext();
    resetRun();
    state.running = true;
    state.paused = false;
    state.lastFrameTime = performance.now();
    hideOverlay();
    requestAnimationFrame(gameLoop);
}

async function finishRun(victory) {
    state.running = false;
    if (victory) {
        sound.playVictory();
    } else {
        sound.playHit();
    }

    const finalScore = Math.floor(state.score + (victory ? Math.max(0, 500 - state.elapsedMs / 80) : 0));
    state.score = finalScore;
    updateHud();

    const pilotName = elements.pilotNameInput.value.trim() || "AcePilot";
    const statusText = victory
        ? `Circuit complete in <strong>${(state.elapsedMs / 1000).toFixed(1)}s</strong>! Score: <strong>${finalScore}</strong>.`
        : `Drone hull damaged. Final score: <strong>${finalScore}</strong>.`;
    showOverlay(victory ? "Circuit Cleared!" : "Flight Ended", statusText, true);

    try {
        await DroneDashApi.submitScore({
            pilotName,
            levelNumber: state.currentLevel.levelNumber,
            score: finalScore,
            ringsCollected: state.ringsCollected,
            completionTimeMs: Math.max(100, Math.floor(state.elapsedMs))
        });
        await loadLeaderboard();
    } catch {
        // Offline fallback: UI stays responsive even if backend is unreachable.
    }
}

function update(dt) {
    const accel = 980;
    const boostHeld = keys.has("Space") && state.battery > 2;
    const boostMultiplier = boostHeld ? 1.55 : 1.0;

    if (boostHeld) {
        state.battery = Math.max(0, state.battery - 28 * dt);
    } else {
        state.battery = Math.min(100, state.battery + 12 * dt);
    }

    let ax = 0;
    let ay = 0;
    if (keys.has("KeyW") || keys.has("ArrowUp")) ay -= accel;
    if (keys.has("KeyS") || keys.has("ArrowDown")) ay += accel;
    if (keys.has("KeyA") || keys.has("ArrowLeft")) ax -= accel;
    if (keys.has("KeyD") || keys.has("ArrowRight")) ax += accel;

    state.drone.vx = (state.drone.vx + ax * boostMultiplier * dt) * 0.9;
    state.drone.vy = (state.drone.vy + ay * boostMultiplier * dt) * 0.9;

    state.drone.x = Math.max(24, Math.min(canvas.width - 24, state.drone.x + state.drone.vx * dt));
    state.drone.y = Math.max(24, Math.min(canvas.height - 24, state.drone.y + state.drone.vy * dt));

    state.elapsedMs += dt * 1000;
    state.score += dt * 25 * boostMultiplier;

    for (const star of state.stars) {
        star.x -= star.speed * boostMultiplier * dt;
        if (star.x < 0) {
            star.x = canvas.width;
            star.y = Math.random() * canvas.height;
        }
    }

    state.spawnRingTimer -= dt;
    if (state.spawnRingTimer <= 0) {
        spawnRing();
        state.spawnRingTimer = Math.max(0.85, 1.55 / state.currentLevel.baseSpeed);
    }

    state.spawnObstacleTimer -= dt;
    if (state.spawnObstacleTimer <= 0) {
        spawnObstacle();
        state.spawnObstacleTimer = Math.max(0.9, 1.75 / state.currentLevel.baseSpeed);
    }

    for (let i = state.rings.length - 1; i >= 0; i--) {
        const ring = state.rings[i];
        ring.x -= ring.speed * boostMultiplier * dt;
        const dx = state.drone.x - ring.x;
        const dy = state.drone.y - ring.y;
        if (Math.hypot(dx, dy) < state.drone.radius + ring.radius) {
            state.rings.splice(i, 1);
            state.ringsCollected += 1;
            state.score += 150;
            state.battery = Math.min(100, state.battery + 15);
            sound.playRingCollect();
            if (state.ringsCollected >= state.currentLevel.targetRings) {
                finishRun(true);
                return;
            }
            continue;
        }
        if (ring.x < -50) {
            state.rings.splice(i, 1);
        }
    }

    for (let i = state.obstacles.length - 1; i >= 0; i--) {
        const obs = state.obstacles[i];
        obs.x -= obs.speed * boostMultiplier * dt;

        const closestX = Math.max(obs.x, Math.min(state.drone.x, obs.x + obs.width));
        const closestY = Math.max(obs.y, Math.min(state.drone.y, obs.y + obs.height));
        const dist = Math.hypot(state.drone.x - closestX, state.drone.y - closestY);
        if (dist < state.drone.radius - 2) {
            finishRun(false);
            return;
        }
        if (obs.x + obs.width < -20) {
            state.obstacles.splice(i, 1);
        }
    }

    updateHud();
}

function draw() {
    ctx.fillStyle = "#040812";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Starfield
    ctx.fillStyle = "rgba(226, 232, 240, 0.7)";
    for (const star of state.stars) {
        ctx.fillRect(star.x, star.y, star.size, star.size);
    }

    // Rings
    for (const ring of state.rings) {
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
        ctx.lineWidth = 5;
        ctx.strokeStyle = state.currentLevel.accentColor || "#38bdf8";
        ctx.stroke();
    }

    // Obstacles
    for (const obs of state.obstacles) {
        ctx.fillStyle = "#fb7185";
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
        ctx.strokeStyle = "#fecdd3";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);
    }

    // Drone
    const { x, y, radius } = state.drone;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.moveTo(radius + 4, 0);
    ctx.lineTo(-radius, -radius * 0.75);
    ctx.lineTo(-radius * 0.45, 0);
    ctx.lineTo(-radius, radius * 0.75);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#e0f2fe";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
}

function gameLoop(now) {
    if (!state.running) {
        return;
    }
    const dt = Math.min(0.05, (now - state.lastFrameTime) / 1000);
    state.lastFrameTime = now;

    if (!state.paused) {
        update(dt);
        draw();
    }
    if (state.running) {
        requestAnimationFrame(gameLoop);
    }
}

function renderLevelBriefing() {
    const level = state.currentLevel;
    elements.levelDescription.textContent = level.description;
    elements.briefingDifficulty.textContent = level.difficulty;
    elements.briefingParTime.textContent = `${(level.parTimeMs / 1000).toFixed(0)}s`;
    elements.hudRings.textContent = `${state.ringsCollected} / ${level.targetRings}`;
}

async function loadLeaderboard() {
    try {
        const entries = await DroneDashApi.getLeaderboard(state.currentLevel.levelNumber);
        if (!entries.length) {
            elements.leaderboardList.innerHTML = `<li class="muted-text">No runs recorded for this circuit yet.</li>`;
            return;
        }
        elements.leaderboardList.innerHTML = entries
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
        elements.leaderboardList.innerHTML = `<li class="muted-text">Unable to load leaderboard.</li>`;
    }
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

async function bootstrap() {
    const savedCallsign = localStorage.getItem("dronedash.pilotName");
    if (savedCallsign) {
        elements.pilotNameInput.value = savedCallsign;
    }

    const savedMuted = localStorage.getItem("dronedash.muted") === "true";
    if (savedMuted && !sound.muted) {
        sound.toggleMute();
        elements.muteBtn.textContent = "Audio: OFF";
    }

    const params = new URLSearchParams(window.location.search);
    const requestedLevel = Number(params.get("level"));

    try {
        const [status, levels] = await Promise.all([
            DroneDashApi.getStatus(),
            DroneDashApi.getLevels()
        ]);
        elements.serverStatusBadge.textContent = `${status.status} · ${status.totalLevels} Circuits`;
        elements.serverStatusBadge.classList.add("online");

        if (Array.isArray(levels) && levels.length > 0) {
            state.levels = levels;
            const matchedLevel = levels.find((lvl) => lvl.levelNumber === requestedLevel) || levels[0];
            state.currentLevel = matchedLevel;
            elements.levelSelect.innerHTML = levels
                .map((lvl) => `<option value="${lvl.levelNumber}">L${lvl.levelNumber}: ${escapeHtml(lvl.name)}</option>`)
                .join("");
            elements.levelSelect.value = String(matchedLevel.levelNumber);
        }
    } catch {
        elements.serverStatusBadge.textContent = "Backend Offline";
        elements.serverStatusBadge.classList.add("offline");
        elements.levelSelect.innerHTML = `<option value="1">L1: First Flight</option>`;
    }

    renderLevelBriefing();
    draw();
    await loadLeaderboard();
}

window.addEventListener("keydown", (event) => {
    keys.add(event.code);
    if (event.code === "Space" && state.running) {
        event.preventDefault();
    }
    if (event.code === "KeyP" && state.running) {
        state.paused = !state.paused;
        if (state.paused) {
            showOverlay("Paused", "Press <strong>P</strong> to resume flight.", false);
        } else {
            hideOverlay();
            state.lastFrameTime = performance.now();
        }
    }
    if (event.code === "KeyR" && state.running) {
        startGame();
    }
});

window.addEventListener("keyup", (event) => {
    keys.delete(event.code);
});

elements.levelSelect.addEventListener("change", async () => {
    const selectedNumber = Number(elements.levelSelect.value);
    const found = state.levels.find((lvl) => lvl.levelNumber === selectedNumber);
    if (found) {
        state.currentLevel = found;
        renderLevelBriefing();
        await loadLeaderboard();
    }
});

elements.muteBtn.addEventListener("click", () => {
    const muted = sound.toggleMute();
    elements.muteBtn.textContent = muted ? "Audio: OFF" : "Audio: ON";
});

elements.startBtn.addEventListener("click", startGame);
elements.restartBtn.addEventListener("click", startGame);
elements.refreshLeaderboardBtn.addEventListener("click", loadLeaderboard);

bootstrap();
