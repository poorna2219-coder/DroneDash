/**
 * Reusable obstacle, collectible, and configurable level-placement scheduler for Drone Dash.
 * Implements 4 animated obstacles and 4 animated collectibles with distinct rules.
 */

export const OBSTACLE_TYPES = Object.freeze({
    ROTATING_BARRIER: "rotating_barrier",
    MOVING_PLATFORM: "moving_platform",
    LASER_GATE: "laser_gate",
    ELECTRIC_OBSTACLE: "electric_obstacle",
    CLIFF_OBSTACLE: "cliff_obstacle",
    TRAFFIC_VEHICLE: "traffic_vehicle",
    BUILDING_PASSAGE: "building_passage",
    SAND_VORTEX: "sand_vortex",
    CACTUS_OBSTACLE: "cactus_obstacle",
    ICE_SPIKE: "ice_spike",
    ICE_PLATFORM: "ice_platform",
    FROZEN_TUNNEL: "frozen_tunnel",
    MOVING_BRANCH: "moving_branch",
    HANGING_VINE: "hanging_vine",
    JUNGLE_PATH: "jungle_path",
    MECHANICAL_DOOR: "mechanical_door",
    STEAM_VENT: "steam_vent",
    ASTEROID: "asteroid",
    FLOATING_DEBRIS: "floating_debris",
    MAGNETIC_ZONE: "magnetic_zone",
    FLOATING_METAL: "floating_metal",
    MAGNETIC_PATHWAY: "magnetic_pathway",
    ESCAPE_CORRIDOR: "escape_corridor",
    FALLING_ROCK: "falling_rock",
    LAVA_GEYSER: "lava_geyser",
    CYBER_PASSAGE: "cyber_passage",
    GRAVITY_ZONE: "gravity_zone",
    SECURITY_BARRIER: "security_barrier",
    MOVING_GATE: "moving_gate",
    TIMED_ELECTRIC_BARRIER: "timed_electric_barrier",
    DISAPPEARING_PLATFORM: "disappearing_platform",
    PHANTOM_OBSTACLE: "phantom_obstacle",
    SLOW_MOTION_ZONE: "slow_motion_zone",
    DRAGON_OBSTACLE: "dragon_obstacle",
    CRYSTAL_SPIRE: "crystal_spire",
    REFLECTIVE_BARRIER: "reflective_barrier",
    CRYSTAL_HIDDEN_PATH: "crystal_hidden_path",
    BLACK_HOLE_ZONE: "black_hole_zone",
    SKY_BOSS: "sky_boss"
});

export const COLLECTIBLE_TYPES = Object.freeze({
    ENERGY_RING: "energy_ring",
    COIN: "coin",
    BATTERY_PACK: "battery_pack",
    BONUS_COLLECTIBLE: "bonus_collectible",
    CHARGING_STATION: "charging_station",
    HIDDEN_ENERGY: "hidden_energy",
    DOOR_SWITCH: "door_switch",
    ENERGY_CRYSTAL: "energy_crystal",
    MAGNETIC_SWITCH: "magnetic_switch",
    MAGNETIC_ORB: "magnetic_orb",
    TIME_SWITCH: "time_switch",
    DRAGON_RELIC: "dragon_relic"
});

class BaseWorldObject {
    constructor(id, type, x, y, speed) {
        this.id = id;
        this.type = type;
        this.x = x;
        this.y = y;
        this.baseY = y;
        this.speed = speed;
        this.age = 0;
        this.hitResolved = false;
        this.collected = false;
    }

    isOffscreen() {
        return this.x < -140;
    }
}

/* ==================== OBSTACLES ==================== */

export class RotatingBarrier extends BaseWorldObject {
    constructor(id, x, y, spec) {
        super(id, OBSTACLE_TYPES.ROTATING_BARRIER, x, y, spec.speed || 225);
        this.length = spec.width || 120;
        this.thickness = spec.height || 12;
        this.angularSpeed = spec.angularSpeed ?? 2.0;
        this.angle = 0;
        this.damage = 32;
        this.batteryDrain = 0;
    }

    update(dt, worldMultiplier) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        this.angle = (this.angle + this.angularSpeed * dt) % (Math.PI * 2);
    }

    getEndpoints() {
        const half = this.length * 0.5;
        const dx = Math.cos(this.angle) * half;
        const dy = Math.sin(this.angle) * half;
        return {
            x1: this.x - dx,
            y1: this.y - dy,
            x2: this.x + dx,
            y2: this.y + dy,
            halfThickness: this.thickness * 0.5
        };
    }

    getCollisionDescriptors() {
        return [{ kind: "segment", ...this.getEndpoints() }];
    }

    draw(ctx) {
        const { x1, y1, x2, y2 } = this.getEndpoints();
        ctx.save();
        ctx.globalAlpha = this.hitResolved ? 0.42 : 1.0;

        // Rotating glowing barrier beam
        ctx.shadowColor = "#fb7185";
        ctx.shadowBlur = 14;
        ctx.strokeStyle = "#f43f5e";
        ctx.lineWidth = this.thickness;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        ctx.strokeStyle = "#ffe4e6";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        // Central hub & end caps
        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = "#fda4af";
        ctx.lineWidth = 2;
        for (const [px, py, r] of [[this.x, this.y, 10], [x1, y1, 5.5], [x2, y2, 5.5]]) {
            ctx.beginPath();
            ctx.arc(px, py, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }
        ctx.restore();
    }
}

export class MovingPlatform extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.MOVING_PLATFORM, x, y, spec.speed || 235);
        this.width = spec.width || 96;
        this.height = spec.height || 22;
        this.amplitude = spec.amplitude ?? 50;
        this.frequency = spec.frequency ?? 2.2;
        this.canvasHeight = canvasHeight;
        this.vy = 0;
        this.damage = 22;
        this.batteryDrain = 0;
    }

    update(dt, worldMultiplier) {
        const prevY = this.y;
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        const targetY = this.baseY + Math.sin(this.age * this.frequency) * this.amplitude;
        this.y = Math.max(36, Math.min(this.canvasHeight - this.height - 36, targetY));
        this.vy = dt > 0 ? (this.y - prevY) / dt : 0;
    }

    getCollisionDescriptors() {
        return [{
            kind: "rect",
            x: this.x - this.width * 0.5,
            y: this.y - this.height * 0.5,
            width: this.width,
            height: this.height
        }];
    }

    draw(ctx) {
        const left = this.x - this.width * 0.5;
        const top = this.y - this.height * 0.5;
        ctx.save();
        ctx.globalAlpha = this.hitResolved ? 0.48 : 1.0;

        // Vertical guide track
        ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
        ctx.setLineDash([4, 5]);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(this.x, Math.max(24, this.baseY - this.amplitude));
        ctx.lineTo(this.x, Math.min(this.canvasHeight - 24, this.baseY + this.amplitude));
        ctx.stroke();
        ctx.setLineDash([]);

        // Armored platform hull
        const grad = ctx.createLinearGradient(left, top, left, top + this.height);
        grad.addColorStop(0, "#334155");
        grad.addColorStop(1, "#0f172a");
        ctx.fillStyle = grad;
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 2;
        ctx.fillRect(left, top, this.width, this.height);
        ctx.strokeRect(left, top, this.width, this.height);

        // Animated hover chevrons / lights
        const pulse = 0.6 + 0.4 * Math.sin(this.age * 7);
        ctx.fillStyle = `rgba(245, 158, 11, ${pulse})`;
        for (let offset = -this.width * 0.3; offset <= this.width * 0.31; offset += this.width * 0.3) {
            ctx.beginPath();
            ctx.arc(this.x + offset, this.y, 3.2, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }
}

export class LaserGate extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.LASER_GATE, x, y, spec.speed || 225);
        this.gateWidth = spec.width || 26;
        this.gapHeight = spec.height || 195;
        this.cycleSec = spec.cycleSec || 2.5;
        this.activeRatio = spec.activeRatio || 0.5;
        this.canvasHeight = canvasHeight;
        this.damage = 38;
        this.batteryDrain = 0;
        this.bonusAwarded = false;
    }

    update(dt, worldMultiplier) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
    }

    getPhase() {
        const cyclePos = (this.age % this.cycleSec) / this.cycleSec;
        const activeStart = 1 - this.activeRatio;
        const warnStart = Math.max(0, activeStart - 0.18);
        if (cyclePos >= activeStart) return "active";
        if (cyclePos >= warnStart) return "charging";
        return "offline";
    }

    isBeamActive() {
        return this.getPhase() === "active";
    }

    getCollisionDescriptors() {
        const halfGap = this.gapHeight * 0.5;
        const topNodeY = Math.max(24, this.y - halfGap);
        const bottomNodeY = Math.min(this.canvasHeight - 24, this.y + halfGap);
        const descriptors = [
            { kind: "rect", x: this.x - 12, y: topNodeY - 12, width: 24, height: 24 },
            { kind: "rect", x: this.x - 12, y: bottomNodeY - 12, width: 24, height: 24 }
        ];
        if (this.isBeamActive()) {
            descriptors.push({
                kind: "segment",
                x1: this.x,
                y1: topNodeY,
                x2: this.x,
                y2: bottomNodeY,
                halfThickness: 6
            });
        }
        return descriptors;
    }

    draw(ctx) {
        const halfGap = this.gapHeight * 0.5;
        const topNodeY = Math.max(24, this.y - halfGap);
        const bottomNodeY = Math.min(this.canvasHeight - 24, this.y + halfGap);
        const phase = this.getPhase();

        ctx.save();
        if (phase === "active") {
            ctx.shadowColor = "#e879f9";
            ctx.shadowBlur = 18;
            ctx.strokeStyle = "#ec4899";
            ctx.lineWidth = 10;
            ctx.beginPath();
            ctx.moveTo(this.x, topNodeY);
            ctx.lineTo(this.x, bottomNodeY);
            ctx.stroke();

            ctx.strokeStyle = "#fdf4ff";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(this.x, topNodeY);
            ctx.lineTo(this.x, bottomNodeY);
            ctx.stroke();
        } else if (phase === "charging") {
            ctx.strokeStyle = "rgba(251, 191, 36, 0.75)";
            ctx.setLineDash([6, 6]);
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(this.x, topNodeY);
            ctx.lineTo(this.x, bottomNodeY);
            ctx.stroke();
            ctx.setLineDash([]);
        } else {
            ctx.strokeStyle = "rgba(56, 189, 248, 0.2)";
            ctx.setLineDash([3, 9]);
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(this.x, topNodeY);
            ctx.lineTo(this.x, bottomNodeY);
            ctx.stroke();
            ctx.setLineDash([]);
        }

        // Top & bottom emitter pylons
        for (const ny of [topNodeY, bottomNodeY]) {
            ctx.fillStyle = "#1e1b4b";
            ctx.strokeStyle = phase === "active" ? "#f472b6" : phase === "charging" ? "#fbbf24" : "#38bdf8";
            ctx.lineWidth = 2.5;
            ctx.fillRect(this.x - 11, ny - 11, 22, 22);
            ctx.strokeRect(this.x - 11, ny - 11, 22, 22);
        }
        ctx.restore();
    }
}

export class ElectricObstacle extends BaseWorldObject {
    constructor(id, x, y, spec) {
        super(id, OBSTACLE_TYPES.ELECTRIC_OBSTACLE, x, y, spec.speed || 245);
        this.span = spec.width || 105;
        this.amplitude = spec.amplitude ?? 22;
        this.frequency = spec.frequency ?? 2.4;
        this.tilt = spec.angularSpeed ?? 0.5;
        this.damage = 28;
        this.batteryDrain = 18;
    }

    update(dt, worldMultiplier = 1.0) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        this.y = this.baseY + Math.sin(this.age * this.frequency) * this.amplitude;
    }

    getEndpoints() {
        const half = this.span * 0.5;
        const dx = Math.cos(this.tilt) * half;
        const dy = Math.sin(this.tilt) * half;
        return {
            x1: this.x - dx,
            y1: this.y - dy,
            x2: this.x + dx,
            y2: this.y + dy,
            halfThickness: 9
        };
    }

    getCollisionDescriptors() {
        return [{ kind: "segment", ...this.getEndpoints() }];
    }

    draw(ctx) {
        const { x1, y1, x2, y2 } = this.getEndpoints();
        ctx.save();
        ctx.globalAlpha = this.hitResolved ? 0.45 : 1.0;

        // Animated procedural lightning arc between coils
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 16;
        ctx.strokeStyle = "#67e8f9";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        const steps = 6;
        for (let i = 1; i < steps; i++) {
            const t = i / steps;
            const px = x1 + (x2 - x1) * t + (Math.random() - 0.5) * 14;
            const py = y1 + (y2 - y1) * t + (Math.random() - 0.5) * 14;
            ctx.lineTo(px, py);
        }
        ctx.lineTo(x2, y2);
        ctx.stroke();

        // Tesla coil nodes
        for (const [cx, cy] of [[x1, y1], [x2, y2]]) {
            ctx.fillStyle = "#082f49";
            ctx.strokeStyle = "#22d3ee";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(cx, cy, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }
        ctx.restore();
    }
}

export class CliffObstacle extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.CLIFF_OBSTACLE, x, y, spec.speed || 235);
        this.anchor = spec.anchor || "canyon"; // "top" | "bottom" | "canyon"
        this.width = spec.width || 88;
        this.cliffHeight = spec.height || 152; // spire height for top/bottom, or narrow gap height for canyon
        this.canvasHeight = canvasHeight;
        this.damage = 30;
        this.batteryDrain = 0;
    }

    update(dt, worldMultiplier) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
    }

    getWallBounds() {
        const walls = [];
        const hitW = Math.max(36, this.width * 0.72);
        const left = this.x - hitW * 0.5;

        if (this.anchor === "top") {
            walls.push({ part: "top", x: left, y: 0, width: hitW, height: Math.max(50, this.cliffHeight) });
        } else if (this.anchor === "bottom") {
            const h = Math.max(50, this.cliffHeight);
            walls.push({ part: "bottom", x: left, y: this.canvasHeight - h, width: hitW, height: h });
        } else {
            const halfGap = Math.max(58, this.cliffHeight * 0.5);
            const topEdge = Math.max(38, this.y - halfGap);
            const bottomStart = Math.min(this.canvasHeight - 38, this.y + halfGap);
            walls.push({ part: "top", x: left, y: 0, width: hitW, height: topEdge });
            walls.push({ part: "bottom", x: left, y: bottomStart, width: hitW, height: this.canvasHeight - bottomStart });
        }
        return walls;
    }

    getCollisionDescriptors() {
        return this.getWallBounds().map((w) => ({
            kind: "rect",
            x: w.x,
            y: w.y,
            width: w.width,
            height: w.height
        }));
    }

    drawRockSpire(ctx, x, y, width, height, isTop) {
        const halfW = width * 0.5;
        const grad = ctx.createLinearGradient(x - halfW, y, x + halfW, y + height);
        grad.addColorStop(0, "#334155");
        grad.addColorStop(0.55, "#1e293b");
        grad.addColorStop(1, "#0f172a");

        ctx.fillStyle = grad;
        ctx.strokeStyle = "rgba(125, 211, 252, 0.55)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        if (isTop) {
            ctx.moveTo(x - halfW, 0);
            ctx.lineTo(x - halfW * 0.76, height * 0.58);
            ctx.lineTo(x - halfW * 0.34, height * 0.88);
            ctx.lineTo(x, height);
            ctx.lineTo(x + halfW * 0.38, height * 0.84);
            ctx.lineTo(x + halfW * 0.78, height * 0.52);
            ctx.lineTo(x + halfW, 0);
        } else {
            const bottom = this.canvasHeight;
            const tip = bottom - height;
            ctx.moveTo(x - halfW, bottom);
            ctx.lineTo(x - halfW * 0.78, bottom - height * 0.56);
            ctx.lineTo(x - halfW * 0.36, bottom - height * 0.86);
            ctx.lineTo(x, tip);
            ctx.lineTo(x + halfW * 0.36, bottom - height * 0.82);
            ctx.lineTo(x + halfW * 0.76, bottom - height * 0.54);
            ctx.lineTo(x + halfW, bottom);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Snow/ice ridge cap on rock ledges
        ctx.fillStyle = "rgba(224, 242, 254, 0.72)";
        ctx.beginPath();
        if (isTop) {
            ctx.moveTo(x - halfW * 0.34, height * 0.88);
            ctx.lineTo(x, height);
            ctx.lineTo(x + halfW * 0.38, height * 0.84);
            ctx.lineTo(x, height * 0.90);
        } else {
            const tip = this.canvasHeight - height;
            ctx.moveTo(x - halfW * 0.36, this.canvasHeight - height * 0.86);
            ctx.lineTo(x, tip);
            ctx.lineTo(x + halfW * 0.36, this.canvasHeight - height * 0.82);
            ctx.lineTo(x, tip + height * 0.12);
        }
        ctx.closePath();
        ctx.fill();

        // Corridor clearance warning beacon near cliff tip
        const tipY = isTop ? height - 10 : this.canvasHeight - height + 10;
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath();
        ctx.arc(x, tipY, 3.6, 0, Math.PI * 2);
        ctx.fill();
    }

    draw(ctx) {
        const walls = this.getWallBounds();
        ctx.save();
        ctx.globalAlpha = this.hitResolved ? 0.45 : 1.0;
        for (const w of walls) {
            this.drawRockSpire(ctx, this.x, w.y, this.width, w.height, w.part === "top");
        }
        ctx.restore();
    }
}

