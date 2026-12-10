/**
 * Modular 2D collision detection and response system for Drone Dash.
 * Detects obstacle collisions (rectangles, rotating bars, laser beams, electric arcs),
 * wall/boundary impacts, and collectible pickups while deduplicating repeated overlap events.
 */
export class CollisionSystem {
    constructor(options = {}) {
        this.wallImpactSpeedThreshold = options.wallImpactSpeedThreshold ?? 175;
        this.wallRestitution = options.wallRestitution ?? 0.42;
        this.wallDamage = options.wallDamage ?? 12;
        this.obstacleDamage = options.obstacleDamage ?? 34;
        this.knockbackSpeed = options.knockbackSpeed ?? 230;

        this.processedCollectibles = new Set();
        this.resolvedObstacles = new Set();
    }

    reset() {
        this.processedCollectibles.clear();
        this.resolvedObstacles.clear();
    }

    circleVsCircle(ax, ay, ar, bx, by, br) {
        const dx = ax - bx;
        const dy = ay - by;
        const maxDist = ar + br;
        return (dx * dx + dy * dy) <= (maxDist * maxDist);
    }

    circleVsRect(cx, cy, cr, rect) {
        const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.width));
        const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.height));
        const dx = cx - closestX;
        const dy = cy - closestY;
        return {
            hit: (dx * dx + dy * dy) <= (cr * cr),
            closestX,
            closestY,
            dx,
            dy
        };
    }

    circleVsSegment(cx, cy, cr, x1, y1, x2, y2, halfThickness = 0) {
        const segDx = x2 - x1;
        const segDy = y2 - y1;
        const segLenSq = segDx * segDx + segDy * segDy;
        let t = 0;
        if (segLenSq > 0.0001) {
            t = Math.max(0, Math.min(1, ((cx - x1) * segDx + (cy - y1) * segDy) / segLenSq));
        }
        const closestX = x1 + t * segDx;
        const closestY = y1 + t * segDy;
        const dx = cx - closestX;
        const dy = cy - closestY;
        const hitRadius = cr + halfThickness;
        return {
            hit: (dx * dx + dy * dy) <= (hitRadius * hitRadius),
            closestX,
            closestY,
            dx,
            dy
        };
    }

    /**
     * Checks and resolves wall/boundary collisions with optional bounce and hull scrape damage.
     */
    resolveWallCollisions(drone, bounds, healthSystem) {
        const minX = bounds.marginX;
        const maxX = bounds.width - bounds.marginX;
        const minY = bounds.marginY;
        const maxY = bounds.height - bounds.marginY;

        let wallHit = null;
        let impactSpeed = 0;

        if (drone.x <= minX) {
            drone.x = minX;
            if (drone.vx < 0) {
                impactSpeed = Math.max(impactSpeed, Math.abs(drone.vx));
                drone.vx = Math.abs(drone.vx) > this.wallImpactSpeedThreshold
                    ? -drone.vx * this.wallRestitution
                    : 0;
                wallHit = "left";
            }
        } else if (drone.x >= maxX) {
            drone.x = maxX;
            if (drone.vx > 0) {
                impactSpeed = Math.max(impactSpeed, Math.abs(drone.vx));
                drone.vx = Math.abs(drone.vx) > this.wallImpactSpeedThreshold
                    ? -drone.vx * this.wallRestitution
                    : 0;
                wallHit = "right";
            }
        }

        if (drone.y <= minY) {
            drone.y = minY;
            if (drone.vy < 0) {
                impactSpeed = Math.max(impactSpeed, Math.abs(drone.vy));
                drone.vy = Math.abs(drone.vy) > this.wallImpactSpeedThreshold
                    ? -drone.vy * this.wallRestitution
                    : 0;
                wallHit = wallHit || "top";
            }
        } else if (drone.y >= maxY) {
            drone.y = maxY;
            if (drone.vy > 0) {
                impactSpeed = Math.max(impactSpeed, Math.abs(drone.vy));
                drone.vy = Math.abs(drone.vy) > this.wallImpactSpeedThreshold
                    ? -drone.vy * this.wallRestitution
                    : 0;
                wallHit = wallHit || "bottom";
            }
        }

        let damageResult = { applied: false, damage: 0, remainingHealth: healthSystem.health, fatal: healthSystem.isDead() };
        if (wallHit && impactSpeed > this.wallImpactSpeedThreshold) {
            damageResult = healthSystem.applyDamage(this.wallDamage, `wall:${wallHit}`, 0.75);
        }

        return {
            collided: wallHit !== null,
            wall: wallHit,
            impactSpeed,
            damageResult
        };
    }

    /**
     * Checks collectible overlaps and deduplicates by collectible ID so each item triggers once.
     */
    resolveCollectibles(drone, collectibles) {
        const collected = [];

        for (let i = collectibles.length - 1; i >= 0; i--) {
            const item = collectibles[i];
            if (item.isStation || item.collected || (item.id && this.processedCollectibles.has(item.id))) {
                continue;
            }
            if (this.circleVsCircle(drone.x, drone.y, drone.radius, item.x, item.y, item.radius)) {
                item.collected = true;
                if (item.id) {
                    this.processedCollectibles.add(item.id);
                }
                collectibles.splice(i, 1);
                collected.push(item);
            }
        }

        return collected;
    }

    /**
     * Continuously recharges battery when the drone enters a Charging Station induction field.
     */
    resolveChargingStations(drone, collectibles, batterySystem, dt) {
        let charging = false;
        let dockedStation = null;
        let firstDockScore = 0;
        let overchargeBonus = 0;

        for (const item of collectibles) {
            if (!item.isStation) {
                continue;
            }
            if (this.circleVsCircle(drone.x, drone.y, drone.radius, item.x, item.y, item.radius)) {
                charging = true;
                item.activeCharging = true;
                dockedStation = item;
                batterySystem.chargeAtStation(item.chargeRatePerSec || 42, dt);
                if (!item.dockedAwarded) {
                    item.dockedAwarded = true;
                    const dockRes = batterySystem.restore(item.dockBonusEnergy || 10, { allowOverchargeBonus: true });
                    overchargeBonus += dockRes.overchargeBonus;
                    firstDockScore += item.dockScore || 30;
                }
            }
        }

        return { charging, dockedStation, firstDockScore, overchargeBonus };
    }

    testObstacleDescriptors(drone, obs) {
        const hitRadius = Math.max(6, drone.radius - 2);
        const descriptors = typeof obs.getCollisionDescriptors === "function"
            ? obs.getCollisionDescriptors()
            : [{ kind: "rect", x: obs.x, y: obs.y, width: obs.width, height: obs.height }];

        for (const desc of descriptors) {
            if (desc.kind === "segment") {
                const res = this.circleVsSegment(
                    drone.x, drone.y, hitRadius,
                    desc.x1, desc.y1, desc.x2, desc.y2,
                    desc.halfThickness || 0
                );
                if (res.hit) return res;
            } else {
                const res = this.circleVsRect(drone.x, drone.y, hitRadius, desc);
                if (res.hit) return res;
            }
        }
        return { hit: false };
    }

    /**
     * Checks drone vs obstacle collisions, applies knockback/shield/electric response,
     * awards laser gate precision bonuses, and deduplicates repeated hits.
     */
    resolveObstacles(drone, obstacles, healthSystem, { shieldActive = false } = {}) {
        const events = [];

        for (let i = obstacles.length - 1; i >= 0; i--) {
            const obs = obstacles[i];
            const obsId = obs.id ?? `obs-idx-${i}`;

            // Laser gate safe fly-through precision bonus when beam is offline
            if (obs.type === "laser_gate" && !obs.bonusAwarded && !obs.hitResolved
                    && typeof obs.isBeamActive === "function" && !obs.isBeamActive()
                    && drone.x > obs.x + 14) {
                obs.bonusAwarded = true;
                events.push({
                    type: "gate_bonus",
                    obstacleId: obsId,
                    obstacleType: obs.type,
                    bonusScore: 40
                });
            }

            // Mechanical door timing pass bonus when clearing open bulkhead
            if (obs.type === "mechanical_door" && !obs.bonusAwarded && !obs.hitResolved
                    && typeof obs.getPhase === "function" && obs.getPhase() !== "closed"
                    && drone.x > obs.x + 18) {
                obs.bonusAwarded = true;
                events.push({
                    type: "door_bonus",
                    obstacleId: obsId,
                    obstacleType: obs.type,
                    bonusScore: 50
                });
            }

            // Magnetic pathway precision fly-through bonus
            if (obs.type === "magnetic_pathway" && !obs.bonusAwarded && !obs.hitResolved
                    && drone.x > obs.x + 20) {
                obs.bonusAwarded = true;
                events.push({
                    type: "mag_pathway_bonus",
                    obstacleId: obsId,
                    obstacleType: obs.type,
                    bonusScore: 60
                });
            }

            // Escape corridor tight-passage fly-through bonus
            if (obs.type === "escape_corridor" && !obs.bonusAwarded && !obs.hitResolved
                    && drone.x > obs.x + 22) {
                obs.bonusAwarded = true;
                events.push({
                    type: "escape_corridor_bonus",
                    obstacleId: obsId,
                    obstacleType: obs.type,
                    bonusScore: 65
                });
            }

            // Cyber passage & fortress moving gate precision fly-through bonuses
            if (obs.type === "cyber_passage" && !obs.bonusAwarded && !obs.hitResolved && drone.x > obs.x + 22) {
                obs.bonusAwarded = true;
                events.push({
                    type: "cyber_passage_bonus",
                    obstacleId: obsId,
                    obstacleType: obs.type,
                    bonusScore: 60
                });
            }
            if (obs.type === "moving_gate" && !obs.bonusAwarded && !obs.hitResolved
                    && typeof obs.getPhase === "function" && obs.getPhase() === "open" && drone.x > obs.x + 20) {
                obs.bonusAwarded = true;
                events.push({
                    type: "fortress_gate_bonus",
                    obstacleId: obsId,
                    obstacleType: obs.type,
                    bonusScore: 65
                });
            }
            if (obs.type === "timed_electric_barrier" && !obs.bonusAwarded && !obs.hitResolved
                    && typeof obs.getPhase === "function" && obs.getPhase() === "idle" && drone.x > obs.x + 20) {
                obs.bonusAwarded = true;
                events.push({
                    type: "lightning_timing_bonus",
                    obstacleId: obsId,
                    obstacleType: obs.type,
                    bonusScore: 70
                });
            }
            if (obs.type === "crystal_hidden_path" && !obs.bonusAwarded && !obs.hitResolved && drone.x > obs.x + 22) {
                obs.bonusAwarded = true;
                const isSecretUpper = drone.y < 140;
                events.push({
                    type: "hidden_path_bonus",
                    obstacleId: obsId,
                    obstacleType: obs.type,
                    bonusScore: isSecretUpper ? 85 : 35
                });
            }

            if (obs.isForceZone || obs.hitResolved || this.resolvedObstacles.has(obsId)) {
                continue;
            }

            const test = this.testObstacleDescriptors(drone, obs);
            if (!test.hit) {
                continue;
            }

            if (shieldActive) {
                obs.hitResolved = true;
                this.resolvedObstacles.add(obsId);
                obstacles.splice(i, 1);
                events.push({
                    type: "shield_deflect",
                    obstacleId: obsId,
                    obstacleType: obs.type || "barrier",
                    bonusScore: 75,
                    batteryDrain: 0,
                    damageResult: { applied: false, damage: 0, remainingHealth: healthSystem.health, fatal: false }
                });
                break;
            }

            let nx = drone.x - test.closestX;
            let ny = drone.y - test.closestY;
            const len = Math.hypot(nx, ny);
            if (len > 0.001) {
                nx /= len;
                ny /= len;
            } else {
                nx = -1;
                ny = 0;
            }

            const bounceScale = obs.isReflective ? 1.38 : 1.0;
            drone.x = test.closestX + nx * (drone.radius + 4);
            drone.y = test.closestY + ny * (drone.radius + 4);
            drone.vx = nx * this.knockbackSpeed * bounceScale;
            drone.vy = ny * this.knockbackSpeed * bounceScale;

            obs.hitResolved = true;
            this.resolvedObstacles.add(obsId);

            const dmgAmount = obs.damage ?? this.obstacleDamage;
            const damageResult = healthSystem.applyDamage(dmgAmount, obsId, 1.0);
            events.push({
                type: damageResult.applied ? "damage" : "ignored_invuln",
                obstacleId: obsId,
                obstacleType: obs.type || "barrier",
                batteryDrain: damageResult.applied ? (obs.batteryDrain ?? 0) : 0,
                damageResult
            });
            break;
        }

        return events;
    }
}
