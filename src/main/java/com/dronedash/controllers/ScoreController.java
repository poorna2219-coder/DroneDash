package com.dronedash.controllers;

import com.dronedash.models.ScoreEntry;
import com.dronedash.models.ScoreSubmissionRequest;
import com.dronedash.services.ScoreService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * REST endpoints for submitting runs and querying the Drone Dash leaderboard.
 */
@RestController
@RequestMapping("/api/scores")
public class ScoreController {

    private final ScoreService scoreService;

    public ScoreController(ScoreService scoreService) {
        this.scoreService = scoreService;
    }

    @GetMapping
    public List<ScoreEntry> getLeaderboard(@RequestParam(required = false) Integer levelNumber) {
        return scoreService.getLeaderboard(levelNumber);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ScoreEntry submitScore(@Valid @RequestBody ScoreSubmissionRequest request) {
        return scoreService.submitScore(request);
    }
}
