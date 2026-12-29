import { Input } from "./Input.js";
import { Renderer } from "./Renderer.js";
import { Player } from "../entities/Player.js";
import { Level } from "../world/Level.js";
import { sound } from "./SoundManager.js";

export class Game {
  static LOGICAL_WIDTH = 960;
  static LOGICAL_HEIGHT = 540;

  constructor(canvas) {
    this.canvas = canvas;
    this.canvas.width = Game.LOGICAL_WIDTH;
    this.canvas.height = Game.LOGICAL_HEIGHT;

    this.input = new Input(canvas);
    this.renderer = new Renderer(canvas);
    this.level = new Level(Game.LOGICAL_WIDTH, Game.LOGICAL_HEIGHT);
    this.player = new Player(120, Game.LOGICAL_HEIGHT / 2);

    this.state = "menu"; // "menu" | "playing" | "paused" | "won" | "lost"
    this.currentLevel = 1;
    this.unlockedLevel = 1;
    this.completedLevels = new Set();
    this.elapsedTime = 0;
    this.lastTimestamp = 0;
    this.rafId = null;

    this._loadSave();
    this._bindEvents();
    this._bindUI();
    this._syncLevelSelectUI();
  }

  _loadSave() {
    try {
      const raw = localStorage.getItem("granary_heliostat_save_v1");
      if (!raw) return;
      const data = JSON.parse(raw);
      if (typeof data.unlockedLevel === "number") {
        this.unlockedLevel = Math.max(1, data.unlockedLevel);
      }
      if (Array.isArray(data.completedLevels)) {
        this.completedLevels = new Set(data.completedLevels);
      }
      if (data.settings) {
        const muted = Boolean(data.settings.muted);
        const volume = typeof data.settings.volume === "number" ? data.settings.volume : 0.5;
        sound.setMuted(muted);
        sound.setVolume(volume);

        const audioEl = document.getElementById("setting-audio");
        const volEl = document.getElementById("setting-volume");
        const gridEl = document.getElementById("setting-grid");
        const motionEl = document.getElementById("setting-motion");
        if (audioEl) audioEl.checked = !muted;
        if (volEl) volEl.value = String(Math.round(volume * 100));
        if (gridEl && typeof data.settings.showGrid === "boolean") gridEl.checked = data.settings.showGrid;
        if (motionEl && typeof data.settings.reducedMotion === "boolean") motionEl.checked = data.settings.reducedMotion;
      }
    } catch {
      // Ignore corrupted localStorage
    }
  }

