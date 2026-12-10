/**
 * Frame-rate independent 2D drone movement & physics controller for Drone Dash.
 * Handles acceleration, exponential deceleration, gravity simulation, screen bounds,
 * configurable control bindings, and the Space-activated special ability.
 */

export const DEFAULT_CONTROL_SETTINGS = Object.freeze({
    bindings: {
        up: "KeyW",
        down: "KeyS",
        left: "KeyA",
        right: "KeyD",
        special: "Space"
    },
    allowUpDownArrows: true,
    allowLeftRightArrows: false,
    responsiveness: "balanced", // "precision" | "balanced" | "turbo"
    gravityMode: "standard"     // "standard" | "low" | "off"
});

const RESPONSIVENESS_PRESETS = Object.freeze({
    precision: { acceleration: 1100, drag: 5.2, maxSpeed: 360 },
    balanced: { acceleration: 1450, drag: 4.4, maxSpeed: 440 },
    turbo: { acceleration: 1850, drag: 3.8, maxSpeed: 540 }
});

const GRAVITY_PRESETS = Object.freeze({
    standard: 230,
    low: 115,
    off: 0
});

export class DroneMovementSystem {
    constructor(options = {}) {
        this.bounds = {
            width: options.width ?? 960,
            height: options.height ?? 540,
            marginX: options.marginX ?? 28,
            marginY: options.marginY ?? 28
        };
        this.enforceBoundaries = options.enforceBoundaries ?? true;
        this.externalBatteryManagement = options.externalBatteryManagement ?? false;
        this.batterySystem = options.batterySystem ?? null;

        this.fixedStep = 1 / 120; // 120 Hz deterministic simulation step
        this.accumulator = 0;

        this.levelModifiers = {
            externalForceX: 0,
            externalForceY: 0,
            gravityMultiplier: 1.0,
            airDragMultiplier: 1.0
        };

        this.settings = this.normalizeSettings(options.settings);
        this.reset();
    }

    setLevelModifiers(mods = {}) {
        this.levelModifiers = {
            externalForceX: Number(mods.externalForceX) || 0,
            externalForceY: Number(mods.externalForceY) || 0,
            gravityMultiplier: mods.gravityMultiplier !== undefined ? Number(mods.gravityMultiplier) : 1.0,
            airDragMultiplier: mods.airDragMultiplier !== undefined ? Number(mods.airDragMultiplier) : 1.0
        };
    }

    normalizeSettings(raw = {}) {
        const defaults = DEFAULT_CONTROL_SETTINGS;
        const bindings = { ...defaults.bindings, ...(raw.bindings || {}) };
        return {
            bindings,
            allowUpDownArrows: raw.allowUpDownArrows ?? defaults.allowUpDownArrows,
            allowLeftRightArrows: raw.allowLeftRightArrows ?? defaults.allowLeftRightArrows,
            responsiveness: RESPONSIVENESS_PRESETS[raw.responsiveness] ? raw.responsiveness : defaults.responsiveness,
            gravityMode: GRAVITY_PRESETS[raw.gravityMode] !== undefined ? raw.gravityMode : defaults.gravityMode
        };
    }

    updateSettings(nextSettings) {
        this.settings = this.normalizeSettings(nextSettings);
    }

    reset(x = 160, y = this.bounds.height / 2) {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.battery = 100;
        this.specialActive = false;
        this.specialTimer = 0;
        this.specialCooldown = 0;
        this.accumulator = 0;
    }

    /**
     * Resolves active movement & ability intent from pressed key codes and configurable bindings.
     */
    readControls(pressedKeys) {
        const b = this.settings.bindings;
        const up = pressedKeys.has(b.up) || (this.settings.allowUpDownArrows && pressedKeys.has("ArrowUp"));
        const down = pressedKeys.has(b.down) || (this.settings.allowUpDownArrows && pressedKeys.has("ArrowDown"));
        const left = pressedKeys.has(b.left) || (this.settings.allowLeftRightArrows && pressedKeys.has("ArrowLeft"));
        const right = pressedKeys.has(b.right) || (this.settings.allowLeftRightArrows && pressedKeys.has("ArrowRight"));
        const special = pressedKeys.has(b.special);

        let ix = (right ? 1 : 0) - (left ? 1 : 0);
        let iy = (down ? 1 : 0) - (up ? 1 : 0);
        if (ix !== 0 && iy !== 0) {
            const invLen = 1 / Math.SQRT2;
            ix *= invLen;
            iy *= invLen;
        }

        return { ix, iy, up, down, left, right, special, hasDirectionalInput: ix !== 0 || iy !== 0 };
    }

