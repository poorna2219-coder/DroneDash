package com.dronedash.models;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

/**
 * Configurable spawn placement specification for an obstacle or collectible in a level.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public record PlacementSpec(
        String type,
        String anchor,
        double delaySec,
        double yRatio,
        double width,
        double height,
        double radius,
        double speed,
        double angularSpeed,
        double amplitude,
        double frequency,
        double cycleSec,
        double activeRatio) {

    public static PlacementSpec obstacle(
            String type,
            double delaySec,
            double yRatio,
            double width,
            double height,
            double speed,
            double angularSpeed,
            double amplitude,
            double frequency,
            double cycleSec,
            double activeRatio) {
        return new PlacementSpec(
                type, null, delaySec, yRatio, width, height, 0,
                speed, angularSpeed, amplitude, frequency, cycleSec, activeRatio);
    }

    public static PlacementSpec collectible(
            String type,
            double delaySec,
            double yRatio,
            double radius,
            double speed) {
        return new PlacementSpec(
                type, null, delaySec, yRatio, 0, 0, radius,
                speed, 0, 10, 3.0, 0, 0);
    }
}
