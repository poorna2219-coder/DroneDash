/**
 * Renders level-configured sky gradients, stars, clouds, silhouettes, horizon grids,
 * and low-visibility blackout spotlights for Drone Dash.
 */
export class BackgroundRenderer {
    constructor(width = 960, height = 540) {
        this.width = width;
        this.height = height;
        this.gridOffset = 0;
        this.silhouetteOffset = 0;
        this.farMountainOffset = 0;
        this.nearMountainOffset = 0;
        this.farCityOffset = 0;
        this.nearCityOffset = 0;
        this.roadOffset = 0;
        this.desertMesaOffset = 0;
        this.desertDuneOffset = 0;
        this.frozenOffset = 0;
        this.jungleOffset = 0;
        this.factoryOffset = 0;
        this.conveyorOffset = 0;
        this.spaceOffset = 0;
        this.magneticOffset = 0;
        this.phantomOffset = 0;
        this.volcanoOffset = 0;
        this.oceanOffset = 0;
        this.tunnelOffset = 0;
        this.gravityOffset = 0;
        this.fortressOffset = 0;
        this.lightningOffset = 0;
        this.hauntedOffset = 0;
        this.warpOffset = 0;
        this.stormMagOffset = 0;
        this.dragonOffset = 0;
        this.crystalOffset = 0;
        this.cyberCityOffset = 0;
        this.blackHoleOffset = 0;
        this.arenaOffset = 0;
        this.finaleOffset = 0;
        this.animTime = 0;
        this.stars = [];
        this.clouds = [];
        this.snowflakes = [];
        this.wildlife = [];
        this.embers = [];
        this.bubbles = [];
        this.cachedGradKey = "";
        this.cachedSkyGrad = null;
        this.cachedGlowGrad = null;
        this.configure({});
    }

    configure(backgroundConfig = {}) {
        this.theme = {
            daySky: Boolean(backgroundConfig.daySky),
            mountainScape: Boolean(backgroundConfig.mountainScape),
            neonCity: Boolean(backgroundConfig.neonCity),
            desertStorm: Boolean(backgroundConfig.desertStorm),
            frozenWorld: Boolean(backgroundConfig.frozenWorld),
            jungleEscape: Boolean(backgroundConfig.jungleEscape),
            industrialFactory: Boolean(backgroundConfig.industrialFactory),
            outerSpace: Boolean(backgroundConfig.outerSpace),
            magneticWorld: Boolean(backgroundConfig.magneticWorld),
            phantomChase: Boolean(backgroundConfig.phantomChase),
            volcanoEscape: Boolean(backgroundConfig.volcanoEscape),
            oceanStorm: Boolean(backgroundConfig.oceanStorm),
            cyberTunnel: Boolean(backgroundConfig.cyberTunnel),
            gravityWorld: Boolean(backgroundConfig.gravityWorld),
            skyFortress: Boolean(backgroundConfig.skyFortress),
            lightningValley: Boolean(backgroundConfig.lightningValley),
            hauntedSky: Boolean(backgroundConfig.hauntedSky),
            timeWarp: Boolean(backgroundConfig.timeWarp),
            magneticStorm: Boolean(backgroundConfig.magneticStorm),
            dragonsFlight: Boolean(backgroundConfig.dragonsFlight),
            crystalKingdom: Boolean(backgroundConfig.crystalKingdom),
            cyberpunkMetropolis: Boolean(backgroundConfig.cyberpunkMetropolis),
            blackHoleEscape: Boolean(backgroundConfig.blackHoleEscape),
            ultimateArena: Boolean(backgroundConfig.ultimateArena),
            finalSkyMission: Boolean(backgroundConfig.finalSkyMission),
            skyTop: backgroundConfig.skyTop || "#040b1f",
            skyMid: backgroundConfig.skyMid || null,
            skyBottom: backgroundConfig.skyBottom || "#14427a",
            horizonGlow: backgroundConfig.horizonGlow || "#22d3ee",
            cloudTint: backgroundConfig.cloudTint || "rgba(224, 242, 254, 0.20)",
            gridColor: backgroundConfig.gridColor || "rgba(56, 189, 248, 0.22)",
            silhouetteColor: backgroundConfig.silhouetteColor || "#0b1f44",
            starCount: backgroundConfig.starCount ?? 70
        };

        this.stars = Array.from({ length: this.theme.starCount }, () => ({
            x: Math.random() * this.width,
            y: Math.random() * (this.theme.outerSpace ? this.height : this.height * 0.78),
            size: 1 + Math.random() * 2.2,
            speed: 22 + Math.random() * 68,
            twinklePhase: Math.random() * Math.PI * 2
        }));

        const cloudCount = (this.theme.outerSpace || this.theme.magneticWorld || this.theme.phantomChase ||
            this.theme.volcanoEscape || this.theme.oceanStorm || this.theme.cyberTunnel || this.theme.gravityWorld ||
            this.theme.lightningValley || this.theme.hauntedSky || this.theme.timeWarp || this.theme.magneticStorm ||
            this.theme.crystalKingdom || this.theme.cyberpunkMetropolis || this.theme.blackHoleEscape || this.theme.ultimateArena)
            ? 0
            : this.theme.daySky ? 9 : this.theme.mountainScape ? 8 : this.theme.skyFortress ? 7 : this.theme.finalSkyMission ? 8 : 6;
        this.clouds = Array.from({ length: cloudCount }, (_, idx) => {
            const foreground = (this.theme.daySky || this.theme.mountainScape) && idx % 2 === 1;
            const speedBase = this.theme.mountainScape ? (foreground ? 72 : 42) : (foreground ? 44 : 24);
            return {
                x: (idx / cloudCount) * (this.width + 260),
                y: 44 + (idx % 4) * 86 + Math.random() * 24,
                width: (foreground ? 175 : 135) + (idx % 3) * 45,
                height: (foreground ? 42 : 30) + (idx % 2) * 12,
                speed: speedBase + (idx % 3) * 16,
                foreground
            };
        });

        this.snowflakes = this.theme.frozenWorld
            ? Array.from({ length: 56 }, () => ({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                r: 1.4 + Math.random() * 2.6,
                vx: -24 - Math.random() * 44,
                vy: 38 + Math.random() * 56
            }))
            : [];

        this.wildlife = this.theme.jungleEscape
            ? Array.from({ length: 14 }, (_, idx) => ({
                x: (idx / 14) * this.width,
                y: 85 + (idx % 5) * 68 + Math.random() * 25,
                speed: 28 + (idx % 4) * 14,
                phase: idx * 0.9,
                kind: idx % 3 === 0 ? "bird" : idx % 3 === 1 ? "butterfly" : "firefly",
                color: idx % 2 === 0 ? "#38bdf8" : "#fb7185"
            }))
            : [];

        this.embers = this.theme.volcanoEscape
            ? Array.from({ length: 46 }, () => ({
                x: Math.random() * this.width,
                y: this.height - Math.random() * this.height * 0.65,
                r: 1.5 + Math.random() * 2.6,
                vx: -30 - Math.random() * 48,
                vy: -42 - Math.random() * 68
            }))
            : [];

        this.bubbles = this.theme.oceanStorm
            ? Array.from({ length: 44 }, () => ({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                r: 2 + Math.random() * 5.2,
                vx: -45 - Math.random() * 60,
                vy: -26 - Math.random() * 38,
                wobble: Math.random() * Math.PI * 2
            }))
            : [];
    }

    update(dt, worldMultiplier = 1.0) {
        for (const star of this.stars) {
            star.x -= star.speed * worldMultiplier * dt;
            star.twinklePhase += dt * 2.5;
            if (star.x < -4) {
                star.x = this.width + 4;
                star.y = Math.random() * (this.height * 0.78);
            }
        }

        for (const cloud of this.clouds) {
            cloud.x -= cloud.speed * worldMultiplier * dt;
            if (cloud.x + cloud.width < -60) {
                cloud.x = this.width + 120;
            }
        }

        this.animTime += dt;
        this.gridOffset = (this.gridOffset + 120 * worldMultiplier * dt) % 60;
        this.silhouetteOffset = (this.silhouetteOffset + 45 * worldMultiplier * dt) % 240;
        this.farMountainOffset = (this.farMountainOffset + 24 * worldMultiplier * dt) % 480;
        this.nearMountainOffset = (this.nearMountainOffset + 58 * worldMultiplier * dt) % 360;
        this.farCityOffset = (this.farCityOffset + 32 * worldMultiplier * dt) % 480;
        this.nearCityOffset = (this.nearCityOffset + 76 * worldMultiplier * dt) % 420;
        this.roadOffset = (this.roadOffset + 220 * worldMultiplier * dt) % 90;
        this.desertMesaOffset = (this.desertMesaOffset + 28 * worldMultiplier * dt) % 480;
        this.desertDuneOffset = (this.desertDuneOffset + 82 * worldMultiplier * dt) % 360;
        this.frozenOffset = (this.frozenOffset + 70 * worldMultiplier * dt) % 480;
        this.jungleOffset = (this.jungleOffset + 64 * worldMultiplier * dt) % 480;
        this.factoryOffset = (this.factoryOffset + 54 * worldMultiplier * dt) % 480;
        this.conveyorOffset = (this.conveyorOffset + 190 * worldMultiplier * dt) % 120;
        this.spaceOffset = (this.spaceOffset + 22 * worldMultiplier * dt) % 960;
        this.magneticOffset = (this.magneticOffset + 62 * worldMultiplier * dt) % 960;
        this.phantomOffset = (this.phantomOffset + 125 * worldMultiplier * dt) % 960;
        this.volcanoOffset = (this.volcanoOffset + 58 * worldMultiplier * dt) % 960;
        this.oceanOffset = (this.oceanOffset + 74 * worldMultiplier * dt) % 960;
        this.tunnelOffset = (this.tunnelOffset + 150 * worldMultiplier * dt) % 960;
        this.gravityOffset = (this.gravityOffset + 46 * worldMultiplier * dt) % 960;
        this.fortressOffset = (this.fortressOffset + 52 * worldMultiplier * dt) % 960;
        this.lightningOffset = (this.lightningOffset + 90 * worldMultiplier * dt) % 960;
        this.hauntedOffset = (this.hauntedOffset + 40 * worldMultiplier * dt) % 960;
        this.warpOffset = (this.warpOffset + 65 * worldMultiplier * dt) % 960;
        this.stormMagOffset = (this.stormMagOffset + 96 * worldMultiplier * dt) % 960;
        this.dragonOffset = (this.dragonOffset + 48 * worldMultiplier * dt) % 960;
        this.crystalOffset = (this.crystalOffset + 56 * worldMultiplier * dt) % 960;
        this.cyberCityOffset = (this.cyberCityOffset + 92 * worldMultiplier * dt) % 960;
        this.blackHoleOffset = (this.blackHoleOffset + 78 * worldMultiplier * dt) % 960;
        this.arenaOffset = (this.arenaOffset + 110 * worldMultiplier * dt) % 960;
        this.finaleOffset = (this.finaleOffset + 64 * worldMultiplier * dt) % 960;

        for (const f of this.snowflakes) {
            f.x += f.vx * worldMultiplier * dt;
            f.y += f.vy * dt;
            if (f.x < -8) f.x = this.width + 8;
            if (f.y > this.height + 6) {
                f.y = -6;
                f.x = Math.random() * this.width;
            }
        }

        for (const w of this.wildlife) {
            w.x -= w.speed * worldMultiplier * dt;
            w.y += Math.sin(this.animTime * 2.8 + w.phase) * 18 * dt;
            if (w.x < -30) {
                w.x = this.width + 30;
            }
        }

        for (const e of this.embers) {
            e.x += e.vx * worldMultiplier * dt;
            e.y += e.vy * dt;
            if (e.x < -8) e.x = this.width + 8;
            if (e.y < -8) {
                e.y = this.height - 16;
                e.x = Math.random() * this.width;
            }
        }

        for (const b of this.bubbles) {
            b.x += (b.vx * worldMultiplier + Math.sin(this.animTime * 3 + b.wobble) * 14) * dt;
            b.y += b.vy * dt;
            if (b.x < -12) b.x = this.width + 12;
            if (b.y < -12) {
                b.y = this.height + 10;
                b.x = Math.random() * this.width;
            }
        }
    }

