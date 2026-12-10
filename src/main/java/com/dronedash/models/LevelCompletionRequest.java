package com.dronedash.models;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Validated request payload for saving level completion, run score, unlock progression, and achievements.
 */
public record LevelCompletionRequest(
        @NotBlank(message = "Pilot name is required")
        @Size(max = 32, message = "Pilot name must be 32 characters or fewer")
        String pilotName,

        @Min(value = 1, message = "Level number must be between 1 and 25")
        @Max(value = 25, message = "Level number must be between 1 and 25")
        int levelNumber,

        @Min(value = 0, message = "Score cannot be negative")
        int score,

        @Min(value = 0, message = "Rings collected cannot be negative")
        int ringsCollected,

        @Min(value = 1, message = "Completion time must be positive")
        long completionTimeMs,

        boolean victory,

        @Min(value = 1, message = "Stars must be between 1 and 3")
        @Max(value = 3, message = "Stars must be between 1 and 3")
        int stars,

        boolean customControlsUsed) {
}
