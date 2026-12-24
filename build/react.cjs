var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/react/index.js
var index_exports = {};
__export(index_exports, {
  ForceDirectedGraph: () => ForceDirectedGraph2
});
module.exports = __toCommonJS(index_exports);
var import_react = require("react");
var import_three11 = require("three");

// node_modules/three/examples/jsm/controls/OrbitControls.js
var import_three = require("three");
var _changeEvent = { type: "change" };
var _startEvent = { type: "start" };
var _endEvent = { type: "end" };
var _ray = new import_three.Ray();
var _plane = new import_three.Plane();
var _TILT_LIMIT = Math.cos(70 * import_three.MathUtils.DEG2RAD);
var _v = new import_three.Vector3();
var _twoPI = 2 * Math.PI;
var _STATE = {
  NONE: -1,
  ROTATE: 0,
  DOLLY: 1,
  PAN: 2,
  TOUCH_ROTATE: 3,
  TOUCH_PAN: 4,
  TOUCH_DOLLY_PAN: 5,
  TOUCH_DOLLY_ROTATE: 6
};
var _EPS = 1e-6;
var OrbitControls = class extends import_three.Controls {
  /**
   * Constructs a new controls instance.
   *
   * @param {Object3D} object - The object that is managed by the controls.
   * @param {?HTMLElement} domElement - The HTML element used for event listeners.
   */
  constructor(object, domElement = null) {
    super(object, domElement);
    this.state = _STATE.NONE;
    this.target = new import_three.Vector3();
    this.cursor = new import_three.Vector3();
    this.minDistance = 0;
    this.maxDistance = Infinity;
    this.minZoom = 0;
    this.maxZoom = Infinity;
    this.minTargetRadius = 0;
    this.maxTargetRadius = Infinity;
    this.minPolarAngle = 0;
    this.maxPolarAngle = Math.PI;
    this.minAzimuthAngle = -Infinity;
    this.maxAzimuthAngle = Infinity;
    this.enableDamping = false;
    this.dampingFactor = 0.05;
    this.enableZoom = true;
    this.zoomSpeed = 1;
    this.enableRotate = true;
    this.rotateSpeed = 1;
    this.keyRotateSpeed = 1;
    this.enablePan = true;
    this.panSpeed = 1;
    this.screenSpacePanning = true;
    this.keyPanSpeed = 7;
    this.zoomToCursor = false;
    this.autoRotate = false;
    this.autoRotateSpeed = 2;
    this.keys = { LEFT: "ArrowLeft", UP: "ArrowUp", RIGHT: "ArrowRight", BOTTOM: "ArrowDown" };
    this.mouseButtons = { LEFT: import_three.MOUSE.ROTATE, MIDDLE: import_three.MOUSE.DOLLY, RIGHT: import_three.MOUSE.PAN };
    this.touches = { ONE: import_three.TOUCH.ROTATE, TWO: import_three.TOUCH.DOLLY_PAN };
    this.target0 = this.target.clone();
    this.position0 = this.object.position.clone();
    this.zoom0 = this.object.zoom;
    this._cursorStyle = "auto";
    this._domElementKeyEvents = null;
    this._lastPosition = new import_three.Vector3();
    this._lastQuaternion = new import_three.Quaternion();
    this._lastTargetPosition = new import_three.Vector3();
    this._quat = new import_three.Quaternion().setFromUnitVectors(object.up, new import_three.Vector3(0, 1, 0));
    this._quatInverse = this._quat.clone().invert();
    this._spherical = new import_three.Spherical();
    this._sphericalDelta = new import_three.Spherical();
    this._scale = 1;
    this._panOffset = new import_three.Vector3();
    this._rotateStart = new import_three.Vector2();
    this._rotateEnd = new import_three.Vector2();
    this._rotateDelta = new import_three.Vector2();
    this._panStart = new import_three.Vector2();
    this._panEnd = new import_three.Vector2();
    this._panDelta = new import_three.Vector2();
    this._dollyStart = new import_three.Vector2();
    this._dollyEnd = new import_three.Vector2();
    this._dollyDelta = new import_three.Vector2();
    this._dollyDirection = new import_three.Vector3();
    this._mouse = new import_three.Vector2();
    this._performCursorZoom = false;
    this._pointers = [];
    this._pointerPositions = {};
    this._controlActive = false;
    this._onPointerMove = onPointerMove.bind(this);
    this._onPointerDown = onPointerDown.bind(this);
    this._onPointerUp = onPointerUp.bind(this);
    this._onContextMenu = onContextMenu.bind(this);
    this._onMouseWheel = onMouseWheel.bind(this);
    this._onKeyDown = onKeyDown.bind(this);
    this._onTouchStart = onTouchStart.bind(this);
    this._onTouchMove = onTouchMove.bind(this);
    this._onMouseDown = onMouseDown.bind(this);
    this._onMouseMove = onMouseMove.bind(this);
    this._interceptControlDown = interceptControlDown.bind(this);
    this._interceptControlUp = interceptControlUp.bind(this);
    if (this.domElement !== null) {
      this.connect(this.domElement);
    }
    this.update();
  }
  /**
   * Defines the visual representation of the cursor.
   *
   * @type {('auto'|'grab')}
   * @default 'auto'
   */
  set cursorStyle(type) {
    this._cursorStyle = type;
    if (type === "grab") {
      this.domElement.style.cursor = "grab";
    } else {
      this.domElement.style.cursor = "auto";
    }
  }
  get cursorStyle() {
    return this._cursorStyle;
  }
  connect(element) {
    super.connect(element);
    this.domElement.addEventListener("pointerdown", this._onPointerDown);
    this.domElement.addEventListener("pointercancel", this._onPointerUp);
    this.domElement.addEventListener("contextmenu", this._onContextMenu);
    this.domElement.addEventListener("wheel", this._onMouseWheel, { passive: false });
    const document2 = this.domElement.getRootNode();
    document2.addEventListener("keydown", this._interceptControlDown, { passive: true, capture: true });
    this.domElement.style.touchAction = "none";
  }
  disconnect() {
    this.state = _STATE.NONE;
    this.domElement.removeEventListener("pointerdown", this._onPointerDown);
    this.domElement.ownerDocument.removeEventListener("pointermove", this._onPointerMove);
    this.domElement.ownerDocument.removeEventListener("pointerup", this._onPointerUp);
    this.domElement.removeEventListener("pointercancel", this._onPointerUp);
    this.domElement.removeEventListener("wheel", this._onMouseWheel);
    this.domElement.removeEventListener("contextmenu", this._onContextMenu);
    this.stopListenToKeyEvents();
    const document2 = this.domElement.getRootNode();
    document2.removeEventListener("keydown", this._interceptControlDown, { capture: true });
    document2.removeEventListener("keyup", this._interceptControlUp, { capture: true });
    this._controlActive = false;
    this._pointers.length = 0;
    this._pointerPositions = {};
    this.domElement.style.touchAction = "";
    this.domElement.style.cursor = "auto";
  }
  dispose() {
    this.disconnect();
  }
  /**
   * Get the current vertical rotation, in radians.
   *
   * @return {number} The current vertical rotation, in radians.
   */
  getPolarAngle() {
    return this._spherical.phi;
  }
  /**
   * Get the current horizontal rotation, in radians.
   *
   * @return {number} The current horizontal rotation, in radians.
   */
  getAzimuthalAngle() {
    return this._spherical.theta;
  }
  /**
   * Returns the distance from the camera to the target.
   *
   * @return {number} The distance from the camera to the target.
   */
  getDistance() {
    return this.object.position.distanceTo(this.target);
  }
  /**
   * Adds key event listeners to the given DOM element.
   * `window` is a recommended argument for using this method.
   *
   * @param {HTMLElement} domElement - The DOM element
   */
  listenToKeyEvents(domElement) {
    domElement.addEventListener("keydown", this._onKeyDown);
    this._domElementKeyEvents = domElement;
  }
  /**
   * Removes the key event listener previously defined with `listenToKeyEvents()`.
   */
  stopListenToKeyEvents() {
    if (this._domElementKeyEvents !== null) {
      this._domElementKeyEvents.removeEventListener("keydown", this._onKeyDown);
      this._domElementKeyEvents = null;
    }
  }
  /**
   * Save the current state of the controls. This can later be recovered with `reset()`.
   */
  saveState() {
    this.target0.copy(this.target);
    this.position0.copy(this.object.position);
    this.zoom0 = this.object.zoom;
  }
  /**
   * Reset the controls to their state from either the last time the `saveState()`
   * was called, or the initial state.
   */
  reset() {
    this.target.copy(this.target0);
    this.object.position.copy(this.position0);
    this.object.zoom = this.zoom0;
    this.object.updateProjectionMatrix();
    this.dispatchEvent(_changeEvent);
    this.update();
    this.state = _STATE.NONE;
  }
  /**
   * Programmatically pan the camera.
   *
   * @param {number} deltaX - The horizontal pan amount in pixels.
   * @param {number} deltaY - The vertical pan amount in pixels.
   */
  pan(deltaX, deltaY) {
    this._pan(deltaX, deltaY);
    this.update();
  }
  /**
   * Programmatically dolly in (zoom in for perspective camera).
   *
   * @param {number} dollyScale - The dolly scale factor.
   */
  dollyIn(dollyScale) {
    this._dollyIn(dollyScale);
    this.update();
  }
  /**
   * Programmatically dolly out (zoom out for perspective camera).
   *
   * @param {number} dollyScale - The dolly scale factor.
   */
  dollyOut(dollyScale) {
    this._dollyOut(dollyScale);
    this.update();
  }
  /**
   * Programmatically rotate the camera left (around the vertical axis).
   *
   * @param {number} angle - The rotation angle in radians.
   */
  rotateLeft(angle) {
    this._rotateLeft(angle);
    this.update();
  }
  /**
   * Programmatically rotate the camera up (around the horizontal axis).
   *
   * @param {number} angle - The rotation angle in radians.
   */
  rotateUp(angle) {
    this._rotateUp(angle);
    this.update();
  }
  update(deltaTime = null) {
    const position2 = this.object.position;
    _v.copy(position2).sub(this.target);
    _v.applyQuaternion(this._quat);
    this._spherical.setFromVector3(_v);
    if (this.autoRotate && this.state === _STATE.NONE) {
      this._rotateLeft(this._getAutoRotationAngle(deltaTime));
    }
    if (this.enableDamping) {
      this._spherical.theta += this._sphericalDelta.theta * this.dampingFactor;
      this._spherical.phi += this._sphericalDelta.phi * this.dampingFactor;
    } else {
      this._spherical.theta += this._sphericalDelta.theta;
      this._spherical.phi += this._sphericalDelta.phi;
    }
    let min = this.minAzimuthAngle;
    let max = this.maxAzimuthAngle;
    if (isFinite(min) && isFinite(max)) {
      if (min < -Math.PI) min += _twoPI;
      else if (min > Math.PI) min -= _twoPI;
      if (max < -Math.PI) max += _twoPI;
      else if (max > Math.PI) max -= _twoPI;
      if (min <= max) {
        this._spherical.theta = Math.max(min, Math.min(max, this._spherical.theta));
      } else {
        this._spherical.theta = this._spherical.theta > (min + max) / 2 ? Math.max(min, this._spherical.theta) : Math.min(max, this._spherical.theta);
      }
    }
    this._spherical.phi = Math.max(this.minPolarAngle, Math.min(this.maxPolarAngle, this._spherical.phi));
    this._spherical.makeSafe();
    if (this.enableDamping === true) {
      this.target.addScaledVector(this._panOffset, this.dampingFactor);
    } else {
      this.target.add(this._panOffset);
    }
    this.target.sub(this.cursor);
    this.target.clampLength(this.minTargetRadius, this.maxTargetRadius);
    this.target.add(this.cursor);
    let zoomChanged = false;
    if (this.zoomToCursor && this._performCursorZoom || this.object.isOrthographicCamera) {
      this._spherical.radius = this._clampDistance(this._spherical.radius);
    } else {
      const prevRadius = this._spherical.radius;
      this._spherical.radius = this._clampDistance(this._spherical.radius * this._scale);
      zoomChanged = prevRadius != this._spherical.radius;
    }
    _v.setFromSpherical(this._spherical);
    _v.applyQuaternion(this._quatInverse);
    position2.copy(this.target).add(_v);
    this.object.lookAt(this.target);
    if (this.enableDamping === true) {
      this._sphericalDelta.theta *= 1 - this.dampingFactor;
      this._sphericalDelta.phi *= 1 - this.dampingFactor;
      this._panOffset.multiplyScalar(1 - this.dampingFactor);
    } else {
      this._sphericalDelta.set(0, 0, 0);
      this._panOffset.set(0, 0, 0);
    }
    if (this.zoomToCursor && this._performCursorZoom) {
      let newRadius = null;
      if (this.object.isPerspectiveCamera) {
        const prevRadius = _v.length();
        newRadius = this._clampDistance(prevRadius * this._scale);
        const radiusDelta = prevRadius - newRadius;
        this.object.position.addScaledVector(this._dollyDirection, radiusDelta);
        this.object.updateMatrixWorld();
        zoomChanged = !!radiusDelta;
      } else if (this.object.isOrthographicCamera) {
        const mouseBefore = new import_three.Vector3(this._mouse.x, this._mouse.y, 0);
        mouseBefore.unproject(this.object);
        const prevZoom = this.object.zoom;
        this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale));
        this.object.updateProjectionMatrix();
        zoomChanged = prevZoom !== this.object.zoom;
        const mouseAfter = new import_three.Vector3(this._mouse.x, this._mouse.y, 0);
        mouseAfter.unproject(this.object);
        this.object.position.sub(mouseAfter).add(mouseBefore);
        this.object.updateMatrixWorld();
        newRadius = _v.length();
      } else {
        console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled.");
        this.zoomToCursor = false;
      }
      if (newRadius !== null) {
        if (this.screenSpacePanning) {
          this.target.set(0, 0, -1).transformDirection(this.object.matrix).multiplyScalar(newRadius).add(this.object.position);
        } else {
          _ray.origin.copy(this.object.position);
          _ray.direction.set(0, 0, -1).transformDirection(this.object.matrix);
          if (Math.abs(this.object.up.dot(_ray.direction)) < _TILT_LIMIT) {
            this.object.lookAt(this.target);
          } else {
            _plane.setFromNormalAndCoplanarPoint(this.object.up, this.target);
            _ray.intersectPlane(_plane, this.target);
          }
        }
      }
    } else if (this.object.isOrthographicCamera) {
      const prevZoom = this.object.zoom;
      this.object.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.object.zoom / this._scale));
      if (prevZoom !== this.object.zoom) {
        this.object.updateProjectionMatrix();
        zoomChanged = true;
      }
    }
    this._scale = 1;
    this._performCursorZoom = false;
    if (zoomChanged || this._lastPosition.distanceToSquared(this.object.position) > _EPS || 8 * (1 - this._lastQuaternion.dot(this.object.quaternion)) > _EPS || this._lastTargetPosition.distanceToSquared(this.target) > _EPS) {
      this.dispatchEvent(_changeEvent);
      this._lastPosition.copy(this.object.position);
      this._lastQuaternion.copy(this.object.quaternion);
      this._lastTargetPosition.copy(this.target);
      return true;
    }
    return false;
  }
  _getAutoRotationAngle(deltaTime) {
    if (deltaTime !== null) {
      return _twoPI / 60 * this.autoRotateSpeed * deltaTime;
    } else {
      return _twoPI / 60 / 60 * this.autoRotateSpeed;
    }
  }
  _getZoomScale(delta) {
    const normalizedDelta = Math.abs(delta * 0.01);
    return Math.pow(0.95, this.zoomSpeed * normalizedDelta);
  }
  _rotateLeft(angle) {
    this._sphericalDelta.theta -= angle;
  }
  _rotateUp(angle) {
    this._sphericalDelta.phi -= angle;
  }
  _panLeft(distance, objectMatrix) {
    _v.setFromMatrixColumn(objectMatrix, 0);
    _v.multiplyScalar(-distance);
    this._panOffset.add(_v);
  }
  _panUp(distance, objectMatrix) {
    if (this.screenSpacePanning === true) {
      _v.setFromMatrixColumn(objectMatrix, 1);
    } else {
      _v.setFromMatrixColumn(objectMatrix, 0);
      _v.crossVectors(this.object.up, _v);
    }
    _v.multiplyScalar(distance);
    this._panOffset.add(_v);
  }
  // deltaX and deltaY are in pixels; right and down are positive
  _pan(deltaX, deltaY) {
    const element = this.domElement;
    if (this.object.isPerspectiveCamera) {
      const position2 = this.object.position;
      _v.copy(position2).sub(this.target);
      let targetDistance = _v.length();
      targetDistance *= Math.tan(this.object.fov / 2 * Math.PI / 180);
      this._panLeft(2 * deltaX * targetDistance / element.clientHeight, this.object.matrix);
      this._panUp(2 * deltaY * targetDistance / element.clientHeight, this.object.matrix);
    } else if (this.object.isOrthographicCamera) {
      this._panLeft(deltaX * (this.object.right - this.object.left) / this.object.zoom / element.clientWidth, this.object.matrix);
      this._panUp(deltaY * (this.object.top - this.object.bottom) / this.object.zoom / element.clientHeight, this.object.matrix);
    } else {
      console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled.");
      this.enablePan = false;
    }
  }
  _dollyOut(dollyScale) {
    if (this.object.isPerspectiveCamera || this.object.isOrthographicCamera) {
      this._scale /= dollyScale;
    } else {
      console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled.");
      this.enableZoom = false;
    }
  }
  _dollyIn(dollyScale) {
    if (this.object.isPerspectiveCamera || this.object.isOrthographicCamera) {
      this._scale *= dollyScale;
    } else {
      console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled.");
      this.enableZoom = false;
    }
  }
  _updateZoomParameters(x, y) {
    if (!this.zoomToCursor) {
      return;
    }
    this._performCursorZoom = true;
    const rect = this.domElement.getBoundingClientRect();
    const dx = x - rect.left;
    const dy = y - rect.top;
    const w = rect.width;
    const h = rect.height;
    this._mouse.x = dx / w * 2 - 1;
    this._mouse.y = -(dy / h) * 2 + 1;
    this._dollyDirection.set(this._mouse.x, this._mouse.y, 1).unproject(this.object).sub(this.object.position).normalize();
  }
  _clampDistance(dist) {
    return Math.max(this.minDistance, Math.min(this.maxDistance, dist));
  }
  //
  // event callbacks - update the object state
  //
  _handleMouseDownRotate(event) {
    this._rotateStart.set(event.clientX, event.clientY);
  }
  _handleMouseDownDolly(event) {
    this._updateZoomParameters(event.clientX, event.clientX);
    this._dollyStart.set(event.clientX, event.clientY);
  }
  _handleMouseDownPan(event) {
    this._panStart.set(event.clientX, event.clientY);
  }
  _handleMouseMoveRotate(event) {
    this._rotateEnd.set(event.clientX, event.clientY);
    this._rotateDelta.subVectors(this._rotateEnd, this._rotateStart).multiplyScalar(this.rotateSpeed);
    const element = this.domElement;
    this._rotateLeft(_twoPI * this._rotateDelta.x / element.clientHeight);
    this._rotateUp(_twoPI * this._rotateDelta.y / element.clientHeight);
    this._rotateStart.copy(this._rotateEnd);
    this.update();
  }
  _handleMouseMoveDolly(event) {
    this._dollyEnd.set(event.clientX, event.clientY);
    this._dollyDelta.subVectors(this._dollyEnd, this._dollyStart);
    if (this._dollyDelta.y > 0) {
      this._dollyOut(this._getZoomScale(this._dollyDelta.y));
    } else if (this._dollyDelta.y < 0) {
      this._dollyIn(this._getZoomScale(this._dollyDelta.y));
    }
    this._dollyStart.copy(this._dollyEnd);
    this.update();
  }
  _handleMouseMovePan(event) {
    this._panEnd.set(event.clientX, event.clientY);
    this._panDelta.subVectors(this._panEnd, this._panStart).multiplyScalar(this.panSpeed);
    this._pan(this._panDelta.x, this._panDelta.y);
    this._panStart.copy(this._panEnd);
    this.update();
  }
  _handleMouseWheel(event) {
    this._updateZoomParameters(event.clientX, event.clientY);
    if (event.deltaY < 0) {
      this._dollyIn(this._getZoomScale(event.deltaY));
    } else if (event.deltaY > 0) {
      this._dollyOut(this._getZoomScale(event.deltaY));
    }
    this.update();
  }
  _handleKeyDown(event) {
    let needsUpdate = false;
    switch (event.code) {
      case this.keys.UP:
        if (event.ctrlKey || event.metaKey || event.shiftKey) {
          if (this.enableRotate) {
            this._rotateUp(_twoPI * this.keyRotateSpeed / this.domElement.clientHeight);
          }
        } else {
          if (this.enablePan) {
            this._pan(0, this.keyPanSpeed);
          }
        }
        needsUpdate = true;
        break;
      case this.keys.BOTTOM:
        if (event.ctrlKey || event.metaKey || event.shiftKey) {
          if (this.enableRotate) {
            this._rotateUp(-_twoPI * this.keyRotateSpeed / this.domElement.clientHeight);
          }
        } else {
          if (this.enablePan) {
            this._pan(0, -this.keyPanSpeed);
          }
        }
        needsUpdate = true;
        break;
      case this.keys.LEFT:
        if (event.ctrlKey || event.metaKey || event.shiftKey) {
          if (this.enableRotate) {
            this._rotateLeft(_twoPI * this.keyRotateSpeed / this.domElement.clientHeight);
          }
        } else {
          if (this.enablePan) {
            this._pan(this.keyPanSpeed, 0);
          }
        }
        needsUpdate = true;
        break;
      case this.keys.RIGHT:
        if (event.ctrlKey || event.metaKey || event.shiftKey) {
          if (this.enableRotate) {
            this._rotateLeft(-_twoPI * this.keyRotateSpeed / this.domElement.clientHeight);
          }
        } else {
          if (this.enablePan) {
            this._pan(-this.keyPanSpeed, 0);
          }
        }
        needsUpdate = true;
        break;
    }
    if (needsUpdate) {
      event.preventDefault();
      this.update();
    }
  }
  _handleTouchStartRotate(event) {
    if (this._pointers.length === 1) {
      this._rotateStart.set(event.pageX, event.pageY);
    } else {
      const position2 = this._getSecondPointerPosition(event);
      const x = 0.5 * (event.pageX + position2.x);
      const y = 0.5 * (event.pageY + position2.y);
      this._rotateStart.set(x, y);
    }
  }
  _handleTouchStartPan(event) {
    if (this._pointers.length === 1) {
      this._panStart.set(event.pageX, event.pageY);
    } else {
      const position2 = this._getSecondPointerPosition(event);
      const x = 0.5 * (event.pageX + position2.x);
      const y = 0.5 * (event.pageY + position2.y);
      this._panStart.set(x, y);
    }
  }
  _handleTouchStartDolly(event) {
    const position2 = this._getSecondPointerPosition(event);
    const dx = event.pageX - position2.x;
    const dy = event.pageY - position2.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    this._dollyStart.set(0, distance);
  }
  _handleTouchStartDollyPan(event) {
    if (this.enableZoom) this._handleTouchStartDolly(event);
    if (this.enablePan) this._handleTouchStartPan(event);
  }
  _handleTouchStartDollyRotate(event) {
    if (this.enableZoom) this._handleTouchStartDolly(event);
    if (this.enableRotate) this._handleTouchStartRotate(event);
  }
  _handleTouchMoveRotate(event) {
    if (this._pointers.length == 1) {
      this._rotateEnd.set(event.pageX, event.pageY);
    } else {
      const position2 = this._getSecondPointerPosition(event);
      const x = 0.5 * (event.pageX + position2.x);
      const y = 0.5 * (event.pageY + position2.y);
      this._rotateEnd.set(x, y);
    }
    this._rotateDelta.subVectors(this._rotateEnd, this._rotateStart).multiplyScalar(this.rotateSpeed);
    const element = this.domElement;
    this._rotateLeft(_twoPI * this._rotateDelta.x / element.clientHeight);
    this._rotateUp(_twoPI * this._rotateDelta.y / element.clientHeight);
    this._rotateStart.copy(this._rotateEnd);
  }
  _handleTouchMovePan(event) {
    if (this._pointers.length === 1) {
      this._panEnd.set(event.pageX, event.pageY);
    } else {
      const position2 = this._getSecondPointerPosition(event);
      const x = 0.5 * (event.pageX + position2.x);
      const y = 0.5 * (event.pageY + position2.y);
      this._panEnd.set(x, y);
    }
    this._panDelta.subVectors(this._panEnd, this._panStart).multiplyScalar(this.panSpeed);
    this._pan(this._panDelta.x, this._panDelta.y);
    this._panStart.copy(this._panEnd);
  }
  _handleTouchMoveDolly(event) {
    const position2 = this._getSecondPointerPosition(event);
    const dx = event.pageX - position2.x;
    const dy = event.pageY - position2.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    this._dollyEnd.set(0, distance);
    this._dollyDelta.set(0, Math.pow(this._dollyEnd.y / this._dollyStart.y, this.zoomSpeed));
    this._dollyOut(this._dollyDelta.y);
    this._dollyStart.copy(this._dollyEnd);
    const centerX = (event.pageX + position2.x) * 0.5;
    const centerY = (event.pageY + position2.y) * 0.5;
    this._updateZoomParameters(centerX, centerY);
  }
  _handleTouchMoveDollyPan(event) {
    if (this.enableZoom) this._handleTouchMoveDolly(event);
    if (this.enablePan) this._handleTouchMovePan(event);
  }
  _handleTouchMoveDollyRotate(event) {
    if (this.enableZoom) this._handleTouchMoveDolly(event);
    if (this.enableRotate) this._handleTouchMoveRotate(event);
  }
  // pointers
  _addPointer(event) {
    this._pointers.push(event.pointerId);
  }
  _removePointer(event) {
    delete this._pointerPositions[event.pointerId];
    for (let i = 0; i < this._pointers.length; i++) {
      if (this._pointers[i] == event.pointerId) {
        this._pointers.splice(i, 1);
        return;
      }
    }
  }
  _isTrackingPointer(event) {
    for (let i = 0; i < this._pointers.length; i++) {
      if (this._pointers[i] == event.pointerId) return true;
    }
    return false;
  }
  _trackPointer(event) {
    let position2 = this._pointerPositions[event.pointerId];
    if (position2 === void 0) {
      position2 = new import_three.Vector2();
      this._pointerPositions[event.pointerId] = position2;
    }
    position2.set(event.pageX, event.pageY);
  }
  _getSecondPointerPosition(event) {
    const pointerId = event.pointerId === this._pointers[0] ? this._pointers[1] : this._pointers[0];
    return this._pointerPositions[pointerId];
  }
  //
  _customWheelEvent(event) {
    const mode = event.deltaMode;
    const newEvent = {
      clientX: event.clientX,
      clientY: event.clientY,
      deltaY: event.deltaY
    };
    switch (mode) {
      case 1:
        newEvent.deltaY *= 16;
        break;
      case 2:
        newEvent.deltaY *= 100;
        break;
    }
    if (event.ctrlKey && !this._controlActive) {
      newEvent.deltaY *= 10;
    }
    return newEvent;
  }
};
function onPointerDown(event) {
  if (this.enabled === false) return;
  if (this._pointers.length === 0) {
    this.domElement.setPointerCapture(event.pointerId);
    this.domElement.ownerDocument.addEventListener("pointermove", this._onPointerMove);
    this.domElement.ownerDocument.addEventListener("pointerup", this._onPointerUp);
  }
  if (this._isTrackingPointer(event)) return;
  this._addPointer(event);
  if (event.pointerType === "touch") {
    this._onTouchStart(event);
  } else {
    this._onMouseDown(event);
  }
  if (this._cursorStyle === "grab") {
    this.domElement.style.cursor = "grabbing";
  }
}
function onPointerMove(event) {
  if (this.enabled === false) return;
  if (event.pointerType === "touch") {
    this._onTouchMove(event);
  } else {
    this._onMouseMove(event);
  }
}
function onPointerUp(event) {
  this._removePointer(event);
  switch (this._pointers.length) {
    case 0:
      this.domElement.releasePointerCapture(event.pointerId);
      this.domElement.ownerDocument.removeEventListener("pointermove", this._onPointerMove);
      this.domElement.ownerDocument.removeEventListener("pointerup", this._onPointerUp);
      this.dispatchEvent(_endEvent);
      this.state = _STATE.NONE;
      if (this._cursorStyle === "grab") {
        this.domElement.style.cursor = "grab";
      }
      break;
    case 1:
      const pointerId = this._pointers[0];
      const position2 = this._pointerPositions[pointerId];
      this._onTouchStart({ pointerId, pageX: position2.x, pageY: position2.y });
      break;
  }
}
function onMouseDown(event) {
  let mouseAction;
  switch (event.button) {
    case 0:
      mouseAction = this.mouseButtons.LEFT;
      break;
    case 1:
      mouseAction = this.mouseButtons.MIDDLE;
      break;
    case 2:
      mouseAction = this.mouseButtons.RIGHT;
      break;
    default:
      mouseAction = -1;
  }
  switch (mouseAction) {
    case import_three.MOUSE.DOLLY:
      if (this.enableZoom === false) return;
      this._handleMouseDownDolly(event);
      this.state = _STATE.DOLLY;
      break;
    case import_three.MOUSE.ROTATE:
      if (event.ctrlKey || event.metaKey || event.shiftKey) {
        if (this.enablePan === false) return;
        this._handleMouseDownPan(event);
        this.state = _STATE.PAN;
      } else {
        if (this.enableRotate === false) return;
        this._handleMouseDownRotate(event);
        this.state = _STATE.ROTATE;
      }
      break;
    case import_three.MOUSE.PAN:
      if (event.ctrlKey || event.metaKey || event.shiftKey) {
        if (this.enableRotate === false) return;
        this._handleMouseDownRotate(event);
        this.state = _STATE.ROTATE;
      } else {
        if (this.enablePan === false) return;
        this._handleMouseDownPan(event);
        this.state = _STATE.PAN;
      }
      break;
    default:
      this.state = _STATE.NONE;
  }
  if (this.state !== _STATE.NONE) {
    this.dispatchEvent(_startEvent);
  }
}
function onMouseMove(event) {
  switch (this.state) {
    case _STATE.ROTATE:
      if (this.enableRotate === false) return;
      this._handleMouseMoveRotate(event);
      break;
    case _STATE.DOLLY:
      if (this.enableZoom === false) return;
      this._handleMouseMoveDolly(event);
      break;
    case _STATE.PAN:
      if (this.enablePan === false) return;
      this._handleMouseMovePan(event);
      break;
  }
}
function onMouseWheel(event) {
  if (this.enabled === false || this.enableZoom === false || this.state !== _STATE.NONE) return;
  event.preventDefault();
  this.dispatchEvent(_startEvent);
  this._handleMouseWheel(this._customWheelEvent(event));
  this.dispatchEvent(_endEvent);
}
function onKeyDown(event) {
  if (this.enabled === false) return;
  this._handleKeyDown(event);
}
function onTouchStart(event) {
  this._trackPointer(event);
  switch (this._pointers.length) {
    case 1:
      switch (this.touches.ONE) {
        case import_three.TOUCH.ROTATE:
          if (this.enableRotate === false) return;
          this._handleTouchStartRotate(event);
          this.state = _STATE.TOUCH_ROTATE;
          break;
        case import_three.TOUCH.PAN:
          if (this.enablePan === false) return;
          this._handleTouchStartPan(event);
          this.state = _STATE.TOUCH_PAN;
          break;
        default:
          this.state = _STATE.NONE;
      }
      break;
    case 2:
      switch (this.touches.TWO) {
        case import_three.TOUCH.DOLLY_PAN:
          if (this.enableZoom === false && this.enablePan === false) return;
          this._handleTouchStartDollyPan(event);
          this.state = _STATE.TOUCH_DOLLY_PAN;
          break;
        case import_three.TOUCH.DOLLY_ROTATE:
          if (this.enableZoom === false && this.enableRotate === false) return;
          this._handleTouchStartDollyRotate(event);
          this.state = _STATE.TOUCH_DOLLY_ROTATE;
          break;
        default:
          this.state = _STATE.NONE;
      }
      break;
    default:
      this.state = _STATE.NONE;
  }
  if (this.state !== _STATE.NONE) {
    this.dispatchEvent(_startEvent);
  }
}
function onTouchMove(event) {
  this._trackPointer(event);
  switch (this.state) {
    case _STATE.TOUCH_ROTATE:
      if (this.enableRotate === false) return;
      this._handleTouchMoveRotate(event);
      this.update();
      break;
    case _STATE.TOUCH_PAN:
      if (this.enablePan === false) return;
      this._handleTouchMovePan(event);
      this.update();
      break;
    case _STATE.TOUCH_DOLLY_PAN:
      if (this.enableZoom === false && this.enablePan === false) return;
      this._handleTouchMoveDollyPan(event);
      this.update();
      break;
    case _STATE.TOUCH_DOLLY_ROTATE:
      if (this.enableZoom === false && this.enableRotate === false) return;
      this._handleTouchMoveDollyRotate(event);
      this.update();
      break;
    default:
      this.state = _STATE.NONE;
  }
}
function onContextMenu(event) {
  if (this.enabled === false) return;
  event.preventDefault();
}
function interceptControlDown(event) {
  if (event.key === "Control") {
    this._controlActive = true;
    const document2 = this.domElement.getRootNode();
    document2.addEventListener("keyup", this._interceptControlUp, { passive: true, capture: true });
  }
}
function interceptControlUp(event) {
  if (event.key === "Control") {
    this._controlActive = false;
    const document2 = this.domElement.getRootNode();
    document2.removeEventListener("keyup", this._interceptControlUp, { passive: true, capture: true });
  }
}

