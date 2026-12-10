package com.dronedash.services;

import com.dronedash.models.AchievementEntry;
import com.dronedash.models.LevelCompletionRequest;
import com.dronedash.models.LevelProgressEntry;
import com.dronedash.models.PlayerProgress;
import com.dronedash.models.PlayerSettingsEntity;
import com.dronedash.models.ProgressResponse;
import com.dronedash.models.SelectedLevelRequest;
import com.dronedash.models.SettingsUpdateRequest;
import com.dronedash.repositories.AchievementRepository;
import com.dronedash.repositories.LevelProgressRepository;
import com.dronedash.repositories.PlayerProgressRepository;
import com.dronedash.repositories.PlayerSettingsRepository;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Manages persisted pilot progression, completed levels, unlocked circuits,
 * scores, achievements, and player settings backed by H2 + Spring Data JPA.
 */
@Service
public class PlayerProgressService {

    private static final int TOTAL_LEVELS = 25;
    private static final String DEFAULT_PILOT = "AcePilot";

    private final PlayerProgressRepository progressRepository;
    private final LevelProgressRepository levelProgressRepository;
    private final AchievementRepository achievementRepository;
    private final PlayerSettingsRepository settingsRepository;

    public PlayerProgressService(
            PlayerProgressRepository progressRepository,
            LevelProgressRepository levelProgressRepository,
            AchievementRepository achievementRepository,
            PlayerSettingsRepository settingsRepository) {
        this.progressRepository = progressRepository;
        this.levelProgressRepository = levelProgressRepository;
        this.achievementRepository = achievementRepository;
        this.settingsRepository = settingsRepository;
    }

    @Transactional
    public ProgressResponse getProgress(String pilotName) {
        String pilot = sanitizePilot(pilotName);
        PlayerProgress progress = getOrCreateProgress(pilot);
        PlayerSettingsEntity settings = getOrCreateSettings(pilot);
        return buildResponse(progress, settings);
    }

    @Transactional
    public ProgressResponse recordLevelProgress(LevelCompletionRequest request) {
        String pilot = sanitizePilot(request.pilotName());
        PlayerProgress progress = getOrCreateProgress(pilot);
        PlayerSettingsEntity settings = getOrCreateSettings(pilot);

        progress.setTotalRuns(progress.getTotalRuns() + 1);

        LevelProgressEntry entry = levelProgressRepository
                .findByPilotNameIgnoreCaseAndLevelNumber(pilot, request.levelNumber())
                .orElseGet(() -> new LevelProgressEntry(pilot, request.levelNumber()));

        entry.setAttempts(entry.getAttempts() + 1);
        entry.setBestScore(Math.max(entry.getBestScore(), request.score()));

        if (request.victory()) {
            entry.setCompleted(true);
            long prevTime = entry.getBestTimeMs();
            entry.setBestTimeMs(prevTime > 0 ? Math.min(prevTime, request.completionTimeMs()) : request.completionTimeMs());
            entry.setStars(Math.max(entry.getStars(), request.stars()));

            if (request.levelNumber() >= progress.getUnlockedMaxLevel() && request.levelNumber() < TOTAL_LEVELS) {
                progress.setUnlockedMaxLevel(request.levelNumber() + 1);
            }
        }
        levelProgressRepository.save(entry);
        progressRepository.save(progress);

        evaluateAchievements(pilot, progress, request);
        return buildResponse(progress, settings);
    }

    @Transactional
    public ProgressResponse updateSettings(SettingsUpdateRequest request) {
        String pilot = sanitizePilot(request.pilotName());
        PlayerProgress progress = getOrCreateProgress(pilot);
        PlayerSettingsEntity settings = getOrCreateSettings(pilot);

        settings.setMuted(request.muted());
        settings.setFxQuality(request.fxQuality().trim());
        settings.setShowHints(request.showHints());
        settings.setAllowUpDownArrows(request.allowUpDownArrows());
        settings.setAllowLeftRightArrows(request.allowLeftRightArrows());
        settings.setResponsiveness(request.responsiveness().trim());
        settings.setGravityMode(request.gravityMode().trim());
        settings.setKeyUp(request.keyUp().trim());
        settings.setKeyDown(request.keyDown().trim());
        settings.setKeyLeft(request.keyLeft().trim());
        settings.setKeyRight(request.keyRight().trim());
        settings.setKeySpecial(request.keySpecial().trim());
        settingsRepository.save(settings);

        int safeSelected = Math.max(1, Math.min(progress.getUnlockedMaxLevel(), request.selectedLevelNumber()));
        progress.setSelectedLevelNumber(safeSelected);
        progressRepository.save(progress);

        return buildResponse(progress, settings);
    }

    @Transactional
    public ProgressResponse updateSelectedLevel(SelectedLevelRequest request) {
        String pilot = sanitizePilot(request.pilotName());
        PlayerProgress progress = getOrCreateProgress(pilot);
        PlayerSettingsEntity settings = getOrCreateSettings(pilot);

        if (request.selectedLevelNumber() > progress.getUnlockedMaxLevel()) {
            throw new IllegalArgumentException(
                    "Level " + request.selectedLevelNumber() + " is locked. Highest unlocked level is "
                            + progress.getUnlockedMaxLevel());
        }
        progress.setSelectedLevelNumber(request.selectedLevelNumber());
        progressRepository.save(progress);
        return buildResponse(progress, settings);
    }

    @Transactional(readOnly = true)
    public List<ProgressResponse.AchievementDto> getAchievements(String pilotName) {
        String pilot = sanitizePilot(pilotName);
        return achievementRepository.findByPilotNameIgnoreCaseOrderByUnlockedAtAsc(pilot).stream()
                .map(a -> new ProgressResponse.AchievementDto(
                        a.getAchievementCode(),
                        a.getTitle(),
                        a.getDescription(),
                        a.getUnlockedAt()))
                .toList();
    }

