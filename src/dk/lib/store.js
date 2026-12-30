/**
 * Versioned local save for Dino King.
 *
 * The save schema is versioned so a future change to upgrades, missions or
 * ability parameters can migrate old profiles instead of corrupting them.
 * Everything is local: Dino King is offline-first and needs no server.
 */

const KEY = "dinoking.save.v1";
const VERSION = 1;

const DEFAULTS = {
  version: VERSION,
  highScore: 0,
  amber: 0,
  runs: 0,
  bestDistance: 0,
  bestKing: 0,
  daily: {}, // date -> { seed, score, amber }
  missions: {},
  settings: { classic: false, muted: false },
};

export class SaveStore {
  constructor(storage = null) {
    this.storage = storage;
    this.data = { ...DEFAULTS };
    this.load();
  }

  _read() {
    if (!this.storage) return null;
    try {
      const raw = this.storage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  load() {
    const raw = this._read();
    if (!raw || typeof raw !== "object") {
      this.data = { ...DEFAULTS };
      return this.data;
    }
    if (raw.version !== VERSION) {
      this.data = this.migrate(raw);
      return this.data;
    }
    this.data = { ...DEFAULTS, ...raw };
    return this.data;
  }

  /** Placeholder migration hook: bump VERSION and add a case here. */
  migrate(raw) {
    if (raw.version < 1) return { ...DEFAULTS };
    return { ...DEFAULTS, ...raw, version: VERSION };
  }

  save() {
    if (!this.storage) return false;
    try {
      this.storage.setItem(KEY, JSON.stringify(this.data));
      return true;
    } catch {
      return false;
    }
  }

  update(patch) {
    Object.assign(this.data, patch);
    this.save();
  }

  recordRun({ distance, amber, seed, mode, kingScore = 0 }) {
    this.data.runs += 1;
    this.data.amber += amber;
    this.data.bestDistance = Math.max(this.data.bestDistance, distance);
    this.data.bestKing = Math.max(this.data.bestKing || 0, kingScore || 0);
    if (distance > this.data.highScore) this.data.highScore = distance;
    if (mode === "daily" && seed) {
      this.data.daily[seed] = { score: distance, amber };
    }
    this.save();
  }
}

export function memoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}
