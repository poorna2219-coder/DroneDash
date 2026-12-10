package com.dronedash.repositories;

import com.dronedash.models.PlayerSettingsEntity;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PlayerSettingsRepository extends JpaRepository<PlayerSettingsEntity, Long> {

    Optional<PlayerSettingsEntity> findByPilotNameIgnoreCase(String pilotName);
}
