/**
 * Applies level-specific environmental mechanics (wind gusts, gravity switches,
 * air drag shifts, dark visibility, and magnetic pulse waves) for Drone Dash.
 */
export class LevelMechanicsSystem {
    constructor(width = 960, height = 540) {
        this.width = width;
        this.height = height;
        this.time = 0;
        this.windStreaks = [];
        this.configure({});
    }

    configure(mechanics = {}, level = {}) {
        this.mechanics = {
            windForceX: Number(mechanics?.windForceX) || 0,
            windForceY: Number(mechanics?.windForceY) || 0,
            gustAmplitudeX: Number(mechanics?.gustAmplitudeX) || 0,
            gustAmplitudeY: Number(mechanics?.gustAmplitudeY) || 0,
            gustFrequency: Number(mechanics?.gustFrequency) || 1.15,
            dustStormIntensity: Number(mechanics?.dustStormIntensity) || 0,
            snowStormIntensity: Number(mechanics?.snowStormIntensity) || 0,
            waterfallWindStrength: Number(mechanics?.waterfallWindStrength) || 0,
            gravityMultiplier: mechanics?.gravityMultiplier !== undefined ? Number(mechanics.gravityMultiplier) : 1.0,
            airDragMultiplier: mechanics?.airDragMultiplier !== undefined ? Number(mechanics.airDragMultiplier) : 1.0,
            darkVisibility: Number(mechanics?.darkVisibility) || 0,
            magneticPulse: Number(mechanics?.magneticPulse) || 0,
            heatIntensity: Number(mechanics?.heatIntensity) || 0,
            oceanCurrentStrength: Number(mechanics?.oceanCurrentStrength) || 0,
            lightningIntensity: Number(mechanics?.lightningIntensity) || 0,
            phantomPursuer: Boolean(level?.phantomPursuer || mechanics?.phantomPursuer),
            timedEscape: Boolean(level?.timedEscape || mechanics?.timedEscape),
            cyberTunnel: Boolean(level?.background?.cyberTunnel),
            skyFortress: Boolean(level?.background?.skyFortress),
            gravityWorld: Boolean(level?.background?.gravityWorld),
            lightningValley: Boolean(level?.background?.lightningValley),
            hauntedSky: Boolean(level?.background?.hauntedSky),
            timeWarp: Boolean(level?.background?.timeWarp),
            magneticStorm: Boolean(level?.background?.magneticStorm),
            dragonsFlight: Boolean(level?.background?.dragonsFlight),
            crystalKingdom: Boolean(level?.background?.crystalKingdom),
            cyberpunkMetropolis: Boolean(level?.background?.cyberpunkMetropolis),
            blackHoleEscape: Boolean(level?.background?.blackHoleEscape),
            ultimateArena: Boolean(level?.background?.ultimateArena),
            finalSkyMission: Boolean(level?.background?.finalSkyMission)
        };
        this.time = 0;
        this.currentWindX = this.mechanics.windForceX;
        this.currentWindY = this.mechanics.windForceY;
        this.currentDustLevel = this.mechanics.dustStormIntensity * 0.4;
        this.currentSnowLevel = this.mechanics.snowStormIntensity * 0.45;
        this.currentWaterfallLevel = 0;
        this.currentHeatLevel = this.mechanics.heatIntensity * 0.5;
        this.currentOceanLevel = this.mechanics.oceanCurrentStrength * 0.5;
        this.activeZoneEffects = [];

        const hasWind = Math.abs(this.mechanics.windForceX) > 10 ||
            Math.abs(this.mechanics.windForceY) > 10 ||
            this.mechanics.gustAmplitudeX > 10 ||
            this.mechanics.gustAmplitudeY > 10;
        this.windStreaks = hasWind
            ? Array.from({ length: 24 }, () => ({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                length: 34 + Math.random() * 52
            }))
            : [];

        this.dustParticles = this.mechanics.dustStormIntensity > 0.05
            ? Array.from({ length: 48 }, () => ({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                size: 1.5 + Math.random() * 2.8,
                speedOffset: 0.75 + Math.random() * 0.65
            }))
            : [];

        this.snowParticles = this.mechanics.snowStormIntensity > 0.05
            ? Array.from({ length: 62 }, () => ({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                size: 2 + Math.random() * 3,
                speedOffset: 0.7 + Math.random() * 0.8
            }))
            : [];

        this.waterfallParticles = this.mechanics.waterfallWindStrength > 0.05
            ? Array.from({ length: 34 }, () => ({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                length: 16 + Math.random() * 24,
                speedOffset: 0.8 + Math.random() * 0.5
            }))
            : [];
    }

