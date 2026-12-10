import { BackgroundRenderer } from "./backgroundRenderer.js";
import { BatterySystem } from "./batterySystem.js";
import { CheckpointSystem } from "./checkpointSystem.js";
import { CollisionSystem } from "./collisionSystem.js";
import { DroneMovementSystem } from "./droneMovement.js";
import { DRONE_STATES, DroneCharacter } from "./droneRenderer.js";
import { HealthSystem } from "./healthSystem.js";
import { LevelManager } from "./levelManager.js";
import { LevelMechanicsSystem } from "./levelMechanics.js";
import { PhantomPursuer } from "./phantomPursuer.js";
import { TutorialGuideSystem } from "./tutorialGuide.js";
import { COLLECTIBLE_TYPES, FinishLineGate, LevelPlacementScheduler, SkySentinelBoss } from "./worldObjects.js";

/**
 * HTML5 Canvas flight simulation and gameplay loop for Drone Dash.
 */
export class DroneGameEngine {
    constructor(canvas, hudRefs, soundEngine, callbacks) {
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");
        this.hud = hudRefs;
        this.sound = soundEngine;
        this.callbacks = callbacks;

        this.keys = new Set();
        this.running = false;
        this.paused = false;
        this.rafId = null;
        this.lastFrameTime = 0;
        this.damageSequenceTimer = 0;
        this.wasSpecialActive = false;
        this.gameOverReason = "";
        this.activeChargingStation = null;
        this.lastBatteryBonus = 0;
        this.timeWarpTimer = 0;
        this.finaleStage = 1;
        this.bossSpawned = false;
        this.finaleConfetti = [];

        this.batterySystem = new BatterySystem();
        this.backgroundRenderer = new BackgroundRenderer(canvas.width, canvas.height);
        this.mechanicsSystem = new LevelMechanicsSystem(canvas.width, canvas.height);
        this.checkpointSystem = new CheckpointSystem();
        this.levelEvaluator = new LevelManager(25);
        this.tutorialGuide = new TutorialGuideSystem(canvas.width, canvas.height);
        this.phantomPursuer = new PhantomPursuer(canvas.width, canvas.height);
        this.finishGate = null;

        this.movement = new DroneMovementSystem({
            width: canvas.width,
            height: canvas.height,
            marginX: 28,
            marginY: 28,
            enforceBoundaries: false,
            externalBatteryManagement: true,
            batterySystem: this.batterySystem
        });

        this.healthSystem = new HealthSystem({
            maxHealth: 100,
            invulnerabilityDuration: 1.05,
            damageAnimDuration: 0.55
        });

        this.collisionSystem = new CollisionSystem({
            wallImpactSpeedThreshold: 190,
            wallRestitution: 0.42,
            wallDamage: 12,
            obstacleDamage: 34,
            knockbackSpeed: 230
        });

        this.droneCharacter = new DroneCharacter({
            scale: 1.0,
            initialState: DRONE_STATES.IDLE
        });

        this.level = {
            levelNumber: 1,
            name: "Beginner Sky",
            difficulty: "EASY",
            targetRings: 8,
            parTimeMs: 26000,
            timeLimitMs: 48000,
            baseSpeed: 0.92,
            batteryDrainPerSec: 1.75,
            accentColor: "#38bdf8",
            showFlightPath: true,
            hasFinishLine: true
        };

        this.placementScheduler = new LevelPlacementScheduler(this.level, canvas.width, canvas.height);

        this.collectibles = [];
        this.obstacles = [];
        this.callouts = [];
        this.resetState();
        this.bindInputs();
    }

    setTouchKey(code, pressed) {
        if (!code) return;
        if (pressed) {
            if (this.running && !this.paused) {
                this.sound.ensureContext();
            }
            this.keys.add(code);
        } else {
            this.keys.delete(code);
        }
    }

    setControlSettings(controlSettings) {
        this.movement.updateSettings(controlSettings);
    }

    bindInputs() {
        window.addEventListener("keydown", (event) => {
            if (event.code === "Space" || event.code.startsWith("Arrow")) {
                if (this.running && !this.paused) {
                    event.preventDefault();
                }
            }

            this.keys.add(event.code);

            if (!this.running || this.paused || this.damageSequenceTimer > 0) {
                return;
            }
            this.sound.ensureContext();
            if (event.code === "KeyP" || event.code === "Escape") {
                event.preventDefault();
                this.pause();
                this.callbacks.onPauseRequested?.(this.getSnapshot());
            } else if (event.code === "KeyR") {
                this.start(this.level);
            }
        });

        window.addEventListener("keyup", (event) => {
            this.keys.delete(event.code);
        });

        window.addEventListener("blur", () => this.keys.clear());
        document.addEventListener("visibilitychange", () => {
            if (document.hidden) {
                this.keys.clear();
            }
        });
    }

