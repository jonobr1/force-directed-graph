import { execFileSync, spawnSync } from 'node:child_process';
import { build } from 'esbuild';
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

it('resolves the WebGPU chunk in downstream builds without eagerly loading it', async () => {
  const { metafile } = await build({
    stdin: {
      contents: "export { ForceDirectedGraph } from '@jonobr1/force-directed-graph';",
      resolveDir: process.cwd(),
    },
    format: 'esm',
    bundle: true,
    splitting: true,
    write: false,
    outdir: 'out',
    metafile: true,
  });
  const outputs = Object.values(metafile.outputs);
  const entry = outputs.find((file) => file.entryPoint === '<stdin>');
  expect(entry.imports.some((item) => item.kind === 'dynamic-import')).toBe(true);
  const gpu = outputs.find((file) => file.entryPoint === 'build/webgpu.mjs');
  expect(gpu).toBeDefined();
  expect(Object.keys(entry.inputs)).not.toContain('build/webgpu.mjs');
  expect(Object.keys(metafile.inputs)).toContain('node_modules/three/build/three.webgpu.js');
});
