import { DroneDashApi } from "./api.js";

/**
 * Loads the 25 separate level configuration files and evaluates completion conditions.
 */
export class LevelManager {
    constructor(totalLevels = 25) {
        this.totalLevels = totalLevels;
        this.levels = [];
    }

    async loadAllLevels({ preferStatic = false } = {}) {
        if (!preferStatic) {
            try {
                const apiLevels = await DroneDashApi.getLevels();
                if (Array.isArray(apiLevels) && apiLevels.length > 0) {
                    this.levels = apiLevels.sort((a, b) => a.levelNumber - b.levelNumber);
                    return this.levels;
                }
            } catch {
                // Fallback to individual static level JSON files
            }
        }

        const requests = Array.from({ length: this.totalLevels }, (_, i) => {
            const num = String(i + 1).padStart(2, "0");
            const levelUrl = new URL(`../levels/level-${num}.json`, import.meta.url).href;
            return fetch(levelUrl).then((res) => {
                if (!res.ok) throw new Error(`Missing level-${num}.json`);
                return res.json();
            });
        });

        this.levels = await Promise.all(requests);
        return this.levels;
    }

    getLevels() {
        return this.levels;
    }

    getLevel(levelNumber) {
        return this.levels.find((lvl) => lvl.levelNumber === levelNumber) || this.levels[0];
    }

    /**
     * Evaluates a level's configured completionCondition (minRings, maxTimeMs, minHealthPct).
     */
    evaluateCompletion(level, runState) {
        const cond = level?.completionCondition || {
            minRings: level?.targetRings || 8,
            maxTimeMs: level?.timeLimitMs || 40000,
            minHealthPct: 1
        };

        const hasRings = runState.ringsCollected >= cond.minRings;
        const withinTime = runState.elapsedMs <= cond.maxTimeMs;
        const hasHealth = runState.healthPct >= (cond.minHealthPct ?? 1);

        if (!withinTime) {
            return { completed: false, reason: "Circuit time limit expired." };
        }
        if (!hasHealth && hasRings) {
            return {
                completed: false,
                reason: `Hull integrity below required ${cond.minHealthPct}% completion threshold.`
            };
        }
        if (hasRings && withinTime && hasHealth) {
            return { completed: true, reason: "" };
        }
        return { completed: false, reason: "" };
    }
}
