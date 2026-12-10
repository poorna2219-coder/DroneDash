package com.dronedash.services;

import com.dronedash.models.GameStatusResponse;
import com.dronedash.models.LevelInfo;
import com.dronedash.repositories.LevelRepository;
import com.dronedash.repositories.ScoreRepository;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;

/**
 * Provides game configuration, level metadata, and server health status.
 */
@Service
public class GameService {

    private static final String GAME_TITLE = "Drone Dash";
    private final LevelRepository levelRepository;
    private final ScoreRepository scoreRepository;

    public GameService(LevelRepository levelRepository, ScoreRepository scoreRepository) {
        this.levelRepository = levelRepository;
        this.scoreRepository = scoreRepository;
    }

    public GameStatusResponse getStatus() {
        return new GameStatusResponse(
                GAME_TITLE,
                "ONLINE",
                levelRepository.findAll().size(),
                scoreRepository.count(),
                Instant.now());
    }

    public List<LevelInfo> getLevels() {
        return levelRepository.findAll();
    }

    public Optional<LevelInfo> getLevel(int levelNumber) {
        return levelRepository.findByLevelNumber(levelNumber);
    }
}
