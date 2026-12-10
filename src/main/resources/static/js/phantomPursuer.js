/**
 * Animated spectral Phantom Drone AI that stalks and chases the player drone in Phantom Chase.
 * Alternates between lock-on stalking, lunges, obstacle avoidance, and EMP/checkpoint recoil
 * so pursuit stays tense and fair without cheap instant-loss loops.
 */
export class PhantomPursuer {
    constructor(canvasWidth = 960, canvasHeight = 540) {
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.active = false;
        this.reset();
    }

    reset(enabled = false) {
        this.active = Boolean(enabled);
        this.x = 52;
        this.y = this.canvasHeight * 0.5;
        this.vx = 0;
        this.vy = 0;
        this.radius = 18;
        this.age = 0;
        this.rotation = 0;
        this.rotorAngle = 0;
        this.lockOnTimer = 1.35;
        this.stunTimer = 0;
        this.strikeCooldown = 0;
        this.mode = "stalk"; // "stalk" | "lunge" | "recoil"
        this.modeClock = 0;
        this.trail = [];
        this.trailTimer = 0;
    }

    /**
     * Pushes the phantom hunter backward temporarily (triggered by Space special EMP or Checkpoints).
     */
    repel(durationSec = 2.2) {
        if (!this.active) return;
        this.stunTimer = Math.max(this.stunTimer, durationSec);
        this.mode = "recoil";
        this.vx = -220;
    }

    update(dt, playerDrone, obstacles = [], playerSpecialActive = false) {
        if (!this.active || !playerDrone) return;

        const clampedDt = Math.min(0.05, Math.max(0.001, dt));
        this.age += clampedDt;
        this.rotorAngle = (this.rotorAngle + 28 * clampedDt) % (Math.PI * 2);

        if (this.lockOnTimer > 0) this.lockOnTimer = Math.max(0, this.lockOnTimer - clampedDt);
        if (this.stunTimer > 0) this.stunTimer = Math.max(0, this.stunTimer - clampedDt);
        if (this.strikeCooldown > 0) this.strikeCooldown = Math.max(0, this.strikeCooldown - clampedDt);

        if (playerSpecialActive && Math.hypot(playerDrone.x - this.x, playerDrone.y - this.y) < 165) {
            this.repel(1.8);
        }

        // Cycle between tense trailing stalk and lunging intercept waves
        if (this.stunTimer > 0 || this.strikeCooldown > 1.2) {
            this.mode = "recoil";
        } else if (this.lockOnTimer <= 0) {
            this.modeClock += clampedDt;
            const cycle = this.modeClock % 3.6;
            this.mode = cycle > 1.85 ? "lunge" : "stalk";
        } else {
            this.mode = "stalk";
        }

        // Target position: hovers aggressively behind drone in stalk mode, lunges toward player during lunge
        let targetX = this.mode === "recoil"
            ? Math.max(38, playerDrone.x - 165)
            : this.mode === "lunge"
                ? Math.max(58, playerDrone.x - 10)
                : Math.max(50, playerDrone.x - 76);

        let targetY = playerDrone.y + Math.sin(this.age * 2.9) * (this.mode === "lunge" ? 12 : 34);

        // Mild obstacle awareness: steer vertically away from nearby incoming hazards
        for (const obs of obstacles) {
            if (obs.isForceZone || !Number.isFinite(obs.x) || !Number.isFinite(obs.y)) continue;
            if (Math.abs(obs.x - this.x) < 120) {
                if (typeof obs.centerY === "number") {
                    targetY += (obs.centerY - targetY) * 0.45;
                } else {
                    const dyObs = this.y - obs.y;
                    if (Math.abs(dyObs) < 65) {
                        targetY += (dyObs >= 0 ? 1 : -1) * 45;
                    }
                }
            }
        }
        targetY = Math.max(36, Math.min(this.canvasHeight - 36, targetY));

        const accelX = this.mode === "recoil" ? 4.2 : this.mode === "lunge" ? 3.5 : 2.9;
        const accelY = this.mode === "recoil" ? 3.0 : this.mode === "lunge" ? 4.8 : 4.0;
        const desiredVx = (targetX - this.x) * accelX;
        const desiredVy = (targetY - this.y) * accelY;

        const maxSpeed = this.mode === "recoil" ? 240 : this.mode === "lunge" ? 285 : 235;
        const speedMag = Math.hypot(desiredVx, desiredVy);
        const clampedVx = speedMag > maxSpeed ? (desiredVx / speedMag) * maxSpeed : desiredVx;
        const clampedVy = speedMag > maxSpeed ? (desiredVy / speedMag) * maxSpeed : desiredVy;

        const smooth = 1 - Math.exp(-7 * clampedDt);
        this.vx += (clampedVx - this.vx) * smooth;
        this.vy += (clampedVy - this.vy) * smooth;

        this.x = Math.max(30, Math.min(this.canvasWidth - 40, this.x + this.vx * clampedDt));
        this.y = Math.max(30, Math.min(this.canvasHeight - 30, this.y + this.vy * clampedDt));
        this.rotation = Math.max(-0.45, Math.min(0.45, this.vy * 0.0014 + this.vx * 0.0004));

        // Capture translucent spectral afterimage trail
        this.trailTimer += clampedDt;
        if (this.trailTimer >= 0.045) {
            this.trailTimer = 0;
            this.trail.push({ x: this.x, y: this.y, rot: this.rotation, alpha: 0.55 });
            if (this.trail.length > 9) {
                this.trail.shift();
            }
        }
        for (const ghost of this.trail) {
            ghost.alpha *= Math.exp(-4.5 * clampedDt);
        }
    }

