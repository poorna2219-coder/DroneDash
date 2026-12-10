package com.dronedash.models;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.Instant;

/**
 * Persisted player preferences, audio settings, and custom flight controls in H2.
 */
@Entity
@Table(name = "player_settings")
public class PlayerSettingsEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 32)
    private String pilotName;

    @Column(nullable = false)
    private boolean muted = false;

    @Column(nullable = false, length = 16)
    private String fxQuality = "high";

    @Column(nullable = false)
    private boolean showHints = true;

    @Column(nullable = false)
    private boolean allowUpDownArrows = true;

    @Column(nullable = false)
    private boolean allowLeftRightArrows = false;

    @Column(nullable = false, length = 20)
    private String responsiveness = "balanced";

    @Column(nullable = false, length = 20)
    private String gravityMode = "standard";

    @Column(nullable = false, length = 24)
    private String keyUp = "KeyW";

    @Column(nullable = false, length = 24)
    private String keyDown = "KeyS";

    @Column(nullable = false, length = 24)
    private String keyLeft = "KeyA";

    @Column(nullable = false, length = 24)
    private String keyRight = "KeyD";

    @Column(nullable = false, length = 24)
    private String keySpecial = "Space";

    @Column(nullable = false)
    private Instant updatedAt;

    public PlayerSettingsEntity() {
    }

    public PlayerSettingsEntity(String pilotName) {
        this.pilotName = pilotName;
    }

    @PrePersist
    @PreUpdate
    void touch() {
        this.updatedAt = Instant.now();
    }

    public Long getId() {
        return id;
    }

    public String getPilotName() {
        return pilotName;
    }

    public void setPilotName(String pilotName) {
        this.pilotName = pilotName;
    }

    public boolean isMuted() {
        return muted;
    }

    public void setMuted(boolean muted) {
        this.muted = muted;
    }

    public String getFxQuality() {
        return fxQuality;
    }

    public void setFxQuality(String fxQuality) {
        this.fxQuality = fxQuality;
    }

    public boolean isShowHints() {
        return showHints;
    }

    public void setShowHints(boolean showHints) {
        this.showHints = showHints;
    }

    public boolean isAllowUpDownArrows() {
        return allowUpDownArrows;
    }

    public void setAllowUpDownArrows(boolean allowUpDownArrows) {
        this.allowUpDownArrows = allowUpDownArrows;
    }

    public boolean isAllowLeftRightArrows() {
        return allowLeftRightArrows;
    }

    public void setAllowLeftRightArrows(boolean allowLeftRightArrows) {
        this.allowLeftRightArrows = allowLeftRightArrows;
    }

    public String getResponsiveness() {
        return responsiveness;
    }

    public void setResponsiveness(String responsiveness) {
        this.responsiveness = responsiveness;
    }

    public String getGravityMode() {
        return gravityMode;
    }

    public void setGravityMode(String gravityMode) {
        this.gravityMode = gravityMode;
    }

    public String getKeyUp() {
        return keyUp;
    }

    public void setKeyUp(String keyUp) {
        this.keyUp = keyUp;
    }

    public String getKeyDown() {
        return keyDown;
    }

    public void setKeyDown(String keyDown) {
        this.keyDown = keyDown;
    }

    public String getKeyLeft() {
        return keyLeft;
    }

    public void setKeyLeft(String keyLeft) {
        this.keyLeft = keyLeft;
    }

    public String getKeyRight() {
        return keyRight;
    }

    public void setKeyRight(String keyRight) {
        this.keyRight = keyRight;
    }

    public String getKeySpecial() {
        return keySpecial;
    }

    public void setKeySpecial(String keySpecial) {
        this.keySpecial = keySpecial;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
