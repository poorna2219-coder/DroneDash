package com.dronedash.controllers;

import com.dronedash.models.GameStatusResponse;
import com.dronedash.models.LevelInfo;
import com.dronedash.services.GameService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * REST endpoints for game status and level metadata.
 */
@RestController
@RequestMapping("/api/game")
public class GameController {

    private final GameService gameService;

    public GameController(GameService gameService) {
        this.gameService = gameService;
    }

    @GetMapping("/status")
    public GameStatusResponse getStatus() {
        return gameService.getStatus();
    }

    @GetMapping("/levels")
    public List<LevelInfo> getLevels() {
        return gameService.getLevels();
    }

    @GetMapping("/levels/{levelNumber}")
    public ResponseEntity<LevelInfo> getLevel(@PathVariable int levelNumber) {
        return gameService.getLevel(levelNumber)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