  _saveProgress() {
    try {
      const audioEl = document.getElementById("setting-audio");
      const volEl = document.getElementById("setting-volume");
      const gridEl = document.getElementById("setting-grid");
      const motionEl = document.getElementById("setting-motion");

      const payload = {
        unlockedLevel: this.unlockedLevel,
        completedLevels: Array.from(this.completedLevels),
        settings: {
          muted: audioEl ? !audioEl.checked : sound.muted,
          volume: volEl ? Number(volEl.value) / 100 : sound.volume,
          showGrid: gridEl ? gridEl.checked : true,
          reducedMotion: motionEl ? motionEl.checked : false,
        },
      };
      localStorage.setItem("granary_heliostat_save_v1", JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }

  _bindEvents() {
    window.addEventListener("keydown", (event) => {
      if (event.key === "p" || event.key === "P" || event.key === "Escape") {
        if (this.state === "playing") {
          this.state = "paused";
          document.getElementById("modal-pause")?.classList.remove("hidden");
        } else if (this.state === "paused") {
          this.state = "playing";
          document.getElementById("modal-pause")?.classList.add("hidden");
        }
      }
    });
  }

  _bindUI() {
    const mainMenu = document.getElementById("main-menu");
    const hudLevel = document.getElementById("hud-level");
    const showModal = (id) => document.getElementById(id)?.classList.remove("hidden");
    const hideModal = (id) => document.getElementById(id)?.classList.add("hidden");

    document.getElementById("btn-play")?.addEventListener("click", () => {
      mainMenu?.classList.add("hidden");
      this.loadLevel(this.currentLevel);
      this.state = "playing";
    });

    document.getElementById("btn-levels")?.addEventListener("click", () => showModal("modal-levels"));
    document.getElementById("btn-instructions")?.addEventListener("click", () => showModal("modal-instructions"));
    document.getElementById("btn-settings")?.addEventListener("click", () => showModal("modal-settings"));

    document.getElementById("btn-hud-menu")?.addEventListener("click", () => {
      this.state = "menu";
      hideModal("modal-pause");
      hideModal("modal-complete");
      hideModal("modal-failed");
      mainMenu?.classList.remove("hidden");
    });

    document.getElementById("btn-resume")?.addEventListener("click", () => {
      hideModal("modal-pause");
      this.state = "playing";
    });

    document.getElementById("btn-pause-restart")?.addEventListener("click", () => {
      hideModal("modal-pause");
      this.loadLevel(this.currentLevel);
      this.state = "playing";
    });

    document.getElementById("btn-pause-menu")?.addEventListener("click", () => {
      hideModal("modal-pause");
      this.state = "menu";
      mainMenu?.classList.remove("hidden");
    });

    document.getElementById("btn-continue")?.addEventListener("click", () => {
      hideModal("modal-complete");
      this.loadLevel(this.currentLevel + 1);
      this.state = "playing";
    });

    document.getElementById("btn-retry")?.addEventListener("click", () => {
      hideModal("modal-failed");
      this.loadLevel(this.currentLevel);
      this.state = "playing";
    });

    document.getElementById("btn-complete-menu")?.addEventListener("click", () => {
      hideModal("modal-complete");
      this.state = "menu";
      mainMenu?.classList.remove("hidden");
    });

    document.getElementById("btn-failed-menu")?.addEventListener("click", () => {
      hideModal("modal-failed");
      this.state = "menu";
      mainMenu?.classList.remove("hidden");
    });

    document.getElementById("setting-audio")?.addEventListener("change", (e) => {
      sound.setMuted(!e.target.checked);
      this._saveProgress();
    });

    document.getElementById("setting-volume")?.addEventListener("input", (e) => {
      sound.setVolume(Number(e.target.value) / 100);
      this._saveProgress();
    });

    document.getElementById("setting-grid")?.addEventListener("change", () => this._saveProgress());
    document.getElementById("setting-motion")?.addEventListener("change", () => this._saveProgress());

    document.querySelectorAll("[data-close]").forEach((btn) => {
      btn.addEventListener("click", () => hideModal(btn.dataset.close));
    });

    document.querySelectorAll(".level-tile").forEach((tile) => {
      tile.addEventListener("click", () => {
        if (tile.disabled) return;
        const lvl = Number(tile.dataset.level);
        hideModal("modal-levels");
        mainMenu?.classList.add("hidden");
        this.loadLevel(lvl);
        this.state = "playing";
      });
    });
  }

  start() {
    this.lastTimestamp = performance.now();
    const loop = (timestamp) => {
      const dt = Math.min((timestamp - this.lastTimestamp) / 1000, 0.05);
      this.lastTimestamp = timestamp;

      if (this.state === "playing") {
        this.update(dt);
      }

      this.render();
      this.rafId = requestAnimationFrame(loop);
    };

    this.rafId = requestAnimationFrame(loop);
  }

  loadLevel(levelNum) {
    this.currentLevel = levelNum;
    this.elapsedTime = 0;
    this.level = new Level(Game.LOGICAL_WIDTH, Game.LOGICAL_HEIGHT, levelNum);
    this.player = new Player(120, Game.LOGICAL_HEIGHT / 2);
    this.player.stepsRemaining = levelNum === 1 ? 25 : 18;
    this.player._syncStepsHUD();
    const hudLevel = document.getElementById("hud-level");
    if (hudLevel) hudLevel.textContent = `Sector 0${levelNum}`;
    const hudObj = document.getElementById("hud-objective");
    if (hudObj) {
      hudObj.textContent = levelNum === 1 ? "Power the collector" : "Power both collectors";
    }
    this._syncHUD();
  }

  _syncHUD() {
    const litCount = this.level.collectors.filter((c) => c.isPowered).length;
    const totalCount = this.level.collectors.length;
    const colEl = document.getElementById("hud-collectors");
    if (colEl) colEl.textContent = `Collectors: ${litCount}/${totalCount}`;

    const mins = String(Math.floor(this.elapsedTime / 60)).padStart(2, "0");
    const secs = String(Math.floor(this.elapsedTime % 60)).padStart(2, "0");
    const timerEl = document.getElementById("hud-timer");
    if (timerEl) timerEl.textContent = `${mins}:${secs}`;
  }

  _syncLevelSelectUI() {
    document.querySelectorAll(".level-tile").forEach((tile) => {
      const lvl = Number(tile.dataset.level);
      const isUnlocked = lvl <= this.unlockedLevel;
      const isDone = this.completedLevels.has(lvl);
      tile.disabled = !isUnlocked;
      tile.classList.toggle("locked", !isUnlocked);
      const statusEl = document.getElementById(`status-level-${lvl}`);
      if (statusEl) {
        statusEl.textContent = isDone ? "Completed ✓ (Replay)" : isUnlocked ? "Unlocked" : "Locked";
        statusEl.classList.toggle("completed", isDone);
      }
    });
  }

  update(dt) {
    this.elapsedTime += dt;
    this.level.update(dt, this.input, this.player);
    this.player.update(dt, this.input, this.level);
    this._syncHUD();

    if (this.level.isComplete) {
      this.state = "won";
      sound.playWin();
      this.completedLevels.add(this.currentLevel);
      this.unlockedLevel = Math.max(this.unlockedLevel, Math.min(2, this.currentLevel + 1));
      this._saveProgress();
      this._syncLevelSelectUI();
      const summary = document.getElementById("complete-summary");
      if (summary) {
        summary.textContent = `All collectors powered! Steps remaining: ${this.player.stepsRemaining}`;
      }
      document.getElementById("modal-complete")?.classList.remove("hidden");
    } else if (this.player.stepsRemaining <= 0) {
      this.state = "lost";
      sound.playLose();
      document.getElementById("modal-failed")?.classList.remove("hidden");
    }
  }

  render() {
    this.renderer.clear();
    this.level.draw(this.renderer.ctx);
    this.player.draw(this.renderer.ctx);

    if (this.state === "paused") {
      this.renderer.drawPauseOverlay();
    }
  }
}