export class TrafficVehicle extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.TRAFFIC_VEHICLE, x, y, spec.speed || 320);
        this.width = spec.width || 76;
        this.height = spec.height || 26;
        this.amplitude = spec.amplitude ?? 14;
        this.frequency = spec.frequency ?? 2.4;
        this.canvasHeight = canvasHeight;
        this.damage = 30;
        this.batteryDrain = 0;
    }

    update(dt, worldMultiplier) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        const nextY = this.baseY + Math.sin(this.age * this.frequency) * this.amplitude;
        this.y = Math.max(40, Math.min(this.canvasHeight - 86, nextY));
    }

    getCollisionDescriptors() {
        return [{
            kind: "rect",
            x: this.x - this.width * 0.5,
            y: this.y - this.height * 0.5,
            width: this.width,
            height: this.height
        }];
    }

    draw(ctx) {
        const hw = this.width * 0.5;
        const hh = this.height * 0.5;
        const pulse = 0.6 + 0.4 * Math.sin(this.age * 14);
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.globalAlpha = this.hitResolved ? 0.45 : 1.0;

        // Twin thruster wake trail behind vehicle (right side since moving left)
        const wake = ctx.createLinearGradient(hw, 0, hw + 42, 0);
        wake.addColorStop(0, "rgba(34, 211, 238, 0.85)");
        wake.addColorStop(1, "rgba(34, 211, 238, 0)");
        ctx.fillStyle = wake;
        ctx.fillRect(hw - 2, -6, 42, 12);

        // Sleek cyberpunk hover-cruiser body
        const hull = ctx.createLinearGradient(-hw, -hh, hw, hh);
        hull.addColorStop(0, "#1e1b4b");
        hull.addColorStop(0.5, "#312e81");
        hull.addColorStop(1, "#0f172a");
        ctx.fillStyle = hull;
        ctx.strokeStyle = "#e879f9";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-hw, 2);
        ctx.lineTo(-hw * 0.65, -hh);
        ctx.lineTo(hw * 0.72, -hh);
        ctx.lineTo(hw, 0);
        ctx.lineTo(hw * 0.8, hh);
        ctx.lineTo(-hw * 0.82, hh);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Tinted glowing cockpit canopy
        ctx.fillStyle = "rgba(56, 189, 248, 0.72)";
        ctx.beginPath();
        ctx.moveTo(-hw * 0.38, -hh + 3);
        ctx.lineTo(hw * 0.25, -hh + 3);
        ctx.lineTo(hw * 0.14, 0);
        ctx.lineTo(-hw * 0.5, 0);
        ctx.closePath();
        ctx.fill();

        // Bright red/magenta oncoming headlight & hazard strobe
        ctx.shadowColor = "#fb7185";
        ctx.shadowBlur = 14;
        ctx.fillStyle = "#ffe4e6";
        ctx.beginPath();
        ctx.arc(-hw + 3, 2, 4.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(244, 63, 94, ${pulse})`;
        ctx.beginPath();
        ctx.arc(0, -hh - 3, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

export class BuildingPassage extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.BUILDING_PASSAGE, x, y, spec.speed || 250);
        this.width = spec.width || 96;
        this.gapHeight = spec.height || 142;
        this.canvasHeight = canvasHeight;
        this.damage = 32;
        this.batteryDrain = 0;
    }

    update(dt, worldMultiplier) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
    }

    getWallBounds() {
        const halfGap = Math.max(58, this.gapHeight * 0.5);
        const topEdge = Math.max(42, this.y - halfGap);
        const bottomStart = Math.min(this.canvasHeight - 42, this.y + halfGap);
        const left = this.x - this.width * 0.5;
        return [
            { part: "top", x: left, y: 0, width: this.width, height: topEdge },
            { part: "bottom", x: left, y: bottomStart, width: this.width, height: this.canvasHeight - bottomStart }
        ];
    }

    getCollisionDescriptors() {
        return this.getWallBounds().map((w) => ({
            kind: "rect",
            x: w.x,
            y: w.y,
            width: w.width,
            height: w.height
        }));
    }

    drawTowerSegment(ctx, w) {
        const grad = ctx.createLinearGradient(w.x, w.y, w.x + w.width, w.y + w.height);
        grad.addColorStop(0, "#1e1b4b");
        grad.addColorStop(1, "#090418");
        ctx.fillStyle = grad;
        ctx.fillRect(w.x, w.y, w.width, w.height);

        // Glowing cyberpunk edge frames
        ctx.strokeStyle = "#22d3ee";
        ctx.lineWidth = 2;
        ctx.strokeRect(w.x, w.y, w.width, w.height);

        // Illuminated window grid inside tower structure
        ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
        for (let wy = w.y + 12; wy < w.y + w.height - 18; wy += 18) {
            for (let wx = w.x + 12; wx < w.x + w.width - 16; wx += 22) {
                const alt = ((wx + wy) % 3 === 0);
                ctx.fillStyle = alt ? "rgba(232, 121, 249, 0.42)" : "rgba(56, 189, 248, 0.36)";
                ctx.fillRect(wx, wy, 12, 8);
            }
        }

        // Passage lip neon clearance beam bordering the narrow fly-through corridor
        const lipY = w.part === "top" ? w.height - 5 : w.y;
        ctx.fillStyle = "#e879f9";
        ctx.shadowColor = "#e879f9";
        ctx.shadowBlur = 12;
        ctx.fillRect(w.x - 2, lipY, w.width + 4, 5);
        ctx.shadowBlur = 0;
    }

    draw(ctx) {
        const walls = this.getWallBounds();
        ctx.save();
        ctx.globalAlpha = this.hitResolved ? 0.45 : 1.0;
        for (const w of walls) {
            this.drawTowerSegment(ctx, w);
        }
        ctx.restore();
    }
}

/* ==================== COLLECTIBLES ==================== */

export class EnergyRing extends BaseWorldObject {
    constructor(id, x, y, spec, accentColor = "#38bdf8") {
        super(id, COLLECTIBLE_TYPES.ENERGY_RING, x, y, spec.speed || 220);
        this.radius = spec.radius || 22;
        this.accentColor = accentColor;
        this.amplitude = spec.amplitude ?? 0;
        this.frequency = spec.frequency ?? 2.4;
        this.scoreValue = 150;
        this.batteryGain = 15;
        this.healthGain = 0;
        this.ringValue = 1;
        this.cooldownReduceSec = 0;
    }

    update(dt, worldMultiplier) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        if (this.amplitude > 0) {
            this.y = this.baseY + Math.sin(this.age * this.frequency) * this.amplitude;
        }
    }

    draw(ctx) {
        const pulseScale = 1 + Math.sin(this.age * 5) * 0.06;
        const r = this.radius * pulseScale;
        ctx.save();
        ctx.shadowColor = this.accentColor;
        ctx.shadowBlur = 14;
        ctx.strokeStyle = this.accentColor;
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.arc(this.x, this.y, r, 0, Math.PI * 2);
        ctx.stroke();

        // Orbiting spark
        const ox = this.x + Math.cos(this.age * 4) * r;
        const oy = this.y + Math.sin(this.age * 4) * r;
        ctx.fillStyle = "#e0f2fe";
        ctx.beginPath();
        ctx.arc(ox, oy, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

export class Coin extends BaseWorldObject {
    constructor(id, x, y, spec) {
        super(id, COLLECTIBLE_TYPES.COIN, x, y, spec.speed || 220);
        this.radius = spec.radius || 13;
        this.scoreValue = 50;
        this.batteryGain = 0;
        this.healthGain = 0;
        this.ringValue = 0;
        this.cooldownReduceSec = 0;
    }

    update(dt, worldMultiplier) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        this.y = this.baseY + Math.sin(this.age * 3.5) * 7;
    }

    draw(ctx) {
        const spinWidth = Math.max(0.25, Math.abs(Math.cos(this.age * 4.5)));
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.scale(spinWidth, 1);
        ctx.shadowColor = "#fbbf24";
        ctx.shadowBlur = 12;
        ctx.fillStyle = "#f59e0b";
        ctx.strokeStyle = "#fef3c7";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#fef3c7";
        ctx.fillRect(-2, -this.radius * 0.45, 4, this.radius * 0.9);
        ctx.restore();
    }
}

export class BatteryPack extends BaseWorldObject {
    constructor(id, x, y, spec) {
        super(id, COLLECTIBLE_TYPES.BATTERY_PACK, x, y, spec.speed || 215);
        this.radius = spec.radius || 16;
        this.scoreValue = 40;
        this.batteryGain = 35;
        this.healthGain = 0;
        this.ringValue = 0;
        this.cooldownReduceSec = 0.8;
    }

    update(dt, worldMultiplier) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        this.y = this.baseY + Math.sin(this.age * 4) * 9;
    }

    draw(ctx) {
        const glow = 0.75 + 0.25 * Math.sin(this.age * 8);
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.shadowColor = "#22d3ee";
        ctx.shadowBlur = 14 * glow;

        ctx.fillStyle = "#082f49";
        ctx.strokeStyle = "#22d3ee";
        ctx.lineWidth = 2.2;
        ctx.fillRect(-11, -13, 22, 26);
        ctx.strokeRect(-11, -13, 22, 26);

        // Terminal cap
        ctx.fillStyle = "#67e8f9";
        ctx.fillRect(-5, -17, 10, 4);

        // Animated charge cells
        ctx.fillStyle = "#34d399";
        ctx.fillRect(-7, 3, 14, 5);
        ctx.fillRect(-7, -4, 14, 5);
        if (glow > 0.72) {
            ctx.fillRect(-7, -10, 14, 4);
        }
        ctx.restore();
    }
}

export class BonusCollectible extends BaseWorldObject {
    constructor(id, x, y, spec) {
        super(id, COLLECTIBLE_TYPES.BONUS_COLLECTIBLE, x, y, spec.speed || 230);
        this.radius = spec.radius || 17;
        this.scoreValue = 300;
        this.batteryGain = 20;
        this.healthGain = 20;
        this.ringValue = 0;
        this.cooldownReduceSec = 0;
    }

    update(dt, worldMultiplier) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        this.y = this.baseY + Math.sin(this.age * 4.5) * 12;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.age * 2.2);
        ctx.shadowColor = "#c084fc";
        ctx.shadowBlur = 18;

        const grad = ctx.createLinearGradient(-15, -15, 15, 15);
        grad.addColorStop(0, "#f472b6");
        grad.addColorStop(0.5, "#a855f7");
        grad.addColorStop(1, "#38bdf8");

        ctx.fillStyle = grad;
        ctx.strokeStyle = "#fdf4ff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
            const angle = (i * Math.PI) / 4;
            const r = i % 2 === 0 ? this.radius : this.radius * 0.48;
            const px = Math.cos(angle) * r;
            const py = Math.sin(angle) * r;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }
}

export class ChargingStation extends BaseWorldObject {
    constructor(id, x, y, spec) {
        super(id, COLLECTIBLE_TYPES.CHARGING_STATION, x, y, spec.speed || 205);
        this.radius = spec.radius || 46;
        this.chargeRatePerSec = 42;
        this.dockBonusEnergy = 10;
        this.dockScore = 30;
        this.isStation = true;
        this.dockedAwarded = false;
        this.activeCharging = false;
    }

    update(dt, worldMultiplier) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        this.activeCharging = false;
    }

    draw(ctx) {
        const pulse = 0.65 + 0.35 * Math.sin(this.age * 6);
        ctx.save();
        ctx.translate(this.x, this.y);

        // Induction charging field aura
        const auraGrad = ctx.createRadialGradient(0, 0, 8, 0, 0, this.radius);
        auraGrad.addColorStop(0, `rgba(52, 211, 153, ${this.activeCharging ? 0.42 : 0.24})`);
        auraGrad.addColorStop(0.7, `rgba(34, 211, 238, ${0.14 * pulse})`);
        auraGrad.addColorStop(1, "rgba(34, 211, 238, 0)");
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();

        // Rotating dashed field perimeter
        ctx.save();
        ctx.rotate(this.age * 1.4);
        ctx.strokeStyle = this.activeCharging ? "#34d399" : "rgba(52, 211, 153, 0.72)";
        ctx.setLineDash([8, 6]);
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius - 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Dock base pad
        ctx.fillStyle = "#064e3b";
        ctx.strokeStyle = "#34d399";
        ctx.lineWidth = 2.5;
        ctx.fillRect(-18, 12, 36, 10);
        ctx.strokeRect(-18, 12, 36, 10);

        // Rising energy bolt icon
        ctx.fillStyle = "#a7f3d0";
        ctx.beginPath();
        ctx.moveTo(2, -13);
        ctx.lineTo(-7, 1);
        ctx.lineTo(-1, 1);
        ctx.lineTo(-3, 11);
        ctx.lineTo(7, -3);
        ctx.lineTo(1, -3);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    }
}

export class SandVortexObstacle extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.SAND_VORTEX, x, y, spec.speed || 285);
        this.width = spec.width || 66;
        this.height = spec.height || 162;
        this.amplitude = spec.amplitude ?? 42;
        this.frequency = spec.frequency ?? 2.3;
        this.canvasHeight = canvasHeight;
        this.damage = 28;
        this.batteryDrain = 8;
    }

    update(dt, worldMultiplier) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        const nextY = this.baseY + Math.sin(this.age * this.frequency) * this.amplitude;
        this.y = Math.max(this.height * 0.5 + 24, Math.min(this.canvasHeight - this.height * 0.5 - 24, nextY));
    }

    getCollisionDescriptors() {
        const hitW = this.width * 0.68;
        const hitH = this.height * 0.88;
        return [{
            kind: "rect",
            x: this.x - hitW * 0.5,
            y: this.y - hitH * 0.5,
            width: hitW,
            height: hitH
        }];
    }

    draw(ctx) {
        const top = this.y - this.height * 0.5;
        const rings = 9;
        ctx.save();
        ctx.globalAlpha = this.hitResolved ? 0.42 : 1.0;

        for (let r = 0; r < rings; r++) {
            const t = r / (rings - 1);
            const ry = top + t * this.height;
            const ringR = this.width * (0.58 - t * 0.34);
            const swayX = Math.sin(this.age * 9 + r * 0.9) * (6 + (1 - t) * 5);

            ctx.strokeStyle = r % 2 === 0 ? "rgba(251, 191, 36, 0.82)" : "rgba(217, 119, 6, 0.72)";
            ctx.lineWidth = 4 - t * 1.4;
            ctx.beginPath();
            ctx.ellipse(this.x + swayX, ry, ringR, 6.5, 0, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.restore();
    }
}

export class CactusObstacle extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.CACTUS_OBSTACLE, x, y, spec.speed || 256);
        this.width = spec.width || 56;
        this.cactusHeight = spec.height || 195;
        this.canvasHeight = canvasHeight;
        this.damage = 28;
        this.batteryDrain = 0;
    }

    update(dt, worldMultiplier) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
    }

    getCollisionDescriptors() {
        const trunkW = Math.max(24, this.width * 0.52);
        return [{
            kind: "rect",
            x: this.x - trunkW * 0.5,
            y: this.canvasHeight - this.cactusHeight,
            width: trunkW,
            height: this.cactusHeight
        }];
    }

    draw(ctx) {
        const top = this.canvasHeight - this.cactusHeight;
        const trunkW = 24;
        ctx.save();
        ctx.globalAlpha = this.hitResolved ? 0.45 : 1.0;

        // Saguaro cactus body
        const grad = ctx.createLinearGradient(this.x - 14, top, this.x + 14, this.canvasHeight);
        grad.addColorStop(0, "#22c55e");
        grad.addColorStop(0.55, "#15803d");
        grad.addColorStop(1, "#14532d");
        ctx.fillStyle = grad;
        ctx.strokeStyle = "#86efac";
        ctx.lineWidth = 1.6;

        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(this.x - trunkW * 0.5, top, trunkW, this.cactusHeight + 6, 11) : ctx.rect(this.x - trunkW * 0.5, top, trunkW, this.cactusHeight + 6);
        ctx.fill();
        ctx.stroke();

        // Left & right saguaro arms
        ctx.fillStyle = "#166534";
        ctx.fillRect(this.x - trunkW * 0.5 - 16, top + 44, 16, 12);
        ctx.fillRect(this.x - trunkW * 0.5 - 16, top + 16, 11, 34);

        ctx.fillRect(this.x + trunkW * 0.5, top + 66, 16, 12);
        ctx.fillRect(this.x + trunkW * 0.5 + 5, top + 34, 11, 38);

        // Desert spine glints along trunk
        ctx.strokeStyle = "#fef3c7";
        ctx.lineWidth = 1.2;
        for (let sy = top + 16; sy < this.canvasHeight - 16; sy += 22) {
            ctx.beginPath();
            ctx.moveTo(this.x - trunkW * 0.5, sy);
            ctx.lineTo(this.x - trunkW * 0.5 - 4, sy - 2);
            ctx.moveTo(this.x + trunkW * 0.5, sy + 8);
            ctx.lineTo(this.x + trunkW * 0.5 + 4, sy + 6);
            ctx.stroke();
        }
        ctx.restore();
    }
}

export class HiddenEnergyCollectible extends BaseWorldObject {
    constructor(id, x, y, spec) {
        super(id, COLLECTIBLE_TYPES.HIDDEN_ENERGY, x, y, spec.speed || 252);
        this.radius = spec.radius || 17;
        this.amplitude = spec.amplitude ?? 12;
        this.frequency = spec.frequency ?? 2.8;
        this.scoreValue = 225;
        this.batteryGain = 25;
        this.healthGain = 0;
        this.ringValue = 0;
        this.cooldownReduceSec = 0.6;
        this.revealed = false;
        this.revealFactor = 0.22;
    }

    update(dt, worldMultiplier, drone = null, specialActive = false) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        this.y = this.baseY + Math.sin(this.age * this.frequency) * this.amplitude;

        if (drone) {
            const dist = Math.hypot(drone.x - this.x, drone.y - this.y);
            const detectRange = specialActive ? 320 : 185;
            if (dist <= detectRange) {
                this.revealed = true;
            }
        }
        const target = this.revealed ? 1.0 : (0.16 + 0.14 * Math.abs(Math.sin(this.age * 5.2)));
        this.revealFactor += (target - this.revealFactor) * Math.min(1, dt * 8);
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.globalAlpha = this.revealFactor;

        if (this.revealed) {
            ctx.shadowColor = "#34d399";
            ctx.shadowBlur = 18;
        }

        // Mirage shimmer halo + hidden crystal core
        ctx.strokeStyle = this.revealed ? "#6ee7b7" : "rgba(253, 230, 138, 0.7)";
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius + 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.rotate(this.age * 2.4);
        ctx.fillStyle = this.revealed ? "#10b981" : "#f59e0b";
        ctx.beginPath();
        ctx.moveTo(0, -this.radius * 0.85);
        ctx.lineTo(this.radius * 0.7, 0);
        ctx.lineTo(0, this.radius * 0.85);
        ctx.lineTo(-this.radius * 0.7, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }
}

export class IceSpikeObstacle extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.ICE_SPIKE, x, y, spec.speed || 260);
        this.anchor = spec.anchor || "top"; // "top" | "bottom"
        this.width = spec.width || 58;
        this.spikeHeight = spec.height || 185;
        this.canvasHeight = canvasHeight;
        this.damage = 30;
        this.batteryDrain = 0;
    }

    update(dt, worldMultiplier) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
    }

    getCollisionDescriptors() {
        const hitW = Math.max(24, this.width * 0.54);
        const y = this.anchor === "top" ? 0 : this.canvasHeight - this.spikeHeight;
        return [{
            kind: "rect",
            x: this.x - hitW * 0.5,
            y,
            width: hitW,
            height: this.spikeHeight
        }];
    }

    draw(ctx) {
        const halfW = this.width * 0.5;
        const isTop = this.anchor === "top";
        const baseY = isTop ? 0 : this.canvasHeight;
        const tipY = isTop ? this.spikeHeight : this.canvasHeight - this.spikeHeight;

        ctx.save();
        ctx.globalAlpha = this.hitResolved ? 0.45 : 1.0;

        const grad = ctx.createLinearGradient(this.x - halfW, baseY, this.x + halfW, tipY);
        grad.addColorStop(0, "#0284c7");
        grad.addColorStop(0.55, "#7dd3fc");
        grad.addColorStop(1, "#f0f9ff");

        ctx.fillStyle = grad;
        ctx.strokeStyle = "#e0f2fe";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.x - halfW, baseY);
        ctx.lineTo(this.x - halfW * 0.35, baseY + (tipY - baseY) * 0.55);
        ctx.lineTo(this.x - halfW * 0.55, baseY + (tipY - baseY) * 0.72);
        ctx.lineTo(this.x, tipY);
        ctx.lineTo(this.x + halfW * 0.42, baseY + (tipY - baseY) * 0.65);
        ctx.lineTo(this.x + halfW, baseY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }
}

export class IcePlatform extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.ICE_PLATFORM, x, y, spec.speed || 262);
        this.width = spec.width || 116;
        this.height = spec.height || 24;
        this.amplitude = spec.amplitude ?? 0;
        this.frequency = spec.frequency ?? 2.0;
        this.canvasHeight = canvasHeight;
        this.damage = 24;
        this.batteryDrain = 0;
    }

    update(dt, worldMultiplier) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        if (this.amplitude > 0) {
            const targetY = this.baseY + Math.sin(this.age * this.frequency) * this.amplitude;
            this.y = Math.max(40, Math.min(this.canvasHeight - this.height - 40, targetY));
        }
    }

    getCollisionDescriptors() {
        return [{
            kind: "rect",
            x: this.x - this.width * 0.5,
            y: this.y - this.height * 0.5,
            width: this.width,
            height: this.height
        }];
    }

    draw(ctx) {
        const left = this.x - this.width * 0.5;
        const top = this.y - this.height * 0.5;
        ctx.save();
        ctx.globalAlpha = this.hitResolved ? 0.48 : 1.0;

        // Crystalline glacial ice block
        const iceGrad = ctx.createLinearGradient(left, top, left, top + this.height);
        iceGrad.addColorStop(0, "#bae6fd");
        iceGrad.addColorStop(0.45, "#38bdf8");
        iceGrad.addColorStop(1, "#0369a1");
        ctx.fillStyle = iceGrad;
        ctx.strokeStyle = "#e0f2fe";
        ctx.lineWidth = 2;
        ctx.fillRect(left, top, this.width, this.height);
        ctx.strokeRect(left, top, this.width, this.height);

        // Fluffy white snow cap on top edge
        ctx.fillStyle = "#f8fafc";
        ctx.beginPath();
        ctx.moveTo(left - 2, top + 6);
        ctx.lineTo(left - 2, top - 4);
        ctx.lineTo(left + this.width + 2, top - 4);
        ctx.lineTo(left + this.width + 2, top + 6);
        for (let sx = left + this.width; sx >= left; sx -= 18) {
            ctx.lineTo(sx - 9, top + 10);
            ctx.lineTo(sx - 18, top + 5);
        }
        ctx.closePath();
        ctx.fill();

        // Hanging mini icicles below platform
        ctx.fillStyle = "rgba(224, 242, 254, 0.86)";
        for (let ix = left + 14; ix < left + this.width - 10; ix += 24) {
            ctx.beginPath();
            ctx.moveTo(ix - 4, top + this.height);
            ctx.lineTo(ix, top + this.height + 11);
            ctx.lineTo(ix + 4, top + this.height);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    }
}

export class FrozenTunnel extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.FROZEN_TUNNEL, x, y, spec.speed || 262);
        this.width = spec.width || 205;
        this.gapHeight = spec.height || 142;
        this.canvasHeight = canvasHeight;
        this.damage = 30;
        this.batteryDrain = 0;
    }

    update(dt, worldMultiplier) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
    }

    getWallBounds() {
        const halfGap = Math.max(58, this.gapHeight * 0.5);
        const topEdge = Math.max(42, this.y - halfGap);
        const bottomStart = Math.min(this.canvasHeight - 42, this.y + halfGap);
        const left = this.x - this.width * 0.5;
        return [
            { part: "top", x: left, y: 0, width: this.width, height: topEdge },
            { part: "bottom", x: left, y: bottomStart, width: this.width, height: this.canvasHeight - bottomStart }
        ];
    }

    getCollisionDescriptors() {
        return this.getWallBounds().map((w) => ({
            kind: "rect",
            x: w.x,
            y: w.y,
            width: w.width,
            height: w.height
        }));
    }

    draw(ctx) {
        const walls = this.getWallBounds();
        ctx.save();
        ctx.globalAlpha = this.hitResolved ? 0.45 : 1.0;

        for (const w of walls) {
            const grad = ctx.createLinearGradient(w.x, w.y, w.x, w.y + w.height);
            grad.addColorStop(0, "#082f49");
            grad.addColorStop(0.55, "#0369a1");
            grad.addColorStop(1, "#7dd3fc");
            ctx.fillStyle = grad;
            ctx.fillRect(w.x, w.y, w.width, w.height);

            ctx.strokeStyle = "#bae6fd";
            ctx.lineWidth = 2;
            ctx.strokeRect(w.x, w.y, w.width, w.height);

            // Tunnel interior frost rim & icicles along corridor edge
            const edgeY = w.part === "top" ? w.height : w.y;
            ctx.fillStyle = "#f0f9ff";
            ctx.fillRect(w.x, edgeY - (w.part === "top" ? 5 : 0), w.width, 5);
            for (let tx = w.x + 18; tx < w.x + w.width - 12; tx += 30) {
                ctx.beginPath();
                if (w.part === "top") {
                    ctx.moveTo(tx - 6, edgeY);
                    ctx.lineTo(tx, edgeY + 12);
                    ctx.lineTo(tx + 6, edgeY);
                } else {
                    ctx.moveTo(tx - 6, edgeY);
                    ctx.lineTo(tx, edgeY - 12);
                    ctx.lineTo(tx + 6, edgeY);
                }
                ctx.closePath();
                ctx.fill();
            }
        }
        ctx.restore();
    }
}

export class MovingBranchObstacle extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.MOVING_BRANCH, x, y, spec.speed || 268);
        this.width = spec.width || 126;
        this.height = spec.height || 24;
        this.amplitude = spec.amplitude ?? 56;
        this.frequency = spec.frequency ?? 2.05;
        this.canvasHeight = canvasHeight;
        this.damage = 28;
        this.batteryDrain = 0;
    }

    update(dt, worldMultiplier) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        const targetY = this.baseY + Math.sin(this.age * this.frequency) * this.amplitude;
        this.y = Math.max(42, Math.min(this.canvasHeight - 42, targetY));
    }

    getCollisionDescriptors() {
        return [{
            kind: "rect",
            x: this.x - this.width * 0.5,
            y: this.y - this.height * 0.5,
            width: this.width,
            height: this.height
        }];
    }

    draw(ctx) {
        const left = this.x - this.width * 0.5;
        const top = this.y - this.height * 0.5;
        ctx.save();
        ctx.globalAlpha = this.hitResolved ? 0.45 : 1.0;

        // Thick gnarled jungle branch bark
        const barkGrad = ctx.createLinearGradient(left, top, left, top + this.height);
        barkGrad.addColorStop(0, "#78350f");
        barkGrad.addColorStop(0.5, "#451a03");
        barkGrad.addColorStop(1, "#290e02");
        ctx.fillStyle = barkGrad;
        ctx.strokeStyle = "#84cc16";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(left, top, this.width, this.height, 9) : ctx.rect(left, top, this.width, this.height);
        ctx.fill();
        ctx.stroke();

        // Mossy foliage sprigs & tropical blossoms along branch
        ctx.fillStyle = "#22c55e";
        for (let lx = left + 16; lx < left + this.width - 12; lx += 30) {
            ctx.beginPath();
            ctx.ellipse(lx, top - 3, 12, 6, -0.25, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.fillStyle = "#f43f5e";
        ctx.beginPath();
        ctx.arc(this.x, top - 3, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

export class HangingVineObstacle extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.HANGING_VINE, x, y, spec.speed || 268);
        this.vineLength = spec.height || 200;
        this.thickness = spec.width || 24;
        this.swingAmplitude = spec.amplitude ?? 0.24; // radians pendulum swing
        this.swingFrequency = spec.frequency ?? 2.3;
        this.angle = 0;
        this.canvasHeight = canvasHeight;
        this.damage = 28;
        this.batteryDrain = 0;
    }

    update(dt, worldMultiplier) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        this.angle = Math.sin(this.age * this.swingFrequency) * this.swingAmplitude;
    }

    getTip() {
        return {
            tipX: this.x + Math.sin(this.angle) * this.vineLength,
            tipY: Math.cos(this.angle) * this.vineLength
        };
    }

    getCollisionDescriptors() {
        const { tipX, tipY } = this.getTip();
        return [{
            kind: "segment",
            x1: this.x,
            y1: 0,
            x2: tipX,
            y2: tipY,
            halfThickness: Math.max(8, this.thickness * 0.42)
        }];
    }

    draw(ctx) {
        const { tipX, tipY } = this.getTip();
        ctx.save();
        ctx.globalAlpha = this.hitResolved ? 0.45 : 1.0;

        // Swinging thick thorny liana stem
        ctx.strokeStyle = "#166534";
        ctx.lineWidth = 10;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(this.x, 0);
        ctx.lineTo(tipX, tipY);
        ctx.stroke();

        ctx.strokeStyle = "#4ade80";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(this.x, 0);
        ctx.lineTo(tipX, tipY);
        ctx.stroke();

        // Hanging spiked canopy pod at tip
        ctx.fillStyle = "#14532d";
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(tipX, tipY, Math.max(12, this.thickness * 0.52), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }
}

export class JunglePath extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.JUNGLE_PATH, x, y, spec.speed || 268);
        this.width = spec.width || 110;
        this.gapHeight = spec.height || 140;
        this.canvasHeight = canvasHeight;
        this.damage = 30;
        this.batteryDrain = 0;
    }

    update(dt, worldMultiplier) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
    }

    getWallBounds() {
        const halfGap = Math.max(56, this.gapHeight * 0.5);
        const topEdge = Math.max(40, this.y - halfGap);
        const bottomStart = Math.min(this.canvasHeight - 40, this.y + halfGap);
        const left = this.x - this.width * 0.5;
        return [
            { part: "top", x: left, y: 0, width: this.width, height: topEdge },
            { part: "bottom", x: left, y: bottomStart, width: this.width, height: this.canvasHeight - bottomStart }
        ];
    }

    getCollisionDescriptors() {
        return this.getWallBounds().map((w) => ({
            kind: "rect",
            x: w.x,
            y: w.y,
            width: w.width,
            height: w.height
        }));
    }

    draw(ctx) {
        const walls = this.getWallBounds();
        ctx.save();
        ctx.globalAlpha = this.hitResolved ? 0.45 : 1.0;

        for (const w of walls) {
            const grad = ctx.createLinearGradient(w.x, w.y, w.x + w.width, w.y + w.height);
            grad.addColorStop(0, "#14532d");
            grad.addColorStop(0.6, "#064e3b");
            grad.addColorStop(1, "#451a03");
            ctx.fillStyle = grad;
            ctx.fillRect(w.x, w.y, w.width, w.height);

            ctx.strokeStyle = "#4ade80";
            ctx.lineWidth = 2;
            ctx.strokeRect(w.x, w.y, w.width, w.height);

            // Leafy thorn cluster trim bordering narrow fly-through gap
            const edgeY = w.part === "top" ? w.height : w.y;
            ctx.fillStyle = "#22c55e";
            for (let lx = w.x + 14; lx < w.x + w.width - 8; lx += 22) {
                ctx.beginPath();
                ctx.arc(lx, edgeY, 7, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.fillStyle = "#fbbf24";
            ctx.beginPath();
            ctx.arc(this.x, edgeY, 4, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }
}

export class MechanicalDoor extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.MECHANICAL_DOOR, x, y, spec.speed || 274);
        this.width = spec.width || 46;
        this.openGap = spec.height || 175;
        this.cycleSec = spec.cycleSec || 2.6;
        this.activeRatio = spec.activeRatio || 0.45;
        this.canvasHeight = canvasHeight;
        this.damage = 34;
        this.batteryDrain = 0;
        this.forcedOpenTimer = 0;
        this.bonusAwarded = false;
        this.closeRatio = 0;
        this.lastSoundPhase = null;
    }

    forceOpen(durationSec = 2.6) {
        this.forcedOpenTimer = Math.max(this.forcedOpenTimer, durationSec);
    }

    getPhase() {
        if (this.forcedOpenTimer > 0) {
            return "open";
        }
        const cyclePos = (this.age % this.cycleSec) / this.cycleSec;
        const closeStart = 1 - this.activeRatio;
        const warnStart = Math.max(0, closeStart - 0.18);
        if (cyclePos >= closeStart) return "closed";
        if (cyclePos >= warnStart) return "warning";
        return "open";
    }

    update(dt, worldMultiplier) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        if (this.forcedOpenTimer > 0) {
            this.forcedOpenTimer = Math.max(0, this.forcedOpenTimer - dt);
        }
        const phase = this.getPhase();
        const targetClose = phase === "closed" ? 1.0 : phase === "warning" ? 0.28 : 0.0;
        this.closeRatio += (targetClose - this.closeRatio) * Math.min(1, dt * 11);
    }

    getLeafRects() {
        const centerY = this.y;
        const maxHalfGap = Math.max(66, this.openGap * 0.5);
        const currentHalfGap = maxHalfGap * (1 - this.closeRatio);
        const topLeafBottom = Math.max(36, centerY - currentHalfGap);
        const bottomLeafTop = Math.min(this.canvasHeight - 36, centerY + currentHalfGap);
        const left = this.x - this.width * 0.5;
        return {
            top: { kind: "rect", x: left, y: 0, width: this.width, height: topLeafBottom },
            bottom: { kind: "rect", x: left, y: bottomLeafTop, width: this.width, height: this.canvasHeight - bottomLeafTop },
            currentHalfGap
        };
    }

    getCollisionDescriptors() {
        const leaves = this.getLeafRects();
        return [leaves.top, leaves.bottom];
    }

    draw(ctx) {
        const { top, bottom } = this.getLeafRects();
        const phase = this.getPhase();
        const statusColor = phase === "open" ? "#34d399" : phase === "warning" ? "#facc15" : "#fb7185";

        ctx.save();
        ctx.globalAlpha = this.hitResolved ? 0.45 : 1.0;

        for (const leaf of [top, bottom]) {
            const grad = ctx.createLinearGradient(leaf.x, leaf.y, leaf.x + leaf.width, leaf.y);
            grad.addColorStop(0, "#1e293b");
            grad.addColorStop(0.5, "#475569");
            grad.addColorStop(1, "#0f172a");
            ctx.fillStyle = grad;
            ctx.fillRect(leaf.x, leaf.y, leaf.width, leaf.height);

            ctx.strokeStyle = statusColor;
            ctx.lineWidth = 2;
            ctx.strokeRect(leaf.x, leaf.y, leaf.width, leaf.height);

            ctx.fillStyle = "rgba(250, 204, 21, 0.35)";
            ctx.fillRect(leaf.x + 5, leaf.y === 0 ? leaf.height - 9 : leaf.y + 3, leaf.width - 10, 6);
        }

        ctx.fillStyle = statusColor;
        ctx.shadowColor = statusColor;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(this.x, 18, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

export class SteamVentObstacle extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.STEAM_VENT, x, y, spec.speed || 276);
        this.anchor = spec.anchor || "bottom";
        this.width = spec.width || 54;
        this.ventHeight = spec.height || 225;
        this.cycleSec = spec.cycleSec || 2.4;
        this.activeRatio = spec.activeRatio || 0.42;
        this.canvasHeight = canvasHeight;
        this.damage = 26;
        this.batteryDrain = 0;
        this.lastSoundPhase = null;
    }

    getPhase() {
        const pos = (this.age % this.cycleSec) / this.cycleSec;
        const activeStart = 1 - this.activeRatio;
        const hissStart = Math.max(0, activeStart - 0.22);
        if (pos >= activeStart) return "erupting";
        if (pos >= hissStart) return "hiss";
        return "idle";
    }

    update(dt, worldMultiplier) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
    }

    getCollisionDescriptors() {
        if (this.getPhase() !== "erupting") {
            return [];
        }
        const hitW = Math.max(24, this.width * 0.68);
        const y = this.anchor === "top" ? 0 : this.canvasHeight - this.ventHeight;
        return [{
            kind: "rect",
            x: this.x - hitW * 0.5,
            y,
            width: hitW,
            height: this.ventHeight
        }];
    }

    draw(ctx) {
        const phase = this.getPhase();
        const isTop = this.anchor === "top";
        const nozzleY = isTop ? 16 : this.canvasHeight - 28;

        ctx.save();
        ctx.fillStyle = "#334155";
        ctx.strokeStyle = phase === "erupting" ? "#fb923c" : phase === "hiss" ? "#facc15" : "#94a3b8";
        ctx.lineWidth = 2.2;
        ctx.fillRect(this.x - this.width * 0.5, nozzleY, this.width, 16);
        ctx.strokeRect(this.x - this.width * 0.5, nozzleY, this.width, 16);

        if (phase === "hiss") {
            ctx.fillStyle = "rgba(248, 250, 252, 0.45)";
            for (let i = 0; i < 3; i++) {
                const offset = (i + 1) * 14;
                const py = isTop ? nozzleY + 18 + offset : nozzleY - offset;
                ctx.beginPath();
                ctx.arc(this.x + Math.sin(this.age * 16 + i) * 5, py, 8 + i * 3, 0, Math.PI * 2);
                ctx.fill();
            }
        } else if (phase === "erupting") {
            const topY = isTop ? 16 : this.canvasHeight - this.ventHeight;
            const colH = this.ventHeight - 16;
            const steamGrad = ctx.createLinearGradient(this.x - 20, topY, this.x + 20, topY);
            steamGrad.addColorStop(0, "rgba(226, 232, 240, 0.15)");
            steamGrad.addColorStop(0.5, "rgba(248, 250, 252, 0.88)");
            steamGrad.addColorStop(1, "rgba(251, 146, 60, 0.35)");
            ctx.fillStyle = steamGrad;
            ctx.fillRect(this.x - this.width * 0.34, topY, this.width * 0.68, colH);
        }
        ctx.restore();
    }
}

export class DoorSwitch extends BaseWorldObject {
    constructor(id, x, y, spec) {
        super(id, COLLECTIBLE_TYPES.DOOR_SWITCH, x, y, spec.speed || 270);
        this.radius = spec.radius || 18;
        this.amplitude = spec.amplitude ?? 8;
        this.frequency = spec.frequency ?? 2.6;
        this.scoreValue = 90;
        this.batteryGain = 8;
        this.healthGain = 0;
        this.ringValue = 0;
        this.cooldownReduceSec = 0.5;
    }

    update(dt, worldMultiplier = 1.0) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        this.y = this.baseY + Math.sin(this.age * this.frequency) * this.amplitude;
    }

    draw(ctx) {
        const pulse = 0.65 + 0.35 * Math.sin(this.age * 7);
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 16 * pulse;

        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2.4;
        ctx.fillRect(-14, -14, 28, 28);
        ctx.strokeRect(-14, -14, 28, 28);

        ctx.fillStyle = "#34d399";
        ctx.beginPath();
        ctx.arc(0, 0, 7 * pulse + 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

export class AsteroidObstacle extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.ASTEROID, x, y, spec.speed || 265);
        this.radius = spec.radius || 32;
        this.angularSpeed = spec.angularSpeed ?? 1.4;
        this.amplitude = spec.amplitude ?? 26;
        this.frequency = spec.frequency ?? 1.5;
        this.angle = 0;
        this.canvasHeight = canvasHeight;
        this.damage = 32;
        this.batteryDrain = 0;
    }

    update(dt, worldMultiplier = 1.0) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        this.y = this.baseY + Math.sin(this.age * this.frequency) * this.amplitude;
        this.angle = (this.angle + this.angularSpeed * dt) % (Math.PI * 2);
    }

    getCollisionDescriptors() {
        const size = this.radius * 1.45;
        return [{
            kind: "rect",
            x: this.x - size * 0.5,
            y: this.y - size * 0.5,
            width: size,
            height: size
        }];
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        ctx.globalAlpha = this.hitResolved ? 0.45 : 1.0;

        // Irregular multi-facet rocky space asteroid + crater pits
        const grad = ctx.createRadialGradient(-this.radius * 0.3, -this.radius * 0.3, 4, 0, 0, this.radius);
        grad.addColorStop(0, "#94a3b8");
        grad.addColorStop(0.6, "#475569");
        grad.addColorStop(1, "#1e293b");
        ctx.fillStyle = grad;
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 2;

        const verts = 9;
        ctx.beginPath();
        for (let i = 0; i < verts; i++) {
            const a = (i / verts) * Math.PI * 2;
            const r = this.radius * (0.82 + 0.18 * Math.sin(i * 2.7));
            const px = Math.cos(a) * r;
            const py = Math.sin(a) * r;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "rgba(15, 23, 42, 0.55)";
        ctx.beginPath();
        ctx.arc(-this.radius * 0.28, this.radius * 0.14, this.radius * 0.22, 0, Math.PI * 2);
        ctx.arc(this.radius * 0.26, -this.radius * 0.22, this.radius * 0.16, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

export class FloatingDebrisObstacle extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.FLOATING_DEBRIS, x, y, spec.speed || 225);
        this.length = spec.width || 96;
        this.thickness = spec.height || 18;
        this.angularSpeed = spec.angularSpeed ?? 0.95;
        this.amplitude = spec.amplitude ?? 34;
        this.frequency = spec.frequency ?? 1.25;
        this.angle = 0.4;
        this.canvasHeight = canvasHeight;
        this.damage = 26;
        this.batteryDrain = 6;
    }

    update(dt, worldMultiplier = 1.0) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        this.y = this.baseY + Math.sin(this.age * this.frequency) * this.amplitude;
        this.angle = (this.angle + this.angularSpeed * dt) % (Math.PI * 2);
    }

    getEndpoints() {
        const half = this.length * 0.5;
        const dx = Math.cos(this.angle) * half;
        const dy = Math.sin(this.angle) * half;
        return {
            x1: this.x - dx,
            y1: this.y - dy,
            x2: this.x + dx,
            y2: this.y + dy,
            halfThickness: this.thickness * 0.5
        };
    }

    getCollisionDescriptors() {
        return [{ kind: "segment", ...this.getEndpoints() }];
    }

    draw(ctx) {
        const half = this.length * 0.5;
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        ctx.globalAlpha = this.hitResolved ? 0.45 : 1.0;

        // Tumbling broken solar panel / orbital hull beam
        ctx.fillStyle = "#1e3a8a";
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2;
        ctx.fillRect(-half, -this.thickness * 0.5, this.length, this.thickness);
        ctx.strokeRect(-half, -this.thickness * 0.5, this.length, this.thickness);

        ctx.strokeStyle = "rgba(186, 230, 253, 0.5)";
        ctx.lineWidth = 1;
        for (let gx = -half + 14; gx < half - 8; gx += 16) {
            ctx.beginPath();
            ctx.moveTo(gx, -this.thickness * 0.5);
            ctx.lineTo(gx, this.thickness * 0.5);
            ctx.stroke();
        }
        ctx.restore();
    }
}

export class EnergyCrystalCollectible extends BaseWorldObject {
    constructor(id, x, y, spec) {
        super(id, COLLECTIBLE_TYPES.ENERGY_CRYSTAL, x, y, spec.speed || 245);
        this.radius = spec.radius || 20;
        this.amplitude = spec.amplitude ?? 18;
        this.frequency = spec.frequency ?? 2.2;
        this.scoreValue = 200;
        this.batteryGain = 22;
        this.healthGain = 0;
        this.ringValue = 1;
        this.cooldownReduceSec = 0.4;
    }

    update(dt, worldMultiplier = 1.0) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        this.y = this.baseY + Math.sin(this.age * this.frequency) * this.amplitude;
    }

    draw(ctx) {
        const pulse = 0.75 + 0.25 * Math.sin(this.age * 5);
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(Math.sin(this.age * 1.8) * 0.28);
        ctx.shadowColor = "#c084fc";
        ctx.shadowBlur = 18 * pulse;

        const grad = ctx.createLinearGradient(0, -this.radius, 0, this.radius);
        grad.addColorStop(0, "#e0f2fe");
        grad.addColorStop(0.45, "#38bdf8");
        grad.addColorStop(1, "#a855f7");
        ctx.fillStyle = grad;
        ctx.strokeStyle = "#f0f9ff";
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(0, -this.radius);
        ctx.lineTo(this.radius * 0.68, -this.radius * 0.25);
        ctx.lineTo(this.radius * 0.55, this.radius * 0.45);
        ctx.lineTo(0, this.radius);
        ctx.lineTo(-this.radius * 0.55, this.radius * 0.45);
        ctx.lineTo(-this.radius * 0.68, -this.radius * 0.25);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }
}

export class MagneticZoneObstacle extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.MAGNETIC_ZONE, x, y, spec.speed || 255);
        this.polarity = (spec.polarity || spec.anchor) === "repel" ? "repel" : "attract";
        this.fieldRadius = spec.radius || 175;
        this.strength = spec.strength || (this.polarity === "repel" ? 330 : 295);
        this.amplitude = spec.amplitude ?? 26;
        this.frequency = spec.frequency ?? 1.5;
        this.canvasHeight = canvasHeight;
        this.isForceZone = true;
        this.damage = 0;
        this.batteryDrain = 0;
        this.flipTimer = 0;
    }

    flipPolarity() {
        this.polarity = this.polarity === "repel" ? "attract" : "repel";
        this.flipTimer = 1.6;
    }

    update(dt, worldMultiplier = 1.0) {
        this.age += dt;
        if (this.flipTimer > 0) this.flipTimer = Math.max(0, this.flipTimer - dt);
        this.x -= this.speed * worldMultiplier * dt;
        this.y = this.baseY + Math.sin(this.age * this.frequency) * this.amplitude;
    }

    getCollisionDescriptors() {
        return [];
    }

    draw(ctx) {
        const isRepel = this.polarity === "repel";
        const rgb = isRepel ? "244, 63, 94" : "34, 211, 238";
        const coreColor = isRepel ? "#fb7185" : "#38bdf8";
        ctx.save();
        ctx.translate(this.x, this.y);

        // Soft magnetic radial field aura
        const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, this.fieldRadius);
        grad.addColorStop(0, `rgba(${rgb}, 0.36)`);
        grad.addColorStop(0.55, `rgba(${rgb}, 0.14)`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, this.fieldRadius, 0, Math.PI * 2);
        ctx.fill();

        // Concentric inward (attract) or outward (repel) animated flux rings
        ctx.lineWidth = 2;
        for (let rIdx = 0; rIdx < 3; rIdx++) {
            const rawPhase = (this.age * 0.85 + rIdx / 3) % 1;
            const norm = isRepel ? rawPhase : (1 - rawPhase);
            const ringR = Math.max(12, norm * this.fieldRadius * 0.92);
            ctx.strokeStyle = `rgba(${rgb}, ${(1 - norm) * 0.65 + 0.15})`;
            ctx.beginPath();
            ctx.arc(0, 0, ringR, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Core pole badge (N attract / S repel)
        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = coreColor;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(0, 0, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = coreColor;
        ctx.font = "800 12px 'Orbitron', 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(isRepel ? "S-" : "N+", 0, 1);
        ctx.restore();
    }
}

export class FloatingMetalObstacle extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.FLOATING_METAL, x, y, spec.speed || 268);
        this.width = spec.width || 96;
        this.height = spec.height || 26;
        this.angularSpeed = spec.angularSpeed ?? 0.95;
        this.amplitude = spec.amplitude ?? 40;
        this.frequency = spec.frequency ?? 1.85;
        this.angle = 0.15;
        this.canvasHeight = canvasHeight;
        this.damage = 28;
        this.batteryDrain = 5;
        this.magOffsetY = 0;
    }

    update(dt, worldMultiplier = 1.0) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        this.y = this.baseY + Math.sin(this.age * this.frequency) * this.amplitude + this.magOffsetY;
        this.angle = (this.angle + this.angularSpeed * dt) % (Math.PI * 2);
    }

    getEndpoints() {
        const half = this.width * 0.5;
        const dx = Math.cos(this.angle) * half;
        const dy = Math.sin(this.angle) * half;
        return {
            x1: this.x - dx,
            y1: this.y - dy,
            x2: this.x + dx,
            y2: this.y + dy,
            halfThickness: this.height * 0.5
        };
    }

    getCollisionDescriptors() {
        return [{ kind: "segment", ...this.getEndpoints() }];
    }

    draw(ctx) {
        const halfW = this.width * 0.5;
        const halfH = this.height * 0.5;
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        ctx.globalAlpha = this.hitResolved ? 0.45 : 1.0;

        // Heavy magnetized titanium-steel alloy hull block
        const hullGrad = ctx.createLinearGradient(0, -halfH, 0, halfH);
        hullGrad.addColorStop(0, "#64748b");
        hullGrad.addColorStop(0.5, "#1e293b");
        hullGrad.addColorStop(1, "#334155");
        ctx.fillStyle = hullGrad;
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2.2;
        ctx.fillRect(-halfW, -halfH, this.width, this.height);
        ctx.strokeRect(-halfW, -halfH, this.width, this.height);

        // Glowing N / S magnetized end-caps + orbiting ferro-sparks
        ctx.fillStyle = "#22d3ee";
        ctx.fillRect(-halfW, -halfH, 10, this.height);
        ctx.fillStyle = "#fb7185";
        ctx.fillRect(halfW - 10, -halfH, 10, this.height);

        ctx.fillStyle = "#bae6fd";
        for (let b = 0; b < 3; b++) {
            const orbitA = this.age * 3.8 + b * 2.1;
            ctx.beginPath();
            ctx.arc(Math.cos(orbitA) * (halfW + 10), Math.sin(orbitA) * (halfH + 8), 2.4, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }
}

export class MagneticPathwayObstacle extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.MAGNETIC_PATHWAY, x, y, spec.speed || 255);
        this.width = spec.width || 112;
        this.gapHeight = Math.max(122, spec.height || 144);
        this.amplitude = spec.amplitude ?? 42;
        this.frequency = spec.frequency ?? 1.45;
        this.canvasHeight = canvasHeight;
        this.centerY = Math.max(110, Math.min(canvasHeight - 110, y));
        this.damage = 28;
        this.bonusAwarded = false;
    }

    update(dt, worldMultiplier = 1.0) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        this.centerY = Math.max(
            105,
            Math.min(this.canvasHeight - 105, this.baseY + Math.sin(this.age * this.frequency) * this.amplitude)
        );
    }

    getCollisionDescriptors() {
        const left = this.x - this.width * 0.5;
        const railH = 22;
        const gapTop = this.centerY - this.gapHeight * 0.5;
        const gapBottom = this.centerY + this.gapHeight * 0.5;
        return [
            { kind: "rect", x: left, y: gapTop - railH, width: this.width, height: railH },
            { kind: "rect", x: left, y: gapBottom, width: this.width, height: railH }
        ];
    }

    draw(ctx) {
        const left = this.x - this.width * 0.5;
        const gapTop = this.centerY - this.gapHeight * 0.5;
        const gapBottom = this.centerY + this.gapHeight * 0.5;
        const railH = 22;
        const pulse = 0.65 + 0.35 * Math.sin(this.age * 5.2);

        ctx.save();
        ctx.globalAlpha = this.hitResolved ? 0.45 : 1.0;

        // Levitation flux corridor glow inside the safe magnetic lane
        const laneGrad = ctx.createLinearGradient(0, gapTop, 0, gapBottom);
        laneGrad.addColorStop(0, "rgba(34, 211, 238, 0.24)");
        laneGrad.addColorStop(0.5, "rgba(52, 211, 153, 0.14)");
        laneGrad.addColorStop(1, "rgba(168, 85, 247, 0.24)");
        ctx.fillStyle = laneGrad;
        ctx.fillRect(left, gapTop, this.width, this.gapHeight);

        // Animated guiding magnetic rail line & chevrons down center
        ctx.strokeStyle = `rgba(52, 211, 153, ${0.4 + pulse * 0.45})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 8]);
        ctx.lineDashOffset = -this.age * 85;
        ctx.beginPath();
        ctx.moveTo(left + 6, this.centerY);
        ctx.lineTo(left + this.width - 6, this.centerY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Upper & lower armored containment magnet rails
        for (const [ry, rim] of [[gapTop - railH, "#22d3ee"], [gapBottom, "#e879f9"]]) {
            ctx.fillStyle = "#0f172a";
            ctx.strokeStyle = rim;
            ctx.lineWidth = 2.2;
            ctx.fillRect(left, ry, this.width, railH);
            ctx.strokeRect(left, ry, this.width, railH);
        }
        ctx.restore();
    }
}