    /**
     * Computes external forces acting on the drone and updates wind/dust/snow/magnetic animations.
     */
    update(dt, drone, collectibles = [], obstacles = []) {
        this.time += dt;
        const m = this.mechanics;
        this.activeZoneEffects = [];

        // Cyclic dust storm squalls & winter snowstorm gusts
        let stormWindPushX = 0;
        let stormWindPushY = 0;
        let stormDragAdd = 0;
        if (m.dustStormIntensity > 0.05) {
            const surge = 0.5 + 0.5 * Math.sin(this.time * 0.72 - 0.5);
            this.currentDustLevel = m.dustStormIntensity * (0.28 + 0.72 * surge);
            stormWindPushX = -this.currentDustLevel * 48;
            stormDragAdd = this.currentDustLevel * 0.16;
        } else {
            this.currentDustLevel = 0;
        }

        if (m.snowStormIntensity > 0.05) {
            const snowSurge = 0.5 + 0.5 * Math.sin(this.time * 0.85);
            this.currentSnowLevel = m.snowStormIntensity * (0.35 + 0.65 * snowSurge);
            stormWindPushX -= this.currentSnowLevel * 32;
            stormWindPushY += Math.sin(this.time * 2.1) * 28 * this.currentSnowLevel;
        } else {
            this.currentSnowLevel = 0;
        }

        if (m.waterfallWindStrength > 0.05) {
            const wave = Math.sin(this.time * 1.45);
            this.currentWaterfallLevel = m.waterfallWindStrength * Math.max(0, wave);
            // Surging waterfall cascade downdrafts & misty spray updrafts
            stormWindPushY += wave * 64 * m.waterfallWindStrength;
            stormWindPushX -= this.currentWaterfallLevel * 24;
        } else {
            this.currentWaterfallLevel = 0;
        }

        if (m.heatIntensity > 0.05) {
            const heatWave = 0.55 + 0.45 * Math.sin(this.time * 2.2);
            this.currentHeatLevel = m.heatIntensity * heatWave;
            // Volcanic rising thermal updrafts & heat shimmer turbulence
            stormWindPushY -= (26 + Math.sin(this.time * 3.1) * 28) * m.heatIntensity;
        } else {
            this.currentHeatLevel = 0;
        }

        if (m.oceanCurrentStrength > 0.05) {
            const tide = Math.sin(this.time * 1.35);
            this.currentOceanLevel = m.oceanCurrentStrength * (0.4 + 0.6 * Math.abs(tide));
            stormWindPushX -= this.currentOceanLevel * 34;
            stormWindPushY += tide * 58 * m.oceanCurrentStrength;
            stormDragAdd += m.oceanCurrentStrength * 0.34;
        } else {
            this.currentOceanLevel = 0;
        }

        // Compute dynamic wind currents combining steady wind + gust waves + storm surges
        const gustWaveX = m.gustAmplitudeX ? Math.cos(this.time * m.gustFrequency) * m.gustAmplitudeX : 0;
        const gustWaveY = m.gustAmplitudeY ? Math.sin(this.time * m.gustFrequency * 1.35) * m.gustAmplitudeY : 0;
        this.currentWindX = m.windForceX + gustWaveX + stormWindPushX;
        this.currentWindY = m.windForceY + gustWaveY + stormWindPushY;

        // Magnetic wave pulses & active magnetic zone / pathway forces acting on drone and pickups
        let magForceX = 0;
        let magForceY = 0;
        if (m.magneticPulse > 0) {
            const wave = Math.sin(this.time * 2.4);
            magForceY = wave * 125 * m.magneticPulse;
            for (const item of collectibles) {
                if (item.type === "energy_ring" || item.type === "coin" || item.type === "magnetic_orb") {
                    const dx = drone.x - item.x;
                    const dy = drone.y - item.y;
                    const dist = Math.hypot(dx, dy);
                    const magnetRange = item.type === "magnetic_orb" ? 205 : 175;
                    if (dist < magnetRange && dist > 1) {
                        const pullRate = item.type === "magnetic_orb" ? 135 : 45;
                        item.y += Math.sign(dy) * pullRate * m.magneticPulse * dt;
                    }
                }
            }
        }

        // Apply active magnetic attraction/repulsion zones, magnetic pathways, multi-gravity zones, and slow-motion zones
        let effectiveGravityMultiplier = m.gravityMultiplier;
        let worldSpeedScale = 1.0;
        let slowMoActive = false;
        for (const obs of obstacles) {
            if (obs.type === "slow_motion_zone") {
                const dx = obs.x - drone.x;
                const dy = obs.y - drone.y;
                const dist = Math.hypot(dx, dy);
                const radius = obs.fieldRadius || 165;
                if (dist < radius) {
                    worldSpeedScale = Math.min(worldSpeedScale, obs.slowFactor || 0.48);
                    slowMoActive = true;
                    this.activeZoneEffects.push({
                        x: obs.x,
                        y: obs.y,
                        droneX: drone.x,
                        droneY: drone.y,
                        polarity: "slowmo",
                        factor: 1 - dist / radius
                    });
                }
            } else if (obs.type === "black_hole_zone") {
                const dx = obs.x - drone.x;
                const dy = obs.y - drone.y;
                const dist = Math.hypot(dx, dy);
                const radius = obs.fieldRadius || 195;
                if (dist < radius && dist > 10) {
                    const falloff = 0.35 + 0.65 * (1 - dist / radius);
                    const pull = (obs.strength || 340) * falloff;
                    // Gravitational vortex pulls radially inward with orbital tangential swirl
                    magForceX += ((dx / dist) * pull * 0.6) - ((dy / dist) * pull * 0.28);
                    magForceY += ((dy / dist) * pull) + ((dx / dist) * pull * 0.28);
                    effectiveGravityMultiplier = Math.min(effectiveGravityMultiplier, 0.42);
                    this.activeZoneEffects.push({
                        x: obs.x,
                        y: obs.y,
                        droneX: drone.x,
                        droneY: drone.y,
                        polarity: "blackhole",
                        factor: falloff
                    });
                }
            } else if (obs.type === "gravity_zone") {
                const dx = obs.x - drone.x;
                const dy = obs.y - drone.y;
                const dist = Math.hypot(dx, dy);
                const radius = obs.fieldRadius || 165;
                if (dist < radius) {
                    if (obs.gravityMode === "reverse") {
                        effectiveGravityMultiplier = -0.85;
                    } else if (obs.gravityMode === "zero") {
                        effectiveGravityMultiplier = 0.0;
                    } else {
                        effectiveGravityMultiplier = 2.1;
                    }
                    this.activeZoneEffects.push({
                        x: obs.x,
                        y: obs.y,
                        droneX: drone.x,
                        droneY: drone.y,
                        polarity: obs.gravityMode,
                        factor: 1 - dist / radius
                    });
                }
            } else if (obs.type === "magnetic_zone") {
                const dx = obs.x - drone.x;
                const dy = obs.y - drone.y;
                const dist = Math.hypot(dx, dy);
                const radius = obs.fieldRadius || 180;
                if (dist < radius && dist > 6) {
                    const falloff = 0.25 + 0.75 * (1 - dist / radius);
                    const sign = obs.polarity === "repel" ? -1 : 1;
                    const strength = obs.strength || 310;
                    magForceX += (dx / dist) * sign * strength * falloff * 0.55;
                    magForceY += (dy / dist) * sign * strength * falloff;
                    this.activeZoneEffects.push({
                        x: obs.x,
                        y: obs.y,
                        droneX: drone.x,
                        droneY: drone.y,
                        polarity: obs.polarity,
                        factor: falloff
                    });
                }
            } else if (obs.type === "magnetic_pathway" && !obs.hitResolved) {
                if (Math.abs(drone.x - obs.x) < (obs.width || 110) * 0.55) {
                    const halfGap = (obs.gapHeight || 140) * 0.5;
                    if (Math.abs(drone.y - obs.centerY) < halfGap) {
                        // Gentle magnetic rail lock pulls drone smoothly along the pathway center
                        magForceY += (obs.centerY - drone.y) * 2.8;
                        magForceX += 38;
                        this.activeZoneEffects.push({
                            x: obs.x,
                            y: obs.centerY,
                            droneX: drone.x,
                            droneY: drone.y,
                            polarity: "pathway",
                            factor: 0.85
                        });
                    }
                }
            }
        }

        // Advance visual wind streaks aligned with active wind currents
        for (const streak of this.windStreaks) {
            streak.x += (this.currentWindX * 4.5 - 120) * dt;
            streak.y += this.currentWindY * 3.8 * dt;
            if (streak.x < -60) streak.x = this.width + 40;
            if (streak.x > this.width + 60) streak.x = -40;
            if (streak.y < 0) streak.y = this.height;
            if (streak.y > this.height) streak.y = 0;
        }

        // Advance blowing sand particles during dust storms
        for (const p of this.dustParticles) {
            p.x += (this.currentWindX * 5.2 - 210) * p.speedOffset * dt;
            p.y += (this.currentWindY * 2.4 + Math.sin(this.time * 4 + p.x * 0.02) * 24) * dt;
            if (p.x < -10) p.x = this.width + 10;
            if (p.x > this.width + 10) p.x = -10;
            if (p.y < 0) p.y = this.height;
            if (p.y > this.height) p.y = 0;
        }

        // Advance blizzard snowstorm squall particles
        for (const s of this.snowParticles) {
            s.x += (this.currentWindX * 4.2 - 150) * s.speedOffset * dt;
            s.y += (95 + Math.abs(this.currentWindY) * 1.5) * s.speedOffset * dt;
            if (s.x < -12) s.x = this.width + 12;
            if (s.x > this.width + 12) s.x = -12;
            if (s.y > this.height + 10) {
                s.y = -8;
                s.x = Math.random() * this.width;
            }
        }

        // Advance descending waterfall spray droplets
        for (const w of this.waterfallParticles) {
            w.x -= 130 * dt;
            w.y += (165 + this.currentWaterfallLevel * 180) * w.speedOffset * dt;
            if (w.x < -12) w.x = this.width + 12;
            if (w.y > this.height + 24) {
                w.y = -20;
                w.x = Math.random() * this.width;
            }
        }

        return {
            externalForceX: this.currentWindX * 3.2 + magForceX,
            externalForceY: this.currentWindY * 3.2 + magForceY,
            gravityMultiplier: effectiveGravityMultiplier,
            airDragMultiplier: m.airDragMultiplier + stormDragAdd,
            darkVisibility: m.darkVisibility,
            dustStormLevel: this.currentDustLevel,
            worldSpeedScale,
            slowMoActive
        };
    }

