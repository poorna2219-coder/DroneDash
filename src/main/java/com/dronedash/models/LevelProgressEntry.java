package com.dronedash.models;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.Instant;

/**
 * Per-level completion status, personal best score, stars, and timing in H2.
 */
@Entity
@Table(
        name = "level_progress",
        uniqueConstraints = @UniqueConstraint(columnNames = {"pilotName", "levelNumber"}))
public class LevelProgressEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 32)
    private String pilotName;

    @Column(nullable = false)
    private int levelNumber;

    @Column(nullable = false)
    private boolean completed;

    @Column(nullable = false)
    private int bestScore;

    @Column(nullable = false)
    private long bestTimeMs;

    @Column(nullable = false)
    private int stars;

    @Column(nullable = false)
    private int attempts;

    @Column(nullable = false)
    private Instant updatedAt;

    public LevelProgressEntry() {
    }

    public LevelProgressEntry(String pilotName, int levelNumber) {
        this.pilotName = pilotName;
        this.levelNumber = levelNumber;
        this.completed = false;
        this.bestScore = 0;
        this.bestTimeMs = 0L;
        this.stars = 0;
        this.attempts = 0;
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

    public int getLevelNumber() {
        return levelNumber;
    }

    public void setLevelNumber(int levelNumber) {
        this.levelNumber = levelNumber;
    }

    public boolean isCompleted() {
        return completed;
    }

    public void setCompleted(boolean completed) {
        this.completed = completed;
    }

    public int getBestScore() {
        return bestScore;
    }

    public void setBestScore(int bestScore) {
        this.bestScore = bestScore;
    }

    public long getBestTimeMs() {
        return bestTimeMs;
    }

    public void setBestTimeMs(long bestTimeMs) {
        this.bestTimeMs = bestTimeMs;
    }

    public int getStars() {
        return stars;
    }

    public void setStars(int stars) {
        this.stars = stars;
    }

    public int getAttempts() {
        return attempts;
    }

    public void setAttempts(int attempts) {
        this.attempts = attempts;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
