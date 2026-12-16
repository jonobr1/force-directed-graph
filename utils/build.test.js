import { execFileSync, spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

// Three r186's own CommonJS shim requires ESM. Keep testing older runtimes
// whenever the installed peer itself loads with require(ESM) disabled.
const legacy = '--no-experimental-require-module';
const args = process.allowedNodeEnvironmentFlags.has(legacy) &&
  spawnSync(process.execPath, [legacy, '-e', "require('three')"]).status === 0
  ? [legacy] : [];

describe('built CommonJS package entry points', () => {
  for (const entry of ['', '/react', '/r3f']) {
    it(`loads @jonobr1/force-directed-graph${entry} without loading WebGPU or external ESM addons`, () => {
      const output = execFileSync(process.execPath, [...args, '-e', `
        const assert = require('node:assert/strict');
        const entry = require('@jonobr1/force-directed-graph${entry}');
        assert.ok(entry.ForceDirectedGraph);
        for (const name of Object.keys(require.cache)) {
          assert.doesNotMatch(name, /three[\\/]examples|three\\.webgpu|webgpu\\.mjs/);
        }
        console.log('loaded');
      `], { cwd: process.cwd(), encoding: 'utf8' });
      expect(output.trim()).toBe('loaded');
    });
  }
});
