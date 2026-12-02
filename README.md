# ENERGY CONSERVATION
### Survive Smart. Save Energy. Stay Alive.

A futuristic 2D survival strategy game built with **React.js, Vite, HTML5 Canvas, CSS3, Lucide React, and Web Audio API**, designed for desktop, laptop, tablet, and mobile browsers with full offline capability after initial load.

---

## 1. Project Introduction

**ENERGY CONSERVATION** places the player in the role of the **Energy Control Officer** inside an underground shelter in the year **2085**. After a global power grid collapse, the shelter relies on finite battery storage, variable renewable generation, and backup fuel reserves. To keep survivors alive across 20 escalating missions, players must balance real-time power generation against electrical load, protect life-support systems, and ultimately recharge the Restoration Core to bring the world's power grid back online.

---

## 2. Abstract

Global energy resilience and demand-side conservation are critical real-world engineering challenges. **ENERGY CONSERVATION** translates electrical load management, renewable intermittency, battery state-of-charge physics, and emergency triage into an interactive 2D survival strategy simulation. Using deterministic per-level scenarios, consistent kilowatt (`kW`) and kilowatt-hour (`kWh`) modeling, and live visual feedback on a 2D subterranean cutaway canvas, the game teaches strategic energy prioritization while maintaining engaging gameplay across 20 progressive levels.

---

## 3. Problem Statement

Conventional educational resources on energy conservation often rely on static charts or abstract text, failing to convey the immediate cause-and-effect trade-offs between power supply intermittency, non-essential load waste, battery depletion, and human survival. There is a need for an accessible, cross-platform interactive simulation that lets learners experience real-time energy budgeting under realistic environmental constraints.

---

## 4. Objectives

- Simulate realistic energy balance using consistent **kW** (power) and **kWh** (energy) units.
- Model **10 interactive electrical systems** with distinct wattage demands, importance tiers, and survival consequences.
- Simulate **4 energy sources** (Solar Panels, Wind Turbines, Backup Generator, and Emergency Battery Reserve) with day/night, cloudy, and storm conditions.
- Track **6 survival indicators** (Oxygen, Water, Food, Health, Temperature, Security) with Normal, Warning, and Critical states.
- Deliver **20 unique, deterministic, playable missions** progressing from Easy to Final Challenge.
- Provide responsive desktop and mobile layouts, offline Web Audio sound/music, LocalStorage auto-save, achievements, and 3-star scoring.

---

## 5. Game Concept

- **Genre:** 2D Survival Strategy / Resource & Energy Management Simulation
- **Setting:** Underground Shelter Sub-Level 4, Year 2085
- **Core Loop:** Monitor generation (`Solar + Wind + Generator`) vs. consumption across 10 shelter systems -> Toggle systems ON/OFF in real time -> Maintain battery charge & survivor vitals -> Complete all mission objectives before time expires or complete primary signal/core restoration goals.

---

## 6. Technology Stack

- **Frontend Framework:** React 18 (`react`, `react-dom`)
- **Build Tool & Dev Server:** Vite 5 (`vite`, `@vitejs/plugin-react`)
- **2D Rendering:** HTML5 Canvas API (`ShelterCanvas.jsx` & `VictoryScreen.jsx`)
- **Icons:** Lucide React (`lucide-react`)
- **Audio:** Web Audio API procedural synthesizer (100% offline, zero external audio assets required)
- **Persistence:** Browser `localStorage` with schema sanitization (`storage.js`)
- **Testing:** Vitest (`vitest`)

---

## 7. System Requirements

- **Runtime (Development):** Node.js 18+ and npm 9+
- **Supported Browsers (Production):** Chrome, Edge, Firefox, Safari (Desktop, Android, iPhone, iPad)
- **Offline Support:** All gameplay, audio synthesis, graphics, and progress saving work offline once loaded.

---

## 8. Folder Structure

```text
Energy/
├── public/
│   └── favicon.svg
├── src/
│   ├── assets/
│   │   ├── images/shelterEmblem.svg
│   │   └── sounds/soundProfiles.js
│   ├── components/
│   │   ├── AlertSystem.jsx
│   │   ├── EnergyPanel.jsx
│   │   ├── EnergySources.jsx
│   │   ├── GameDashboard.jsx
│   │   ├── GameOver.jsx
│   │   ├── Instructions.jsx
│   │   ├── LevelComplete.jsx
│   │   ├── LevelSelection.jsx
│   │   ├── MainMenu.jsx
│   │   ├── MissionObjectives.jsx
│   │   ├── PauseMenu.jsx
│   │   ├── Settings.jsx
│   │   ├── ShelterCanvas.jsx
│   │   ├── StoryScreen.jsx
│   │   ├── SurvivalPanel.jsx
│   │   ├── SystemControls.jsx
│   │   └── VictoryScreen.jsx
│   ├── data/
│   │   ├── achievements.js
│   │   ├── levels.js
│   │   └── systems.js
│   ├── engine/
│   │   ├── energyEngine.js
│   │   ├── gameEngine.js
│   │   ├── missionEngine.js
│   │   ├── scoringEngine.js
│   │   └── survivalEngine.js
│   ├── hooks/
│   │   ├── useGameState.js
│   │   ├── useGameTimer.js
│   │   └── useSaveProgress.js
│   ├── styles/
│   │   ├── animations.css
│   │   ├── dashboard.css
│   │   ├── global.css
│   │   ├── levels.css
│   │   ├── menu.css
│   │   └── responsive.css
│   ├── utils/
│   │   ├── audio.js
│   │   ├── calculations.js
│   │   └── storage.js
│   ├── App.jsx
│   └── main.jsx
├── tests/
│   └── simulation.test.js
├── index.html
├── netlify.toml
├── package.json
├── vercel.json
├── vite.config.js
└── README.md
```