    /**
     * Advances drone physics using a fixed-timestep accumulator so motion is identical across frame rates.
     */
    step(frameDt, pressedKeys) {
        const clampedDt = Math.min(0.05, Math.max(0, frameDt));
        this.accumulator += clampedDt;

        let lastControls = this.readControls(pressedKeys);
        while (this.accumulator >= this.fixedStep) {
            lastControls = this.readControls(pressedKeys);
            this.integrateFixed(this.fixedStep, lastControls);
            this.accumulator -= this.fixedStep;
        }

        return {
            x: this.x,
            y: this.y,
            vx: this.vx,
            vy: this.vy,
            battery: this.battery,
            specialActive: this.specialActive,
            specialCooldown: this.specialCooldown,
            controls: lastControls
        };
    }

    integrateFixed(dt, controls) {
        const preset = RESPONSIVENESS_PRESETS[this.settings.responsiveness];
        const mods = this.levelModifiers;
        const gravity = GRAVITY_PRESETS[this.settings.gravityMode] * (mods.gravityMultiplier ?? 1.0);
        const drag = preset.drag * (mods.airDragMultiplier ?? 1.0);

        // Special ability activation (Turbo Surge + Energy Shield Pulse)
        if (this.specialCooldown > 0) {
            this.specialCooldown = Math.max(0, this.specialCooldown - dt);
        }

        const canActivate = this.externalBatteryManagement && this.batterySystem
            ? this.batterySystem.canActivateSpecial()
            : this.battery >= 18;

        if (controls.special && !this.specialActive && this.specialCooldown <= 0 && canActivate) {
            this.specialActive = true;
            this.specialTimer = 1.8;
            if (this.externalBatteryManagement && this.batterySystem) {
                this.batterySystem.activateSpecialCost();
            } else {
                this.battery = Math.max(0, this.battery - 18);
            }
        }

        if (this.specialActive) {
            this.specialTimer -= dt;
            if (!this.externalBatteryManagement && controls.special && this.battery > 0) {
                this.battery = Math.max(0, this.battery - 12 * dt);
            }
            if (this.externalBatteryManagement && this.batterySystem && this.batterySystem.isDepleted()) {
                this.specialTimer = 0;
            }
            if (this.specialTimer <= 0) {
                this.specialActive = false;
                this.specialTimer = 0;
                this.specialCooldown = 1.2;
            }
        } else if (!this.externalBatteryManagement) {
            this.battery = Math.min(100, this.battery + 14 * dt);
        }

        const isDepleted = this.externalBatteryManagement && this.batterySystem && this.batterySystem.isDepleted();
        const speedMultiplier = this.specialActive ? 1.45 : isDepleted ? 0.58 : 1.0;
        const accel = preset.acceleration * speedMultiplier;
        const maxSpeed = preset.maxSpeed * speedMultiplier;

        // Acceleration from directional thrust + downward gravity + level mechanics forces
        this.vx += (controls.ix * accel + (mods.externalForceX || 0)) * dt;
        this.vy += (controls.iy * accel + gravity + (mods.externalForceY || 0)) * dt;

        // Smooth frame-rate independent exponential deceleration (air drag)
        const damping = Math.exp(-drag * dt);
        this.vx *= damping;
        this.vy *= damping;

        // Clamp near-zero residual drift when idle with gravity off
        if (!controls.hasDirectionalInput && Math.abs(this.vx) < 0.5) {
            this.vx = 0;
        }

        // Clamp total velocity smoothly to maxSpeed
        const speed = Math.hypot(this.vx, this.vy);
        if (speed > maxSpeed) {
            const scale = maxSpeed / speed;
            this.vx *= scale;
            this.vy *= scale;
        }

        // Integrate position
        this.x += this.vx * dt;
        this.y += this.vy * dt;

        if (!this.enforceBoundaries) {
            return;
        }

        // Enforce screen boundaries and prevent sticky velocity accumulation against walls/floor
        const minX = this.bounds.marginX;
        const maxX = this.bounds.width - this.bounds.marginX;
        const minY = this.bounds.marginY;
        const maxY = this.bounds.height - this.bounds.marginY;

        if (this.x < minX) {
            this.x = minX;
            if (this.vx < 0) this.vx = 0;
        } else if (this.x > maxX) {
            this.x = maxX;
            if (this.vx > 0) this.vx = 0;
        }

        if (this.y < minY) {
            this.y = minY;
            if (this.vy < 0) this.vy = 0;
        } else if (this.y > maxY) {
            this.y = maxY;
            if (this.vy > 0) this.vy = 0;
        }
    }
}