// src/index.js
var import_three9 = require("three");

// node_modules/three/examples/jsm/misc/GPUComputationRenderer.js
var import_three3 = require("three");

// node_modules/three/examples/jsm/postprocessing/Pass.js
var import_three2 = require("three");
var _camera = new import_three2.OrthographicCamera(-1, 1, 1, -1, 0, 1);
var FullscreenTriangleGeometry = class extends import_three2.BufferGeometry {
  constructor() {
    super();
    this.setAttribute("position", new import_three2.Float32BufferAttribute([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3));
    this.setAttribute("uv", new import_three2.Float32BufferAttribute([0, 2, 0, 0, 2, 0], 2));
  }
};
var _geometry = new FullscreenTriangleGeometry();
var FullScreenQuad = class {
  /**
   * Constructs a new full screen quad.
   *
   * @param {?Material} material - The material to render te full screen quad with.
   */
  constructor(material) {
    this._mesh = new import_three2.Mesh(_geometry, material);
  }
  /**
   * Frees the GPU-related resources allocated by this instance. Call this
   * method whenever the instance is no longer used in your app.
   */
  dispose() {
    this._mesh.geometry.dispose();
  }
  /**
   * Renders the full screen quad.
   *
   * @param {WebGLRenderer} renderer - The renderer.
   */
  render(renderer) {
    renderer.render(this._mesh, _camera);
  }
  /**
   * The quad's material.
   *
   * @type {?Material}
   */
  get material() {
    return this._mesh.material;
  }
  set material(value) {
    this._mesh.material = value;
  }
};

// node_modules/three/examples/jsm/misc/GPUComputationRenderer.js
var GPUComputationRenderer = class {
  /**
   * Constructs a new GPU computation renderer.
   *
   * @param {number} sizeX - Computation problem size is always 2d: sizeX * sizeY elements.
  	 * @param {number} sizeY - Computation problem size is always 2d: sizeX * sizeY elements.
  	 * @param {WebGLRenderer} renderer - The renderer.
   */
  constructor(sizeX, sizeY, renderer) {
    this.variables = [];
    this.currentTextureIndex = 0;
    let dataType = import_three3.FloatType;
    const passThruUniforms = {
      passThruTexture: { value: null }
    };
    const passThruShader = createShaderMaterial(getPassThroughFragmentShader(), passThruUniforms);
    const quad = new FullScreenQuad(passThruShader);
    this.setDataType = function(type) {
      dataType = type;
      return this;
    };
    this.addVariable = function(variableName, computeFragmentShader, initialValueTexture) {
      const material = this.createShaderMaterial(computeFragmentShader);
      const variable = {
        name: variableName,
        initialValueTexture,
        material,
        dependencies: null,
        renderTargets: [],
        wrapS: null,
        wrapT: null,
        minFilter: import_three3.NearestFilter,
        magFilter: import_three3.NearestFilter
      };
      this.variables.push(variable);
      return variable;
    };
    this.setVariableDependencies = function(variable, dependencies) {
      variable.dependencies = dependencies;
    };
    this.init = function() {
      if (renderer.capabilities.maxVertexTextures === 0) {
        return "No support for vertex shader textures.";
      }
      for (let i = 0; i < this.variables.length; i++) {
        const variable = this.variables[i];
        variable.renderTargets[0] = this.createRenderTarget(sizeX, sizeY, variable.wrapS, variable.wrapT, variable.minFilter, variable.magFilter);
        variable.renderTargets[1] = this.createRenderTarget(sizeX, sizeY, variable.wrapS, variable.wrapT, variable.minFilter, variable.magFilter);
        this.renderTexture(variable.initialValueTexture, variable.renderTargets[0]);
        this.renderTexture(variable.initialValueTexture, variable.renderTargets[1]);
        const material = variable.material;
        const uniforms = material.uniforms;
        if (variable.dependencies !== null) {
          for (let d = 0; d < variable.dependencies.length; d++) {
            const depVar = variable.dependencies[d];
            if (depVar.name !== variable.name) {
              let found = false;
              for (let j = 0; j < this.variables.length; j++) {
                if (depVar.name === this.variables[j].name) {
                  found = true;
                  break;
                }
              }
              if (!found) {
                return "Variable dependency not found. Variable=" + variable.name + ", dependency=" + depVar.name;
              }
            }
            uniforms[depVar.name] = { value: null };
            material.fragmentShader = "\nuniform sampler2D " + depVar.name + ";\n" + material.fragmentShader;
          }
        }
      }
      this.currentTextureIndex = 0;
      return null;
    };
    this.compute = function() {
      const currentTextureIndex = this.currentTextureIndex;
      const nextTextureIndex = this.currentTextureIndex === 0 ? 1 : 0;
      for (let i = 0, il = this.variables.length; i < il; i++) {
        const variable = this.variables[i];
        if (variable.dependencies !== null) {
          const uniforms = variable.material.uniforms;
          for (let d = 0, dl = variable.dependencies.length; d < dl; d++) {
            const depVar = variable.dependencies[d];
            uniforms[depVar.name].value = depVar.renderTargets[currentTextureIndex].texture;
          }
        }
        this.doRenderTarget(variable.material, variable.renderTargets[nextTextureIndex]);
      }
      this.currentTextureIndex = nextTextureIndex;
    };
    this.getCurrentRenderTarget = function(variable) {
      return variable.renderTargets[this.currentTextureIndex];
    };
    this.getAlternateRenderTarget = function(variable) {
      return variable.renderTargets[this.currentTextureIndex === 0 ? 1 : 0];
    };
    this.dispose = function() {
      quad.dispose();
      const variables = this.variables;
      for (let i = 0; i < variables.length; i++) {
        const variable = variables[i];
        if (variable.initialValueTexture) variable.initialValueTexture.dispose();
        const renderTargets = variable.renderTargets;
        for (let j = 0; j < renderTargets.length; j++) {
          const renderTarget = renderTargets[j];
          renderTarget.dispose();
        }
        variable.material.dispose();
      }
    };
    function addResolutionDefine(materialShader) {
      materialShader.defines.resolution = "vec2( " + sizeX.toFixed(1) + ", " + sizeY.toFixed(1) + " )";
    }
    this.addResolutionDefine = addResolutionDefine;
    function createShaderMaterial(computeFragmentShader, uniforms) {
      uniforms = uniforms || {};
      const material = new import_three3.ShaderMaterial({
        name: "GPUComputationShader",
        uniforms,
        vertexShader: getPassThroughVertexShader(),
        fragmentShader: computeFragmentShader
      });
      addResolutionDefine(material);
      return material;
    }
    this.createShaderMaterial = createShaderMaterial;
    this.createRenderTarget = function(sizeXTexture, sizeYTexture, wrapS, wrapT, minFilter, magFilter) {
      sizeXTexture = sizeXTexture || sizeX;
      sizeYTexture = sizeYTexture || sizeY;
      wrapS = wrapS || import_three3.ClampToEdgeWrapping;
      wrapT = wrapT || import_three3.ClampToEdgeWrapping;
      minFilter = minFilter || import_three3.NearestFilter;
      magFilter = magFilter || import_three3.NearestFilter;
      const renderTarget = new import_three3.WebGLRenderTarget(sizeXTexture, sizeYTexture, {
        wrapS,
        wrapT,
        minFilter,
        magFilter,
        format: import_three3.RGBAFormat,
        type: dataType,
        depthBuffer: false
      });
      return renderTarget;
    };
    this.createTexture = function() {
      const data = new Float32Array(sizeX * sizeY * 4);
      const texture = new import_three3.DataTexture(data, sizeX, sizeY, import_three3.RGBAFormat, import_three3.FloatType);
      texture.needsUpdate = true;
      return texture;
    };
    this.renderTexture = function(input, output) {
      passThruUniforms.passThruTexture.value = input;
      this.doRenderTarget(passThruShader, output);
      passThruUniforms.passThruTexture.value = null;
    };
    this.doRenderTarget = function(material, output) {
      const currentRenderTarget = renderer.getRenderTarget();
      const currentXrEnabled = renderer.xr.enabled;
      const currentShadowAutoUpdate = renderer.shadowMap.autoUpdate;
      renderer.xr.enabled = false;
      renderer.shadowMap.autoUpdate = false;
      quad.material = material;
      renderer.setRenderTarget(output);
      quad.render(renderer);
      quad.material = passThruShader;
      renderer.xr.enabled = currentXrEnabled;
      renderer.shadowMap.autoUpdate = currentShadowAutoUpdate;
      renderer.setRenderTarget(currentRenderTarget);
    };
    function getPassThroughVertexShader() {
      return "void main()	{\n\n	gl_Position = vec4( position, 1.0 );\n\n}\n";
    }
    function getPassThroughFragmentShader() {
      return "uniform sampler2D passThruTexture;\n\nvoid main() {\n\n	vec2 uv = gl_FragCoord.xy / resolution.xy;\n\n	gl_FragColor = texture2D( passThruTexture, uv );\n\n}\n";
    }
  }
};

// src/math.js
var pot = [2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048, 4096];
function getPotSize(number) {
  const side = Math.floor(Math.sqrt(number)) + 1;
  for (let i = 0; i < pot.length; i++) {
    if (pot[i] >= side) {
      return pot[i];
    }
  }
  console.error(
    "ForceDirectedGraph: Texture size is too big.",
    "Consider reducing the size of your data."
  );
}
function clamp(x, min, max) {
  return Math.min(Math.max(x, min), max);
}
var maxFrames = 1e3;
function each(list, func, step, max) {
  if (typeof step !== "number") {
    step = 1;
  }
  if (typeof max !== "number") {
    max = maxFrames;
  }
  return new Promise((resolve) => {
    exec(0);
    function exec(start) {
      const limit = Math.min(start + maxFrames, list.length);
      let i = start;
      while (i < limit) {
        func(list[i], i);
        i += step;
      }
      if (limit < list.length) {
        requestAnimationFrame(() => exec(i));
      } else {
        resolve();
      }
    }
  });
}
function rgbToIndex({ r, g, b }) {
  return r + g * 255 + b * Math.pow(255, 2);
}

// src/shaders/positions.js
var positions = `
  uniform float is2D;
  uniform float timeStep;

  void main() {

    vec2 uv = gl_FragCoord.xy / resolution.xy;
    vec4 texel = texture2D( texturePositions, uv );
    vec3 position = texel.xyz;
    vec3 velocity = texture2D( textureVelocities, uv ).xyz;
    float isStatic = texel.w;

    vec3 result = position + velocity * timeStep * ( 1.0 - isStatic );

    gl_FragColor = vec4( result.xyz, isStatic );

  }
`;

// src/shaders/partials.js
var circle = `
float circle( vec2 uv, vec2 pos, float rad, float isSmooth ) {

  float limit = 0.02;
  float limit2 = limit * 2.0;
  float d = length( pos - uv ) - ( rad - limit );
  float t = clamp( d, 0.0, 1.0 );

  float viewRange = smoothstep( 0.0, frustumSize * 0.001, abs( vDistance ) );
  float taper = limit2 * viewRange + limit;
  taper = mix( taper, limit2, sizeAttenuation );

  float a = step( 0.5, 1.0 - t );
  float aa = smoothstep( 0.5 - taper, 0.5 + taper, 1.0 - t );;

  return mix( a, aa, isSmooth );

}
`;
var getPosition = `
  vec3 getPosition( vec2 uv ) {
    return texture2D( texturePositions, uv ).xyz;
  }
`;
var getVelocity = `
  vec3 getVelocity( vec2 uv ) {
    return texture2D( textureVelocities, uv ).xyz;
  }
`;
var getIndex = `
  int getIndex( vec2 uv ) {
    int s = int( size );
    int col = int( uv.x * size );
    int row = int( uv.y * size );
    return col + row * s;
  }
`;
var getUVFromIndex = `
  vec2 getUVFromIndex( float i ) {
    float uvx = mod( i, size ) / size;
    float uvy = floor( i / size ) / size;
    return vec2( uvx, uvy );
  }
`;
var random = `
  float random( vec2 seed ) {
    return fract( sin( dot( seed.xy, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 );
  }
`;
var jiggle = `
  float jiggle( float index ) {
    return ( random( vec2( index, time ) ) - 0.5 ) * 0.000001;
  }
`;
var link = `
  vec3 link( int id1, vec2 uv2, float rangeStart, float rangeEnd ) {

    vec3 result = vec3( 0.0 );

    vec4 edge = texture2D( textureLinks, uv2 );

    vec2 source = edge.xy;
    vec2 target = edge.zw;

    int si = getIndex( source );
    float siF = float( si );
    vec3 sv = getVelocity( source );
    vec3 sp = getPosition( source );

    int ti = getIndex( target );
    float tiF = float( ti );
    vec3 tv = getVelocity( target );
    vec3 tp = getPosition( target );

    vec3 diff = tp + tv - ( sp + sv );
    diff.z *= 1.0 - is2D;

    vec3 mag = abs( diff );
    float seed = float( si + ti );

    float bias = 0.5;
    float dist = length( diff );

    dist = stiffness * ( dist - springLength ) / dist;
    diff *= dist;

    if ( id1 == ti ) {
      result -= diff * bias;
    } else if ( id1 == si ) {
      result += diff * bias;
    }

    result.z *= 1.0 - is2D;

    float siInRange = step( rangeStart, siF ) * ( 1.0 - step( rangeEnd, siF ) );
    float tiInRange = step( rangeStart, tiF ) * ( 1.0 - step( rangeEnd, tiF ) );
    return result * siInRange * tiInRange;

  }
`;
var charge = `
  vec3 charge( float i, int id1, vec3 p1, vec3 v1, int id2, vec3 v2, vec3 p2 ) {

    vec3 result = vec3( 0.0 );

    vec3 diff = ( p2 + v2 ) - ( p1 + v1 );
    diff.z *= 1.0 - is2D;

    float dist = length( diff );
    float mag = repulsion / dist;

    vec3 dir = normalize( diff );

    if ( id1 != id2 ) {
      result += dir * mag;
    }

    result.z *= 1.0 - is2D;

    return result;

  }
`;
var center = `
  vec3 center( vec3 p1 ) {
    return - p1 * gravity * 0.1;
  }
`;
var anchor = `
  vec3 anchor( vec3 p1, vec3 target ) {
    return ( target - p1 ) * gravity * 0.1;
  }
`;

// src/shaders/velocities.js
var types = ["simplex", "nested"];
var simplex = `
  uniform float alpha;
  uniform float is2D;
  uniform float size;
  uniform float time;
  uniform float nodeRadius;
  uniform float nodeAmount;
  uniform float edgeAmount;
  uniform float maxSpeed;
  uniform float timeStep;
  uniform float damping;
  uniform float repulsion;
  uniform float springLength;
  uniform float stiffness;
  uniform float gravity;
  uniform float pinStrength;
  uniform float uBeginning;
  uniform float uEnding;
  uniform sampler2D textureLinks;
  uniform sampler2D textureLinkRanges;
  uniform sampler2D textureTargetPositions;

  ${getPosition}
  ${getVelocity}
  ${getIndex}
  ${getUVFromIndex}
  ${random}
  ${jiggle}
  ${link}
  ${charge}
  ${center}
  ${anchor}

  void main() {

    vec2 uv = gl_FragCoord.xy / resolution.xy;
    int id1 = getIndex( uv );

    vec3 p1 = getPosition( uv );
    vec3 v1 = getVelocity( uv );

    float rangeStart = uBeginning * nodeAmount;
    float rangeEnd   = uEnding   * nodeAmount;

    vec3 a = vec3( 0.0 ),
        b = vec3( 0.0 ),
        c = vec3( 0.0 );

    vec4 linkRange = texture2D( textureLinkRanges, uv );
    float linkStart = linkRange.x;
    float linkCount = linkRange.y;

    for ( float i = 0.0; i < edgeAmount; i += 1.0 ) {
      if ( i >= linkCount ) {
        break;
      }
      vec2 linkUV = getUVFromIndex( linkStart + i );
      b += link( id1, linkUV, rangeStart, rangeEnd );
    }

    for ( float i = 0.0; i < nodeAmount; i += 1.0 ) {
      vec2 uv2 = getUVFromIndex( i );
      int id2 = getIndex( uv2 );
      vec3 v2 = getVelocity( uv2 );
      vec3 p2 = getPosition( uv2 );
      float id2InRange = step( rangeStart, i ) * ( 1.0 - step( rangeEnd, i ) );
      c += charge( i, id1, p1, v1, id2, p2, v2 ) * id2InRange;
    }

    float id1InRange = step( rangeStart, float( id1 ) ) * ( 1.0 - step( rangeEnd, float( id1 ) ) );
    b *= id1InRange;
    c *= id1InRange;

    // 4.
    vec4 targetTexel = texture2D( textureTargetPositions, uv );
    vec3 d = mix( center( p1 ), anchor( p1, targetTexel.xyz ), pinStrength * targetTexel.w );
    vec3 acceleration = a + b + c + d * id1InRange;

    // Calculate Velocity
    vec3 velocity = ( v1 + ( acceleration * timeStep ) ) * damping * alpha;
    velocity = clamp( velocity, - maxSpeed, maxSpeed );
    velocity.z *= 1.0 - is2D;

    gl_FragColor = vec4( velocity, 0.0 );

  }
`;
var nested = `
  uniform float alpha;
  uniform float is2D;
  uniform float size;
  uniform float time;
  uniform float nodeRadius;
  uniform float nodeAmount;
  uniform float edgeAmount;
  uniform float maxSpeed;
  uniform float timeStep;
  uniform float damping;
  uniform float repulsion;
  uniform float springLength;
  uniform float stiffness;
  uniform float gravity;
  uniform float pinStrength;
  uniform float uBeginning;
  uniform float uEnding;
  uniform sampler2D textureLinks;
  uniform sampler2D textureLinksLookUp;
  uniform sampler2D textureTargetPositions;

  ${getPosition}
  ${getVelocity}
  ${getIndex}
  ${getUVFromIndex}
  ${random}
  ${jiggle}
  ${link}
  ${charge}
  ${center}
  ${anchor}

  void main() {

    vec2 uv = gl_FragCoord.xy / resolution.xy;
    int id1 = getIndex( uv );

    vec3 p1 = getPosition( uv );
    vec3 v1 = getVelocity( uv );

    float rangeStart = uBeginning * nodeAmount;
    float rangeEnd   = uEnding   * nodeAmount;

    vec3 a = vec3( 0.0 ),
        b = vec3( 0.0 ),
        c = vec3( 0.0 );

    /*
    for ( float i = 0.0; i < linkAmount; i += 1.0 ) {
      // TODO: get all edges and link them
      b += link( id1, uv2, rangeStart, rangeEnd );
    }
    */

    for ( float i = 0.0; i < nodeAmount; i += 1.0 ) {

      float uvx = mod( i, size ) / size;
      float uvy = floor( i / size ) / size;

      vec2 uv2 = vec2( uvx, uvy );

      int id2 = getIndex( uv2 );
      vec3 v2 = getVelocity( uv2 );
      vec3 p2 = getPosition( uv2 );

      float id2InRange = step( rangeStart, i ) * ( 1.0 - step( rangeEnd, i ) );
      if ( i < nodeAmount) {
        c += charge( i, id1, p1, v1, id2, p2, v2 ) * id2InRange;
      }

    }

    float id1InRange = step( rangeStart, float( id1 ) ) * ( 1.0 - step( rangeEnd, float( id1 ) ) );
    b *= id1InRange;
    c *= id1InRange;

  // 4.
  vec4 targetTexel = texture2D( textureTargetPositions, uv );
  vec3 d = mix( center( p1 ), anchor( p1, targetTexel.xyz ), pinStrength * targetTexel.w );
  vec3 acceleration = a + b + c + d * id1InRange;

  // Calculate Velocity
  vec3 velocity = ( v1 + ( acceleration * timeStep ) ) * damping * alpha;
  velocity = clamp( velocity, - maxSpeed, maxSpeed );
  velocity.z *= 1.0 - is2D;

  gl_FragColor = vec4( velocity, 0.0 );

}
`;

// src/shaders/simulation.js
var simulation_default = {
  positions,
  velocities: simplex,
  simplex,
  nested,
  types
};

// src/points.js
var import_three5 = require("three");

// src/shaders/point-coverage.js
var pointCoverage = `
  float circleCoverage( vec2 local ) {
    float r = length( local );
    return 1.0 - smoothstep( 1.0 - fwidth( r ), 1.0, r );
  }
`;
var atlasUV = `
  vec2 atlasUV( float key, vec2 coord ) {
    vec2 cell = vec2( mod( key, imageDimensions ), floor( key / imageDimensions ) );
    return ( cell + coord ) / imageDimensions;
  }
`;

// src/shaders/points.js
var points = {
  vertexShader: `
    #include <fog_pars_vertex>

    uniform float sizeAttenuation;
    uniform float frustumSize;
    uniform float is2D;
    uniform float nodeRadius;
    uniform float nodeScale;
    uniform float uBeginning;
    uniform float uEnding;
    uniform float uNodeAmount;
    uniform sampler2D texturePositions;
    uniform sampler2D textureTargetPositions;

    varying vec3 vColor;
    varying float vImageKey;
    varying float vDistance;
    varying vec3 vTargetPosition;
    varying float vHasTarget;

    attribute float imageKey;
    attribute float pointSize;

    void main() {

      float nodeIndex  = position.z - 1.0;
      float rangeStart = uBeginning * uNodeAmount;
      float rangeEnd   = uEnding    * uNodeAmount;
      float inRange    = step( rangeStart, nodeIndex ) * ( 1.0 - step( rangeEnd, nodeIndex ) );

      vec4 texel = texture2D( texturePositions, position.xy );
      vec3 vPosition = texel.xyz;
      vPosition.z *= 1.0 - is2D;

      vec4 targetTexel = texture2D( textureTargetPositions, position.xy );
      vTargetPosition = targetTexel.xyz;
      vHasTarget = targetTexel.w;

      vec4 mvPosition = modelViewMatrix * vec4( vPosition, 1.0 );

      gl_PointSize = nodeRadius * pointSize * nodeScale;
      gl_PointSize *= mix( 1.0, frustumSize / - mvPosition.z, sizeAttenuation );
      gl_PointSize *= inRange;

      vDistance = 1.0 / - mvPosition.z;
      vColor = color;
      vImageKey = imageKey;

      gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>

    }
  `,
  fragmentShader: `
    #include <fog_pars_fragment>

    uniform float sizeAttenuation;
    uniform float frustumSize;
    uniform vec3 uColor;
    uniform float opacity;
    uniform float imageDimensions;
    uniform sampler2D textureAtlas;
    uniform float inheritColors;

    varying vec3 vColor;
    varying float vImageKey;
    varying float vDistance;

    ${pointCoverage}
    ${atlasUV}

    void main() {
      float t = circleCoverage( 2.0 * gl_PointCoord - 1.0 );
      vec4 texel = texture2D( textureAtlas, atlasUV( vImageKey, gl_PointCoord ) );
      float useImage = step( 0.0, vImageKey );

      t = mix( t, texel.a, useImage );
      vec3 layer = mix( vec3( 1.0 ), texel.rgb, useImage );

      float alpha = opacity * t;
      if ( alpha <= 0.0 ) {
        discard;
      }

      gl_FragColor = vec4( layer * mix( vec3( 1.0 ), vColor, inheritColors ) * uColor, alpha );
      #include <fog_fragment>

    }
  `
};
var points_default = points;

// src/texture-atlas.js
var import_three4 = require("three");
var anchor2;
var TextureAtlas = class _TextureAtlas extends import_three4.Texture {
  map = [];
  dimensions = 1;
  isTextureAtlas = true;
  constructor() {
    if (!anchor2) {
      anchor2 = document.createElement("a");
    }
    super(document.createElement("canvas"));
    this.flipY = false;
  }
  static Resolution = 1024;
  static getAbsoluteURL(path) {
    anchor2.href = path;
    return anchor2.href;
  }
  add(src) {
    const scope = this;
    let img, index;
    if (typeof src === "string") {
      index = this.indexOf(src);
      if (index >= 0) {
        img = this.map[index];
        if (img.complete) {
          onLoad();
        } else {
          img.addEventListener("load", onLoad, false);
        }
      } else {
        img = document.createElement("img");
        img.addEventListener("load", onLoad, false);
        img.src = src;
        index = this.map.length;
        this.map.push(img);
      }
    } else if (typeof src === "object" && "src" in src) {
      img = src;
      src = img.src;
      index = this.indexOf(src);
      if (index >= 0) {
        img = this.map[index];
      } else {
        index = this.map.length;
        this.map.push(img);
      }
      if (img.complete) {
        onLoad();
      } else {
        img.addEventListener("load", onLoad, false);
      }
    }
    this.dimensions = Math.ceil(Math.sqrt(this.map.length));
    return index;
    function onLoad() {
      img.removeEventListener("load", onLoad, false);
      scope.update();
    }
  }
  update() {
    const { image } = this;
    const ctx = image.getContext("2d");
    image.width = _TextureAtlas.Resolution;
    image.height = _TextureAtlas.Resolution;
    const dims = this.dimensions = Math.ceil(Math.sqrt(this.map.length));
    const width = image.width / dims;
    const height = image.height / dims;
    ctx.clearRect(0, 0, image.width, image.height);
    for (let i = 0; i < this.map.length; i++) {
      const col = i % dims;
      const row = Math.floor(i / dims);
      const img = this.map[i];
      const x = col / dims * image.width;
      const y = row / dims * image.height;
      ctx.drawImage(img, x, y, width, height);
    }
    this.needsUpdate = true;
  }
  indexOf(src) {
    const uri = _TextureAtlas.getAbsoluteURL(src);
    for (let i = 0; i < this.map.length; i++) {
      const img = this.map[i];
      if (uri === img.src) {
        return i;
      }
    }
    return -1;
  }
};

// src/points.js
var color = new import_three5.Color();
var Points = class extends import_three5.Points {
  constructor({ atlas, geometry }, uniforms) {
    const material = new import_three5.ShaderMaterial({
      uniforms: { ...import_three5.UniformsLib["fog"], ...{
        is2D: uniforms.is2D,
        sizeAttenuation: uniforms.sizeAttenuation,
        frustumSize: uniforms.frustumSize,
        nodeRadius: uniforms.nodeRadius,
        nodeScale: uniforms.nodeScale,
        imageDimensions: { value: atlas.dimensions },
        texturePositions: { value: null },
        textureTargetPositions: { value: null },
        textureAtlas: { value: atlas },
        size: uniforms.size,
        opacity: uniforms.opacity,
        uColor: uniforms.pointColor,
        inheritColors: uniforms.pointsInheritColor,
        uBeginning: uniforms.uBeginning,
        uEnding: uniforms.uEnding,
        uNodeAmount: uniforms.uNodeAmount
      } },
      vertexShader: points_default.vertexShader,
      fragmentShader: points_default.fragmentShader,
      transparent: true,
      vertexColors: true,
      fog: true
    });
    super(geometry, material);
    this.frustumCulled = false;
  }
  static parse(size2, data) {
    const atlas = new TextureAtlas();
    const vertices2 = [];
    const colors = [];
    const imageKeys = [];
    const sizes = [];
    return each(data.nodes, (_, i) => {
      const node = data.nodes[i];
      const x = i % size2 / size2;
      const y = Math.floor(i / size2) / size2;
      const z = i + 1;
      vertices2.push(x, y, z);
      if (node.color) {
        color.set(node.color);
        colors.push(color.r, color.g, color.b);
      } else {
        colors.push(1, 1, 1);
      }
      if (node.image) {
        imageKeys.push(atlas.add(node.image));
      } else {
        imageKeys.push(-1);
      }
      sizes.push(node.size != null ? node.size : 1);
    }).then(() => {
      const geometry = new import_three5.BufferGeometry();
      geometry.setAttribute(
        "position",
        new import_three5.Float32BufferAttribute(vertices2, 3)
      );
      geometry.setAttribute(
        "color",
        new import_three5.Float32BufferAttribute(colors, 3)
      );
      geometry.setAttribute(
        "imageKey",
        new import_three5.Float32BufferAttribute(imageKeys, 1)
      );
      geometry.setAttribute(
        "pointSize",
        new import_three5.Float32BufferAttribute(sizes, 1)
      );
      return { atlas, geometry };
    });
  }
};

// src/links.js
var import_three6 = require("three");

// src/shaders/links.js
var links = {
  vertexShader: `
    #include <fog_pars_vertex>

    uniform float frustumSize;
    uniform float is2D;
    uniform float linewidth;
    uniform float pixelRatio;
    uniform float sizeAttenuation;
    uniform float uBeginning;
    uniform float uEnding;
    uniform float uNodeAmount;
    uniform vec4 viewport;
    uniform vec2 pointSizeRange;
    uniform float nodeScale;
    uniform float nodeRadius;
    uniform bool clipEndpoints;
    uniform sampler2D texturePositions;

    attribute vec3 source;
    attribute vec3 target;
    attribute vec3 sourceColor;
    attribute vec3 targetColor;
    attribute vec4 endpoints;

    varying vec2 vSource;
    varying vec2 vTarget;
    varying vec3 vSourceColor;
    varying vec3 vTargetColor;
    varying float vHalfWidth;
    varying float inRange;
    varying vec2 vRadii;
    varying vec2 vDepths;
    varying vec2 vImageKeys;

    float pointRadius( vec4 clip, float viewZ, float size ) {
      // WebGL clips a point primitive by its center, then clamps its diameter.
      if ( !clipEndpoints || any( greaterThan( abs( clip.xyz ), vec3( clip.w ) ) ) ) return 0.0;
      float diameter = nodeRadius * size * nodeScale * mix( 1.0, frustumSize / -viewZ, sizeAttenuation );
      return 0.5 * clamp( diameter, pointSizeRange.x, pointSizeRange.y );
    }

    void main() {

      float sourceIndex    = source.z - 1.0;
      float targetIndex    = target.z - 1.0;
      float rangeStart     = uBeginning * uNodeAmount;
      float rangeEnd       = uEnding * uNodeAmount;
      float sourceInRange  = step( rangeStart, sourceIndex ) * ( 1.0 - step( rangeEnd, sourceIndex ) );
      float targetInRange  = step( rangeStart, targetIndex ) * ( 1.0 - step( rangeEnd, targetIndex ) );

      vec3 sourcePosition = texture2D( texturePositions, source.xy ).xyz;
      vec3 targetPosition = texture2D( texturePositions, target.xy ).xyz;
      sourcePosition.z *= 1.0 - is2D;
      targetPosition.z *= 1.0 - is2D;

      vec4 sourceModelView = modelViewMatrix * vec4( sourcePosition, 1.0 );
      vec4 targetModelView = modelViewMatrix * vec4( targetPosition, 1.0 );
      vec4 sourceClip = projectionMatrix * sourceModelView;
      vec4 targetClip = projectionMatrix * targetModelView;

      vec2 safeResolution = max( viewport.zw, vec2( 1.0 ) );
      vec2 sourceNdc = sourceClip.xy / sourceClip.w;
      vec2 targetNdc = targetClip.xy / targetClip.w;
      vec2 sourceScreen = ( sourceNdc * 0.5 + 0.5 ) * safeResolution;
      vec2 targetScreen = ( targetNdc * 0.5 + 0.5 ) * safeResolution;
      vec2 delta = targetScreen - sourceScreen;

      float segmentLength = length( delta );
      vec2 tangent = segmentLength > 0.0 ? delta / segmentLength : vec2( 1.0, 0.0 );
      vec2 normal = vec2( - tangent.y, tangent.x );

      float centerViewZ = 0.5 * ( sourceModelView.z + targetModelView.z );
      float widthScale = mix(
        1.0,
        frustumSize / max( -centerViewZ, 0.0001 ),
        sizeAttenuation
      );
      float halfWidth = max( 0.5 * linewidth * pixelRatio * widthScale, 0.5 );
      float expansion = halfWidth + 1.0;
      float edgeT = position.x * 0.5 + 0.5;

      vec2 base = mix( sourceScreen, targetScreen, edgeT );
      vec2 screen = base + tangent * position.x * expansion + normal * position.y * expansion;
      vec2 ndc = ( screen / safeResolution ) * 2.0 - 1.0;

      float clipW = mix( sourceClip.w, targetClip.w, edgeT );
      float clipZ = mix( sourceClip.z, targetClip.z, edgeT );
      gl_Position = vec4( ndc * clipW, clipZ, clipW );

      vec4 mvPosition = mix( sourceModelView, targetModelView, edgeT );
      vSource = sourceScreen + viewport.xy;
      vTarget = targetScreen + viewport.xy;
      vRadii = vec2( pointRadius( sourceClip, sourceModelView.z, endpoints.x ),
                     pointRadius( targetClip, targetModelView.z, endpoints.y ) );
      vImageKeys = endpoints.zw;
      vDepths = vec2( sourceClip.z / sourceClip.w, targetClip.z / targetClip.w );
      #ifndef USE_REVERSED_DEPTH_BUFFER
        vDepths = vDepths * 0.5 + 0.5;
      #endif
      vSourceColor = sourceColor;
      vTargetColor = targetColor;
      vHalfWidth = halfWidth;
      inRange = sourceInRange * targetInRange;

      #include <fog_vertex>

    }
  `,
  fragmentShader: `
    #include <fog_pars_fragment>

    uniform float inheritColors;
    uniform float linecap;
    uniform vec3 uColor;
    uniform float opacity;

    varying vec2 vSource;
    varying vec2 vTarget;
    varying vec3 vSourceColor;
    varying vec3 vTargetColor;
    varying float vHalfWidth;
    varying float inRange;
    varying vec2 vRadii;
    varying vec2 vDepths;
    varying vec2 vImageKeys;

    ${pointCoverage}
    #ifdef HAS_POINT_IMAGES
      uniform sampler2D pointAtlas;
      uniform float imageDimensions;
      ${atlasUV}
    #endif

    float coverage( vec2 delta, float radius, float key ) {
      vec2 local = delta / max( radius, 0.0001 );
      float alpha = circleCoverage( local );
      if ( radius <= 0.0 || any( greaterThan( abs( local ), vec2( 1.0 ) ) ) ) return 0.0;
      #ifdef HAS_POINT_IMAGES
        if ( key >= 0.0 ) {
          vec2 coord = local * vec2( 0.5, -0.5 ) + 0.5;
          float stepUV = 0.5 / ( radius * imageDimensions );
          alpha = textureGrad( pointAtlas, atlasUV( round( key ), coord ),
                               vec2( stepUV, 0.0 ), vec2( 0.0, -stepUV ) ).a;
        }
      #endif
      return alpha * opacity;
    }

    float getSegmentT( vec2 point, vec2 start, vec2 end ) {

      vec2 segment = end - start;
      float lengthSquared = dot( segment, segment );

      if ( lengthSquared <= 0.0 ) {
        return 0.0;
      }

      return clamp( dot( point - start, segment ) / lengthSquared, 0.0, 1.0 );

    }

    float getCapsuleDistance( vec2 point, vec2 start, vec2 end, float radius ) {

      float t = getSegmentT( point, start, end );
      vec2 closest = mix( start, end, t );

      return length( point - closest ) - radius;

    }

    float getRectDistance( vec2 point, vec2 start, vec2 end, vec2 extent ) {

      vec2 segment = end - start;
      float segmentLength = length( segment );

      if ( segmentLength <= 0.0 ) {
        return length( point - start ) - extent.y;
      }

      vec2 tangent = segment / segmentLength;
      vec2 normal = vec2( - tangent.y, tangent.x );
      vec2 local = vec2(
        dot( point - start, tangent ) - 0.5 * segmentLength,
        dot( point - start, normal )
      );
      vec2 delta = abs( local ) - extent;

      return length( max( delta, 0.0 ) ) + min( max( delta.x, delta.y ), 0.0 );

    }

    float getLinkDistance( vec2 point, vec2 start, vec2 end, float radius ) {

      vec2 segment = end - start;
      float segmentLength = length( segment );

      if ( segmentLength <= 0.0 ) {
        return length( point - start ) - radius;
      }

      if ( linecap < 0.5 ) {
        return getCapsuleDistance( point, start, end, radius );
      }

      if ( linecap < 1.5 ) {
        return getRectDistance(
          point,
          start,
          end,
          vec2( 0.5 * segmentLength, radius )
        );
      }

      return getRectDistance(
        point,
        start,
        end,
        vec2( 0.5 * segmentLength + radius, radius )
      );

    }

    void main() {

      float sourceAlpha = coverage( gl_FragCoord.xy - vSource, vRadii.x, vImageKeys.x );
      float targetAlpha = coverage( gl_FragCoord.xy - vTarget, vRadii.y, vImageKeys.y );
      if ( inRange < 0.5 || opacity <= 0.0 || max( sourceAlpha, targetAlpha ) >= 1.0 ) {
        discard;
      }

      float segmentT = getSegmentT( gl_FragCoord.xy, vSource, vTarget );
      float distanceToCapsule = getLinkDistance(
        gl_FragCoord.xy,
        vSource,
        vTarget,
        vHalfWidth
      );
      float alpha = 1.0 - smoothstep( 0.0, 1.0, distanceToCapsule );

      if ( alpha <= 0.0 ) {
        discard;
      }

      // Points draw next. Keep a translucent endpoint in front of its own
      // link so normal blending applies coverage once, including at soft edges.
      // Allow for roundoff between interpolated endpoint depth and the
      // rasterizer's point depth (about two 24-bit depth steps).
      const float epsilon = 1.2e-7;
      float depth = gl_FragCoord.z;
      #ifdef USE_REVERSED_DEPTH_BUFFER
        if ( sourceAlpha > 0.0 ) depth = min( depth, vDepths.x - epsilon );
        if ( targetAlpha > 0.0 ) depth = min( depth, vDepths.y - epsilon );
      #else
        if ( sourceAlpha > 0.0 ) depth = max( depth, vDepths.x + epsilon );
        if ( targetAlpha > 0.0 ) depth = max( depth, vDepths.y + epsilon );
      #endif
      gl_FragDepth = clamp( depth, 0.0, 1.0 );
      vec3 gradient = mix( vSourceColor, vTargetColor, segmentT );
      gl_FragColor = vec4(
        mix( vec3( 1.0 ), gradient, inheritColors ) * uColor,
        opacity * alpha
      );

      #include <fog_fragment>

    }
  `
};
var links_default = links;

// src/links.js
var vertices = new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]);
var indices = [0, 1, 2, 2, 1, 3];
var Links = class extends import_three6.Mesh {
  constructor(geometry, uniforms, points2) {
    const atlas = points2?.material.uniforms.textureAtlas.value;
    const material = new import_three6.ShaderMaterial({
      uniforms: {
        ...import_three6.UniformsLib["fog"],
        ...{
          frustumSize: uniforms.frustumSize,
          is2D: uniforms.is2D,
          inheritColors: uniforms.linksInheritColor,
          linecap: uniforms.linecap,
          linewidth: uniforms.linewidth,
          opacity: uniforms.opacity,
          pixelRatio: { value: 1 },
          viewport: { value: new import_three6.Vector4() },
          pointSizeRange: { value: new import_three6.Vector2() },
          nodeScale: uniforms.nodeScale,
          nodeRadius: uniforms.nodeRadius,
          clipEndpoints: { value: false },
          // The points own the atlas and dispose it with the graph.
          pointAtlas: { value: atlas },
          imageDimensions: { value: atlas?.dimensions ?? 1 },
          sizeAttenuation: uniforms.sizeAttenuation,
          texturePositions: { value: null },
          uColor: uniforms.linkColor,
          uBeginning: uniforms.uBeginning,
          uEnding: uniforms.uEnding,
          uNodeAmount: uniforms.uNodeAmount
        }
      },
      defines: atlas?.map.length ? { HAS_POINT_IMAGES: 1 } : {},
      vertexShader: links_default.vertexShader,
      fragmentShader: links_default.fragmentShader,
      transparent: true,
      fog: true,
      side: import_three6.DoubleSide
    });
    super(geometry, material);
    this.frustumCulled = false;
    this.onBeforeRender = (renderer, scene, camera) => {
      const u = material.uniforms;
      renderer.getCurrentViewport(u.viewport.value);
      u.pixelRatio.value = renderer.getPixelRatio();
      u.clipEndpoints.value = !!points2?.visible && points2.material.visible && points2.layers.test(camera.layers);
      if (!u.pointSizeRange.value.y) {
        const gl = renderer.getContext();
        u.pointSizeRange.value.fromArray(gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE));
      }
    };
  }
  static parse(points2, data) {
    const geometry = new import_three6.InstancedBufferGeometry();
    const sources = [];
    const targets = [];
    const sourceColors = [];
    const targetColors = [];
    const endpoints = new Float32Array(data.links.length * 4);
    const v = points2.geometry.attributes.position.array;
    const c = points2.geometry.attributes.color.array;
    const sizes = points2.geometry.attributes.pointSize.array;
    const images = points2.geometry.attributes.imageKey.array;
    geometry.setAttribute("position", new import_three6.BufferAttribute(vertices, 3));
    geometry.setIndex(indices);
    return each(data.links, (_, i) => {
      const link2 = data.links[i];
      const sourceIndex = 3 * link2.sourceIndex;
      const targetIndex = 3 * link2.targetIndex;
      endpoints[4 * i] = sizes[link2.sourceIndex];
      endpoints[4 * i + 1] = sizes[link2.targetIndex];
      endpoints[4 * i + 2] = images[link2.sourceIndex];
      endpoints[4 * i + 3] = images[link2.targetIndex];
      sources.push(v[sourceIndex + 0], v[sourceIndex + 1], v[sourceIndex + 2]);
      targets.push(v[targetIndex + 0], v[targetIndex + 1], v[targetIndex + 2]);
      sourceColors.push(
        c[sourceIndex + 0],
        c[sourceIndex + 1],
        c[sourceIndex + 2]
      );
      targetColors.push(
        c[targetIndex + 0],
        c[targetIndex + 1],
        c[targetIndex + 2]
      );
    }).then(() => {
      geometry.setAttribute("endpoints", new import_three6.InstancedBufferAttribute(endpoints, 4));
      geometry.setAttribute(
        "source",
        new import_three6.InstancedBufferAttribute(new Float32Array(sources), 3)
      );
      geometry.setAttribute(
        "target",
        new import_three6.InstancedBufferAttribute(new Float32Array(targets), 3)
      );
      geometry.setAttribute(
        "sourceColor",
        new import_three6.InstancedBufferAttribute(new Float32Array(sourceColors), 3)
      );
      geometry.setAttribute(
        "targetColor",
        new import_three6.InstancedBufferAttribute(new Float32Array(targetColors), 3)
      );
      geometry.instanceCount = data.links.length;
      return geometry;
    });
  }
};