    drawBackdrop(ctx) {
        const gradKey = `${this.theme.skyTop}|${this.theme.skyMid || ""}|${this.theme.skyBottom}|${this.theme.horizonGlow}`;
        if (this.cachedGradKey !== gradKey) {
            const skyGrad = ctx.createLinearGradient(0, 0, 0, this.height);
            skyGrad.addColorStop(0, this.theme.skyTop);
            if (this.theme.skyMid) {
                skyGrad.addColorStop(0.52, this.theme.skyMid);
            }
            skyGrad.addColorStop(1, this.theme.skyBottom);

            const glowGrad = ctx.createRadialGradient(
                this.width * 0.5, this.height * 0.98, 20,
                this.width * 0.5, this.height * 0.98, this.width * 0.65
            );
            glowGrad.addColorStop(0, this.theme.horizonGlow);
            glowGrad.addColorStop(1, "rgba(0, 0, 0, 0)");

            this.cachedGradKey = gradKey;
            this.cachedSkyGrad = skyGrad;
            this.cachedGlowGrad = glowGrad;
        }
        ctx.fillStyle = this.cachedSkyGrad;
        ctx.fillRect(0, 0, this.width, this.height);

        // Warm daytime sun halo for bright blue-sky levels
        if (this.theme.daySky) {
            const sunX = this.width * 0.84;
            const sunY = 78;
            const sunGlow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 175);
            sunGlow.addColorStop(0, "rgba(254, 249, 195, 0.96)");
            sunGlow.addColorStop(0.22, "rgba(254, 240, 138, 0.52)");
            sunGlow.addColorStop(0.6, "rgba(186, 230, 253, 0.16)");
            sunGlow.addColorStop(1, "rgba(186, 230, 253, 0)");
            ctx.fillStyle = sunGlow;
            ctx.beginPath();
            ctx.arc(sunX, sunY, 175, 0, Math.PI * 2);
            ctx.fill();
        }

        // Horizon atmospheric bloom
        ctx.save();
        ctx.globalAlpha = this.theme.daySky ? 0.34 : 0.28;
        ctx.fillStyle = this.cachedGlowGrad;
        ctx.fillRect(0, this.height * 0.45, this.width, this.height * 0.55);
        ctx.restore();

        // Twinkling stars (night / space / high-altitude levels)
        for (const star of this.stars) {
            ctx.fillStyle = `rgba(241, 245, 249, ${0.45 + 0.45 * Math.sin(star.twinklePhase)})`;
            ctx.fillRect(star.x, star.y, star.size, star.size);
        }

        // Drifting background clouds (behind distant peaks/ridges)
        for (const c of this.clouds) {
            if (!c.foreground) {
                this.drawCloud(ctx, c, (this.theme.daySky || this.theme.mountainScape) ? 0.65 : 1.0);
            }
        }

        if (this.theme.mountainScape) {
            this.drawMountainRanges(ctx);
        } else if (this.theme.neonCity) {
            this.drawCitySkyline(ctx);
        } else if (this.theme.desertStorm) {
            this.drawDesertScape(ctx);
        } else if (this.theme.frozenWorld) {
            this.drawFrozenScape(ctx);
        } else if (this.theme.jungleEscape) {
            this.drawJungleScape(ctx);
        } else if (this.theme.industrialFactory) {
            this.drawFactoryInterior(ctx);
        } else if (this.theme.outerSpace) {
            this.drawSpaceVista(ctx);
        } else if (this.theme.magneticWorld) {
            this.drawMagneticWorld(ctx);
        } else if (this.theme.phantomChase) {
            this.drawPhantomVista(ctx);
        } else if (this.theme.volcanoEscape) {
            this.drawVolcanoVista(ctx);
        } else if (this.theme.oceanStorm) {
            this.drawOceanStorm(ctx);
        } else if (this.theme.cyberTunnel) {
            this.drawCyberTunnel(ctx);
        } else if (this.theme.gravityWorld) {
            this.drawGravityWorld(ctx);
        } else if (this.theme.skyFortress) {
            this.drawSkyFortress(ctx);
        } else if (this.theme.lightningValley) {
            this.drawLightningValley(ctx);
        } else if (this.theme.hauntedSky) {
            this.drawHauntedSky(ctx);
        } else if (this.theme.timeWarp) {
            this.drawTimeWarp(ctx);
        } else if (this.theme.magneticStorm) {
            this.drawMagneticStorm(ctx);
        } else if (this.theme.dragonsFlight) {
            this.drawDragonsFlight(ctx);
        } else if (this.theme.crystalKingdom) {
            this.drawCrystalKingdom(ctx);
        } else if (this.theme.cyberpunkMetropolis) {
            this.drawCyberpunkMetropolis(ctx);
        } else if (this.theme.blackHoleEscape) {
            this.drawBlackHoleEscape(ctx);
        } else if (this.theme.ultimateArena) {
            this.drawUltimateArena(ctx);
        } else if (this.theme.finalSkyMission) {
            this.drawFinalSkyMission(ctx);
        } else {
            // Distant scrolling skyline/ridge silhouette
            ctx.save();
            ctx.globalAlpha = this.theme.daySky ? 0.26 : 1.0;
            ctx.fillStyle = this.theme.silhouetteColor;
            ctx.beginPath();
            ctx.moveTo(0, this.height);
            for (let sx = -240; sx <= this.width + 240; sx += 80) {
                const x = sx - this.silhouetteOffset;
                const peakH = 52 + Math.abs(Math.sin(sx * 0.03)) * 64;
                ctx.lineTo(x, this.height - peakH);
                ctx.lineTo(x + 48, this.height - peakH * 0.72);
            }
            ctx.lineTo(this.width, this.height);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }

        // Foreground puffy animated clouds
        for (const c of this.clouds) {
            if (c.foreground) {
                this.drawCloud(ctx, c, 0.88);
            }
        }

