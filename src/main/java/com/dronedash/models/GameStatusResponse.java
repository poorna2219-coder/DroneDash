package com.dronedash.models;

import java.time.Instant;

/**
 * Health and metadata summary returned by the game status endpoint.
 */
public record GameStatusResponse(
        String title,
        String status,
        int totalLevels,
        long totalRunsRecorded,
        Instant serverTime) {
}