// src/labels.js
var import_three7 = require("three");

// src/shaders/labels.js
var labels = {
  vertexShader: `
    #include <fog_pars_vertex>

    uniform sampler2D texturePositions;
    uniform float frustumSize;
    uniform float is2D;
    uniform float sizeAttenuation;
    uniform vec2 resolution;
    uniform float uBeginning;
    uniform float uEnding;
    uniform float uNodeAmount;
    uniform float obscurity;
    uniform float nodeRadius;
    uniform float nodeScale;
    uniform float uLabelCount;
    uniform float labelAlignment;
    uniform float labelBaseline;
    uniform float labelFontSize;
    uniform float labelNear;
    uniform vec2 labelOffset;

    attribute vec3 source;       // .xy = UV into texturePositions, .z = nodeIndex + 1
    attribute vec4 labelUV;      // .xy = atlas UV offset, .zw = atlas UV extent
    attribute float aspectRatio; // label quad width / height
    attribute float pointSize;   // per-node point size scalar
    attribute float selectionRank;

    varying vec2 vLabelUV;
    varying vec3 vColor;
    varying float vInRange;

    void main() {

      float nodeIndex  = source.z - 1.0;
      float rangeStart = uBeginning * uNodeAmount;
      float rangeEnd   = uEnding    * uNodeAmount;
      float inRange    = step( rangeStart, nodeIndex ) * ( 1.0 - step( rangeEnd, nodeIndex ) );
      float visibleCount = floor( ( 1.0 - clamp( obscurity, 0.0, 1.0 ) ) * uLabelCount + 0.5 );
      float rankVisible = step( selectionRank + 0.5, visibleCount );
      inRange *= rankVisible;

      vec3 nodePos = texture2D( texturePositions, source.xy ).xyz;
      nodePos.z *= 1.0 - is2D;

      vec4 mvCenter = modelViewMatrix * vec4( nodePos, 1.0 );
      float viewDistance = -mvCenter.z;
      float beyondNear = 1.0 - step( viewDistance, max( labelNear, 0.0 ) );
      inRange *= beyondNear;

      // Billboard: extract camera right and up from the corresponding view matrix rows
      vec3 right = normalize( vec3( viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0] ) );
      vec3 up    = normalize( vec3( viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1] ) );

      // Match point-sprite sizing by converting the intended screen-space
      // label height into world units for the active projection.
      float sizeScale  = mix( 1.0, frustumSize / max( viewDistance, 0.001 ), sizeAttenuation );
      float labelPixelH = 0.1 * nodeRadius * pointSize * nodeScale * sizeScale * max( labelFontSize, 0.001 );
      float projectionScaleY = max( abs( projectionMatrix[1][1] ), 0.0001 );
      float isPerspectiveCamera = step( 0.5, abs( projectionMatrix[2][3] ) );
      float depthScale = mix( 1.0, viewDistance, isPerspectiveCamera );
      float worldUnitsPerPixel = ( 2.0 * depthScale ) / max( projectionScaleY * max( resolution.y, 1.0 ), 0.001 );
      float labelH     = labelPixelH * worldUnitsPerPixel;
      float labelW     = labelH * aspectRatio;
      vec2 offset      = labelOffset * labelH;

      // Shift the label relative to the node according to baseline/alignment.
      vec3 worldPos = nodePos
        + right * ( labelW * 0.5 * labelAlignment + offset.x )
        + up    * ( labelH * labelBaseline + offset.y )
        + right * position.x * labelW * 0.5
        + up    * position.y * labelH * 0.5;

      // Map quad UV [0,1] to the atlas region for this label
      vLabelUV = labelUV.xy + uv * labelUV.zw;
      vColor = color;
      vInRange = inRange;

      vec4 mvPosition = modelViewMatrix * vec4( worldPos, 1.0 );
      gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
    }
  `,
  fragmentShader: `
    #include <fog_pars_fragment>

    uniform sampler2D textureAtlas;
    uniform float inheritColors;
    uniform float opacity;
    uniform vec3 uColor;

    varying vec2 vLabelUV;
    varying vec3 vColor;
    varying float vInRange;

    void main() {

      if ( vInRange <= 0.0 ) {
        discard;
      }

      vec4 texel = texture2D( textureAtlas, vLabelUV );
      float alpha = opacity * texel.a;

      if ( alpha <= 0.0 ) {
        discard;
      }

      gl_FragColor = vec4(
        texel.rgb * mix( vec3( 1.0 ), vColor, inheritColors ) * uColor,
        alpha
      );
      #include <fog_fragment>

      #ifdef USE_FOG
      if ( fogFactor > 0.5 ) {
        discard;
      }
      #endif
    }
  `
};
var labels_default = labels;

