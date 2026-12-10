package com.dronedash;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.forwardedUrl;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class DroneDashApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void navigationRoutesForwardToAppShell() throws Exception {
        for (String route : new String[]{"/", "/play", "/levels", "/instructions", "/settings", "/about"}) {
            mockMvc.perform(get(route))
                    .andExpect(status().isOk())
                    .andExpect(forwardedUrl("/html/index.html"));
        }
    }

    @Test
    void gameEndpointsReturnStatusAndLevels() throws Exception {
        mockMvc.perform(get("/api/game/status"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Drone Dash"))
                .andExpect(jsonPath("$.status").value("ONLINE"))
                .andExpect(jsonPath("$.totalLevels").value(25));

        mockMvc.perform(get("/api/game/levels"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(25)))
                .andExpect(jsonPath("$[0].name").value("Beginner Sky"))
                .andExpect(jsonPath("$[0].batteryDrainPerSec").value(1.75))
                .andExpect(jsonPath("$[0].showFlightPath").value(true))
                .andExpect(jsonPath("$[0].hasFinishLine").value(true))
                .andExpect(jsonPath("$[0].tutorialSteps", hasSize(5)))
                .andExpect(jsonPath("$[0].obstaclePlacements", hasSize(4)))
                .andExpect(jsonPath("$[0].collectiblePlacements", hasSize(9)))
                .andExpect(jsonPath("$[1].name").value("Mountain Flight"))
                .andExpect(jsonPath("$[1].background.mountainScape").value(true))
                .andExpect(jsonPath("$[1].mechanics.gustAmplitudeY").value(48.0))
                .andExpect(jsonPath("$[1].obstaclePlacements", hasSize(6)))
                .andExpect(jsonPath("$[2].name").value("Neon City"))
                .andExpect(jsonPath("$[2].finishStyle").value("cyber_portal"))
                .andExpect(jsonPath("$[2].background.neonCity").value(true))
                .andExpect(jsonPath("$[2].obstaclePlacements", hasSize(7)))
                .andExpect(jsonPath("$[3].name").value("Desert Storm"))
                .andExpect(jsonPath("$[3].background.desertStorm").value(true))
                .andExpect(jsonPath("$[3].mechanics.dustStormIntensity").value(0.85))
                .andExpect(jsonPath("$[3].obstaclePlacements", hasSize(7)))
                .andExpect(jsonPath("$[4].name").value("Frozen World"))
                .andExpect(jsonPath("$[4].background.frozenWorld").value(true))
                .andExpect(jsonPath("$[4].mechanics.snowStormIntensity").value(0.78))
                .andExpect(jsonPath("$[4].mechanics.airDragMultiplier").value(0.55))
                .andExpect(jsonPath("$[4].obstaclePlacements", hasSize(7)))
                .andExpect(jsonPath("$[5].name").value("Jungle Escape"))
                .andExpect(jsonPath("$[5].finishStyle").value("canopy_gate"))
                .andExpect(jsonPath("$[5].background.jungleEscape").value(true))
                .andExpect(jsonPath("$[5].mechanics.waterfallWindStrength").value(0.9))
                .andExpect(jsonPath("$[5].obstaclePlacements", hasSize(7)))
                .andExpect(jsonPath("$[6].name").value("Industrial Factory"))
                .andExpect(jsonPath("$[6].finishStyle").value("factory_airlock"))
                .andExpect(jsonPath("$[6].progressiveTempo").value(true))
                .andExpect(jsonPath("$[6].background.industrialFactory").value(true))
                .andExpect(jsonPath("$[6].obstaclePlacements", hasSize(8)))
                .andExpect(jsonPath("$[7].name").value("Space Adventure"))
                .andExpect(jsonPath("$[7].finishStyle").value("orbital_warp"))
                .andExpect(jsonPath("$[7].background.outerSpace").value(true))
                .andExpect(jsonPath("$[7].mechanics.gravityMultiplier").value(0.28))
                .andExpect(jsonPath("$[7].obstaclePlacements", hasSize(7)))
                .andExpect(jsonPath("$[8].name").value("Magnetic World"))
                .andExpect(jsonPath("$[8].finishStyle").value("magnetic_gate"))
                .andExpect(jsonPath("$[8].background.magneticWorld").value(true))
                .andExpect(jsonPath("$[8].mechanics.magneticPulse").value(0.65))
                .andExpect(jsonPath("$[8].obstaclePlacements", hasSize(7)))
                .andExpect(jsonPath("$[9].name").value("Phantom Chase"))
                .andExpect(jsonPath("$[9].finishStyle").value("phantom_portal"))
                .andExpect(jsonPath("$[9].phantomPursuer").value(true))
                .andExpect(jsonPath("$[9].timedEscape").value(true))
                .andExpect(jsonPath("$[9].background.phantomChase").value(true))
                .andExpect(jsonPath("$[9].obstaclePlacements", hasSize(7)))
                .andExpect(jsonPath("$[10].name").value("Volcano Escape"))
                .andExpect(jsonPath("$[10].finishStyle").value("volcano_vent"))
                .andExpect(jsonPath("$[10].background.volcanoEscape").value(true))
                .andExpect(jsonPath("$[10].mechanics.heatIntensity").value(0.85))
                .andExpect(jsonPath("$[10].completionCondition.minHealthPct").value(10))
                .andExpect(jsonPath("$[11].name").value("Ocean Storm"))
                .andExpect(jsonPath("$[11].finishStyle").value("abyssal_lock"))
                .andExpect(jsonPath("$[11].background.oceanStorm").value(true))
                .andExpect(jsonPath("$[11].mechanics.oceanCurrentStrength").value(0.82))
                .andExpect(jsonPath("$[11].completionCondition.minHealthPct").value(15))
                .andExpect(jsonPath("$[12].name").value("Cyber Tunnel"))
                .andExpect(jsonPath("$[12].finishStyle").value("cyber_core"))
                .andExpect(jsonPath("$[12].background.cyberTunnel").value(true))
                .andExpect(jsonPath("$[12].completionCondition.minHealthPct").value(20))
                .andExpect(jsonPath("$[13].name").value("Gravity World"))
                .andExpect(jsonPath("$[13].finishStyle").value("gravity_singularity"))
                .andExpect(jsonPath("$[13].background.gravityWorld").value(true))
                .andExpect(jsonPath("$[13].completionCondition.minHealthPct").value(25))
                .andExpect(jsonPath("$[14].name").value("Sky Fortress"))
                .andExpect(jsonPath("$[14].finishStyle").value("citadel_beacon"))
                .andExpect(jsonPath("$[14].background.skyFortress").value(true))
                .andExpect(jsonPath("$[14].progressiveTempo").value(true))
                .andExpect(jsonPath("$[14].completionCondition.minHealthPct").value(30))
                .andExpect(jsonPath("$[15].name").value("Lightning Valley"))
                .andExpect(jsonPath("$[15].finishStyle").value("lightning_pylon"))
                .andExpect(jsonPath("$[15].background.lightningValley").value(true))
                .andExpect(jsonPath("$[16].name").value("Haunted Sky"))
                .andExpect(jsonPath("$[16].finishStyle").value("spectral_arch"))
                .andExpect(jsonPath("$[16].background.hauntedSky").value(true))
                .andExpect(jsonPath("$[17].name").value("Time Warp"))
                .andExpect(jsonPath("$[17].finishStyle").value("chrono_gate"))
                .andExpect(jsonPath("$[17].timedEscape").value(true))
                .andExpect(jsonPath("$[17].background.timeWarp").value(true))
                .andExpect(jsonPath("$[18].name").value("Magnetic Storm"))
                .andExpect(jsonPath("$[18].finishStyle").value("storm_nexus"))
                .andExpect(jsonPath("$[18].background.magneticStorm").value(true))
                .andExpect(jsonPath("$[19].name").value("Dragon's Flight"))
                .andExpect(jsonPath("$[19].finishStyle").value("dragon_shrine"))
                .andExpect(jsonPath("$[19].background.dragonsFlight").value(true))
                .andExpect(jsonPath("$[19].completionCondition.minHealthPct").value(45))
                .andExpect(jsonPath("$[20].name").value("Crystal Kingdom"))
                .andExpect(jsonPath("$[20].finishStyle").value("crystal_prism"))
                .andExpect(jsonPath("$[20].background.crystalKingdom").value(true))
                .andExpect(jsonPath("$[21].name").value("Cyberpunk Metropolis"))
                .andExpect(jsonPath("$[21].finishStyle").value("metro_skyway"))
                .andExpect(jsonPath("$[21].background.cyberpunkMetropolis").value(true))
                .andExpect(jsonPath("$[22].name").value("Black Hole Escape"))
                .andExpect(jsonPath("$[22].finishStyle").value("singularity_warp"))
                .andExpect(jsonPath("$[22].background.blackHoleEscape").value(true))
                .andExpect(jsonPath("$[23].name").value("Ultimate Drone Arena"))
                .andExpect(jsonPath("$[23].finishStyle").value("arena_championship"))
                .andExpect(jsonPath("$[23].background.ultimateArena").value(true))
                .andExpect(jsonPath("$[24].levelNumber").value(25))
                .andExpect(jsonPath("$[24].name").value("Final Sky Mission"))
                .andExpect(jsonPath("$[24].isFinalMission").value(true))
                .andExpect(jsonPath("$[24].finishStyle").value("sky_crown_finale"));
    }

    @Test
    void scoreSubmissionAndLeaderboardWork() throws Exception {
        String payload = """
                {
                  "pilotName": "Nova",
                  "levelNumber": 1,
                  "score": 1850,
                  "ringsCollected": 8,
                  "completionTimeMs": 19500
                }
                """;

        mockMvc.perform(post("/api/scores")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.pilotName").value("Nova"))
                .andExpect(jsonPath("$.stars").value(3));

        mockMvc.perform(get("/api/scores").param("levelNumber", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(1))))
                .andExpect(jsonPath("$[0].pilotName").value("Nova"));
    }

    @Test
    void playerProgressAndSettingsPersistAcrossRequestsAndValidateErrors() throws Exception {
        // 1. Fresh progress state starts at Level 1 unlocked
        mockMvc.perform(get("/api/progress").param("pilotName", "Vega"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.pilotName").value("Vega"))
                .andExpect(jsonPath("$.unlockedMaxLevel").value(1))
                .andExpect(jsonPath("$.completedLevelsCount").value(0));

        // 2. Completing Level 1 unlocks Level 2, saves best score, stars, and earns achievements
        String completionPayload = """
                {
                  "pilotName": "Vega",
                  "levelNumber": 1,
                  "score": 2750,
                  "ringsCollected": 8,
                  "completionTimeMs": 18200,
                  "victory": true,
                  "stars": 3,
                  "customControlsUsed": true
                }
                """;
        mockMvc.perform(post("/api/progress/levels")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(completionPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.unlockedMaxLevel").value(2))
                .andExpect(jsonPath("$.completedLevelsCount").value(1))
                .andExpect(jsonPath("$.totalStars").value(3))
                .andExpect(jsonPath("$.levelRecords.1.completed").value(true))
                .andExpect(jsonPath("$.levelRecords.1.bestScore").value(2750))
                .andExpect(jsonPath("$.achievements[*].code", hasItem("FIRST_FLIGHT")))
                .andExpect(jsonPath("$.achievements[*].code", hasItem("PRECISION_ACE")))
                .andExpect(jsonPath("$.achievements[*].code", hasItem("HIGH_SCORER")))
                .andExpect(jsonPath("$.achievements[*].code", hasItem("CUSTOM_PILOT")));

        // 3. Achievements endpoint exposes persisted achievements
        mockMvc.perform(get("/api/progress/achievements").param("pilotName", "Vega"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(4))));

        // 4. Player settings and custom controls save and restore on return
        String settingsPayload = """
                {
                  "pilotName": "Vega",
                  "muted": true,
                  "fxQuality": "lite",
                  "showHints": false,
                  "selectedLevelNumber": 2,
                  "allowUpDownArrows": false,
                  "allowLeftRightArrows": true,
                  "responsiveness": "turbo",
                  "gravityMode": "low",
                  "keyUp": "KeyI",
                  "keyDown": "KeyK",
                  "keyLeft": "KeyJ",
                  "keyRight": "KeyL",
                  "keySpecial": "ShiftLeft"
                }
                """;
        mockMvc.perform(put("/api/progress/settings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(settingsPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.selectedLevelNumber").value(2))
                .andExpect(jsonPath("$.settings.muted").value(true))
                .andExpect(jsonPath("$.settings.fxQuality").value("lite"))
                .andExpect(jsonPath("$.settings.responsiveness").value("turbo"))
                .andExpect(jsonPath("$.settings.bindings.up").value("KeyI"));

        mockMvc.perform(get("/api/progress").param("pilotName", "Vega"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.unlockedMaxLevel").value(2))
                .andExpect(jsonPath("$.selectedLevelNumber").value(2))
                .andExpect(jsonPath("$.settings.muted").value(true))
                .andExpect(jsonPath("$.settings.bindings.special").value("ShiftLeft"));

        // 5. Validation and locked-level error handling return structured 400 Bad Request
        mockMvc.perform(put("/api/progress/selected-level")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"pilotName\":\"Vega\",\"selectedLevelNumber\":20}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));

        mockMvc.perform(post("/api/progress/levels")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"pilotName\":\"\",\"levelNumber\":99,\"score\":-5,\"ringsCollected\":0,\"completionTimeMs\":0,\"victory\":true,\"stars\":5,\"customControlsUsed\":false}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));

        // 6. Explicit reset restores lock and clears completed records & achievements
        mockMvc.perform(delete("/api/progress").param("pilotName", "Vega"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.unlockedMaxLevel").value(1))
                .andExpect(jsonPath("$.completedLevelsCount").value(0))
                .andExpect(jsonPath("$.achievements", hasSize(0)));
    }
}
