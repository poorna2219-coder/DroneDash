/**
 * Persists level unlocking, star ratings, best scores, completed replays, and achievements.
 * Syncs with H2 backend progress via hydrateFromServer while keeping localStorage resilience across reloads.
 */
const PROGRESSION_STORAGE_KEY = "dronedash.progression.v1";

export class ProgressionSystem {
    constructor(totalLevels = 25) {
        this.totalLevels = totalLevels;
        this.state = this.load();
    }

    load() {
        try {
            const parsed = JSON.parse(localStorage.getItem(PROGRESSION_STORAGE_KEY) || "null");
            if (parsed && typeof parsed === "object") {
                return {
                    unlockedMaxLevel: Math.max(1, Math.min(this.totalLevels, Number(parsed.unlockedMaxLevel) || 1)),
                    records: parsed.records && typeof parsed.records === "object" ? parsed.records : {},
                    achievements: Array.isArray(parsed.achievements) ? parsed.achievements : []
                };
            }
        } catch {
            // Fall back to fresh progression if localStorage is invalid
        }
        return { unlockedMaxLevel: 1, records: {}, achievements: [] };
    }

    save() {
        localStorage.setItem(PROGRESSION_STORAGE_KEY, JSON.stringify(this.state));
    }

    isUnlocked(levelNumber) {
        return levelNumber <= this.state.unlockedMaxLevel;
    }

    isCompleted(levelNumber) {
        return Boolean(this.state.records[String(levelNumber)]?.completed);
    }

    getRecord(levelNumber) {
        return this.state.records[String(levelNumber)] || null;
    }

    getUnlockedMaxLevel() {
        return this.state.unlockedMaxLevel;
    }

    getAchievements() {
        return Array.isArray(this.state.achievements) ? this.state.achievements : [];
    }

    /**
     * Merges persisted backend progress into local state without discarding higher local milestones on refresh.
     */
    hydrateFromServer(serverProgress) {
        if (!serverProgress || typeof serverProgress !== "object") {
            return;
        }
        const serverUnlocked = Math.max(1, Math.min(this.totalLevels, Number(serverProgress.unlockedMaxLevel) || 1));
        this.state.unlockedMaxLevel = Math.max(this.state.unlockedMaxLevel, serverUnlocked);

        if (serverProgress.levelRecords && typeof serverProgress.levelRecords === "object") {
            for (const [key, srv] of Object.entries(serverProgress.levelRecords)) {
                if (!srv || typeof srv !== "object") continue;
                const existing = this.state.records[key];
                const srvBestTime = srv.bestTimeMs > 0 ? srv.bestTimeMs : 0;
                this.state.records[key] = {
                    completed: Boolean(existing?.completed || srv.completed),
                    bestScore: Math.max(existing?.bestScore || 0, Number(srv.bestScore) || 0),
                    bestTimeMs: existing?.bestTimeMs && srvBestTime
                        ? Math.min(existing.bestTimeMs, srvBestTime)
                        : (existing?.bestTimeMs || srvBestTime || 0),
                    stars: Math.max(existing?.stars || 0, Number(srv.stars) || 0)
                };
            }
        }

        if (Array.isArray(serverProgress.achievements) && serverProgress.achievements.length > 0) {
            const seen = new Map();
            for (const a of this.getAchievements()) {
                if (a?.code) seen.set(a.code, a);
            }
            for (const a of serverProgress.achievements) {
                if (a?.code) seen.set(a.code, a);
            }
            this.state.achievements = Array.from(seen.values());
        }

        this.save();
    }

    grantAchievement(code, title, description) {
        if (!code) return;
        const list = this.getAchievements();
        if (!list.some((item) => item?.code === code)) {
            list.push({ code, title, description });
            this.state.achievements = list;
        }
    }

    /**
     * Records a completed level, updates personal bests, unlocks the next level, and tracks local milestones.
     */
    recordCompletion(levelNumber, { score = 0, elapsedMs = 0, stars = 1 } = {}) {
        const key = String(levelNumber);
        const existing = this.state.records[key];
        const nextRecord = {
            completed: true,
            bestScore: Math.max(existing?.bestScore || 0, Math.floor(score)),
            bestTimeMs: existing?.bestTimeMs ? Math.min(existing.bestTimeMs, elapsedMs) : elapsedMs,
            stars: Math.max(existing?.stars || 0, stars)
        };
        this.state.records[key] = nextRecord;

        let unlockedNextLevel = null;
        if (levelNumber >= this.state.unlockedMaxLevel && levelNumber < this.totalLevels) {
            this.state.unlockedMaxLevel = levelNumber + 1;
            unlockedNextLevel = this.state.unlockedMaxLevel;
        }

        this.grantAchievement("FIRST_FLIGHT", "First Flight", "Clear your first Drone Dash circuit.");
        if (stars >= 3) {
            this.grantAchievement("PRECISION_ACE", "Precision Ace", "Achieve a 3-star rating on any circuit.");
        }
        if (levelNumber >= 16) {
            this.grantAchievement("EXPERT_CHALLENGER", "Expert Challenger", "Complete an expert circuit (L16+).");
        }
        if (levelNumber === this.totalLevels) {
            this.grantAchievement("SKY_SOVEREIGN", "Sky Sovereign Champion", "Complete the Final Sky Mission (Level 25).");
        }

        this.save();
        return { record: nextRecord, unlockedNextLevel };
    }

    getSummary() {
        const entries = Object.values(this.state.records);
        return {
            unlockedMaxLevel: this.state.unlockedMaxLevel,
            completedCount: entries.filter((e) => e.completed).length,
            totalStars: entries.reduce((sum, e) => sum + (e.stars || 0), 0),
            totalBestScore: entries.reduce((sum, e) => sum + (e.bestScore || 0), 0)
        };
    }

    resetAll() {
        this.state = { unlockedMaxLevel: 1, records: {}, achievements: [] };
        this.save();
    }
}
