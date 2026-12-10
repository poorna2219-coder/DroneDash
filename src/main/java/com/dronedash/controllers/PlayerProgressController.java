package com.dronedash.controllers;

import com.dronedash.models.LevelCompletionRequest;
import com.dronedash.models.ProgressResponse;
import com.dronedash.models.SelectedLevelRequest;
import com.dronedash.models.SettingsUpdateRequest;
import com.dronedash.services.PlayerProgressService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * REST endpoints for Drone Dash persistent progression, completed levels,
 * unlocked circuits, scores, achievements, and player settings.
 */
@RestController
@RequestMapping("/api/progress")
public class PlayerProgressController {

    private final PlayerProgressService progressService;

    public PlayerProgressController(PlayerProgressService progressService) {
        this.progressService = progressService;
    }

    @GetMapping
    public ProgressResponse getProgress(@RequestParam(required = false) String pilotName) {
        return progressService.getProgress(pilotName);
    }

    @PostMapping("/levels")
    public ProgressResponse saveLevelProgress(@Valid @RequestBody LevelCompletionRequest request) {
        return progressService.recordLevelProgress(request);
    }

    @PutMapping("/settings")
    public ProgressResponse saveSettings(@Valid @RequestBody SettingsUpdateRequest request) {
        return progressService.updateSettings(request);
    }

    @PutMapping("/selected-level")
    public ProgressResponse saveSelectedLevel(@Valid @RequestBody SelectedLevelRequest request) {
        return progressService.updateSelectedLevel(request);
    }

    @GetMapping("/achievements")
    public List<ProgressResponse.AchievementDto> getAchievements(@RequestParam(required = false) String pilotName) {
        return progressService.getAchievements(pilotName);
    }

    @DeleteMapping
    public ProgressResponse resetProgress(@RequestParam(required = false) String pilotName) {
        return progressService.resetProgress(pilotName);
    }
}
