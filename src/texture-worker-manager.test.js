import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TextureWorkerManager } from './texture-worker-manager.js';

const ready = (success) => ({ data: { type: 'wasm-ready', success } });
let manager;
let workers;

beforeEach(() => {
  workers = [];
  vi.stubGlobal('Worker', class {
    terminate = vi.fn();
    postMessage = vi.fn();
    constructor() { workers.push(this); }
  });
  manager = new TextureWorkerManager();
});

afterEach(() => {
  manager.dispose();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('texture worker startup', () => {
  it('shares a single worker and startup promise across concurrent callers', async () => {
    const first = manager.init();
    expect(manager.init()).toBe(first);
    expect(workers).toHaveLength(1);
    expect(manager.isReady()).toBe(false);
    workers[0].onmessage(ready(false));
    await expect(first).resolves.toBe(true);
    expect(manager.isWasmAvailable()).toBe(false);
    expect(await manager.init()).toBe(true);
    expect(workers).toHaveLength(1);
    manager.dispose();
    expect(workers[0].terminate).toHaveBeenCalledOnce();
  });

  it('finishes a cancelled startup and ignores late events after a retry', async () => {
    const first = manager.init();
    const { onmessage, onerror } = workers[0];
    manager.dispose();
    await expect(first).resolves.toBe(false);
    const second = manager.init();
    onmessage(ready(true));
    onerror(new Error('stale'));
    expect(manager.isReady()).toBe(false);
    expect(workers[1].terminate).not.toHaveBeenCalled();
    workers[1].onmessage(ready(true));
    await expect(second).resolves.toBe(true);
    expect(manager.isWasmAvailable()).toBe(true);
  });

  it('settles all waiters on startup error and allows a fresh worker', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const pending = Promise.all([manager.init(), manager.init()]);
    workers[0].onerror(new Error('startup failed'));
    await expect(pending).resolves.toEqual([false, false]);
    expect(workers[0].terminate).toHaveBeenCalledOnce();
    const retry = manager.init();
    workers[1].onmessage(ready(true));
    await expect(retry).resolves.toBe(true);
  });
});