    drawEffects(ctx) {
        const m = this.mechanics;
        if (this.windStreaks.length > 0) {
            ctx.save();
            ctx.strokeStyle = this.currentDustLevel > 0.1
                ? "rgba(253, 230, 138, 0.34)"
                : "rgba(186, 230, 253, 0.34)";
            ctx.lineWidth = 1.8;
            const angle = Math.atan2(this.currentWindY, this.currentWindX - 60);
            for (const s of this.windStreaks) {
                ctx.beginPath();
                ctx.moveTo(s.x, s.y);
                ctx.lineTo(s.x + Math.cos(angle) * s.length, s.y + Math.sin(angle) * s.length);
                ctx.stroke();
            }

            // Visible curved wind current ribbons when gust waves are strong
            if (m.gustAmplitudeX > 10 || m.gustAmplitudeY > 10) {
                ctx.strokeStyle = this.currentDustLevel > 0.1
                    ? "rgba(251, 191, 36, 0.25)"
                    : "rgba(224, 242, 254, 0.24)";
                ctx.lineWidth = 2.2;
                for (let lane = 0; lane < 3; lane++) {
                    const baseY = 115 + lane * 145;
                    ctx.beginPath();
                    for (let x = 0; x <= this.width; x += 40) {
                        const wy = baseY + Math.sin(x * 0.015 + this.time * 3.2 + lane * 1.4) * 16 + this.currentWindY * 0.16;
                        if (x === 0) ctx.moveTo(x, wy);
                        else ctx.lineTo(x, wy);
                    }
                    ctx.stroke();
                }
            }
            ctx.restore();
        }

        // Swinging sandstorm particles & horizontal grit streaks
        if (this.dustParticles.length > 0) {
            ctx.save();
            const sandAlpha = Math.min(0.85, 0.32 + this.currentDustLevel * 0.55);
            ctx.fillStyle = `rgba(253, 224, 150, ${sandAlpha})`;
            for (const p of this.dustParticles) {
                ctx.fillRect(p.x, p.y, p.size * 2.4, p.size * 0.75);
            }
            ctx.restore();
        }

        // Blizzard snowstorm particles & frost mist squall streaks
        if (this.snowParticles.length > 0) {
            ctx.save();
            const snowAlpha = Math.min(0.88, 0.35 + this.currentSnowLevel * 0.55);
            ctx.fillStyle = `rgba(240, 249, 255, ${snowAlpha})`;
            for (const s of this.snowParticles) {
                ctx.beginPath();
                ctx.ellipse(s.x, s.y, s.size * 1.6, s.size * 0.7, -0.35, 0, Math.PI * 2);
                ctx.fill();
            }
            // Soft frosty blizzard edge glaze
            ctx.strokeStyle = `rgba(186, 230, 253, ${0.22 + this.currentSnowLevel * 0.25})`;
            ctx.lineWidth = 10;
            ctx.strokeRect(5, 5, this.width - 10, this.height - 10);
            ctx.restore();
        }

        // Waterfall spray & vertical cascade currents
        if (this.waterfallParticles.length > 0) {
            ctx.save();
            ctx.strokeStyle = `rgba(186, 230, 253, ${0.24 + this.currentWaterfallLevel * 0.42})`;
            ctx.lineWidth = 2;
            for (const w of this.waterfallParticles) {
                ctx.beginPath();
                ctx.moveTo(w.x, w.y);
                ctx.lineTo(w.x - 4, w.y + w.length);
                ctx.stroke();
            }
            ctx.restore();
        }

        if (m.magneticPulse > 0) {
            const pulseAlpha = 0.08 + 0.07 * Math.abs(Math.sin(this.time * 2.4));
            ctx.save();
            ctx.strokeStyle = `rgba(168, 85, 247, ${pulseAlpha * 3})`;
            ctx.lineWidth = 2;
            const waveY = (this.height * 0.5) + Math.sin(this.time * 2.4) * (this.height * 0.25);
            ctx.beginPath();
            ctx.moveTo(0, waveY);
            ctx.lineTo(this.width, waveY);
            ctx.stroke();

            if (m.magneticPulse >= 0.45) {
                // Animated electromagnetic sinusoidal flux waves
                ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
                ctx.lineWidth = 1.6;
                for (let band = 0; band < 2; band++) {
                    const yBase = 165 + band * 210;
                    ctx.beginPath();
                    for (let x = 0; x <= this.width; x += 36) {
                        const fy = yBase + Math.sin(x * 0.02 + this.time * 4.2 + band * 1.9) * 18;
                        if (x === 0) ctx.moveTo(x, fy);
                        else ctx.lineTo(x, fy);
                    }
                    ctx.stroke();
                }
            }
            ctx.restore();
        }

        // Volcanic thermal shimmer waves & edge heat vignette
        if (this.currentHeatLevel > 0.08) {
            ctx.save();
            ctx.strokeStyle = `rgba(251, 146, 60, ${0.14 + this.currentHeatLevel * 0.2})`;
            ctx.lineWidth = 2;
            for (let row = 0; row < 3; row++) {
                const baseY = 140 + row * 140;
                ctx.beginPath();
                for (let x = 0; x <= this.width; x += 36) {
                    const hy = baseY + Math.sin(x * 0.035 - this.time * 5.2 + row) * 9;
                    if (x === 0) ctx.moveTo(x, hy);
                    else ctx.lineTo(x, hy);
                }
                ctx.stroke();
            }
            ctx.strokeStyle = `rgba(234, 88, 12, ${0.22 + this.currentHeatLevel * 0.25})`;
            ctx.lineWidth = 10;
            ctx.strokeRect(5, 5, this.width - 10, this.height - 10);
            ctx.restore();
        }

        // Ocean surge current ribbons
        if (this.currentOceanLevel > 0.08) {
            ctx.save();
            ctx.strokeStyle = `rgba(34, 211, 238, ${0.16 + this.currentOceanLevel * 0.22})`;
            ctx.lineWidth = 2.2;
            for (let lane = 0; lane < 3; lane++) {
                const baseY = 105 + lane * 160;
                ctx.beginPath();
                for (let x = 0; x <= this.width; x += 40) {
                    const oy = baseY + Math.sin(x * 0.022 + this.time * 3.6 + lane * 1.7) * 18;
                    if (x === 0) ctx.moveTo(x, oy);
                    else ctx.lineTo(x, oy);
                }
                ctx.stroke();
            }
            ctx.restore();
        }

        // Lightning storm sky flash pulse
        if (m.lightningIntensity > 0.1) {
            const flashCycle = (this.time * 1.4) % 3.2;
            if (flashCycle < 0.14) {
                ctx.save();
                ctx.fillStyle = `rgba(224, 242, 254, ${0.18 * m.lightningIntensity})`;
                ctx.fillRect(0, 0, this.width, this.height);
                ctx.restore();
            }
        }

        // Live tether arcs connecting drone to influencing magnetic, pathway, or gravity zones
        if (this.activeZoneEffects.length > 0) {
            ctx.save();
            for (const eff of this.activeZoneEffects) {
                const rgb = eff.polarity === "repel" || eff.polarity === "reverse" ? "244, 63, 94"
                    : eff.polarity === "pathway" ? "52, 211, 153"
                    : eff.polarity === "heavy" ? "245, 158, 11"
                    : eff.polarity === "slowmo" ? "250, 204, 21"
                    : "34, 211, 238";
                ctx.strokeStyle = `rgba(${rgb}, ${0.35 + eff.factor * 0.45})`;
                ctx.lineWidth = 2.4;
                ctx.setLineDash([8, 6]);
                ctx.lineDashOffset = -this.time * 55;
                ctx.beginPath();
                ctx.moveTo(eff.x, eff.y);
                ctx.quadraticCurveTo(
                    (eff.x + eff.droneX) * 0.5,
                    (eff.y + eff.droneY) * 0.5 + Math.sin(this.time * 9) * 18,
                    eff.droneX,
                    eff.droneY
                );
                ctx.stroke();
                ctx.setLineDash([]);
            }
            ctx.restore();
        }
    }

