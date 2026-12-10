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
 * Persisted campaign progression summary for a pilot in H2.
 */
@Entity
@Table(name = "player_progress")
public class PlayerProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 32)
    private String pilotName;

    @Column(nullable = false)
    private int unlockedMaxLevel = 1;

    @Column(nullable = false)
    private int selectedLevelNumber = 1;

    @Column(nullable = false)
    private int totalRuns = 0;

    @Column(nullable = false)
    private Instant updatedAt;

    public PlayerProgress() {
    }

    public PlayerProgress(String pilotName) {
        this.pilotName = pilotName;
        this.unlockedMaxLevel = 1;
        this.selectedLevelNumber = 1;
        this.totalRuns = 0;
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

    public int getUnlockedMaxLevel() {
        return unlockedMaxLevel;
    }

    public void setUnlockedMaxLevel(int unlockedMaxLevel) {
        this.unlockedMaxLevel = unlockedMaxLevel;
    }

    public int getSelectedLevelNumber() {
        return selectedLevelNumber;
    }

    public void setSelectedLevelNumber(int selectedLevelNumber) {
        this.selectedLevelNumber = selectedLevelNumber;
    }

    public int getTotalRuns() {
        return totalRuns;
    }

    public void setTotalRuns(int totalRuns) {
        this.totalRuns = totalRuns;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
