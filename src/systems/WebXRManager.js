export class WebXRManager {
  constructor(renderer, onSessionStart, onSessionEnd) {
    this.renderer = renderer;
    this.onSessionStart = onSessionStart;
    this.onSessionEnd = onSessionEnd;
    this.session = null;
    this.isVR = false;
    this.isAR = false;
    this.isSupported = false;
    this.arSupported = false;
    this.vrSupported = false;
    this.handTrackingSupported = false;

    this._checkSupport();
  }

  async _checkSupport() {
    if (!navigator.xr) {
      console.warn('WebXR Device API não disponível');
      return;
    }

    this.isSupported = true;

    try {
      const vrSession = await navigator.xr.isSessionSupported('immersive-vr');
      this.vrSupported = vrSession;
    } catch (e) {
      console.warn('Erro ao verificar suporte VR:', e);
    }

    try {
      const arSession = await navigator.xr.isSessionSupported('immersive-ar');
      this.arSupported = arSession;
    } catch (e) {
      console.warn('Erro ao verificar suporte AR:', e);
    }

    console.log('WebXR - VR:', this.vrSupported, 'AR:', this.arSupported);
  }

  async startVR() {
    if (!this.vrSupported || this.session) return false;

    try {
      const session = await navigator.xr.requestSession('immersive-vr', {
        requiredFeatures: ['local-floor'],
        optionalFeatures: ['bounded-floor', 'hand-tracking'],
      });

      await this._initializeSession(session, true, false);
      return true;
    } catch (error) {
      console.error('Erro ao iniciar sessão VR:', error);
      return false;
    }
  }

  async startAR() {
    if (!this.arSupported || this.session) return false;

    try {
      const session = await navigator.xr.requestSession('immersive-ar', {
        requiredFeatures: ['local'],
        optionalFeatures: ['hand-tracking', 'lighting-estimation', 'plane-detection'],
      });

      await this._initializeSession(session, false, true);
      return true;
    } catch (error) {
      console.error('Erro ao iniciar sessão AR:', error);
      return false;
    }
  }

  async _initializeSession(session, isVR, isAR) {
    this.session = session;
    this.isVR = isVR;
    this.isAR = isAR;

    this.session.addEventListener('end', () => this._onSessionEnded());

    // Configurar render loop do WebXR
    if (this.renderer.xr) {
      this.renderer.xr.setReferenceSpaceType(
        isVR ? 'local-floor' : 'local'
      );
      this.renderer.xr.setSession(session);
    }

    if (this.onSessionStart) {
      this.onSessionStart(session, isVR, isAR);
    }
  }

  async _onSessionEnded() {
    this.session = null;
    this.isVR = false;
    this.isAR = false;

    if (this.renderer.xr) {
      this.renderer.xr.setSession(null);
    }

    if (this.onSessionEnd) {
      this.onSessionEnd();
    }
  }

  async endSession() {
    if (this.session) {
      await this.session.end();
    }
  }

  get controllers() {
    if (!this.session || !this.renderer.xr) return [];
    return this.renderer.xr.getControllers ? this.renderer.xr.getControllers() : [];
  }

  get isActive() {
    return this.session !== null;
  }
}