---

## 9. Game Mechanics

### Electrical Systems (10 Units)
| System | Power Draw | Importance | Effect When ON |
|---|---:|---|---|
| Oxygen Generator | 3.5 kW | Critical | Replenishes O₂ (`+1.75%/s` default) |
| Water Purifier | 3.0 kW | Critical | Purifies drinking water (`+1.68%/s` default) |
| Food Refrigerator | 2.2 kW | High | Prevents warm spoilage decay |
| Medical Equipment | 4.0 kW | Critical | Heals survivors (`+1.45%/s`) when vitals allow |
| Security Cameras | 1.5 kW | Medium | Restores & defends Security (`+1.55%/s`) |
| Heating System | 4.5 kW | High | Warms shelter (`+1.15°C/s`) |
| Cooling System | 4.2 kW | High | Cools shelter (`-1.15°C/s`) |
| Communication Tower | 5.0 kW | High | Drives distress signal & grid-sync progress |
| Emergency Lighting | 1.0 kW | High | Prevents darkness security & injury penalties |
| Entertainment System | 2.5 kW | Low | Non-essential power drain |

### Energy Sources
1. **Solar Panels:** Output scales by `dayCycle` (`day`, `cloudy`, `night`, `storm`, `cycle`).
2. **Wind Turbines:** Smooth wind variation; capped at 45% if storm-damaged (Level 18).
3. **Backup Generator:** Manual ON/OFF toggle providing high kW output while fuel lasts.
4. **Emergency Battery Reserve:** Instant kWh capacitor injection with limited mission charges.

---

## 10. Energy Calculation Algorithm

Each simulation tick ($\Delta t$ seconds) uses a consistent simulation scale (`SIM_HOURS_PER_SECOND = 0.2`, where 1 real second equals 12 simulation minutes):

```text
Generated Power (kW) = Solar(kW) + Wind(kW) + BackupGenerator(kW)
Consumed Power (kW)  = Sum of powerKw for all active (ON) systems
Net Power (kW)       = Generated Power - Consumed Power
Net Energy (kWh)     = Net Power (kW) * (deltaSeconds * 0.2 h/s)
New Battery (kWh)    = clamp(Previous Battery + Net Energy - OverloadPenalty, 0, Capacity)
Battery (%)          = (New Battery / Capacity) * 100
```

---

## 11. All 20 Level Descriptions

1. **Level 1 – FIRST POWER FAILURE (Easy):** Activate Oxygen Generator, keep Emergency Lighting ON, turn OFF Entertainment, and maintain Battery > 50%.
2. **Level 2 – SAVE THE OXYGEN (Easy):** Raise Oxygen to 70%+ while shedding Heating & Entertainment to keep load ≤ 8.5 kW.
3. **Level 3 – WATER CRISIS (Easy):** Activate Water Purifier, produce 45 L of clean water, reach 65%+ Water, and keep Battery ≥ 45%.
4. **Level 4 – FOOD PRESERVATION (Easy):** Enable Food Refrigerator, cut unnecessary Cooling, keep Food ≥ 52%, and maintain Oxygen & Battery ≥ 45%.
5. **Level 5 – MEDICAL EMERGENCY (Easy):** Power Medical Equipment, maintain Oxygen ≥ 65%, restore Health ≥ 72%, and keep Battery ≥ 40%.
6. **Level 6 – NIGHT SURVIVAL (Medium):** Survive zero solar output at night with Emergency Lighting, Oxygen, and Water active.
7. **Level 7 – EXTREME TEMPERATURE (Medium):** Stabilize shelter temperature (18°C–25°C) against a 4°C cold front without draining battery below 35%.
8. **Level 8 – SECURITY BREACH (Medium):** Counter perimeter threats by powering Security Cameras to 75%+ security while balancing battery.
9. **Level 9 – COMMUNICATION FAILURE (Medium):** Power the Communication Tower to transmit 100% emergency SOS within 65 seconds.
10. **Level 10 – GENERATOR BREAKDOWN (Medium):** Recover from 38% starting battery under cloudy skies using the Backup Generator.
11. **Level 11 – SOLAR POWER CHALLENGE (Medium):** Manage 65% solar attenuation under heavy cloud cover; qualify for *Renewable Energy Expert* by skipping the generator.
12. **Level 12 – WATER AND FOOD BALANCE (Medium):** Sustain Water Purifier and Food Refrigerator simultaneously.
13. **Level 13 – POWER GRID OVERLOAD (Medium):** Shed excess load below the 11.5 kW breaker limit immediately to stop overload drain.
14. **Level 14 – RESCUE MISSION (Medium):** Transmit a 100% rescue signal with Emergency Lighting active and Health ≥ 60% during a day-to-dusk cycle.
15. **Level 15 – THE LONG WINTER (Hard):** Protect survivors from -8°C extreme cold (17°C–25°C target) using cycled heating and backup fuel.
16. **Level 16 – CRITICAL BATTERY (Hard):** Recover from a 22% critical battery start up to 45%+ using load shedding, Generator, and Emergency Reserves.
17. **Level 17 – MULTIPLE SYSTEM FAILURE (Hard):** Restore Oxygen, Water, and Medical bays simultaneously during trauma emergencies.
18. **Level 18 – THE FINAL STORM (Hard):** Survive a storm with damaged wind turbines and perimeter threats.
19. **Level 19 – LAST ENERGY RESERVE (Very Hard):** Budget 48% generator fuel at night with zero solar power to keep all vitals safe.
20. **Level 20 – RESTORE THE WORLD (Final Challenge):** Power all essential systems, protect survivor health, and charge the Restoration Core to 100% to restart the global grid.

