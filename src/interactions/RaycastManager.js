import * as THREE from 'three';

export class RaycastManager {
  constructor(camera, domElement, onIntersect) {
    this.camera = camera;
    this.domElement = domElement;
    this.onIntersect = onIntersect;
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.intersectObjects = [];
    this.enabled = true;

    this._setupListeners();
  }

  _setupListeners() {
    this.domElement.addEventListener('pointerdown', (e) => this._onPointerDown(e));
    this.domElement.addEventListener('click', (e) => this._onClick(e));
  }

  _onPointerDown(event) {
    if (!this.enabled) return;
    this._updatePointer(event.clientX, event.clientY);
    this._raycast();
  }

  _onClick(event) {
    if (!this.enabled) return;
    this._updatePointer(event.clientX, event.clientY);
    this._raycast();
  }

  _updatePointer(x, y) {
    const rect = this.domElement.getBoundingClientRect();
    this.pointer.x = ((x - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((y - rect.top) / rect.height) * 2 + 1;
  }

  _raycast() {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const intersects = this.raycaster.intersectObjects(this.intersectObjects, true);

    if (intersects.length > 0) {
      const intersect = intersects[0];
      if (this.onIntersect) {
        this.onIntersect(intersect);
      }
    }
  }

  setIntersectObjects(objects) {
    this.intersectObjects = objects;
  }

  setEnabled(enabled) {
    this.enabled = enabled;
  }

  // Para controle de raycast XR (controladores)
  updateXR(controller, onIntersect) {
    if (!controller) return;

    const origin = new THREE.Vector3();
    const direction = new THREE.Vector3(0, 0, -1);

    controller.getWorldPosition(origin);
    controller.getWorldQuaternion(direction);
    direction.applyQuaternion(new THREE.Quaternion(0, 0, -1, 1));

    this.raycaster.set(origin, direction);
    const intersects = this.raycaster.intersectObjects(this.intersectObjects, true);

    if (intersects.length > 0 && onIntersect) {
      onIntersect(intersects[0], controller);
    }
  }
}