    resetState() {
        this.elapsedMs = 0;
        this.timeLimitMs = this.level.timeLimitMs ?? Math.round((this.level.parTimeMs || 25000) * 1.6);
        this.score = 0;
        this.ringsCollected = 0;
        this.damageSequenceTimer = 0;
        this.wasSpecialActive = false;
        this.gameOverReason = "";
        this.activeChargingStation = null;
        this.lastBatteryBonus = 0;
        this.timeWarpTimer = 0;
        this.finaleStage = 1;
        this.bossSpawned = false;
        this.finaleConfetti = [];

        this.batterySystem.configureForLevel(this.level);
        this.batterySystem.reset();
        this.movement.reset(160, this.canvas.height / 2);
        this.healthSystem.reset();
        this.collisionSystem.reset();
        this.placementScheduler.configure(this.level);
        this.backgroundRenderer.configure(this.level.background);
        this.mechanicsSystem.configure(this.level.mechanics, this.level);
        this.checkpointSystem.configure(this.level.checkpoints);
        this.tutorialGuide.configure(this.level);
        this.phantomPursuer.reset(Boolean(this.level.phantomPursuer));
        this.finishGate = null;

        this.drone = {
            x: this.movement.x,
            y: this.movement.y,
            vx: 0,
            vy: 0,
            radius: 18
        };
        this.battery = this.batterySystem.energy;
        this.collectibles = [];
        this.obstacles = [];
        this.callouts = [];
        this.droneCharacter.particles = [];
        this.droneCharacter.setState(DRONE_STATES.IDLE);
    }

    start(level) {
        if (level) {
            this.level = level;
        }
        this.stopLoop();
        this.sound.ensureContext();
        this.resetState();
        this.placementScheduler.step(0.55, this.obstacles, this.collectibles);
        this.running = true;
        this.paused = false;
        this.updateHud();
        this.draw();
        this.lastFrameTime = performance.now();
        this.rafId = requestAnimationFrame((now) => this.loop(now));
    }

    /**
     * Restores the run from the most recently reached checkpoint snapshot.
     */
    resumeFromCheckpoint() {
        const cp = this.checkpointSystem.getLatestCheckpoint();
        if (!cp) {
            this.start(this.level);
            return false;
        }

        this.stopLoop();
        this.sound.ensureContext();
        this.damageSequenceTimer = 0;
        this.wasSpecialActive = false;
        this.gameOverReason = "";
        this.activeChargingStation = null;
        this.timeWarpTimer = 0;
        this.finaleConfetti = [];

        this.ringsCollected = cp.ringsCollected;
        this.score = cp.score;
        this.elapsedMs = cp.elapsedMs;
        this.batterySystem.energy = cp.battery;
        this.batterySystem.depletedGraceRemaining = this.batterySystem.depletedGraceDuration;
        this.battery = cp.battery;
        this.healthSystem.health = cp.health;
        this.healthSystem.invulnTimer = 1.6;
        this.healthSystem.damageAnimTimer = 0;

        this.movement.reset(160, this.canvas.height / 2);
        this.collisionSystem.reset();
        this.drone = {
            x: this.movement.x,
            y: this.movement.y,
            vx: 0,
            vy: 0,
            radius: 18
        };
        this.obstacles = [];
        this.collectibles = [];
        this.callouts = [];
        this.finishGate = null;
        this.tutorialGuide.configure(this.level);
        this.phantomPursuer.reset(Boolean(this.level.phantomPursuer));
        if (this.phantomPursuer.active) this.phantomPursuer.repel(2.4);
        this.placementScheduler.reset();
        this.placementScheduler.step(0.55, this.obstacles, this.collectibles);
        this.addCallout(`RESUMED: ${cp.label.toUpperCase()}`, 220, 120, "#34d399");

        this.running = true;
        this.paused = false;
        this.updateHud();
        this.draw();
        this.lastFrameTime = performance.now();
        this.rafId = requestAnimationFrame((now) => this.loop(now));
        return true;
    }

    pause() {
        if (!this.running || this.damageSequenceTimer > 0) {
            return;
        }
        this.paused = true;
        this.keys.clear();
        this.stopLoop();
    }

    resume() {
        if (!this.running || !this.paused) {
            return;
        }
        this.sound.ensureContext();
        this.stopLoop();
        this.paused = false;
        this.lastFrameTime = performance.now();
        this.rafId = requestAnimationFrame((now) => this.loop(now));
    }

    abort() {
        this.running = false;
        this.paused = false;
        this.damageSequenceTimer = 0;
        this.keys.clear();
        this.stopLoop();
    }

    stopLoop() {
        if (this.rafId !== null) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
    }

    getSnapshot() {
        return {
            level: this.level,
            score: Math.floor(this.score),
            ringsCollected: this.ringsCollected,
            targetRings: this.level.targetRings,
            battery: this.batterySystem.getPercentage(),
            batteryBonus: this.lastBatteryBonus,
            health: Math.round(this.healthSystem.health),
            maxHealth: this.healthSystem.maxHealth,
            elapsedMs: Math.max(100, Math.floor(this.elapsedMs)),
            reason: this.gameOverReason,
            checkpoint: this.checkpointSystem.getLatestCheckpoint()
        };
    }

    addCallout(text, x, y, color = "#38bdf8") {
        this.callouts.push({ text, x, y, color, life: 0, maxLife: 0.9 });
    }

