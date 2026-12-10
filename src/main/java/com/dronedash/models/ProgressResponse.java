package com.dronedash.models;

import java.time.Instant;
import java.util.List;
import java.util.Map;

/**
 * Unified backend progression snapshot returned to the Drone Dash frontend.
 */
public record ProgressResponse(
        String pilotName,
        int unlockedMaxLevel,
        int selectedLevelNumber,
        int totalRuns,
        int completedLevelsCount,
        int totalStars,
        int totalBestScore,
        Map<Integer, LevelProgressDto> levelRecords,
        List<AchievementDto> achievements,
        SettingsDto settings,
        Instant updatedAt) {

    public record LevelProgressDto(
            int levelNumber,
            boolean completed,
            int bestScore,
            long bestTimeMs,
            int stars,
            int attempts) {
    }

    public record AchievementDto(
            String code,
            String title,
            String description,
            Instant unlockedAt) {
    }

    public record SettingsDto(
            boolean muted,
            String fxQuality,
            boolean showHints,
            boolean allowUpDownArrows,
            boolean allowLeftRightArrows,
            String responsiveness,
            String gravityMode,
            Map<String, String> bindings) {
    }
}
