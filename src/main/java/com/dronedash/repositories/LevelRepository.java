package com.dronedash.repositories;

import com.dronedash.models.LevelInfo;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.io.InputStream;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.stereotype.Repository;

/**
 * Loads the 25 independent Drone Dash level configurations from separate JSON files.
 */
@Repository
public class LevelRepository {

    private final List<LevelInfo> levels;

    public LevelRepository(ObjectMapper objectMapper) {
        this.levels = loadLevels(objectMapper);
    }

    private List<LevelInfo> loadLevels(ObjectMapper objectMapper) {
        PathMatchingResourcePatternResolver resolver = new PathMatchingResourcePatternResolver();
        try {
            Resource[] resources = resolver.getResources("classpath*:static/levels/level-*.json");
            return Arrays.stream(resources)
                    .map(resource -> readLevel(objectMapper, resource))
                    .sorted(Comparator.comparingInt(LevelInfo::levelNumber))
                    .toList();
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to discover Drone Dash level configuration files", ex);
        }
    }

    private LevelInfo readLevel(ObjectMapper objectMapper, Resource resource) {
        try (InputStream stream = resource.getInputStream()) {
            return objectMapper.readValue(stream, LevelInfo.class);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to parse level file: " + resource.getFilename(), ex);
        }
    }

    public List<LevelInfo> findAll() {
        return levels;
    }

    public Optional<LevelInfo> findByLevelNumber(int levelNumber) {
        return levels.stream()
                .filter(level -> level.levelNumber() == levelNumber)
                .findFirst();
    }
}