    updateHud() {
        const targetRings = Math.max(1, this.level.targetRings || 1);
        const progressPct = Math.max(0, Math.min(100, Math.round((this.ringsCollected / targetRings) * 100)));
        const remainingMs = Math.max(0, this.timeLimitMs - this.elapsedMs);
        const batteryPct = this.batterySystem.getPercentage();
        const healthPct = Math.round(this.healthSystem.getHealthRatio() * 100);

        if (this.hud.level) {
            this.hud.level.textContent = `L${this.level.levelNumber} · ${this.level.name}`;
        }
        if (this.hud.levelBadge) {
            this.hud.levelBadge.textContent = this.level.difficulty || "NORMAL";
        }

        this.hud.score.textContent = Math.floor(this.score).toLocaleString();
        this.hud.rings.textContent = `${this.ringsCollected} / ${this.level.targetRings}`;

        this.hud.batteryFill.style.width = `${batteryPct}%`;
        this.hud.batteryFill.dataset.low = String(this.batterySystem.isLow() || this.batterySystem.isDepleted());
        this.hud.batteryFill.dataset.charging = String(Boolean(this.activeChargingStation));
        if (this.hud.batteryText) {
            this.hud.batteryText.textContent = `${batteryPct}%`;
        }

        if (this.hud.batteryWarning) {
            if (this.activeChargingStation) {
                this.hud.batteryWarning.textContent = "CHARGING";
                this.hud.batteryWarning.dataset.state = "charging";
            } else if (this.batterySystem.isDepleted()) {
                this.hud.batteryWarning.textContent = `DEPLETED ${this.batterySystem.depletedGraceRemaining.toFixed(1)}s`;
                this.hud.batteryWarning.dataset.state = "depleted";
            } else if (this.batterySystem.isLow()) {
                this.hud.batteryWarning.textContent = "LOW BATTERY";
                this.hud.batteryWarning.dataset.state = "low";
            } else {
                this.hud.batteryWarning.textContent = "NOMINAL";
                this.hud.batteryWarning.dataset.state = "nominal";
            }
        }

        if (this.hud.healthFill && this.hud.healthText) {
            this.hud.healthFill.style.width = `${healthPct}%`;
            this.hud.healthFill.dataset.critical = String(healthPct <= 35);
            this.hud.healthText.textContent = `${Math.round(this.healthSystem.health)}%`;
        }

        if (this.hud.timeRemaining) {
            this.hud.timeRemaining.textContent = `${(remainingMs / 1000).toFixed(1)}s`;
            this.hud.timeRemaining.dataset.urgent = String(remainingMs <= 10000);
        }

        if (this.hud.progressFill && this.hud.progressText) {
            this.hud.progressFill.style.width = `${progressPct}%`;
            const cp = this.checkpointSystem.getLatestCheckpoint();
            this.hud.progressText.textContent = cp ? `${progressPct}% (${cp.label})` : `${progressPct}%`;
            if (this.hud.progressMarker) {
                this.hud.progressMarker.style.left = `${progressPct}%`;
            }
        }

        if (this.hud.abilityState) {
            if (this.batterySystem.isDepleted()) {
                this.hud.abilityState.textContent = "OFFLINE";
                this.hud.abilityState.dataset.status = "cooldown";
            } else if (this.movement.specialActive) {
                this.hud.abilityState.textContent = "SHIELD + TURBO";
                this.hud.abilityState.dataset.status = "active";
            } else if (this.movement.specialCooldown > 0) {
                this.hud.abilityState.textContent = `RECHARGE ${this.movement.specialCooldown.toFixed(1)}s`;
                this.hud.abilityState.dataset.status = "cooldown";
            } else {
                this.hud.abilityState.textContent = "READY";
                this.hud.abilityState.dataset.status = "ready";
            }
        }
    }

    loop(now) {
        if (!this.running || this.paused) {
            return;
        }
        const dt = Math.max(0, Math.min(0.05, (now - this.lastFrameTime) / 1000));
        this.lastFrameTime = now;

        this.update(dt);
        if (this.running && !this.paused) {
            this.draw();
            this.rafId = requestAnimationFrame((nextNow) => this.loop(nextNow));
        }
    }

    syncDroneToMovement() {
        this.movement.x = this.drone.x;
        this.movement.y = this.drone.y;
        this.movement.vx = this.drone.vx;
        this.movement.vy = this.drone.vy;
    }

    triggerFatalSequence(reason) {
        this.gameOverReason = reason;
        this.damageSequenceTimer = 0.72;
        this.droneCharacter.setState(DRONE_STATES.DAMAGED);
        this.updateHud();
    }

