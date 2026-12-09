export class HandTrackingManager {
  constructor(renderer, xrManager) {
    this.renderer = renderer;
    this.xrManager = xrManager;
    this.hands = new Map();
    this.enabled = false;
    this.supported = false;

    this._checkSupport();
  }

  _checkSupport() {
    if (!navigator.xr || !navigator.xr.isSessionSupported) {
      this.supported = false;
      return;
    }

    navigator.xr.isSessionSupported('immersive-vr').then((supported) => {
      this.supported = supported;
      console.log('Hand tracking disponível:', this.supported);
    }).catch(() => {
      this.supported = false;
    });
  }

  enable() {
    if (!this.supported) return false;
    this.enabled = true;
    return true;
  }

  disable() {
    this.enabled = false;
    this.hands.clear();
  }

  getHand(handedness) {
    return this.hands.get(handedness);
  }

  getHands() {
    return Array.from(this.hands.values());
  }

  isEnabled() {
    return this.enabled && this.supported;
  }
}