// src/labels.js
var MODEL_VIEW_MATRIX = new import_three7.Matrix4();
var CAMERA_RIGHT = new import_three7.Vector3();
var CAMERA_UP = new import_three7.Vector3();
var LOCAL_NODE = new import_three7.Vector3();
var WORLD_CENTER = new import_three7.Vector3();
var WORLD_CORNER = new import_three7.Vector3();
var PROJECTED_CORNER = new import_three7.Vector3();
var MV_CENTER = new import_three7.Vector4();
var BASE_ATLAS_FONT_SIZE = 120;
var BASE_ATLAS_PADDING = 4;
var ATLAS_RASTER_SCALE = 2;
var DEFAULT_MAX_LABEL_CANVAS_SIZE = 4096;
var DEFAULT_FONT_FAMILY = "Arial, sans-serif";
var LABEL_GRAPH_DISTANCE_HOPS = 6;
var LABEL_NODE_COLOR = new import_three7.Color();
var LabelAlignmentMap = {
  center: 0,
  left: 1,
  right: -1
};
var LabelBaselineMap = {
  top: 1,
  middle: 0,
  bottom: -1
};
function getLabelAlignmentName(value) {
  if (value > 0.5) {
    return "left";
  }
  if (value < -0.5) {
    return "right";
  }
  return "center";
}
function getLabelBaselineName(value) {
  if (value > 0.5) {
    return "top";
  }
  if (value < -0.5) {
    return "bottom";
  }
  return "middle";
}
function sanitizeLabelFontSize(fontSize) {
  if (!Number.isFinite(fontSize)) {
    return 1;
  }
  return Math.max(0.01, fontSize);
}
function sanitizeLabelNearDistance(nearDistance) {
  if (!Number.isFinite(nearDistance)) {
    return 0;
  }
  return Math.max(0, nearDistance);
}
function sanitizePositiveInteger(value, fallback) {
  if (!Number.isFinite(value) || value <= 0) {
    return fallback;
  }
  return Math.max(1, Math.floor(value));
}
function getLabelAtlasMaxTextureSize(options = {}) {
  const rendererMaxTextureSize = sanitizePositiveInteger(
    options.maxTextureSize,
    16384
  );
  const canvasMaxTextureSize = sanitizePositiveInteger(
    options.maxCanvasTextureSize,
    DEFAULT_MAX_LABEL_CANVAS_SIZE
  );
  return Math.min(rendererMaxTextureSize, canvasMaxTextureSize);
}
function getNodeColorComponents(node) {
  if (node?.color) {
    LABEL_NODE_COLOR.set(node.color);
    return [LABEL_NODE_COLOR.r, LABEL_NODE_COLOR.g, LABEL_NODE_COLOR.b];
  }
  return [1, 1, 1];
}
function compareSelectionCandidates(a, b) {
  if (b.hasManualPriority !== a.hasManualPriority) {
    return Number(b.hasManualPriority) - Number(a.hasManualPriority);
  }
  if (b.manualPriority !== a.manualPriority) {
    return b.manualPriority - a.manualPriority;
  }
  if (b.degree !== a.degree) {
    return b.degree - a.degree;
  }
  return a.entry.stableId - b.entry.stableId;
}
function relaxGraphDistances(sourceIndex, adjacency, distances, maxHops) {
  if (!Number.isInteger(sourceIndex) || sourceIndex < 0) {
    return;
  }
  const visited = new Int16Array(adjacency.length || distances.length);
  visited.fill(-1);
  const queue = [sourceIndex];
  const depths = [0];
  visited[sourceIndex] = 0;
  distances[sourceIndex] = 0;
  for (let i = 0; i < queue.length; i++) {
    const nodeIndex = queue[i];
    const depth = depths[i];
    if (depth >= maxHops) {
      continue;
    }
    const neighbors = adjacency[nodeIndex] || [];
    for (let j = 0; j < neighbors.length; j++) {
      const neighbor = neighbors[j];
      if (!Number.isInteger(neighbor) || neighbor < 0 || neighbor >= visited.length) {
        continue;
      }
      if (visited[neighbor] >= 0) {
        continue;
      }
      const nextDepth = depth + 1;
      visited[neighbor] = nextDepth;
      if (nextDepth < distances[neighbor]) {
        distances[neighbor] = nextDepth;
      }
      queue.push(neighbor);
      depths.push(nextDepth);
    }
  }
}
function buildLabelSelectionOrder(entries, adjacency = [], nodes = [], degrees = [], maxHops = LABEL_GRAPH_DISTANCE_HOPS) {
  if (!entries || entries.length === 0) {
    return [];
  }
  const candidates = entries.map((entry) => {
    const node = nodes[entry.nodeIndex] || {};
    const manualPriority = typeof node.labelPriority === "number" && Number.isFinite(node.labelPriority) ? node.labelPriority : -Infinity;
    return {
      entry,
      degree: typeof degrees[entry.nodeIndex] === "number" && Number.isFinite(degrees[entry.nodeIndex]) ? degrees[entry.nodeIndex] : 0,
      hasManualPriority: Number.isFinite(manualPriority),
      manualPriority,
      selected: false
    };
  }).sort(compareSelectionCandidates);
  const distances = new Int16Array(
    Math.max(
      1,
      nodes.length,
      adjacency.length,
      ...entries.map((entry) => entry.nodeIndex + 1)
    )
  );
  distances.fill(maxHops + 1);
  const order = [];
  let hasSelection = false;
  for (let threshold = maxHops + 1; threshold >= 0; threshold--) {
    for (let i = 0; i < candidates.length; i++) {
      const candidate = candidates[i];
      if (candidate.selected) {
        continue;
      }
      const distance = distances[candidate.entry.nodeIndex];
      if (hasSelection && distance < threshold) {
        continue;
      }
      candidate.selected = true;
      order.push(candidate.entry);
      relaxGraphDistances(
        candidate.entry.nodeIndex,
        adjacency,
        distances,
        maxHops
      );
      hasSelection = true;
    }
  }
  return order;
}
function layoutAtlasRows(items, maxTextureSize) {
  if (!Number.isFinite(maxTextureSize) || maxTextureSize <= 0) {
    return { fits: false, width: 0, height: 0, placements: [] };
  }
  let x = 0;
  let y = 0;
  let rowHeight = 0;
  let maxWidth = 0;
  const placements = [];
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const width = Math.max(1, Math.ceil(item.labelWidth));
    const height = Math.max(1, Math.ceil(item.labelHeight));
    if (width > maxTextureSize || height > maxTextureSize) {
      return { fits: false, width: 0, height: 0, placements: [] };
    }
    if (x > 0 && x + width > maxTextureSize) {
      x = 0;
      y += rowHeight;
      rowHeight = 0;
    }
    placements.push({
      x,
      y,
      width,
      height
    });
    x += width;
    rowHeight = Math.max(rowHeight, height);
    maxWidth = Math.max(maxWidth, x);
    if (y + rowHeight > maxTextureSize) {
      return { fits: false, width: 0, height: 0, placements: [] };
    }
  }
  return {
    fits: true,
    width: Math.max(1, maxWidth),
    height: Math.max(1, y + rowHeight),
    placements
  };
}
function measureAtlasCandidate(tempCtx, rawItems, { requestedFontSize, requestedPadding, fontFamily, scale, maxTextureSize }) {
  const padding = Math.max(1, Math.round(requestedPadding * scale));
  const fontSize = Math.max(1, Math.round(requestedFontSize * scale));
  const tileH = fontSize + padding * 2;
  if (tileH > maxTextureSize) {
    return { fits: false };
  }
  tempCtx.font = `${fontSize}px ${fontFamily}`;
  const items = rawItems.map((item) => {
    const labelWidth = Math.ceil(tempCtx.measureText(item.text).width) + padding * 2;
    return {
      ...item,
      labelWidth,
      labelHeight: tileH,
      aspectRatio: labelWidth / tileH
    };
  });
  const layout = layoutAtlasRows(items, maxTextureSize);
  return {
    fits: layout.fits,
    padding,
    fontSize,
    tileH,
    items,
    layout
  };
}
function fitAtlasLayout(tempCtx, rawItems, { requestedFontSize, requestedPadding, fontFamily, maxTextureSize }) {
  let lo = 0;
  let hi = 1;
  let best = null;
  for (let i = 0; i < 12; i++) {
    const scale = (lo + hi) * 0.5;
    const candidate = measureAtlasCandidate(tempCtx, rawItems, {
      requestedFontSize,
      requestedPadding,
      fontFamily,
      scale,
      maxTextureSize
    });
    if (candidate.fits) {
      best = {
        ...candidate,
        scale
      };
      lo = scale;
    } else {
      hi = scale;
    }
  }
  if (best) {
    return best;
  }
  return measureAtlasCandidate(tempCtx, rawItems, {
    requestedFontSize,
    requestedPadding,
    fontFamily,
    scale: 0.01,
    maxTextureSize
  });
}
function buildTextAtlas(nodes, degrees = [], options = {}) {
  const fontScale = sanitizeLabelFontSize(options.fontSize);
  const atlasScale = ATLAS_RASTER_SCALE;
  const requestedPadding = Math.max(
    1,
    Math.round(BASE_ATLAS_PADDING * fontScale * atlasScale)
  );
  const requestedFontSize = Math.max(
    1,
    Math.round(BASE_ATLAS_FONT_SIZE * fontScale * atlasScale)
  );
  const fontFamily = options.fontFamily || DEFAULT_FONT_FAMILY;
  const maxTextureSize = getLabelAtlasMaxTextureSize(options);
  const textColor = "#fff";
  const temp = document.createElement("canvas");
  const tempCtx = temp.getContext("2d");
  tempCtx.font = `${requestedFontSize}px ${fontFamily}`;
  const rawItems = [];
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (node.label === null || node.label === void 0) {
      continue;
    }
    const text = String(node.label);
    rawItems.push({
      text,
      nodeIndex: i,
      pointSize: typeof node.size === "number" && Number.isFinite(node.size) ? node.size : 1,
      basePriority: getLabelBasePriority(node, degrees[i] || 0)
    });
  }
  if (rawItems.length === 0) {
    return null;
  }
  const fittedAtlas = fitAtlasLayout(tempCtx, rawItems, {
    requestedFontSize,
    requestedPadding,
    fontFamily,
    maxTextureSize
  });
  if (!fittedAtlas.fits) {
    return null;
  }
  const canvas = document.createElement("canvas");
  canvas.width = fittedAtlas.layout.width;
  canvas.height = fittedAtlas.layout.height;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = true;
  ctx.font = `${fittedAtlas.fontSize}px ${fontFamily}`;
  ctx.fillStyle = textColor;
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  const entries = [];
  for (let i = 0; i < fittedAtlas.items.length; i++) {
    const item = fittedAtlas.items[i];
    const placement = fittedAtlas.layout.placements[i];
    const px = placement.x;
    const py = placement.y;
    ctx.fillText(
      item.text,
      px + placement.width / 2,
      py + placement.height / 2
    );
    entries.push({
      ...item,
      labelId: i,
      stableId: item.nodeIndex,
      persistence: 0,
      atlasUV: {
        u: px / canvas.width,
        v: 1 - (py + placement.height) / canvas.height,
        uw: placement.width / canvas.width,
        uh: placement.height / canvas.height
      }
    });
  }
  return { canvas, entries };
}
function getLabelBasePriority(node, degree = 0) {
  if (typeof node.labelPriority === "number" && Number.isFinite(node.labelPriority)) {
    return node.labelPriority;
  }
  if (typeof node.size === "number" && Number.isFinite(node.size)) {
    return node.size;
  }
  if (Number.isFinite(degree)) {
    return degree;
  }
  return 0;
}
function compareLabelEntries(a, b) {
  if (b.basePriority !== a.basePriority) {
    return b.basePriority - a.basePriority;
  }
  return a.stableId - b.stableId;
}
function buildSelectionRanks(entries, selectionOrder) {
  const ranksByLabelId = new Float32Array(entries.length);
  const orderedEntries = selectionOrder && selectionOrder.length > 0 ? selectionOrder : entries.slice().sort(compareLabelEntries);
  for (let i = 0; i < orderedEntries.length; i++) {
    ranksByLabelId[orderedEntries[i].labelId] = i;
  }
  return ranksByLabelId;
}
function configureAtlasTexture(texture, options = {}) {
  const useMipmaps = Boolean(options.useMipmaps);
  texture.minFilter = useMipmaps ? import_three7.LinearMipmapLinearFilter : import_three7.LinearFilter;
  texture.magFilter = import_three7.LinearFilter;
  texture.wrapS = import_three7.ClampToEdgeWrapping;
  texture.wrapT = import_three7.ClampToEdgeWrapping;
  texture.generateMipmaps = useMipmaps;
  texture.needsUpdate = true;
  return texture;
}
var Labels = class extends import_three7.Mesh {
  constructor({ geometry, texture, entries, fontFamily }, uniforms, nodeMaterial) {
    const material = nodeMaterial ?? new import_three7.ShaderMaterial({
      uniforms: {
        ...import_three7.UniformsLib.fog,
        ...{
          texturePositions: { value: null },
          textureAtlas: { value: texture },
          opacity: uniforms.opacity,
          obscurity: uniforms.obscurity,
          frustumSize: uniforms.frustumSize,
          inheritColors: uniforms.labelsInheritColor,
          is2D: uniforms.is2D,
          sizeAttenuation: uniforms.sizeAttenuation,
          resolution: uniforms.resolution,
          nodeRadius: uniforms.nodeRadius,
          nodeScale: uniforms.nodeScale,
          uLabelCount: { value: entries.length },
          uColor: uniforms.labelColor,
          labelAlignment: uniforms.labelAlignment,
          labelBaseline: uniforms.labelBaseline,
          labelFontSize: uniforms.labelFontSize,
          labelNear: uniforms.labelNear,
          labelOffset: uniforms.labelOffset,
          uBeginning: uniforms.uBeginning,
          uEnding: uniforms.uEnding,
          uNodeAmount: uniforms.uNodeAmount
        }
      },
      vertexShader: labels_default.vertexShader,
      fragmentShader: labels_default.fragmentShader,
      transparent: true,
      vertexColors: true,
      depthWrite: false,
      depthTest: false,
      fog: true
    });
    super(geometry, material);
    this.frustumCulled = false;
    this.entries = entries;
    this.userData.fontFamily = fontFamily || DEFAULT_FONT_FAMILY;
    this.userData.fontSize = uniforms.labelFontSize.value;
    this.userData.near = sanitizeLabelNearDistance(uniforms.labelNear.value);
  }
  dispose() {
    this.material.uniforms.textureAtlas.value?.dispose?.();
    this.material.dispose();
    this.geometry.dispose();
  }
  replaceData({
    geometry,
    texture,
    entries,
    fontFamily,
    fontSize
  }) {
    this.geometry.dispose();
    this.material.uniforms.textureAtlas.value?.dispose?.();
    this.geometry = geometry;
    this.entries = entries;
    this.material.uniforms.textureAtlas.value = texture;
    this.material.uniforms.uLabelCount.value = entries.length;
    this.userData.fontFamily = fontFamily || DEFAULT_FONT_FAMILY;
    this.userData.fontSize = sanitizeLabelFontSize(fontSize);
    this.userData.near = sanitizeLabelNearDistance(
      this.material.uniforms.labelNear.value
    );
  }
  get fontSize() {
    if (this.parent?.userData?.uniforms?.labelFontSize) {
      return this.parent.userData.uniforms.labelFontSize.value;
    }
    return this.userData.fontSize;
  }
  set fontSize(v) {
    const nextValue = sanitizeLabelFontSize(v);
    this.userData.fontSize = nextValue;
    if (!this.material?.uniforms?.labelFontSize) {
      return;
    }
    if (this.material.uniforms.labelFontSize.value === nextValue) {
      return;
    }
    this.material.uniforms.labelFontSize.value = nextValue;
  }
  get fontFamily() {
    if (this.parent?.userData?.labelFontFamily) {
      return this.parent.userData.labelFontFamily;
    }
    return this.userData.fontFamily;
  }
  set fontFamily(v) {
    const nextValue = typeof v === "string" && v.trim().length > 0 ? v.trim() : DEFAULT_FONT_FAMILY;
    this.userData.fontFamily = nextValue;
    if (!this.parent?.userData) {
      return;
    }
    if (this.parent.userData.labelFontFamily === nextValue) {
      return;
    }
    this.parent.userData.labelFontFamily = nextValue;
    this.parent.refreshLabels();
  }
  get alignment() {
    return getLabelAlignmentName(this.material.uniforms.labelAlignment.value);
  }
  set alignment(v) {
    this.material.uniforms.labelAlignment.value = LabelAlignmentMap[v] ?? LabelAlignmentMap.center;
  }
  get baseline() {
    return getLabelBaselineName(this.material.uniforms.labelBaseline.value);
  }
  set baseline(v) {
    this.material.uniforms.labelBaseline.value = LabelBaselineMap[v] ?? LabelBaselineMap.top;
  }
  get offset() {
    return this.material.uniforms.labelOffset.value;
  }
  set offset(v) {
    if (!v || !Number.isFinite(v.x) || !Number.isFinite(v.y)) {
      return;
    }
    this.material.uniforms.labelOffset.value.set(v.x, v.y);
  }
  get near() {
    if (this.parent?.userData?.uniforms?.labelNear) {
      return this.parent.userData.uniforms.labelNear.value;
    }
    return this.userData.near;
  }
  set near(v) {
    const nextValue = sanitizeLabelNearDistance(v);
    this.userData.near = nextValue;
    if (!this.material?.uniforms?.labelNear) {
      return;
    }
    if (this.material.uniforms.labelNear.value === nextValue) {
      return;
    }
    this.material.uniforms.labelNear.value = nextValue;
  }
  static parse(size2, data, options = {}) {
    const atlas = buildTextAtlas(data.nodes, options.degrees || [], options);
    if (!atlas) {
      return Promise.resolve(null);
    }
    const { canvas, entries } = atlas;
    const quadVerts = new Float32Array([
      -1,
      -1,
      0,
      1,
      -1,
      0,
      -1,
      1,
      0,
      1,
      1,
      0
    ]);
    const quadUVs = new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]);
    const quadIdx = [0, 1, 2, 2, 1, 3];
    const geometry = new import_three7.InstancedBufferGeometry();
    geometry.setAttribute("position", new import_three7.BufferAttribute(quadVerts, 3));
    geometry.setAttribute("uv", new import_three7.BufferAttribute(quadUVs, 2));
    geometry.setIndex(quadIdx);
    const sources = [];
    const colors = [];
    const labelUVs = [];
    const aspectRatios = [];
    const pointSizes = [];
    const selectionOrder = buildLabelSelectionOrder(
      entries,
      options.adjacency || [],
      data.nodes,
      options.degrees || []
    );
    const selectionRanksByLabelId = buildSelectionRanks(entries, selectionOrder);
    const selectionRanks = [];
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      const x = entry.nodeIndex % size2 / size2;
      const y = Math.floor(entry.nodeIndex / size2) / size2;
      const z = entry.nodeIndex + 1;
      sources.push(x, y, z);
      colors.push(...getNodeColorComponents(data.nodes[entry.nodeIndex]));
      labelUVs.push(
        entry.atlasUV.u,
        entry.atlasUV.v,
        entry.atlasUV.uw,
        entry.atlasUV.uh
      );
      aspectRatios.push(entry.aspectRatio);
      pointSizes.push(entry.pointSize);
      selectionRanks.push(selectionRanksByLabelId[entry.labelId]);
    }
    geometry.setAttribute(
      "source",
      new import_three7.InstancedBufferAttribute(new Float32Array(sources), 3)
    );
    geometry.setAttribute(
      "color",
      new import_three7.InstancedBufferAttribute(new Float32Array(colors), 3)
    );
    geometry.setAttribute(
      "labelUV",
      new import_three7.InstancedBufferAttribute(new Float32Array(labelUVs), 4)
    );
    geometry.setAttribute(
      "aspectRatio",
      new import_three7.InstancedBufferAttribute(new Float32Array(aspectRatios), 1)
    );
    geometry.setAttribute(
      "pointSize",
      new import_three7.InstancedBufferAttribute(new Float32Array(pointSizes), 1)
    );
    geometry.setAttribute(
      "selectionRank",
      new import_three7.InstancedBufferAttribute(new Float32Array(selectionRanks), 1)
    );
    geometry.instanceCount = entries.length;
    const texture = configureAtlasTexture(new import_three7.CanvasTexture(canvas), options);
    return Promise.resolve({
      geometry,
      texture,
      entries,
      fontFamily: options.fontFamily || DEFAULT_FONT_FAMILY,
      fontSize: sanitizeLabelFontSize(options.fontSize)
    });
  }
};

