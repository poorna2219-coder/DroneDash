package com.dronedash.services;

import com.dronedash.models.LevelInfo;
import com.dronedash.models.ScoreEntry;
import com.dronedash.models.ScoreSubmissionRequest;
import com.dronedash.repositories.LevelRepository;
import com.dronedash.repositories.ScoreRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Handles score normalization, star ratings, and leaderboard queries.
 */
@Service
public class ScoreService {

    private final ScoreRepository scoreRepository;
    private final LevelRepository levelRepository;

    public ScoreService(ScoreRepository scoreRepository, LevelRepository levelRepository) {
        this.scoreRepository = scoreRepository;
        this.levelRepository = levelRepository;
    }

    @Transactional
    public ScoreEntry submitScore(ScoreSubmissionRequest request) {
        String sanitizedPilot = request.pilotName().trim();
        int stars = calculateStars(request.levelNumber(), request.ringsCollected(), request.completionTimeMs());

        ScoreEntry entry = new ScoreEntry(
                sanitizedPilot,
                request.levelNumber(),
                request.score(),
                request.ringsCollected(),
                request.completionTimeMs(),
                stars);
        return scoreRepository.save(entry);
    }

    @Transactional(readOnly = true)
    public List<ScoreEntry> getLeaderboard(Integer levelNumber) {
        if (levelNumber != null) {
            return scoreRepository.findTop10ByLevelNumberOrderByScoreDescCompletionTimeMsAsc(levelNumber);
        }
        return scoreRepository.findTop10ByOrderByScoreDescCompletionTimeMsAsc();
    }

    private int calculateStars(int levelNumber, int ringsCollected, long completionTimeMs) {
        LevelInfo level = levelRepository.findByLevelNumber(levelNumber).orElse(null);
        if (level == null) {
            return 1;
        }
        if (ringsCollected >= level.targetRings() && completionTimeMs <= level.parTimeMs()) {
            return 3;
        }
        if (ringsCollected >= Math.max(1, level.targetRings() / 2)) {
            return 2;
        }
        return 1;
    }
}
