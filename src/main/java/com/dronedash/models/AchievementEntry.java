package com.dronedash.models;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.Instant;

/**
 * Unlocked pilot achievement record persisted in H2.
 */
@Entity
@Table(
        name = "player_achievements",
        uniqueConstraints = @UniqueConstraint(columnNames = {"pilotName", "achievementCode"}))
public class AchievementEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 32)
    private String pilotName;

    @Column(nullable = false, length = 48)
    private String achievementCode;

    @Column(nullable = false, length = 80)
    private String title;

    @Column(nullable = false, length = 200)
    private String description;

    @Column(nullable = false, updatable = false)
    private Instant unlockedAt;

    public AchievementEntry() {
    }

    public AchievementEntry(String pilotName, String achievementCode, String title, String description) {
        this.pilotName = pilotName;
        this.achievementCode = achievementCode;
        this.title = title;
        this.description = description;
    }

    @PrePersist
    void onCreate() {
        if (this.unlockedAt == null) {
            this.unlockedAt = Instant.now();
        }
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

    public String getAchievementCode() {
        return achievementCode;
    }

    public void setAchievementCode(String achievementCode) {
        this.achievementCode = achievementCode;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Instant getUnlockedAt() {
        return unlockedAt;
    }
}
