import { LEVEL_1 } from "./level1.js";
import { LEVEL_2 } from "./level2.js";
import { LEVEL_3 } from "./level3.js";
import { LEVEL_4 } from "./level4.js";
import { LEVEL_5 } from "./level5.js";
import { loadProgress, saveProgress } from "../utils/storage.js";

export const CAMPAIGN_LEVELS = Object.freeze([
  LEVEL_1,
  LEVEL_2,
  LEVEL_3,
  LEVEL_4,
  LEVEL_5,
]);

export class LevelManager {
  constructor(levels = CAMPAIGN_LEVELS) {
    this.levels = levels;
    this.progress = loadProgress();
  }

  getLevel(id) {
    return this.levels.find((level) => level.id === id) ?? null;
  }

  getContinueLevel() {
    return this.getLevel(this.progress.highestUnlockedLevel) ?? this.levels[0];
  }

  isUnlocked(id) {
    return id <= this.progress.highestUnlockedLevel && Boolean(this.getLevel(id));
  }

  complete(id, score) {
    if (!this.getLevel(id)) throw new Error(`Unknown campaign level: ${id}`);
    this.progress.completedLevels = [...new Set([...this.progress.completedLevels, id])].sort((a, b) => a - b);
    this.progress.scores[id] = Math.max(this.progress.scores[id] ?? 0, score);
    this.progress.highestUnlockedLevel = Math.min(
      this.levels.length,
      Math.max(this.progress.highestUnlockedLevel, id + 1),
    );
    saveProgress(this.progress);
  }
}