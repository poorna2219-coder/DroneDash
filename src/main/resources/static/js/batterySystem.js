/**
 * Modular battery and energy management system for Drone Dash.
 * Balances flight consumption across levels, handles charging & battery packs,
 * emits low-battery warnings, manages the energy-depleted emergency reserve,
 * and computes battery conservation & overcharge bonuses.
 */
export class BatterySystem {
    constructor(options = {}) {
        this.maxEnergy = options.maxEnergy ?? 100;
        this.lowThreshold = options.lowThreshold ?? 25;
        this.criticalThreshold = options.criticalThreshold ?? 10;
        this.depletedGraceDuration = options.depletedGraceDuration ?? 5.0;
        this.warningIntervalSec = options.warningIntervalSec ?? 2.2;

        this.configureForLevel(options.level);
        this.reset();
    }

    configureForLevel(level = {}) {
        const levelNum = Math.max(1, level?.levelNumber || 1);
        const configuredDrain = Number(level?.batteryDrainPerSec);
        this.baseDrainPerSec = configuredDrain > 0
            ? configuredDrain
            : Math.min(4.2, 1.65 + levelNum * 0.45);
        this.thrustDrainPerSec = 0.75;
        this.specialActivationCost = 14;
        this.specialSustainPerSec = 9;
    }

    reset() {
        this.energy = this.maxEnergy;
        this.depletedGraceRemaining = this.depletedGraceDuration;
        this.warningCooldown = 0;
        this.totalBonusEarned = 0;
    }

    getPercentage() {
        return Math.max(0, Math.min(100, Math.round((this.energy / this.maxEnergy) * 100)));
    }

    isLow() {
        return this.energy > 0 && this.energy <= this.lowThreshold;
    }

    isCritical() {
        return this.energy > 0 && this.energy <= this.criticalThreshold;
    }

    isDepleted() {
        return this.energy <= 0;
    }

    isPowerLost() {
        return this.energy <= 0 && this.depletedGraceRemaining <= 0;
    }

    canActivateSpecial() {
        return this.energy >= this.specialActivationCost;
    }

    activateSpecialCost() {
        if (!this.canActivateSpecial()) {
            return false;
        }
        this.energy = Math.max(0, this.energy - this.specialActivationCost);
        return true;
    }

    /**
     * Updates flight energy drain and depleted-state emergency reserve countdown.
     */
    updateFlight(dt, { isThrusting = false, isSpecialActive = false, isCharging = false } = {}) {
        const safeDt = Math.max(0, dt);

        if (this.warningCooldown > 0) {
            this.warningCooldown = Math.max(0, this.warningCooldown - safeDt);
        }

        if (!isCharging) {
            let drainRate = this.baseDrainPerSec;
            if (isThrusting) {
                drainRate += this.thrustDrainPerSec;
            }
            if (isSpecialActive) {
                drainRate += this.specialSustainPerSec;
            }
            this.energy = Math.max(0, this.energy - drainRate * safeDt);
        }

        if (this.energy <= 0) {
            this.depletedGraceRemaining = Math.max(0, this.depletedGraceRemaining - safeDt);
        } else {
            this.depletedGraceRemaining = this.depletedGraceDuration;
        }
    }

    /**
     * Restores energy from a battery pack, ring, or bonus item; awards Overcharge Bonus if near full.
     */
    restore(amount, { allowOverchargeBonus = false } = {}) {
        if (amount <= 0) {
            return { restored: 0, overchargeBonus: 0 };
        }
        const wasNearFull = this.energy >= 90;
        const before = this.energy;
        this.energy = Math.min(this.maxEnergy, this.energy + amount);
        if (this.energy > 0) {
            this.depletedGraceRemaining = this.depletedGraceDuration;
        }
        const overchargeBonus = (allowOverchargeBonus && wasNearFull) ? 100 : 0;
        this.totalBonusEarned += overchargeBonus;
        return {
            restored: this.energy - before,
            overchargeBonus
        };
    }

    /**
     * Continuously recharges energy while docked inside a Charging Station field.
     */
    chargeAtStation(ratePerSec, dt) {
        const gained = this.restore(ratePerSec * Math.max(0, dt), { allowOverchargeBonus: false });
        return gained.restored;
    }

    /**
     * Direct drain from electrical hazards.
     */
    drain(amount) {
        if (amount <= 0) return 0;
        const before = this.energy;
        this.energy = Math.max(0, this.energy - amount);
        return before - this.energy;
    }

    /**
     * Returns true when a periodic low-battery / depleted audio alert should fire.
     */
    consumeWarningAlert() {
        if ((this.isLow() || this.isDepleted()) && this.warningCooldown <= 0) {
            this.warningCooldown = this.warningIntervalSec;
            return true;
        }
        return false;
    }

    /**
     * End-of-level battery conservation bonus (up to +500 pts at 100%).
     */
    calculateVictoryBonus() {
        return Math.round(this.getPercentage() * 5);
    }
}