    @Transactional
    public ProgressResponse resetProgress(String pilotName) {
        String pilot = sanitizePilot(pilotName);
        PlayerProgress progress = getOrCreateProgress(pilot);
        progress.setUnlockedMaxLevel(1);
        progress.setSelectedLevelNumber(1);
        progress.setTotalRuns(0);
        progressRepository.save(progress);

        levelProgressRepository.deleteByPilotNameIgnoreCase(pilot);
        achievementRepository.deleteByPilotNameIgnoreCase(pilot);

        PlayerSettingsEntity settings = getOrCreateSettings(pilot);
        return buildResponse(progress, settings);
    }

    private void evaluateAchievements(String pilot, PlayerProgress progress, LevelCompletionRequest req) {
        List<LevelProgressEntry> entries = levelProgressRepository.findByPilotNameIgnoreCaseOrderByLevelNumberAsc(pilot);
        long completedCount = entries.stream().filter(LevelProgressEntry::isCompleted).count();

        if (req.victory()) {
            grantIfAbsent(pilot, "FIRST_FLIGHT", "First Flight", "Clear your first Drone Dash circuit.");
            if (req.stars() >= 3) {
                grantIfAbsent(pilot, "PRECISION_ACE", "Precision Ace", "Achieve a 3-star rating on any circuit.");
            }
            if (req.levelNumber() >= 16) {
                grantIfAbsent(pilot, "EXPERT_CHALLENGER", "Expert Challenger", "Complete an expert circuit (L16+).");
            }
            if (req.levelNumber() == TOTAL_LEVELS) {
                grantIfAbsent(pilot, "SKY_SOVEREIGN", "Sky Sovereign Champion", "Complete the Final Sky Mission (Level 25).");
            }
        }
        if (completedCount >= 5) {
            grantIfAbsent(pilot, "FIVE_CIRCUITS", "Sky Pathfinder", "Complete 5 distinct Drone Dash circuits.");
        }
        if (req.score() >= 2500) {
            grantIfAbsent(pilot, "HIGH_SCORER", "Score Overload", "Score 2,500 or more points in a single flight.");
        }
        if (progress.getTotalRuns() >= 5) {
            grantIfAbsent(pilot, "VETERAN_FLIER", "Flight Veteran", "Complete 5 flight runs logged in H2.");
        }
        if (req.customControlsUsed()) {
            grantIfAbsent(pilot, "CUSTOM_PILOT", "Custom Rig Pilot", "Fly a mission with customized controls.");
        }
    }

    private void grantIfAbsent(String pilot, String code, String title, String description) {
        if (!achievementRepository.existsByPilotNameIgnoreCaseAndAchievementCode(pilot, code)) {
            achievementRepository.save(new AchievementEntry(pilot, code, title, description));
        }
    }

    private PlayerProgress getOrCreateProgress(String pilot) {
        return progressRepository.findByPilotNameIgnoreCase(pilot)
                .orElseGet(() -> progressRepository.save(new PlayerProgress(pilot)));
    }

    private PlayerSettingsEntity getOrCreateSettings(String pilot) {
        return settingsRepository.findByPilotNameIgnoreCase(pilot)
                .orElseGet(() -> settingsRepository.save(new PlayerSettingsEntity(pilot)));
    }

    private ProgressResponse buildResponse(PlayerProgress progress, PlayerSettingsEntity settings) {
        String pilot = progress.getPilotName();
        List<LevelProgressEntry> entries = levelProgressRepository.findByPilotNameIgnoreCaseOrderByLevelNumberAsc(pilot);

        Map<Integer, ProgressResponse.LevelProgressDto> recordMap = new LinkedHashMap<>();
        int completedCount = 0;
        int totalStars = 0;
        int totalBestScore = 0;
        for (LevelProgressEntry e : entries) {
            if (e.isCompleted()) {
                completedCount++;
            }
            totalStars += e.getStars();
            totalBestScore += e.getBestScore();
            recordMap.put(e.getLevelNumber(), new ProgressResponse.LevelProgressDto(
                    e.getLevelNumber(),
                    e.isCompleted(),
                    e.getBestScore(),
                    e.getBestTimeMs(),
                    e.getStars(),
                    e.getAttempts()));
        }

        List<ProgressResponse.AchievementDto> achievements = getAchievements(pilot);

        Map<String, String> bindings = new LinkedHashMap<>();
        bindings.put("up", settings.getKeyUp());
        bindings.put("down", settings.getKeyDown());
        bindings.put("left", settings.getKeyLeft());
        bindings.put("right", settings.getKeyRight());
        bindings.put("special", settings.getKeySpecial());

        ProgressResponse.SettingsDto settingsDto = new ProgressResponse.SettingsDto(
                settings.isMuted(),
                settings.getFxQuality(),
                settings.isShowHints(),
                settings.isAllowUpDownArrows(),
                settings.isAllowLeftRightArrows(),
                settings.getResponsiveness(),
                settings.getGravityMode(),
                bindings);

        return new ProgressResponse(
                pilot,
                progress.getUnlockedMaxLevel(),
                progress.getSelectedLevelNumber(),
                progress.getTotalRuns(),
                completedCount,
                totalStars,
                totalBestScore,
                recordMap,
                achievements,
                settingsDto,
                progress.getUpdatedAt() != null ? progress.getUpdatedAt() : Instant.now());
    }

    private String sanitizePilot(String raw) {
        if (raw == null || raw.isBlank()) {
            return DEFAULT_PILOT;
        }
        String trimmed = raw.trim();
        return trimmed.length() > 32 ? trimmed.substring(0, 32) : trimmed;
    }
}