export class MagneticSwitchCollectible extends BaseWorldObject {
    constructor(id, x, y, spec) {
        super(id, COLLECTIBLE_TYPES.MAGNETIC_SWITCH, x, y, spec.speed || 258);
        this.radius = spec.radius || 19;
        this.amplitude = spec.amplitude ?? 12;
        this.frequency = spec.frequency ?? 2.4;
        this.scoreValue = 120;
        this.batteryGain = 10;
        this.healthGain = 0;
        this.ringValue = 0;
        this.cooldownReduceSec = 0.6;
    }

    update(dt, worldMultiplier = 1.0) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        this.y = this.baseY + Math.sin(this.age * this.frequency) * this.amplitude;
    }

    draw(ctx) {
        const pulse = 0.7 + 0.3 * Math.sin(this.age * 6.5);
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.age * 1.4);
        ctx.shadowColor = "#e879f9";
        ctx.shadowBlur = 16 * pulse;

        // Octagonal N/S split magnetic polarity switch
        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = "#f0abfc";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#22d3ee";
        ctx.beginPath();
        ctx.arc(0, 0, this.radius * 0.62, Math.PI * 0.5, Math.PI * 1.5);
        ctx.fill();

        ctx.fillStyle = "#fb7185";
        ctx.beginPath();
        ctx.arc(0, 0, this.radius * 0.62, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.fill();
        ctx.restore();
    }
}

