# Drone Dash

**Drone Dash** is an arcade 2D flight and precision-navigation game built with **HTML5 Canvas**, **ES Modules**, and a **Java 21 / Spring Boot** progression backend. Pilot the animated **VX-09 Phantom** quad-rotor drone across **25 hand-crafted missions**—from blue-sky training corridors and neon cyberpunk skylines to magnetic storms, a dragon-guarded fantasy sky, and a multi-stage **Sky Sentinel Boss** finale.

---

## Key Features

- **25 Unique Campaign Levels**: Each mission lives in its own modular configuration with a distinct sky palette, layered parallax backdrop, obstacle layout, environmental physics, collectibles, checkpoints, and completion rules.
- **Detailed Animated Drone (`VX-09 Phantom`)**:
  - Articulated chassis, four spinning rotors, glowing directional LEDs, dynamic shadows, and a capped particle emitter (`<= 48` active particles).
  - Distinct **idle**, **flying**, **accelerating**, **EMP boost**, and **damaged** visual states with smooth tilt and rotation.
- **Frame-Rate Independent Physics & Controls**:
  - Fixed-timestep simulation (`120 Hz` accumulator) decoupled from monitor refresh rates.
  - Responsive keyboard controls (`W`/`Up`, `S`/`Down`, `A`/`Left`, `D`/`Right`, `Space` for Special EMP Boost) with **custom key rebinding** persisted across sessions.
  - Responsive **Mobile Touch Flight Pad** (directional controls + Boost/EMP button) automatically enabled on viewports `<= 900px`.
- **Battery, Health & Environmental Mechanics**:
  - Continuous flight energy drain, overdrive surge drain, energy rings, battery packs, coins, bonus collectibles, and in-level charging stations.
  - Wind currents, dust storms, icy slip streams, low-gravity outer space, magnetic attraction/repulsion zones, phantom pursuers, disappearing platforms, time-warp slow-motion zones, and boss attacks.
- **Heads-Up Display & Web Audio Synthesizer**:
  - Non-intrusive HUD command bar showing current level, score, battery percentage, drone hull health, collected rings, remaining timer, level progress, plus **SFX Mute/Unmute**, **Pause/Resume**, **Restart**, and **Exit**.
  - Built-in Web Audio API synthesizer (`SoundEngine`) with mute toggle (`#headerMuteBtn` and `#gameMuteBtn`) and **Master SFX Volume slider** (`0%–100%`) persisted in player settings.
- **Spring Boot + H2 Persistence**:
  - Saves unlocked levels, completed levels, high scores, star ratings, achievements, selected level, and control/difficulty settings to an H2 database via REST APIs—surviving browser refreshes without losing progress.

---

## 25-Level Campaign

| # | Mission Name | Theme / Core Mechanic |
|---|---|---|
| 1 | **Beginner Sky** | Blue sky, clouds, floating platforms, basic flight & rings |
| 2 | **Mountain Flight** | Alpine ridges, cliffs, narrow passes, mountain winds |
| 3 | **Neon City** | Cyberpunk skyline, neon signs, traffic & laser barriers |
| 4 | **Desert Storm** | Sand dunes, cacti, dust storm visibility & crosswinds |
| 5 | **Frozen World** | Snowstorms, frozen lakes, ice caves & slippery currents |
| 6 | **Jungle Escape** | Giant trees, hanging vines, waterfalls & hidden routes |
| 7 | **Industrial Factory** | Rotating machinery, conveyor belts, steam vents & doors |
| 8 | **Space Adventure** | Planets, satellites, asteroids & low-gravity flight |
| 9 | **Magnetic World** | Attraction/repulsion zones, magnetic switches & metal hazards |
| 10 | **Phantom Chase** | Autonomous phantom pursuer drone & timed escape corridor |
| 11 | **Volcano Escape** | Lava scenery, falling rocks, thermal updrafts & heat hazards |
| 12 | **Ocean Storm** | Underwater storm, bubble currents & electric hazards |
| 13 | **Cyber Tunnel** | High-speed futuristic tunnel with laser gates & moving walls |
| 14 | **Gravity World** | Multi-directional gravity inversion zones |
| 15 | **Sky Fortress** | Aerial citadel, security barriers, patrol gates & layered routes |
| 16 | **Lightning Valley** | Timed electrical arcs and storm-charged corridors |
| 17 | **Haunted Sky** | Disappearing platforms, spectral hazards & phantom zones |
| 18 | **Time Warp** | Time switches and temporary slow-motion dilation zones |
| 19 | **Magnetic Storm** | Shifting dual-polarity magnetic fields & moving metal barriers |
| 20 | **Dragon's Flight** | Fantasy sky featuring an animated Dragon obstacle encounter |
| 21 | **Crystal Kingdom** | Reflective crystal barriers, prisms & secret gem paths |
| 22 | **Cyberpunk Metropolis** | Dense vertical traffic, dual lasers & neon expressways |
| 23 | **Black Hole Escape** | Gravitational vortex pull, warp distortion & accretion hazards |
| 24 | **Ultimate Drone Arena** | Expert gauntlet combining mechanics from across the campaign |
| 25 | **Final Sky Mission** | Multi-stage finale vs. the **Sky Sentinel Boss** & victory sequence |

---

## Controls