        // Glowing cyber expressway on Neon City, subtle grid elsewhere (skipped over desert/frozen/jungle/factory/space vistas)
        if (this.theme.neonCity) {
            this.drawGlowingRoads(ctx);
        } else if (!this.theme.desertStorm && !this.theme.frozenWorld && !this.theme.jungleEscape && !this.theme.industrialFactory && !this.theme.outerSpace && !this.theme.magneticWorld && !this.theme.phantomChase &&
            !this.theme.volcanoEscape && !this.theme.oceanStorm && !this.theme.cyberTunnel && !this.theme.gravityWorld && !this.theme.skyFortress &&
            !this.theme.lightningValley && !this.theme.hauntedSky && !this.theme.timeWarp && !this.theme.magneticStorm && !this.theme.dragonsFlight &&
            !this.theme.crystalKingdom && !this.theme.cyberpunkMetropolis && !this.theme.blackHoleEscape && !this.theme.ultimateArena && !this.theme.finalSkyMission) {
            ctx.save();
            ctx.strokeStyle = this.theme.gridColor;
            ctx.lineWidth = 1;
            const horizonY = this.height - 68;
            for (let y = horizonY; y <= this.height; y += 17) {
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(this.width, y);
                ctx.stroke();
            }
            for (let gx = -this.gridOffset; gx <= this.width + 60; gx += 60) {
                ctx.beginPath();
                ctx.moveTo(gx, horizonY);
                ctx.lineTo(gx - 28, this.height);
                ctx.stroke();
            }
            ctx.restore();
        }
    }

    drawCloud(ctx, c, alphaScale = 1.0) {
        ctx.save();
        ctx.globalAlpha = alphaScale;
        ctx.fillStyle = this.theme.cloudTint;
        ctx.beginPath();
        ctx.ellipse(c.x, c.y, c.width * 0.5, c.height * 0.5, 0, 0, Math.PI * 2);
        ctx.ellipse(c.x - c.width * 0.22, c.y - c.height * 0.28, c.width * 0.26, c.height * 0.46, 0, 0, Math.PI * 2);
        ctx.ellipse(c.x + c.width * 0.04, c.y - c.height * 0.36, c.width * 0.24, c.height * 0.48, 0, 0, Math.PI * 2);
        ctx.ellipse(c.x + c.width * 0.24, c.y - c.height * 0.2, c.width * 0.22, c.height * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();

        if (this.theme.daySky || this.theme.mountainScape) {
            ctx.fillStyle = "rgba(186, 230, 253, 0.35)";
            ctx.beginPath();
            ctx.ellipse(c.x, c.y + c.height * 0.24, c.width * 0.46, c.height * 0.24, 0, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    /**
     * Renders large layered alpine mountain peaks with snow caps and canyon mist.
     */
    drawMountainRanges(ctx) {
        const farPeaks = [
            { dx: 0, w: 260, h: 245 },
            { dx: 190, w: 280, h: 285 },
            { dx: 360, w: 230, h: 220 }
        ];
        ctx.save();
        for (let base = -480; base <= this.width + 480; base += 480) {
            for (const p of farPeaks) {
                const peakX = base + p.dx - this.farMountainOffset;
                const peakY = this.height - p.h;

                // Main granite slope
                ctx.fillStyle = "#1e3a5f";
                ctx.beginPath();
                ctx.moveTo(peakX - p.w * 0.5, this.height);
                ctx.lineTo(peakX, peakY);
                ctx.lineTo(peakX + p.w * 0.5, this.height);
                ctx.closePath();
                ctx.fill();

                // Sunlit left ridge facet
                ctx.fillStyle = "#2b5280";
                ctx.beginPath();
                ctx.moveTo(peakX - p.w * 0.5, this.height);
                ctx.lineTo(peakX, peakY);
                ctx.lineTo(peakX - p.w * 0.06, this.height);
                ctx.closePath();
                ctx.fill();

                // Snow cap along summit
                const capRatio = 0.28;
                ctx.fillStyle = "rgba(241, 245, 249, 0.9)";
                ctx.beginPath();
                ctx.moveTo(peakX, peakY);
                ctx.lineTo(peakX - p.w * 0.5 * capRatio, peakY + p.h * capRatio);
                ctx.lineTo(peakX - p.w * 0.05, peakY + p.h * (capRatio - 0.04));
                ctx.lineTo(peakX + p.w * 0.06, peakY + p.h * (capRatio + 0.02));
                ctx.lineTo(peakX + p.w * 0.5 * capRatio, peakY + p.h * capRatio);
                ctx.closePath();
                ctx.fill();
            }
        }

        // Foreground darker cliff peaks
        const nearPeaks = [
            { dx: 0, w: 210, h: 165 },
            { dx: 170, w: 220, h: 195 }
        ];
        for (let base = -360; base <= this.width + 360; base += 360) {
            for (const p of nearPeaks) {
                const peakX = base + p.dx - this.nearMountainOffset;
                const peakY = this.height - p.h;
                ctx.fillStyle = this.theme.silhouetteColor;
                ctx.beginPath();
                ctx.moveTo(peakX - p.w * 0.5, this.height);
                ctx.lineTo(peakX, peakY);
                ctx.lineTo(peakX + p.w * 0.5, this.height);
                ctx.closePath();
                ctx.fill();

                // Highlight edge crest
                ctx.strokeStyle = "rgba(125, 211, 252, 0.28)";
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(peakX - p.w * 0.5, this.height);
                ctx.lineTo(peakX, peakY);
                ctx.stroke();
            }
        }

        // Low valley alpine mist
        const mist = ctx.createLinearGradient(0, this.height - 95, 0, this.height);
        mist.addColorStop(0, "rgba(186, 230, 253, 0)");
        mist.addColorStop(1, "rgba(186, 230, 253, 0.22)");
        ctx.fillStyle = mist;
        ctx.fillRect(0, this.height - 95, this.width, 95);
        ctx.restore();
    }

    /**
     * Renders cyberpunk skyscrapers, animated city window lights, and neon holo-billboards.
     */
    drawCitySkyline(ctx) {
        const farTowers = [
            { dx: 12, w: 66, h: 245, spire: true, hue: "#38bdf8" },
            { dx: 96, w: 82, h: 310, spire: false, hue: "#e879f9" },
            { dx: 196, w: 58, h: 215, spire: true, hue: "#22d3ee" },
            { dx: 274, w: 94, h: 285, spire: false, hue: "#f472b6" },
            { dx: 386, w: 72, h: 250, spire: true, hue: "#a855f7" }
        ];

        ctx.save();
        for (let base = -480; base <= this.width + 480; base += 480) {
            for (const t of farTowers) {
                const bx = base + t.dx - this.farCityOffset;
                const by = this.height - 64 - t.h;
                ctx.fillStyle = "#110a2a";
                ctx.fillRect(bx, by, t.w, t.h);

                if (t.spire) {
                    ctx.fillStyle = "#1f1247";
                    ctx.fillRect(bx + t.w * 0.45, by - 30, 4, 30);
                    const blink = 0.45 + 0.55 * Math.sin(this.animTime * 4 + t.dx);
                    ctx.fillStyle = `rgba(232, 121, 249, ${blink})`;
                    ctx.beginPath();
                    ctx.arc(bx + t.w * 0.45 + 2, by - 32, 3, 0, Math.PI * 2);
                    ctx.fill();
                }

                // Subtle animated background tower windows
                for (let wy = by + 14; wy < this.height - 76; wy += 16) {
                    for (let wx = bx + 10; wx < bx + t.w - 12; wx += 14) {
                        const litPhase = Math.sin(this.animTime * 1.4 + wx * 0.13 + wy * 0.21);
                        if (litPhase > -0.15) {
                            ctx.fillStyle = litPhase > 0.65 ? "rgba(232, 121, 249, 0.45)" : "rgba(56, 189, 248, 0.34)";
                            ctx.fillRect(wx, wy, 7, 6);
                        }
                    }
                }
            }
        }

        // Foreground sleek cyber towers & neon advertisements
        const nearTowers = [
            { dx: 18, w: 92, h: 225, ad: "CYBER-9", adColor: "#e879f9" },
            { dx: 142, w: 78, h: 175, ad: "VOLT FUEL", adColor: "#22d3ee" },
            { dx: 248, w: 108, h: 260, ad: "NEXUS 24/7", adColor: "#f59e0b" }
        ];

        for (let base = -420; base <= this.width + 420; base += 420) {
            for (const n of nearTowers) {
                const bx = base + n.dx - this.nearCityOffset;
                const by = this.height - 64 - n.h;

                const grad = ctx.createLinearGradient(bx, by, bx, by + n.h);
                grad.addColorStop(0, "#170f38");
                grad.addColorStop(1, "#090418");
                ctx.fillStyle = grad;
                ctx.fillRect(bx, by, n.w, n.h);

                // Vertical neon architectural edge strip
                const pulse = 0.6 + 0.4 * Math.sin(this.animTime * 3.6 + n.dx);
                ctx.strokeStyle = n.adColor;
                ctx.globalAlpha = 0.48 * pulse;
                ctx.lineWidth = 2;
                ctx.strokeRect(bx + 1, by + 1, n.w - 2, n.h);
                ctx.globalAlpha = 1;

                // Animated building light strips
                for (let row = 0; row < 6; row++) {
                    const wy = by + 56 + row * 24;
                    if (wy < this.height - 76) {
                        const stripOn = Math.sin(this.animTime * 2.5 + row * 1.1 + n.dx) > -0.35;
                        ctx.fillStyle = stripOn ? "rgba(103, 232, 249, 0.55)" : "rgba(56, 189, 248, 0.14)";
                        ctx.fillRect(bx + 12, wy, n.w - 24, 4);
                    }
                }

                // Glowing neon advertisement billboard
                const adW = n.w - 14;
                const adH = 26;
                const adX = bx + 7;
                const adY = by + 14;
                ctx.save();
                ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
                ctx.strokeStyle = n.adColor;
                ctx.shadowColor = n.adColor;
                ctx.shadowBlur = 10 * pulse;
                ctx.lineWidth = 1.8;
                ctx.fillRect(adX, adY, adW, adH);
                ctx.strokeRect(adX, adY, adW, adH);

                ctx.fillStyle = n.adColor;
                ctx.font = "700 10px 'Orbitron', 'Segoe UI', sans-serif";
                ctx.textAlign = "center";
                ctx.fillText(n.ad, adX + adW * 0.5, adY + 17);
                ctx.restore();
            }
        }
        ctx.restore();
    }

    /**
     * Renders aurora borealis, frozen glacier mountains, ice cave ceiling overhangs, frozen lake, and falling snow.
     */
    drawFrozenScape(ctx) {
        ctx.save();

        // Shimmering aurora borealis arc
        const aurora = ctx.createLinearGradient(0, 26, this.width, 140);
        aurora.addColorStop(0, "rgba(52, 211, 153, 0)");
        aurora.addColorStop(0.35, "rgba(34, 211, 238, 0.22)");
        aurora.addColorStop(0.68, "rgba(110, 231, 183, 0.20)");
        aurora.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.fillStyle = aurora;
        ctx.beginPath();
        ctx.moveTo(0, 88);
        for (let x = 0; x <= this.width; x += 60) {
            ctx.lineTo(x, 62 + Math.sin(x * 0.008 + this.animTime * 0.9) * 24);
        }
        ctx.lineTo(this.width, 130);
        ctx.lineTo(0, 130);
        ctx.closePath();
        ctx.fill();

        // Frozen crystalline glacier mountains
        const peaks = [
            { dx: 30, w: 230, h: 245 },
            { dx: 205, w: 260, h: 280 },
            { dx: 390, w: 210, h: 215 }
        ];
        for (let base = -480; base <= this.width + 480; base += 480) {
            for (const p of peaks) {
                const px = base + p.dx - this.frozenOffset * 0.35;
                const topY = this.height - 54 - p.h;
                ctx.fillStyle = "#0e4d6d";
                ctx.beginPath();
                ctx.moveTo(px - p.w * 0.5, this.height - 54);
                ctx.lineTo(px, topY);
                ctx.lineTo(px + p.w * 0.5, this.height - 54);
                ctx.closePath();
                ctx.fill();

                ctx.fillStyle = "#38bdf8";
                ctx.globalAlpha = 0.35;
                ctx.beginPath();
                ctx.moveTo(px - p.w * 0.5, this.height - 54);
                ctx.lineTo(px, topY);
                ctx.lineTo(px - p.w * 0.04, this.height - 54);
                ctx.closePath();
                ctx.fill();
                ctx.globalAlpha = 1;

                // Crisp frost snow cap
                ctx.fillStyle = "rgba(240, 249, 255, 0.88)";
                ctx.beginPath();
                ctx.moveTo(px, topY);
                ctx.lineTo(px - p.w * 0.16, topY + p.h * 0.32);
                ctx.lineTo(px + p.w * 0.16, topY + p.h * 0.30);
                ctx.closePath();
                ctx.fill();
            }
        }

        // Upper ice cave crystalline ceiling overhang & hanging icicle teeth
        ctx.fillStyle = "#082f49";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(this.width, 0);
        ctx.lineTo(this.width, 26);
        for (let ix = this.width; ix >= -40; ix -= 42) {
            const worldX = ix + this.frozenOffset * 0.65;
            const teethH = 16 + Math.abs(Math.sin(worldX * 0.05)) * 22;
            ctx.lineTo(ix + 21, teethH);
            ctx.lineTo(ix, 12);
        }
        ctx.closePath();
        ctx.fill();

        // Mirror-gloss frozen lake along lower basin
        const lakeTop = this.height - 54;
        const lakeGrad = ctx.createLinearGradient(0, lakeTop, 0, this.height);
        lakeGrad.addColorStop(0, "#7dd3fc");
        lakeGrad.addColorStop(0.35, "#38bdf8");
        lakeGrad.addColorStop(1, "#0369a1");
        ctx.fillStyle = lakeGrad;
        ctx.fillRect(0, lakeTop, this.width, 54);

        // Specular diagonal ice glare & scrolling surface fractures
        ctx.strokeStyle = "rgba(240, 249, 255, 0.62)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, lakeTop);
        ctx.lineTo(this.width, lakeTop);
        ctx.stroke();

        ctx.strokeStyle = "rgba(224, 242, 254, 0.36)";
        ctx.lineWidth = 1.5;
        for (let base = -480; base <= this.width + 480; base += 120) {
            const gx = base - (this.frozenOffset % 120);
            ctx.beginPath();
            ctx.moveTo(gx, lakeTop + 6);
            ctx.lineTo(gx - 28, this.height - 4);
            ctx.stroke();
        }

        // Falling snow crystals
        ctx.fillStyle = "rgba(248, 250, 252, 0.85)";
        for (const f of this.snowflakes) {
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }

    /**
     * Renders dense jungle trees, waterfalls, swaying hanging vines, tropical plants, and animated wildlife.
     */
    drawJungleScape(ctx) {
        ctx.save();

        // Warm canopy sunbeams slanting down through emerald mist
        for (let b = 0; b < 3; b++) {
            const bx = 140 + b * 310;
            const beamGrad = ctx.createLinearGradient(bx, 0, bx + 90, this.height);
            beamGrad.addColorStop(0, "rgba(254, 249, 195, 0.14)");
            beamGrad.addColorStop(1, "rgba(134, 239, 172, 0)");
            ctx.fillStyle = beamGrad;
            ctx.beginPath();
            ctx.moveTo(bx - 30, 0);
            ctx.lineTo(bx + 70, 0);
            ctx.lineTo(bx + 170, this.height);
            ctx.lineTo(bx + 45, this.height);
            ctx.closePath();
            ctx.fill();
        }

        // Far misty jungle cliff & thundering waterfalls
        const waterfalls = [130, 385];
        for (let base = -480; base <= this.width + 480; base += 480) {
            for (const wxOff of waterfalls) {
                const wx = base + wxOff - this.jungleOffset * 0.4;
                // Mossy gorge cliff backdrop behind waterfall
                ctx.fillStyle = "#064e3b";
                ctx.fillRect(wx - 48, 90, 96, this.height - 90);

                // Cascading animated waterfall stream
                const wfGrad = ctx.createLinearGradient(wx, 90, wx, this.height);
                wfGrad.addColorStop(0, "rgba(186, 230, 253, 0.82)");
                wfGrad.addColorStop(0.6, "rgba(103, 232, 249, 0.56)");
                wfGrad.addColorStop(1, "rgba(240, 249, 255, 0.85)");
                ctx.fillStyle = wfGrad;
                ctx.fillRect(wx - 22, 92, 44, this.height - 92);

                // Animated falling water foam lines
                ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
                ctx.lineWidth = 2;
                const dropOff = (this.animTime * 210) % 44;
                for (let wy = 92 + dropOff; wy < this.height - 20; wy += 44) {
                    ctx.beginPath();
                    ctx.moveTo(wx - 10, wy);
                    ctx.lineTo(wx - 10, wy + 18);
                    ctx.moveTo(wx + 8, wy - 14);
                    ctx.lineTo(wx + 8, wy + 8);
                    ctx.stroke();
                }

                // Swirling mist plume at waterfall base
                ctx.fillStyle = "rgba(224, 242, 254, 0.45)";
                ctx.beginPath();
                ctx.ellipse(wx, this.height - 18, 42, 18, 0, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Giant ancient jungle trees + upper canopy crowns
        const trees = [45, 235, 395];
        for (let base = -480; base <= this.width + 480; base += 480) {
            for (const txOff of trees) {
                const tx = base + txOff - this.jungleOffset * 0.75;
                // Giant mahogany tree trunk
                const trunkGrad = ctx.createLinearGradient(tx - 18, 0, tx + 18, 0);
                trunkGrad.addColorStop(0, "#451a03");
                trunkGrad.addColorStop(0.5, "#78350f");
                trunkGrad.addColorStop(1, "#290e02");
                ctx.fillStyle = trunkGrad;
                ctx.fillRect(tx - 18, 0, 36, this.height);

                // Upper dense leafy crown arch
                ctx.fillStyle = "#14532d";
                ctx.beginPath();
                ctx.arc(tx, 24, 72, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = "#166534";
                ctx.beginPath();
                ctx.arc(tx - 34, 42, 46, 0, Math.PI * 2);
                ctx.arc(tx + 38, 36, 48, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Foreground swaying hanging vines & tropical blossoms along bottom floor
        for (let base = -480; base <= this.width + 480; base += 160) {
            const vx = base + 80 - this.jungleOffset;
            const sway = Math.sin(this.animTime * 2.2 + base * 0.02) * 10;
            ctx.strokeStyle = "#22c55e";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(vx, 0);
            ctx.quadraticCurveTo(vx + sway * 0.6, 45, vx + sway, 88);
            ctx.stroke();

            // Lush floor tropical ferns & blossoms
            const fy = this.height - 16;
            ctx.fillStyle = "#15803d";
            ctx.beginPath();
            ctx.ellipse(vx - 14, fy, 26, 12, -0.3, 0, Math.PI * 2);
            ctx.ellipse(vx + 14, fy, 26, 12, 0.3, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#fb7185";
            ctx.beginPath();
            ctx.arc(vx, fy - 12, 4.5, 0, Math.PI * 2);
            ctx.fill();
        }

        // Animated jungle wildlife (flapping birds, butterflies & glowing fireflies)
        for (const w of this.wildlife) {
            if (w.kind === "firefly") {
                const glow = 0.4 + 0.6 * Math.abs(Math.sin(this.animTime * 4 + w.phase));
                ctx.fillStyle = `rgba(250, 204, 21, ${glow})`;
                ctx.beginPath();
                ctx.arc(w.x, w.y, 2.8, 0, Math.PI * 2);
                ctx.fill();
            } else {
                const wingY = Math.sin(this.animTime * 11 + w.phase) * 7;
                ctx.strokeStyle = w.color;
                ctx.lineWidth = w.kind === "bird" ? 2.4 : 2;
                ctx.beginPath();
                ctx.moveTo(w.x - 7, w.y - wingY);
                ctx.lineTo(w.x, w.y);
                ctx.lineTo(w.x + 7, w.y - wingY);
                ctx.stroke();
            }
        }

        ctx.restore();
    }

    /**
     * Renders glowing multi-lane cyber roads with animated lane dividers and ground traffic streaks.
     */
    drawGlowingRoads(ctx) {
        const roadTop = this.height - 64;
        ctx.save();

        const roadGrad = ctx.createLinearGradient(0, roadTop, 0, this.height);
        roadGrad.addColorStop(0, "#14082c");
        roadGrad.addColorStop(1, "#05020f");
        ctx.fillStyle = roadGrad;
        ctx.fillRect(0, roadTop, this.width, 64);

        // Glowing guard rails
        ctx.strokeStyle = "#e879f9";
        ctx.shadowColor = "#e879f9";
        ctx.shadowBlur = 12;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, roadTop);
        ctx.lineTo(this.width, roadTop);
        ctx.stroke();

        ctx.strokeStyle = "#22d3ee";
        ctx.shadowColor = "#22d3ee";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, this.height - 6);
        ctx.lineTo(this.width, this.height - 6);
        ctx.stroke();

        // Animated scrolling neon highway lane dividers
        ctx.shadowBlur = 6;
        ctx.strokeStyle = "rgba(103, 232, 249, 0.72)";
        ctx.setLineDash([28, 18]);
        ctx.lineDashOffset = this.roadOffset;
        for (const laneY of [roadTop + 21, roadTop + 42]) {
            ctx.beginPath();
            ctx.moveTo(0, laneY);
            ctx.lineTo(this.width, laneY);
            ctx.stroke();
        }
        ctx.setLineDash([]);

        // Fast-moving ground road headlight streaks
        const streakCount = 6;
        for (let i = 0; i < streakCount; i++) {
            const laneY = roadTop + (i % 2 === 0 ? 11 : 32);
            const dir = i % 2 === 0 ? -1 : 1;
            const speed = 260 + i * 55;
            const rawX = (i * 190 + this.animTime * speed * dir) % (this.width + 120);
            const x = rawX < -60 ? rawX + this.width + 120 : rawX;
            ctx.fillStyle = dir < 0 ? "#38bdf8" : "#fb7185";
            ctx.fillRect(x, laneY, 26, 3.5);
        }
        ctx.restore();
    }

    /**
     * Renders layered desert mesas/mountains, rolling sand dunes, and background cacti.
     */
    drawDesertScape(ctx) {
        ctx.save();

        // Hazy desert sun low over dunes
        const sunX = this.width * 0.78;
        const sunY = 104;
        const sunGrad = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 150);
        sunGrad.addColorStop(0, "rgba(254, 243, 199, 0.92)");
        sunGrad.addColorStop(0.32, "rgba(251, 146, 60, 0.45)");
        sunGrad.addColorStop(1, "rgba(251, 146, 60, 0)");
        ctx.fillStyle = sunGrad;
        ctx.beginPath();
        ctx.arc(sunX, sunY, 150, 0, Math.PI * 2);
        ctx.fill();

        // Far flat-top red-rock desert mountains / mesas
        const mesas = [
            { dx: 10, w: 190, h: 175 },
            { dx: 215, w: 150, h: 215 },
            { dx: 350, w: 170, h: 155 }
        ];
        for (let base = -480; base <= this.width + 480; base += 480) {
            for (const m of mesas) {
                const mx = base + m.dx - this.desertMesaOffset;
                const topY = this.height - 62 - m.h;
                ctx.fillStyle = "#7c2d12";
                ctx.beginPath();
                ctx.moveTo(mx, this.height - 60);
                ctx.lineTo(mx + m.w * 0.22, topY);
                ctx.lineTo(mx + m.w * 0.76, topY);
                ctx.lineTo(mx + m.w, this.height - 60);
                ctx.closePath();
                ctx.fill();

                ctx.fillStyle = "rgba(251, 146, 60, 0.22)";
                ctx.fillRect(mx + m.w * 0.22, topY, m.w * 0.54, 6);
            }
        }

        // Far sunlit rolling sand dunes
        ctx.fillStyle = "#b45309";
        ctx.beginPath();
        ctx.moveTo(0, this.height);
        for (let base = -360; base <= this.width + 360; base += 360) {
            const x0 = base - this.desertDuneOffset * 0.55;
            ctx.quadraticCurveTo(x0 + 90, this.height - 150, x0 + 180, this.height - 102);
            ctx.quadraticCurveTo(x0 + 270, this.height - 64, x0 + 360, this.height - 106);
        }
        ctx.lineTo(this.width, this.height);
        ctx.closePath();
        ctx.fill();

        // Foreground golden sand dunes
        const duneGrad = ctx.createLinearGradient(0, this.height - 110, 0, this.height);
        duneGrad.addColorStop(0, "#f59e0b");
        duneGrad.addColorStop(0.55, "#d97706");
        duneGrad.addColorStop(1, "#78350f");
        ctx.fillStyle = duneGrad;
        ctx.beginPath();
        ctx.moveTo(0, this.height);
        for (let base = -360; base <= this.width + 360; base += 360) {
            const x0 = base - this.desertDuneOffset;
            ctx.quadraticCurveTo(x0 + 85, this.height - 112, x0 + 180, this.height - 74);
            ctx.quadraticCurveTo(x0 + 265, this.height - 44, x0 + 360, this.height - 78);
        }
        ctx.lineTo(this.width, this.height);
        ctx.closePath();
        ctx.fill();

        // Foreground desert cacti silhouettes along dune crests
        const cactusSpots = [52, 198, 315];
        for (let base = -360; base <= this.width + 360; base += 360) {
            for (const cxOff of cactusSpots) {
                const cx = base + cxOff - this.desertDuneOffset;
                const cy = this.height - 52;
                ctx.fillStyle = "#14532d";
                ctx.fillRect(cx - 4, cy - 34, 8, 36);
                ctx.fillRect(cx - 13, cy - 24, 9, 5);
                ctx.fillRect(cx - 13, cy - 32, 5, 11);
                ctx.fillRect(cx + 4, cy - 20, 9, 5);
                ctx.fillRect(cx + 8, cy - 29, 5, 12);
            }
        }
        ctx.restore();
    }

    /**
     * Renders aurora borealis, frozen glacier mountains, ice cave ceiling overhangs, frozen lake, and falling snow.
     */
    drawFrozenScape(ctx) {
        ctx.save();

        // Shimmering aurora borealis arc
        const aurora = ctx.createLinearGradient(0, 26, this.width, 140);
        aurora.addColorStop(0, "rgba(52, 211, 153, 0)");
        aurora.addColorStop(0.35, "rgba(34, 211, 238, 0.22)");
        aurora.addColorStop(0.68, "rgba(110, 231, 183, 0.20)");
        aurora.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.fillStyle = aurora;
        ctx.beginPath();
        ctx.moveTo(0, 88);
        for (let x = 0; x <= this.width; x += 60) {
            ctx.lineTo(x, 62 + Math.sin(x * 0.008 + this.animTime * 0.9) * 24);
        }
        ctx.lineTo(this.width, 130);
        ctx.lineTo(0, 130);
        ctx.closePath();
        ctx.fill();

        // Frozen crystalline glacier mountains
        const peaks = [
            { dx: 30, w: 230, h: 245 },
            { dx: 205, w: 260, h: 280 },
            { dx: 390, w: 210, h: 215 }
        ];
        for (let base = -480; base <= this.width + 480; base += 480) {
            for (const p of peaks) {
                const px = base + p.dx - this.frozenOffset * 0.35;
                const topY = this.height - 54 - p.h;
                ctx.fillStyle = "#0e4d6d";
                ctx.beginPath();
                ctx.moveTo(px - p.w * 0.5, this.height - 54);
                ctx.lineTo(px, topY);
                ctx.lineTo(px + p.w * 0.5, this.height - 54);
                ctx.closePath();
                ctx.fill();

                ctx.fillStyle = "#38bdf8";
                ctx.globalAlpha = 0.35;
                ctx.beginPath();
                ctx.moveTo(px - p.w * 0.5, this.height - 54);
                ctx.lineTo(px, topY);
                ctx.lineTo(px - p.w * 0.04, this.height - 54);
                ctx.closePath();
                ctx.fill();
                ctx.globalAlpha = 1;

                // Crisp frost snow cap
                ctx.fillStyle = "rgba(240, 249, 255, 0.88)";
                ctx.beginPath();
                ctx.moveTo(px, topY);
                ctx.lineTo(px - p.w * 0.16, topY + p.h * 0.32);
                ctx.lineTo(px + p.w * 0.16, topY + p.h * 0.30);
                ctx.closePath();
                ctx.fill();
            }
        }

        // Upper ice cave crystalline ceiling overhang & hanging icicle teeth
        ctx.fillStyle = "#082f49";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(this.width, 0);
        ctx.lineTo(this.width, 26);
        for (let ix = this.width; ix >= -40; ix -= 42) {
            const worldX = ix + this.frozenOffset * 0.65;
            const teethH = 16 + Math.abs(Math.sin(worldX * 0.05)) * 22;
            ctx.lineTo(ix + 21, teethH);
            ctx.lineTo(ix, 12);
        }
        ctx.closePath();
        ctx.fill();

        // Mirror-gloss frozen lake along lower basin
        const lakeTop = this.height - 54;
        const lakeGrad = ctx.createLinearGradient(0, lakeTop, 0, this.height);
        lakeGrad.addColorStop(0, "#7dd3fc");
        lakeGrad.addColorStop(0.35, "#38bdf8");
        lakeGrad.addColorStop(1, "#0369a1");
        ctx.fillStyle = lakeGrad;
        ctx.fillRect(0, lakeTop, this.width, 54);

        // Specular diagonal ice glare & scrolling surface fractures
        ctx.strokeStyle = "rgba(240, 249, 255, 0.62)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, lakeTop);
        ctx.lineTo(this.width, lakeTop);
        ctx.stroke();

        ctx.strokeStyle = "rgba(224, 242, 254, 0.36)";
        ctx.lineWidth = 1.5;
        for (let base = -480; base <= this.width + 480; base += 120) {
            const gx = base - (this.frozenOffset % 120);
            ctx.beginPath();
            ctx.moveTo(gx, lakeTop + 6);
            ctx.lineTo(gx - 28, this.height - 4);
            ctx.stroke();
        }

        // Falling snow crystals
        ctx.fillStyle = "rgba(248, 250, 252, 0.85)";
        for (const f of this.snowflakes) {
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }

    /**
     * Renders dense jungle trees, waterfalls, swaying hanging vines, tropical plants, and animated wildlife.
     */
    drawJungleScape(ctx) {
        ctx.save();

        // Warm canopy sunbeams slanting down through emerald mist
        for (let b = 0; b < 3; b++) {
            const bx = 140 + b * 310;
            const beamGrad = ctx.createLinearGradient(bx, 0, bx + 90, this.height);
            beamGrad.addColorStop(0, "rgba(254, 249, 195, 0.14)");
            beamGrad.addColorStop(1, "rgba(134, 239, 172, 0)");
            ctx.fillStyle = beamGrad;
            ctx.beginPath();
            ctx.moveTo(bx - 30, 0);
            ctx.lineTo(bx + 70, 0);
            ctx.lineTo(bx + 170, this.height);
            ctx.lineTo(bx + 45, this.height);
            ctx.closePath();
            ctx.fill();
        }

        // Far misty jungle cliff & thundering waterfalls
        const waterfalls = [130, 385];
        for (let base = -480; base <= this.width + 480; base += 480) {
            for (const wxOff of waterfalls) {
                const wx = base + wxOff - this.jungleOffset * 0.4;
                // Mossy gorge cliff backdrop behind waterfall
                ctx.fillStyle = "#064e3b";
                ctx.fillRect(wx - 48, 90, 96, this.height - 90);

                // Cascading animated waterfall stream
                const wfGrad = ctx.createLinearGradient(wx, 90, wx, this.height);
                wfGrad.addColorStop(0, "rgba(186, 230, 253, 0.82)");
                wfGrad.addColorStop(0.6, "rgba(103, 232, 249, 0.56)");
                wfGrad.addColorStop(1, "rgba(240, 249, 255, 0.85)");
                ctx.fillStyle = wfGrad;
                ctx.fillRect(wx - 22, 92, 44, this.height - 92);

                // Animated falling water foam lines
                ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
                ctx.lineWidth = 2;
                const dropOff = (this.animTime * 210) % 44;
                for (let wy = 92 + dropOff; wy < this.height - 20; wy += 44) {
                    ctx.beginPath();
                    ctx.moveTo(wx - 10, wy);
                    ctx.lineTo(wx - 10, wy + 18);
                    ctx.moveTo(wx + 8, wy - 14);
                    ctx.lineTo(wx + 8, wy + 8);
                    ctx.stroke();
                }

                // Swirling mist plume at waterfall base
                ctx.fillStyle = "rgba(224, 242, 254, 0.45)";
                ctx.beginPath();
                ctx.ellipse(wx, this.height - 18, 42, 18, 0, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Giant ancient jungle trees + upper canopy crowns
        const trees = [45, 235, 395];
        for (let base = -480; base <= this.width + 480; base += 480) {
            for (const txOff of trees) {
                const tx = base + txOff - this.jungleOffset * 0.75;
                // Giant mahogany tree trunk
                const trunkGrad = ctx.createLinearGradient(tx - 18, 0, tx + 18, 0);
                trunkGrad.addColorStop(0, "#451a03");
                trunkGrad.addColorStop(0.5, "#78350f");
                trunkGrad.addColorStop(1, "#290e02");
                ctx.fillStyle = trunkGrad;
                ctx.fillRect(tx - 18, 0, 36, this.height);

                // Upper dense leafy crown arch
                ctx.fillStyle = "#14532d";
                ctx.beginPath();
                ctx.arc(tx, 24, 72, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = "#166534";
                ctx.beginPath();
                ctx.arc(tx - 34, 42, 46, 0, Math.PI * 2);
                ctx.arc(tx + 38, 36, 48, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Foreground swaying hanging vines & tropical blossoms along bottom floor
        for (let base = -480; base <= this.width + 480; base += 160) {
            const vx = base + 80 - this.jungleOffset;
            const sway = Math.sin(this.animTime * 2.2 + base * 0.02) * 10;
            ctx.strokeStyle = "#22c55e";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(vx, 0);
            ctx.quadraticCurveTo(vx + sway * 0.6, 45, vx + sway, 88);
            ctx.stroke();

            // Lush floor tropical ferns & blossoms
            const fy = this.height - 16;
            ctx.fillStyle = "#15803d";
            ctx.beginPath();
            ctx.ellipse(vx - 14, fy, 26, 12, -0.3, 0, Math.PI * 2);
            ctx.ellipse(vx + 14, fy, 26, 12, 0.3, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#fb7185";
            ctx.beginPath();
            ctx.arc(vx, fy - 12, 4.5, 0, Math.PI * 2);
            ctx.fill();
        }

        // Animated jungle wildlife (flapping birds, butterflies & glowing fireflies)
        for (const w of this.wildlife) {
            if (w.kind === "firefly") {
                const glow = 0.4 + 0.6 * Math.abs(Math.sin(this.animTime * 4 + w.phase));
                ctx.fillStyle = `rgba(250, 204, 21, ${glow})`;
                ctx.beginPath();
                ctx.arc(w.x, w.y, 2.8, 0, Math.PI * 2);
                ctx.fill();
            } else {
                const wingY = Math.sin(this.animTime * 11 + w.phase) * 7;
                ctx.strokeStyle = w.color;
                ctx.lineWidth = w.kind === "bird" ? 2.4 : 2;
                ctx.beginPath();
                ctx.moveTo(w.x - 7, w.y - wingY);
                ctx.lineTo(w.x, w.y);
                ctx.lineTo(w.x + 7, w.y - wingY);
                ctx.stroke();
            }
        }

        ctx.restore();
    }

    /**
     * Renders rotating factory gears, industrial pipelines, steam ducts, and floor conveyor belts.
     */
    drawFactoryInterior(ctx) {
        ctx.save();

        // Steel structural bulkhead columns & riveted beams
        ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
        for (let base = -480; base <= this.width + 480; base += 240) {
            const colX = base - (this.factoryOffset % 240);
            ctx.fillRect(colX, 0, 26, this.height - 52);
            ctx.strokeStyle = "rgba(100, 116, 139, 0.35)";
            ctx.lineWidth = 2;
            ctx.strokeRect(colX, 0, 26, this.height - 52);
        }

        // Giant rotating machinery cogwheels along factory back wall
        const gears = [
            { dx: 110, y: 170, r: 58, teeth: 10, dir: 1, color: "rgba(71, 85, 105, 0.55)" },
            { dx: 205, y: 225, r: 42, teeth: 8, dir: -1, color: "rgba(180, 83, 9, 0.35)" },
            { dx: 360, y: 145, r: 64, teeth: 12, dir: 1, color: "rgba(51, 65, 85, 0.55)" }
        ];
        for (let base = -480; base <= this.width + 480; base += 480) {
            for (const g of gears) {
                this.drawGearWheel(ctx, base + g.dx - this.factoryOffset * 0.55, g.y, g.r, g.teeth, this.animTime * g.dir * 0.85, g.color);
            }
        }

        // Overhead & mid-wall horizontal industrial pipes with flange rings & steam puffs
        for (const pipeY of [42, 345]) {
            const pipeGrad = ctx.createLinearGradient(0, pipeY - 12, 0, pipeY + 12);
            pipeGrad.addColorStop(0, "#64748b");
            pipeGrad.addColorStop(0.5, "#334155");
            pipeGrad.addColorStop(1, "#0f172a");
            ctx.fillStyle = pipeGrad;
            ctx.fillRect(0, pipeY - 10, this.width, 20);

            for (let base = -480; base <= this.width + 480; base += 160) {
                const jx = base - (this.factoryOffset % 160);
                ctx.fillStyle = "#94a3b8";
                ctx.fillRect(jx - 4, pipeY - 13, 8, 26);

                // Steam vent pressure puff from wall duct
                const puffCycle = (((this.animTime * 0.8 + base * 0.01) % 1) + 1) % 1;
                ctx.fillStyle = `rgba(226, 232, 240, ${(1 - puffCycle) * 0.25})`;
                ctx.beginPath();
                ctx.arc(jx, pipeY - 16 - puffCycle * 36, 8 + puffCycle * 14, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Animated floor conveyor belt assembly line + crates
        const beltY = this.height - 52;
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(0, beltY, this.width, 52);

        // Hazard yellow/black chevron bumper strip
        ctx.fillStyle = "#facc15";
        ctx.fillRect(0, beltY, this.width, 8);
        ctx.fillStyle = "#0f172a";
        for (let hx = -(this.conveyorOffset % 24); hx < this.width + 24; hx += 24) {
            ctx.beginPath();
            ctx.moveTo(hx, beltY);
            ctx.lineTo(hx + 12, beltY);
            ctx.lineTo(hx + 6, beltY + 8);
            ctx.lineTo(hx - 6, beltY + 8);
            ctx.closePath();
            ctx.fill();
        }

        // Conveyor rollers & scrolling cargo crates
        for (let rx = -(this.conveyorOffset % 60); rx < this.width + 60; rx += 60) {
            ctx.fillStyle = "#475569";
            ctx.strokeStyle = "#94a3b8";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(rx, beltY + 30, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }
        for (let cx = -(this.conveyorOffset * 1.0) % 240; cx < this.width + 240; cx += 240) {
            ctx.fillStyle = "#b45309";
            ctx.strokeStyle = "#fb923c";
            ctx.lineWidth = 1.8;
            ctx.fillRect(cx + 20, beltY - 22, 34, 22);
            ctx.strokeRect(cx + 20, beltY - 22, 34, 22);
        }

        ctx.restore();
    }

    drawGearWheel(ctx, cx, cy, radius, teeth, angle, color) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angle);
        ctx.fillStyle = color;
        ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
        ctx.lineWidth = 2;

        ctx.beginPath();
        const outerR = radius + 9;
        for (let i = 0; i < teeth * 2; i++) {
            const a = (i * Math.PI) / teeth;
            const r = i % 2 === 0 ? outerR : radius - 4;
            const px = Math.cos(a) * r;
            const py = Math.sin(a) * r;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.36, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    /**
     * Renders outer-space nebula, ringed planets, distant asteroid belt, orbiting satellites, and a space station.
     */
    drawSpaceVista(ctx) {
        ctx.save();

        // Deep violet-cyan cosmic nebula glow
        const neb1 = ctx.createRadialGradient(220, 140, 15, 220, 140, 260);
        neb1.addColorStop(0, "rgba(168, 85, 247, 0.24)");
        neb1.addColorStop(0.55, "rgba(56, 189, 248, 0.10)");
        neb1.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = neb1;
        ctx.fillRect(0, 0, this.width, this.height);

        // Giant ringed Saturnian gas planet drifting gently
        const p1X = ((740 - this.spaceOffset * 0.35) % 1200 + 1200) % 1200 - 120;
        const p1Y = 128;
        const p1Grad = ctx.createRadialGradient(p1X - 18, p1Y - 18, 8, p1X, p1Y, 64);
        p1Grad.addColorStop(0, "#7dd3fc");
        p1Grad.addColorStop(0.55, "#2563eb");
        p1Grad.addColorStop(1, "#0f172a");
        ctx.fillStyle = p1Grad;
        ctx.beginPath();
        ctx.arc(p1X, p1Y, 62, 0, Math.PI * 2);
        ctx.fill();

        // Tilted planetary rings
        ctx.save();
        ctx.translate(p1X, p1Y);
        ctx.rotate(-0.28);
        ctx.strokeStyle = "rgba(186, 230, 253, 0.55)";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.ellipse(0, 0, 108, 22, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "rgba(168, 85, 247, 0.42)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, 0, 92, 17, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Secondary crimson cratered moon / dwarf planet
        const p2X = ((290 - this.spaceOffset * 0.22) % 1160 + 1160) % 1160 - 100;
        const p2Y = 415;
        const p2Grad = ctx.createRadialGradient(p2X - 10, p2Y - 10, 4, p2X, p2Y, 36);
        p2Grad.addColorStop(0, "#fb7185");
        p2Grad.addColorStop(0.6, "#9f1239");
        p2Grad.addColorStop(1, "#1e1b4b");
        ctx.fillStyle = p2Grad;
        ctx.beginPath();
        ctx.arc(p2X, p2Y, 36, 0, Math.PI * 2);
        ctx.fill();

        // Distant drifting background asteroid belt
        ctx.fillStyle = "rgba(100, 116, 139, 0.45)";
        for (let i = 0; i < 8; i++) {
            const ax = ((i * 155 - this.spaceOffset * 0.55) % 1080 + 1080) % 1080 - 60;
            const ay = 240 + Math.sin(i * 1.9) * 140;
            ctx.beginPath();
            ctx.ellipse(ax, ay, 8 + (i % 3) * 4, 6 + (i % 2) * 3, this.animTime * 0.4 + i, 0, Math.PI * 2);
            ctx.fill();
        }

        // Orbiting modular space station in far midground
        const stX = ((520 - this.spaceOffset * 0.45) % 1160 + 1160) % 1160 - 100;
        const stY = 310;
        ctx.save();
        ctx.translate(stX, stY);
        ctx.rotate(this.animTime * 0.14);
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 44, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#334155";
        ctx.fillRect(-52, -5, 104, 10);
        ctx.fillRect(-6, -52, 12, 104);
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Solar-wing communication satellite gliding overhead
        const satX = ((840 - this.spaceOffset * 0.85) % 1100 + 1100) % 1100 - 70;
        const satY = 210 + Math.sin(this.animTime * 1.1) * 14;
        ctx.save();
        ctx.translate(satX, satY);
        ctx.rotate(-0.18);
        ctx.fillStyle = "#1d4ed8";
        ctx.strokeStyle = "#93c5fd";
        ctx.lineWidth = 1.4;
        ctx.fillRect(-26, -7, 16, 14);
        ctx.strokeRect(-26, -7, 16, 14);
        ctx.fillRect(10, -7, 16, 14);
        ctx.strokeRect(10, -7, 16, 14);
        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(-7, -9, 14, 18);
        ctx.fillStyle = this.animTime % 1 < 0.5 ? "#34d399" : "#fb7185";
        ctx.beginPath();
        ctx.arc(0, -14, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.restore();
    }

    drawMagneticWorld(ctx) {
        ctx.save();

        // Distant magnetized ridge silhouette
        ctx.fillStyle = this.theme.silhouetteColor || "#0b1132";
        ctx.beginPath();
        ctx.moveTo(0, this.height);
        for (let sx = -240; sx <= this.width + 240; sx += 110) {
            const x = sx - (this.magneticOffset % 220);
            const spireH = 95 + Math.abs(Math.sin(sx * 0.017)) * 75;
            ctx.lineTo(x, this.height - spireH * 0.65);
            ctx.lineTo(x + 42, this.height - spireH);
            ctx.lineTo(x + 84, this.height - spireH * 0.55);
        }
        ctx.lineTo(this.width, this.height);
        ctx.closePath();
        ctx.fill();

        // Sweeping background electromagnetic flux field arches between floor & ceiling poles
        for (let p = 0; p < 4; p++) {
            const pylonX = ((p * 290 - this.magneticOffset * 1.15) % 1160 + 1160) % 1160 - 100;
            const isNorth = p % 2 === 0;
            const poleColor = isNorth ? "34, 211, 238" : "244, 63, 94";
            const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 3.1 + p);

            // Ceiling and floor magnetic coil pylons
            ctx.fillStyle = "#111827";
            ctx.strokeStyle = `rgba(${poleColor}, 0.72)`;
            ctx.lineWidth = 2;
            ctx.fillRect(pylonX - 18, 0, 36, 56);
            ctx.strokeRect(pylonX - 18, 0, 36, 56);
            ctx.fillRect(pylonX - 18, this.height - 62, 36, 62);
            ctx.strokeRect(pylonX - 18, this.height - 62, 36, 62);

            // Coil glow caps
            ctx.fillStyle = `rgba(${poleColor}, ${0.35 + pulse * 0.45})`;
            ctx.beginPath();
            ctx.arc(pylonX, 56, 14, 0, Math.PI, false);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(pylonX, this.height - 62, 14, Math.PI, Math.PI * 2, false);
            ctx.fill();

            // Background dipole field curves
            ctx.strokeStyle = `rgba(${poleColor}, ${0.12 + pulse * 0.14})`;
            ctx.lineWidth = 1.6;
            for (const dir of [-1, 1]) {
                ctx.beginPath();
                ctx.moveTo(pylonX, 62);
                ctx.bezierCurveTo(
                    pylonX + dir * (65 + pulse * 20), 185,
                    pylonX + dir * (65 + pulse * 20), this.height - 190,
                    pylonX, this.height - 66
                );
                ctx.stroke();
            }
        }

        // Levitating ferrofluid metal shards drifting in midground parallax
        for (let i = 0; i < 7; i++) {
            const mx = ((i * 165 - this.magneticOffset * 0.72) % 1155 + 1155) % 1155 - 80;
            const my = 155 + (i % 4) * 78 + Math.sin(this.animTime * 2.2 + i * 1.3) * 16;
            ctx.save();
            ctx.translate(mx, my);
            ctx.rotate(this.animTime * 0.45 * (i % 2 === 0 ? 1 : -1) + i);
            ctx.fillStyle = "rgba(30, 41, 59, 0.85)";
            ctx.strokeStyle = i % 2 === 0 ? "rgba(56, 189, 248, 0.55)" : "rgba(232, 121, 249, 0.55)";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(0, -14);
            ctx.lineTo(12, 0);
            ctx.lineTo(0, 14);
            ctx.lineTo(-12, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }

        ctx.restore();
    }

    drawPhantomVista(ctx) {
        ctx.save();

        // Dark fortified escape canyon skyline with crimson alert strobes
        ctx.fillStyle = this.theme.silhouetteColor || "#12071e";
        ctx.beginPath();
        ctx.moveTo(0, this.height);
        for (let sx = -240; sx <= this.width + 240; sx += 96) {
            const x = sx - (this.phantomOffset % 192);
            const h = 115 + (Math.abs(Math.sin(sx * 0.04)) * 90);
            ctx.lineTo(x, this.height - h);
            ctx.lineTo(x + 64, this.height - h);
            ctx.lineTo(x + 64, this.height - 54);
        }
        ctx.lineTo(this.width, this.height);
        ctx.closePath();
        ctx.fill();

        // Sweeping crimson & violet security searchlight beams from watchtowers
        const strobe = 0.5 + 0.5 * Math.sin(this.animTime * 6.5);
        for (let b = 0; b < 3; b++) {
            const baseX = ((b * 360 - this.phantomOffset * 0.65) % 1080 + 1080) % 1080 - 60;
            const sweep = Math.sin(this.animTime * 2.1 + b * 2.1) * 140;
            const beamGrad = ctx.createLinearGradient(baseX, this.height, baseX + sweep, 0);
            beamGrad.addColorStop(0, `rgba(244, 63, 94, ${0.18 + strobe * 0.14})`);
            beamGrad.addColorStop(1, "rgba(168, 85, 247, 0)");
            ctx.fillStyle = beamGrad;
            ctx.beginPath();
            ctx.moveTo(baseX - 10, this.height - 55);
            ctx.lineTo(baseX + sweep - 68, 0);
            ctx.lineTo(baseX + sweep + 68, 0);
            ctx.lineTo(baseX + 10, this.height - 55);
            ctx.closePath();
            ctx.fill();

            // Flashing rooftop beacon
            ctx.fillStyle = strobe > 0.5 ? "#fb7185" : "#c084fc";
            ctx.beginPath();
            ctx.arc(baseX, this.height - 58, 3.2, 0, Math.PI * 2);
            ctx.fill();
        }

        // Fast horizontal chase tunnel ribbing & high-speed streaks
        ctx.strokeStyle = "rgba(244, 63, 94, 0.24)";
        ctx.lineWidth = 2;
        for (let i = 0; i < 8; i++) {
            const lx = ((i * 150 - this.phantomOffset * 2.2) % 1200 + 1200) % 1200 - 100;
            const ly = 48 + ((i * 67) % (this.height - 96));
            ctx.beginPath();
            ctx.moveTo(lx, ly);
            ctx.lineTo(lx + 72, ly);
            ctx.stroke();
        }

        ctx.restore();
    }

    drawVolcanoVista(ctx) {
        ctx.save();

        // Jagged obsidian volcanic calderas with glowing crater rims
        ctx.fillStyle = "#1c0a09";
        ctx.beginPath();
        ctx.moveTo(0, this.height);
        for (let sx = -240; sx <= this.width + 240; sx += 160) {
            const x = sx - (this.volcanoOffset % 320);
            const h = 155 + (Math.abs(Math.sin(sx * 0.02)) * 85);
            ctx.lineTo(x + 40, this.height - h);
            ctx.lineTo(x + 76, this.height - h + 18);
            ctx.lineTo(x + 116, this.height - h);
            ctx.lineTo(x + 160, this.height - 52);
        }
        ctx.lineTo(this.width, this.height);
        ctx.closePath();
        ctx.fill();

        // Flowing molten lava river at canyon floor
        const lavaGrad = ctx.createLinearGradient(0, this.height - 52, 0, this.height);
        lavaGrad.addColorStop(0, "rgba(251, 146, 60, 0.9)");
        lavaGrad.addColorStop(0.55, "#ea580c");
        lavaGrad.addColorStop(1, "#9a3412");
        ctx.fillStyle = lavaGrad;
        ctx.fillRect(0, this.height - 46, this.width, 46);

        // Glowing surface magma crust ripples & rising volcanic embers
        ctx.fillStyle = "#fde047";
        for (let i = 0; i < 7; i++) {
            const rx = ((i * 155 - this.volcanoOffset * 1.4) % 1085 + 1085) % 1085 - 60;
            ctx.fillRect(rx, this.height - 34 + Math.sin(this.animTime * 4 + i) * 4, 48, 4);
        }
        for (const e of this.embers) {
            ctx.fillStyle = e.r > 2.8 ? "rgba(253, 224, 71, 0.85)" : "rgba(251, 146, 60, 0.78)";
            ctx.beginPath();
            ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    drawOceanStorm(ctx) {
        ctx.save();

        // Diagonal underwater sunlight caustics
        for (let c = 0; c < 4; c++) {
            const cx = ((c * 280 - this.oceanOffset * 0.55) % 1120 + 1120) % 1120 - 80;
            const shaft = ctx.createLinearGradient(cx, 0, cx - 90, this.height);
            shaft.addColorStop(0, "rgba(103, 232, 249, 0.16)");
            shaft.addColorStop(1, "rgba(14, 116, 144, 0)");
            ctx.fillStyle = shaft;
            ctx.beginPath();
            ctx.moveTo(cx, 0);
            ctx.lineTo(cx + 85, 0);
            ctx.lineTo(cx - 45, this.height);
            ctx.lineTo(cx - 125, this.height);
            ctx.closePath();
            ctx.fill();
        }

        // Abyssal ocean trench ridge & swaying sea kelp
        ctx.fillStyle = "#042f2e";
        ctx.beginPath();
        ctx.moveTo(0, this.height);
        for (let sx = -180; sx <= this.width + 180; sx += 90) {
            const x = sx - (this.oceanOffset % 180);
            const h = 44 + Math.sin(sx * 0.04) * 24;
            ctx.lineTo(x, this.height - h);
        }
        ctx.lineTo(this.width, this.height);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "rgba(45, 212, 191, 0.45)";
        ctx.lineWidth = 4;
        for (let k = 0; k < 8; k++) {
            const kx = ((k * 135 - this.oceanOffset * 0.9) % 1080 + 1080) % 1080 - 40;
            const sway = Math.sin(this.animTime * 2.4 + k) * 16;
            ctx.beginPath();
            ctx.moveTo(kx, this.height);
            ctx.quadraticCurveTo(kx + sway, this.height - 62, kx + sway * 1.4, this.height - 118 - (k % 3) * 20);
            ctx.stroke();
        }

        // Underwater rising bubbles
        for (const b of this.bubbles) {
            ctx.strokeStyle = "rgba(165, 243, 252, 0.65)";
            ctx.fillStyle = "rgba(165, 243, 252, 0.14)";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }
        ctx.restore();
    }

    drawCyberTunnel(ctx) {
        ctx.save();

        // Armored upper & lower cyber-tunnel bulkheads
        ctx.fillStyle = "#020617";
        ctx.fillRect(0, 0, this.width, 40);
        ctx.fillRect(0, this.height - 40, this.width, 40);

        ctx.strokeStyle = "#06b6d4";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 40);
        ctx.lineTo(this.width, 40);
        ctx.moveTo(0, this.height - 40);
        ctx.lineTo(this.width, this.height - 40);
        ctx.stroke();

        // Fast scrolling digital tunnel frame ribs & neon data traces
        for (let i = 0; i < 8; i++) {
            const tx = ((i * 145 - this.tunnelOffset * 1.6) % 1160 + 1160) % 1160 - 80;
            ctx.strokeStyle = "rgba(34, 211, 238, 0.22)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(tx, 40);
            ctx.lineTo(tx - 32, 120);
            ctx.lineTo(tx - 32, this.height - 120);
            ctx.lineTo(tx, this.height - 40);
            ctx.stroke();

            ctx.fillStyle = i % 2 === 0 ? "#22d3ee" : "#34d399";
            ctx.fillRect(tx, 16, 48, 5);
            ctx.fillRect(tx, this.height - 21, 48, 5);
        }
        ctx.restore();
    }

    drawGravityWorld(ctx) {
        ctx.save();

        // Floating anti-gravity basalt monoliths & warp halos
        for (let i = 0; i < 6; i++) {
            const gx = ((i * 190 - this.gravityOffset * 0.65) % 1140 + 1140) % 1140 - 90;
            const gy = 130 + (i % 3) * 125 + Math.sin(this.animTime * 1.5 + i * 1.7) * 26;
            const invert = i % 2 === 1;
            ctx.fillStyle = "#1e1b4b";
            ctx.strokeStyle = invert ? "rgba(232, 121, 249, 0.55)" : "rgba(56, 189, 248, 0.55)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(gx, gy - (invert ? -34 : 34));
            ctx.lineTo(gx + 28, gy);
            ctx.lineTo(gx, gy + (invert ? -16 : 16));
            ctx.lineTo(gx - 28, gy);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.strokeStyle = "rgba(167, 139, 250, 0.24)";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.ellipse(gx, gy, 44, 14, this.animTime * 0.4 + i, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.restore();
    }

    drawSkyFortress(ctx) {
        ctx.save();

        // Distant floating sky-citadel bastions with turbine plumes
        for (let i = 0; i < 4; i++) {
            const fx = ((i * 285 - this.fortressOffset * 0.72) % 1140 + 1140) % 1140 - 95;
            const fy = 175 + (i % 2) * 135 + Math.sin(this.animTime * 1.2 + i) * 8;

            // Thruster support cone
            const jet = ctx.createLinearGradient(fx, fy + 24, fx, fy + 66);
            jet.addColorStop(0, "rgba(56, 189, 248, 0.65)");
            jet.addColorStop(1, "rgba(56, 189, 248, 0)");
            ctx.fillStyle = jet;
            ctx.fillRect(fx - 18, fy + 24, 36, 42);

            // Citadel platform & battlements
            ctx.fillStyle = "#1e293b";
            ctx.strokeStyle = "#fbbf24";
            ctx.lineWidth = 2;
            ctx.fillRect(fx - 54, fy - 12, 108, 36);
            ctx.strokeRect(fx - 54, fy - 12, 108, 36);
            ctx.fillStyle = "#334155";
            ctx.fillRect(fx - 34, fy - 38, 22, 26);
            ctx.fillRect(fx + 12, fy - 38, 22, 26);
            ctx.fillStyle = "#fde047";
            ctx.fillRect(fx - 26, fy - 30, 6, 8);
            ctx.fillRect(fx + 20, fy - 30, 6, 8);
        }
        ctx.restore();
    }

    drawLightningValley(ctx) {
        ctx.save();

        // Dark stormy canyon ridges
        ctx.fillStyle = "#090d1f";
        ctx.beginPath();
        ctx.moveTo(0, this.height);
        for (let sx = -240; sx <= this.width + 240; sx += 110) {
            const x = sx - (this.lightningOffset % 220);
            const peak = 110 + Math.abs(Math.sin(sx * 0.032)) * 90;
            ctx.lineTo(x + 55, this.height - peak);
            ctx.lineTo(x + 110, this.height - 58);
        }
        ctx.lineTo(this.width, this.height);
        ctx.closePath();
        ctx.fill();

        // Jagged forked cloud-to-ground sky lightning bolts
        for (let b = 0; b < 3; b++) {
            const bx = ((b * 340 - this.lightningOffset * 0.45) % 1020 + 1020) % 1020 - 30;
            const active = Math.sin(this.animTime * 4.5 + b * 2.1) > 0.35;
            if (active) {
                ctx.strokeStyle = "#e0f2fe";
                ctx.shadowColor = "#38bdf8";
                ctx.shadowBlur = 16;
                ctx.lineWidth = 2.6;
                ctx.beginPath();
                ctx.moveTo(bx, 0);
                let px = bx;
                for (let seg = 1; seg <= 6; seg++) {
                    px += (seg % 2 === 0 ? 18 : -16);
                    ctx.lineTo(px, seg * 72);
                }
                ctx.stroke();
            }
        }

        // Slanted heavy thunderstorm rain streaks
        ctx.shadowBlur = 0;
        ctx.strokeStyle = "rgba(186, 230, 253, 0.25)";
        ctx.lineWidth = 1.4;
        for (let r = 0; r < 14; r++) {
            const rx = ((r * 85 - this.lightningOffset * 1.9) % 1050 + 1050) % 1050 - 30;
            const ry = ((r * 53 + this.animTime * 340) % this.height);
            ctx.beginPath();
            ctx.moveTo(rx, ry);
            ctx.lineTo(rx - 10, ry + 26);
            ctx.stroke();
        }
        ctx.restore();
    }

    drawHauntedSky(ctx) {
        ctx.save();

        // Pale spectral crescent/full moon halo
        const moonX = this.width * 0.78;
        const moonY = 98;
        const moonGlow = ctx.createRadialGradient(moonX, moonY, 18, moonX, moonY, 120);
        moonGlow.addColorStop(0, "rgba(226, 232, 240, 0.85)");
        moonGlow.addColorStop(0.32, "rgba(167, 139, 250, 0.35)");
        moonGlow.addColorStop(1, "rgba(15, 23, 42, 0)");
        ctx.fillStyle = moonGlow;
        ctx.beginPath();
        ctx.arc(moonX, moonY, 120, 0, Math.PI * 2);
        ctx.fill();

        // Ruined gothic spires & drifting spectral fog bands
        ctx.fillStyle = "#090418";
        for (let s = 0; s < 5; s++) {
            const sx = ((s * 240 - this.hauntedOffset * 0.6) % 1200 + 1200) % 1200 - 100;
            const sh = 110 + (s % 3) * 35;
            ctx.fillRect(sx - 18, this.height - sh, 36, sh);
            ctx.beginPath();
            ctx.moveTo(sx - 22, this.height - sh);
            ctx.lineTo(sx, this.height - sh - 44);
            ctx.lineTo(sx + 22, this.height - sh);
            ctx.closePath();
            ctx.fill();
        }

        // Floating ghostly mist ribbons
        for (let f = 0; f < 4; f++) {
            const fy = 120 + f * 96 + Math.sin(this.animTime * 1.4 + f) * 14;
            const fogGrad = ctx.createLinearGradient(0, fy - 24, 0, fy + 24);
            fogGrad.addColorStop(0, "rgba(139, 92, 246, 0)");
            fogGrad.addColorStop(0.5, "rgba(167, 139, 250, 0.14)");
            fogGrad.addColorStop(1, "rgba(139, 92, 246, 0)");
            ctx.fillStyle = fogGrad;
            ctx.fillRect(0, fy - 24, this.width, 48);
        }
        ctx.restore();
    }

    drawTimeWarp(ctx) {
        ctx.save();

        // Giant celestial chrono-clock rings slowly rotating in cosmic rift
        for (let g = 0; g < 3; g++) {
            const cx = ((g * 380 - this.warpOffset * 0.45) % 1140 + 1140) % 1140 - 90;
            const cy = 170 + (g % 2) * 165;
            const r = 64 + g * 18;
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(this.animTime * (g % 2 === 0 ? 0.35 : -0.45));
            ctx.strokeStyle = "rgba(250, 204, 21, 0.24)";
            ctx.lineWidth = 3;
            ctx.setLineDash([12, 8]);
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.strokeStyle = "rgba(56, 189, 248, 0.28)";
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, -r * 0.72);
            ctx.moveTo(0, 0);
            ctx.lineTo(r * 0.5, 0);
            ctx.stroke();
            ctx.restore();
        }
        ctx.restore();
    }

    drawMagneticStorm(ctx) {
        ctx.save();

        // Supercharged magnetic storm plasma aurora bands
        for (let b = 0; b < 3; b++) {
            const yBase = 115 + b * 145;
            ctx.strokeStyle = b % 2 === 0 ? "rgba(232, 121, 249, 0.26)" : "rgba(34, 211, 238, 0.26)";
            ctx.lineWidth = 4;
            ctx.beginPath();
            for (let x = 0; x <= this.width; x += 32) {
                const y = yBase + Math.sin(x * 0.02 + this.animTime * 4.8 + b) * 32;
                if (x === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
        }

        // Swirling ferrofluid vortex particles
        for (let v = 0; v < 8; v++) {
            const vx = ((v * 150 - this.stormMagOffset * 1.1) % 1200 + 1200) % 1200 - 100;
            const vy = 90 + (v * 57) % (this.height - 180);
            ctx.fillStyle = v % 2 === 0 ? "#22d3ee" : "#f43f5e";
            ctx.fillRect(vx, vy, 5, 5);
        }
        ctx.restore();
    }

    drawDragonsFlight(ctx) {
        ctx.save();

        // Mythic floating sunset sanctuary crags
        ctx.fillStyle = "#29121a";
        for (let i = 0; i < 4; i++) {
            const rx = ((i * 290 - this.dragonOffset * 0.55) % 1160 + 1160) % 1160 - 100;
            const ry = 290 + (i % 2) * 85 + Math.sin(this.animTime * 1.1 + i) * 10;
            ctx.beginPath();
            ctx.moveTo(rx - 68, ry);
            ctx.lineTo(rx - 18, ry - 48);
            ctx.lineTo(rx + 28, ry - 32);
            ctx.lineTo(rx + 74, ry);
            ctx.lineTo(rx + 22, ry + 54);
            ctx.closePath();
            ctx.fill();
        }

        // Distant gliding wyvern silhouette across horizon sun
        const dx = ((760 - this.dragonOffset * 0.9) % 1120 + 1120) % 1120 - 80;
        const dy = 115 + Math.sin(this.animTime * 2.2) * 18;
        const wingY = Math.sin(this.animTime * 7.2) * 18;
        ctx.strokeStyle = "rgba(251, 146, 60, 0.58)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(dx - 24, dy + wingY);
        ctx.quadraticCurveTo(dx - 8, dy - 10, dx, dy);
        ctx.quadraticCurveTo(dx + 8, dy - 10, dx + 24, dy + wingY);
        ctx.stroke();

        ctx.restore();
    }

    drawCrystalKingdom(ctx) {
        ctx.save();

        // Faceted prismatic ceiling stalactites & bottom crystal geodes
        for (let i = 0; i < 8; i++) {
            const cx = ((i * 150 - this.crystalOffset * 0.68) % 1200 + 1200) % 1200 - 100;
            const hTop = 55 + (i % 3) * 28;
            const hBot = 65 + ((i + 1) % 3) * 30;
            const tint = i % 2 === 0 ? "rgba(56, 189, 248, 0.35)" : "rgba(232, 121, 249, 0.35)";

            ctx.fillStyle = tint;
            ctx.strokeStyle = "#e0f2fe";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(cx - 22, 0);
            ctx.lineTo(cx, hTop);
            ctx.lineTo(cx + 22, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(cx - 26, this.height);
            ctx.lineTo(cx, this.height - hBot);
            ctx.lineTo(cx + 26, this.height);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }
        ctx.restore();
    }

    drawCyberpunkMetropolis(ctx) {
        ctx.save();

        // Towering holographic cyberpunk megastructures + inverted skyway beams
        for (let b = 0; b < 7; b++) {
            const bx = ((b * 165 - this.cyberCityOffset * 0.78) % 1155 + 1155) % 1155 - 90;
            const bh = 165 + (b % 4) * 52;
            ctx.fillStyle = "#090720";
            ctx.fillRect(bx, this.height - bh, 118, bh);

            ctx.strokeStyle = b % 2 === 0 ? "#22d3ee" : "#ec4899";
            ctx.lineWidth = 2;
            ctx.strokeRect(bx + 10, this.height - bh + 20, 42, 16);
            ctx.fillStyle = b % 2 === 0 ? "rgba(34, 211, 238, 0.45)" : "rgba(236, 72, 153, 0.45)";
            ctx.fillRect(bx + 64, this.height - bh + 44, 34, 8);
        }

        // Overhead inverted skyway traffic light streaks
        for (let r = 0; r < 5; r++) {
            const rx = ((r * 220 - this.cyberCityOffset * 2.2) % 1100 + 1100) % 1100 - 60;
            ctx.fillStyle = r % 2 === 0 ? "#38bdf8" : "#f43f5e";
            ctx.fillRect(rx, 58 + (r % 2) * 26, 52, 4);
        }
        ctx.restore();
    }

    drawBlackHoleEscape(ctx) {
        ctx.save();

        // Central cosmic gravitational singularity & swirling accretion disk
        const bhX = this.width * 0.72;
        const bhY = this.height * 0.44;

        const lens = ctx.createRadialGradient(bhX, bhY, 34, bhX, bhY, 210);
        lens.addColorStop(0, "rgba(251, 146, 60, 0.65)");
        lens.addColorStop(0.35, "rgba(168, 85, 247, 0.35)");
        lens.addColorStop(1, "rgba(2, 6, 23, 0)");
        ctx.fillStyle = lens;
        ctx.beginPath();
        ctx.arc(bhX, bhY, 210, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(bhX, bhY);
        ctx.rotate(this.animTime * 0.55);
        ctx.strokeStyle = "rgba(253, 224, 71, 0.75)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(0, 0, 128, 32, 0.35, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "rgba(192, 132, 252, 0.55)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, 0, 165, 44, -0.35, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Pitch-black event horizon core
        ctx.fillStyle = "#000000";
        ctx.strokeStyle = "#fb923c";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(bhX, bhY, 44, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }

    drawUltimateArena(ctx) {
        ctx.save();

        // Monumental stadium arches & sweeping laser floodlights
        ctx.fillStyle = "#111827";
        ctx.fillRect(0, this.height - 64, this.width, 64);

        for (let p = 0; p < 4; p++) {
            const px = ((p * 280 - this.arenaOffset * 0.9) % 1120 + 1120) % 1120 - 80;
            const beamAngle = Math.sin(this.animTime * 2.2 + p) * 110;
            const beam = ctx.createLinearGradient(px, this.height - 64, px + beamAngle, 0);
            beam.addColorStop(0, "rgba(244, 63, 94, 0.22)");
            beam.addColorStop(1, "rgba(56, 189, 248, 0)");
            ctx.fillStyle = beam;
            ctx.beginPath();
            ctx.moveTo(px - 14, this.height - 64);
            ctx.lineTo(px + beamAngle - 58, 0);
            ctx.lineTo(px + beamAngle + 58, 0);
            ctx.lineTo(px + 14, this.height - 64);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();
    }

    drawFinalSkyMission(ctx) {
        ctx.save();

        // Radiant celestial sunrise core & golden victory aurora ribbons
        const sunX = this.width * 0.78;
        const sunY = this.height * 0.34;
        const corona = ctx.createRadialGradient(sunX, sunY, 18, sunX, sunY, 240);
        corona.addColorStop(0, "rgba(254, 249, 195, 0.95)");
        corona.addColorStop(0.3, "rgba(250, 204, 21, 0.42)");
        corona.addColorStop(0.7, "rgba(56, 189, 248, 0.16)");
        corona.addColorStop(1, "rgba(15, 23, 42, 0)");
        ctx.fillStyle = corona;
        ctx.beginPath();
        ctx.arc(sunX, sunY, 240, 0, Math.PI * 2);
        ctx.fill();

        // Ascending golden triumph aurora waves across the sky
        ctx.strokeStyle = "rgba(250, 204, 21, 0.28)";
        ctx.lineWidth = 3;
        for (let r = 0; r < 3; r++) {
            const baseY = 120 + r * 125;
            ctx.beginPath();
            for (let x = 0; x <= this.width; x += 36) {
                const ay = baseY + Math.sin(x * 0.015 - this.animTime * 2.4 + r * 1.4) * 26;
                if (x === 0) ctx.moveTo(x, ay);
                else ctx.lineTo(x, ay);
            }
            ctx.stroke();
        }
        ctx.restore();
    }

    /**
     * Renders blackout darkness or sandstorm reduced-visibility haze around the drone.
     */
    drawVisibilityOverlay(ctx, droneX, droneY, darkVisibility = 0, dustStormLevel = 0) {
        if (darkVisibility && darkVisibility > 0.02) {
            const darknessAlpha = Math.min(0.92, darkVisibility);
            const radius = Math.max(135, 250 - darkVisibility * 110);

            const grad = ctx.createRadialGradient(droneX + 42, droneY, radius * 0.22, droneX + 42, droneY, radius);
            grad.addColorStop(0, "rgba(2, 6, 23, 0)");
            grad.addColorStop(0.65, `rgba(2, 6, 23, ${darknessAlpha * 0.65})`);
            grad.addColorStop(1, `rgba(2, 6, 23, ${darknessAlpha})`);

            ctx.save();
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, this.width, this.height);
            ctx.restore();
        }

        if (dustStormLevel && dustStormLevel > 0.04) {
            const hazeAlpha = Math.min(0.76, dustStormLevel * 0.82);
            const clearRadius = Math.max(145, 340 - dustStormLevel * 175);

            const sandGrad = ctx.createRadialGradient(
                droneX + 48, droneY, clearRadius * 0.28,
                droneX + 48, droneY, clearRadius
            );
            sandGrad.addColorStop(0, "rgba(180, 110, 42, 0)");
            sandGrad.addColorStop(0.55, `rgba(180, 105, 36, ${hazeAlpha * 0.55})`);
            sandGrad.addColorStop(1, `rgba(120, 53, 15, ${hazeAlpha})`);

            ctx.save();
            ctx.fillStyle = sandGrad;
            ctx.fillRect(0, 0, this.width, this.height);
            ctx.restore();
        }
    }
}