    update(dt) {
        if (this.damageSequenceTimer > 0) {
            this.damageSequenceTimer -= dt;
            this.drone.vx *= Math.exp(-3 * dt);
            this.drone.vy += 220 * dt;
            this.drone.x = Math.max(28, Math.min(this.canvas.width - 28, this.drone.x + this.drone.vx * dt));
            this.drone.y = Math.max(28, Math.min(this.canvas.height - 28, this.drone.y + this.drone.vy * dt));
            this.droneCharacter.setState(DRONE_STATES.DAMAGED);
            this.droneCharacter.update(dt, this.drone);
            if (this.damageSequenceTimer <= 0) {
                this.completeRun(false);
            }
            return;
        }

        this.healthSystem.update(dt);

        // Apply level-specific environmental mechanics (wind, gravity, drag, magnetic fields)
        const mechEffects = this.mechanicsSystem.update(dt, this.drone, this.collectibles, this.obstacles);
        this.movement.setLevelModifiers(mechEffects);

        const motion = this.movement.step(dt, this.keys);
        this.drone.x = motion.x;
        this.drone.y = motion.y;
        this.drone.vx = motion.vx;
        this.drone.vy = motion.vy;

        if (motion.specialActive && !this.wasSpecialActive) {
            this.sound.playSpecialAbility();
            if (this.phantomPursuer.active) {
                this.phantomPursuer.repel(2.0);
                this.addCallout("EMP REPELLED PHANTOM!", this.phantomPursuer.x, this.phantomPursuer.y - 24, "#c084fc");
            }
        }
        this.wasSpecialActive = motion.specialActive;

        const wallEvent = this.collisionSystem.resolveWallCollisions(this.drone, this.movement.bounds, this.healthSystem);
        if (wallEvent.collided) {
            this.syncDroneToMovement();
            if (wallEvent.damageResult.applied) {
                this.sound.playHit();
                this.addCallout(`-${wallEvent.damageResult.damage} HULL`, this.drone.x, this.drone.y - 24, "#fb7185");
                if (wallEvent.damageResult.fatal) {
                    this.triggerFatalSequence("Boundary impact breached hull integrity.");
                    return;
                }
            }
        }

        if (this.timeWarpTimer > 0) this.timeWarpTimer = Math.max(0, this.timeWarpTimer - dt);
        const chronoScale = (this.timeWarpTimer > 0 || mechEffects.slowMoActive) ? 0.52 : 1.0;
        const baseWorldMult = motion.specialActive ? 1.4 : this.batterySystem.isDepleted() ? 0.82 : 1.0;
        const worldMultiplier = baseWorldMult * chronoScale;
        this.elapsedMs += dt * 1000;
        if (this.elapsedMs >= this.timeLimitMs) {
            this.elapsedMs = this.timeLimitMs;
            this.gameOverReason = "Circuit time limit expired.";
            this.sound.playHit();
            this.completeRun(false);
            return;
        }
        this.score += dt * 25 * worldMultiplier;

        if (this.level?.isFinalMission && !this.finishGate) {
            const nextStage = this.ringsCollected >= 16 ? 3 : this.ringsCollected >= 8 ? 2 : 1;
            if (nextStage !== this.finaleStage) {
                this.finaleStage = nextStage;
                const stageName = nextStage === 2 ? "STAGE 2: GAUNTLET CONVERGENCE" : "STAGE 3: SKY SENTINEL BOSS!";
                this.addCallout(stageName, this.canvas.width * 0.5, 92, "#facc15");
                this.sound.playTone(nextStage === 3 ? 440 : 880, 0.2, "sawtooth", 0.14);
                if (nextStage === 3 && !this.bossSpawned) {
                    this.bossSpawned = true;
                    this.obstacles.push(new SkySentinelBoss("finale-boss", this.canvas.width + 60, this.canvas.height * 0.5, { radius: 44, hoverDurationSec: 15 }, this.canvas.height));
                }
            }
        }

        for (let i = this.finaleConfetti.length - 1; i >= 0; i--) {
            const cf = this.finaleConfetti[i];
            cf.x += cf.vx * dt;
            cf.y += cf.vy * dt;
            cf.life += dt;
            if (cf.life >= cf.maxLife) this.finaleConfetti.splice(i, 1);
        }

        this.backgroundRenderer.update(dt, worldMultiplier);
        this.tutorialGuide.update(dt, this.keys);
        if (!this.finishGate) {
            this.placementScheduler.step(dt * worldMultiplier, this.obstacles, this.collectibles);
        } else {
            this.finishGate.update(dt, worldMultiplier);
            if (this.finishGate.hasCrossed(this.drone.x)) {
                this.finishGate.crossed = true;
                this.addCallout("FINISH LINE CROSSED!", this.finishGate.x, this.drone.y - 36, "#34d399");
                this.completeRun(true);
                return;
            }
        }

        for (let i = this.collectibles.length - 1; i >= 0; i--) {
            const item = this.collectibles[i];
            item.update(dt, worldMultiplier, this.drone, motion.specialActive);

            if ((item.type === COLLECTIBLE_TYPES.ENERGY_RING || item.type === COLLECTIBLE_TYPES.COIN) && motion.specialActive) {
                const dx = this.drone.x - item.x;
                const dy = this.drone.y - item.y;
                const dist = Math.hypot(dx, dy);
                if (dist < 140 && dist > 1) {
                    item.x += (dx / dist) * 260 * dt;
                    item.y += (dy / dist) * 260 * dt;
                }
            }

            if (item.isOffscreen()) {
                this.collectibles.splice(i, 1);
            }
        }

        const chargeInfo = this.collisionSystem.resolveChargingStations(this.drone, this.collectibles, this.batterySystem, dt);
        this.activeChargingStation = chargeInfo.dockedStation;
        if (chargeInfo.firstDockScore > 0) {
            this.score += chargeInfo.firstDockScore + chargeInfo.overchargeBonus;
            this.sound.playTone(760, 0.14, "sine", 0.12);
            const dockLabel = chargeInfo.overchargeBonus > 0
                ? `DOCK +${chargeInfo.firstDockScore} · OVERCHARGE +${chargeInfo.overchargeBonus}`
                : `CHARGING +${chargeInfo.firstDockScore}`;
            this.addCallout(dockLabel, this.drone.x, this.drone.y - 26, "#34d399");
        }

        this.batterySystem.updateFlight(dt, {
            isThrusting: motion.controls.hasDirectionalInput,
            isSpecialActive: motion.specialActive,
            isCharging: chargeInfo.charging
        });
        this.battery = this.batterySystem.energy;

        if (this.batterySystem.consumeWarningAlert()) {
            this.sound.playLowBatteryWarning();
        }

        if (this.batterySystem.isPowerLost()) {
            this.sound.playHit();
            this.triggerFatalSequence("Battery energy completely depleted.");
            return;
        }

        const pickedUp = this.collisionSystem.resolveCollectibles(this.drone, this.collectibles);
        for (const item of pickedUp) {
            const scoreGain = item.scoreValue || 50;
            this.score += scoreGain;

            let overchargeBonus = 0;
            if (item.batteryGain > 0) {
                const restoreRes = this.batterySystem.restore(item.batteryGain, {
                    allowOverchargeBonus: item.type === COLLECTIBLE_TYPES.BATTERY_PACK
                });
                overchargeBonus = restoreRes.overchargeBonus;
                this.score += overchargeBonus;
                this.battery = this.batterySystem.energy;
            }
            if (item.cooldownReduceSec > 0 && this.movement.specialCooldown > 0) {
                this.movement.specialCooldown = Math.max(0, this.movement.specialCooldown - item.cooldownReduceSec);
            }
            if (item.healthGain > 0) {
                this.healthSystem.heal(item.healthGain);
            }

            if (item.type === COLLECTIBLE_TYPES.ENERGY_RING || item.type === COLLECTIBLE_TYPES.ENERGY_CRYSTAL || item.type === COLLECTIBLE_TYPES.MAGNETIC_ORB || item.type === COLLECTIBLE_TYPES.DRAGON_RELIC) {
                this.ringsCollected += item.ringValue || 1;
                if (item.type === COLLECTIBLE_TYPES.ENERGY_CRYSTAL) {
                    this.addCallout(`+${scoreGain} CRYSTAL · +${item.batteryGain}% BATT`, item.x, item.y, "#c084fc");
                } else if (item.type === COLLECTIBLE_TYPES.MAGNETIC_ORB) {
                    this.addCallout(`+${scoreGain} MAG ORB`, item.x, item.y, "#38bdf8");
                } else if (item.type === COLLECTIBLE_TYPES.DRAGON_RELIC) {
                    this.addCallout(`+${scoreGain} RELIC · +${item.healthGain} HP`, item.x, item.y, "#fbbf24");
                } else {
                    this.addCallout(`+${scoreGain} RING`, item.x, item.y, "#38bdf8");
                }
                this.sound.playRingCollect();

                const reachedCp = this.checkpointSystem.evaluate(this.ringsCollected, this.getSnapshot());
                if (reachedCp) {
                    this.score += 100;
                    this.tutorialGuide.triggerCheckpointBanner(reachedCp.label);
                    this.addCallout(`CHECKPOINT: ${reachedCp.label.toUpperCase()}`, this.canvas.width * 0.5, 68, "#34d399");
                    this.sound.playTone(920, 0.16, "triangle", 0.14);
                    if (this.phantomPursuer.active) {
                        this.phantomPursuer.repel(2.4);
                    }
                }

                const completion = this.levelEvaluator.evaluateCompletion(this.level, {
                    ringsCollected: this.ringsCollected,
                    elapsedMs: this.elapsedMs,
                    healthPct: Math.round(this.healthSystem.getHealthRatio() * 100)
                });
                if (completion.completed) {
                    if (this.level.hasFinishLine) {
                        if (!this.finishGate) {
                            this.finishGate = new FinishLineGate(
                                this.canvas.width,
                                this.canvas.height,
                                235,
                                this.level.finishStyle || "default"
                            );
                            this.addCallout("FINISH LINE OPEN!", this.canvas.width * 0.65, 110, "#34d399");
                            this.sound.playTone(980, 0.22, "triangle", 0.15);
                            if (this.level?.isFinalMission) {
                                for (let p = 0; p < 36; p++) {
                                    const ang = (p / 36) * Math.PI * 2;
                                    const spd = 80 + (p % 4) * 55;
                                    this.finaleConfetti.push({
                                        x: this.canvas.width * 0.72,
                                        y: this.canvas.height * 0.5,
                                        vx: Math.cos(ang) * spd,
                                        vy: Math.sin(ang) * spd,
                                        color: p % 3 === 0 ? "#fde047" : p % 3 === 1 ? "#34d399" : "#38bdf8",
                                        life: 0,
                                        maxLife: 2.2
                                    });
                                }
                            }
                        }
                    } else {
                        this.completeRun(true);
                        return;
                    }
                }
                if (completion.reason && this.ringsCollected >= this.level.targetRings) {
                    this.gameOverReason = completion.reason;
                    this.completeRun(false);
                    return;
                }
            } else if (item.type === COLLECTIBLE_TYPES.COIN) {
                this.addCallout(`+${scoreGain} COIN`, item.x, item.y, "#fbbf24");
                this.sound.playTone(880, 0.08, "triangle", 0.12);
            } else if (item.type === COLLECTIBLE_TYPES.BATTERY_PACK) {
                const msg = overchargeBonus > 0
                    ? `+${item.batteryGain}% BATT · OVERCHARGE +${overchargeBonus}`
                    : `+${item.batteryGain}% BATT`;
                this.addCallout(msg, item.x, item.y, "#22d3ee");
                this.sound.playTone(720, 0.12, "sine", 0.12);
            } else if (item.type === COLLECTIBLE_TYPES.BONUS_COLLECTIBLE) {
                this.addCallout(`+${scoreGain} BONUS!`, item.x, item.y, "#e879f9");
                this.sound.playSpecialAbility();
            } else if (item.type === COLLECTIBLE_TYPES.HIDDEN_ENERGY) {
                this.addCallout(`+${item.batteryGain}% BATT · HIDDEN +${scoreGain}`, item.x, item.y, "#34d399");
                this.sound.playTone(960, 0.14, "sine", 0.14);
            } else if (item.type === COLLECTIBLE_TYPES.DOOR_SWITCH) {
                let openedCount = 0;
                for (const obs of this.obstacles) {
                    if (obs.type === "mechanical_door" && typeof obs.forceOpen === "function") {
                        obs.forceOpen(2.8);
                        openedCount++;
                    }
                }
                this.addCallout(openedCount > 0 ? "DOOR OVERRIDE OPEN!" : `+${scoreGain} SWITCH`, item.x, item.y, "#38bdf8");
                this.sound.playDoorCycle(true);
            } else if (item.type === COLLECTIBLE_TYPES.MAGNETIC_SWITCH) {
                let flippedCount = 0;
                for (const obs of this.obstacles) {
                    if (obs.type === "magnetic_zone" && typeof obs.flipPolarity === "function") {
                        obs.flipPolarity();
                        flippedCount++;
                    } else if (obs.type === "floating_metal") {
                        obs.magOffsetY = (obs.magOffsetY || 0) * -1 + 14;
                    }
                }
                for (const col of this.collectibles) {
                    if (!col.isStation) {
                        col.x += (this.drone.x - col.x) * 0.25;
                        col.y += (this.drone.y - col.y) * 0.25;
                    }
                }
                this.addCallout(flippedCount > 0 ? "POLARITY FLIP!" : `+${scoreGain} MAG SWITCH`, item.x, item.y, "#e879f9");
                this.sound.playMagneticSwitch();
            } else if (item.type === COLLECTIBLE_TYPES.TIME_SWITCH) {
                this.timeWarpTimer = 3.5;
                this.addCallout("CHRONO SLOW-MO!", item.x, item.y, "#fde047");
                this.sound.playTone(540, 0.16, "sine", 0.14);
            }
        }

        for (let i = this.obstacles.length - 1; i >= 0; i--) {
            const obs = this.obstacles[i];
            obs.update(dt, worldMultiplier);

            // Floating metal blocks gently react toward nearby attraction zones and away from repulsion zones
            if (obs.type === "floating_metal") {
                for (const zone of this.obstacles) {
                    if (zone.type === "magnetic_zone") {
                        const dy = zone.y - obs.y;
                        const dx = zone.x - obs.x;
                        const dist = Math.hypot(dx, dy);
                        if (dist < (zone.fieldRadius || 175) && dist > 8) {
                            const sign = zone.polarity === "repel" ? -1 : 1;
                            obs.magOffsetY = Math.max(-42, Math.min(42, (obs.magOffsetY || 0) + Math.sign(dy) * sign * 38 * dt));
                        }
                    }
                }
            }

            // Space special EMP pulse also forces nearby Mechanical Doors open interactively
            if (motion.specialActive && obs.type === "mechanical_door" && typeof obs.forceOpen === "function") {
                if (Math.abs(obs.x - this.drone.x) < 220) {
                    obs.forceOpen(2.2);
                }
            }
            if (motion.specialActive && obs.type === "sky_boss" && typeof obs.stagger === "function" && obs.stunTimer <= 0) {
                obs.stagger(2.2);
                this.addCallout("SENTINEL STAGGERED!", obs.x, obs.y - 44, "#a5b4fc");
            }

            // Trigger industrial factory sound effects on visible door/steam transitions
            if (obs.x > 0 && obs.x < this.canvas.width && typeof obs.getPhase === "function") {
                const phase = obs.getPhase();
                if (obs.lastSoundPhase !== phase) {
                    if (obs.lastSoundPhase !== null) {
                        if (obs.type === "mechanical_door" && phase === "closed") {
                            this.sound.playDoorCycle(false);
                        } else if (obs.type === "mechanical_door" && phase === "open") {
                            this.sound.playDoorCycle(true);
                        } else if (obs.type === "steam_vent" && phase === "erupting") {
                            this.sound.playSteamHiss();
                        }
                    }
                    obs.lastSoundPhase = phase;
                }
            }

            if (obs.isOffscreen()) {
                this.obstacles.splice(i, 1);
            }
        }

        const obsEvents = this.collisionSystem.resolveObstacles(
            this.drone,
            this.obstacles,
            this.healthSystem,
            { shieldActive: motion.specialActive }
        );
        for (const ev of obsEvents) {
            if (ev.type === "gate_bonus") {
                this.score += ev.bonusScore;
                this.addCallout(`+${ev.bonusScore} GATE`, this.drone.x, this.drone.y - 26, "#a855f7");
            } else if (ev.type === "door_bonus") {
                this.score += ev.bonusScore;
                this.addCallout(`+${ev.bonusScore} DOOR TIMING`, this.drone.x, this.drone.y - 26, "#fb923c");
                this.sound.playMechanicalClank();
            } else if (ev.type === "mag_pathway_bonus") {
                this.score += ev.bonusScore;
                this.addCallout(`+${ev.bonusScore} MAG RAIL`, this.drone.x, this.drone.y - 26, "#34d399");
                this.sound.playTone(900, 0.1, "triangle", 0.12);
            } else if (ev.type === "escape_corridor_bonus") {
                this.score += ev.bonusScore;
                this.addCallout(`+${ev.bonusScore} ESCAPE PASS`, this.drone.x, this.drone.y - 26, "#fda4af");
                this.sound.playTone(940, 0.1, "triangle", 0.12);
            } else if (ev.type === "cyber_passage_bonus") {
                this.score += ev.bonusScore;
                this.addCallout(`+${ev.bonusScore} TUNNEL SYNC`, this.drone.x, this.drone.y - 26, "#22d3ee");
                this.sound.playTone(960, 0.1, "triangle", 0.12);
            } else if (ev.type === "fortress_gate_bonus") {
                this.score += ev.bonusScore;
                this.addCallout(`+${ev.bonusScore} CITADEL GATE`, this.drone.x, this.drone.y - 26, "#facc15");
                this.sound.playTone(980, 0.1, "triangle", 0.12);
            } else if (ev.type === "lightning_timing_bonus") {
                this.score += ev.bonusScore;
                this.addCallout(`+${ev.bonusScore} LIGHTNING TIMING`, this.drone.x, this.drone.y - 26, "#7dd3fc");
                this.sound.playTone(1020, 0.1, "triangle", 0.12);
            } else if (ev.type === "hidden_path_bonus") {
                this.score += ev.bonusScore;
                this.addCallout(ev.bonusScore >= 80 ? `+${ev.bonusScore} SECRET ROUTE!` : `+${ev.bonusScore} CRYSTAL PASS`, this.drone.x, this.drone.y - 26, "#e879f9");
                this.sound.playTone(1060, 0.12, "sine", 0.12);
            } else if (ev.type === "shield_deflect") {
                this.movement.specialActive = false;
                this.movement.specialTimer = 0;
                this.movement.specialCooldown = 1.4;
                this.score += ev.bonusScore || 75;
                this.addCallout(`SHIELD +${ev.bonusScore || 75}`, this.drone.x, this.drone.y - 28, "#c084fc");
                this.sound.playMechanicalClank();
            } else if (ev.type === "damage") {
                this.syncDroneToMovement();
                if (ev.batteryDrain > 0) {
                    this.batterySystem.drain(ev.batteryDrain);
                    this.battery = this.batterySystem.energy;
                    this.addCallout(`-${ev.damageResult.damage} HP / -${ev.batteryDrain}% BATT`, this.drone.x, this.drone.y - 24, "#fb7185");
                    this.sound.playElectricZap();
                } else {
                    this.addCallout(`-${ev.damageResult.damage} HULL`, this.drone.x, this.drone.y - 24, "#fb7185");
                    if (ev.obstacleType === "mechanical_door" || ev.obstacleType === "rotating_barrier") {
                        this.sound.playMechanicalClank();
                    } else {
                        this.sound.playHit();
                    }
                }
                if (ev.damageResult.fatal) {
                    this.triggerFatalSequence(`Collision with ${ev.obstacleType.replace("_", " ")} depleted hull integrity.`);
                    return;
                }
            }
        }

        for (let i = this.callouts.length - 1; i >= 0; i--) {
            const c = this.callouts[i];
            c.life += dt;
            c.y -= 32 * dt;
            if (c.life >= c.maxLife) {
                this.callouts.splice(i, 1);
            }
        }

        if (this.phantomPursuer.active) {
            this.phantomPursuer.update(dt, this.drone, this.obstacles, motion.specialActive);
            const strike = this.phantomPursuer.checkPlayerStrike(this.drone, this.healthSystem, this.batterySystem);
            if (strike.hit) {
                this.battery = this.batterySystem.energy;
                this.sound.playHit();
                this.addCallout(`-${strike.damageResult.damage} PHANTOM HIT!`, this.drone.x, this.drone.y - 28, "#fb7185");
                if (strike.damageResult.fatal) {
                    this.triggerFatalSequence("Intercepted by Phantom Pursuer drone.");
                    return;
                }
            }
        }

        if (this.healthSystem.isDamageAnimating()) {
            this.droneCharacter.setState(DRONE_STATES.DAMAGED);
        } else if (motion.specialActive) {
            this.droneCharacter.setState(DRONE_STATES.ACCELERATING);
        } else if (motion.controls.hasDirectionalInput || Math.hypot(this.drone.vx, this.drone.vy) > 55) {
            this.droneCharacter.setState(DRONE_STATES.FLYING);
        } else {
            this.droneCharacter.setState(DRONE_STATES.IDLE);
        }
        this.droneCharacter.update(dt, this.drone);

        this.updateHud();
    }

