package com.dronedash.repositories;

import com.dronedash.models.PlayerProgress;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PlayerProgressRepository extends JpaRepository<PlayerProgress, Long> {

    Optional<PlayerProgress> findByPilotNameIgnoreCase(String pilotName);
}