// src/registry.js
var Registry = class {
  map = {};
  constructor(list) {
    if (list && list.length > 0) {
      for (let i = 0; i < list.length; i++) {
        this.set(i, list[i]);
      }
    }
  }
  get(id) {
    return this.map[id];
  }
  set(index, item) {
    if (item.id !== "undefined") {
      this.map[item.id] = index;
    }
  }
  clear() {
    this.map = {};
  }
};

// src/hit.js
var import_three8 = require("three");

// src/shaders/hit.js
var hit = {
  vertexShader: `
    uniform float sizeAttenuation;
    uniform float frustumSize;
    uniform float is2D;
    uniform float nodeRadius;
    uniform float nodeScale;
    uniform float hitScale;
    uniform float uBeginning;
    uniform float uEnding;
    uniform float uNodeAmount;
    uniform sampler2D texturePositions;

    attribute float pointSize;

    varying vec3 vColor;
    varying float vDistance;

    void main() {

      float nodeIndex  = position.z - 1.0;
      float rangeStart = uBeginning * uNodeAmount;
      float rangeEnd   = uEnding   * uNodeAmount;
      float inRange    = step( rangeStart, nodeIndex ) * ( 1.0 - step( rangeEnd, nodeIndex ) );

      if ( inRange < 0.5 ) {
        gl_PointSize = 0.0;
        gl_Position  = vec4( 0.0, 0.0, 10000.0, 1.0 );
        return;
      }

      vec4 texel = texture2D( texturePositions, position.xy );
      vec3 vPosition = texel.xyz;
      vPosition.z *= 1.0 - is2D;

      vec4 mvPosition = modelViewMatrix * vec4( vPosition, 1.0 );

      gl_PointSize = nodeRadius * pointSize * nodeScale;
      gl_PointSize *= mix( 1.0, frustumSize / - mvPosition.z, sizeAttenuation );
      gl_PointSize *= hitScale;

      vDistance = 1.0 / - mvPosition.z;

      float r = mod( position.z, 255.0 ) / 255.0;
      float g = mod( floor( position.z / 255.0 ), 255.0 ) / 255.0;
      float b = mod( floor( position.z / pow( 255.0, 2.0 ) ), 255.0 ) / 255.0;
      vColor = vec3( r, g, b );

      gl_Position = projectionMatrix * mvPosition;

    }
  `,
  fragmentShader: `
    uniform float sizeAttenuation;
    uniform float frustumSize;

    varying vec3 vColor;
    varying float vDistance;

    ${circle}

    void main() {
      vec2 uv = 2.0 * vec2( gl_PointCoord ) - 1.0;
      float t = circle( uv, vec2( 0.0, 0.0 ), 0.5, 0.0 );
      gl_FragColor = vec4( vColor, t );
    }
  `
};
var hit_default = hit;