    /**
     * Checks contact with player drone; applies non-instant strike + stun recoil on hit.
     */
    checkPlayerStrike(playerDrone, healthSystem, batterySystem) {
        if (!this.active || !playerDrone || this.lockOnTimer > 0 || this.stunTimer > 0 || this.strikeCooldown > 0) {
            return { hit: false };
        }
        const dist = Math.hypot(playerDrone.x - this.x, playerDrone.y - this.y);
        if (dist > playerDrone.radius + this.radius - 3) {
            return { hit: false };
        }

        const damageResult = healthSystem.applyDamage(22, "phantom-strike", 1.25);
        if (batterySystem && typeof batterySystem.energy === "number") {
            batterySystem.energy = Math.max(0, batterySystem.energy - 8);
        }
        this.strikeCooldown = 2.6;
        this.stunTimer = 1.65;
        this.mode = "recoil";
        this.vx = -210;

        return {
            hit: true,
            damageResult,
            batteryDrain: 8
        };
    }

    draw(ctx, playerDrone = null) {
        if (!this.active) return;

        ctx.save();

        // Targeting laser lock beam when pursuing closely
        if (playerDrone && this.stunTimer <= 0) {
            const dist = Math.hypot(playerDrone.x - this.x, playerDrone.y - this.y);
            const isClose = dist < 130 || this.mode === "lunge";
            ctx.strokeStyle = isClose ? "rgba(244, 63, 94, 0.52)" : "rgba(168, 85, 247, 0.28)";
            ctx.lineWidth = isClose ? 2.2 : 1.4;
            ctx.setLineDash([6, 6]);
            ctx.lineDashOffset = -this.age * 70;
            ctx.beginPath();
            ctx.moveTo(this.x + 12, this.y);
            ctx.lineTo(playerDrone.x, playerDrone.y);
            ctx.stroke();
            ctx.setLineDash([]);
        }

        // Translucent spectral afterimage silhouettes
        for (const ghost of this.trail) {
            ctx.save();
            ctx.translate(ghost.x, ghost.y);
            ctx.rotate(ghost.rot);
            ctx.globalAlpha = Math.max(0, ghost.alpha * 0.5);
            ctx.fillStyle = this.mode === "recoil" ? "#6366f1" : "#e11d48";
            ctx.beginPath();
            ctx.moveTo(18, 0);
            ctx.lineTo(-10, -11);
            ctx.lineTo(-16, 0);
            ctx.lineTo(-10, 11);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }

        // Main spectral Hunter chassis
        ctx.translate(this.x, this.y + Math.sin(this.age * 5.2) * 2.5);
        ctx.rotate(this.rotation);
        const pulse = 0.65 + 0.35 * Math.sin(this.age * 10);
        const isStunned = this.stunTimer > 0;

        ctx.shadowColor = isStunned ? "#818cf8" : "#f43f5e";
        ctx.shadowBlur = 18 * pulse;

        // Spectral rotor arms & spinning energy discs
        for (const [rx, ry] of [[-18, -16], [16, -16], [-18, 16], [16, 16]]) {
            ctx.strokeStyle = "#311042";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(rx * 0.3, ry * 0.3);
            ctx.lineTo(rx, ry);
            ctx.stroke();

            ctx.strokeStyle = isStunned ? "rgba(129, 140, 248, 0.65)" : "rgba(244, 63, 94, 0.8)";
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.ellipse(rx, ry, 10, 3.2, this.rotorAngle, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Sleek obsidian-crimson hunter hull
        const hullGrad = ctx.createLinearGradient(-18, -12, 20, 12);
        hullGrad.addColorStop(0, "#1e1b4b");
        hullGrad.addColorStop(0.5, "#090518");
        hullGrad.addColorStop(1, isStunned ? "#4f46e5" : "#881337");
        ctx.fillStyle = hullGrad;
        ctx.strokeStyle = isStunned ? "#818cf8" : "#fb7185";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(22, 0);
        ctx.lineTo(4, -12);
        ctx.lineTo(-18, -9);
        ctx.lineTo(-12, 0);
        ctx.lineTo(-18, 9);
        ctx.lineTo(4, 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Twin glowing hunter visor optics
        ctx.fillStyle = isStunned ? "#a5b4fc" : "#fda4af";
        ctx.beginPath();
        ctx.arc(10, -3.5, 2.6, 0, Math.PI * 2);
        ctx.arc(10, 3.5, 2.6, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}
