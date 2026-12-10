import { COLLECTIBLE_TYPES } from "./worldObjects.js";

/**
 * Renders beginner-friendly in-flight control prompts, guided easy flight paths,
 * and checkpoint celebration banners when configured on a level.
 */
export class TutorialGuideSystem {
    constructor(canvasWidth = 960, canvasHeight = 540) {
        this.width = canvasWidth;
        this.height = canvasHeight;
        this.steps = [];
        this.showFlightPath = false;
        this.time = 0;
        this.seenKeys = new Set();
        this.banner = null;
    }

    configure(level = {}) {
        this.steps = Array.isArray(level?.tutorialSteps) ? [...level.tutorialSteps] : [];
        this.steps.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        this.showFlightPath = Boolean(level?.showFlightPath);
        this.time = 0;
        this.seenKeys.clear();
        this.banner = null;
    }

    triggerCheckpointBanner(label) {
        this.banner = {
            title: "CHECKPOINT REACHED",
            subtitle: `${label} · Progress & Safety Reserves Saved`,
            life: 0,
            maxLife: 2.3
        };
    }

    update(dt, pressedKeys) {
        this.time += dt;
        if (pressedKeys) {
            for (const key of pressedKeys) {
                this.seenKeys.add(key);
            }
        }
        if (this.banner) {
            this.banner.life += dt;
            if (this.banner.life >= this.banner.maxLife) {
                this.banner = null;
            }
        }
    }

    getActiveStep(ringsCollected, finishGateActive = false) {
        if (finishGateActive) {
            return {
                id: "cross-finish",
                title: "Finish Line Open!",
                instruction: "All rings collected — fly through the checkered Finish Line gate ahead!",
                keysHint: "CROSS FINISH LINE"
            };
        }
        if (this.steps.length === 0) {
            return null;
        }
        let current = this.steps[0];
        for (const step of this.steps) {
            if (this.time >= (step.triggerTimeSec ?? 0) && ringsCollected >= (step.minRingsRequired ?? 0)) {
                current = step;
            }
        }
        return current;
    }