    getActiveTags() {
        const m = this.mechanics;
        const tags = [];
        if (m.dustStormIntensity > 0.1) tags.push("Dust Storm");
        if (m.dustStormIntensity >= 0.4) tags.push("Reduced Visibility");
        if (m.snowStormIntensity > 0.1) tags.push("Snowstorm");
        if (m.waterfallWindStrength > 0.1) tags.push("Waterfall Drafts");
        if (m.airDragMultiplier < 0.78) tags.push("Slippery Air");
        if (m.windForceX > 15) tags.push("Tailwind");
        if (m.windForceX < -35) tags.push("Strong Headwind");
        else if (m.windForceX < -15) tags.push("Headwind");
        if (m.gravityMultiplier > 0 && m.gravityMultiplier <= 0.45 && (m.gustAmplitudeY > 15 || m.gustAmplitudeX > 15)) {
            tags.push("Space Currents");
        } else if (m.gustAmplitudeY > 15 || m.gustAmplitudeX > 15) {
            tags.push("Wind Currents");
        } else if (Math.abs(m.windForceY) > 15) {
            tags.push(m.windForceY < 0 ? "Updrafts" : "Downdrafts");
        }
        if (m.gravityMultiplier < 0) tags.push("Reverse Gravity");
        else if (m.gravityMultiplier < 0.85) tags.push("Low Gravity");
        if (m.darkVisibility >= 0.4) tags.push("Blackout Spotlight");
        if (m.heatIntensity >= 0.3) tags.push("Volcanic Heat");
        if (m.oceanCurrentStrength >= 0.3) {
            tags.push("Ocean Currents");
            tags.push("Hydro Drag");
        }
        if (m.cyberTunnel) tags.push("Cyber Tunnel");
        if (m.gravityWorld) tags.push("Multi-Gravity Zones");
        if (m.skyFortress) tags.push("Sky Fortress");
        if (m.lightningValley || m.lightningIntensity >= 0.3) tags.push("Lightning Valley");
        if (m.hauntedSky) tags.push("Haunted Sky");
        if (m.timeWarp) tags.push("Time Warp");
        if (m.magneticStorm) tags.push("Magnetic Storm");
        if (m.dragonsFlight) tags.push("Dragon's Domain");
        if (m.crystalKingdom) tags.push("Crystal Caverns");
        if (m.cyberpunkMetropolis) tags.push("Cyberpunk Metro");
        if (m.blackHoleEscape) tags.push("Black Hole Vortex");
        if (m.ultimateArena) tags.push("Drone Arena");
        if (m.finalSkyMission) tags.push("Final Sky Mission");
        if (m.phantomPursuer) tags.push("Phantom Pursuit");
        if (m.timedEscape) tags.push("Timed Escape");
        if (m.magneticPulse >= 0.45) tags.push("Magnetic Zones");
        if (m.magneticPulse > 0.1) tags.push("Magnetic Field");
        return tags.length > 0 ? tags : ["Standard Flight"];
    }
}
