import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  DEFAULT_GROWTH_PACE,
  type GrowthPace,
  type SpeciesId,
} from '../../src/shared/types';
import { StateStore, getLocalDateString } from '../store';

const tempDirs: string[] = [];
const stores: StateStore[] = [];

function makeTempStatePath(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'growtype-store-test-'));
  tempDirs.push(dir);
  return path.join(dir, 'state.json');
}

afterEach(() => {
  while (stores.length > 0) {
    stores.pop()?.dispose();
  }
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('StateStore', () => {
  it('initializes with expected default state', () => {
    const fixedNow = new Date(2026, 10, 24, 14, 30, 0);
    const filePath = makeTempStatePath();
    const store = new StateStore(filePath, { now: () => fixedNow });
    stores.push(store);

    const state = store.getState();
    expect(state.version).toBe(1);
    expect(state.activeTree.species).toBe('oak');
    expect(state.activeTree.keystrokes).toBe(0);
    expect(state.activeTree.targetKeystrokes).toBe(DEFAULT_GROWTH_PACE);
    expect(state.activeTree.targetKeystrokes).toBe(25000);
    expect(state.activeTree.seed).toBeGreaterThan(0);
    expect(state.forest).toEqual([]);
    expect(state.totalKeystrokes).toBe(0);
    expect(state.todayKeystrokes).toBe(0);
    expect(state.todayDate).toBe(getLocalDateString(fixedNow));
    expect(state.streakDays).toBe(0);
    expect(state.lastActiveDate).toBeNull();
    expect(state.settings).toEqual({
      alwaysOnTop: true,
      clickThrough: false,
      paused: false,
      scale: 3,
      targetKeystrokes: DEFAULT_GROWTH_PACE,
      windowPosition: null,
      launchAtLogin: false,
    });
  });

  it('saves atomically and reloads persisted state', () => {
    const fixedNow = new Date(2026, 10, 24, 10, 0, 0);
    const filePath = makeTempStatePath();

    const store1 = new StateStore(filePath, { now: () => fixedNow });
    stores.push(store1);
    store1.recordKeystrokes(42);
    store1.flushSync();

    expect(fs.existsSync(filePath)).toBe(true);
    expect(fs.existsSync(`${filePath}.tmp`)).toBe(false);

    const store2 = new StateStore(filePath, { now: () => fixedNow });
    stores.push(store2);
    const reloaded = store2.getState();

    expect(reloaded.activeTree.keystrokes).toBe(42);
    expect(reloaded.totalKeystrokes).toBe(42);
    expect(reloaded.todayKeystrokes).toBe(42);
    expect(reloaded.activeTree.id).toBe(store1.getState().activeTree.id);
  });

  it('resets todayKeystrokes on midnight rollover during keystrokes and on reload', () => {
    let current = new Date(2026, 10, 24, 23, 59, 50);
    const filePath = makeTempStatePath();

    const store = new StateStore(filePath, { now: () => current });
    stores.push(store);
    store.recordKeystrokes(120);
    expect(store.getState().todayKeystrokes).toBe(120);
    expect(store.getState().todayDate).toBe('2026-11-24');

    // Cross midnight locally
    current = new Date(2026, 10, 25, 0, 0, 5);
    const afterMidnight = store.recordKeystrokes(7);
    expect(afterMidnight.todayDate).toBe('2026-11-25');
    expect(afterMidnight.todayKeystrokes).toBe(7);
    expect(afterMidnight.totalKeystrokes).toBe(127);
    expect(afterMidnight.activeTree.keystrokes).toBe(127);
    store.flushSync();

    // Reloading on the next day resets todayKeystrokes to 0
    const nextDay = new Date(2026, 10, 26, 9, 0, 0);
    const reloadedStore = new StateStore(filePath, { now: () => nextDay });
    stores.push(reloadedStore);
    const reloaded = reloadedStore.getState();
    expect(reloaded.todayDate).toBe('2026-11-26');
    expect(reloaded.todayKeystrokes).toBe(0);
    expect(reloaded.totalKeystrokes).toBe(127);
    expect(reloaded.activeTree.keystrokes).toBe(127);
  });

  it('harvestAndPlant moves active tree to forest and flushes immediately', () => {
    let current = new Date(2026, 10, 24, 12, 0, 0);
    const filePath = makeTempStatePath();
    const store = new StateStore(filePath, { now: () => current });
    stores.push(store);

    store.recordKeystrokes(DEFAULT_GROWTH_PACE);
    const oldTreeId = store.getState().activeTree.id;

    current = new Date(2026, 10, 24, 12, 30, 0);
    const nextState = store.harvestAndPlant('sakura');

    expect(nextState.forest).toHaveLength(1);
    expect(nextState.forest[0].id).toBe(oldTreeId);
    expect(nextState.forest[0].species).toBe('oak');
    expect(nextState.forest[0].keystrokes).toBe(DEFAULT_GROWTH_PACE);
    expect(nextState.forest[0].targetKeystrokes).toBe(DEFAULT_GROWTH_PACE);
    expect(nextState.forest[0].harvestedAt).toBe(current.toISOString());

    expect(nextState.activeTree.id).not.toBe(oldTreeId);
    expect(nextState.activeTree.species).toBe('sakura');
    expect(nextState.activeTree.keystrokes).toBe(0);
    expect(nextState.activeTree.targetKeystrokes).toBe(DEFAULT_GROWTH_PACE);

    // Must already be flushed to disk synchronously
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    expect(raw.forest).toHaveLength(1);
    expect(raw.activeTree.species).toBe('sakura');
  });

  it('plantSpecies replaces active tree without adding to forest and flushes', () => {
    const filePath = makeTempStatePath();
    const store = new StateStore(filePath);
    stores.push(store);

    store.recordKeystrokes(250);
    const prevId = store.getState().activeTree.id;
    const next = store.plantSpecies('bonsai');

    expect(next.forest).toHaveLength(0);
    expect(next.activeTree.id).not.toBe(prevId);
    expect(next.activeTree.species).toBe('bonsai');
    expect(next.activeTree.keystrokes).toBe(0);
    expect(next.totalKeystrokes).toBe(250);

    const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    expect(raw.activeTree.species).toBe('bonsai');
  });

  it('updateSettings merges settings and updates activeTree.targetKeystrokes across all growth paces', () => {
    const filePath = makeTempStatePath();
    const store = new StateStore(filePath);
    stores.push(store);

    const updated = store.updateSettings({
      scale: 4,
      alwaysOnTop: false,
      clickThrough: true,
      paused: true,
      launchAtLogin: true,
      windowPosition: { x: 120, y: 240 },
      targetKeystrokes: 1500,
    });

    expect(updated.settings).toEqual({
      scale: 4,
      alwaysOnTop: false,
      clickThrough: true,
      paused: true,
      launchAtLogin: true,
      windowPosition: { x: 120, y: 240 },
      targetKeystrokes: 1500,
    });
    expect(updated.activeTree.targetKeystrokes).toBe(1500);

    const paces: GrowthPace[] = [1500, 5000, 10000, 25000];
    for (const pace of paces) {
      const state = store.updateSettings({ targetKeystrokes: pace });
      expect(state.settings.targetKeystrokes).toBe(pace);
      expect(state.activeTree.targetKeystrokes).toBe(pace);

      const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      expect(raw.settings.targetKeystrokes).toBe(pace);
      expect(raw.activeTree.targetKeystrokes).toBe(pace);
    }

    const reloaded = new StateStore(filePath);
    stores.push(reloaded);
    expect(reloaded.getState().settings.targetKeystrokes).toBe(25000);
    expect(reloaded.getState().activeTree.targetKeystrokes).toBe(25000);
    expect(reloaded.getState().settings.scale).toBe(4);
  });

  it('harvests and plants all 5 new species and reloads them accurately', () => {
    let current = new Date(2026, 10, 24, 12, 0, 0);
    const filePath = makeTempStatePath();
    const store = new StateStore(filePath, { now: () => current });
    stores.push(store);

    const newSpecies: SpeciesId[] = ['willow', 'palm', 'wisteria', 'ginkgo', 'baobab'];
    store.plantSpecies(newSpecies[0]);
    expect(store.getState().activeTree.species).toBe('willow');

    for (let i = 0; i < newSpecies.length; i++) {
      const currentSpecies = newSpecies[i];
      const nextSpecies = newSpecies[(i + 1) % newSpecies.length];
      expect(store.getState().activeTree.species).toBe(currentSpecies);
      store.recordKeystrokes(DEFAULT_GROWTH_PACE);
      current = new Date(current.getTime() + 60_000);
      store.harvestAndPlant(nextSpecies);
    }

    const reloadedStore = new StateStore(filePath, { now: () => current });
    stores.push(reloadedStore);
    const reloaded = reloadedStore.getState();

    expect(reloaded.forest.map((tree) => tree.species)).toEqual(newSpecies);
    expect(reloaded.activeTree.species).toBe('willow');
    expect(reloaded.activeTree.keystrokes).toBe(0);
    expect(reloaded.activeTree.targetKeystrokes).toBe(DEFAULT_GROWTH_PACE);
  });

  it('preserves legacy harvested forest targetKeystrokes (e.g. 300) on reload while defaulting invalid active pace to 25000', () => {
    const fixedNow = new Date(2026, 10, 24, 14, 0, 0);
    const filePath = makeTempStatePath();
    fs.writeFileSync(
      filePath,
      JSON.stringify({
        version: 1,
        activeTree: {
          id: 'legacy-active-300',
          species: 'oak',
          seed: 12345,
          keystrokes: 120,
          targetKeystrokes: 300,
          createdAt: fixedNow.toISOString(),
        },
        forest: [
          {
            id: 'legacy-harvested-300',
            species: 'sakura',
            seed: 54321,
            keystrokes: 300,
            targetKeystrokes: 300,
            createdAt: '2026-11-20T10:00:00.000Z',
            harvestedAt: '2026-11-20T12:00:00.000Z',
          },
          {
            id: 'legacy-harvested-1500',
            species: 'willow',
            seed: 67890,
            keystrokes: 1500,
            targetKeystrokes: 1500,
            createdAt: '2026-11-21T10:00:00.000Z',
            harvestedAt: '2026-11-21T12:00:00.000Z',
          },
        ],
        totalKeystrokes: 1920,
        todayKeystrokes: 120,
        todayDate: '2026-11-24',
        streakDays: 2,
        lastActiveDate: '2026-11-24',
        settings: {
          scale: 3,
          targetKeystrokes: 300,
        },
      }),
      'utf8'
    );

    const store = new StateStore(filePath, { now: () => fixedNow });
    stores.push(store);
    const state = store.getState();

    expect(state.settings.targetKeystrokes).toBe(DEFAULT_GROWTH_PACE);
    expect(state.activeTree.targetKeystrokes).toBe(DEFAULT_GROWTH_PACE);
    expect(state.forest).toHaveLength(2);
    expect(state.forest[0].id).toBe('legacy-harvested-300');
    expect(state.forest[0].targetKeystrokes).toBe(300);
    expect(state.forest[1].id).toBe('legacy-harvested-1500');
    expect(state.forest[1].targetKeystrokes).toBe(1500);

    // Flushing and reloading again keeps the historical target intact
    store.saveNow();
    const reloaded = new StateStore(filePath, { now: () => fixedNow });
    stores.push(reloaded);
    expect(reloaded.getState().forest[0].targetKeystrokes).toBe(300);
    expect(reloaded.getState().forest[1].targetKeystrokes).toBe(1500);
  });

  it('creates initial save file on startup and reports save info', () => {
    const fixedNow = new Date(2026, 10, 24, 15, 0, 0);
    const filePath = makeTempStatePath();
    const store = new StateStore(filePath, { now: () => fixedNow });
    stores.push(store);

    expect(fs.existsSync(filePath)).toBe(true);
    const info = store.getSaveInfo();
    expect(info.filePath).toBe(filePath);
    expect(info.lastSavedAt).toBe(fixedNow.toISOString());
  });

  it('flushes progress during sustained typing via maxWaitMs without debounce starvation', async () => {
    const filePath = makeTempStatePath();
    const store = new StateStore(filePath, { debounceMs: 90, maxWaitMs: 130 });
    stores.push(store);

    for (let i = 0; i < 6; i++) {
      store.recordKeystrokes(1);
      await new Promise((resolve) => setTimeout(resolve, 35));
    }

    const disk = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    expect(disk.activeTree.keystrokes).toBeGreaterThanOrEqual(3);
    expect(disk.activeTree.keystrokes).toBeLessThanOrEqual(6);
    expect(store.getSaveInfo().lastSavedAt).not.toBeNull();
  });

  it('recovers from .bak when primary state file is corrupted', () => {
    const filePath = makeTempStatePath();
    const store = new StateStore(filePath);
    stores.push(store);

    store.recordKeystrokes(75);
    store.flushSync();
    store.recordKeystrokes(25);
    store.flushSync();

    expect(fs.existsSync(`${filePath}.bak`)).toBe(true);

    // Corrupt primary save file on disk
    fs.writeFileSync(filePath, '{corrupted json!!!', 'utf8');

    const recovered = new StateStore(filePath);
    stores.push(recovered);
    expect(recovered.getState().activeTree.keystrokes).toBe(75);
    expect(recovered.getState().totalKeystrokes).toBe(75);

    // Primary file should be repaired automatically on load
    const repaired = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    expect(repaired.activeTree.keystrokes).toBe(75);
  });

  it('saveNow persists immediately and updates lastSavedAt', () => {
    let current = new Date(2026, 10, 24, 16, 0, 0);
    const filePath = makeTempStatePath();
    const store = new StateStore(filePath, { now: () => current, debounceMs: 5000, maxWaitMs: 5000 });
    stores.push(store);

    store.recordKeystrokes(18);
    current = new Date(2026, 10, 24, 16, 1, 0);
    const info = store.saveNow();

    expect(info.filePath).toBe(filePath);
    expect(info.lastSavedAt).toBe(current.toISOString());

    const disk = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    expect(disk.activeTree.keystrokes).toBe(18);
  });

  it('increments streakDays across consecutive calendar days and preserves within same day', () => {
    let current = new Date(2026, 10, 24, 9, 0, 0);
    const filePath = makeTempStatePath();
    const store = new StateStore(filePath, { now: () => current });
    stores.push(store);

    expect(store.getState().streakDays).toBe(0);
    expect(store.getState().lastActiveDate).toBeNull();

    // Day 1: first keystrokes start streak at 1
    let state = store.recordKeystrokes(10);
    expect(state.streakDays).toBe(1);
    expect(state.lastActiveDate).toBe('2026-11-24');

    // Same day: streak stays at 1
    current = new Date(2026, 10, 24, 18, 0, 0);
    state = store.recordKeystrokes(25);
    expect(state.streakDays).toBe(1);
    expect(state.lastActiveDate).toBe('2026-11-24');

    // Day 2: consecutive day increments streak to 2
    current = new Date(2026, 10, 25, 8, 15, 0);
    expect(store.getState().streakDays).toBe(1);
    state = store.recordKeystrokes(5);
    expect(state.streakDays).toBe(2);
    expect(state.lastActiveDate).toBe('2026-11-25');

    // Day 3: consecutive day increments streak to 3
    current = new Date(2026, 10, 26, 21, 0, 0);
    state = store.recordKeystrokes(12);
    expect(state.streakDays).toBe(3);
    expect(state.lastActiveDate).toBe('2026-11-26');
  });

  it('resets streakDays to 0 after skipping a day on rollover and reload', () => {
    let current = new Date(2026, 10, 24, 10, 0, 0);
    const filePath = makeTempStatePath();
    const store = new StateStore(filePath, { now: () => current });
    stores.push(store);

    store.recordKeystrokes(20);
    current = new Date(2026, 10, 25, 10, 0, 0);
    store.recordKeystrokes(15);
    expect(store.getState().streakDays).toBe(2);
    store.flushSync();

    // Skip 2026-11-26 and read on 2026-11-27
    current = new Date(2026, 10, 27, 9, 0, 0);
    const afterSkip = store.getState();
    expect(afterSkip.streakDays).toBe(0);
    expect(afterSkip.lastActiveDate).toBe('2026-11-25');

    // Reloading from disk after skipping a day also resets streakDays to 0 while keeping lastActiveDate
    const reloadedStore = new StateStore(filePath, { now: () => new Date(2026, 10, 27, 11, 0, 0) });
    stores.push(reloadedStore);
    expect(reloadedStore.getState().streakDays).toBe(0);
    expect(reloadedStore.getState().lastActiveDate).toBe('2026-11-25');

    // Typing again after a gap starts a fresh streak of 1
    const restarted = reloadedStore.recordKeystrokes(4);
    expect(restarted.streakDays).toBe(1);
    expect(restarted.lastActiveDate).toBe('2026-11-27');
  });

  it('migrates legacy JSON lacking streakDays and lastActiveDate', () => {
    const filePathToday = makeTempStatePath();
    const fixedNow = new Date(2026, 10, 24, 14, 0, 0);
    fs.writeFileSync(
      filePathToday,
      JSON.stringify({
        version: 1,
        activeTree: {
          id: 'legacy-tree-1',
          species: 'sakura',
          seed: 12345,
          keystrokes: 80,
          targetKeystrokes: 1500,
          createdAt: fixedNow.toISOString(),
        },
        forest: [],
        totalKeystrokes: 80,
        todayKeystrokes: 80,
        todayDate: '2026-11-24',
        settings: { scale: 3 },
      }),
      'utf8'
    );

    const storeToday = new StateStore(filePathToday, { now: () => fixedNow });
    stores.push(storeToday);
    expect(storeToday.getState().lastActiveDate).toBe('2026-11-24');
    expect(storeToday.getState().streakDays).toBe(1);

    const filePathOld = makeTempStatePath();
    fs.writeFileSync(
      filePathOld,
      JSON.stringify({
        version: 1,
        activeTree: {
          id: 'legacy-tree-2',
          species: 'pine',
          seed: 54321,
          keystrokes: 200,
          targetKeystrokes: 1500,
          createdAt: new Date(2026, 10, 20, 12, 0, 0).toISOString(),
        },
        forest: [],
        totalKeystrokes: 200,
        todayKeystrokes: 50,
        todayDate: '2026-11-20',
        settings: {},
      }),
      'utf8'
    );

    const storeOld = new StateStore(filePathOld, { now: () => fixedNow });
    stores.push(storeOld);
    expect(storeOld.getState().lastActiveDate).toBeNull();
    expect(storeOld.getState().streakDays).toBe(0);
    expect(storeOld.getState().todayKeystrokes).toBe(0);
  });

  it('importStateFromObject validates payloads, sanitizes fields, and persists valid imports', () => {
    const fixedNow = new Date(2026, 10, 25, 12, 0, 0);
    const filePath = makeTempStatePath();
    const store = new StateStore(filePath, { now: () => fixedNow });
    stores.push(store);
    store.recordKeystrokes(10);

    // Invalid payloads throw descriptive errors and do not mutate existing state
    expect(() => store.importStateFromObject(null)).toThrow(/object/i);
    expect(() => store.importStateFromObject([])).toThrow(/object/i);
    expect(() => store.importStateFromObject({ version: 2, activeTree: { species: 'oak' } })).toThrow(
      /version/i
    );
    expect(() => store.importStateFromObject({ version: 1 })).toThrow(/activeTree/i);
    expect(() =>
      store.importStateFromObject({ version: 1, activeTree: { species: 'banana' } })
    ).toThrow(/species/i);
    expect(store.getState().totalKeystrokes).toBe(10);

    // Valid import from yesterday preserves streak and rolls over todayKeystrokes
    const imported = store.importStateFromObject({
      version: 1,
      activeTree: {
        id: 'imported-tree',
        species: 'maple',
        seed: 999,
        keystrokes: 450,
        targetKeystrokes: 1500,
        createdAt: '2026-11-24T10:00:00.000Z',
      },
      forest: [
        {
          id: 'harvested-1',
          species: 'oak',
          seed: 111,
          keystrokes: 1500,
          targetKeystrokes: 1500,
          createdAt: '2026-11-20T10:00:00.000Z',
          harvestedAt: '2026-11-23T10:00:00.000Z',
        },
      ],
      totalKeystrokes: 1950,
      todayKeystrokes: 200,
      todayDate: '2026-11-24',
      streakDays: 4,
      lastActiveDate: '2026-11-24',
      settings: {
        scale: 4,
        alwaysOnTop: false,
        launchAtLogin: true,
      },
    });

    expect(imported.activeTree.species).toBe('maple');
    expect(imported.activeTree.keystrokes).toBe(450);
    expect(imported.forest).toHaveLength(1);
    expect(imported.totalKeystrokes).toBe(1950);
    expect(imported.todayDate).toBe('2026-11-25');
    expect(imported.todayKeystrokes).toBe(0);
    expect(imported.streakDays).toBe(4);
    expect(imported.lastActiveDate).toBe('2026-11-24');
    expect(imported.settings.scale).toBe(4);
    expect(imported.settings.alwaysOnTop).toBe(false);
    expect(imported.settings.launchAtLogin).toBe(true);

    const onDisk = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    expect(onDisk.activeTree.species).toBe('maple');
    expect(onDisk.streakDays).toBe(4);
  });

  it('invokes onSaved callback after flushSync and saveNow without failing on callback errors', () => {
    let current = new Date(2026, 10, 24, 17, 0, 0);
    const filePath = makeTempStatePath();
    const events: Array<{ filePath: string; lastSavedAt: string | null }> = [];

    const store = new StateStore(filePath, {
      now: () => current,
      onSaved: (info) => {
        events.push(info);
      },
    });
    stores.push(store);

    // Constructor flushes initial file
    expect(events).toHaveLength(1);
    expect(events[0].filePath).toBe(filePath);
    expect(events[0].lastSavedAt).toBe(current.toISOString());

    current = new Date(2026, 10, 24, 17, 5, 0);
    store.recordKeystrokes(3);
    store.flushSync();
    expect(events).toHaveLength(2);
    expect(events[1].lastSavedAt).toBe(current.toISOString());

    current = new Date(2026, 10, 24, 17, 10, 0);
    store.saveNow();
    expect(events).toHaveLength(3);
    expect(events[2].lastSavedAt).toBe(current.toISOString());

    // Throwing callback must not break flushSync / saveNow
    const throwingPath = makeTempStatePath();
    const throwingStore = new StateStore(throwingPath, {
      now: () => current,
      onSaved: () => {
        throw new Error('IPC window destroyed');
      },
    });
    stores.push(throwingStore);
    expect(() => throwingStore.saveNow()).not.toThrow();
    expect(fs.existsSync(throwingPath)).toBe(true);
  });
});
