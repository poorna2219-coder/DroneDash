package com.dronedash.repositories;

import com.dronedash.models.LevelProgressEntry;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface LevelProgressRepository extends JpaRepository<LevelProgressEntry, Long> {

    List<LevelProgressEntry> findByPilotNameIgnoreCaseOrderByLevelNumberAsc(String pilotName);

    Optional<LevelProgressEntry> findByPilotNameIgnoreCaseAndLevelNumber(String pilotName, int levelNumber);

    void deleteByPilotNameIgnoreCase(String pilotName);
}
