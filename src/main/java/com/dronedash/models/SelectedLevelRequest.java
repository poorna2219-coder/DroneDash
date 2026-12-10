package com.dronedash.models;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Validated request payload for updating the player's currently selected level.
 */
public record SelectedLevelRequest(
        @NotBlank(message = "Pilot name is required")
        @Size(max = 32, message = "Pilot name must be 32 characters or fewer")
        String pilotName,

        @Min(value = 1, message = "Selected level must be between 1 and 25")
        @Max(value = 25, message = "Selected level must be between 1 and 25")
        int selectedLevelNumber) {
}