    drawFlightPath(ctx, drone, collectibles = [], finishGate = null) {
        if (!this.showFlightPath) {
            return;
        }

        const aheadNodes = finishGate
            ? [{ x: finishGate.x, y: drone.y, type: "finish" }]
            : collectibles
                .filter((c) => !c.collected && c.x >= drone.x - 10 && (
                    c.type === COLLECTIBLE_TYPES.ENERGY_RING ||
                    c.type === COLLECTIBLE_TYPES.BATTERY_PACK ||
                    c.type === COLLECTIBLE_TYPES.CHARGING_STATION
                ))
                .sort((a, b) => a.x - b.x)
                .slice(0, 4);

        if (aheadNodes.length === 0) {
            return;
        }

        const points = [{ x: drone.x + 24, y: drone.y }, ...aheadNodes.map((n) => ({ x: n.x, y: n.y }))];

        ctx.save();
        // Soft glowing sky path ribbon
        ctx.strokeStyle = finishGate ? "rgba(52, 211, 153, 0.55)" : "rgba(254, 240, 138, 0.48)";
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 10]);
        ctx.lineDashOffset = -(this.time * 52) % 20;
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length; i++) {
            const prev = points[i - 1];
            const curr = points[i];
            const midX = (prev.x + curr.x) * 0.5;
            ctx.quadraticCurveTo(midX, prev.y, curr.x, curr.y);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // Animated chevron guide markers on upcoming nodes
        const pulse = 0.65 + 0.35 * Math.sin(this.time * 5);
        for (const node of aheadNodes) {
            ctx.fillStyle = finishGate ? `rgba(110, 231, 183, ${pulse})` : `rgba(254, 240, 138, ${pulse * 0.85})`;
            ctx.beginPath();
            ctx.moveTo(node.x - 36, node.y - 5);
            ctx.lineTo(node.x - 28, node.y);
            ctx.lineTo(node.x - 36, node.y + 5);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    }

    drawOverlay(ctx, ringsCollected, finishGateActive = false) {
        const step = this.getActiveStep(ringsCollected, finishGateActive);
        if (step) {
            const boxW = 540;
            const boxH = 54;
            const boxX = (this.width - boxW) * 0.5;
            const boxY = 14;

            ctx.save();
            ctx.fillStyle = "rgba(8, 22, 46, 0.78)";
            ctx.strokeStyle = finishGateActive ? "rgba(52, 211, 153, 0.85)" : "rgba(56, 189, 248, 0.65)";
            ctx.lineWidth = 1.5;
            this.roundRect(ctx, boxX, boxY, boxW, boxH, 12);
            ctx.fill();
            ctx.stroke();

            // Left step badge & instruction copy
            ctx.textAlign = "left";
            ctx.font = "700 11px 'Orbitron', 'Segoe UI', sans-serif";
            ctx.fillStyle = finishGateActive ? "#6ee7b7" : "#7dd3fc";
            ctx.fillText(step.title.toUpperCase(), boxX + 14, boxY + 20);

            ctx.font = "500 13px 'Segoe UI', sans-serif";
            ctx.fillStyle = "#f8fafc";
            ctx.fillText(step.instruction, boxX + 14, boxY + 40);

            // Live control telemetry pills when introducing controls
            if (step.keysHint) {
                const pills = [
                    { label: "W", active: this.seenKeys.has("KeyW") || this.seenKeys.has("ArrowUp") },
                    { label: "S", active: this.seenKeys.has("KeyS") || this.seenKeys.has("ArrowDown") },
                    { label: "A", active: this.seenKeys.has("KeyA") || this.seenKeys.has("ArrowLeft") },
                    { label: "D", active: this.seenKeys.has("KeyD") || this.seenKeys.has("ArrowRight") },
                    { label: "SP", active: this.seenKeys.has("Space") }
                ];
                let px = boxX + boxW - 152;
                const py = boxY + 15;
                ctx.textAlign = "center";
                ctx.font = "700 10px 'Orbitron', 'Segoe UI', sans-serif";
                for (const pill of pills) {
                    ctx.fillStyle = pill.active ? "rgba(52, 211, 153, 0.9)" : "rgba(15, 23, 42, 0.85)";
                    ctx.strokeStyle = pill.active ? "#6ee7b7" : "rgba(125, 211, 252, 0.45)";
                    this.roundRect(ctx, px, py, 24, 22, 5);
                    ctx.fill();
                    ctx.stroke();
                    ctx.fillStyle = pill.active ? "#022c22" : "#e0f2fe";
                    ctx.fillText(pill.label, px + 12, py + 15);
                    px += 28;
                }
            }
            ctx.restore();
        }

        // Checkpoint reached announcement banner
        if (this.banner) {
            const progress = this.banner.life / this.banner.maxLife;
            const alpha = progress < 0.15 ? progress / 0.15 : progress > 0.78 ? (1 - progress) / 0.22 : 1;
            ctx.save();
            ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
            const bw = 340;
            const bh = 48;
            const bx = (this.width - bw) * 0.5;
            const by = 82;
            ctx.fillStyle = "rgba(6, 78, 59, 0.88)";
            ctx.strokeStyle = "#34d399";
            ctx.lineWidth = 2;
            this.roundRect(ctx, bx, by, bw, bh, 12);
            ctx.fill();
            ctx.stroke();

            ctx.textAlign = "center";
            ctx.font = "700 13px 'Orbitron', 'Segoe UI', sans-serif";
            ctx.fillStyle = "#a7f3d0";
            ctx.fillText(this.banner.title, this.width * 0.5, by + 20);

            ctx.font = "600 12px 'Segoe UI', sans-serif";
            ctx.fillStyle = "#ecfdf5";
            ctx.fillText(this.banner.subtitle, this.width * 0.5, by + 38);
            ctx.restore();
        }
    }

    roundRect(ctx, x, y, width, height, radius) {
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
    }
}
