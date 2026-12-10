/**
 * Reusable 2D Canvas drone character renderer & state-driven animator for Drone Dash.
 * Maintains one consistent VX-09 Phantom design across all 25 circuits/levels.
 */
export const DRONE_STATES = Object.freeze({
    IDLE: "idle",
    FLYING: "flying",
    ACCELERATING: "accelerating",
    DAMAGED: "damaged"
});

const ROTOR_OFFSETS = [
    { x: -24, y: -20, dir: 1, accent: "#38bdf8" },
    { x: 24, y: -20, dir: -1, accent: "#a855f7" },
    { x: -22, y: 20, dir: -1, accent: "#22d3ee" },
    { x: 22, y: 20, dir: 1, accent: "#38bdf8" }
];

export class DroneCharacter {
    constructor(options = {}) {
        this.scale = options.scale ?? 1.0;
        this.state = options.initialState ?? DRONE_STATES.IDLE;
        this.time = 0;

        this.rotation = 0;
        this.targetRotation = 0;
        this.rotorAngles = [0, 0.8, 1.6, 2.4];
        this.hoverY = 0;
        this.shakeX = 0;
        this.shakeY = 0;
        this.thrusterPulse = 0;
        this.ledPhase = 0;

        this.particles = [];
        this.particleTimer = 0;
    }

    setState(nextState) {
        if (Object.values(DRONE_STATES).includes(nextState)) {
            this.state = nextState;
        }
    }

    /**
     * Advances animation timers, smooth rotation, rotor speeds, and exhaust/damage particles.
     */
    update(dt, motion = {}) {
        const clampedDt = Math.min(0.05, Math.max(0.001, dt));
        this.time += clampedDt;

        const vx = motion.vx ?? 0;
        const vy = motion.vy ?? 0;
        const speedNorm = Math.min(1.5, Math.hypot(vx, vy) / 360);

        // Determine smooth target tilt from velocity & state
        let desiredTilt = (vy * 0.00115) + (vx * 0.00035);
        if (this.state === DRONE_STATES.IDLE) {
            desiredTilt = Math.sin(this.time * 1.8) * 0.045;
        } else if (this.state === DRONE_STATES.ACCELERATING) {
            desiredTilt += 0.14;
        } else if (this.state === DRONE_STATES.DAMAGED) {
            desiredTilt = Math.sin(this.time * 18) * 0.22 + 0.12;
        }

        this.targetRotation = Math.max(-0.55, Math.min(0.55, desiredTilt));
        const lerpFactor = 1 - Math.exp(-10 * clampedDt);
        this.rotation += (this.targetRotation - this.rotation) * lerpFactor;

        // Hover bobbing & damage jitter
        if (this.state === DRONE_STATES.IDLE) {
            this.hoverY = Math.sin(this.time * 2.8) * 4.5;
            this.shakeX = 0;
            this.shakeY = 0;
        } else if (this.state === DRONE_STATES.FLYING) {
            this.hoverY = Math.sin(this.time * 4.2) * 2.2;
            this.shakeX = 0;
            this.shakeY = 0;
        } else if (this.state === DRONE_STATES.ACCELERATING) {
            this.hoverY = Math.sin(this.time * 9.0) * 1.2;
            this.shakeX = (Math.random() - 0.5) * 1.4;
            this.shakeY = (Math.random() - 0.5) * 1.4;
        } else {
            this.hoverY = Math.sin(this.time * 6.5) * 3.0;
            this.shakeX = (Math.random() - 0.5) * 4.2;
            this.shakeY = (Math.random() - 0.5) * 4.2;
        }

        // Rotor angular velocities per state
        const baseSpin = this.state === DRONE_STATES.IDLE
            ? 14
            : this.state === DRONE_STATES.FLYING
                ? 24 + speedNorm * 8
                : this.state === DRONE_STATES.ACCELERATING
                    ? 38
                    : 8;

        for (let i = 0; i < 4; i++) {
            const rotorFactor = this.state === DRONE_STATES.DAMAGED && i === 1 ? 0.32 : 1.0;
            this.rotorAngles[i] = (this.rotorAngles[i] + baseSpin * rotorFactor * clampedDt * ROTOR_OFFSETS[i].dir) % (Math.PI * 2);
        }

        this.thrusterPulse = 0.78 + 0.22 * Math.sin(this.time * (this.state === DRONE_STATES.ACCELERATING ? 28 : 12));
        this.ledPhase = 0.5 + 0.5 * Math.sin(this.time * (this.state === DRONE_STATES.DAMAGED ? 18 : 5));

        this.updateParticles(clampedDt, motion.x ?? 0, motion.y ?? 0);
    }

