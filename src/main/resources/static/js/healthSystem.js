/**
 * Manages drone hull integrity, invulnerability frames, temporary damage animations,
 * and game-over death conditions while preventing duplicate multi-frame damage.
 */
export class HealthSystem {
    constructor(options = {}) {
        this.maxHealth = options.maxHealth ?? 100;
        this.invulnerabilityDuration = options.invulnerabilityDuration ?? 1.05;
        this.damageAnimDuration = options.damageAnimDuration ?? 0.55;
        this.reset();
    }

    reset() {
        this.health = this.maxHealth;
        this.invulnTimer = 0;
        this.damageAnimTimer = 0;
        this.recentSourceTimestamps = new Map();
        this.elapsedClock = 0;
        this.totalHitsTaken = 0;
    }

    update(dt) {
        const safeDt = Math.max(0, dt);
        this.elapsedClock += safeDt;
        if (this.invulnTimer > 0) {
            this.invulnTimer = Math.max(0, this.invulnTimer - safeDt);
        }
        if (this.damageAnimTimer > 0) {
            this.damageAnimTimer = Math.max(0, this.damageAnimTimer - safeDt);
        }
    }

    isInvulnerable() {
        return this.invulnTimer > 0;
    }

    isDamageAnimating() {
        return this.damageAnimTimer > 0;
    }

    isDead() {
        return this.health <= 0;
    }

    getHealthRatio() {
        return Math.max(0, Math.min(1, this.health / this.maxHealth));
    }

    /**
     * Applies damage safely. Ignores repeated collisions while invulnerable or
     * from the same collision source within its cooldown window.
     */
    applyDamage(amount, sourceId = "hazard", sourceCooldownSec = 0.6) {
        if (amount <= 0 || this.isDead() || this.isInvulnerable()) {
            return { applied: false, damage: 0, remainingHealth: this.health, fatal: this.isDead() };
        }

        const lastHitTime = this.recentSourceTimestamps.get(sourceId);
        if (lastHitTime !== undefined && (this.elapsedClock - lastHitTime) < sourceCooldownSec) {
            return { applied: false, damage: 0, remainingHealth: this.health, fatal: this.isDead() };
        }

        this.recentSourceTimestamps.set(sourceId, this.elapsedClock);
        this.health = Math.max(0, this.health - amount);
        this.totalHitsTaken += 1;
        this.invulnTimer = this.invulnerabilityDuration;
        this.damageAnimTimer = this.damageAnimDuration;

        return {
            applied: true,
            damage: amount,
            remainingHealth: this.health,
            fatal: this.health <= 0
        };
    }

    heal(amount) {
        if (amount <= 0 || this.isDead()) {
            return 0;
        }
        const before = this.health;
        this.health = Math.min(this.maxHealth, this.health + amount);
        return this.health - before;
    }
}