export class MagneticOrbCollectible extends BaseWorldObject {
    constructor(id, x, y, spec) {
        super(id, COLLECTIBLE_TYPES.MAGNETIC_ORB, x, y, spec.speed || 255);
        this.radius = spec.radius || 20;
        this.amplitude = spec.amplitude ?? 16;
        this.frequency = spec.frequency ?? 2.1;
        this.scoreValue = 185;
        this.batteryGain = 16;
        this.healthGain = 0;
        this.ringValue = 1;
        this.cooldownReduceSec = 0.35;
        this.selfMagnetRange = 190;
    }

    update(dt, worldMultiplier = 1.0, drone = null) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        this.y = this.baseY + Math.sin(this.age * this.frequency) * this.amplitude;

        if (drone) {
            const dx = drone.x - this.x;
            const dy = drone.y - this.y;
            const dist = Math.hypot(dx, dy);
            if (dist < this.selfMagnetRange && dist > 1) {
                const pull = 235 * (1 - dist / this.selfMagnetRange) + 95;
                this.x += (dx / dist) * pull * dt;
                this.y += (dy / dist) * pull * dt;
                this.baseY = this.y;
            }
        }
    }

    draw(ctx) {
        const pulse = 0.72 + 0.28 * Math.sin(this.age * 6);
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 16 * pulse;

        // Rotating flux ring + glowing magnetic core
        ctx.save();
        ctx.rotate(this.age * 2.6);
        ctx.strokeStyle = "#e879f9";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, this.radius * 0.98, this.radius * 0.45, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        const grad = ctx.createRadialGradient(-4, -4, 2, 0, 0, this.radius * 0.62);
        grad.addColorStop(0, "#f0f9ff");
        grad.addColorStop(0.55, "#38bdf8");
        grad.addColorStop(1, "#7e22ce");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius * 0.62, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

export class EscapeCorridorObstacle extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.ESCAPE_CORRIDOR, x, y, spec.speed || 282);
        this.width = spec.width || 168;
        this.gapHeight = Math.max(108, spec.height || 124);
        this.amplitude = spec.amplitude ?? 26;
        this.frequency = spec.frequency ?? 1.4;
        this.canvasHeight = canvasHeight;
        this.centerY = Math.max(96, Math.min(canvasHeight - 96, y));
        this.damage = 30;
        this.batteryDrain = 0;
        this.bonusAwarded = false;
    }

    update(dt, worldMultiplier = 1.0) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        this.centerY = Math.max(
            96,
            Math.min(this.canvasHeight - 96, this.baseY + Math.sin(this.age * this.frequency) * this.amplitude)
        );
    }

    getWallBounds() {
        const halfGap = this.gapHeight * 0.5;
        const topEdge = Math.max(32, this.centerY - halfGap);
        const bottomStart = Math.min(this.canvasHeight - 32, this.centerY + halfGap);
        const left = this.x - this.width * 0.5;
        return [
            { part: "top", x: left, y: 0, width: this.width, height: topEdge },
            { part: "bottom", x: left, y: bottomStart, width: this.width, height: this.canvasHeight - bottomStart }
        ];
    }

    getCollisionDescriptors() {
        return this.getWallBounds().map((w) => ({
            kind: "rect",
            x: w.x,
            y: w.y,
            width: w.width,
            height: w.height
        }));
    }

    draw(ctx) {
        const walls = this.getWallBounds();
        const strobe = 0.6 + 0.4 * Math.sin(this.age * 8);
        ctx.save();
        ctx.globalAlpha = this.hitResolved ? 0.45 : 1.0;

        for (const w of walls) {
            const grad = ctx.createLinearGradient(w.x, w.y, w.x, w.y + w.height);
            grad.addColorStop(0, "#090518");
            grad.addColorStop(0.7, "#3b0764");
            grad.addColorStop(1, "#881337");
            ctx.fillStyle = grad;
            ctx.fillRect(w.x, w.y, w.width, w.height);

            ctx.strokeStyle = `rgba(251, 113, 133, ${0.45 + 0.45 * strobe})`;
            ctx.lineWidth = 2.2;
            ctx.strokeRect(w.x, w.y, w.width, w.height);

            // Escape warning laser trim along corridor mouth
            const lipY = w.part === "top" ? w.height - 4 : w.y;
            ctx.fillStyle = "#fda4af";
            ctx.fillRect(w.x, lipY, w.width, 4);
        }
        ctx.restore();
    }
}