| Action | Default Keys | Mobile Touch (`<= 900px`) |
|---|---|---|
| Move Up | `W` / `ArrowUp` | On-screen `UP` button |
| Move Down | `S` / `ArrowDown` | On-screen `DOWN` button |
| Move Left | `A` / `ArrowLeft` | On-screen `LEFT` button |
| Move Right | `D` / `ArrowRight` | On-screen `RIGHT` button |
| Special Ability (EMP / Boost) | `Space` | On-screen `BOOST / EMP` button |
| Pause / Resume | `Escape` or HUD `Pause` | HUD `Pause` button |

Keybindings, drone sensitivity, difficulty preset, HUD mute, and Master SFX volume can all be customized under **Settings** (`/settings`).

---

## Tech Stack

- **Backend**: Java 21, Spring Boot `3.4.5`, Spring Web, Spring Data JPA, Bean Validation
- **Database**: H2 (`jdbc:h2:mem:dronedash` by default; configurable for file-backed H2 or external SQL databases)
- **Frontend**: Vanilla JavaScript (ES Modules), HTML5 Canvas 2D (gradient-cached rendering), CSS3 (responsive desktop & mobile layouts), Web Audio API
- **Build & Test**: Apache Maven `3.9+`, JUnit 5 / Spring Boot Test, MockMvc

---

## Prerequisites

- **JDK 21** or newer (`java -version`)
- **Apache Maven 3.9+** (`mvn -version`)
- A modern desktop or mobile browser (Chrome, Edge, Firefox, Safari)

---

## Local Development

1. **Clone the repository**
   ```bash
   git clone <your-repository-url>
   cd DroneDash
   ```

2. **Run the Spring Boot development server**
   ```bash
   mvn spring-boot:run
   ```

3. **Open the game in your browser**
   - Home: `http://localhost:8080/`
   - Play Arena: `http://localhost:8080/play`
   - Level Select: `http://localhost:8080/levels`
   - Instructions: `http://localhost:8080/instructions`
   - Settings: `http://localhost:8080/settings`
   - About: `http://localhost:8080/about`

4. **Optional H2 Database Console**
   - URL: `http://localhost:8080/h2-console`
   - JDBC URL: `jdbc:h2:mem:dronedash`
   - Username: `sa` (empty password)

---

## Project Structure

```text
DroneDash/
├── pom.xml
├── README.md
└── src/
    ├── main/
    │   ├── java/com/dronedash/web/
    │   │   ├── DroneDashWebApplication.java
    │   │   ├── controller/
    │   │   │   ├── GameController.java
    │   │   │   ├── PlayerProgressController.java
    │   │   │   ├── ScoreController.java
    │   │   │   └── ViewController.java
    │   │   ├── model/ ... (PlayerProgress, CompletedLevelRecord, ScoreRecord, etc.)
    │   │   ├── repository/ ... (JPA Repositories)
    │   │   └── service/ ... (Progression, Level Catalog, Score Services)
    │   └── resources/
    │       ├── application.properties
    │       └── static/
    │           ├── html/index.html
    │           ├── css/
    │           │   ├── base.css
    │           │   └── screens.css
    │           └── js/
    │               ├── main.js
    │               ├── gameEngine.js
    │               ├── droneRenderer.js
    │               ├── backgroundRenderer.js
    │               ├── obstacleSystem.js
    │               ├── levelManager.js
    │               ├── hudManager.js
    │               ├── audio.js
    │               ├── apiClient.js
    │               └── levels/ (level01.js .. level25.js)
    └── test/
        └── java/com/dronedash/web/
            └── DroneDashApplicationTests.java
```

---

## REST API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/game/status` | Service health check (`status: "ONLINE"`) and app metadata |
| `GET` | `/api/game/levels` | List summaries for all 25 campaign levels |
| `GET` | `/api/game/levels/{levelNumber}` | Retrieve configuration details for a single level (`1–25`) |
| `GET` | `/api/progress` | Load full saved progression (unlocked levels, completed stats, achievements, settings, selected level) |
| `POST` | `/api/progress/levels` | Record level completion, score, rings, time, and unlock progression |
| `PUT` | `/api/progress/settings` | Persist player settings (difficulty, sensitivity, keybindings, mute/preferences) |
| `PUT` | `/api/progress/selected-level` | Persist currently selected campaign level |
| `GET` | `/api/progress/achievements` | Retrieve unlocked player achievements |
| `DELETE` | `/api/progress` | Reset player campaign progress to initial state |
| `GET` | `/api/scores` | Fetch leaderboard scores |
| `POST` | `/api/scores` | Submit a new player score entry |

---

## Testing

Run the Maven unit and Spring Boot integration test suite:

```bash
mvn test
```

Run a full clean verification and package build:

```bash
mvn clean test package
```

---

## Production Build & Deployment

1. **Build the executable Spring Boot JAR**
   ```bash
   mvn clean package
   ```
   This produces `target/drone-dash-web-0.1.0-SNAPSHOT.jar`.

2. **Run in production**
   ```bash
   java -jar target/drone-dash-web-0.1.0-SNAPSHOT.jar
   ```

3. **Custom port or persistent file database**
   ```bash
   java -jar target/drone-dash-web-0.1.0-SNAPSHOT.jar \
     --server.port=8080 \
     --spring.datasource.url=jdbc:h2:file:./data/dronedash \
     --spring.jpa.hibernate.ddl-auto=update
   ```

---

## Preparing for GitHub

- `.gitignore` excludes build artifacts (`target/`), logs (`logs/`, `*.log`), H2/local data (`data/`), IDE configs (`.idea/`, `.vscode/`), and OS temp files.
- Initialize or push cleanly:
  ```bash
  git status
  git add .
  git commit -m "Complete Drone Dash 25-level web game and Spring Boot backend"
  ```