// src/hit.js
var color2 = new import_three8.Color();
var Hit = class {
  parent = null;
  renderTarget = new import_three8.WebGLRenderTarget(1, 1);
  width = 1;
  height = 1;
  ratio = 1;
  material = null;
  helper = null;
  constructor(fdg) {
    this.parent = fdg;
    this.helper = new import_three8.Sprite(new import_three8.SpriteMaterial({
      map: this.renderTarget.texture
    }));
    this.material = new import_three8.ShaderMaterial({
      uniforms: {
        hitScale: { value: 2 }
      },
      vertexShader: hit_default.vertexShader,
      fragmentShader: hit_default.fragmentShader,
      transparent: true
    });
  }
  inherit(mesh) {
    this.material.uniforms = {
      ...this.material.uniforms,
      ...mesh.material.uniforms
    };
  }
  setSize(width, height) {
    const { helper, ratio, renderTarget } = this;
    const w = width * ratio;
    const h = height * ratio;
    if (this.width !== width || this.height !== height) {
      this.width = width;
      this.height = height;
      renderTarget.setSize(w, h);
      helper.scale.set(w, h, 1);
    }
  }
  compute(renderer, camera) {
    const { points: points2 } = this.parent;
    const renderTarget = renderer.getRenderTarget();
    const material = points2.material;
    const alpha = renderer.getClearAlpha();
    const autoClear = renderer.autoClear;
    renderer.getClearColor(color2);
    points2.updateWorldMatrix(true, false);
    try {
      points2.material = this.material;
      renderer.setRenderTarget(this.renderTarget);
      renderer.setClearColor(0, 0);
      renderer.autoClear = false;
      renderer.clear(true, true, false);
      renderer.render(points2, camera);
    } finally {
      points2.material = material;
      renderer.autoClear = autoClear;
      renderer.setRenderTarget(renderTarget);
      renderer.setClearColor(color2, alpha);
    }
  }
  dispose() {
    if (!this.material) return;
    this.parent = null;
    this.renderTarget.dispose();
    this.width = 1;
    this.height = 1;
    this.ratio = 1;
    this.material.dispose();
    this.helper.material.dispose();
    this.material = null;
    this.helper = null;
  }
};

// src/inline-worker-factory.js
function createWorkerCode(wasmUrl) {
  return `
let wasmModule = null;
let wasmReady = false;
const MAX_TEXTURE_SIZE = 4096;
const MAX_BUFFER_BYTES = 512 * 1024 * 1024;

class InputValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'InputValidationError';
  }
}

class WasmMemoryError extends Error {
  constructor(message) {
    super(message);
    this.name = 'WasmMemoryError';
  }
}

function buildLinkTextureData(links, nodeAmount, textureSize) {
  const totalElements = textureSize * textureSize;
  const linksData = new Float32Array(totalElements * 4);
  const linkRangesData = new Float32Array(totalElements * 4);
  const linksByNode = Array.from({ length: nodeAmount }, () => []);
  const packedLinks = [];

  for (let i = 0; i < links.length; i++) {
    const link = links[i];
    const sourceIndex = link.sourceIndex;
    const targetIndex = link.targetIndex;
    const isValid =
      Number.isInteger(sourceIndex) &&
      Number.isInteger(targetIndex) &&
      sourceIndex >= 0 &&
      targetIndex >= 0 &&
      sourceIndex < nodeAmount &&
      targetIndex < nodeAmount;

    if (!isValid) {
      continue;
    }

    linksByNode[sourceIndex].push(link);
    if (targetIndex !== sourceIndex) {
      linksByNode[targetIndex].push(link);
    }
  }

  for (let i = 0; i < nodeAmount; i++) {
    const incident = linksByNode[i];
    const rangeOffset = i * 4;
    linkRangesData[rangeOffset + 0] = packedLinks.length;
    linkRangesData[rangeOffset + 1] = incident.length;

    for (let j = 0; j < incident.length; j++) {
      packedLinks.push(incident[j]);
    }
  }

  if (packedLinks.length > totalElements) {
    throw new Error(
      \`Packed links (\${packedLinks.length}) exceed texture capacity (\${totalElements}).\`
    );
  }

  for (let i = 0; i < packedLinks.length; i++) {
    const link = packedLinks[i];
    const sourceIndex = link.sourceIndex;
    const targetIndex = link.targetIndex;
    const linkOffset = i * 4;

    linksData[linkOffset + 0] = (sourceIndex % textureSize) / textureSize;
    linksData[linkOffset + 1] = Math.floor(sourceIndex / textureSize) / textureSize;
    linksData[linkOffset + 2] = (targetIndex % textureSize) / textureSize;
    linksData[linkOffset + 3] = Math.floor(targetIndex / textureSize) / textureSize;
  }

  return {
    linksData,
    linkRangesData,
    packedLinkAmount: packedLinks.length,
  };
}

function getPackedLinkRequirement(links, nodeAmount) {
  let packed = 0;
  for (let i = 0; i < links.length; i++) {
    const link = links[i];
    if (!link || typeof link !== 'object') {
      continue;
    }
    const sourceIndex = link.sourceIndex;
    const targetIndex = link.targetIndex;
    const isValid =
      Number.isInteger(sourceIndex) &&
      Number.isInteger(targetIndex) &&
      sourceIndex >= 0 &&
      targetIndex >= 0 &&
      sourceIndex < nodeAmount &&
      targetIndex < nodeAmount;

    if (!isValid) {
      continue;
    }

    packed += sourceIndex === targetIndex ? 1 : 2;
  }
  return packed;
}

function validateInput(data) {
  const { nodes, links, textureSize, frustumSize } = data;

  if (!Array.isArray(nodes)) {
    throw new InputValidationError('Invalid input: nodes must be an array');
  }
  if (!Array.isArray(links)) {
    throw new InputValidationError('Invalid input: links must be an array');
  }
  if (!Number.isInteger(textureSize) || textureSize <= 0) {
    throw new InputValidationError('Invalid input: textureSize must be a positive integer');
  }
  if (textureSize > MAX_TEXTURE_SIZE) {
    throw new InputValidationError(
      'Invalid input: textureSize ' + textureSize + ' exceeds max ' + MAX_TEXTURE_SIZE
    );
  }
  if ((textureSize & (textureSize - 1)) !== 0) {
    throw new InputValidationError('Invalid input: textureSize must be a power of 2');
  }
  if (!Number.isFinite(frustumSize) || frustumSize <= 0) {
    throw new InputValidationError('Invalid input: frustumSize must be a finite positive number');
  }

  const totalElements = textureSize * textureSize;
  const nodesDataSize = nodes.length * 4 * 4;
  const linksDataSize = links.length * 2 * 4;
  const positionsSize = totalElements * 4 * 4;
  const linksTextureSize = totalElements * 4 * 4;
  const linkRangesTextureSize = totalElements * 4 * 4;
  const requiredPackedLinks = getPackedLinkRequirement(links, nodes.length);
  const totalBytes =
    nodesDataSize + linksDataSize + positionsSize + linksTextureSize + linkRangesTextureSize;

  if (requiredPackedLinks > totalElements) {
    throw new InputValidationError(
      'Packed links (' + requiredPackedLinks + ') exceed texture capacity (' + totalElements + ')'
    );
  }
  if (totalBytes > MAX_BUFFER_BYTES) {
    throw new WasmMemoryError(
      'Input requires ' + totalBytes + ' bytes, exceeding ' + MAX_BUFFER_BYTES + ' byte worker limit'
    );
  }

  return {
    totalElements,
    nodesDataSize,
    linksDataSize,
    positionsSize,
    linksTextureSize,
    linkRangesTextureSize,
  };
}

function formatProcessingError(error) {
  if (error instanceof InputValidationError) {
    return { type: 'validation', message: error.message };
  }
  if (error instanceof WasmMemoryError) {
    return { type: 'memory', message: error.message };
  }

  const message = error && error.message ? error.message : String(error);
  if (/out of memory|memory access|WebAssembly\\.Memory|allocation/i.test(message)) {
    return { type: 'memory', message: 'WASM memory failure: ' + message };
  }
  return { type: 'processing', message };
}

/**
 * Initialize WASM module using provided URL
 */
async function initWasm() {
  if (wasmReady) return;
  
  try {
    // Load WASM module using the provided URL
    const wasmResponse = await fetch('${wasmUrl}');
    if (!wasmResponse.ok) {
      throw new Error(\`Failed to fetch WASM: \${wasmResponse.status}\`);
    }
    const wasmBytes = await wasmResponse.arrayBuffer();
    
    // AssemblyScript WASM modules need proper imports based on wasm-objdump output
    const imports = {
      env: {
        // env.seed: () -> f64 (for random number generation)
        seed: () => Math.random(),
        
        // env.abort: (i32, i32, i32, i32) -> nil (for error handling)
        abort: (message, fileName, line, column) => {
          const error = new Error(\`AssemblyScript abort: \${message} at \${fileName}:\${line}:\${column}\`);
          console.error(error);
          throw error;
        }
      },
      'texture-processor': {
        // texture-processor.__heap_base: global i32
        __heap_base: new WebAssembly.Global({ value: 'i32', mutable: false }, 1024)
      }
    };
    
    const wasmInstance = await WebAssembly.instantiate(wasmBytes, imports);
    
    wasmModule = wasmInstance.instance;
    wasmReady = true;
    
    self.postMessage({
      type: 'wasm-ready',
      success: true
    });
  } catch (error) {
    console.warn('WASM loading failed:', error);
    self.postMessage({
      type: 'wasm-ready',
      success: false,
      error: error.message
    });
  }
}

/**
 * Process texture data using WASM
 */
async function processTextures(data) {
  const {
    nodes,
    links,
    textureSize,
    frustumSize,
    requestId
  } = data;
  
  if (!wasmReady) {
    await initWasm();
  }
  
  if (!wasmReady) {
    throw new Error('WASM module failed to initialize');
  }
  
  const startTime = performance.now();
  
  try {
    const {
      totalElements,
      nodesDataSize,
      linksDataSize,
      positionsSize,
      linksTextureSize,
      linkRangesTextureSize,
    } = validateInput(data);
    
    const { allocateMemory, freeMemory, processTextures, memory } = wasmModule.exports;
    if (!allocateMemory || !freeMemory || !processTextures || !memory) {
      throw new Error('WASM exports are missing required texture processing functions');
    }

    let packedLinkAmount = 0;
    let nodesDataPtr = 0;
    let linksDataPtr = 0;
    let positionsPtr = 0;
    let linksTexturePtr = 0;
    let linkRangesTexturePtr = 0;
    let positionsResult = null;
    let linksResult = null;
    let linkRangesResult = null;
    
    try {
      nodesDataPtr = allocateMemory(nodesDataSize);
      linksDataPtr = allocateMemory(linksDataSize);
      positionsPtr = allocateMemory(positionsSize);
      linksTexturePtr = allocateMemory(linksTextureSize);
      linkRangesTexturePtr = allocateMemory(linkRangesTextureSize);
    
      // Prepare and copy node data
      const wasmMemory = new Uint8Array(memory.buffer);
      const nodesFloat32 = new Float32Array(nodes.length * 4);
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        const offset = i * 4;
        nodesFloat32[offset + 0] = typeof node.x !== 'undefined' ? node.x : NaN;
        nodesFloat32[offset + 1] = typeof node.y !== 'undefined' ? node.y : NaN;
        nodesFloat32[offset + 2] = typeof node.z !== 'undefined' ? node.z : NaN;
        nodesFloat32[offset + 3] = node.isStatic ? 1.0 : 0.0;
      }
      wasmMemory.set(new Uint8Array(nodesFloat32.buffer), nodesDataPtr);
      
      // Prepare and copy links data
      const linksInt32 = new Int32Array(links.length * 2);
      for (let i = 0; i < links.length; i++) {
        const link = links[i];
        const offset = i * 2;
        linksInt32[offset + 0] = link.sourceIndex;
        linksInt32[offset + 1] = link.targetIndex;
      }
      wasmMemory.set(new Uint8Array(linksInt32.buffer), linksDataPtr);
      
      // Process textures in WASM
      packedLinkAmount = processTextures(
        nodesDataPtr,
        nodes.length,
        linksDataPtr,
        links.length,
        textureSize,
        positionsPtr,
        linksTexturePtr,
        linkRangesTexturePtr,
        frustumSize
      );

      if (packedLinkAmount < 0) {
        throw new Error('Packed links exceed texture capacity');
      }

      // Extract results
      const positionsData = new Float32Array(memory.buffer, positionsPtr, totalElements * 4);
      const linksTextureData = new Float32Array(memory.buffer, linksTexturePtr, totalElements * 4);
      const linkRangesTextureData = new Float32Array(memory.buffer, linkRangesTexturePtr, totalElements * 4);
      
      // Copy results to transferable buffers
      positionsResult = new Float32Array(positionsData);
      linksResult = new Float32Array(linksTextureData);
      linkRangesResult = new Float32Array(linkRangesTextureData);
    } finally {
      if (linkRangesTexturePtr) freeMemory(linkRangesTexturePtr);
      if (linksTexturePtr) freeMemory(linksTexturePtr);
      if (positionsPtr) freeMemory(positionsPtr);
      if (linksDataPtr) freeMemory(linksDataPtr);
      if (nodesDataPtr) freeMemory(nodesDataPtr);
    }
    
    const processingTime = performance.now() - startTime;
    
    // Send results back to main thread
    self.postMessage({
      type: 'texture-processed',
      requestId,
      success: true,
      data: {
        positions: positionsResult,
        links: linksResult,
        linkRanges: linkRangesResult,
        packedLinkAmount,
        processingTime,
        memoryUsage: memory.buffer.byteLength
      }
    }, [positionsResult.buffer, linksResult.buffer, linkRangesResult.buffer]);
    
  } catch (error) {
    const { type, message } = formatProcessingError(error);
    self.postMessage({
      type: 'texture-processed',
      requestId,
      success: false,
      error: message,
      errorType: type
    });
  }
}

/**
 * Fallback processing without WASM
 */
function processFallback(data) {
  const {
    nodes,
    links,
    textureSize,
    frustumSize,
    requestId
  } = data;
  
  const startTime = performance.now();
  
  try {
    const { totalElements } = validateInput(data);
    const positionsData = new Float32Array(totalElements * 4);
    
    // Process positions
    for (let i = 0; i < totalElements; i++) {
      const baseIndex = i * 4;
      
      if (i < nodes.length) {
        const node = nodes[i];
        const x = typeof node.x !== 'undefined' ? node.x : (Math.random() * 2 - 1);
        const y = typeof node.y !== 'undefined' ? node.y : (Math.random() * 2 - 1);
        const z = typeof node.z !== 'undefined' ? node.z : (Math.random() * 2 - 1);
        
        positionsData[baseIndex + 0] = x;
        positionsData[baseIndex + 1] = y;
        positionsData[baseIndex + 2] = z;
        positionsData[baseIndex + 3] = node.isStatic ? 1 : 0;
      } else {
        const farAway = frustumSize * 10;
        positionsData[baseIndex + 0] = farAway;
        positionsData[baseIndex + 1] = farAway;
        positionsData[baseIndex + 2] = farAway;
        positionsData[baseIndex + 3] = 0;
      }
    }
    
    const linkTextureData = buildLinkTextureData(links, nodes.length, textureSize);
    
    const processingTime = performance.now() - startTime;
    
    self.postMessage({
      type: 'texture-processed',
      requestId,
      success: true,
      data: {
        positions: positionsData,
        links: linkTextureData.linksData,
        linkRanges: linkTextureData.linkRangesData,
        packedLinkAmount: linkTextureData.packedLinkAmount,
        processingTime,
        memoryUsage: 0
      }
    }, [positionsData.buffer, linkTextureData.linksData.buffer, linkTextureData.linkRangesData.buffer]);
    
  } catch (error) {
    const { type, message } = formatProcessingError(error);
    self.postMessage({
      type: 'texture-processed',
      requestId,
      success: false,
      error: message,
      errorType: type
    });
  }
}

// Message handler
self.onmessage = function(event) {
  const { type, data } = event.data;
  
  switch (type) {
    case 'init':
      initWasm();
      break;
      
    case 'process-textures':
      if (data.useWasm && wasmReady) {
        processTextures(data);
      } else {
        processFallback(data);
      }
      break;
      
    case 'check-wasm':
      self.postMessage({
        type: 'wasm-status',
        ready: wasmReady
      });
      break;
      
    default:
      self.postMessage({
        type: 'error',
        error: \`Unknown message type: \${type}\`
      });
  }
};

// Initialize WASM on worker start
initWasm();
`;
}
function createInlineWorker(wasmUrl) {
  const workerCode = createWorkerCode(wasmUrl);
  const blob = new Blob([workerCode], { type: "application/javascript" });
  const workerUrl = URL.createObjectURL(blob);
  try {
    return new Worker(workerUrl);
  } finally {
    URL.revokeObjectURL(workerUrl);
  }
}