export class FallingRockObstacle extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.FALLING_ROCK, x, Math.min(y, 130), spec.speed || 255);
        this.radius = spec.radius || 24;
        this.vy = spec.amplitude || 95;
        this.gravity = 195;
        this.angle = 0;
        this.angularSpeed = spec.angularSpeed ?? 2.2;
        this.canvasHeight = canvasHeight;
        this.damage = 30;
        this.batteryDrain = 0;
    }

    update(dt, worldMultiplier = 1.0) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        this.vy = Math.min(340, this.vy + this.gravity * dt);
        this.y += this.vy * dt;
        this.angle = (this.angle + this.angularSpeed * dt) % (Math.PI * 2);
        if (this.y > this.canvasHeight + this.radius) {
            this.y = -this.radius;
            this.vy = 85;
        }
    }

    getCollisionDescriptors() {
        const size = this.radius * 1.45;
        return [{ kind: "rect", x: this.x - size * 0.5, y: this.y - size * 0.5, width: size, height: size }];
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        ctx.globalAlpha = this.hitResolved ? 0.45 : 1.0;

        // Superheated volcanic boulder with glowing magma veins
        ctx.shadowColor = "#ea580c";
        ctx.shadowBlur = 14;
        ctx.fillStyle = "#292524";
        ctx.strokeStyle = "#fb923c";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let i = 0; i < 7; i++) {
            const a = (i / 7) * Math.PI * 2;
            const r = this.radius * (i % 2 === 0 ? 1.0 : 0.78);
            const px = Math.cos(a) * r;
            const py = Math.sin(a) * r;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.arc(-4, -3, this.radius * 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

export class LavaGeyserObstacle extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.LAVA_GEYSER, x, y, spec.speed || 265);
        this.width = spec.width || 52;
        this.geyserHeight = spec.height || 260;
        this.cycleSec = Math.max(1.6, spec.cycleSec || 2.4);
        this.activeRatio = spec.activeRatio ?? 0.45;
        this.canvasHeight = canvasHeight;
        this.damage = 32;
        this.batteryDrain = 5;
    }

    getPhase() {
        const phase = (this.age % this.cycleSec) / this.cycleSec;
        if (phase < this.activeRatio) return "erupting";
        if (phase < this.activeRatio + 0.2) return "warning";
        return "idle";
    }

    update(dt, worldMultiplier = 1.0) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
    }

    getCollisionDescriptors() {
        if (this.getPhase() !== "erupting") return [];
        const topY = this.canvasHeight - this.geyserHeight;
        return [{ kind: "rect", x: this.x - this.width * 0.36, y: topY, width: this.width * 0.72, height: this.geyserHeight - 18 }];
    }

    draw(ctx) {
        const phase = this.getPhase();
        ctx.save();
        ctx.globalAlpha = this.hitResolved ? 0.45 : 1.0;

        // Basalt crater nozzle at floor
        ctx.fillStyle = "#451a03";
        ctx.strokeStyle = "#f97316";
        ctx.lineWidth = 2;
        ctx.fillRect(this.x - this.width * 0.55, this.canvasHeight - 24, this.width * 1.1, 24);
        ctx.strokeRect(this.x - this.width * 0.55, this.canvasHeight - 24, this.width * 1.1, 24);

        if (phase === "warning") {
            ctx.fillStyle = "rgba(253, 224, 71, 0.75)";
            for (let i = 0; i < 3; i++) {
                ctx.beginPath();
                ctx.arc(this.x + Math.sin(this.age * 14 + i) * 8, this.canvasHeight - 36 - i * 18, 5, 0, Math.PI * 2);
                ctx.fill();
            }
        } else if (phase === "erupting") {
            const topY = this.canvasHeight - this.geyserHeight;
            const colH = this.geyserHeight - 24;
            const magma = ctx.createLinearGradient(this.x - 18, topY, this.x + 18, topY);
            magma.addColorStop(0, "rgba(234, 88, 12, 0.35)");
            magma.addColorStop(0.5, "#fef08a");
            magma.addColorStop(1, "rgba(234, 88, 12, 0.35)");
            ctx.fillStyle = magma;
            ctx.fillRect(this.x - this.width * 0.36, topY, this.width * 0.72, colH);
        }
        ctx.restore();
    }
}

export class CyberPassageObstacle extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.CYBER_PASSAGE, x, y, spec.speed || 285);
        this.width = spec.width || 168;
        this.gapHeight = Math.max(106, spec.height || 122);
        this.amplitude = spec.amplitude ?? 28;
        this.frequency = spec.frequency ?? 1.5;
        this.canvasHeight = canvasHeight;
        this.centerY = Math.max(92, Math.min(canvasHeight - 92, y));
        this.damage = 30;
        this.bonusAwarded = false;
    }

    update(dt, worldMultiplier = 1.0) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        this.centerY = Math.max(92, Math.min(this.canvasHeight - 92, this.baseY + Math.sin(this.age * this.frequency) * this.amplitude));
    }

    getWallBounds() {
        const halfGap = this.gapHeight * 0.5;
        const topEdge = Math.max(34, this.centerY - halfGap);
        const bottomStart = Math.min(this.canvasHeight - 34, this.centerY + halfGap);
        const left = this.x - this.width * 0.5;
        return [
            { part: "top", x: left, y: 0, width: this.width, height: topEdge },
            { part: "bottom", x: left, y: bottomStart, width: this.width, height: this.canvasHeight - bottomStart }
        ];
    }

    getCollisionDescriptors() {
        return this.getWallBounds().map((w) => ({ kind: "rect", x: w.x, y: w.y, width: w.width, height: w.height }));
    }

    draw(ctx) {
        const walls = this.getWallBounds();
        ctx.save();
        ctx.globalAlpha = this.hitResolved ? 0.45 : 1.0;

        for (const w of walls) {
            ctx.fillStyle = "#082f49";
            ctx.strokeStyle = "#22d3ee";
            ctx.lineWidth = 2.2;
            ctx.fillRect(w.x, w.y, w.width, w.height);
            ctx.strokeRect(w.x, w.y, w.width, w.height);

            const lipY = w.part === "top" ? w.height - 4 : w.y;
            ctx.fillStyle = "#34d399";
            ctx.fillRect(w.x, lipY, w.width, 4);
        }
        ctx.restore();
    }
}

export class GravityZoneObstacle extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.GRAVITY_ZONE, x, y, spec.speed || 270);
        const modeRaw = spec.gravityMode || spec.anchor || "reverse";
        this.gravityMode = ["reverse", "zero", "heavy"].includes(modeRaw) ? modeRaw : "reverse";
        this.fieldRadius = spec.radius || 170;
        this.amplitude = spec.amplitude ?? 20;
        this.frequency = spec.frequency ?? 1.25;
        this.canvasHeight = canvasHeight;
        this.isForceZone = true;
        this.damage = 0;
        this.batteryDrain = 0;
    }

    update(dt, worldMultiplier = 1.0) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        this.y = this.baseY + Math.sin(this.age * this.frequency) * this.amplitude;
    }

    getCollisionDescriptors() {
        return [];
    }

    draw(ctx) {
        const rgb = this.gravityMode === "reverse" ? "232, 121, 249"
            : this.gravityMode === "zero" ? "56, 189, 248"
            : "245, 158, 11";
        const badge = this.gravityMode === "reverse" ? "REV G ^"
            : this.gravityMode === "zero" ? "0-G FLOAT"
            : "2x G v";

        ctx.save();
        ctx.translate(this.x, this.y);
        const grad = ctx.createRadialGradient(0, 0, 12, 0, 0, this.fieldRadius);
        grad.addColorStop(0, `rgba(${rgb}, 0.28)`);
        grad.addColorStop(0.7, `rgba(${rgb}, 0.12)`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, this.fieldRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = `rgba(${rgb}, 0.65)`;
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 6]);
        ctx.lineDashOffset = -this.age * 45;
        ctx.beginPath();
        ctx.arc(0, 0, this.fieldRadius * 0.84, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
        ctx.fillRect(-38, -12, 76, 24);
        ctx.strokeStyle = `rgba(${rgb}, 0.9)`;
        ctx.strokeRect(-38, -12, 76, 24);
        ctx.fillStyle = "#f8fafc";
        ctx.font = "700 10px 'Orbitron', 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(badge, 0, 1);
        ctx.restore();
    }
}

export class SecurityBarrierObstacle extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.SECURITY_BARRIER, x, y, spec.speed || 285);
        this.length = spec.width || 138;
        this.thickness = spec.height || 16;
        this.angularSpeed = spec.angularSpeed ?? 2.35;
        this.amplitude = spec.amplitude ?? 36;
        this.frequency = spec.frequency ?? 1.75;
        this.angle = 0.25;
        this.canvasHeight = canvasHeight;
        this.damage = 30;
        this.batteryDrain = 4;
    }

    update(dt, worldMultiplier = 1.0) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        this.y = this.baseY + Math.sin(this.age * this.frequency) * this.amplitude;
        this.angle = (this.angle + this.angularSpeed * dt) % (Math.PI * 2);
    }

    getEndpoints() {
        const half = this.length * 0.5;
        const dx = Math.cos(this.angle) * half;
        const dy = Math.sin(this.angle) * half;
        return { x1: this.x - dx, y1: this.y - dy, x2: this.x + dx, y2: this.y + dy, halfThickness: this.thickness * 0.5 };
    }

    getCollisionDescriptors() {
        return [{ kind: "segment", ...this.getEndpoints() }];
    }

    draw(ctx) {
        const half = this.length * 0.5;
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        ctx.globalAlpha = this.hitResolved ? 0.45 : 1.0;

        ctx.shadowColor = "#fbbf24";
        ctx.shadowBlur = 14;
        ctx.fillStyle = "#1e293b";
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 2;
        ctx.fillRect(-half, -this.thickness * 0.5, this.length, this.thickness);
        ctx.strokeRect(-half, -this.thickness * 0.5, this.length, this.thickness);

        ctx.fillStyle = "#fb7185";
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

export class MovingGateObstacle extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.MOVING_GATE, x, y, spec.speed || 282);
        this.width = spec.width || 44;
        this.maxGap = Math.max(132, spec.height || 160);
        this.cycleSec = Math.max(1.8, spec.cycleSec || 2.4);
        this.activeRatio = spec.activeRatio ?? 0.46;
        this.canvasHeight = canvasHeight;
        this.damage = 32;
        this.bonusAwarded = false;
    }

    getPhase() {
        const phase = (this.age % this.cycleSec) / this.cycleSec;
        return phase < this.activeRatio ? "closed" : "open";
    }

    update(dt, worldMultiplier = 1.0) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
    }

    getGapRatio() {
        return 0.5 + 0.5 * Math.sin((this.age / this.cycleSec) * Math.PI * 2);
    }

    getCollisionDescriptors() {
        const left = this.x - this.width * 0.5;
        const centerGap = 24 + this.getGapRatio() * this.maxGap;
        const topH = Math.max(20, this.y - centerGap * 0.5);
        const botY = Math.min(this.canvasHeight - 20, this.y + centerGap * 0.5);
        return [
            { kind: "rect", x: left, y: 0, width: this.width, height: topH },
            { kind: "rect", x: left, y: botY, width: this.width, height: this.canvasHeight - botY }
        ];
    }

    draw(ctx) {
        const rects = this.getCollisionDescriptors();
        const isOpen = this.getPhase() === "open";
        ctx.save();
        ctx.globalAlpha = this.hitResolved ? 0.45 : 1.0;

        for (const r of rects) {
            ctx.fillStyle = "#1e293b";
            ctx.strokeStyle = isOpen ? "#34d399" : "#f59e0b";
            ctx.lineWidth = 2.4;
            ctx.fillRect(r.x, r.y, r.width, r.height);
            ctx.strokeRect(r.x, r.y, r.width, r.height);
        }
        ctx.restore();
    }
}

