package com.dronedash.repositories;

import com.dronedash.models.AchievementEntry;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AchievementRepository extends JpaRepository<AchievementEntry, Long> {

    List<AchievementEntry> findByPilotNameIgnoreCaseOrderByUnlockedAtAsc(String pilotName);

    boolean existsByPilotNameIgnoreCaseAndAchievementCode(String pilotName, String achievementCode);

    void deleteByPilotNameIgnoreCase(String pilotName);
}
