import {
  createElement, forwardRef, useEffect, useImperativeHandle, useRef, useState,
} from 'react';
import { PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createGraphController } from './graph-controller.js';

const EMPTY_OPTIONS = {};
const CAMERA_POSITION = [0, 0, 250];

/** A self-contained Three.js canvas with optional OrbitControls. */
export const ForceDirectedGraph = forwardRef(function ForceDirectedGraph({
  data,
  createRenderer,
  options = EMPTY_OPTIONS,
  paused = false,
  controls = true,
  cameraPosition = CAMERA_POSITION,
  background = '#111827',
  pixelRatio,
  onReady,
  onError,
  className,
  style,
  ...containerProps
}, ref) {
  const container = useRef(null);
  const runtime = useRef(null);
  const callbacks = useRef({ onReady, onError });
  const [graph, setGraph] = useState(null);
  useImperativeHandle(ref, () => graph, [graph]);

  useEffect(() => { callbacks.current = { onReady, onError }; });

  useEffect(() => {
    const host = container.current;
    let renderer;
    let controller;
    let orbit;
    let observer;
    try {
      const parameters = { antialias: true, alpha: true };
      renderer = createRenderer ? createRenderer(parameters) : new WebGLRenderer(parameters);
      const scene = new Scene();
      const camera = new PerspectiveCamera(50, 1, 0.1, 10000);
      orbit = new OrbitControls(camera, renderer.domElement);
      orbit.enableDamping = true;
      controller = createGraphController(renderer, {
        onReady: (value) => callbacks.current.onReady?.(value),
        onError: (error) => callbacks.current.onError?.(error),
      });
      scene.add(controller.graph);
      host.appendChild(renderer.domElement);
      renderer.domElement.style.display = 'block';
      const state = { renderer, scene, camera, orbit, controller, paused: false };
      state.resize = () => {
        const width = Math.max(host.clientWidth, 1);
        const height = Math.max(host.clientHeight, 1);
        renderer.setSize(width, height);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      };
      runtime.current = state;
      if (typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(state.resize);
        observer.observe(host);
      }
      window.addEventListener('resize', state.resize);
      state.resize();
      const animate = (time) => {
        if (!state.paused) controller.graph.update(time);
        if (orbit.enabled) orbit.update();
        renderer.render(scene, camera);
      };
      // WebGPURenderer initializes asynchronously. An unmount (including
      // StrictMode replay) can happen before its animation loop starts.
      if (renderer.isWebGPURenderer && !renderer.hasInitialized()) {
        state.initializing = renderer.init().then(() => {
          if (runtime.current === state) return renderer.setAnimationLoop(animate);
        }).catch((error) => {
          // graph.set reports renderer initialization failures via onError.
          if (runtime.current === state && renderer.hasInitialized()) {
            callbacks.current.onError?.(error);
          }
        });
      } else {
        renderer.setAnimationLoop(animate);
      }
      setGraph(controller.graph);
    } catch (error) {
      setGraph(null);
      callbacks.current.onError?.(error);
    }

    return () => {
      const state = runtime.current;
      runtime.current = null;
      observer?.disconnect();
      if (state) window.removeEventListener('resize', state.resize);
      if (!renderer?.isWebGPURenderer || renderer.hasInitialized()) {
        renderer?.setAnimationLoop(null);
      }
      orbit?.dispose();
      renderer?.domElement.remove();
      // A load may still be using this renderer after React removes the canvas.
      const disposal = controller?.dispose();
      Promise.all([disposal, state?.initializing]).then(() => {
        if (!renderer?.isWebGPURenderer || renderer.hasInitialized()) renderer?.dispose();
      });
    };
  }, [createRenderer]);

  useEffect(() => { runtime.current?.controller.configure(options); }, [createRenderer, options]);
  useEffect(() => { runtime.current?.controller.setData(data); }, [createRenderer, data]);
  useEffect(() => {
    const state = runtime.current;
    if (!state) return;
    state.paused = paused;
    state.orbit.enabled = controls;
    state.renderer.setClearColor(background ?? '#000000', background == null ? 0 : 1);
    state.renderer.setPixelRatio(pixelRatio ?? Math.min(window.devicePixelRatio || 1, 2));
    state.resize();
  }, [createRenderer, paused, controls, background, pixelRatio]);
  useEffect(() => {
    const state = runtime.current;
    if (!state) return;
    state.camera.position.set(...cameraPosition);
    state.camera.lookAt(0, 0, 0);
    state.orbit.update();
  }, [createRenderer, cameraPosition]);

  return createElement('div', {
    ...containerProps,
    ref: container,
    className,
    style: { width: '100%', height: '100%', minHeight: 300, ...style },
  });
});
