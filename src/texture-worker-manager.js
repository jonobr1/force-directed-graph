/**
 * Worker manager for texture processing
 * Handles worker lifecycle, message passing, and fallback logic
 */

import { createInlineWorker } from './inline-worker-factory.js';

class TextureWorkerManager {
  constructor() {
    this.worker = null;
    this.initialization = null;
    this.resolveInit = null;
    this.isWorkerReady = false;
    this.isWasmReady = false;
    this.requestId = 0;
    this.pendingRequests = new Map();
    this.workerSupported = typeof Worker !== 'undefined';
  }

  /**
   * Resolve WASM URL for different environments
   * @returns {string} URL to WASM file
   */
  resolveWasmUrl() {
    // Try different URL resolution strategies
    try {
      // Strategy 1: Use import.meta.url for ES modules
      if (typeof import.meta !== 'undefined' && import.meta.url) {
        return new URL('../build/texture-processor.wasm', import.meta.url).href;
      }
    } catch (e) {
      // Fall through to next strategy
    }
    
    // Strategy 2: Try relative to current page for development
    const devPaths = [
      './build/texture-processor.wasm',
      '../build/texture-processor.wasm',
      './texture-processor.wasm'
    ];
    
    // Return the first path that might work
    // In production, this should be configured by the build system
    return devPaths[0];
  }

  /**
   * Initialize the worker
   * @returns {Promise<boolean>} True if worker initialized successfully
   */
  init() {
    if (!this.workerSupported) return Promise.resolve(false);
    if (this.initialization) return this.initialization;

    let worker;
    try {
      worker = createInlineWorker(this.resolveWasmUrl());
    } catch (error) {
      console.warn('Failed to initialize texture worker:', error);
      return Promise.resolve(false);
    }

    // The inline worker starts loading WASM on creation. Share this startup
    // across overlapping set() calls, including the JavaScript fallback.
    this.worker = worker;
    this.initialization = new Promise((resolve) => { this.resolveInit = resolve; });
    worker.onmessage = ({ data }) => {
      if (this.worker === worker) this.handleWorkerMessage(data);
    };
    worker.onerror = worker.onmessageerror = (error) => {
      if (this.worker !== worker) return;
      console.warn('Texture worker error:', error);
      this.dispose();
    };
    return this.initialization;
  }

  /**
   * Handle messages from worker
   * @param {Object} message - Worker message
   */
  handleWorkerMessage(message) {
    const { type, requestId, success, data, error } = message;
    
    switch (type) {
      case 'wasm-ready':
        this.isWasmReady = success;
        this.isWorkerReady = true;
        this.resolveInit?.(true);
        this.resolveInit = null;
        break;
        
      case 'texture-processed':
        const request = this.pendingRequests.get(requestId);
        if (request) {
          this.pendingRequests.delete(requestId);
          
          if (success) {
            request.resolve(data);
          } else {
            request.reject(new Error(error));
          }
        }
        break;
        
      case 'error':
        console.error('Worker error:', error);
        this.dispose();
        break;
    }
  }

  /**
   * Process texture data using worker
   * @param {Object} data - Processing data
   * @param {Array} data.nodes - Node data
   * @param {Array} data.links - Link data
   * @param {number} data.textureSize - Texture size
   * @param {number} data.frustumSize - Frustum size
   * @param {boolean} data.useWasm - Whether to use WASM
   * @returns {Promise<Object>} Processed texture data
   */
  async processTextures(data) {
    if (!this.isWorkerReady) {
      throw new Error('Worker not ready');
    }
    
    const requestId = ++this.requestId;
    
    return new Promise((resolve, reject) => {
      // Store request for response handling
      this.pendingRequests.set(requestId, { resolve, reject });
      
      // Send processing request
      this.worker.postMessage({
        type: 'process-textures',
        data: {
          ...data,
          requestId,
          useWasm: this.isWasmReady && data.useWasm !== false
        }
      });
      
      // Timeout after 30 seconds
      setTimeout(() => {
        if (this.pendingRequests.has(requestId)) {
          this.pendingRequests.delete(requestId);
          reject(new Error('Texture processing timeout'));
        }
      }, 30000);
    });
  }

  /**
   * Check if worker and WASM are ready
   * @returns {boolean} True if ready
   */
  isReady() {
    return this.isWorkerReady;
  }

  /**
   * Check if WASM is available
   * @returns {boolean} True if WASM is ready
   */
  isWasmAvailable() {
    return this.isWasmReady;
  }

  /**
   * Get performance statistics
   * @returns {Object} Performance info
   */
  getPerformanceInfo() {
    return {
      workerSupported: this.workerSupported,
      workerReady: this.isWorkerReady,
      wasmReady: this.isWasmReady,
      pendingRequests: this.pendingRequests.size
    };
  }

  /**
   * Cleanup worker resources
   */
  dispose() {
    this.resolveInit?.(false);
    this.resolveInit = null;
    this.initialization = null;
    if (this.worker) {
      // Reject all pending requests
      this.pendingRequests.forEach((request) => {
        request.reject(new Error('Worker disposed'));
      });
      this.pendingRequests.clear();
      
      const worker = this.worker;
      this.worker = null;
      worker.onmessage = worker.onerror = worker.onmessageerror = null;
      worker.terminate();
      this.isWorkerReady = false;
      this.isWasmReady = false;
    }
  }
}

export { TextureWorkerManager };