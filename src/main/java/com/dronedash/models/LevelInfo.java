package com.dronedash.models;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.List;

/**
 * Metadata, background theme, mechanics, tutorial steps, checkpoints, and placements for a Drone Dash level.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record LevelInfo(
        int levelNumber,
        String name,
        String worldTheme,
        String difficulty,
        int targetRings,
        long parTimeMs,
        long timeLimitMs,
        double baseSpeed,
        double batteryDrainPerSec,
        String accentColor,
        String description,
        Boolean showFlightPath,
        Boolean hasFinishLine,
        Boolean progressiveTempo,
        Boolean phantomPursuer,
        Boolean timedEscape,
        Boolean isFinalMission,
        String finishStyle,
        BackgroundConfig background,
        MechanicsConfig mechanics,
        CompletionCondition completionCondition,
        List<CheckpointConfig> checkpoints,
        List<TutorialStepConfig> tutorialSteps,
        List<PlacementSpec> obstaclePlacements,
        List<PlacementSpec> collectiblePlacements) {

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record BackgroundConfig(
            Boolean daySky,
            Boolean mountainScape,
            Boolean neonCity,
            Boolean desertStorm,
            Boolean frozenWorld,
            Boolean jungleEscape,
            Boolean industrialFactory,
            Boolean outerSpace,
            Boolean magneticWorld,
            Boolean phantomChase,
            Boolean volcanoEscape,
            Boolean oceanStorm,
            Boolean cyberTunnel,
            Boolean gravityWorld,
            Boolean skyFortress,
            Boolean lightningValley,
            Boolean hauntedSky,
            Boolean timeWarp,
            Boolean magneticStorm,
            Boolean dragonsFlight,
            Boolean crystalKingdom,
            Boolean cyberpunkMetropolis,
            Boolean blackHoleEscape,
            Boolean ultimateArena,
            Boolean finalSkyMission,
            String skyTop,
            String skyMid,
            String skyBottom,
            String horizonGlow,
            String cloudTint,
            String gridColor,
            String silhouetteColor,
            int starCount) {
    }

    public record TutorialStepConfig(
            String id,
            int order,
            String title,
            String instruction,
            String keysHint,
            double triggerTimeSec,
            int minRingsRequired) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record MechanicsConfig(
            double windForceX,
            double windForceY,
            double gustAmplitudeX,
            double gustAmplitudeY,
            double gustFrequency,
            double dustStormIntensity,
            double snowStormIntensity,
            double waterfallWindStrength,
            double gravityMultiplier,
            double airDragMultiplier,
            double darkVisibility,
            double magneticPulse,
            double heatIntensity,
            double oceanCurrentStrength,
            double lightningIntensity) {
    }

    public record CompletionCondition(
            int minRings,
            long maxTimeMs,
            int minHealthPct) {
    }

    public record CheckpointConfig(
            String id,
            int ringThreshold,
            String label) {
    }
}
