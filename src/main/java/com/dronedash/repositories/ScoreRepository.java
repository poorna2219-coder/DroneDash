package com.dronedash.repositories;

import com.dronedash.models.ScoreEntry;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * Spring Data JPA repository for Drone Dash leaderboard entries.
 */
@Repository
public interface ScoreRepository extends JpaRepository<ScoreEntry, Long> {

    List<ScoreEntry> findTop10ByOrderByScoreDescCompletionTimeMsAsc();

    List<ScoreEntry> findTop10ByLevelNumberOrderByScoreDescCompletionTimeMsAsc(int levelNumber);
}
