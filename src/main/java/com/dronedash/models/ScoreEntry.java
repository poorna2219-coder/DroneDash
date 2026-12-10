package com.dronedash.models;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;

/**
 * Persisted leaderboard entry for a completed Drone Dash run.
 */
@Entity
@Table(name = "score_entries")
public class ScoreEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 32)
    private String pilotName;

    @Column(nullable = false)
    private int levelNumber;

    @Column(nullable = false)
    private int score;

    @Column(nullable = false)
    private int ringsCollected;

    @Column(nullable = false)
    private long completionTimeMs;

    @Column(nullable = false)
    private int stars;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    public ScoreEntry() {
    }

    public ScoreEntry(
            String pilotName,
            int levelNumber,
            int score,
            int ringsCollected,
            long completionTimeMs,
            int stars) {
        this.pilotName = pilotName;
        this.levelNumber = levelNumber;
        this.score = score;
        this.ringsCollected = ringsCollected;
        this.completionTimeMs = completionTimeMs;
        this.stars = stars;
    }

    @PrePersist
    void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = Instant.now();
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

    public int getLevelNumber() {
        return levelNumber;
    }

    public void setLevelNumber(int levelNumber) {
        this.levelNumber = levelNumber;
    }

    public int getScore() {
        return score;
    }

    public void setScore(int score) {
        this.score = score;
    }

    public int getRingsCollected() {
        return ringsCollected;
    }

    public void setRingsCollected(int ringsCollected) {
        this.ringsCollected = ringsCollected;
    }

    public long getCompletionTimeMs() {
        return completionTimeMs;
    }

    public void setCompletionTimeMs(long completionTimeMs) {
        this.completionTimeMs = completionTimeMs;
    }

    public int getStars() {
        return stars;
    }

    public void setStars(int stars) {
        this.stars = stars;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
