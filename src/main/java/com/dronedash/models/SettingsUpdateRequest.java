package com.dronedash.models;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Validated request payload for persisting player preferences and flight control bindings.
 */
public record SettingsUpdateRequest(
        @NotBlank(message = "Pilot name is required")
        @Size(max = 32, message = "Pilot name must be 32 characters or fewer")
        String pilotName,

        boolean muted,

        @NotBlank(message = "FX quality is required")
        @Size(max = 16)
        String fxQuality,

        boolean showHints,

        @Min(value = 1, message = "Selected level must be between 1 and 25")
        @Max(value = 25, message = "Selected level must be between 1 and 25")
        int selectedLevelNumber,

        boolean allowUpDownArrows,
        boolean allowLeftRightArrows,

        @NotBlank(message = "Responsiveness preset is required")
        @Size(max = 20)
        String responsiveness,

        @NotBlank(message = "Gravity mode is required")
        @Size(max = 20)
        String gravityMode,

        @NotBlank @Size(max = 24) String keyUp,
        @NotBlank @Size(max = 24) String keyDown,
        @NotBlank @Size(max = 24) String keyLeft,
        @NotBlank @Size(max = 24) String keyRight,
        @NotBlank @Size(max = 24) String keySpecial) {
}