export class TimedElectricBarrierObstacle extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.TIMED_ELECTRIC_BARRIER, x, y, spec.speed || 280);
        this.width = spec.width || 24;
        this.height = spec.height || 210;
        this.cycleSec = Math.max(1.5, spec.cycleSec || 2.3);
        this.activeRatio = spec.activeRatio ?? 0.45;
        this.canvasHeight = canvasHeight;
        this.damage = 34;
        this.batteryDrain = 8;
        this.bonusAwarded = false;
    }

    getPhase() {
        const phase = (this.age % this.cycleSec) / this.cycleSec;
        if (phase < this.activeRatio) return "arcing";
        if (phase < this.activeRatio + 0.18) return "charging";
        return "idle";
    }

    update(dt, worldMultiplier = 1.0) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
    }

    getCollisionDescriptors() {
        if (this.getPhase() !== "arcing") return [];
        return [{
            kind: "rect",
            x: this.x - this.width * 0.5,
            y: this.y - this.height * 0.5,
            width: this.width,
            height: this.height
        }];
    }

    draw(ctx) {
        const phase = this.getPhase();
        const halfH = this.height * 0.5;
        ctx.save();
        ctx.globalAlpha = this.hitResolved ? 0.45 : 1.0;

        // Twin high-voltage capacitor pylons
        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = phase === "arcing" ? "#e0f2fe" : "#38bdf8";
        ctx.lineWidth = 2;
        ctx.fillRect(this.x - 14, this.y - halfH - 14, 28, 16);
        ctx.fillRect(this.x - 14, this.y + halfH - 2, 28, 16);

        if (phase === "charging") {
            ctx.strokeStyle = "rgba(250, 204, 21, 0.72)";
            ctx.setLineDash([5, 6]);
            ctx.beginPath();
            ctx.moveTo(this.x, this.y - halfH);
            ctx.lineTo(this.x, this.y + halfH);
            ctx.stroke();
            ctx.setLineDash([]);
        } else if (phase === "arcing") {
            ctx.strokeStyle = "#7dd3fc";
            ctx.shadowColor = "#38bdf8";
            ctx.shadowBlur = 18;
            ctx.lineWidth = 4;
            ctx.beginPath();
            for (let sy = this.y - halfH; sy <= this.y + halfH; sy += 16) {
                const jitter = Math.sin(this.age * 35 + sy * 0.25) * 9;
                if (sy === this.y - halfH) ctx.moveTo(this.x + jitter, sy);
                else ctx.lineTo(this.x + jitter, sy);
            }
            ctx.stroke();
        }
        ctx.restore();
    }
}

export class DisappearingPlatformObstacle extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.DISAPPEARING_PLATFORM, x, y, spec.speed || 275);
        this.width = spec.width || 118;
        this.height = spec.height || 24;
        this.cycleSec = Math.max(1.6, spec.cycleSec || 2.5);
        this.activeRatio = spec.activeRatio ?? 0.52;
        this.amplitude = spec.amplitude ?? 26;
        this.frequency = spec.frequency ?? 1.8;
        this.canvasHeight = canvasHeight;
        this.damage = 28;
    }

    getPhase() {
        const phase = (this.age % this.cycleSec) / this.cycleSec;
        if (phase < this.activeRatio) return "solid";
        if (phase < this.activeRatio + 0.16) return "flicker";
        return "vanished";
    }

    update(dt, worldMultiplier = 1.0) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        this.y = this.baseY + Math.sin(this.age * this.frequency) * this.amplitude;
    }

    getCollisionDescriptors() {
        if (this.getPhase() === "vanished") return [];
        return [{ kind: "rect", x: this.x - this.width * 0.5, y: this.y - this.height * 0.5, width: this.width, height: this.height }];
    }

    draw(ctx) {
        const phase = this.getPhase();
        ctx.save();
        ctx.globalAlpha = phase === "vanished" ? 0.18 : phase === "flicker" ? (Math.floor(this.age * 18) % 2 === 0 ? 0.85 : 0.25) : 0.92;
        ctx.fillStyle = "#311042";
        ctx.strokeStyle = phase === "vanished" ? "#8b5cf6" : "#c084fc";
        ctx.lineWidth = 2.2;
        if (phase === "vanished") ctx.setLineDash([6, 5]);
        ctx.fillRect(this.x - this.width * 0.5, this.y - this.height * 0.5, this.width, this.height);
        ctx.strokeRect(this.x - this.width * 0.5, this.y - this.height * 0.5, this.width, this.height);
        ctx.setLineDash([]);
        ctx.restore();
    }
}

export class PhantomObstacle extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.PHANTOM_OBSTACLE, x, y, spec.speed || 288);
        this.radius = spec.radius || 28;
        this.amplitude = spec.amplitude ?? 62;
        this.frequency = spec.frequency ?? 2.4;
        this.canvasHeight = canvasHeight;
        this.damage = 28;
        this.batteryDrain = 6;
    }

    update(dt, worldMultiplier = 1.0) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        this.y = this.baseY + Math.sin(this.age * this.frequency) * this.amplitude;
    }

    getCollisionDescriptors() {
        const size = this.radius * 1.45;
        return [{ kind: "rect", x: this.x - size * 0.5, y: this.y - size * 0.5, width: size, height: size }];
    }

    draw(ctx) {
        const pulse = 0.45 + 0.45 * Math.sin(this.age * 6);
        ctx.save();
        ctx.globalAlpha = this.hitResolved ? 0.35 : 0.78;
        ctx.shadowColor = "#a855f7";
        ctx.shadowBlur = 18;
        ctx.fillStyle = `rgba(88, 28, 135, ${0.45 + pulse * 0.4})`;
        ctx.strokeStyle = "#e9d5ff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#f43f5e";
        ctx.beginPath();
        ctx.arc(this.x - 7, this.y - 4, 3.2, 0, Math.PI * 2);
        ctx.arc(this.x + 7, this.y - 4, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

export class SlowMotionZoneObstacle extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.SLOW_MOTION_ZONE, x, y, spec.speed || 265);
        this.fieldRadius = spec.radius || 165;
        this.slowFactor = spec.slowFactor || 0.48;
        this.amplitude = spec.amplitude ?? 22;
        this.frequency = spec.frequency ?? 1.25;
        this.canvasHeight = canvasHeight;
        this.isForceZone = true;
        this.damage = 0;
        this.batteryDrain = 0;
    }

    update(dt, worldMultiplier = 1.0) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        this.y = this.baseY + Math.sin(this.age * this.frequency) * this.amplitude;
    }

    getCollisionDescriptors() {
        return [];
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, this.fieldRadius);
        grad.addColorStop(0, "rgba(250, 204, 21, 0.28)");
        grad.addColorStop(0.65, "rgba(56, 189, 248, 0.14)");
        grad.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, this.fieldRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "rgba(250, 204, 21, 0.72)";
        ctx.lineWidth = 2.2;
        ctx.setLineDash([10, 6]);
        ctx.lineDashOffset = -this.age * 30;
        ctx.beginPath();
        ctx.arc(0, 0, this.fieldRadius * 0.82, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = "#fef08a";
        ctx.font = "700 10px 'Orbitron', 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("SLOW ZONE", 0, 4);
        ctx.restore();
    }
}

export class DragonObstacle extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.DRAGON_OBSTACLE, x, y, spec.speed || 252);
        this.segmentRadius = spec.radius || 28;
        this.amplitude = spec.amplitude ?? 78;
        this.frequency = spec.frequency ?? 1.95;
        this.cycleSec = Math.max(1.8, spec.cycleSec || 2.5);
        this.canvasHeight = canvasHeight;
        this.damage = 36;
        this.batteryDrain = 6;
    }

    isBreathingFire() {
        return ((this.age % this.cycleSec) / this.cycleSec) < 0.42;
    }

    update(dt, worldMultiplier = 1.0) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        this.y = this.baseY + Math.sin(this.age * this.frequency) * this.amplitude;
    }

    getSegmentPositions() {
        const segs = [];
        for (let s = 0; s < 5; s++) {
            segs.push({
                x: this.x + s * 42,
                y: this.y + Math.sin(this.age * 3.8 - s * 0.85) * 24,
                r: s === 0 ? this.segmentRadius : Math.max(14, this.segmentRadius - s * 3)
            });
        }
        return segs;
    }

    getCollisionDescriptors() {
        const segs = this.getSegmentPositions();
        const boxes = segs.map((sg) => ({
            kind: "rect",
            x: sg.x - sg.r * 0.72,
            y: sg.y - sg.r * 0.72,
            width: sg.r * 1.44,
            height: sg.r * 1.44
        }));
        if (this.isBreathingFire()) {
            boxes.push({
                kind: "rect",
                x: this.x - 84,
                y: this.y - 20,
                width: 68,
                height: 40
            });
        }
        return boxes;
    }

    draw(ctx) {
        const segs = this.getSegmentPositions();
        const wingFlap = Math.sin(this.age * 8.5) * 38;
        ctx.save();
        ctx.globalAlpha = this.hitResolved ? 0.45 : 1.0;

        // Animated dragon wings anchored near segment 1
        const anchor = segs[1];
        ctx.fillStyle = "rgba(185, 28, 28, 0.82)";
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(anchor.x, anchor.y - 6);
        ctx.lineTo(anchor.x + 28, anchor.y - 54 + wingFlap);
        ctx.lineTo(anchor.x + 76, anchor.y - 24 + wingFlap * 0.7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Serpent body scales tail-to-head
        for (let i = segs.length - 1; i >= 0; i--) {
            const sg = segs[i];
            ctx.fillStyle = i === 0 ? "#dc2626" : i % 2 === 0 ? "#991b1b" : "#b91c1c";
            ctx.strokeStyle = "#fbbf24";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(sg.x, sg.y, sg.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }

        // Horned dragon skull details & fire breath cone
        const head = segs[0];
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.arc(head.x - 8, head.y - 6, 4.2, 0, Math.PI * 2);
        ctx.fill();

        if (this.isBreathingFire()) {
            const flame = ctx.createLinearGradient(head.x - 18, head.y, head.x - 92, head.y);
            flame.addColorStop(0, "rgba(254, 240, 138, 0.95)");
            flame.addColorStop(0.45, "rgba(249, 115, 22, 0.85)");
            flame.addColorStop(1, "rgba(239, 68, 68, 0)");
            ctx.fillStyle = flame;
            ctx.beginPath();
            ctx.moveTo(head.x - 16, head.y);
            ctx.lineTo(head.x - 92, head.y - 24);
            ctx.lineTo(head.x - 92, head.y + 24);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    }
}

export class TimeSwitchCollectible extends BaseWorldObject {
    constructor(id, x, y, spec) {
        super(id, COLLECTIBLE_TYPES.TIME_SWITCH, x, y, spec.speed || 262);
        this.radius = spec.radius || 19;
        this.amplitude = spec.amplitude ?? 12;
        this.frequency = spec.frequency ?? 2.3;
        this.scoreValue = 160;
        this.batteryGain = 12;
        this.healthGain = 0;
        this.ringValue = 0;
        this.cooldownReduceSec = 0.8;
    }

    update(dt, worldMultiplier = 1.0) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        this.y = this.baseY + Math.sin(this.age * this.frequency) * this.amplitude;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.age * 1.6);
        ctx.shadowColor = "#facc15";
        ctx.shadowBlur = 16;
        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-12, -14);
        ctx.lineTo(12, -14);
        ctx.lineTo(0, 0);
        ctx.lineTo(12, 14);
        ctx.lineTo(-12, 14);
        ctx.lineTo(0, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }
}

export class DragonRelicCollectible extends BaseWorldObject {
    constructor(id, x, y, spec) {
        super(id, COLLECTIBLE_TYPES.DRAGON_RELIC, x, y, spec.speed || 268);
        this.radius = spec.radius || 20;
        this.amplitude = spec.amplitude ?? 18;
        this.frequency = spec.frequency ?? 2.2;
        this.scoreValue = 240;
        this.batteryGain = 20;
        this.healthGain = 10;
        this.ringValue = 1;
        this.cooldownReduceSec = 0.45;
    }

    update(dt, worldMultiplier = 1.0) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        this.y = this.baseY + Math.sin(this.age * this.frequency) * this.amplitude;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.shadowColor = "#f97316";
        ctx.shadowBlur = 18;
        ctx.fillStyle = "#fbbf24";
        ctx.strokeStyle = "#fef9c3";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -this.radius);
        ctx.lineTo(this.radius * 0.72, 0);
        ctx.lineTo(0, this.radius);
        ctx.lineTo(-this.radius * 0.72, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }
}

export class CrystalSpireObstacle extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.CRYSTAL_SPIRE, x, y, spec.speed || 288);
        this.anchor = spec.anchor === "top" ? "top" : "bottom";
        this.width = spec.width || 56;
        this.spireHeight = spec.height || 185;
        this.canvasHeight = canvasHeight;
        this.damage = 28;
    }

    update(dt, worldMultiplier = 1.0) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
    }

    getCollisionDescriptors() {
        const yTop = this.anchor === "top" ? 0 : this.canvasHeight - this.spireHeight;
        return [{ kind: "rect", x: this.x - this.width * 0.42, y: yTop, width: this.width * 0.84, height: this.spireHeight }];
    }

    draw(ctx) {
        const halfW = this.width * 0.5;
        const baseY = this.anchor === "top" ? 0 : this.canvasHeight;
        const tipY = this.anchor === "top" ? this.spireHeight : this.canvasHeight - this.spireHeight;
        ctx.save();
        ctx.globalAlpha = this.hitResolved ? 0.45 : 1.0;

        const prism = ctx.createLinearGradient(this.x - halfW, baseY, this.x + halfW, tipY);
        prism.addColorStop(0, "#1e1b4b");
        prism.addColorStop(0.5, "#a855f7");
        prism.addColorStop(1, "#38bdf8");
        ctx.fillStyle = prism;
        ctx.strokeStyle = "#f0f9ff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.x - halfW, baseY);
        ctx.lineTo(this.x, tipY);
        ctx.lineTo(this.x + halfW, baseY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }
}

export class ReflectiveBarrierObstacle extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.REFLECTIVE_BARRIER, x, y, spec.speed || 292);
        this.length = spec.width || 134;
        this.thickness = spec.height || 16;
        this.angularSpeed = spec.angularSpeed ?? 2.2;
        this.amplitude = spec.amplitude ?? 44;
        this.frequency = spec.frequency ?? 1.9;
        this.angle = 0.4;
        this.canvasHeight = canvasHeight;
        this.isReflective = true;
        this.damage = 28;
    }

    update(dt, worldMultiplier = 1.0) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        this.y = this.baseY + Math.sin(this.age * this.frequency) * this.amplitude;
        this.angle = (this.angle + this.angularSpeed * dt) % (Math.PI * 2);
    }

    getEndpoints() {
        const half = this.length * 0.5;
        const dx = Math.cos(this.angle) * half;
        const dy = Math.sin(this.angle) * half;
        return { x1: this.x - dx, y1: this.y - dy, x2: this.x + dx, y2: this.y + dy, halfThickness: this.thickness * 0.5 };
    }

    getCollisionDescriptors() {
        return [{ kind: "segment", ...this.getEndpoints() }];
    }

    draw(ctx) {
        const half = this.length * 0.5;
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        ctx.globalAlpha = this.hitResolved ? 0.45 : 1.0;

        ctx.shadowColor = "#e0f2fe";
        ctx.shadowBlur = 16;
        const grad = ctx.createLinearGradient(-half, 0, half, 0);
        grad.addColorStop(0, "#38bdf8");
        grad.addColorStop(0.5, "#f8fafc");
        grad.addColorStop(1, "#e879f9");
        ctx.fillStyle = grad;
        ctx.fillRect(-half, -this.thickness * 0.5, this.length, this.thickness);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.strokeRect(-half, -this.thickness * 0.5, this.length, this.thickness);
        ctx.restore();
    }
}

export class CrystalHiddenPathObstacle extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.CRYSTAL_HIDDEN_PATH, x, y, spec.speed || 284);
        this.width = spec.width || 168;
        this.canvasHeight = canvasHeight;
        this.damage = 28;
        this.bonusAwarded = false;
    }

    update(dt, worldMultiplier = 1.0) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
    }

    getCollisionDescriptors() {
        const left = this.x - this.width * 0.5;
        // Concealed upper secret passage (y: 42..135) + main lower corridor (y: 270..450) separated by middle crystal block
        return [
            { kind: "rect", x: left, y: 0, width: this.width, height: 38 },
            { kind: "rect", x: left, y: 138, width: this.width, height: 132 },
            { kind: "rect", x: left, y: 454, width: this.width, height: this.canvasHeight - 454 }
        ];
    }

    draw(ctx) {
        const rects = this.getCollisionDescriptors();
        ctx.save();
        ctx.globalAlpha = this.hitResolved ? 0.45 : 1.0;
        for (const r of rects) {
            ctx.fillStyle = "#2e1065";
            ctx.strokeStyle = "#e879f9";
            ctx.lineWidth = 2;
            ctx.fillRect(r.x, r.y, r.width, r.height);
            ctx.strokeRect(r.x, r.y, r.width, r.height);
        }
        // Subtle shimmer hint inside secret upper crystal passage
        ctx.fillStyle = "rgba(56, 189, 248, 0.14)";
        ctx.fillRect(this.x - this.width * 0.5, 42, this.width, 92);
        ctx.restore();
    }
}