    updateParticles(dt, worldX, worldY) {
        this.particleTimer -= dt;
        const emitInterval = this.state === DRONE_STATES.ACCELERATING
            ? 0.025
            : this.state === DRONE_STATES.DAMAGED
                ? 0.045
                : this.state === DRONE_STATES.FLYING
                    ? 0.08
                    : 999;

        if (this.particleTimer <= 0 && emitInterval < 1) {
            this.particleTimer = emitInterval;
            const cos = Math.cos(this.rotation);
            const sin = Math.sin(this.rotation);
            const tailX = worldX + (-26 * this.scale) * cos;
            const tailY = worldY + this.hoverY + (-26 * this.scale) * sin;

            if (this.state === DRONE_STATES.DAMAGED) {
                const isSpark = Math.random() > 0.45;
                this.particles.push({
                    x: worldX + (Math.random() - 0.5) * 20 * this.scale,
                    y: worldY + this.hoverY + (Math.random() - 0.5) * 14 * this.scale,
                    vx: (-45 - Math.random() * 60) * this.scale,
                    vy: (-25 + Math.random() * 50) * this.scale,
                    radius: (isSpark ? 2.4 : 5.5) * this.scale,
                    life: 0,
                    maxLife: isSpark ? 0.35 : 0.6,
                    color: isSpark ? "#fbbf24" : "#64748b",
                    glow: isSpark
                });
            } else {
                const isBoost = this.state === DRONE_STATES.ACCELERATING;
                this.particles.push({
                    x: tailX,
                    y: tailY + (Math.random() - 0.5) * 10 * this.scale,
                    vx: (isBoost ? -170 : -85) * this.scale,
                    vy: (Math.random() - 0.5) * 22 * this.scale,
                    radius: (isBoost ? 4.4 : 2.6) * this.scale,
                    life: 0,
                    maxLife: isBoost ? 0.34 : 0.24,
                    color: isBoost ? (Math.random() > 0.35 ? "#38bdf8" : "#c084fc") : "#22d3ee",
                    glow: true
                });
            }
            if (this.particles.length > 48) {
                this.particles.splice(0, this.particles.length - 48);
            }
        }

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.life += dt;
            if (p.life >= p.maxLife) {
                this.particles.splice(i, 1);
                continue;
            }
            p.x += p.vx * dt;
            p.y += p.vy * dt;
        }
    }

    /**
     * Renders realistic shadow, exhaust/damage particles, body, LEDs, and 4 rotors.
     */
    render(ctx, x, y, options = {}) {
        const shadowOffsetY = options.shadowOffsetY ?? 42 * this.scale;
        const showShadow = options.showShadow ?? true;

        this.renderParticles(ctx);

        if (showShadow) {
            this.renderShadow(ctx, x, y + shadowOffsetY);
        }

        ctx.save();
        ctx.translate(x + this.shakeX, y + this.hoverY + this.shakeY);
        ctx.rotate(this.rotation);
        ctx.scale(this.scale, this.scale);

        this.renderThrusters(ctx);
        this.renderArms(ctx);
        this.renderBody(ctx);
        this.renderLeds(ctx);
        this.renderRotors(ctx);

        ctx.restore();
    }

    renderParticles(ctx) {
        if (this.particles.length === 0) return;
        ctx.save();
        let glowing = false;
        for (const p of this.particles) {
            const alpha = Math.max(0, 1 - p.life / p.maxLife);
            ctx.globalAlpha = alpha;
            if (p.glow !== glowing) {
                glowing = p.glow;
                ctx.shadowColor = glowing ? p.color : "transparent";
                ctx.shadowBlur = glowing ? 10 : 0;
            } else if (glowing) {
                ctx.shadowColor = p.color;
            }
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    renderShadow(ctx, sx, sy) {
        const altitudeFactor = 1 - Math.min(0.18, Math.abs(this.hoverY) * 0.02);
        const radiusX = 30 * this.scale * altitudeFactor;
        const radiusY = 8.5 * this.scale * altitudeFactor;

        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(this.rotation * 0.25);

        const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, radiusX);
        grad.addColorStop(0, "rgba(2, 6, 23, 0.56)");
        grad.addColorStop(0.55, "rgba(14, 165, 233, 0.16)");
        grad.addColorStop(1, "rgba(2, 6, 23, 0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(0, 0, radiusX, radiusY, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    renderThrusters(ctx) {
        if (this.state === DRONE_STATES.DAMAGED) {
            return;
        }
        const plumeLength = this.state === DRONE_STATES.ACCELERATING
            ? 34 * this.thrusterPulse
            : this.state === DRONE_STATES.FLYING
                ? 20 * this.thrusterPulse
                : 11 * this.thrusterPulse;
        const plumeWidth = this.state === DRONE_STATES.ACCELERATING ? 7.5 : 4.5;

        for (const yOffset of [-7.5, 7.5]) {
            ctx.save();
            ctx.shadowColor = this.state === DRONE_STATES.ACCELERATING ? "#c084fc" : "#38bdf8";
            ctx.shadowBlur = 14;

            const grad = ctx.createLinearGradient(-16, yOffset, -16 - plumeLength, yOffset);
            grad.addColorStop(0, "#e0f2fe");
            grad.addColorStop(0.4, "#38bdf8");
            grad.addColorStop(1, this.state === DRONE_STATES.ACCELERATING ? "rgba(168, 85, 247, 0)" : "rgba(56, 189, 248, 0)");

            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(-15, yOffset - plumeWidth * 0.5);
            ctx.lineTo(-16 - plumeLength, yOffset);
            ctx.lineTo(-15, yOffset + plumeWidth * 0.5);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
    }

    renderArms(ctx) {
        ctx.lineCap = "round";
        for (const arm of ROTOR_OFFSETS) {
            ctx.strokeStyle = "#1e293b";
            ctx.lineWidth = 5.5;
            ctx.beginPath();
            ctx.moveTo(arm.x * 0.35, arm.y * 0.35);
            ctx.lineTo(arm.x, arm.y);
            ctx.stroke();

            ctx.strokeStyle = this.state === DRONE_STATES.DAMAGED ? "#fb7185" : arm.accent;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(arm.x * 0.4, arm.y * 0.4);
            ctx.lineTo(arm.x * 0.92, arm.y * 0.92);
            ctx.stroke();
        }
    }

    renderBody(ctx) {
        // Rear exhaust nozzles
        ctx.fillStyle = "#334155";
        ctx.fillRect(-19, -10, 6, 5);
        ctx.fillRect(-19, 5, 6, 5);

        // Main carbon-titanium fuselage
        const hullGrad = ctx.createLinearGradient(-20, -14, 24, 14);
        hullGrad.addColorStop(0, "#0f172a");
        hullGrad.addColorStop(0.55, "#1e293b");
        hullGrad.addColorStop(1, "#0b1328");

        ctx.fillStyle = hullGrad;
        ctx.strokeStyle = this.state === DRONE_STATES.DAMAGED ? "#fb7185" : "#38bdf8";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(25, 0);
        ctx.lineTo(10, -12);
        ctx.lineTo(-14, -10);
        ctx.lineTo(-18, 0);
        ctx.lineTo(-14, 10);
        ctx.lineTo(10, 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Inner armor plate
        ctx.fillStyle = "#172554";
        ctx.beginPath();
        ctx.moveTo(15, 0);
        ctx.lineTo(4, -7.5);
        ctx.lineTo(-9, -6);
        ctx.lineTo(-9, 6);
        ctx.lineTo(4, 7.5);
        ctx.closePath();
        ctx.fill();

        // Glowing sensor canopy visor
        const visorGrad = ctx.createLinearGradient(0, -6, 16, 6);
        if (this.state === DRONE_STATES.DAMAGED) {
            visorGrad.addColorStop(0, "#fecdd3");
            visorGrad.addColorStop(1, "#e11d48");
        } else {
            visorGrad.addColorStop(0, "#e0f2fe");
            visorGrad.addColorStop(0.55, "#22d3ee");
            visorGrad.addColorStop(1, "#0284c7");
        }

        ctx.save();
        ctx.shadowColor = this.state === DRONE_STATES.DAMAGED ? "#fb7185" : "#22d3ee";
        ctx.shadowBlur = 10;
        ctx.fillStyle = visorGrad;
        ctx.beginPath();
        ctx.ellipse(7, 0, 7.5, 4.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Visor specular highlight
        ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
        ctx.beginPath();
        ctx.ellipse(9, -1.6, 2.5, 1.1, -0.25, 0, Math.PI * 2);
        ctx.fill();
    }

    renderLeds(ctx) {
        const isDamaged = this.state === DRONE_STATES.DAMAGED;
        const isBoost = this.state === DRONE_STATES.ACCELERATING;
        const pulse = 0.45 + 0.55 * this.ledPhase;

        const ledColor = isDamaged
            ? (this.ledPhase > 0.5 ? "#fb7185" : "#f59e0b")
            : isBoost
                ? "#e879f9"
                : "#22d3ee";

        const wingLeds = [
            { x: 14, y: -9, r: 2.3 },
            { x: 14, y: 9, r: 2.3 },
            { x: -12, y: -7.5, r: 2.0 },
            { x: -12, y: 7.5, r: 2.0 }
        ];

        ctx.save();
        ctx.shadowColor = ledColor;
        ctx.shadowBlur = 12 * pulse;
        ctx.fillStyle = ledColor;
        for (const led of wingLeds) {
            ctx.beginPath();
            ctx.arc(led.x, led.y, led.r, 0, Math.PI * 2);
            ctx.fill();
        }

        // Front nose spotlight beam in flight / boost
        if (!isDamaged) {
            const beamGrad = ctx.createLinearGradient(25, 0, 56, 0);
            beamGrad.addColorStop(0, `rgba(103, 232, 249, ${0.42 * pulse})`);
            beamGrad.addColorStop(1, "rgba(103, 232, 249, 0)");
            ctx.shadowBlur = 0;
            ctx.fillStyle = beamGrad;
            ctx.beginPath();
            ctx.moveTo(25, -2.5);
            ctx.lineTo(56, -12);
            ctx.lineTo(56, 12);
            ctx.lineTo(25, 2.5);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    }

    renderRotors(ctx) {
        const blurAlpha = this.state === DRONE_STATES.ACCELERATING
            ? 0.34
            : this.state === DRONE_STATES.FLYING
                ? 0.24
                : 0.14;

        ROTOR_OFFSETS.forEach((rotor, idx) => {
            ctx.save();
            ctx.translate(rotor.x, rotor.y);

            // Rotor wash / guard ring
            ctx.strokeStyle = this.state === DRONE_STATES.DAMAGED ? "rgba(251, 113, 133, 0.45)" : "rgba(56, 189, 248, 0.42)";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
            ctx.stroke();

            // Motion blur disc
            ctx.fillStyle = `rgba(125, 211, 252, ${blurAlpha})`;
            ctx.beginPath();
            ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
            ctx.fill();

            // Spinning blades
            ctx.rotate(this.rotorAngles[idx]);
            ctx.fillStyle = "rgba(224, 242, 254, 0.9)";
            ctx.beginPath();
            ctx.ellipse(0, 0, 12, 2.1, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "rgba(56, 189, 248, 0.72)";
            ctx.beginPath();
            ctx.ellipse(0, 0, 2.1, 12, 0, 0, Math.PI * 2);
            ctx.fill();

            // Center motor cap
            ctx.fillStyle = "#0f172a";
            ctx.strokeStyle = rotor.accent;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(0, 0, 3.4, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.restore();
        });
    }
}
