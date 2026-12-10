/**
 * Manages mid-level checkpoints and checkpoint restoration snapshots for Drone Dash.
 */
export class CheckpointSystem {
    constructor() {
        this.checkpoints = [];
        this.reachedIds = new Set();
        this.latestSnapshot = null;
    }

    configure(checkpointConfigs = []) {
        this.checkpoints = Array.isArray(checkpointConfigs) ? [...checkpointConfigs] : [];
        this.checkpoints.sort((a, b) => a.ringThreshold - b.ringThreshold);
        this.reset();
    }

    reset() {
        this.reachedIds.clear();
        this.latestSnapshot = null;
    }

    /**
     * Checks if collecting rings triggered a new checkpoint; stores a recoverable snapshot.
     */
    evaluate(ringsCollected, stateSnapshot) {
        let newlyReached = null;
        for (const cp of this.checkpoints) {
            if (!this.reachedIds.has(cp.id) && ringsCollected >= cp.ringThreshold) {
                this.reachedIds.add(cp.id);
                this.latestSnapshot = {
                    checkpointId: cp.id,
                    label: cp.label || `Checkpoint ${cp.ringThreshold}`,
                    ringsCollected,
                    score: Math.floor(stateSnapshot.score),
                    battery: Math.max(55, stateSnapshot.battery),
                    health: Math.max(50, stateSnapshot.health),
                    elapsedMs: stateSnapshot.elapsedMs
                };
                newlyReached = this.latestSnapshot;
            }
        }
        return newlyReached;
    }

    hasCheckpoint() {
        return this.latestSnapshot !== null;
    }

    getLatestCheckpoint() {
        return this.latestSnapshot;
    }
}