export class BlackHoleZoneObstacle extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.BLACK_HOLE_ZONE, x, y, spec.speed || 270);
        this.fieldRadius = spec.radius || 195;
        this.strength = spec.strength || 340;
        this.amplitude = spec.amplitude ?? 26;
        this.frequency = spec.frequency ?? 1.2;
        this.canvasHeight = canvasHeight;
        this.isForceZone = true;
        this.damage = 0;
    }

    update(dt, worldMultiplier = 1.0) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
        this.y = this.baseY + Math.sin(this.age * this.frequency) * this.amplitude;
    }

    getCollisionDescriptors() {
        return [];
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        const grad = ctx.createRadialGradient(0, 0, 16, 0, 0, this.fieldRadius);
        grad.addColorStop(0, "rgba(0, 0, 0, 0.95)");
        grad.addColorStop(0.28, "rgba(251, 146, 60, 0.42)");
        grad.addColorStop(0.65, "rgba(168, 85, 247, 0.16)");
        grad.addColorStop(1, "rgba(15, 23, 42, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, this.fieldRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.rotate(this.age * 2.2);
        ctx.strokeStyle = "rgba(253, 224, 71, 0.72)";
        ctx.lineWidth = 2.4;
        ctx.setLineDash([12, 8]);
        ctx.beginPath();
        ctx.arc(0, 0, this.fieldRadius * 0.48, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = "#000000";
        ctx.strokeStyle = "#f97316";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }
}

export class SkySentinelBoss extends BaseWorldObject {
    constructor(id, x, y, spec, canvasHeight = 540) {
        super(id, OBSTACLE_TYPES.SKY_BOSS, x, y, spec.speed || 42);
        this.radius = spec.radius || 44;
        this.amplitude = spec.amplitude ?? 125;
        this.frequency = spec.frequency ?? 1.45;
        this.cycleSec = Math.max(2.0, spec.cycleSec || 3.0);
        this.hoverLimitSec = spec.hoverDurationSec || 14.0;
        this.stunTimer = 0;
        this.canvasHeight = canvasHeight;
        this.damage = 36;
        this.batteryDrain = 8;
        this.hoverX = spec.hoverX || 760;
    }

    stagger(durationSec = 2.2) {
        this.stunTimer = Math.max(this.stunTimer, durationSec);
    }

    getPhase() {
        if (this.stunTimer > 0) return "staggered";
        const phase = (this.age % this.cycleSec) / this.cycleSec;
        if (phase < 0.42) return "patrol";
        if (phase < 0.65) return "charging";
        return "firing";
    }

    update(dt, worldMultiplier = 1.0) {
        this.age += dt;
        if (this.stunTimer > 0) this.stunTimer = Math.max(0, this.stunTimer - dt);

        if (this.age < this.hoverLimitSec) {
            this.x += (this.hoverX - this.x) * Math.min(1, 3.2 * dt);
        } else {
            this.x -= 260 * worldMultiplier * dt;
        }
        this.y = this.baseY + Math.sin(this.age * this.frequency) * this.amplitude;
    }

    getCollisionDescriptors() {
        const boxes = [{
            kind: "rect",
            x: this.x - this.radius * 0.85,
            y: this.y - this.radius * 0.85,
            width: this.radius * 1.7,
            height: this.radius * 1.7
        }];
        if (this.getPhase() === "firing") {
            boxes.push({
                kind: "rect",
                x: 0,
                y: this.y - 16,
                width: this.x - this.radius * 0.6,
                height: 32
            });
        }
        return boxes;
    }

    draw(ctx) {
        const phase = this.getPhase();
        ctx.save();
        ctx.globalAlpha = this.hitResolved ? 0.5 : 1.0;

        // Telegraph lock-on or active full-width crimson plasma lance
        if (phase === "charging") {
            ctx.strokeStyle = "rgba(250, 204, 21, 0.72)";
            ctx.lineWidth = 2;
            ctx.setLineDash([8, 6]);
            ctx.beginPath();
            ctx.moveTo(0, this.y);
            ctx.lineTo(this.x - this.radius, this.y);
            ctx.stroke();
            ctx.setLineDash([]);
        } else if (phase === "firing") {
            const beam = ctx.createLinearGradient(0, this.y - 18, 0, this.y + 18);
            beam.addColorStop(0, "rgba(244, 63, 94, 0.2)");
            beam.addColorStop(0.5, "#fef08a");
            beam.addColorStop(1, "rgba(244, 63, 94, 0.2)");
            ctx.fillStyle = beam;
            ctx.fillRect(0, this.y - 16, this.x - this.radius * 0.6, 32);
        }

        // Boss citadel chassis + sovereign golden wings
        ctx.translate(this.x, this.y);
        ctx.shadowColor = phase === "staggered" ? "#818cf8" : "#facc15";
        ctx.shadowBlur = 22;

        ctx.fillStyle = "#1e293b";
        ctx.strokeStyle = phase === "staggered" ? "#a5b4fc" : "#facc15";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-this.radius, 0);
        ctx.lineTo(-14, -this.radius * 0.9);
        ctx.lineTo(this.radius * 0.9, -22);
        ctx.lineTo(this.radius * 0.9, 22);
        ctx.lineTo(-14, this.radius * 0.9);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Central glowing sovereign core
        ctx.fillStyle = phase === "firing" ? "#fb7185" : phase === "staggered" ? "#6366f1" : "#fde047";
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#f8fafc";
        ctx.font = "700 10px 'Orbitron', 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(phase === "staggered" ? "STUNNED" : "SKY SENTINEL", 0, -this.radius - 10);
        ctx.restore();
    }
}

/* ==================== FINISH LINE GATE ==================== */

export class FinishLineGate {
    constructor(canvasWidth = 960, canvasHeight = 540, speed = 210, style = "default") {
        this.x = canvasWidth + 70;
        this.canvasHeight = canvasHeight;
        this.speed = speed;
        this.style = style || "default";
        this.age = 0;
        this.crossed = false;
    }

    update(dt, worldMultiplier = 1.0) {
        this.age += dt;
        this.x -= this.speed * worldMultiplier * dt;
    }

    hasCrossed(droneX) {
        return !this.crossed && droneX >= this.x - 10;
    }

    draw(ctx) {
        if (this.style === "cyber_portal") {
            this.drawCyberPortal(ctx);
            return;
        }
        if (this.style === "ice_arch") {
            this.drawIceArch(ctx);
            return;
        }
        if (this.style === "canopy_gate") {
            this.drawCanopyGate(ctx);
            return;
        }
        if (this.style === "factory_airlock") {
            this.drawFactoryAirlock(ctx);
            return;
        }
        if (this.style === "orbital_warp") {
            this.drawOrbitalWarp(ctx);
            return;
        }
        if (this.style === "magnetic_gate") {
            this.drawMagneticGate(ctx);
            return;
        }
        if (this.style === "phantom_portal") {
            this.drawPhantomPortal(ctx);
            return;
        }
        if (this.style === "volcano_vent") {
            this.drawStyledFinishGate(ctx, "CALDERA EXIT", "rgba(251, 146, 60, 0.36)", "#fb923c", "#fef08a");
            return;
        }
        if (this.style === "abyssal_lock") {
            this.drawStyledFinishGate(ctx, "ABYSSAL LOCK", "rgba(45, 212, 191, 0.36)", "#2dd4bf", "#ccfbf1");
            return;
        }
        if (this.style === "cyber_core") {
            this.drawStyledFinishGate(ctx, "CYBER CORE", "rgba(34, 211, 238, 0.38)", "#22d3ee", "#ecfeff");
            return;
        }
        if (this.style === "gravity_singularity") {
            this.drawStyledFinishGate(ctx, "EVENT HORIZON", "rgba(192, 132, 252, 0.38)", "#c084fc", "#f5d0fe");
            return;
        }
        if (this.style === "citadel_beacon") {
            this.drawStyledFinishGate(ctx, "CITADEL GATE", "rgba(250, 204, 21, 0.38)", "#facc15", "#fef9c3");
            return;
        }
        if (this.style === "lightning_pylon") {
            this.drawStyledFinishGate(ctx, "STORM NEXUS", "rgba(125, 211, 252, 0.38)", "#38bdf8", "#e0f2fe");
            return;
        }
        if (this.style === "spectral_arch") {
            this.drawStyledFinishGate(ctx, "SPECTRAL ARCH", "rgba(167, 139, 250, 0.38)", "#a78bfa", "#f5f3ff");
            return;
        }
        if (this.style === "chrono_gate") {
            this.drawStyledFinishGate(ctx, "CHRONO GATE", "rgba(250, 204, 21, 0.38)", "#fde047", "#fef9c3");
            return;
        }
        if (this.style === "storm_nexus") {
            this.drawStyledFinishGate(ctx, "FLUX CORE", "rgba(232, 121, 249, 0.38)", "#e879f9", "#fae8ff");
            return;
        }
        if (this.style === "dragon_shrine") {
            this.drawStyledFinishGate(ctx, "DRAGON SHRINE", "rgba(249, 115, 22, 0.42)", "#fb923c", "#fef08a");
            return;
        }
        if (this.style === "crystal_prism") {
            this.drawStyledFinishGate(ctx, "PRISM ARCH", "rgba(232, 121, 249, 0.40)", "#e879f9", "#fae8ff");
            return;
        }
        if (this.style === "metro_skyway") {
            this.drawStyledFinishGate(ctx, "METRO NEXUS", "rgba(34, 211, 238, 0.40)", "#22d3ee", "#ecfeff");
            return;
        }
        if (this.style === "singularity_warp") {
            this.drawStyledFinishGate(ctx, "HORIZON WARP", "rgba(251, 146, 60, 0.42)", "#fb923c", "#ffedd5");
            return;
        }
        if (this.style === "arena_championship") {
            this.drawStyledFinishGate(ctx, "ARENA EXIT", "rgba(244, 63, 94, 0.42)", "#fb7185", "#ffe4e6");
            return;
        }
        if (this.style === "sky_crown_finale") {
            this.drawStyledFinishGate(ctx, "VICTORY CROWN", "rgba(250, 204, 21, 0.48)", "#facc15", "#fef9c3");
            return;
        }
        const topY = 34;
        const bottomY = this.canvasHeight - 34;
        const colW = 14;
        const rows = Math.floor((bottomY - topY) / 18);
        const rowH = (bottomY - topY) / rows;
        const pulse = 0.65 + 0.35 * Math.sin(this.age * 7);

        ctx.save();
        // Vertical radiant finish aura
        const aura = ctx.createLinearGradient(this.x - 36, 0, this.x + 36, 0);
        aura.addColorStop(0, "rgba(52, 211, 153, 0)");
        aura.addColorStop(0.5, `rgba(52, 211, 153, ${0.26 * pulse})`);
        aura.addColorStop(1, "rgba(52, 211, 153, 0)");
        ctx.fillStyle = aura;
        ctx.fillRect(this.x - 36, topY, 72, bottomY - topY);

        // Two-column animated checkered finish strip
        for (let r = 0; r < rows; r++) {
            const y = topY + r * rowH;
            for (let c = 0; c < 2; c++) {
                const isLight = (r + c) % 2 === 0;
                ctx.fillStyle = isLight ? "rgba(248, 250, 252, 0.94)" : "rgba(15, 23, 42, 0.92)";
                ctx.fillRect(this.x - colW + c * colW, y, colW, rowH + 0.5);
            }
        }

        // Neon green framing rails
        ctx.strokeStyle = "#34d399";
        ctx.lineWidth = 3;
        ctx.shadowColor = "#34d399";
        ctx.shadowBlur = 14;
        ctx.strokeRect(this.x - colW, topY, colW * 2, bottomY - topY);

        // Beacon caps
        for (const capY of [topY, bottomY]) {
            ctx.fillStyle = "#064e3b";
            ctx.beginPath();
            ctx.arc(this.x, capY, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }

        // Clear "FINISH" pennant header
        ctx.shadowBlur = 10;
        ctx.fillStyle = "rgba(6, 78, 59, 0.94)";
        ctx.fillRect(this.x - 52, topY + 10, 104, 24);
        ctx.strokeStyle = "#6ee7b7";
        ctx.lineWidth = 1.8;
        ctx.strokeRect(this.x - 52, topY + 10, 104, 24);
        ctx.fillStyle = "#ecfdf5";
        ctx.font = "700 12px 'Orbitron', 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("FINISH LINE", this.x, topY + 26);
        ctx.restore();
    }

    drawCyberPortal(ctx) {
        const topY = 30;
        const bottomY = this.canvasHeight - 64;
        const centerY = (topY + bottomY) * 0.5;
        const pulse = 0.65 + 0.35 * Math.sin(this.age * 8);

        ctx.save();
        // Vertical holographic docking beam
        const aura = ctx.createLinearGradient(this.x - 44, 0, this.x + 44, 0);
        aura.addColorStop(0, "rgba(232, 121, 249, 0)");
        aura.addColorStop(0.5, `rgba(232, 121, 249, ${0.32 * pulse})`);
        aura.addColorStop(1, "rgba(34, 211, 238, 0)");
        ctx.fillStyle = aura;
        ctx.fillRect(this.x - 44, topY, 88, bottomY - topY);

        // Twin plasma pylons flanking the portal
        ctx.strokeStyle = "#22d3ee";
        ctx.shadowColor = "#22d3ee";
        ctx.shadowBlur = 16;
        ctx.lineWidth = 4;
        ctx.strokeRect(this.x - 14, topY, 28, bottomY - topY);

        // Rotating futuristic holographic portal core at center altitude
        ctx.translate(this.x, centerY);
        ctx.rotate(this.age * 2.2);
        ctx.strokeStyle = "#e879f9";
        ctx.shadowColor = "#e879f9";
        ctx.lineWidth = 3;
        ctx.setLineDash([12, 8]);
        ctx.beginPath();
        ctx.arc(0, 0, 56, 0, Math.PI * 2);
        ctx.stroke();

        ctx.rotate(-this.age * 4.0);
        ctx.strokeStyle = "#67e8f9";
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, 36, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.rotate(this.age * 1.8);
        ctx.translate(-this.x, -centerY);

        // Overhead neon cyberpunk terminal header
        ctx.shadowBlur = 12;
        ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
        ctx.fillRect(this.x - 74, topY + 6, 148, 26);
        ctx.strokeStyle = "#e879f9";
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x - 74, topY + 6, 148, 26);
        ctx.fillStyle = "#f5d0fe";
        ctx.font = "700 11px 'Orbitron', 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("CYBERPORT FINISH", this.x, topY + 23);
        ctx.restore();
    }

    drawIceArch(ctx) {
        const topY = 32;
        const bottomY = this.canvasHeight - 54;
        const pulse = 0.65 + 0.35 * Math.sin(this.age * 7);

        ctx.save();
        const aura = ctx.createLinearGradient(this.x - 42, 0, this.x + 42, 0);
        aura.addColorStop(0, "rgba(103, 232, 249, 0)");
        aura.addColorStop(0.5, `rgba(186, 230, 253, ${0.34 * pulse})`);
        aura.addColorStop(1, "rgba(103, 232, 249, 0)");
        ctx.fillStyle = aura;
        ctx.fillRect(this.x - 42, topY, 84, bottomY - topY);

        // Crystal frost arch pillars
        ctx.strokeStyle = "#e0f2fe";
        ctx.shadowColor = "#67e8f9";
        ctx.shadowBlur = 16;
        ctx.lineWidth = 3.5;
        ctx.strokeRect(this.x - 14, topY, 28, bottomY - topY);

        ctx.fillStyle = "rgba(14, 116, 144, 0.92)";
        ctx.fillRect(this.x - 68, topY + 8, 136, 26);
        ctx.strokeStyle = "#a5f3fc";
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x - 68, topY + 8, 136, 26);