---

## 12. Scoring System & Achievements

### Score Calculation
- **Base Mission Reward:** `450 + (Level × 50)`
- **Battery Bonus:** `Battery % × 6`
- **Survivor Health Bonus:** `Health % × 5`
- **Energy Conservation Bonus:** Up to `450` points for net-positive discipline and avoiding luxury waste
- **Time & Reserve Efficiency:** Remaining time bonus + `75` pts per unused Emergency Reserve charge
- **Objectives Bonus:** `80` pts per completed objective

### Star Ratings
- **1 Star:** Mission completed
- **2 Stars:** Battery ≥ 35%, Health ≥ 65%, Score ≥ 1,350
- **3 Stars:** Battery ≥ 55%, Health ≥ 80%, Score ≥ 1,650

### Achievements (7 Badges)
- **Energy Saver**, **Battery Guardian**, **Renewable Energy Expert**, **Perfect Survival**, **Emergency Manager**, **Master Controller**, and **World Rescuer**.

---

## 13. Installation & Running Instructions

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Run automated simulation & persistence tests
npm test

# 4. Build for production
npm run build

# 5. Preview production bundle locally
npm run preview
```

---

## 14. How to Play

1. Launch **START GAME** from the Main Menu to read the 2085 Mission Briefing, or pick any unlocked mission in **LEVEL SELECT**.
2. Toggle the **10 Electrical Systems** ON/OFF in the center control panel to manage `kW` demand.
3. Watch **Net Power Balance** on the left: positive `+kW` charges the battery; negative `-kW` drains it.
4. Use **Backup Generator** and **Emergency Reserve** strategically during night, cloudy, or overload crises.
5. Press **Spacebar** or **Escape** anytime to pause/resume.

---

## 15. Testing Results

- **Automated Unit & Full-Campaign Simulation (`npm test`):**
  - Executed via Vitest (`tests/simulation.test.js`).
  - **26 / 26 tests passed**, verifying net power/kWh math, LocalStorage save sanitization & reset round-trips, blackout & scoring logic, and deterministic solvability of **all 20 levels**.
- **Production Build (`npm run build`):**
  - Built cleanly with Vite (`dist/index.html`, bundled CSS and JS with zero build errors).
- **Browser UI & Responsive Verification:**
  - Verified live rendered app in browser across Main Menu, Story Briefing, How To Play, 20-Level Selection, Settings, Level 1 Gameplay Dashboard, system switching, Pause/Resume, Level Complete, and 390×844 mobile layout with zero console/page errors and zero horizontal overflow.

---

## 16. Deployment Instructions

The repository includes pre-configured `vercel.json` and `netlify.toml` files for SPA routing and clean Vite builds (`dist/`).

- **Vercel:** Connect the Git repository in Vercel (or run `npx vercel`), keep build command `npm run build` and output directory `dist`.
- **Netlify:** Connect the repository in Netlify (or run `npx netlify-cli deploy --prod --dir=dist`); `netlify.toml` automatically sets `publish = "dist"` and SPA fallback redirects.

---

## 17. Future Enhancements

- Custom Sandbox / Endless Survival mode with procedural weather events.
- Interactive power-grid routing mini-map across multiple shelter sectors.
- Exportable telemetry CSV logs for classroom energy-management analysis.