// src/texture-worker-manager.js
var import_meta = {};
var TextureWorkerManager = class {
  constructor() {
    this.worker = null;
    this.initialization = null;
    this.resolveInit = null;
    this.isWorkerReady = false;
    this.isWasmReady = false;
    this.requestId = 0;
    this.pendingRequests = /* @__PURE__ */ new Map();
    this.workerSupported = typeof Worker !== "undefined";
  }
  /**
   * Resolve WASM URL for different environments
   * @returns {string} URL to WASM file
   */
  resolveWasmUrl() {
    try {
      if (typeof import_meta !== "undefined" && import_meta.url) {
        return new URL("../build/texture-processor.wasm", import_meta.url).href;
      }
    } catch (e) {
    }
    const devPaths = [
      "./build/texture-processor.wasm",
      "../build/texture-processor.wasm",
      "./texture-processor.wasm"
    ];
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
      console.warn("Failed to initialize texture worker:", error);
      return Promise.resolve(false);
    }
    this.worker = worker;
    this.initialization = new Promise((resolve) => {
      this.resolveInit = resolve;
    });
    worker.onmessage = ({ data }) => {
      if (this.worker === worker) this.handleWorkerMessage(data);
    };
    worker.onerror = worker.onmessageerror = (error) => {
      if (this.worker !== worker) return;
      console.warn("Texture worker error:", error);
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
      case "wasm-ready":
        this.isWasmReady = success;
        this.isWorkerReady = true;
        this.resolveInit?.(true);
        this.resolveInit = null;
        break;
      case "texture-processed":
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
      case "error":
        console.error("Worker error:", error);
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
      throw new Error("Worker not ready");
    }
    const requestId = ++this.requestId;
    return new Promise((resolve, reject) => {
      this.pendingRequests.set(requestId, { resolve, reject });
      this.worker.postMessage({
        type: "process-textures",
        data: {
          ...data,
          requestId,
          useWasm: this.isWasmReady && data.useWasm !== false
        }
      });
      setTimeout(() => {
        if (this.pendingRequests.has(requestId)) {
          this.pendingRequests.delete(requestId);
          reject(new Error("Texture processing timeout"));
        }
      }, 3e4);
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
      this.pendingRequests.forEach((request) => {
        request.reject(new Error("Worker disposed"));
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
};

// src/index.js
var color3 = new import_three9.Color();
var position = new import_three9.Vector3();
var size = new import_three9.Vector2();
var drawingBufferSize = new import_three9.Vector2();
var LineCaps = ["round", "butt", "square"];
var LineCapsMap = {
  round: 0,
  butt: 1,
  square: 2
};
var DEFAULT_LABEL_FONT_FAMILY = "Arial, sans-serif";
var buffers = {
  int: new Uint8ClampedArray(4),
  float: new Float32Array(4)
};
function buildLinkTextureData(preparedLinks, nodeAmount, size2) {
  const totalElements = size2 * size2;
  const linksData = new Float32Array(totalElements * 4);
  const linkRangesData = new Float32Array(totalElements * 4);
  const linksByNode = Array.from({ length: nodeAmount }, () => []);
  const packedLinks = [];
  for (let i = 0; i < preparedLinks.length; i++) {
    const link2 = preparedLinks[i];
    const sourceIndex = link2.sourceIndex;
    const targetIndex = link2.targetIndex;
    const isValid = Number.isInteger(sourceIndex) && Number.isInteger(targetIndex) && sourceIndex >= 0 && targetIndex >= 0 && sourceIndex < nodeAmount && targetIndex < nodeAmount;
    if (!isValid) {
      continue;
    }
    linksByNode[sourceIndex].push(link2);
    if (targetIndex !== sourceIndex) {
      linksByNode[targetIndex].push(link2);
    }
  }
  for (let i = 0; i < nodeAmount; i++) {
    const rangeOffset = i * 4;
    const incident = linksByNode[i];
    linkRangesData[rangeOffset + 0] = packedLinks.length;
    linkRangesData[rangeOffset + 1] = incident.length;
    for (let j = 0; j < incident.length; j++) {
      packedLinks.push(incident[j]);
    }
  }
  if (packedLinks.length > totalElements) {
    throw new Error(
      `Packed links (${packedLinks.length}) exceed texture capacity (${totalElements}).`
    );
  }
  for (let i = 0; i < packedLinks.length; i++) {
    const link2 = packedLinks[i];
    const sourceIndex = link2.sourceIndex;
    const targetIndex = link2.targetIndex;
    const linkOffset = i * 4;
    linksData[linkOffset + 0] = sourceIndex % size2 / size2;
    linksData[linkOffset + 1] = Math.floor(sourceIndex / size2) / size2;
    linksData[linkOffset + 2] = targetIndex % size2 / size2;
    linksData[linkOffset + 3] = Math.floor(targetIndex / size2) / size2;
  }
  return {
    linksData,
    linkRangesData,
    packedLinkAmount: packedLinks.length
  };
}
function bindWebGLTextures(graph) {
  const positions2 = graph.getTexture("positions");
  for (const child of graph.children) {
    const uniforms = child.material?.uniforms;
    if (uniforms?.texturePositions) uniforms.texturePositions.value = positions2;
    if (uniforms?.textureTargetPositions) {
      uniforms.textureTargetPositions.value = graph.userData.textures.targetPositions;
    }
  }
}
function canPick(points2) {
  for (let object = points2; object; object = object.parent) {
    if (!object.visible) return false;
  }
  return !!points2;
}
function disposeGraphData(graph) {
  const { gpgpu, textures, webgpu } = graph.userData;
  webgpu?.dispose();
  graph.userData.webgpu = null;
  for (const child of [...graph.children]) {
    graph.remove(child);
    if (child.dispose && child.dispose !== import_three9.Object3D.prototype.dispose) {
      child.dispose();
    } else {
      child.dispose?.();
      child.geometry?.dispose();
      child.material?.uniforms?.textureAtlas?.value?.dispose();
      child.material?.dispose();
    }
  }
  if (gpgpu) {
    for (const variable of gpgpu.variables) {
      variable.material.dispose();
    }
    gpgpu.dispose();
    graph.userData.gpgpu = null;
    graph.userData.variables = null;
  } else {
    textures?.positions?.dispose();
    textures?.velocities?.dispose();
  }
  textures?.links?.dispose();
  textures?.linkRanges?.dispose();
  textures?.targetPositions?.dispose();
  graph.userData.textures = null;
}
var ForceDirectedGraph = class extends import_three9.Group {
  ready = false;
  /**
   * @param {THREE.WebGLRenderer|THREE.WebGPURenderer} renderer - the three.js renderer referenced to create the render targets
   * @param {Object} [data] - optional data to automatically set the data of the graph
   */
  constructor(renderer, data) {
    super();
    this.userData.registry = new Registry();
    this.userData.renderer = renderer;
    this.userData.uniforms = {
      decay: { value: 1 },
      alpha: { value: 1 },
      is2D: { value: false },
      time: { value: 0 },
      size: { value: 64 },
      maxSpeed: { value: 10 },
      timeStep: { value: 1 },
      damping: { value: 0.7 },
      repulsion: { value: -0.3 },
      springLength: { value: 2 },
      stiffness: { value: 0.1 },
      gravity: { value: 0.1 },
      pinStrength: { value: 0 },
      nodeRadius: { value: 1 },
      nodeScale: { value: 8 },
      sizeAttenuation: { value: true },
      frustumSize: { value: 100 },
      linksInheritColor: { value: false },
      labelsInheritColor: { value: false },
      pointsInheritColor: { value: true },
      pointColor: { value: new import_three9.Color(1, 1, 1) },
      linkColor: { value: new import_three9.Color(1, 1, 1) },
      labelColor: { value: new import_three9.Color(0, 0, 0) },
      linecap: { value: LineCapsMap.round },
      linewidth: { value: 1 },
      opacity: { value: 1 },
      pixelRatio: { value: 1 },
      resolution: { value: new import_three9.Vector2(1, 1) },
      uBeginning: { value: 0 },
      uEnding: { value: 1 },
      uNodeAmount: { value: 0 },
      obscurity: { value: 0 },
      labelAlignment: { value: 0 },
      labelBaseline: { value: 1 },
      labelFontSize: { value: 24 },
      labelNear: { value: 0 },
      labelOffset: { value: new import_three9.Vector2(0, 0) }
    };
    this.userData.labelFontFamily = DEFAULT_LABEL_FONT_FAMILY;
    this.userData.hit = renderer?.isWebGPURenderer ? null : new Hit(this);
    this.userData.workerManager = new TextureWorkerManager();
    if (data) {
      this.set(data).catch((error) => {
        console.warn("Force Directed Graph:", error);
      });
    }
  }
  static getPotSize = getPotSize;
  static Properties = [
    "decay",
    "alpha",
    "is2D",
    "time",
    "size",
    "maxSpeed",
    "timeStep",
    "damping",
    "repulsion",
    "springLength",
    "stiffness",
    "gravity",
    "pinStrength",
    "nodeRadius",
    "nodeScale",
    "sizeAttenuation",
    "frustumSize",
    "linksInheritColor",
    "labelsInheritColor",
    "pointsInheritColor",
    "pointColor",
    "linkColor",
    "labelColor",
    "linecap",
    "linewidth",
    "opacity",
    "blending",
    "obscurity"
  ];
  /**
   * @param {Object} data - Object with nodes and links properties based on https://observablehq.com/@d3/force-directed-graph-component
   * @param {Function} callback
   * @description Set the data to an instance of force directed graph. Because of the potential large amount of data this function runs on a request animation frame and returns a promise (or a passed callback) to give indication when the graph is ready to be rendered.
   * @returns {Promise} Resolves when ready; rejects with the original loading error.
   */
  async set(data, callback) {
    const scope = this;
    const { registry, renderer, uniforms } = this.userData;
    let packedLinkAmount = 0;
    this.ready = false;
    this.userData.data = data;
    registry.clear();
    disposeGraphData(this);
    this.userData.labels = null;
    this.userData.labelRefreshToken = (this.userData.labelRefreshToken || 0) + 1;
    const size2 = getPotSize(Math.max(data.nodes.length, data.links.length * 2));
    uniforms.size.value = size2;
    function createTexture() {
      const texture = new import_three9.DataTexture(
        new Float32Array(size2 * size2 * 4),
        size2,
        size2,
        import_three9.RGBAFormat,
        import_three9.FloatType
      );
      texture.needsUpdate = true;
      return texture;
    }
    const textures = {
      positions: createTexture(),
      velocities: createTexture(),
      links: createTexture(),
      linkRanges: createTexture(),
      targetPositions: createTexture()
    };
    this.userData.textures = textures;
    const isCurrent = () => scope.userData.textures === textures;
    await each(data.nodes, (node, i) => {
      if (isCurrent()) registry.set(i, node);
    });
    if (!isCurrent()) return;
    await fill();
    if (!isCurrent()) return;
    await setup();
    if (!isCurrent()) return;
    await generate();
    if (!isCurrent()) return;
    if (!this.userData.webgpu) bindWebGLTextures(this);
    this.ready = true;
    callback?.();
    async function fill() {
      const { workerManager } = scope.userData;
      const preparedLinks = data.links.map((link2) => {
        const sourceIndex = registry.get(link2.source);
        const targetIndex = registry.get(link2.target);
        link2.sourceIndex = sourceIndex;
        link2.targetIndex = targetIndex;
        return {
          ...link2,
          sourceIndex,
          targetIndex
        };
      });
      const nodeDegrees = new Array(data.nodes.length).fill(0);
      const nodeAdjacency = Array.from({ length: data.nodes.length }, () => []);
      for (let i = 0; i < preparedLinks.length; i++) {
        const link2 = preparedLinks[i];
        if (!Number.isInteger(link2.sourceIndex) || !Number.isInteger(link2.targetIndex) || link2.sourceIndex < 0 || link2.targetIndex < 0 || link2.sourceIndex >= data.nodes.length || link2.targetIndex >= data.nodes.length) {
          continue;
        }
        nodeDegrees[link2.sourceIndex] += 1;
        nodeDegrees[link2.targetIndex] += 1;
        nodeAdjacency[link2.sourceIndex].push(link2.targetIndex);
        if (link2.targetIndex !== link2.sourceIndex) {
          nodeAdjacency[link2.targetIndex].push(link2.sourceIndex);
        }
      }
      scope.userData.nodeDegrees = nodeDegrees;
      scope.userData.nodeAdjacency = nodeAdjacency;
      if (!workerManager.isReady()) {
        await workerManager.init();
        if (!isCurrent()) return;
      }
      if (workerManager.isReady()) {
        try {
          const result = await workerManager.processTextures({
            nodes: data.nodes,
            links: preparedLinks,
            textureSize: size2,
            frustumSize: uniforms.frustumSize.value
          });
          textures.positions.image.data.set(result.positions);
          textures.links.image.data.set(result.links);
          textures.linkRanges.image.data.set(result.linkRanges);
          packedLinkAmount = result.packedLinkAmount;
          fillTargetPositions();
          console.log(
            `Texture processing completed in ${result.processingTime.toFixed(2)}ms using ${workerManager.isWasmAvailable() ? "WASM" : "JavaScript"}`
          );
          return Promise.resolve();
        } catch (error) {
          console.warn(
            "Worker processing failed, falling back to main thread:",
            error
          );
        }
      }
      return fillMainThread(preparedLinks);
    }
    function fillMainThread(preparedLinks) {
      const linkTextureData = buildLinkTextureData(
        preparedLinks,
        data.nodes.length,
        size2
      );
      textures.links.image.data.set(linkTextureData.linksData);
      textures.linkRanges.image.data.set(linkTextureData.linkRangesData);
      packedLinkAmount = linkTextureData.packedLinkAmount;
      return each(
        textures.positions.image.data,
        (_, i) => {
          const k = i / 4;
          const x = Math.random() * 2 - 1;
          const y = Math.random() * 2 - 1;
          const z = Math.random() * 2 - 1;
          if (k < data.nodes.length) {
            const node = data.nodes[k];
            textures.positions.image.data[i + 0] = typeof node.x !== "undefined" ? node.x : x;
            textures.positions.image.data[i + 1] = typeof node.y !== "undefined" ? node.y : y;
            textures.positions.image.data[i + 2] = typeof node.z !== "undefined" ? node.z : z;
            textures.positions.image.data[i + 3] = node.isStatic ? 1 : 0;
          } else {
            textures.positions.image.data[i + 0] = uniforms.frustumSize.value * 10;
            textures.positions.image.data[i + 1] = uniforms.frustumSize.value * 10;
            textures.positions.image.data[i + 2] = uniforms.frustumSize.value * 10;
            textures.positions.image.data[i + 3] = uniforms.frustumSize.value * 10;
          }
        },
        4
      ).then(fillTargetPositions);
    }
    function fillTargetPositions() {
      for (let k = 0; k < data.nodes.length; k++) {
        const node = data.nodes[k];
        const i = k * 4;
        const hasX = typeof node.x !== "undefined";
        const hasY = typeof node.y !== "undefined";
        const hasZ = typeof node.z !== "undefined";
        const definedCount = (hasX ? 1 : 0) + (hasY ? 1 : 0) + (hasZ ? 1 : 0);
        const hasTarget = definedCount >= 2 ? 1 : 0;
        textures.targetPositions.image.data[i + 0] = hasTarget ? node.x ?? 0 : 0;
        textures.targetPositions.image.data[i + 1] = hasTarget ? node.y ?? 0 : 0;
        textures.targetPositions.image.data[i + 2] = hasTarget ? node.z ?? 0 : 0;
        textures.targetPositions.image.data[i + 3] = hasTarget;
      }
    }
    async function setup() {
      uniforms.uNodeAmount.value = data.nodes.length;
      scope.userData.packedLinkAmount = packedLinkAmount;
      if (renderer.isWebGPURenderer) {
        const { WebGPUGraph } = await import("./webgpu.mjs");
        if (!isCurrent()) return;
        if (!renderer.hasInitialized()) await renderer.init();
        if (!isCurrent()) return;
        const backend = new WebGPUGraph(renderer, textures, uniforms);
        scope.userData.webgpu = backend;
        backend.init();
        return;
      }
      const gpgpu = new GPUComputationRenderer(size2, size2, renderer);
      const variables = {
        positions: gpgpu.addVariable(
          "texturePositions",
          simulation_default.positions,
          textures.positions
        ),
        velocities: gpgpu.addVariable(
          "textureVelocities",
          simulation_default.velocities,
          textures.velocities
        )
      };
      scope.userData.gpgpu = gpgpu;
      scope.userData.variables = variables;
      gpgpu.setVariableDependencies(variables.positions, [
        variables.positions,
        variables.velocities
      ]);
      gpgpu.setVariableDependencies(variables.velocities, [
        variables.velocities,
        variables.positions
      ]);
      variables.positions.material.uniforms.is2D = uniforms.is2D;
      variables.positions.material.uniforms.timeStep = uniforms.timeStep;
      variables.velocities.material.uniforms.alpha = uniforms.alpha;
      variables.velocities.material.uniforms.is2D = uniforms.is2D;
      variables.velocities.material.uniforms.size = uniforms.size;
      variables.velocities.material.uniforms.time = uniforms.time;
      variables.velocities.material.uniforms.nodeRadius = uniforms.nodeRadius;
      variables.velocities.material.uniforms.nodeAmount = {
        value: data.nodes.length
      };
      variables.velocities.material.uniforms.uBeginning = uniforms.uBeginning;
      variables.velocities.material.uniforms.uEnding = uniforms.uEnding;
      variables.velocities.material.uniforms.edgeAmount = {
        value: packedLinkAmount
      };
      variables.velocities.material.uniforms.maxSpeed = uniforms.maxSpeed;
      variables.velocities.material.uniforms.timeStep = uniforms.timeStep;
      variables.velocities.material.uniforms.damping = uniforms.damping;
      variables.velocities.material.uniforms.repulsion = uniforms.repulsion;
      variables.velocities.material.uniforms.textureLinks = {
        value: textures.links
      };
      variables.velocities.material.uniforms.textureLinkRanges = {
        value: textures.linkRanges
      };
      variables.velocities.material.uniforms.springLength = uniforms.springLength;
      variables.velocities.material.uniforms.stiffness = uniforms.stiffness;
      variables.velocities.material.uniforms.gravity = uniforms.gravity;
      variables.velocities.material.uniforms.pinStrength = uniforms.pinStrength;
      variables.velocities.material.uniforms.textureTargetPositions = {
        value: textures.targetPositions
      };
      variables.positions.wrapS = variables.positions.wrapT = import_three9.RepeatWrapping;
      variables.velocities.wrapS = variables.velocities.wrapT = import_three9.RepeatWrapping;
      const error = gpgpu.init();
      if (error) throw error;
    }
    async function generate() {
      const { webgpu, hit: hit2 } = scope.userData;
      const parsed = await Points.parse(size2, data);
      const geometry = await Links.parse(parsed, data);
      if (!isCurrent()) {
        parsed.atlas.dispose();
        parsed.geometry.dispose();
        geometry.dispose();
        return;
      }
      const points2 = webgpu ? webgpu.createPoints(parsed) : new Points(parsed, uniforms);
      const links2 = webgpu ? webgpu.createLinks(geometry, points2) : new Links(geometry, uniforms, points2);
      scope.add(points2, links2);
      points2.renderOrder = links2.renderOrder + 1;
      hit2?.inherit(points2);
      const result = await Labels.parse(size2, data, scope.getLabelParseOptions());
      if (!result) return;
      if (isCurrent()) {
        scope.addLabels(result);
      } else {
        result.texture.dispose();
        result.geometry.dispose();
      }
    }
  }
  addLabels(result) {
    const { uniforms, webgpu } = this.userData;
    const labels2 = new Labels(
      result,
      uniforms,
      webgpu?.createLabelMaterial(result)
    );
    labels2.renderOrder = this.points.renderOrder + 1;
    this.userData.labels = labels2;
    this.add(labels2);
    return labels2;
  }
  getLabelParseOptions() {
    const { nodeAdjacency, nodeDegrees, labelFontFamily, renderer } = this.userData;
    return {
      adjacency: nodeAdjacency || [],
      degrees: nodeDegrees || [],
      fontFamily: labelFontFamily,
      maxTextureSize: renderer?.capabilities?.maxTextureSize || renderer?.backend?.device?.limits?.maxTextureDimension2D || 16384,
      useMipmaps: renderer?.isWebGPURenderer === true || renderer?.capabilities?.isWebGL2 === true
    };
  }
  refreshLabels() {
    const { data, uniforms } = this.userData;
    if (!data || !this.ready || !this.points) {
      return Promise.resolve(null);
    }
    this.userData.labelRefreshToken = (this.userData.labelRefreshToken || 0) + 1;
    const refreshToken = this.userData.labelRefreshToken;
    return Labels.parse(
      uniforms.size.value,
      data,
      this.getLabelParseOptions()
    ).then((result) => {
      if (refreshToken !== this.userData.labelRefreshToken) {
        if (result) {
          result.texture?.dispose?.();
          result.geometry?.dispose?.();
        }
        return this.userData.labels || null;
      }
      const previousLabels = this.userData.labels;
      if (previousLabels) {
        if (!result) {
          this.remove(previousLabels);
          previousLabels.dispose();
          this.userData.labels = null;
          return null;
        }
        previousLabels.replaceData(result);
        if (this.userData.variables?.positions) {
          previousLabels.material.uniforms.texturePositions.value = this.getTexture("positions");
        }
        return previousLabels;
      }
      if (!result) {
        this.userData.labels = null;
        return null;
      }
      const nextLabels = this.addLabels(result);
      if (this.userData.variables?.positions) {
        nextLabels.material.uniforms.texturePositions.value = this.getTexture("positions");
      }
      return nextLabels;
    });
  }
  /**
   * @param {Number} time
   * @description Function to update the instance meant to be run before three.js's renderer.render method.
   * @returns {Void}
   */
  update(time) {
    if (!this.ready) {
      return this;
    }
    const { gpgpu, renderer, uniforms, webgpu } = this.userData;
    uniforms.alpha.value *= uniforms.decay.value;
    uniforms.time.value = time / 1e3;
    renderer.getSize(size);
    renderer.getDrawingBufferSize(drawingBufferSize);
    uniforms.resolution.value.copy(drawingBufferSize);
    uniforms.pixelRatio.value = size.x > 0 ? drawingBufferSize.x / size.x : 1;
    if (webgpu) {
      webgpu.compute();
      return this;
    }
    gpgpu.compute();
    bindWebGLTextures(this);
    return this;
  }
  /**
   * @param {THREE.Vector2} pointer - x, y values normalized to the camera's clipspace
   * @param {THREE.Camera} camera - the camera to reference ray casting matrices
   * @description Check to see if a point in the browser's screenspace intersects with any points in the force directed graph. If none found, then null is returned.
   * @returns {Object|Null}
   */
  intersect(pointer, camera) {
    const { hit: hit2, renderer } = this.userData;
    if (renderer.isWebGPURenderer) {
      throw new Error("WebGPURenderer requires intersectAsync(pointer, camera).");
    }
    if (!this.ready || !canPick(this.points)) return null;
    renderer.getSize(size);
    hit2.setSize(size.x, size.y);
    hit2.compute(renderer, camera);
    const x = hit2.ratio * size.x * clamp(pointer.x, 0, 1);
    const y = hit2.ratio * size.y * (1 - clamp(pointer.y, 0, 1));
    renderer.readRenderTargetPixels(
      hit2.renderTarget,
      x - 0.5,
      y - 0.5,
      1,
      1,
      buffers.int
    );
    const [r, g, b, a] = buffers.int;
    const z = 0;
    const w = 255;
    const isBlack = r === z && g === z && b === z && a === z;
    const isWhite = r === w && g === w && b === w && a === w;
    if (isBlack || isWhite) {
      return null;
    }
    const index = rgbToIndex({ r, g, b }) - 1;
    if (!this.userData.data.nodes[index]) return null;
    const point = this.getPositionFromIndex(index);
    return {
      point,
      data: this.userData.data.nodes[index]
    };
  }
  async intersectAsync(pointer, camera) {
    if (!this.ready) return null;
    const { webgpu, data } = this.userData;
    if (!webgpu) {
      const hit3 = this.intersect(pointer, camera);
      return hit3 && { data: hit3.data, point: hit3.point.clone() };
    }
    if (!canPick(this.points)) return null;
    const hit2 = await webgpu.pick(pointer, camera, this.points);
    if (!hit2 || this.userData.webgpu !== webgpu || !data.nodes[hit2.index]) return null;
    return { point: hit2.point, data: data.nodes[hit2.index] };
  }
  async getPositionFromIndexAsync(index) {
    if (!this.ready || !Number.isInteger(index) || index < 0 || index >= this.nodeCount) return;
    const { webgpu } = this.userData;
    if (!webgpu) return this.getPositionFromIndex(index)?.clone();
    const point = await webgpu.readPosition(index);
    if (this.userData.webgpu === webgpu) return point;
  }
  getTexture(name) {
    const { gpgpu, variables, webgpu } = this.userData;
    if (webgpu) return webgpu.current[name].texture;
    return gpgpu.getCurrentRenderTarget(variables[name]).texture;
  }
  getPositionFromIndex(i) {
    const { points: points2, size: size2 } = this;
    const { gpgpu, renderer, variables } = this.userData;
    if (renderer?.isWebGPURenderer) {
      throw new Error("WebGPURenderer requires getPositionFromIndexAsync(index).");
    }
    if (!points2 || !renderer || !size2) {
      console.warn(
        "Force Directed Graph:",
        "unable to calculate position without points or renderer."
      );
      return;
    }
    const index = i * 3;
    const uvs = points2.geometry.attributes.position.array;
    const uvx = Math.floor(uvs[index + 0] * size2);
    const uvy = Math.floor(uvs[index + 1] * size2);
    const renderTarget = gpgpu.getCurrentRenderTarget(variables.positions);
    renderer.readRenderTargetPixels(
      renderTarget,
      uvx,
      uvy,
      1,
      1,
      buffers.float
    );
    const [x, y, z] = buffers.float;
    position.set(x, y, z);
    return position;
  }
  setPointColorById(id, css) {
    const index = this.getIndexById(id);
    this.setPointColorFromIndex(index, css);
  }
  setPointColorFromIndex(index, css) {
    const attribute = this.points.geometry.getAttribute("color");
    const colors = attribute.array;
    color3.set(css);
    colors[3 * index + 0] = color3.r;
    colors[3 * index + 1] = color3.g;
    colors[3 * index + 2] = color3.b;
    attribute.needsUpdate = true;
  }
  updateLinksColors() {
    const { data } = this.userData;
    const ref = this.points.geometry.attributes.color.array;
    const sourceAttribute = this.links.geometry.getAttribute("sourceColor");
    const targetAttribute = this.links.geometry.getAttribute("targetColor");
    const sourceColors = sourceAttribute.array;
    const targetColors = targetAttribute.array;
    return each(data.links, (_, i) => {
      const l = data.links[i];
      const li = i * 3;
      const si = 3 * l.sourceIndex;
      const ti = 3 * l.targetIndex;
      sourceColors[li + 0] = ref[si + 0];
      sourceColors[li + 1] = ref[si + 1];
      sourceColors[li + 2] = ref[si + 2];
      targetColors[li + 0] = ref[ti + 0];
      targetColors[li + 1] = ref[ti + 1];
      targetColors[li + 2] = ref[ti + 2];
    }).then(() => {
      sourceAttribute.needsUpdate = true;
      targetAttribute.needsUpdate = true;
      return true;
    });
  }
  getIndexById(id) {
    const { registry } = this.userData;
    return registry.get(id);
  }
  getLinksById(id) {
    const { data } = this.userData;
    const index = this.getIndexById(id);
    const result = [];
    const promise = each(data.links, (link2) => {
      const { sourceIndex, targetIndex } = link2;
      if (sourceIndex === index || targetIndex === index) {
        result.push(link2);
      }
    });
    return promise.then(() => result);
  }
  getPointById(id) {
    const { data } = this.userData;
    const index = this.getIndexById(id);
    return data.nodes[index];
  }
  dispose() {
    this.ready = false;
    const { hit: hit2, workerManager } = this.userData;
    disposeGraphData(this);
    hit2?.dispose();
    if (workerManager) {
      workerManager.dispose();
    }
    this.userData = {};
    return this;
  }
  // Getters / Setters
  get decay() {
    return this.userData.uniforms.decay.value;
  }
  set decay(v) {
    this.userData.uniforms.decay.value = v;
  }
  get alpha() {
    return this.userData.uniforms.alpha.value;
  }
  set alpha(v) {
    this.userData.uniforms.alpha.value = v;
  }
  get is2D() {
    return this.userData.uniforms.is2D.value;
  }
  set is2D(v) {
    this.userData.uniforms.is2D.value = v;
  }
  get time() {
    return this.userData.uniforms.time.value;
  }
  set time(v) {
    this.userData.uniforms.time.value = v;
  }
  get size() {
    return this.userData.uniforms.size.value;
  }
  set size(v) {
    this.userData.uniforms.size.value = v;
  }
  get maxSpeed() {
    return this.userData.uniforms.maxSpeed.value;
  }
  set maxSpeed(v) {
    this.userData.uniforms.maxSpeed.value = v;
  }
  get timeStep() {
    return this.userData.uniforms.timeStep.value;
  }
  set timeStep(v) {
    this.userData.uniforms.timeStep.value = v;
  }
  get damping() {
    return this.userData.uniforms.damping.value;
  }
  set damping(v) {
    this.userData.uniforms.damping.value = v;
  }
  get repulsion() {
    return this.userData.uniforms.repulsion.value;
  }
  set repulsion(v) {
    this.userData.uniforms.repulsion.value = v;
  }
  get springLength() {
    return this.userData.uniforms.springLength.value;
  }
  set springLength(v) {
    this.userData.uniforms.springLength.value = v;
  }
  get stiffness() {
    return this.userData.uniforms.stiffness.value;
  }
  set stiffness(v) {
    this.userData.uniforms.stiffness.value = v;
  }
  get gravity() {
    return this.userData.uniforms.gravity.value;
  }
  set gravity(v) {
    this.userData.uniforms.gravity.value = v;
  }
  get pinStrength() {
    return this.userData.uniforms.pinStrength.value;
  }
  set pinStrength(v) {
    this.userData.uniforms.pinStrength.value = v;
  }
  get nodeRadius() {
    return this.userData.uniforms.nodeRadius.value;
  }
  set nodeRadius(v) {
    this.userData.uniforms.nodeRadius.value = v;
  }
  get nodeScale() {
    return this.userData.uniforms.nodeScale.value;
  }
  set nodeScale(v) {
    this.userData.uniforms.nodeScale.value = v;
  }
  get sizeAttenuation() {
    return this.userData.uniforms.sizeAttenuation.value;
  }
  set sizeAttenuation(v) {
    this.userData.uniforms.sizeAttenuation.value = v;
  }
  get frustumSize() {
    return this.userData.uniforms.frustumSize.value;
  }
  set frustumSize(v) {
    this.userData.uniforms.frustumSize.value = v;
  }
  get linksInheritColor() {
    return this.userData.uniforms.linksInheritColor.value;
  }
  set linksInheritColor(v) {
    this.userData.uniforms.linksInheritColor.value = v;
  }
  get pointsInheritColor() {
    return this.userData.uniforms.pointsInheritColor.value;
  }
  set pointsInheritColor(v) {
    this.userData.uniforms.pointsInheritColor.value = v;
  }
  get labelsInheritColor() {
    return this.userData.uniforms.labelsInheritColor.value;
  }
  set labelsInheritColor(v) {
    this.userData.uniforms.labelsInheritColor.value = v;
  }
  get pointColor() {
    return this.userData.uniforms.pointColor.value;
  }
  set pointColor(v) {
    this.userData.uniforms.pointColor.value = v;
  }
  get linksColor() {
    return this.linkColor;
  }
  set linksColor(v) {
    this.linkColor = v;
  }
  get linkColor() {
    return this.userData.uniforms.linkColor.value;
  }
  set linkColor(v) {
    this.userData.uniforms.linkColor.value = v;
  }
  get labelsColor() {
    return this.labelColor;
  }
  set labelsColor(v) {
    this.labelColor = v;
  }
  get labelColor() {
    return this.userData.uniforms.labelColor.value;
  }
  set labelColor(v) {
    this.userData.uniforms.labelColor.value = v;
  }
  get linecap() {
    const index = Math.round(this.userData.uniforms.linecap.value);
    return LineCaps[index] || "round";
  }
  set linecap(v) {
    this.userData.uniforms.linecap.value = LineCapsMap[v] ?? LineCapsMap.round;
  }
  get linewidth() {
    return this.userData.uniforms.linewidth.value;
  }
  set linewidth(v) {
    this.userData.uniforms.linewidth.value = v;
  }
  get opacity() {
    return this.userData.uniforms.opacity.value;
  }
  set opacity(v) {
    this.userData.uniforms.opacity.value = v;
  }
  get beginning() {
    return this.userData.uniforms.uBeginning.value;
  }
  set beginning(v) {
    this.userData.uniforms.uBeginning.value = v;
  }
  get ending() {
    return this.userData.uniforms.uEnding.value;
  }
  set ending(v) {
    this.userData.uniforms.uEnding.value = v;
  }
  get obscurity() {
    return this.userData.uniforms.obscurity.value;
  }
  set obscurity(v) {
    this.userData.uniforms.obscurity.value = Math.max(0, Math.min(1, v));
  }
  get blending() {
    return this.children[0].material.blending;
  }
  set blending(v) {
    for (let i = 0; i < this.children.length; i++) {
      const child = this.children[i];
      child.material.blending = v;
    }
  }
  get points() {
    return this.children[0];
  }
  get links() {
    return this.children[1];
  }
  get labels() {
    return this.userData.labels || null;
  }
  get uniforms() {
    return this.userData.uniforms;
  }
  get nodeCount() {
    return this.userData.uniforms.uNodeAmount.value;
  }
  get edgeCount() {
    return this.userData.packedLinkAmount;
  }
  /**
   * Get performance information about texture processing
   * @returns {Object} Performance statistics
   */
  getPerformanceInfo() {
    const { workerManager } = this.userData;
    return workerManager ? workerManager.getPerformanceInfo() : {
      workerSupported: false,
      workerReady: false,
      wasmReady: false,
      pendingRequests: 0
    };
  }
  /**
   * Check if worker-based processing is available
   * @returns {boolean} True if worker processing is available
   */
  isWorkerProcessingAvailable() {
    const { workerManager } = this.userData;
    return workerManager && workerManager.isReady();
  }
  /**
   * Check if WASM acceleration is available
   * @returns {boolean} True if WASM is available
   */
  isWasmAccelerationAvailable() {
    const { workerManager } = this.userData;
    return workerManager && workerManager.isWasmAvailable();
  }
};

// src/react/graph-controller.js
var import_three10 = require("three");
function createGraphController(renderer, callbacks = {}) {
  const graph = new ForceDirectedGraph(renderer);
  let options = {};
  let pending = null;
  let loading = null;
  let closed = false;
  let disposal = null;
  function applyOptions() {
    for (const key of ForceDirectedGraph.Properties) {
      if (options[key] !== void 0) {
        graph[key] = ["pointColor", "linkColor", "labelColor"].includes(key) ? new import_three10.Color(options[key]) : options[key];
      }
    }
  }
  async function drain() {
    while (pending && !closed) {
      const data = pending;
      pending = null;
      try {
        await graph.set({
          nodes: data.nodes.map((node) => ({ ...node })),
          links: data.links.map((link2) => ({ ...link2 }))
        });
        if (closed || pending) continue;
        applyOptions();
        callbacks.onReady?.(graph);
      } catch (error) {
        if (!closed && !pending) callbacks.onError?.(error);
      }
    }
  }
  return {
    graph,
    configure(nextOptions = {}) {
      options = nextOptions;
      if (!closed) applyOptions();
    },
    setData(data) {
      if (closed) return;
      pending = data;
      if (!loading) {
        loading = drain().finally(() => {
          loading = null;
        });
      }
    },
    dispose() {
      if (closed) return disposal;
      closed = true;
      pending = null;
      graph.removeFromParent();
      disposal = Promise.resolve(loading).then(() => graph.dispose());
      return disposal;
    }
  };
}

// src/react/index.js
var EMPTY_OPTIONS = {};
var CAMERA_POSITION = [0, 0, 250];
var ForceDirectedGraph2 = (0, import_react.forwardRef)(function ForceDirectedGraph3({
  data,
  createRenderer,
  options = EMPTY_OPTIONS,
  paused = false,
  controls = true,
  cameraPosition = CAMERA_POSITION,
  background = "#111827",
  pixelRatio,
  onReady,
  onError,
  className,
  style,
  ...containerProps
}, ref) {
  const container = (0, import_react.useRef)(null);
  const runtime = (0, import_react.useRef)(null);
  const callbacks = (0, import_react.useRef)({ onReady, onError });
  const [graph, setGraph] = (0, import_react.useState)(null);
  (0, import_react.useImperativeHandle)(ref, () => graph, [graph]);
  (0, import_react.useEffect)(() => {
    callbacks.current = { onReady, onError };
  });
  (0, import_react.useEffect)(() => {
    const host = container.current;
    let renderer;
    let controller;
    let orbit;
    let observer;
    try {
      const parameters = { antialias: true, alpha: true };
      renderer = createRenderer ? createRenderer(parameters) : new import_three11.WebGLRenderer(parameters);
      const scene = new import_three11.Scene();
      const camera = new import_three11.PerspectiveCamera(50, 1, 0.1, 1e4);
      orbit = new OrbitControls(camera, renderer.domElement);
      orbit.enableDamping = true;
      controller = createGraphController(renderer, {
        onReady: (value) => callbacks.current.onReady?.(value),
        onError: (error) => callbacks.current.onError?.(error)
      });
      scene.add(controller.graph);
      host.appendChild(renderer.domElement);
      renderer.domElement.style.display = "block";
      const state = { renderer, scene, camera, orbit, controller, paused: false };
      state.resize = () => {
        const width = Math.max(host.clientWidth, 1);
        const height = Math.max(host.clientHeight, 1);
        renderer.setSize(width, height);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      };
      runtime.current = state;
      if (typeof ResizeObserver !== "undefined") {
        observer = new ResizeObserver(state.resize);
        observer.observe(host);
      }
      window.addEventListener("resize", state.resize);
      state.resize();
      const animate = (time) => {
        if (!state.paused) controller.graph.update(time);
        if (orbit.enabled) orbit.update();
        renderer.render(scene, camera);
      };
      if (renderer.isWebGPURenderer && !renderer.hasInitialized()) {
        state.initializing = renderer.init().then(() => {
          if (runtime.current === state) return renderer.setAnimationLoop(animate);
        }).catch((error) => {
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
      if (state) window.removeEventListener("resize", state.resize);
      if (!renderer?.isWebGPURenderer || renderer.hasInitialized()) {
        renderer?.setAnimationLoop(null);
      }
      orbit?.dispose();
      renderer?.domElement.remove();
      const disposal = controller?.dispose();
      Promise.all([disposal, state?.initializing]).then(() => {
        if (!renderer?.isWebGPURenderer || renderer.hasInitialized()) renderer?.dispose();
      });
    };
  }, [createRenderer]);
  (0, import_react.useEffect)(() => {
    runtime.current?.controller.configure(options);
  }, [createRenderer, options]);
  (0, import_react.useEffect)(() => {
    runtime.current?.controller.setData(data);
  }, [createRenderer, data]);
  (0, import_react.useEffect)(() => {
    const state = runtime.current;
    if (!state) return;
    state.paused = paused;
    state.orbit.enabled = controls;
    state.renderer.setClearColor(background ?? "#000000", background == null ? 0 : 1);
    state.renderer.setPixelRatio(pixelRatio ?? Math.min(window.devicePixelRatio || 1, 2));
    state.resize();
  }, [createRenderer, paused, controls, background, pixelRatio]);
  (0, import_react.useEffect)(() => {
    const state = runtime.current;
    if (!state) return;
    state.camera.position.set(...cameraPosition);
    state.camera.lookAt(0, 0, 0);
    state.orbit.update();
  }, [createRenderer, cameraPosition]);
  return (0, import_react.createElement)("div", {
    ...containerProps,
    ref: container,
    className,
    style: { width: "100%", height: "100%", minHeight: 300, ...style }
  });
});
