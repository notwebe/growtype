import {
  AppState,
  BackupResult,
  DEFAULT_GROWTH_PACE,
  GROWTH_PACE_OPTIONS,
  GrowthPace,
  GrowTypeAPI,
  HookStatus,
  KeystrokeTickPayload,
  SPECIES_META,
  SaveProgressInfo,
  SpeciesId,
  TreeRecord,
  WidgetSettings,
} from '../shared/types';

const STORAGE_KEY = 'growtype:browser-preview-state:v1';
const VALID_GROWTH_PACES = new Set<number>(GROWTH_PACE_OPTIONS.map((option) => option.value));

function isValidGrowthPace(value: unknown): value is GrowthPace {
  return typeof value === 'number' && VALID_GROWTH_PACES.has(value);
}

const IGNORED_KEYS = new Set([
  'Shift',
  'Control',
  'Alt',
  'Meta',
  'CapsLock',
  'NumLock',
  'ScrollLock',
]);

function getLocalDateString(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getPreviousLocalDateString(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const dt = new Date(year, month - 1, day);
  dt.setDate(dt.getDate() - 1);
  return getLocalDateString(dt);
}

function isValidDateString(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function createTreeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `tree-${Date.now()}-${Math.floor(Math.random() * 1_000_000)}`;
}

function createSeed(): number {
  return Math.floor(1 + Math.random() * 2_147_483_646);
}

function createTreeRecord(species: SpeciesId, targetKeystrokes: number): TreeRecord {
  return {
    id: createTreeId(),
    species,
    seed: createSeed(),
    keystrokes: 0,
    targetKeystrokes,
    createdAt: new Date().toISOString(),
  };
}

function createDefaultState(): AppState {
  const settings: WidgetSettings = {
    alwaysOnTop: true,
    clickThrough: false,
    paused: false,
    scale: 3,
    targetKeystrokes: DEFAULT_GROWTH_PACE,
    windowPosition: null,
    launchAtLogin: false,
  };

  return {
    version: 1,
    activeTree: createTreeRecord('oak', settings.targetKeystrokes),
    forest: [],
    totalKeystrokes: 0,
    todayKeystrokes: 0,
    todayDate: getLocalDateString(),
    streakDays: 0,
    lastActiveDate: null,
    settings,
  };
}

function normalizeState(raw: unknown): AppState {
  const fallback = createDefaultState();
  if (!raw || typeof raw !== 'object') return fallback;
  const candidate = raw as Partial<AppState>;
  const todayDate = getLocalDateString();

  const rawSettings: Partial<WidgetSettings> =
    candidate.settings && typeof candidate.settings === 'object' ? candidate.settings : {};

  const scale = rawSettings.scale === 2 || rawSettings.scale === 3 || rawSettings.scale === 4
    ? rawSettings.scale
    : fallback.settings.scale;

  const targetKeystrokes: GrowthPace = isValidGrowthPace(rawSettings.targetKeystrokes)
    ? rawSettings.targetKeystrokes
    : fallback.settings.targetKeystrokes;

  const settings: WidgetSettings = {
    alwaysOnTop: typeof rawSettings.alwaysOnTop === 'boolean' ? rawSettings.alwaysOnTop : true,
    clickThrough: typeof rawSettings.clickThrough === 'boolean' ? rawSettings.clickThrough : false,
    paused: typeof rawSettings.paused === 'boolean' ? rawSettings.paused : false,
    scale,
    targetKeystrokes,
    windowPosition:
      rawSettings.windowPosition &&
      typeof rawSettings.windowPosition.x === 'number' &&
      typeof rawSettings.windowPosition.y === 'number'
        ? rawSettings.windowPosition
        : null,
    launchAtLogin: typeof rawSettings.launchAtLogin === 'boolean' ? rawSettings.launchAtLogin : false,
  };

  const validSpecies = (s: unknown): s is SpeciesId =>
    typeof s === 'string' && s in SPECIES_META;

  const rawTree = candidate.activeTree;
  const activeTree: TreeRecord =
    rawTree && typeof rawTree === 'object' && validSpecies(rawTree.species)
      ? {
          id: typeof rawTree.id === 'string' ? rawTree.id : createTreeId(),
          species: rawTree.species,
          seed: typeof rawTree.seed === 'number' ? rawTree.seed : createSeed(),
          keystrokes: typeof rawTree.keystrokes === 'number' ? Math.max(0, rawTree.keystrokes) : 0,
          targetKeystrokes: settings.targetKeystrokes,
          createdAt: typeof rawTree.createdAt === 'string' ? rawTree.createdAt : new Date().toISOString(),
        }
      : createTreeRecord('oak', settings.targetKeystrokes);

  const forest: TreeRecord[] = Array.isArray(candidate.forest)
    ? candidate.forest.filter(
        (t): t is TreeRecord => Boolean(t && typeof t === 'object' && validSpecies(t.species)),
      )
    : [];

  const sameDay = candidate.todayDate === todayDate;
  const todayKeystrokes =
    sameDay && typeof candidate.todayKeystrokes === 'number'
      ? Math.max(0, candidate.todayKeystrokes)
      : 0;
  const yesterday = getPreviousLocalDateString(todayDate);
  const rawStreak =
    typeof candidate.streakDays === 'number' && Number.isFinite(candidate.streakDays)
      ? Math.max(0, Math.floor(candidate.streakDays))
      : null;
  const rawLastActive = isValidDateString(candidate.lastActiveDate) ? candidate.lastActiveDate : null;

  let streakDays = 0;
  let lastActiveDate: string | null = rawLastActive;

  if (rawLastActive !== null) {
    if (rawLastActive === todayDate) {
      streakDays = rawStreak !== null ? (todayKeystrokes > 0 ? Math.max(1, rawStreak) : rawStreak) : (todayKeystrokes > 0 ? 1 : 0);
    } else if (rawLastActive === yesterday) {
      streakDays = rawStreak !== null ? Math.max(1, rawStreak) : 1;
    } else {
      streakDays = 0;
    }
  } else if (
    isValidDateString(candidate.todayDate) &&
    typeof candidate.todayKeystrokes === 'number' &&
    candidate.todayKeystrokes > 0
  ) {
    if (candidate.todayDate === todayDate || candidate.todayDate === yesterday) {
      lastActiveDate = candidate.todayDate;
      streakDays = rawStreak !== null ? Math.max(1, rawStreak) : 1;
    } else {
      lastActiveDate = candidate.todayDate;
      streakDays = 0;
    }
  }

  return {
    version: 1,
    activeTree,
    forest,
    totalKeystrokes:
      typeof candidate.totalKeystrokes === 'number' ? Math.max(0, candidate.totalKeystrokes) : 0,
    todayKeystrokes,
    todayDate,
    streakDays,
    lastActiveDate,
    settings,
  };
}

let cachedFallbackApi: GrowTypeAPI | null = null;

function createBrowserFallbackApi(): GrowTypeAPI {
  const stateListeners = new Set<(state: AppState) => void>();
  const tickListeners = new Set<(payload: KeystrokeTickPayload) => void>();
  const saveListeners = new Set<(info: SaveProgressInfo) => void>();
  const hookListeners = new Set<(status: HookStatus) => void>();

  const loadState = (): AppState => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      return normalizeState(JSON.parse(raw));
    } catch {
      return createDefaultState();
    }
  };

  let lastSavedAt: string | null = null;
  try {
    if (window.localStorage.getItem(STORAGE_KEY)) {
      lastSavedAt = new Date().toISOString();
    }
  } catch {
    // Ignore storage access errors.
  }

  let state: AppState = loadState();

  const getSaveInfoSnapshot = (): SaveProgressInfo => ({
    filePath: 'Browser localStorage',
    lastSavedAt,
  });

  const persist = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      lastSavedAt = new Date().toISOString();
      const info = getSaveInfoSnapshot();
      for (const listener of saveListeners) {
        listener(info);
      }
    } catch {
      // Ignore storage quota errors in restricted preview contexts.
    }
  };

  const cloneState = (): AppState => structuredClone(state);

  const emitState = () => {
    const snapshot = cloneState();
    for (const listener of stateListeners) {
      listener(snapshot);
    }
  };

  const ensureCurrentDay = () => {
    const today = getLocalDateString();
    const yesterday = getPreviousLocalDateString(today);
    if (state.todayDate !== today) {
      state.todayDate = today;
      state.todayKeystrokes = 0;
    }
    if (
      state.lastActiveDate !== null &&
      state.lastActiveDate !== today &&
      state.lastActiveDate !== yesterday
    ) {
      state.streakDays = 0;
    }
  };

  const applyKeystrokes = (count: number) => {
    if (count <= 0) return;
    ensureCurrentDay();
    const today = state.todayDate;
    const yesterday = getPreviousLocalDateString(today);
    if (state.lastActiveDate === today) {
      state.streakDays = Math.max(1, state.streakDays);
    } else if (state.lastActiveDate === yesterday) {
      state.streakDays += 1;
    } else {
      state.streakDays = 1;
    }
    state.lastActiveDate = today;

    state.totalKeystrokes += count;
    state.todayKeystrokes += count;
    state.activeTree.keystrokes += count;
    persist();

    const tickPayload: KeystrokeTickPayload = {
      count,
      totalKeystrokes: state.totalKeystrokes,
      todayKeystrokes: state.todayKeystrokes,
      treeKeystrokes: state.activeTree.keystrokes,
      targetKeystrokes: state.activeTree.targetKeystrokes,
      streakDays: state.streakDays,
    };
    for (const listener of tickListeners) {
      listener(tickPayload);
    }
    emitState();
  };

  window.addEventListener('keydown', (event) => {
    if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
    if (IGNORED_KEYS.has(event.key)) return;
    const target = event.target;
    if (
      target instanceof HTMLElement &&
      (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
    ) {
      return;
    }
    if (state.settings.paused) return;
    applyKeystrokes(1);
  });

  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) {
      state = loadState();
      emitState();
    }
  });

  return {
    async getState(): Promise<AppState> {
      ensureCurrentDay();
      persist();
      return cloneState();
    },

    onStateUpdated(cb: (nextState: AppState) => void): () => void {
      stateListeners.add(cb);
      return () => {
        stateListeners.delete(cb);
      };
    },

    onKeystrokeTick(cb: (payload: KeystrokeTickPayload) => void): () => void {
      tickListeners.add(cb);
      return () => {
        tickListeners.delete(cb);
      };
    },

    async harvestAndPlant(nextSpecies: SpeciesId): Promise<AppState> {
      ensureCurrentDay();
      const harvested: TreeRecord = {
        ...state.activeTree,
        harvestedAt: new Date().toISOString(),
      };
      state.forest = [...state.forest, harvested];
      state.activeTree = createTreeRecord(nextSpecies, state.settings.targetKeystrokes);
      persist();
      emitState();
      return cloneState();
    },

    async plantSpecies(species: SpeciesId): Promise<AppState> {
      ensureCurrentDay();
      state.activeTree = createTreeRecord(species, state.settings.targetKeystrokes);
      persist();
      emitState();
      return cloneState();
    },

    async simulateKeystrokes(count: number): Promise<AppState> {
      const safeCount = Math.max(0, Math.floor(count));
      if (safeCount > 0) {
        applyKeystrokes(safeCount);
      }
      return cloneState();
    },

    async updateSettings(partial: Partial<WidgetSettings>): Promise<AppState> {
      ensureCurrentDay();
      const nextTargetKeystrokes =
        partial.targetKeystrokes !== undefined && isValidGrowthPace(partial.targetKeystrokes)
          ? partial.targetKeystrokes
          : state.settings.targetKeystrokes;
      state.settings = {
        ...state.settings,
        ...partial,
        targetKeystrokes: nextTargetKeystrokes,
      };
      if (partial.targetKeystrokes !== undefined && isValidGrowthPace(partial.targetKeystrokes)) {
        state.activeTree.targetKeystrokes = partial.targetKeystrokes;
      }
      persist();
      emitState();
      return cloneState();
    },

    setIgnoreMouseEvents(): void {
      // No-op in standalone browser preview.
    },

    moveWidget(): void {
      // No-op in standalone browser preview.
    },

    moveWidgetEnd(x: number, y: number): void {
      state.settings.windowPosition = { x: Math.round(x), y: Math.round(y) };
      persist();
      emitState();
    },

    async openForestWindow(): Promise<void> {
      const opened = window.open('./forest.html', 'growtype-forest');
      if (!opened) {
        window.location.href = './forest.html';
      }
    },

    async resetWidgetPosition(): Promise<void> {
      state.settings.windowPosition = null;
      persist();
      emitState();
    },

    async saveProgressNow(): Promise<SaveProgressInfo> {
      persist();
      return getSaveInfoSnapshot();
    },

    async getSaveInfo(): Promise<SaveProgressInfo> {
      return getSaveInfoSnapshot();
    },

    onSaveInfoUpdated(cb: (info: SaveProgressInfo) => void): () => void {
      saveListeners.add(cb);
      return () => {
        saveListeners.delete(cb);
      };
    },

    async openSaveFolder(): Promise<void> {
      // No-op in standalone browser preview.
    },

    async getHookStatus(): Promise<HookStatus> {
      return { state: 'connected', error: null };
    },

    onHookStatus(cb: (status: HookStatus) => void): () => void {
      hookListeners.add(cb);
      return () => {
        hookListeners.delete(cb);
      };
    },

    async restartKeyHook(): Promise<HookStatus> {
      const status: HookStatus = { state: 'connected', error: null };
      for (const listener of hookListeners) {
        listener(status);
      }
      return status;
    },

    async exportBackup(): Promise<BackupResult> {
      ensureCurrentDay();
      const snapshot = cloneState();
      if (
        typeof Blob !== 'undefined' &&
        typeof URL !== 'undefined' &&
        typeof URL.createObjectURL === 'function'
      ) {
        const json = JSON.stringify(snapshot, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const objectUrl = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = objectUrl;
        anchor.download = `growtype-backup-${snapshot.todayDate}.json`;
        anchor.style.display = 'none';
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      }
      return { ok: true, filePath: `growtype-backup-${snapshot.todayDate}.json` };
    },

    async importBackup(): Promise<BackupResult> {
      return {
        ok: false,
        error: 'Backup import requires the GrowType desktop app.',
      };
    },
  };
}

export function getGrowTypeAPI(): GrowTypeAPI {
  if (window.growtype) {
    return window.growtype;
  }
  if (!cachedFallbackApi) {
    cachedFallbackApi = createBrowserFallbackApi();
  }
  return cachedFallbackApi;
}