        ctx.fillStyle = "#f0f9ff";
        ctx.font = "700 11px 'Orbitron', 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("GLACIER FINISH", this.x, topY + 25);
        ctx.restore();
    }

    drawCanopyGate(ctx) {
        const topY = 28;
        const bottomY = this.canvasHeight - 28;
        const pulse = 0.65 + 0.35 * Math.sin(this.age * 7);

        ctx.save();
        const aura = ctx.createLinearGradient(this.x - 44, 0, this.x + 44, 0);
        aura.addColorStop(0, "rgba(52, 211, 153, 0)");
        aura.addColorStop(0.5, `rgba(134, 239, 172, ${0.32 * pulse})`);
        aura.addColorStop(1, "rgba(250, 204, 21, 0)");
        ctx.fillStyle = aura;
        ctx.fillRect(this.x - 44, topY, 88, bottomY - topY);

        // Vine-wrapped temple stone pillars
        ctx.fillStyle = "#14532d";
        ctx.strokeStyle = "#facc15";
        ctx.shadowColor = "#34d399";
        ctx.shadowBlur = 14;
        ctx.lineWidth = 3;
        ctx.strokeRect(this.x - 14, topY, 28, bottomY - topY);

        ctx.fillStyle = "rgba(5, 46, 22, 0.94)";
        ctx.fillRect(this.x - 68, topY + 8, 136, 26);
        ctx.strokeStyle = "#4ade80";
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x - 68, topY + 8, 136, 26);

        ctx.fillStyle = "#fef08a";
        ctx.font = "700 11px 'Orbitron', 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("CANOPY ESCAPE", this.x, topY + 25);
        ctx.restore();
    }

    drawFactoryAirlock(ctx) {
        const topY = 26;
        const bottomY = this.canvasHeight - 52;
        const pulse = 0.65 + 0.35 * Math.sin(this.age * 8);

        ctx.save();
        const aura = ctx.createLinearGradient(this.x - 42, 0, this.x + 42, 0);
        aura.addColorStop(0, "rgba(249, 115, 22, 0)");
        aura.addColorStop(0.5, `rgba(251, 146, 60, ${0.32 * pulse})`);
        aura.addColorStop(1, "rgba(250, 204, 21, 0)");
        ctx.fillStyle = aura;
        ctx.fillRect(this.x - 42, topY, 84, bottomY - topY);

        ctx.strokeStyle = "#f97316";
        ctx.shadowColor = "#fb923c";
        ctx.shadowBlur = 16;
        ctx.lineWidth = 3.5;
        ctx.strokeRect(this.x - 16, topY, 32, bottomY - topY);

        ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
        ctx.fillRect(this.x - 72, topY + 8, 144, 26);
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x - 72, topY + 8, 144, 26);

        ctx.fillStyle = "#fef08a";
        ctx.font = "700 11px 'Orbitron', 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("AIRLOCK FINISH", this.x, topY + 25);
        ctx.restore();
    }

    drawOrbitalWarp(ctx) {
        const topY = 28;
        const bottomY = this.canvasHeight - 28;
        const centerY = (topY + bottomY) * 0.5;
        const pulse = 0.65 + 0.35 * Math.sin(this.age * 7);

        ctx.save();
        const aura = ctx.createLinearGradient(this.x - 48, 0, this.x + 48, 0);
        aura.addColorStop(0, "rgba(56, 189, 248, 0)");
        aura.addColorStop(0.5, `rgba(168, 85, 247, ${0.34 * pulse})`);
        aura.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.fillStyle = aura;
        ctx.fillRect(this.x - 48, topY, 96, bottomY - topY);

        ctx.translate(this.x, centerY);
        ctx.rotate(this.age * 1.9);
        ctx.strokeStyle = "#38bdf8";
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 18;
        ctx.lineWidth = 3.5;
        ctx.setLineDash([16, 10]);
        ctx.beginPath();
        ctx.arc(0, 0, 68, 0, Math.PI * 2);
        ctx.stroke();

        ctx.rotate(-this.age * 3.6);
        ctx.strokeStyle = "#c084fc";
        ctx.setLineDash([8, 8]);
        ctx.beginPath();
        ctx.arc(0, 0, 44, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.rotate(this.age * 1.7);
        ctx.translate(-this.x, -centerY);

        ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
        ctx.fillRect(this.x - 66, topY + 8, 132, 26);
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x - 66, topY + 8, 132, 26);

        ctx.fillStyle = "#e0f2fe";
        ctx.font = "700 11px 'Orbitron', 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("WARP FINISH", this.x, topY + 25);
        ctx.restore();
    }

    drawMagneticGate(ctx) {
        const topY = 26;
        const bottomY = this.canvasHeight - 26;
        const pulse = 0.65 + 0.35 * Math.sin(this.age * 7);
        ctx.save();

        const fieldGrad = ctx.createLinearGradient(this.x - 42, 0, this.x + 42, 0);
        fieldGrad.addColorStop(0, "rgba(34, 211, 238, 0)");
        fieldGrad.addColorStop(0.5, `rgba(232, 121, 249, ${0.34 * pulse})`);
        fieldGrad.addColorStop(1, "rgba(34, 211, 238, 0)");
        ctx.fillStyle = fieldGrad;
        ctx.fillRect(this.x - 42, topY, 84, bottomY - topY);

        // Opposing cyan North / magenta South superconducting pylons
        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = "#22d3ee";
        ctx.lineWidth = 3;
        ctx.fillRect(this.x - 24, topY, 20, 42);
        ctx.strokeRect(this.x - 24, topY, 20, 42);

        ctx.strokeStyle = "#fb7185";
        ctx.fillRect(this.x + 4, bottomY - 42, 20, 42);
        ctx.strokeRect(this.x + 4, bottomY - 42, 20, 42);

        ctx.strokeStyle = `rgba(186, 230, 253, ${0.45 + 0.4 * pulse})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let y = topY + 42; y <= bottomY - 42; y += 22) {
            const xOff = Math.sin(y * 0.05 + this.age * 9) * 10;
            if (y === topY + 42) ctx.moveTo(this.x + xOff, y);
            else ctx.lineTo(this.x + xOff, y);
        }
        ctx.stroke();

        ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
        ctx.fillRect(this.x - 66, topY + 8, 132, 26);
        ctx.strokeStyle = "#e879f9";
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x - 66, topY + 8, 132, 26);
        ctx.fillStyle = "#f5d0fe";
        ctx.font = "700 11px 'Orbitron', 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("MAGNETIC GATE", this.x, topY + 25);
        ctx.restore();
    }

    drawPhantomPortal(ctx) {
        const topY = 26;
        const bottomY = this.canvasHeight - 26;
        const centerY = this.canvasHeight * 0.5;
        const pulse = 0.65 + 0.35 * Math.sin(this.age * 8);
        ctx.save();

        // High-contrast emerald extraction barrier sealing out Phantom Pursuer
        const aura = ctx.createLinearGradient(this.x - 40, 0, this.x + 40, 0);
        aura.addColorStop(0, "rgba(16, 185, 129, 0)");
        aura.addColorStop(0.5, `rgba(52, 211, 153, ${0.4 * pulse})`);
        aura.addColorStop(1, "rgba(16, 185, 129, 0)");
        ctx.fillStyle = aura;
        ctx.fillRect(this.x - 40, topY, 80, bottomY - topY);

        ctx.translate(this.x, centerY);
        ctx.rotate(this.age * 2.2);
        ctx.strokeStyle = "#34d399";
        ctx.lineWidth = 4;
        ctx.setLineDash([12, 8]);
        ctx.beginPath();
        ctx.arc(0, 0, 56, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.rotate(-this.age * 2.2);
        ctx.translate(-this.x, -centerY);

        ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
        ctx.fillRect(this.x - 70, topY + 8, 140, 26);
        ctx.strokeStyle = "#34d399";
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x - 70, topY + 8, 140, 26);
        ctx.fillStyle = "#ecfdf5";
        ctx.font = "700 11px 'Orbitron', 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("ESCAPE PORTAL", this.x, topY + 25);
        ctx.restore();
    }

    drawStyledFinishGate(ctx, badgeLabel, beamRgba, borderColor, textColor) {
        const topY = 26;
        const bottomY = this.canvasHeight - 26;
        const pulse = 0.65 + 0.35 * Math.sin(this.age * 7);
        ctx.save();

        const aura = ctx.createLinearGradient(this.x - 42, 0, this.x + 42, 0);
        aura.addColorStop(0, "rgba(0, 0, 0, 0)");
        aura.addColorStop(0.5, beamRgba);
        aura.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = aura;
        ctx.fillRect(this.x - 42, topY, 84, bottomY - topY);

        ctx.strokeStyle = borderColor;
        ctx.shadowColor = borderColor;
        ctx.shadowBlur = 16 * pulse;
        ctx.lineWidth = 3.2;
        ctx.strokeRect(this.x - 14, topY, 28, bottomY - topY);

        ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
        ctx.fillRect(this.x - 72, topY + 8, 144, 26);
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x - 72, topY + 8, 144, 26);
        ctx.fillStyle = textColor;
        ctx.font = "700 11px 'Orbitron', 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(badgeLabel, this.x, topY + 25);
        ctx.restore();
    }
}

/* ==================== FACTORIES & CONFIGURABLE SCHEDULER ==================== */

export function createObstacleFromSpec(id, x, canvasHeight, spec) {
    const y = Math.max(46, Math.min(canvasHeight - 46, (spec.yRatio ?? 0.5) * canvasHeight));
    switch (spec.type) {
        case OBSTACLE_TYPES.ROTATING_BARRIER:
            return new RotatingBarrier(id, x, y, spec);
        case OBSTACLE_TYPES.MOVING_PLATFORM:
            return new MovingPlatform(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.LASER_GATE:
            return new LaserGate(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.ELECTRIC_OBSTACLE:
            return new ElectricObstacle(id, x, y, spec);
        case OBSTACLE_TYPES.CLIFF_OBSTACLE:
            return new CliffObstacle(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.TRAFFIC_VEHICLE:
            return new TrafficVehicle(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.BUILDING_PASSAGE:
            return new BuildingPassage(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.SAND_VORTEX:
            return new SandVortexObstacle(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.CACTUS_OBSTACLE:
            return new CactusObstacle(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.ICE_SPIKE:
            return new IceSpikeObstacle(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.ICE_PLATFORM:
            return new IcePlatform(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.FROZEN_TUNNEL:
            return new FrozenTunnel(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.MOVING_BRANCH:
            return new MovingBranchObstacle(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.HANGING_VINE:
            return new HangingVineObstacle(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.JUNGLE_PATH:
            return new JunglePath(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.MECHANICAL_DOOR:
            return new MechanicalDoor(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.STEAM_VENT:
            return new SteamVentObstacle(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.ASTEROID:
            return new AsteroidObstacle(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.FLOATING_DEBRIS:
            return new FloatingDebrisObstacle(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.MAGNETIC_ZONE:
            return new MagneticZoneObstacle(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.FLOATING_METAL:
            return new FloatingMetalObstacle(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.MAGNETIC_PATHWAY:
            return new MagneticPathwayObstacle(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.ESCAPE_CORRIDOR:
            return new EscapeCorridorObstacle(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.FALLING_ROCK:
            return new FallingRockObstacle(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.LAVA_GEYSER:
            return new LavaGeyserObstacle(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.CYBER_PASSAGE:
            return new CyberPassageObstacle(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.GRAVITY_ZONE:
            return new GravityZoneObstacle(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.SECURITY_BARRIER:
            return new SecurityBarrierObstacle(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.MOVING_GATE:
            return new MovingGateObstacle(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.TIMED_ELECTRIC_BARRIER:
            return new TimedElectricBarrierObstacle(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.DISAPPEARING_PLATFORM:
            return new DisappearingPlatformObstacle(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.PHANTOM_OBSTACLE:
            return new PhantomObstacle(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.SLOW_MOTION_ZONE:
            return new SlowMotionZoneObstacle(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.DRAGON_OBSTACLE:
            return new DragonObstacle(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.CRYSTAL_SPIRE:
            return new CrystalSpireObstacle(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.REFLECTIVE_BARRIER:
            return new ReflectiveBarrierObstacle(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.CRYSTAL_HIDDEN_PATH:
            return new CrystalHiddenPathObstacle(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.BLACK_HOLE_ZONE:
            return new BlackHoleZoneObstacle(id, x, y, spec, canvasHeight);
        case OBSTACLE_TYPES.SKY_BOSS:
            return new SkySentinelBoss(id, x, y, spec, canvasHeight);
        default:
            return new MovingPlatform(id, x, y, spec, canvasHeight);
    }
}

export function createCollectibleFromSpec(id, x, canvasHeight, spec, accentColor) {
    const y = Math.max(46, Math.min(canvasHeight - 46, (spec.yRatio ?? 0.5) * canvasHeight));
    switch (spec.type) {
        case COLLECTIBLE_TYPES.ENERGY_RING:
            return new EnergyRing(id, x, y, spec, accentColor);
        case COLLECTIBLE_TYPES.COIN:
            return new Coin(id, x, y, spec);
        case COLLECTIBLE_TYPES.BATTERY_PACK:
            return new BatteryPack(id, x, y, spec);
        case COLLECTIBLE_TYPES.BONUS_COLLECTIBLE:
            return new BonusCollectible(id, x, y, spec);
        case COLLECTIBLE_TYPES.CHARGING_STATION:
            return new ChargingStation(id, x, y, spec);
        case COLLECTIBLE_TYPES.HIDDEN_ENERGY:
            return new HiddenEnergyCollectible(id, x, y, spec);
        case COLLECTIBLE_TYPES.DOOR_SWITCH:
            return new DoorSwitch(id, x, y, spec);
        case COLLECTIBLE_TYPES.ENERGY_CRYSTAL:
            return new EnergyCrystalCollectible(id, x, y, spec);
        case COLLECTIBLE_TYPES.MAGNETIC_SWITCH:
            return new MagneticSwitchCollectible(id, x, y, spec);
        case COLLECTIBLE_TYPES.MAGNETIC_ORB:
            return new MagneticOrbCollectible(id, x, y, spec);
        case COLLECTIBLE_TYPES.TIME_SWITCH:
            return new TimeSwitchCollectible(id, x, y, spec);
        case COLLECTIBLE_TYPES.DRAGON_RELIC:
            return new DragonRelicCollectible(id, x, y, spec);
        default:
            return new EnergyRing(id, x, y, spec, accentColor);
    }
}

/**
 * Schedules configurable level obstacle & collectible placements across waves.
 */
export class LevelPlacementScheduler {
    constructor(level, canvasWidth = 960, canvasHeight = 540) {
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.nextId = 1;
        this.configure(level);
    }

    configure(level) {
        this.level = level || {};
        this.accentColor = this.level.accentColor || "#38bdf8";
        this.obstacleSpecs = Array.isArray(this.level.obstaclePlacements) && this.level.obstaclePlacements.length > 0
            ? this.level.obstaclePlacements
            : [
                { type: OBSTACLE_TYPES.MOVING_PLATFORM, delaySec: 1.4, yRatio: 0.7, width: 92, height: 22, speed: 215, amplitude: 42, frequency: 1.9 },
                { type: OBSTACLE_TYPES.ROTATING_BARRIER, delaySec: 3.1, yRatio: 0.36, width: 118, height: 12, speed: 225, angularSpeed: 1.8 },
                { type: OBSTACLE_TYPES.LASER_GATE, delaySec: 4.9, yRatio: 0.5, width: 26, height: 190, speed: 210, cycleSec: 2.8, activeRatio: 0.45 },
                { type: OBSTACLE_TYPES.ELECTRIC_OBSTACLE, delaySec: 6.6, yRatio: 0.68, width: 96, height: 18, speed: 225, angularSpeed: 0.4, amplitude: 18, frequency: 2.2 }
            ];

        this.collectibleSpecs = Array.isArray(this.level.collectiblePlacements) && this.level.collectiblePlacements.length > 0
            ? this.level.collectiblePlacements
            : [
                { type: COLLECTIBLE_TYPES.ENERGY_RING, delaySec: 0.5, yRatio: 0.48, radius: 22, speed: 215 },
                { type: COLLECTIBLE_TYPES.COIN, delaySec: 1.1, yRatio: 0.32, radius: 13, speed: 215 },
                { type: COLLECTIBLE_TYPES.BATTERY_PACK, delaySec: 2.7, yRatio: 0.64, radius: 16, speed: 210 },
                { type: COLLECTIBLE_TYPES.BONUS_COLLECTIBLE, delaySec: 5.6, yRatio: 0.26, radius: 17, speed: 220 }
            ];

        const maxObsDelay = Math.max(...this.obstacleSpecs.map((s) => s.delaySec || 1));
        const maxColDelay = Math.max(...this.collectibleSpecs.map((s) => s.delaySec || 1));
        this.waveDurationSec = Math.max(6.8, maxObsDelay + 1.2, maxColDelay + 1.0);
        this.reset();
    }

    reset() {
        this.elapsedSec = 0;
        this.waveIndex = 0;
        this.spawnedObsInWave = new Set();
        this.spawnedColInWave = new Set();
        this.nextId = 1;
    }

    step(dt, obstaclesOut, collectiblesOut) {
        this.elapsedSec += dt;
        while (this.elapsedSec >= this.waveDurationSec) {
            this.elapsedSec -= this.waveDurationSec;
            this.waveIndex += 1;
            this.spawnedObsInWave.clear();
            this.spawnedColInWave.clear();
        }

        const spawnX = this.canvasWidth + 55;
        const yJitter = this.waveIndex === 0 ? 0 : (((this.waveIndex % 3) - 1) * 0.08);
        const speedBoost = this.level.progressiveTempo ? (1 + Math.min(0.24, this.waveIndex * 0.08)) : 1.0;
        const cycleScale = this.level.progressiveTempo ? Math.max(0.76, 1 - this.waveIndex * 0.07) : 1.0;

        this.obstacleSpecs.forEach((spec, idx) => {
            if (!this.spawnedObsInWave.has(idx) && this.elapsedSec >= (spec.delaySec ?? 0)) {
                this.spawnedObsInWave.add(idx);
                const adjustedSpec = {
                    ...spec,
                    speed: Math.round((spec.speed || 240) * speedBoost),
                    cycleSec: spec.cycleSec ? spec.cycleSec * cycleScale : spec.cycleSec,
                    yRatio: Math.max(0.18, Math.min(0.82, (spec.yRatio ?? 0.5) + yJitter))
                };
                obstaclesOut.push(createObstacleFromSpec(`obs-${this.nextId++}`, spawnX, this.canvasHeight, adjustedSpec));
            }
        });

        this.collectibleSpecs.forEach((spec, idx) => {
            if (!this.spawnedColInWave.has(idx) && this.elapsedSec >= (spec.delaySec ?? 0)) {
                this.spawnedColInWave.add(idx);
                const adjustedSpec = {
                    ...spec,
                    speed: Math.round((spec.speed || 240) * speedBoost),
                    yRatio: Math.max(0.15, Math.min(0.85, (spec.yRatio ?? 0.5) - yJitter * 0.7))
                };
                collectiblesOut.push(createCollectibleFromSpec(`col-${this.nextId++}`, spawnX, this.canvasHeight, adjustedSpec, this.accentColor));
            }
        });
    }
}
