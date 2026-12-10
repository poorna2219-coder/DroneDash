package com.dronedash.models;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Validated request payload for submitting a run score.
 */
public record ScoreSubmissionRequest(
        @NotBlank(message = "Pilot name is required")
        @Size(max = 32, message = "Pilot name must be 32 characters or fewer")
        String pilotName,

        @Min(value = 1, message = "Level number must be at least 1")
        @Max(value = 100, message = "Level number is out of range")
        int levelNumber,

        @Min(value = 0, message = "Score cannot be negative")
        int score,

        @Min(value = 0, message = "Rings collected cannot be negative")
        int ringsCollected,

        @Min(value = 100, message = "Completion time must be positive")
        long completionTimeMs) {
}