    completeRun(victory) {
        this.running = false;
        this.paused = false;
        this.damageSequenceTimer = 0;
        this.stopLoop();
        if (victory) {
            const timeBonus = Math.max(0, 500 - this.elapsedMs / 80);
            this.lastBatteryBonus = this.batterySystem.calculateVictoryBonus();
            this.score += timeBonus + this.lastBatteryBonus;
            this.sound.playVictory();
        } else {
            this.lastBatteryBonus = 0;
        }
        this.updateHud();
        this.callbacks.onGameOver?.({
            victory,
            ...this.getSnapshot()
        });
    }

    draw() {
        const ctx = this.ctx;
        ctx.save();

        if (this.damageSequenceTimer > 0 || this.healthSystem.isDamageAnimating()) {
            const intensity = this.damageSequenceTimer > 0 ? this.damageSequenceTimer * 8 : 3.5;
            ctx.translate((Math.random() - 0.5) * intensity, (Math.random() - 0.5) * intensity);
        }

        this.backgroundRenderer.drawBackdrop(ctx);
        this.mechanicsSystem.drawEffects(ctx);
        this.tutorialGuide.drawFlightPath(ctx, this.drone, this.collectibles, this.finishGate);

        if (this.finishGate) {
            this.finishGate.draw(ctx);
        }

        for (const item of this.collectibles) {
            item.draw(ctx);
        }

        if (this.activeChargingStation) {
            ctx.save();
            ctx.strokeStyle = "#34d399";
            ctx.shadowColor = "#34d399";
            ctx.shadowBlur = 14;
            ctx.lineWidth = 3;
            ctx.setLineDash([6, 4]);
            ctx.beginPath();
            ctx.moveTo(this.activeChargingStation.x, this.activeChargingStation.y);
            ctx.lineTo(this.drone.x, this.drone.y + this.droneCharacter.hoverY);
            ctx.stroke();
            ctx.restore();
        }

        for (const obs of this.obstacles) {
            obs.draw(ctx);
        }

        if (this.phantomPursuer.active) {
            this.phantomPursuer.draw(ctx, this.drone);
            const proxDist = Math.hypot(this.drone.x - this.phantomPursuer.x, this.drone.y - this.phantomPursuer.y);
            if (proxDist < 95 && this.phantomPursuer.stunTimer <= 0) {
                const warnAlpha = 0.22 + 0.22 * Math.sin(this.elapsedMs * 0.015);
                ctx.save();
                ctx.strokeStyle = `rgba(244, 63, 94, ${warnAlpha})`;
                ctx.lineWidth = 8;
                ctx.strokeRect(4, 4, this.canvas.width - 8, this.canvas.height - 8);
                ctx.restore();
            }
        }

        if (this.level?.timedEscape) {
            const remSec = Math.max(0, (this.timeLimitMs - this.elapsedMs) / 1000);
            ctx.save();
            ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
            ctx.strokeStyle = remSec <= 12 ? "#fb7185" : "#c084fc";
            ctx.lineWidth = 1.6;
            ctx.fillRect(this.canvas.width - 196, 14, 182, 26);
            ctx.strokeRect(this.canvas.width - 196, 14, 182, 26);
            ctx.fillStyle = remSec <= 12 ? "#fda4af" : "#e9d5ff";
            ctx.font = "700 11px 'Orbitron', 'Segoe UI', sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(`TIMED ESCAPE: ${remSec.toFixed(1)}S`, this.canvas.width - 105, 31);
            ctx.restore();
        }

        if (this.movement.specialActive && this.damageSequenceTimer <= 0) {
            ctx.save();
            ctx.strokeStyle = "rgba(192, 132, 252, 0.85)";
            ctx.fillStyle = "rgba(56, 189, 248, 0.12)";
            ctx.shadowColor = "#c084fc";
            ctx.shadowBlur = 18;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(this.drone.x, this.drone.y + this.droneCharacter.hoverY, 34, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }

        const invulnBlink = this.healthSystem.isInvulnerable() && Math.floor(this.healthSystem.elapsedClock * 16) % 2 === 0;
        if (invulnBlink) {
            ctx.globalAlpha = 0.52;
        }

        const shadowDist = Math.max(26, Math.min(72, (this.canvas.height - this.drone.y) * 0.25));
        this.droneCharacter.render(ctx, this.drone.x, this.drone.y, {
            shadowOffsetY: shadowDist,
            showShadow: true
        });

        // Dark-flight blackout or desert dust-storm reduced-visibility overlay
        this.backgroundRenderer.drawVisibilityOverlay(
            ctx,
            this.drone.x,
            this.drone.y + this.droneCharacter.hoverY,
            this.level.mechanics?.darkVisibility || 0,
            this.mechanicsSystem.currentDustLevel || 0
        );

        if (this.batterySystem.isDepleted() || this.batterySystem.isLow()) {
            const pulse = 0.35 + 0.35 * Math.sin(this.elapsedMs * 0.01);
            ctx.save();
            ctx.strokeStyle = this.batterySystem.isDepleted()
                ? `rgba(251, 113, 133, ${0.45 + pulse * 0.45})`
                : `rgba(245, 158, 11, ${0.3 + pulse * 0.35})`;
            ctx.lineWidth = 6;
            ctx.strokeRect(3, 3, this.canvas.width - 6, this.canvas.height - 6);
            ctx.restore();
        }

        ctx.globalAlpha = 1;
        for (const cf of this.finaleConfetti) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, 1 - cf.life / cf.maxLife);
            ctx.fillStyle = cf.color;
            ctx.fillRect(cf.x, cf.y, 5, 5);
            ctx.restore();
        }
        this.tutorialGuide.drawOverlay(ctx, this.ringsCollected, Boolean(this.finishGate));
        ctx.font = "700 13px 'Orbitron', 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        for (const c of this.callouts) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, 1 - c.life / c.maxLife);
            ctx.fillStyle = c.color;
            ctx.fillText(c.text, c.x, c.y);
            ctx.restore();
        }

        ctx.restore();
    }
}
